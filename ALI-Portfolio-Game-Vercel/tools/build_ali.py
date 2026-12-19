"""Create Ali's original low-poly model and native glTF clips from the approved concept.
Run: python tools/build_ali.py (Pillow + NumPy). Coordinates: metres, Y up, front -Z.
"""
from pathlib import Path
import math as M, random, json, struct, io
import numpy as np
from PIL import Image

ROOT=Path(__file__).resolve().parents[1]
rnd=random.Random(5701)
PI=M.pi
def srgb(v):
    v=max(0,min(1,v));return v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
def rgb(c):return tuple(srgb(int(c[i:i+2],16)/255) for i in (0,2,4))
def quat(x=0,y=0,z=0):
    a,b,c=[v/2 for v in (x,y,z)];sa,ca=M.sin(a),M.cos(a);sb,cb=M.sin(b),M.cos(b);sc,cc=M.sin(c),M.cos(c)
    return [sa*cb*cc+ca*sb*sc,ca*sb*cc-sa*cb*sc,ca*cb*sc+sa*sb*cc,ca*cb*cc-sa*sb*sc]
def color_variation(col,f):return tuple(max(0,min(1,v*f)) for v in col)
def norm(v):
    n=M.sqrt(sum(x*x for x in v));return tuple(x/max(n,1e-9) for x in v)
def normal(a,b,c):return norm(np.cross(np.subtract(b,a),np.subtract(c,a)))
class Mesh:
    def __init__(self,material=0):
        self.p=[];self.n=[];self.c=[];self.uv=[];self.material=material
    def tri(self, a,b,c, colors, uv=None, normals=None):
        ns=normals or [normal(a,b,c)]*3
        for j,v in enumerate((a,b,c)):
            self.p.append(v);self.n.append(ns[j]);self.c.append(colors[j]);self.uv.append(uv[j] if uv else (0,0))
    def rings(self,rows,n,col,noise=.05,detail=None,uv=False,smooth=False):
        # rows = (height, x radius, depth radius, center x, center z)
        rows=sorted(rows)
        pts=[];ns=[]
        for j,(y,rx,rz,cx,cz) in enumerate(rows):
            ring=[];nr=[]
            for k in range(n+1):
                a=-PI+2*PI*k/n
                x=cx+rx*M.sin(a); z=cz-rz*M.cos(a)
                p=(x,y,z)
                if detail:p=detail(p,a,j)
                ring.append(p);nr.append(norm((M.sin(a)/max(rx,.01),0,-M.cos(a)/max(rz,.01))))
            pts.append(ring);ns.append(nr)
        for j in range(len(rows)-1):
            for k in range(n):
                for corners in ([(j,k),(j+1,k),(j,k+1)],[(j,k+1),(j+1,k),(j+1,k+1)]):
                    colors=[color_variation(col,1+rnd.uniform(-noise,noise)) for _ in corners]
                    uvs=[(q/n,1-(rows[p][0]-rows[0][0])/(rows[-1][0]-rows[0][0])) for p,q in corners] if uv else None
                    self.tri(*[pts[p][q] for p,q in corners],colors,uvs,[ns[p][q] for p,q in corners] if smooth else None)
        for j,flip in ((0,True),(-1,False)):
            y,rx,rz,cx,cz=rows[j];center=(cx,y,cz)
            for k in range(n):
                a,b=pts[j][k:k+2]
                self.tri(center,b,a,[col]*3) if flip else self.tri(center,a,b,[col]*3)
    def ellipsoid(self,c,r,col,n=9,steps=6,noise=.08):
        x,y,z=c;rx,ry,rz=r
        self.rings([(y+ry*M.sin(-PI/2+PI*j/steps),max(.0005,rx*M.cos(-PI/2+PI*j/steps)),max(.0005,rz*M.cos(-PI/2+PI*j/steps)),x,z) for j in range(steps+1)],n,col,noise)
    def box(self,c,r,col):
        x,y,z=c;w,h,d=r
        v=[(x+a*w/2,y+b*h/2,z+c*d/2) for a,b,c in [(-1,-1,-1),(-1,1,-1),(1,1,-1),(1,-1,-1),(-1,-1,1),(-1,1,1),(1,1,1),(1,-1,1)]]
        for a,b,c,d in [(0,1,2,3),(7,6,5,4),(4,5,1,0),(3,2,6,7),(1,5,6,2),(4,0,3,7)]:
            self.tri(v[a],v[b],v[c],[col]*3);self.tri(v[a],v[c],v[d],[col]*3)

