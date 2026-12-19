"""Reconstruct the approved original Ali turnaround as a painted, rigged 3D asset.
Run with Blender 4.x:
  blender -b -t 4 --python tools/build_reference_actor.py
The source image is the approved fictional game character, not a game rip.
The same fitted geometry and skin weights are written to a Blender source rig
and a compact runtime asset, with projected multiview color and facial UVs.
"""
import bpy, math, json, sys, struct
from pathlib import Path
from mathutils import Vector
from math import sin,cos,pi,sqrt
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt

ROOT=Path(__file__).resolve().parents[1]
ASSETS=ROOT/'dist/assets'
IMAGE=Image.open(ROOT/'art/ali-concept.png').convert('RGB')
im=np.array(IMAGE,dtype=np.float64)/255
H,W=im.shape[:2]
S=1.84/850; ground=870; FRONT=237.5; BACK=978; SIDE=600
# Pixel coordinate measured on the front & side turnaround.
def P(x,y,sx=SIDE): return ((FRONT-x)*S,(ground-y)*S,(SIDE-sx)*S)
def B(p):return (p[0],-p[2],p[1])
def lin(c):return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def sample(a,x,y):
 x=np.clip(x,0,W-1.001);y=np.clip(y,0,H-1.001);i=np.floor(x).astype(int);j=np.floor(y).astype(int)
 fx=(x-i)[...,None];fy=(y-j)[...,None]
 return (a[j,i]*(1-fx)+a[j,i+1]*fx)*(1-fy)+(a[j+1,i]*(1-fx)+a[j+1,i+1]*fx)*fy
# Masked nearest-color extrapolation prevents grey studio background from
# getting baked into the edges of the clothing or the folded side surfaces.
bright=im.mean(axis=2);sat=im.max(axis=2)-im.min(axis=2)
Y,X=np.indices((H,W))
panels=((X<470)|((X>490)&(X<715))|((X>750)&(X<1195)))&(Y<871)
skinmask=(sat>.12)&(im[:,:,0]>im[:,:,2]*1.15)&(bright>.17)&(bright<.88)
clothmask=panels&(bright<.57)&(sat<.15)&(Y>142)&(Y<810)
hairmask=panels&(Y<145)&(bright<.39)&(sat<.18)
shoemask=panels&(Y>801)&(Y<870)&(bright>.25)&(sat>.035)
maps={}
for key,mask in [('sweater',clothmask&(Y<444)),('pants',clothmask&(Y>408)),('hair',hairmask),('skin',skinmask&panels),('shoes',shoemask)]:
 _,inds=distance_transform_edt(~mask,return_indices=True);maps[key]=im[inds[0],inds[1]]
# Captured position & skin weights for the live rig. Bone pivots match the
# image's actual shoulders, elbows, hips, knees and ankles, not generic sizes.
bones=[{'name':'Spine','parent':-1,'p':(0,0,0),'end':(0,1.54,0)},{'name':'Head','parent':0,'p':P(237.5,142,598),'end':P(237.5,52,600)}]
for label,s in [('L',1),('R',-1)]:
 # LEFT/RIGHT use model coordinates; mirrored positions match each panel.
 x=lambda d:FRONT-d*s
 shoulder=P(x(94),191,591);elbow=P(x(134),305,591);wrist=P(x(179),418,605)
 hip=P(x(47),453,602);knee=P(x(72),622,594);ankle=P(x(87),808,575)
 for nm,par,pt,en in [('UpperArm',0,shoulder,elbow),('Forearm',len(bones),elbow,wrist),('Hand',len(bones)+1,wrist,P(x(185),483,606)),('Thigh',0,hip,knee),('Shin',len(bones)+3,knee,ankle),('Foot',len(bones)+4,ankle,P(x(87),851,642))]:
  bones.append({'name':nm+'_'+label,'parent':par,'p':pt,'end':en})
