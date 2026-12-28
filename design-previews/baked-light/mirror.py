# Packs the pictures taken by "npm run cook" into src/img/mirror.webp. Colours are carried a little past each edge, so no dark rim shows.
import numpy as np,os
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__))+'/'
a=np.array(Image.open(HERE+'mirror.png').convert('RGBA'));rgb=a[...,:3].astype(float);ok=a[...,3]>127
for _ in range(10):
    s=np.zeros_like(rgb);c=np.zeros(ok.shape)
    for d in((0,1),(0,-1),(1,0),(-1,0)):m=np.roll(ok,d,(0,1));s+=np.roll(rgb,d,(0,1))*m[...,None];c+=m
    n=(~ok)&(c>0);rgb[n]=s[n]/c[n][:,None];ok|=n
out=HERE+'../../src/img/mirror.webp';Image.fromarray(np.dstack([rgb.clip(0,255).astype('uint8'),a[...,3]])).save(out,quality=42,alpha_quality=60,method=6,exact=True);print(os.path.getsize(out),'bytes')