buf=bytearray(); views=[]; acc=[]; meshdefs=[]; nodes=[]; animations=[]
def view(b,target=None):
    while len(buf)%4:buf.append(0)
    v={'buffer':0,'byteOffset':len(buf),'byteLength':len(b)}
    if target:v['target']=target
    idx=len(views);views.append(v);buf.extend(b);return idx
def accessor(arr,typ,comp=5126,target=None,bounds=False):
    data=np.asarray(arr,dtype='<f4' if comp==5126 else '<u4')
    a={'bufferView':view(data.tobytes(),target),'componentType':comp,'count':len(data),'type':typ}
    if bounds:
        a['min']=np.min(data,axis=0).tolist();a['max']=np.max(data,axis=0).tolist()
        if not isinstance(a['min'],list):a['min']=[a['min']];a['max']=[a['max']]
    idx=len(acc);acc.append(a);return idx
def mesh(obj,name):
    if name.startswith(('Sweater','Jogger_Hips','UpperArm_','Forearm_','Thigh_','Shin_','Sneaker_','Hand_','Neck','Ears')):
        # Smooth adjacent face normals, not silhouettes. Preserve a natural
        # low-poly profile without large triangular lighting artifacts.
        groups={}
        for i,(p,n) in enumerate(zip(obj.p,obj.n)):
            key=tuple(round(float(v),5) for v in p)
            groups.setdefault(key,[]).append(i)
        new=list(obj.n)
        for ids in groups.values():
            for i in ids:
                a=np.array(obj.n[i]);v=np.sum([obj.n[j] for j in ids if np.dot(a,obj.n[j])>.18],axis=0)
                new[i]=norm(v)
        obj.n=new
    attributes={'POSITION':accessor(obj.p,'VEC3',target=34962,bounds=True),'NORMAL':accessor(obj.n,'VEC3',target=34962),'COLOR_0':accessor(obj.c,'VEC3',target=34962)}
    if obj.material==1:attributes['TEXCOORD_0']=accessor(obj.uv,'VEC2',target=34962)
    k=len(meshdefs);meshdefs.append({'name':name,'primitives':[{'attributes':attributes,'material':obj.material}]});return k
def node(name,t=(0,0,0),parent=None,shape=None,rotation=None):
    k=len(nodes);d={'name':name,'translation':list(t)}
    if shape is not None:d['mesh']=mesh(shape,name)
    if rotation:d['rotation']=rotation
    nodes.append(d)
    if parent is not None:nodes[parent].setdefault('children',[]).append(k)
    return k

# Original outfit: dark knit sweatshirt, joggers, off-white sneakers.
sweater=rgb('48484d'); knit=rgb('383a3e'); pants=rgb('3a3b3d'); cuff=rgb('303236'); shoe=rgb('dedbd0'); sole=rgb('b9b7aa')
skin=rgb('bc8058');skin_dark=rgb('91603f');hair_colors=[rgb(c) for c in ('211b18','2b2421','342b25','241f1c','302923')]
root=node('Ali_Root')
body=node('Body',(0,0,0),root)
torso=Mesh()
torso.rings([(0.94,.185,.116,0,.012),(1.005,.2,.126,0,.01),(1.08,.189,.127,0,.001),(1.18,.205,.133,0,0),(1.29,.238,.138,0,.008),(1.40,.235,.12,0,.015),(1.465,.148,.095,0,.006),(1.49,.092,.073,0,0)],16,sweater,.047,lambda p,a,j:(p[0]*(1+.025*M.sin(4*a+j)),p[1],p[2]+.008*M.sin(a*6+j)))
torso.rings([(.944,.185,.116,0,.012),(.975,.19,.121,0,.012),(1.015,.199,.124,0,.012)],16,knit,.08)
torso.rings([(1.46,.095,.073,0,0),(1.485,.094,.073,0,0),(1.505,.088,.069,0,0)],16,knit,.06)
node('Sweater',parent=body,shape=torso)
pelvis=Mesh();pelvis.rings([(.865,.175,.103,0,.02),(.90,.191,.119,0,.012),(.98,.191,.118,0,.012),(1.015,.172,.113,0,.01)],16,pants,.045);node('Jogger_Hips',parent=body,shape=pelvis)
neck=Mesh();neck.rings([(1.48,.077,.069,0,0),(1.52,.074,.066,0,0),(1.59,.083,.068,0,0)],16,skin,.04);node('Neck',parent=body,shape=neck)

