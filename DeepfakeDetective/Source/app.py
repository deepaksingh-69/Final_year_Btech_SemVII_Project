"""Deepfake Detective desktop application."""
import csv
import json
import queue
import sys
import threading
import tkinter as tk
from tkinter import filedialog, messagebox, ttk
from pathlib import Path
from PIL import ImageTk,Image
from detector import analyze,ROOT

class Desk:
    def __init__(self,win):
        self.win=win
        win.title('Deepfake Detective')
        win.geometry('1010x800')
        win.minsize(750,620)
        win.configure(bg='#f4f3eb')
        self.events=queue.Queue()
        self.busy=False
        self.current=None
        wrap=tk.Frame(win,bg='#f4f3eb',padx=26,pady=15)
        wrap.pack(fill='both',expand=True)
        def label(text,size,bold=False):
            item=tk.Label(wrap,text=text,bg='#f4f3eb',fg='#142a33',anchor='w',justify='left',font=('Segoe UI',size,'bold' if bold else 'normal'))
            item.pack(fill='x')
            return item
        label('Deepfake Detective',27,True)
        label('Inspect a photograph or speech recording on this computer.',12)
        bar=ttk.Frame(wrap)
        bar.pack(fill='x',pady=10)
        ttk.Button(bar,text='Open media file…',command=self.open_file).pack(side='left',padx=3)
        self.examples=ttk.Combobox(bar,state='readonly',width=28,values=['NASA photograph','Generated astronaut','Recorded reader','Synthesized speech','Edited photograph','Repeated speech edit'])
        self.examples.current(0)
        self.examples.pack(side='left',padx=(14,3))
        ttk.Button(bar,text='Analyze example',command=self.example).pack(side='left')
        self.save=ttk.Button(bar,text='Export findings…',command=self.export,state='disabled')
        self.save.pack(side='right')
        self.heading=label('Choose a file to begin',18,True)
        self.detail=label('Supported media include JPG, PNG, WebP, WAV, FLAC, OGG and MP3.',11)
        self.detail.configure(wraplength=860)
        self.canvas=tk.Canvas(wrap,bg='#f4f3eb',highlightthickness=0)
        self.canvas.pack(fill='both',expand=True,pady=(8,2))
        self.plot=None
        self.canvas.bind('<Configure>',lambda e:self.paint())
        label('Interpretation',11,True)
        lab=label('The score measures a model response. Verify the source before making an authenticity decision. Ordinary edits and voice splices can go undetected.',10)
        lab.configure(wraplength=800)
        win.after(100,self.poll)
    def open_file(self):
        if self.busy:return
        path=filedialog.askopenfilename(filetypes=[('Photos and speech','*.jpg *.jpeg *.png *.webp *.wav *.flac *.ogg *.mp3'),('All files','*.*')])
        if path:self.start(path)
    def example(self):
        if not self.busy:self.start(ROOT/'Examples'/['astronaut.png','generated.png','reader.ogg','synthesized.wav','edited.png','repeated.wav'][self.examples.current()])
    def start(self,path):
        self.busy=True
        self.current=None
        self.plot=None
        self.paint()
        self.save.config(state='disabled')
        self.heading.config(text='Analyzing '+Path(path).name+'…')
        self.detail.config(text='Running local inference and building the visual explanation.')
        def run():
            try:self.events.put(analyze(path))
            except Exception as e:self.events.put(str(e))
        threading.Thread(target=run,daemon=True).start()
    def poll(self):
        try:entry=self.events.get_nowait()
        except queue.Empty:pass
        else:
            self.busy=False
            if isinstance(entry,str):
                self.heading.config(text='Unable to analyze this file')
                self.detail.config(text=entry)
            else:
                self.current,self.plot=entry
                score=self.current['score']
                self.heading.config(text=self.current['assessment']+('' if score is None else f'   /   {100*score:.1f}%'))
                self.detail.config(text=self.current['file']+'   ·   '+self.current['explanation'])
                self.save.config(state='normal')
                self.paint()
        self.win.after(100,self.poll)
    def paint(self):
        self.canvas.delete('all')
        if self.plot:
            scaled=self.plot.copy()
            scaled.thumbnail((max(1,self.canvas.winfo_width()),max(1,self.canvas.winfo_height())),Image.Resampling.LANCZOS)
            self.preview=ImageTk.PhotoImage(scaled)
            self.canvas.create_image(0,0,image=self.preview,anchor='nw')
    def export(self):
        if not self.current:return
        dest=filedialog.asksaveasfilename(defaultextension='.json',filetypes=[('Findings JSON','*.json'),('Explanation PNG','*.png')])
        if dest:
            try:
                if Path(dest).suffix.lower()=='.png':self.plot.save(dest)
                else:Path(dest).write_text(json.dumps(self.current,indent=2),encoding='utf8')
            except OSError as e:messagebox.showerror('Export failed',str(e))

def audit(folder):
    folder.mkdir(parents=True,exist_ok=True)
    rows=[]
    for file in sorted((ROOT/'Examples').iterdir()):
        if file.suffix.lower() not in {'.png','.jpg','.ogg','.wav'}:continue
        record,plot=analyze(file)
        (folder/(file.stem+'.json')).write_text(json.dumps(record,indent=2))
        plot.save(folder/(file.stem+'.png'))
        rows.append({k:record[k] for k in ['file','modality','score','assessment']})
    with (folder/'Case Analysis.csv').open('w',newline='') as f:
        writer=csv.DictWriter(f,fieldnames=rows[0].keys());writer.writeheader();writer.writerows(rows)

if __name__=='__main__':
    if len(sys.argv)==3 and sys.argv[1]=='--audit':
        try:audit(Path(sys.argv[2]))
        except Exception:
            import traceback
            Path(sys.argv[2]).mkdir(parents=True,exist_ok=True)
            (Path(sys.argv[2])/'error.txt').write_text(traceback.format_exc())
            raise
    else:
        root=tk.Tk()
        Desk(root)
        root.mainloop()

