"""Project the approved original portrait onto cylindrical character UVs.
No photograph or external model data is distributed; the source is the original
concept in art/ali-concept.png. Younger textures soften lower-face stubble."""
from pathlib import Path
from PIL import Image
import numpy as np
P=Path(__file__).resolve().parents[1]
src=np.asarray(Image.open(P/'art/ali-concept.png').convert('RGB')).astype(float)
W,H=512,512
theta=np.linspace(-np.pi,np.pi,W)
h=np.linspace(1,0,H)
# Source portrait coordinates and model ring landmarks. Head chin to crown.
y_src=np.interp(h,[0,.10,.20,.30,.42,.52,.63,.73,.84,1],[517,505,482,448,407,377,349,317,275,240])
radius=np.interp(h,[0,.10,.20,.31,.45,.60,.72,.84,1],[.038,.072,.088,.094,.101,.101,.099,.092,.035])
for young in [False,True]:
    pixels=np.empty((H,W,3),dtype=np.uint8)
    for i,(y,yp,r) in enumerate(zip(h,y_src,radius)):
        # Reference was painted in neutral lighting; preserve the shaded
        # features but fade the wrap into the cheeks, temples and nape.
        a=theta
        coords=1428+np.sin(a)*r*1310
        px=np.clip(coords,0,src.shape[1]-2)
        f=px%1
        row=src[int(yp)]
        sampled=row[px.astype(int)]*(1-f[:,None])+row[px.astype(int)+1]*f[:,None]
        base=np.tile([181,119,78],(W,1)).astype(float)
        base+=np.cos(a)[:,None]*np.array([8,9,7])
        # Edge fade keeps source ears/background from being painted onto head.
        fade=np.clip((np.cos(a)-.12)/.67,0,1)**1.01
        if y<.08: fade*=np.clip(y/.08,0,1)
        if young:
            # Render a clean-shaven younger approximation: soften beard,
            # preserve the nose, lips, and eye/eyebrow detail.
            beard=(1-np.clip((y-.16)/.24,0,1))*.90
            lip=np.exp(-((y-.275)/.073)**2)*np.exp(-(a/.42)**4)
            beard=np.clip(beard*(1-lip),0,1)
            sm=np.tile([189,129,86],(W,1))+np.cos(a)[:,None]*[9,7,5]
            sampled=sampled*(1-beard[:,None])+sm*beard[:,None]
            mustache=np.exp(-((y-.34)/.034)**2)*np.exp(-(a/.47)**4)*.69
            sampled=sampled*(1-mustache[:,None])+sm*mustache[:,None]
        else:
            beard=np.exp(-((y-.10)/.17)**2)*np.exp(-((np.abs(a)-.78)/.72)**2)*.44
            base=base*(1-beard[:,None])+np.array([86,55,38])*beard[:,None]
        mixed=base*(1-fade[:,None])+sampled*fade[:,None]
        pixels[i]=np.uint8(np.clip(mixed,0,255))
    out=P/'dist/assets'/('ali-young-face.jpg' if young else 'ali-face.jpg')
    Image.fromarray(pixels).save(out,quality=94,subsampling=0)
    print(out)