# Face texture created from the approved generated reference, no raw personal photo in the build.
im=Image.open(ROOT/'art/ali-concept.png').convert('RGB'); original=np.array(im,dtype=float)
ylo,yhi=1.55,1.865
face_rows=[(1.55,.053,.068,0,-.004),(1.575,.085,.097,0,.003),(1.605,.111,.113,0,.005),(1.64,.126,.123,0,.009),(1.67,.132,.121,0,.007),(1.70,.136,.119,0,.006),(1.735,.133,.123,0,.006),(1.77,.126,.125,0,.008),(1.81,.126,.118,0,.015),(1.84,.114,.108,0,.018),(1.865,.079,.078,0,.021)]
profiles=np.array(face_rows)
def sample_face_texture():
    W,H=512,512
    tex=np.zeros((H,W,3),dtype=np.uint8)
    a=np.linspace(-PI,PI,W)
    for i in range(H):
        y=yhi-(yhi-ylo)*i/(H-1)
        radius=np.interp(y,profiles[:,0],profiles[:,1])
        # Vertical landmark alignment: forehead, eyes, nose, mouth, chin.
        py=np.interp(y,[1.55,1.575,1.605,1.64,1.67,1.70,1.735,1.77,1.81,1.865],[535,526,502,466,437,404,350,318,282,251])
        px=1427+radius*np.sin(a)*900
        vals=original[int(round(py)),np.clip(px.astype(int),0,im.width-1)]
        # Desaturate some lighting and fade gently into side/back color.
        # Keep face from close-up in front only; solid skin behind.
        fade=np.clip((np.cos(a)-.15)/.64,0,1)**.72
        base=np.tile([183,123,86],(W,1)).astype(float)
        beard=(y<1.64)&(np.abs(a)>0.63)&(np.abs(a)<1.75)
        if np.any(beard):base[beard]=[102,69,51]
        # No background pixels enter the frontal blend.
        mix=base*(1-fade[:,None])+vals*fade[:,None]
        tex[i]=np.clip(mix,0,255)
    out=io.BytesIO();Image.fromarray(tex).save(out,format='PNG',optimize=True);return out.getvalue()
head=Mesh(1)
def face_detail(p,a,j):
    x,y,z=p
    # nose tip and bridge contour, eye socket and chin shape.
    front=max(0,M.cos(a))
    protrude=.035*M.exp(-((y-1.687)/.026)**2)*M.exp(-(a/.23)**2)+.017*M.exp(-((y-1.719)/.055)**2)*M.exp(-(a/.19)**2)
    mouth=.008*M.exp(-((y-1.631)/.022)**2)*M.exp(-(a/.43)**2)
    return x,y,z-front*(protrude+mouth)
head.rings(face_rows,40,(1,1,1),0,face_detail,uv=True,smooth=True)
headnode=node('Head',(0,0,0),body,head)
ears=Mesh()
for side in [-1,1]:
    ears.ellipsoid((side*.135,1.706,.007),(.028,.047,.027),skin,10,7,.04)
    ears.ellipsoid((side*.154,1.71,-.002),(.008,.021,.012),skin_dark,7,5,.04)