# Correct parent indices by name explicitly (avoid loop-dependent offsets).
for i,b in enumerate(bones):
 if i<2:continue
 nm,label=b['name'].split('_');par={'UpperArm':'Spine','Forearm':'UpperArm_'+label,'Hand':'Forearm_'+label,'Thigh':'Spine','Shin':'Thigh_'+label,'Foot':'Shin_'+label}[nm]
 b['parent']=next(j for j,v in enumerate(bones) if v['name']==par)
NAMES={b['name']:i for i,b in enumerate(bones)}

# Reset scene and establish material slots.
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
for o in list(bpy.data.meshes):
 if o.users==0:bpy.data.meshes.remove(o)
MATS={}
for kind in ['sweater','pants','skin','shoes','hair','head']:
 m=bpy.data.materials.new(kind.title());m.use_nodes=True;nt=m.node_tree;bs=nt.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.88
 if kind!='head':
  n=nt.nodes.new('ShaderNodeVertexColor');n.layer_name='Paint';nt.links.new(n.outputs['Color'],bs.inputs['Base Color'])
 MATS[kind]=m

def interp(rows,step=7):
 # Interpolate measured cross sections, preserving their silhouette.
 out=[]
 for a,b in zip(rows,rows[1:]):
  n=max(1,int(math.ceil(abs(b[0]-a[0])/step)))
  for i in range(n):out.append(tuple((1-i/n)*x+i/n*y for x,y in zip(a,b)))
 out.append(rows[-1]);return out

