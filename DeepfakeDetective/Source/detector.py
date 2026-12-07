"""Offline media inference and model-response visualizations."""
from functools import lru_cache
from pathlib import Path
import sys
import hashlib
import numpy as np
import onnxruntime as ort
import soundfile as sf
from PIL import Image, ImageDraw, ImageOps, ImageFont

ROOT = Path(sys.executable).parent if getattr(sys, 'frozen', False) else Path(__file__).resolve().parents[1]
IMAGE_TYPES = {'.png', '.jpeg', '.jpg', '.webp'}
AUDIO_TYPES = {'.wav', '.flac', '.ogg', '.mp3'}
BG = '#f4f3eb'
INK = '#142a33'
ACCENT = '#0f726e'
ORANGE = '#cb502f'

@lru_cache(maxsize=2)
def session(kind):
    opts = ort.SessionOptions()
    opts.intra_op_num_threads = 3
    return ort.InferenceSession(str(ROOT / 'Models' / (kind + '.onnx')), opts, providers=['CPUExecutionProvider'])

def infer(kind, array):
    model = session(kind)
    return model.run(None, {model.get_inputs()[0].name: array.astype('float32')})[0].ravel()

def photo_score(rgb):
    means = np.array([.48145466,.4578275,.40821073], dtype='float32')
    std = np.array([.26862954,.26130258,.27577711], dtype='float32')
    x = ((rgb / 255.0 - means) / std).transpose(2,0,1)[None]
    return float(1 / (1 + np.exp(-np.clip(infer('image', x)[0], -80, 80))))

def font(size):
    try: return ImageFont.truetype('segoeui.ttf', size)
    except OSError: return ImageFont.load_default()

def copied_tiles(img):
    # A textured, pixel-identical patch in separated locations is an edit cue.
    sample = img.copy()
    sample.thumbnail((1200,1200))
    pixels = np.asarray(sample.convert('L'))
    seen = {}
    for y in range(0,pixels.shape[0]-31,16):
        for x in range(0,pixels.shape[1]-31,16):
            tile = pixels[y:y+32,x:x+32]
            if tile.std()<12: continue
            key = tile.tobytes()
            if key in seen:
                a,b=seen[key]
                if abs(a-x)>=64 or abs(b-y)>=64:
                    return [(a,b),(x,y)],sample
            else: seen[key]=(x,y)
    return [],sample

def photo(path):
    with Image.open(path) as src:
        if src.width * src.height > 32000000: raise ValueError('Choose an image below 32 megapixels.')
        img = ImageOps.exif_transpose(src).convert('RGB')
    w,h = img.size
    if min(w,h)<32: raise ValueError('Choose an image at least 32 pixels across each dimension.')
    # Fit the model crop directly, avoiding huge intermediate panoramas.
    side = min(w,h)*384/440
    x,y = (w-side)/2,(h-side)/2
    crop = img.resize((384,384),Image.Resampling.BICUBIC,box=(x,y,x+side,y+side))
    pixels = np.array(crop)
    base = photo_score(pixels)
    mean = np.mean(pixels, axis=(0,1)).astype('uint8')
    plot = Image.new('RGB',(900,485),BG)
    draw = ImageDraw.Draw(plot)
    draw.text((28,16),'Model crop',font=font(21),fill=INK)
    draw.text((478,16),'Effect of masking each tile',font=font(21),fill=INK)
    plot.paste(crop,(28,54))
    plot.paste(crop,(478,54))
    rows = []
    for i in range(9):
        r,c = divmod(i,3)
        ys,xs = slice(r*128,(r+1)*128),slice(c*128,(c+1)*128)
        masked = pixels.copy()
        masked[ys,xs] = mean
        delta = base - photo_score(masked)
        rows.append(dict(tile=i+1,delta_points=round(100*delta,3)))
        left,top = 478+c*128,54+r*128
        draw.rectangle((left,top,left+127,top+127),outline='white',width=2)
        draw.rectangle((left+3,top+4,left+90,top+34),fill=ORANGE if delta>0 else ACCENT)
        draw.text((left+7,top+7),f'{100*delta:+.1f} pt',font=font(17),fill='white')
    draw.text((28,451),'Positive values show where masking reduced the synthetic-image score.',font=font(17),fill=INK)
    pairs,preview=copied_tiles(img)
    edit='No exact duplicate textured tile found on the sampled grid.'
    if pairs:
        edit='Possible copy-move edit. The boxed 32-pixel tiles contain identical textured pixels.'
        marked=ImageDraw.Draw(preview)
        for xx,yy in pairs: marked.rectangle((xx,yy,xx+31,yy+31),outline='#ff4512',width=4)
        preview.thumbnail((280,180))
        combined=Image.new('RGB',(900,690),BG)
        combined.paste(plot,(0,0));combined.paste(preview,(28,502))
        ImageDraw.Draw(combined).multiline_text((343,530),'Possible copied region\nOrange boxes mark an exact texture match.\nRepeating artwork can produce the same cue.',font=font(19),fill=INK,spacing=8)
        plot=combined
    return base,plot,rows,f'{w} x {h} pixels. Tile effects are model sensitivity measurements. '+edit

