from pathlib import Path
from PIL import Image, ImageEnhance
from PIL.ImageOps import grayscale
import numpy as np
root=Path(__file__).resolve().parents[1]
src=Image.open(root/'art/material-atlas.png').convert('RGB')
names=['plaster','brick','floorboards','asphalt','concrete','grass','shingles','tile','steel','wood','fabric','carpet','soil','brick2','stone','paper']
for i,name in enumerate(names):
    w,h=src.size;x=i%4;y=i//4
    a=src.crop((round(x*w/4)+2,round(y*h/4)+2,round((x+1)*w/4)-2,round((y+1)*h/4)-2)).resize((256,256),Image.Resampling.LANCZOS)
    a.save(root/'dist/assets/textures'/f'{name}.jpg',quality=89,optimize=True)
    # Neutral multiplicative material-detail map. Store in sRGB, approximate
    # mean linear luminance .54, keep source variation for weathered surfaces.
    g=np.asarray(grayscale(a),dtype=float)/255
    v=np.clip(.72+(g-g.mean())*.78,.22,.97)
    Image.fromarray(np.uint8(v*255)).save(root/'dist/assets/textures'/f'{name}-detail.jpg',quality=88,optimize=True)
print('Created 16 color textures and 16 tintable detail textures.')