def ring_obj(name,rows,kind,n=28,step=7,fold=.0,face=False):
 # row: front-panel y, left x, right x; side back x, side front x
 rows=interp(rows,step)
 vs=[];fs=[];uv=[]
 for j,(y,left,right,sideback,sidefront) in enumerate(rows):
  cx=(left+right)/2;rx=(right-left)/2;sz=(sideback+sidefront)/2;rz=(sidefront-sideback)/2
  for k in range(n):
   a=2*pi*k/n; # a=0 faces camera from front
   # slightly angular sections: broad front cloth shell, never a cylinder.
   power=.85 if kind in ('sweater','pants','shoes') else .82 if face else 1
   sau=math.copysign(abs(sin(a))**power,sin(a));cau=math.copysign(abs(cos(a))**power,cos(a))
   noise=fold*(.45*sin(a*6+y*.10)+.28*cos(a*9-y*.07)+.24*sin(a*3+y*.19))
   xx=cx+rx*sau*(1+noise);sx=sz+rz*cau*(1+noise)
   if face:
    # shape the orbital ridge, eye sockets, nose and the mouth in the
    # portrait itself. Side depth already follows the source profile.
    ga=lambda c,r:math.exp(-((abs(math.atan2(sin(a),cos(a)))-c)/r)**2)
    gy=lambda c,r:math.exp(-((y-c)/r)**2)
    if cos(a)>0:
     sx+=3.2*gy(101,7)*ga(0,.18)+2.0*gy(90,12)*ga(0,.15)-2.0*gy(84,5)*ga(.47,.25)+1.5*gy(118,6)*ga(0,.42)+2.4*gy(106,16)*ga(.77,.35)
   vs.append(B(P(xx,y,sx)));uv.append((k/n,j/max(1,len(rows)-1)))
 for j in range(len(rows)-1):
  for k in range(n):i=j*n+k;q=j*n+(k+1)%n;fs.extend([(i,q,i+n),(q,q+n,i+n)])
 fs.extend([tuple(range(n-1,-1,-1)),tuple((len(rows)-1)*n+i for i in range(n))])
 me=bpy.data.meshes.new(name);me.from_pydata(vs,[],fs);me.update();ob=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(ob);me.materials.append(MATS[kind])
 # Outward normals regardless of cross-section order.
 bpy.context.view_layer.objects.active=ob;ob.select_set(True);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT');ob.select_set(False)
 if face:
  layer=me.uv_layers.new(name='PortraitUV')
  # U wraps with front at .5, back at 0/1; V uses actual physical head height.
  for poly in me.polygons:
   vals=[]
   for loopi in poly.loop_indices:
    idx=me.loops[loopi].vertex_index;k=idx%n;y=rows[idx//n][0]
    u=(k/n+.5)%1;v=(rows[-1][0]-y)/(rows[-1][0]-rows[0][0]);vals.append([u,v])
   if max(v[0] for v in vals)-min(v[0] for v in vals)>.5:
    for v in vals:
     if v[0]<.5:v[0]+=1
   for li,coord in zip(poly.loop_indices,vals):layer.data[li].uv=coord
 return ob

def mirror(rows):
 return [(y,2*FRONT-r,2*FRONT-l,b,f) for y,l,r,b,f in rows]
# Measured cross sections from the actual front and side illustrations.
torso=[(147,207,268,565,626),(156,191,284,551,631),(165,170,304,541,638),(177,143,332,534,643),(193,137,338,530,650),(214,145,330,531,656),(238,150,324,534,662),(263,158,317,539,666),(285,159,316,543,667),(307,160,315,541,669),(329,157,315,538,672),(349,153,321,537,674),(364,159,316,541,670),(378,155,319,543,667),(390,153,320,541,669),(400,157,319,543,666),(414,156,320,542,665),(424,157,320,543,664)]
sleeve=[(172,132,182,548,622),(190,120,168,541,625),(209,112,158,541,626),(230,106,153,544,627),(250,101,146,547,630),(273,88,136,550,632),(292,82,126,552,633),(308,75,119,554,632),(330,65,113,557,634),(350,51,105,557,632),(367,46,95,560,632),(382,46,85,565,629),(399,41,78,569,628),(418,42,74,574,626),(424,44,72,576,624)]
hips=[(410,158,320,545,665),(430,153,324,542,666),(452,144,330,542,666),(477,141,334,546,664),(499,147,329,548,658),(511,163,313,552,652)]
leg=[(459,144,233,545,660),(479,141,234,546,659),(501,140,231,549,656),(523,137,226,551,653),(548,133,222,552,651),(568,137,216,550,649),(589,139,210,547,646),(610,134,207,545,640),(630,129,201,542,634),(650,123,202,540,629),(674,123,201,541,623),(696,122,195,540,619),(716,116,190,538,618),(735,113,188,534,618),(751,117,189,538,616),(768,122,185,542,613),(784,128,176,540,610),(803,128,174,548,604),(809,134,174,550,600)]
shoe=[(799,130,171,551,601),(805,125,171,547,608),(815,120,172,542,621),(826,111,171,541,643),(837,105,172,539,665),(848,101,173,539,677),(858,100,174,539,681),(868,100,174,539,681)]
hand=[(418,43,74,575,624),(428,40,72,576,630),(440,35,69,579,637),(450,32,62,586,641),(464,31,56,592,640),(478,34,52,594,637),(489,43,54,596,629),(501,48,55,599,620)]
thumb=[(435,56,72,596,630),(448,57,75,602,635),(459,61,74,605,635),(470,64,72,607,628)]
neck=[(135,218,258,577,632),(145,207,267,573,632),(153,206,268,565,627),(160,215,262,556,619)]
headrows=[(37,220,256,545,630),(46,206,270,546,639),(55,198,278,548,645),(64,197,279,549,646),(74,197,279,551,648),(83,197,279,552,645),(92,198,278,555,646),(101,200,276,560,647),(111,201,275,565,641),(121,204,272,569,641),(131,210,266,575,637),(139,218,258,580,632),(145,226,250,585,625)]
# Gentle volume through the cheeks and chin, relaxed cotton folds around joints.
torso=[(y,l-2*(y>190),r+2*(y>190),b-2*(y>200),f+2*(y>200)) for y,l,r,b,f in torso]
sleeve=[(y,l-2*(y<390),r+2*(y<390),b-2,f+2) for y,l,r,b,f in sleeve]
leg=[(y,l-3*(480<y<780),r+3*(480<y<780),b-2,f+3) for y,l,r,b,f in leg]
parts=[]
def combine(name,objs,kind,vox,ratio=.75):
 bpy.ops.object.select_all(action='DESELECT')
 for ob in objs:ob.select_set(True)
 bpy.context.view_layer.objects.active=objs[0];bpy.ops.object.join();ob=objs[0];ob.name=name
 # fuse shoulder, sleeve & hem intersections; no disconnected toy joints.
 ob.data.remesh_voxel_size=vox
 bpy.ops.object.voxel_remesh()
 sm=ob.modifiers.new('Relax fitted surface','SMOOTH');sm.factor=.44;sm.iterations=3;bpy.ops.object.modifier_apply(modifier=sm.name)
 dec=ob.modifiers.new('Game topology','DECIMATE');dec.ratio=ratio;bpy.ops.object.modifier_apply(modifier=dec.name)
 ob.data.materials.clear();ob.data.materials.append(MATS[kind])
 bpy.ops.object.select_all(action='DESELECT')
 return ob
parts.append(('sweater',combine('Sweater - seamless shoulders & cuffs',[ring_obj('Body',torso,'sweater',36,6,.025),ring_obj('Sleeve.L',sleeve,'sweater',28,6,.04),ring_obj('Sleeve.R',mirror(sleeve),'sweater',28,6,.04)],'sweater',.009,.18)))
parts.append(('pants',combine('Sweatpants - continuous seat & legs',[ring_obj('Seat',hips,'pants',36,6,.02),ring_obj('Leg.L',leg,'pants',28,6,.035),ring_obj('Leg.R',mirror(leg),'pants',28,6,.035)],'pants',.009,.16)))
for lab,rs in [('L',shoe),('R',mirror(shoe))]:parts.append(('shoes',ring_obj('Sneaker.'+lab,rs,'shoes',32,4,.008)))
for lab,rs,ts in [('L',hand,thumb),('R',mirror(hand),mirror(thumb))]:
 parts.append(('skin',combine('Hand.'+lab,[ring_obj('Palm',rs,'skin',24,4,.012),ring_obj('Thumb',ts,'skin',16,4,.006)],'skin',.006,.36)))
parts.append(('skin',ring_obj('Neck',neck,'skin',32,5,.0)))
head=ring_obj('Head - fitted portrait',headrows,'head',64,2,face=True);parts.append(('head',head))
# Ears shaped to the silhouette. Map them as skin, weighted to the head.
for side in [-1,1]:
 bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=9,radius=1,location=B((side*.082,1.685,.018)))
 o=bpy.context.object;o.name='Ear.'+str(side);o.scale=(.018,.021,.035);bpy.ops.object.transform_apply(location=True,rotation=True,scale=True);o.data.materials.append(MATS['skin']);parts.append(('skin',o));bpy.ops.object.select_all(action='DESELECT')