def voice(path):
    with sf.SoundFile(str(path)) as src:
        duration = len(src)/src.samplerate
        if duration < 1 or duration > 120 or src.channels>8 or src.samplerate>192000:
            raise ValueError('Choose 1 to 120 seconds of speech, up to 8 channels and 192 kHz.')
        sr = src.samplerate
        points = np.linspace(0,max(0,duration-2), min(8,int(np.ceil(duration/2))))
        rows=[]
        for start in points:
            src.seek(int(start*sr))
            block=src.read(2*sr,dtype='float32',always_2d=True).mean(axis=1)
            # Linear interpolation onto a uniform 16 kHz grid.
            b=np.interp(np.arange(round(len(block)*16000/sr))*sr/16000,np.arange(len(block)),block).astype('float32')
            score=None
            if np.isfinite(b).all() and np.std(b)>.0005:
                b=(b-b.mean())/np.sqrt(b.var()+1e-7)
                z=infer('voice',b[None])/0.8652
                e=np.exp(z-z.max())
                score=round(float(e[0]/e.sum()),6)
            rows.append(dict(start_s=round(start,3),end_s=round(min(duration,start+2),3),score=score))
        src.seek(0)
        seen={}
        repeat=None
        step=max(1,sr//4)
        for index,buffer in enumerate(src.blocks(blocksize=step,dtype='float32',always_2d=True)):
            track=buffer.mean(axis=1)
            if len(track)<step or track.std()<.008: continue
            digest=hashlib.sha256(track.tobytes()).digest()
            at=index*step/sr
            if digest in seen and at-seen[digest]>=1:
                repeat=(seen[digest],at)
                break
            seen.setdefault(digest,at)
    valid=[r['score'] for r in rows if r['score'] is not None]
    score=float(np.median(valid)) if valid else None
    plot=Image.new('RGB',(900,485),BG)
    d=ImageDraw.Draw(plot)
    d.text((28,20),'Synthetic-voice score by sampled interval',font=font(24),fill=INK)
    for i,r in enumerate(rows):
        y=75+i*44
        d.text((30,y),f"{r['start_s']:.1f} - {r['end_s']:.1f} s",font=font(17),fill=INK)
        d.rectangle((188,y+4,738,y+21),fill='#d8dfd8')
        v=r['score']
        if v is not None and v>0: d.rectangle((188,y+4,188+550*v,y+21),fill=ORANGE if v>=.7 else ACCENT)
        d.text((760,y), 'Quiet' if v is None else f'{100*v:.1f}%',font=font(17),fill=INK)
    d.text((28,449),'Each bar is a separate model inference. Gaps between sampled windows are unexamined.',font=font(16),fill=INK)
    edit='No exact repeated quarter-second block found on the sampled grid.'
    if repeat:
        edit='Possible repeated edit. Identical audio at %.2f s and %.2f s.' % repeat
        full=Image.new('RGB',(900,560),BG);full.paste(plot,(0,0))
        ImageDraw.Draw(full).text((28,501),edit,font=font(20),fill=INK)
        plot=full
    return score,plot,rows,f'{duration:.1f} seconds. Median of {len(valid)} usable speech windows. '+edit

def analyze(path):
    path=Path(path)
    if path.stat().st_size>100*1024*1024: raise ValueError('Choose a file smaller than 100 MiB.')
    ext=path.suffix.lower()
    if ext in IMAGE_TYPES: kind='Photo'; result=photo(path)
    elif ext in AUDIO_TYPES: kind='Speech'; result=voice(path)
    else: raise ValueError('Choose JPG, PNG, WebP, WAV, FLAC, OGG or MP3.')
    score,plot,rows,description=result
    verdict='Insufficient usable speech' if score is None else 'Elevated synthetic signal' if score>=.7 else 'Lower synthetic signal' if score<=.3 else 'Inconclusive signal'
    return dict(file=path.name,modality=kind,score=score,assessment=verdict,explanation=description,regions=rows),plot