node('Ears',parent=headnode,shape=ears)
hair=Mesh()
hair.ellipsoid((0,1.834,.024),(.142,.105,.139),hair_colors[0],18,9,.16)
# Varied clumps create the rounded silhouette, with finer strands at the hairline.
for k in range(90):
    a=k*2.3999632
    v=(k+.5)/90
    theta=M.acos(1-1.47*v)
    x=.137*M.sin(theta)*M.cos(a); z=.132*M.sin(theta)*M.sin(a)+.025; y=1.827+.107*M.cos(theta)
    if z<-.053 and y<1.842:y+=.032
    if z>.065 and M.cos(theta)<.2:y-=.025
    rr=rnd.uniform(.023,.039);hair.ellipsoid((x,y,z),(rr*rnd.uniform(.93,1.17),rr*rnd.uniform(.86,1.18),rr*rnd.uniform(.85,1.15)),rnd.choice(hair_colors),7,5,.16)
for i in range(13):
    a=-1.42+i*2.84/12
    x=.128*M.sin(a);z=.02-.13*M.cos(a);y=1.821+(.013 if i%2 else 0)+.015*M.cos(a)
    rr=rnd.uniform(.019,.027);hair.ellipsoid((x,y,z),(rr,rr*1.06,rr),rnd.choice(hair_colors),8,5,.15)
for si in [-1,1]:
    for j in range(5):
        hair.ellipsoid((si*.127,1.75+j*.017,.045+j*.012),(.025,.026,.03),rnd.choice(hair_colors),7,5,.12)
# Rear curls extend down toward the nape, leaving just the natural hairline.
for row in range(3):
    for k in range(14):
        a=PI/2+PI*k/13
        x=.124*M.sin(a);z=.027-.119*M.cos(a);y=1.752+row*.029+.022*abs(M.sin(a))
        rr=rnd.uniform(.023,.031);hair.ellipsoid((x,y,z),(rr,rr*1.1,rr),rnd.choice(hair_colors),7,5,.12)
node('Curly_Hair',parent=headnode,shape=hair)
joint={}
for side,label in [(-1,'L'),(1,'R')]:
    arm=Mesh()
    arm.rings([(-.30,.075,.065,side*.015,0),(-.24,.078,.07,side*.015,0),(-.14,.09,.082,side*.008,0),(-.045,.091,.087,0,0),(.012,.086,.08,-side*.012,0),(.045,.059,.058,-side*.02,0),(.063,.022,.023,-side*.027,0)],12,sweater,.045)
    j=joint['arm'+label]=node('UpperArm_'+label,(side*.218,1.402,.009),body,arm,quat(z=side*.11))
    fore=Mesh();fore.rings([(-.28,.051,.049,0,0),(-.25,.056,.052,0,0),(-.14,.071,.061,0,0),(-.025,.075,.067,0,0),(.025,.071,.067,0,0)],12,sweater,.052)
    fore.rings([(-.287,.051,.048,0,0),(-.249,.056,.054,0,0)],12,knit,.07)
    f=joint['fore'+label]=node('Forearm_'+label,(side*.014,-.275,0),j,fore)
    hand=Mesh();hand.ellipsoid((0,-.33,-.003),(.048,.086,.032),skin,12,8,.06)
    hand.ellipsoid((-side*.032,-.333,-.018),(.018,.038,.017),skin,8,6,.06)
    for a in range(4):
        hand.ellipsoid((side*(-.028+a*.018),-.382+abs(a-1.5)*.006,-.005),(.011,.035,.018),skin,7,5,.04)
    node('Hand_'+label,parent=f,shape=hand)
    upper=Mesh();upper.rings([(-.43,.076,.087,0,0),(-.34,.082,.089,0,0),(-.20,.094,.099,0,.004),(-.09,.104,.105,0,.01),(.035,.098,.103,0,.013)],12,pants,.05)
    j=joint['leg'+label]=node('Thigh_'+label,(side*.102,.935,.006),body,upper)
    lower=Mesh();lower.rings([(-.402,.051,.060,0,0),(-.355,.063,.065,0,0),(-.28,.073,.072,0,.012),(-.16,.083,.081,0,.018),(-.04,.078,.083,0,0),(.032,.077,.085,0,0)],12,pants,.05)
    lower.rings([(-.413,.05,.055,0,0),(-.365,.057,.061,0,0)],12,cuff,.06)
    k=joint['shin'+label]=node('Shin_'+label,(0,-.426,0),j,lower)
    foot=Mesh()
    # Local ankle ~.11m above ground, footwear extends toward -Z.
    foot.rings([(-.111,.065,.135,0,-.049),(-.083,.07,.14,0,-.049),(-.058,.068,.135,0,-.050)],12,sole,.07)
    foot.rings([(-.061,.068,.136,0,-.049),(-.022,.067,.131,0,-.053),(.017,.059,.114,0,-.040),(.055,.05,.074,0,-.005),(.067,.047,.055,0,.008)],12,shoe,.12)
    for a in range(4):
        foot.box((0,.032-a*.009,-.063-a*.022),(.065,.012,.008),rgb('a9a89e'))
    node('Sneaker_'+label,(0,-.397,0),k,foot)