# Measured curl envelope; forehead hairline is high at the front, while
# sideburns and back of head extend lower as on the reference sheet.
hv=[];hf=[];n=56;rings=24
for j in range(rings):
 q=j/(rings-1)
 for k in range(n):
  a=k/n*2*pi;front=cos(a);side=abs(sin(a))
  line=60+26*side+58*max(0,-front)**2
  if front>.66:line=57+12*side+4*sin(a*13)
  y=line+(15-line)*sin(q*pi/2)
  edge=(.82+.28*min(1,q/.19))*(1+.075*sin(q*pi));rx=(59-7*max(0,front))*cos(q*pi/2)*edge;rz=(56+5*max(0,-front))*cos(q*pi/2)*edge
  # coherent curl clumps instead of a generic smooth cap or a cloud of balls.
  ripple=(3.8*sin(a*23+q*18)+3.1*cos(a*14-q*31)+2.1*sin(a*38+q*42))*sin(pi*(q*.89+.055))
  xx=FRONT+(rx+ripple)*sin(a);sx=591+(rz+ripple)*cos(a)
  hv.append(B(P(xx,y+ripple*.28,sx)))
for j in range(rings-1):
 for k in range(n):i=j*n+k;b=j*n+(k+1)%n;hf.extend([(i,b,i+n),(b,b+n,i+n)])
