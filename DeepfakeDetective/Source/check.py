"""Repeat the companion stress tests without changing the demonstration files."""
from pathlib import Path
import csv,tempfile
import numpy as np
import soundfile as sf
from PIL import Image
from detector import analyze,ROOT
def main():
    rows=[]
    def record(path):
        result,_=analyze(path)
        rows.append([path.name,result['score'],result['assessment'],result['explanation']])
        return result
    with tempfile.TemporaryDirectory() as td:
        temp=Path(td)
        for name in ['astronaut','generated','edited']:
            dest=temp/(name+'-jpeg45.jpg')
            Image.open(ROOT/'Examples'/(name+'.png')).convert('RGB').save(dest,quality=45)
            record(dest)
        wave,sr=sf.read(ROOT/'Examples'/'synthesized.wav')
        rng=np.random.default_rng(1208)
        dest=temp/'tts-noise.wav'
        sf.write(dest,np.clip(wave+rng.normal(0,.015,wave.shape),-1,1),sr)
        record(dest)
        dest=temp/'quiet.wav'
        sf.write(dest,np.zeros(32000),16000)
        assert record(dest)['score'] is None
        dest=temp/'short.wav'
        sf.write(dest,np.zeros(2000),16000)
        try:analyze(dest)
        except ValueError as e:rows.append([dest.name,'','Rejected',str(e)])
        else:raise AssertionError('Short waveform accepted')
    out=ROOT/'Submission'/'Stress Analysis.csv'
    out.parent.mkdir(exist_ok=True)
    with out.open('w',newline='') as f:
        writer=csv.writer(f);writer.writerow(['variant','score','assessment','observations']);writer.writerows(rows)
if __name__=='__main__':main()

