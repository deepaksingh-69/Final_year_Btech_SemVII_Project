from pathlib import Path
from PIL import Image
import soundfile as sf
import numpy as np
root=Path(__file__).resolve().parents[1]/'Examples'
image=Image.open(root/'astronaut.png').convert('RGB')
image.paste(image.crop((128,64,224,160)),(288,192))
image.save(root/'edited.png')
audio,sr=sf.read(root/'reader.ogg',dtype='int16')
n=sr//4
audio=audio[:24*n].copy()
audio[12*n:16*n]=audio[4*n:8*n]
sf.write(root/'repeated.wav',audio,sr,subtype='PCM_16')