hf.append(tuple(range(n-1,-1,-1)));hf.append(tuple((rings-1)*n+i for i in range(n)))
me=bpy.data.meshes.new('Curl shell');me.from_pydata(hv,[],hf);me.update();hair=bpy.data.objects.new('Hair - fitted curls',me);bpy.context.collection.objects.link(hair);me.materials.append(MATS['hair']);parts.append(('hair',hair))
bpy.context.view_layer.objects.active=hair;hair.select_set(True);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT');hair.select_set(False)
# Portrait map sampled from the large head study plus side head view.
# Seam shifted to back. Include the actual original facial details.
res=512
U,V=np.meshgrid(np.linspace(0,1,res),np.linspace(1,0,res))
theta=(U-.5)*2*pi
y=145-(145-37)*V
rx=np.interp(y,[r[0] for r in headrows],[(r[2]-r[1])/2 for r in headrows])
cx=np.interp(y,[r[0] for r in headrows],[(r[2]+r[1])/2 for r in headrows])
# Orient the projected face exactly as drawn. Head landmarks measured on
# the close-up: brows, eyes, nose, lips, jaw.
py=np.interp(y,[37,55,64,74,83,92,101,111,121,131,139,143],[240,268,292,313,347,372,400,423,455,487,516,524])
px=1427+(cx-FRONT+rx*np.sign(np.sin(theta))*np.abs(np.sin(theta))**.82)*3.15
portrait=sample(im,px,py)
# compensate source orientation: left side of image to left of front frame
frontw=np.clip((np.cos(theta)-.10)/.70,0,1)**.90
base=np.empty_like(portrait);base[:]=[.69,.45,.285]
# side view projection of actual head outline (no portrait background).
sidefront=np.interp(y,[r[0] for r in headrows],[r[4] for r in headrows]);sideback=np.interp(y,[r[0] for r in headrows],[r[3] for r in headrows])
sidepx=(sideback+sidefront)/2+(sidefront-sideback)/2*np.cos(theta)
sidecol=sample(maps['skin'],sidepx,y)
sidew=np.clip(np.abs(np.sin(theta))*.75,0,.75)[...,None]
base=base*(1-sidew)+sidecol*sidew
tex=base*(1-frontw[...,None])+portrait*frontw[...,None]
# Avoid grey studio pixels at the chin/jaw or blank source at hairline.
invalid=((portrait.max(axis=2)-portrait.min(axis=2)<.10)&(portrait.mean(axis=2)>.40))
tex[invalid]=base[invalid]
Image.fromarray(np.uint8(np.clip(tex*255,0,255))).save(ASSETS/'ali-v2-face.jpg',quality=96,subsampling=0)
young=tex.copy();a=np.abs(theta);stubble=np.clip((y-115)/26,0,1)*.82
lips=np.exp(-((y-119)/5.8)**2)*np.exp(-(a/.40)**4)
stubble*=1-lips
clean=base*.88+np.array([.13,.09,.06]);young=young*(1-stubble[...,None])+clean*stubble[...,None]
Image.fromarray(np.uint8(np.clip(young*255,0,255))).save(ASSETS/'ali-v2-face-young.jpg',quality=95,subsampling=0)
# Replace portrait material's node texture with the same UV map used in game.
headmat=MATS['head'];nt=headmat.node_tree;texnode=nt.nodes.new('ShaderNodeTexImage');texnode.image=bpy.data.images.load(str(ASSETS/'ali-v2-face.jpg'));texnode.image.pack();nt.links.new(texnode.outputs['Color'],nt.nodes.get('Principled BSDF').inputs['Base Color'])