# Real native glTF clips with rigid articulated nodes and looping keyframes.
def clip(name,duration,speed):
    ts=np.linspace(0,duration,25)
    ta=accessor(ts,'SCALAR',bounds=True)
    sm=[];ch=[]
    def track(n,path,values):
        k=len(sm);sm.append({'input':ta,'output':accessor(values,'VEC3' if path=='translation' else 'VEC4'),'interpolation':'LINEAR'});ch.append({'sampler':k,'target':{'node':n,'path':path}})
    phase=ts/duration*2*PI
    stride=0 if speed==0 else .50 if speed==1 else .82
    bob=.007 if speed==0 else .025 if speed==1 else .052
    track(body,'translation',[(0.012*M.sin(p) if speed else 0, float((M.sin(p)*.5+.5)*bob if speed==0 else abs(M.sin(p))*bob),0) for p in phase])
    track(body,'rotation',[quat(x=(-.065 if speed==2 else -.018 if speed==1 else 0)+.008*M.sin(p*2),z=.015*M.sin(p) if speed else 0) for p in phase])
    for side,label in [(-1,'L'),(1,'R')]:
        off=0 if side<0 else PI
        qs=[p+off for p in phase]
        track(joint['arm'+label],'rotation',[quat(x=-M.sin(p)*stride*.72-(.05 if speed==2 else 0),z=side*.11+side*.02*M.sin(p)) for p in qs])
        track(joint['fore'+label],'rotation',[quat(x=-(.11 if speed<2 else .68)-max(0,M.sin(p))*stride*.35) for p in qs])
        track(joint['leg'+label],'rotation',[quat(x=M.sin(p)*stride) for p in qs])
        track(joint['shin'+label],'rotation',[quat(x=max(0,-M.sin(p))*stride*1.23) for p in qs])
    animations.append({'name':name,'samplers':sm,'channels':ch})
clip('Idle',2.2,0);clip('Walk',.95,1);clip('Run',.65,2)

png=sample_face_texture()
gltf={'asset':{'version':'2.0','generator':'ALI custom character generator v1'},'scene':0,'scenes':[{'name':'Ali','nodes':[root]}],'nodes':nodes,'meshes':meshdefs,'accessors':acc,'bufferViews':views,'buffers':[{'byteLength':0}],
'materials':[{'name':'Cloth and hair · painted vertex colors','pbrMetallicRoughness':{'baseColorFactor':[1,1,1,1],'metallicFactor':0,'roughnessFactor':.94}},
{'name':'Face · concept diffuse','pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicFactor':0,'roughnessFactor':.87}}],
'images':[{'name':'Approved concept face diffuse','bufferView':view(png),'mimeType':'image/png'}],'textures':[{'source':0,'sampler':0}],'samplers':[{'magFilter':9729,'minFilter':9987,'wrapS':10497,'wrapT':33071}],'animations':animations}
while len(buf)%4:buf.append(0)
gltf['buffers'][0]['byteLength']=len(buf)
js=json.dumps(gltf,separators=(',',':')).encode()
while len(js)%4:js+=b' '
path=ROOT/'dist/assets/ali-present.glb'
path.write_bytes(struct.pack('<4sII',b'glTF',2,12+8+len(js)+8+len(buf))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(buf),b'BIN\0')+buf)
print(f'{path.name}: {len(path.read_bytes()):,} bytes; {len(nodes)} articulated nodes, {len(animations)} clips, {sum(len(m["primitives"]) for m in meshdefs)} meshes')