def gamepos(v):return np.array([v.x,v.z,-v.y])
def gamenorm(v):return np.array([v.x,v.z,-v.y])
def smoothstep(v):v=np.clip(v,0,1);return v*v*(3-2*v)
def skinweights(kind,p,name):
 x,y,z=p;xp=FRONT-x/S;yp=ground-y/S;lab='L' if x>=0 else 'R';ids=[];ws=[]
 def setws(pairs):
  pairs=[(NAMES[k],max(0,v)) for k,v in pairs if v>1e-5]
  pairs=sorted(pairs,key=lambda x:-x[1])[:4];s=sum(w for _,w in pairs) or 1
  return ([j for j,_ in pairs]+[0]*4)[:4],([w/s for _,w in pairs]+[0]*4)[:4]
 if kind in ('head','hair') or name.startswith('Ear'):return setws([('Head',1)])
 if name.startswith('Neck'):t=smoothstep((y-1.53)/.08);return setws([('Head',t),('Spine',1-t)])
 if kind=='skin':return setws([('Hand_'+lab,1)])
 if kind=='shoes':return setws([('Foot_'+lab,1)])
 if kind=='sweater':
  dist=abs(x);# width of shoulder/torso at this y; sleeve starts outside.
  # Avoid picking torso vertices at waist; the reference arm centers move
  # outward as they descend.
  boundary=np.interp(yp,[147,180,205,240,280,320,370,424],[.16,.164,.191,.182,.173,.184,.204,.222])
  arm=smoothstep((dist-boundary+.035)/.075)
  f=smoothstep((yp-272)/66)
  return setws([('Spine',1-arm),('UpperArm_'+lab,arm*(1-f)),('Forearm_'+lab,arm*f)])
 if kind=='pants':
  hip=smoothstep((yp-445)/60)
  kneeblend=smoothstep((yp-585)/74)
  return setws([('Spine',1-hip),('Thigh_'+lab,hip*(1-kneeblend)),('Shin_'+lab,hip*kneeblend)])
 return setws([('Spine',1)])

def painted(kind,points,normals):
 x,y,z=points.T;nx,ny,nz=normals.T;yp=ground-y/S;fx=FRONT-x/S;bx=BACK+x/S;sx=SIDE-z/S
 if kind=='head':return np.ones((len(x),3))
 # Front/back projection provides real texture from the approved sheet.
 f=sample(maps[kind],fx,yp);b=sample(maps[kind],bx,yp);s=sample(maps[kind],sx,yp)
 fw=np.maximum(-nz,0)**1.35;bw=np.maximum(nz,0)**1.35;sw=np.abs(nx)**1.65
 # Side-view arm overlaps body on the sheet; on body side use a blend,
 # so no stray hand or sleeve image appears in the torso.
 if kind in ('sweater','pants'): sw*=.65
 # Torso side view uses painter's side folds only where the matching item is visible.
 d=fw+bw+sw+1e-6
 rgb=(f*fw[:,None]+b*bw[:,None]+s*sw[:,None])/d[:,None]
 # Top/down faces choose the nearest relevant front/back sample.
 fallback=d<.1;rgb[fallback]=(f[fallback]+b[fallback])*.5
 # Preserve concept's tonal contrast but slightly lift dark fabric for
 # real-time directional light, rather than baking black values into shadow.
 if kind in ('sweater','pants'):rgb=np.clip(rgb*1.13+.025,0,1)
 if kind=='hair':rgb=np.clip(rgb*.76+.008,0,1)
 return lin(rgb)
# Rig in original A-pose, in Blender coordinates.
armdata=bpy.data.armatures.new('Ali reference skeleton');arm=bpy.data.objects.new('Ali · rig',armdata);bpy.context.collection.objects.link(arm)
bpy.context.view_layer.objects.active=arm;arm.select_set(True);bpy.ops.object.mode_set(mode='EDIT')
for b in bones:
 eb=armdata.edit_bones.new(b['name']);eb.head=B(b['p']);eb.tail=B(b['end']);
 if b['parent']>=0:eb.parent=armdata.edit_bones[bones[b['parent']]['name']]
bpy.ops.object.mode_set(mode='OBJECT');arm.select_set(False);arm.show_in_front=True
# Bake paint & normalized skin weights, preserve topology for runtime.
payload=bytearray()
def put(arr,dtype):
 while len(payload)%4:payload.append(0)
 a=np.asarray(arr,dtype=dtype);v={'offset':len(payload),'count':a.size,'type':dtype};payload.extend(a.tobytes());return v
manifest={'version':1,'height':1.84,'bones':bones,'parts':[]}
for kind,ob in parts:
 me=ob.data;me.update()
 for poly in me.polygons:poly.use_smooth=kind not in ('hair',)
 # Recalculate normals on mesh data after smoothing.
 me.update();points=np.array([gamepos(v.co) for v in me.vertices]);normals=np.array([gamenorm(v.normal) for v in me.vertices])
 colors=painted(kind,points,normals);ca=me.color_attributes.new(name='Paint',type='FLOAT_COLOR',domain='POINT')
 for i,c in enumerate(colors):ca.data[i].color=(*c,1)
 groups=[ob.vertex_groups.new(name=b['name']) for b in bones];js=[];ws=[]
 for i,p in enumerate(points):
  j,w=skinweights(kind,p,ob.name);js.append(j);ws.append(w)
  for bi,wei in zip(j,w):
   if wei>1e-5:groups[bi].add([i],wei,'REPLACE')
 ob.parent=arm;mod=ob.modifiers.new('Ali skin','ARMATURE');mod.object=arm
 me.calc_loop_triangles();ps=[];ns=[];cs=[];uvs=[];joints=[];weights=[];indices=[];lookup={}
 for tri in me.loop_triangles:
  for v,lo in zip(tri.vertices,tri.loops):
   uv=tuple(me.uv_layers.active.data[lo].uv) if kind=='head' and me.uv_layers.active else (0,0)
   key=(v,uv) if kind=='head' else v
   idx=lookup.get(key)
   if idx is None:
    idx=len(ps);lookup[key]=idx;ps.append(points[v]);ns.append(normals[v]);cs.append(colors[v]);joints.append(js[v]);weights.append(ws[v]);uvs.append(uv)
   indices.append(idx)
 manifest['parts'].append({'name':ob.name,'kind':kind,'position':put(ps,'<f4'),'normal':put(ns,'<f4'),'color':put(cs,'<f4'),'uv':put(uvs,'<f4'),'joints':put(joints,'<u2'),'weights':put(weights,'<f4'),'index':put(indices,'<u4')})
print('Parts:',[(p['name'],p['index']['count']//3) for p in manifest['parts']])
# Store the real source rig with packed face texture, then compact game data.
bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=arm;arm.select_set(True)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'art/ali-v2.blend'),compress=True)
(ASSETS/'ali-v2.bin').write_bytes(payload)
(ASSETS/'ali-v2.json').write_text(json.dumps(manifest,separators=(',',':')))
print('Runtime bytes:',len(payload))
# Optional offline render front, reference cross-section fit; no UI needed.
if '--render' in sys.argv:
 scene=bpy.context.scene;scene.render.engine='BLENDER_EEVEE_NEXT';scene.render.resolution_x=560;scene.render.resolution_y=820;scene.render.resolution_percentage=100
 scene.world.color=(.29,.29,.29);scene.view_settings.view_transform='Standard';scene.view_settings.look='Medium High Contrast' if False else 'None';scene.view_settings.exposure=.15
 def light(name,loc,power,size):
  d=bpy.data.lights.new(name,'AREA');d.energy=power;d.shape='DISK';d.size=size;ob=bpy.data.objects.new(name,d);scene.collection.objects.link(ob);ob.location=loc;ob.rotation_euler=(Vector((0,0,.9))-ob.location).to_track_quat('-Z','Y').to_euler()
 light('Key',(-2.3,4,4),290,4);light('Fill',(2.2,2.4,2.2),150,3);light('Rim',(0,-3,3),230,3)
 cam=bpy.data.cameras.new('Front');cam.type='ORTHO';cam.ortho_scale=2.08;co=bpy.data.objects.new('Front',cam);scene.collection.objects.link(co);co.location=(0,5,.94);co.rotation_euler=(Vector((0,0,.94))-co.location).to_track_quat('-Z','Y').to_euler();scene.camera=co
 scene.render.filepath='/tmp/ali-ref-front.png';bpy.ops.render.render(write_still=True)
 co.location=(3.4,-3.6,1.05);co.rotation_euler=(Vector((0,0,.94))-co.location).to_track_quat('-Z','Y').to_euler();scene.render.filepath='/tmp/ali-ref-back.png';bpy.ops.render.render(write_still=True)
