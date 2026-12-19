// Original articulated low-poly people. Deforming limbs, actual foot joints,
// painted faces, asymmetrical hair, and age/outfit variations. Metres, front -Z.
import * as T from '../vendor/three.module.js';
import {mergeGeometries} from '../vendor/BufferGeometryUtils.js';
const PI=Math.PI,clamp=T.MathUtils.clamp,mix=T.MathUtils.lerp;
const loader=new T.TextureLoader(),materialCache=new Map();
const texture=(name)=>{const t=loader.load(new URL('../assets/'+name,import.meta.url).href);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
const faceAdult=texture('ali-face.jpg'),faceYoung=texture('ali-young-face.jpg');
const clothMap=texture('textures/fabric-detail.jpg');clothMap.wrapS=clothMap.wrapT=T.RepeatWrapping;clothMap.repeat.set(3,3);
const rng=(seed)=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const mat=(color,roughness=.88,map=null)=>new T.MeshStandardMaterial({color,roughness,map,vertexColors:true});
function mesh(parent,geo,m,shadow=true){const o=new T.Mesh(geo,m);o.castShadow=shadow;o.receiveShadow=false;parent.add(o);return o}
function paintGeometry(g,f){const pos=g.getAttribute('position'),a=[];for(let i=0;i<pos.count;i++){const v=f?f(pos.getX(i),pos.getY(i),pos.getZ(i),i):1;a.push(v,v,v)}g.setAttribute('color',new T.Float32BufferAttribute(a,3));return g}
function orb(parent,x,y,z,rx,ry,rz,m,seg=12,step=8){
 const g=paintGeometry(new T.SphereGeometry(1,seg,step));const o=mesh(parent,g,m);o.position.set(x,y,z);o.scale.set(rx,ry,rz);return o;
}
// Horizontal cross sections: centre, width, depth. The map runs along the
// surface instead of floating through it, and normals are smooth at the seam.
export function ringGeometry(rows,n=24,detail=null,colorFn=null){
 rows=[...rows].sort((a,b)=>a[0]-b[0]);const v=[],uv=[],idx=[],c=[];
 const y0=rows[0][0],y1=rows.at(-1)[0];
 for(let j=0;j<rows.length;j++){const [y,rx,rz,cx=0,cz=0]=rows[j];
  for(let k=0;k<=n;k++){const a=-PI+k*2*PI/n;let p=[cx+rx*Math.sin(a),y,cz-rz*Math.cos(a)];if(detail)p=detail(p,a,j,rows);
   v.push(...p);uv.push(k/n,(y-y0)/(y1-y0));const shade=colorFn?colorFn(p,a,j):1;c.push(shade,shade,shade);
  }
 }
 for(let j=0;j<rows.length-1;j++)for(let k=0;k<n;k++){const a=j*(n+1)+k,b=a+1,d=a+n+1,e=d+1;idx.push(a,d,b,b,d,e);}
 for(let k=1;k<n-1;k++){idx.push(0,k,k+1);const o=(rows.length-1)*(n+1);idx.push(o,o+k+1,o+k);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(idx);g.computeVertexNormals();
 const normals=g.getAttribute('normal');for(let j=0;j<rows.length;j++){const a=j*(n+1),b=a+n;const p=new T.Vector3().fromBufferAttribute(normals,a).add(new T.Vector3().fromBufferAttribute(normals,b)).normalize();normals.setXYZ(a,p.x,p.y,p.z);normals.setXYZ(b,p.x,p.y,p.z);}
 return g;
}
const clothFold=(amp=.006)=>(p,a,j)=>{
 const k=1+amp/.12*(.50*Math.sin(a*6+j*.82)+.32*Math.sin(a*11-j*1.6)+.18*Math.cos(a*3+j*2.4));
 return [p[0]*k,p[1],p[2]*k];
};
const clothColor=(p,a,j)=>.93+.075*Math.sin(a*4+j*.9)+.040*Math.sin(a*9-j*1.7)-.065*Math.exp(-Math.pow((Math.abs(a)-PI/2)/.085,2));
function profile(parent,rows,m,n=24,detail=null,shade=null){return mesh(parent,ringGeometry(rows,n,detail,shade),m)}
function seam(parent,points,m,r=.0025){const p=points.map(x=>new T.Vector3(...x));const curve=new T.CatmullRomCurve3(p);return mesh(parent,paintGeometry(new T.TubeGeometry(curve,Math.max(8,p.length*3),r,5,false)),m,false)}
function mergeRigid(parent){
 const buckets=new Map();
 for(const obj of [...parent.children]){
  if(!obj.isMesh||obj.isSkinnedMesh||obj.isInstancedMesh||Array.isArray(obj.material))continue;
  const key=obj.material.uuid+'|'+obj.castShadow;if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(obj);
 }
 for(const parts of buckets.values()){
  if(parts.length<2)continue;
  const gs=parts.map(p=>{p.updateMatrix();const g=p.geometry.index?p.geometry.toNonIndexed():p.geometry.clone();return g.applyMatrix4(p.matrix)});
  const geo=mergeGeometries(gs);gs.forEach(g=>g.dispose());if(!geo)continue;
  mesh(parent,geo,parts[0].material,parts[0].castShadow);for(const p of parts){p.removeFromParent();p.geometry.dispose();}
 }
}
function shadeMaterial(color,kind='cloth'){
 const key=color+':'+kind;if(materialCache.has(key))return materialCache.get(key);
 let m;
 if(kind==='cloth'){m=mat(color,.95,clothMap);m.color.multiplyScalar(2.10);}
 else m=mat(color,kind==='skin'?.83:.89);
 materialCache.set(key,m);return m;
}
export function genericFace(skinColor,seed,age,options={}){
 // Original distinct NPCs: baked eye/socket, iris, eyebrow, lips, cheek,
 // nose and optional beard shapes, on a continuous cylindrical map.
 const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),skin=new T.Color(skinColor),srgb='#'+skin.getHexString(),rand=rng(seed);
 x.fillStyle=srgb;x.fillRect(0,0,256,256);
 const tint=(f)=>'#'+skin.clone().multiplyScalar(f).getHexString();
 const grad=x.createLinearGradient(0,0,256,0);grad.addColorStop(0,tint(.78));grad.addColorStop(.33,tint(.93));grad.addColorStop(.5,tint(1.10));grad.addColorStop(.67,tint(.9));grad.addColorStop(1,tint(.78));x.fillStyle=grad;x.fillRect(0,0,256,256);
 function ellipse(cx,cy,rx,ry,col){x.fillStyle=col;x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,PI*2);x.fill()}
 function soft(cx,cy,rx,ry,color){x.save();x.translate(cx,cy);x.scale(rx,ry);const g=x.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,color);g.addColorStop(1,'#00000000');x.fillStyle=g;x.fillRect(-1,-1,2,2);x.restore()}
 const feminine=options.gender==='female',eyeX=16+rand()*5,eyeY=98+rand()*5,brow='#'+new T.Color(0x39312a).lerp(skin,.14).getHexString();
 for(const s of [-1,1]){let cx=128+s*eyeX;
  soft(cx,eyeY,18,20,'#3a190d65');ellipse(cx,eyeY,9,feminine?5:4.5,'#36302b');ellipse(cx,eyeY+.3,8.1,3.4,'#d6cabe');ellipse(cx+s*.9,eyeY,3.5,3.7,'#514238');ellipse(cx+s*.9,eyeY,1.6,2,'#201b18');
  ellipse(cx+s*.3,eyeY-1.2,.85,.85,'#e8e7d8');
  x.strokeStyle=brow;x.lineWidth=feminine?2.5:3.6;x.lineCap='round';x.beginPath();x.moveTo(cx-9,eyeY-11);x.quadraticCurveTo(cx,eyeY-17+(s*rand()),cx+9,eyeY-10);x.stroke();
  soft(cx,eyeY+25,15,18,'#a64d3529');soft(128+s*8,136,7,17,'#43200e35');
 }
 soft(128,119,6,21,'#ffceaa42');ellipse(123,139,2.1,1.6,tint(.40));ellipse(133,139,2.1,1.6,tint(.40));
 const lips=skin.clone().lerp(new T.Color(0x9a5549),.45);ellipse(128,169,12+rand()*3,4.8,'#'+lips.getHexString());x.strokeStyle=tint(.42);x.lineWidth=1.2;x.beginPath();x.moveTo(114,168);x.quadraticCurveTo(128,171,142,168);x.stroke();soft(128,181,13,8,'#4225172c');
 if(!feminine&&age==='adult'&&seed%3===0){soft(128,195,32,26,'#30241e65');soft(128,155,13,8,'#30241e48')}
 for(let i=0;i<6000;i++){const v=rand();x.fillStyle=v<.5?'#342c2207':'#fff4df07';x.fillRect(rand()*256,rand()*256,1,1)}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=2;return t;
}
// Limb has a true 2-bone mesh. Vertices around the bend are blended, so there
// is no detached knee/elbow cylinder or open joint as the player moves.
function limb(parent,rows,material,origin,lenA,lenB,n=24,detail=clothFold(.005),groups=null){
 const g=ringGeometry(rows,n,detail,clothColor),p=g.getAttribute('position'),si=[],sw=[];
 for(let i=0;i<p.count;i++){let f=clamp((-p.getY(i)-lenA+.095)/.19,0,1);f=f*f*(3-2*f);si.push(0,1,0,0);sw.push(1-f,f,0,0)}
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4));
 let materials=material;
 if(groups){g.clearGroups();let current=-1,begin=0;let ix=g.index;for(let k=0;k<ix.count;k+=3){const y=(p.getY(ix.getX(k))+p.getY(ix.getX(k+1))+p.getY(ix.getX(k+2)))/3,idx=groups(y);if(idx!==current){if(k>begin)g.addGroup(begin,k-begin,current);current=idx;begin=k}}g.addGroup(begin,ix.count-begin,current);}
 const m=new T.SkinnedMesh(g,materials);m.position.set(...origin);m.castShadow=true;m.receiveShadow=false;m.frustumCulled=false;parent.add(m);
 const upper=new T.Bone(),lower=new T.Bone(),end=new T.Bone();lower.position.y=-lenA;end.position.y=-lenB;upper.add(lower);lower.add(end);m.add(upper);m.updateMatrixWorld(true);m.bind(new T.Skeleton([upper,lower]));return {upper,lower,end,mesh:m,lenA,lenB};
}
function sneaker(parent,color){
 const upper=shadeMaterial(color,'shoe'),sole=shadeMaterial(0xd6d0c4,'shoe'),tread=shadeMaterial(0x6e6b61,'shoe'),laces=shadeMaterial(0xeae6db,'shoe'),panels=shadeMaterial(new T.Color(color).multiplyScalar(.78).getHex(),'shoe');
 profile(parent,[[-.084,.063,.117,0,-.045],[-.073,.068,.121,0,-.045],[-.064,.069,.122,0,-.045]],tread,24);
 profile(parent,[[-.068,.069,.123,0,-.045],[-.036,.071,.123,0,-.045],[-.028,.067,.119,0,-.044]],sole,24);
 profile(parent,[[-.033,.067,.118,0,-.045],[-.006,.068,.115,0,-.044],[.022,.064,.105,0,-.035],[.046,.056,.08,0,-.012],[.057,.047,.055,0,.007]],upper,24);
 profile(parent,[[.029,.046,.055,0,.012],[.071,.045,.045,0,.009],[.075,.042,.042,0,.009]],panels,18);
 for(let s of [-1,1])seam(parent,[[s*.063,-.015,-.111],[s*.068,-.006,-.038],[s*.06,.018,.025]],panels,.003);
 for(let i=0;i<5;i++){const z=-.095+i*.017,y=.019+i*.005;seam(parent,[[-.027,y,z],[0,y+.008,z],[.027,y,z]],laces,.0026)}
}
function makeHead(body,o,skin,hair,young,seed){
 const head=new T.Group();head.position.y=1.51;body.add(head);const rand=rng(seed+81);
 const w=young?1.03:1;
 const rows=[[0,.054,.053,0,-.008],[.024,.073,.070,0,-.003],[.054,.087,.084,0,.002],[.091,.098,.091,0,.003],[.13,.102,.095,0,.006],[.167,.102,.096,0,.006],[.203,.099,.095,0,.014],[.235,.094,.091,0,.017],[.263,.078,.077,0,.019],[.283,.035,.043,0,.019]];
 const faceMap=o.ali?(young?faceYoung:faceAdult):genericFace(o.skin??0xb3815b,seed,young?'young':'adult');
 const face=mat(0xffffff,.83,faceMap);
 const detail=(p,a)=>{
  const y=p[1],front=Math.max(0,Math.cos(a)),ga=(cx,r)=>Math.exp(-Math.pow((Math.abs(a)-cx)/r,2)),gy=(cy,r)=>Math.exp(-Math.pow((y-cy)/r,2));
  // Project eye sockets, cheekbones, brow ridge, bridge and nose onto a
  // single watertight head instead of sticking spheres onto the face.
  const nose=.026*gy(.119,.024)*ga(0,.19)+.017*gy(.154,.060)*ga(0,.12)+.009*gy(.107,.017)*ga(.16,.13);
  const socket=-.007*gy(.177,.021)*ga(.48,.20),brow=.006*gy(.200,.016)*ga(.50,.35),cheek=.007*gy(.132,.036)*ga(.85,.35);
  const lips=.007*gy(.079,.022)*ga(0,.40),chin=.004*gy(.035,.023)*ga(0,.55);
  return [p[0]*w,y,p[2]-front*(nose+socket+brow+cheek+lips+chin)];
 };
 // Dense head sections capture the detail functions at feature landmarks.
 const fine=[];for(let j=0;j<rows.length-1;j++){for(let k=0;k<4;k++){let f=k/4;fine.push(rows[j].map((v,i)=>mix(v,rows[j+1][i],f)))}}fine.push(rows.at(-1));profile(head,fine,face,48,detail);
 const earmat=skin,earInner=shadeMaterial(new T.Color(o.skin??0xb3815b).multiplyScalar(.65).getHex(),'skin');
 for(let s of [-1,1]){let ear=orb(head,s*.103,.151,.013,.018,.037,.024,earmat,14,9);ear.rotation.z=s*-.17;orb(head,s*.115,.15,.001,.006,.022,.013,earInner,10,7);}
 // A hair cap with a mapped hairline. Curls are small and integrated
 // with the cap rather than large spheres sitting on top of the head.
 const curly=o.ali||(!o.teacher&&seed%4===0),hairBase=hair;
 const hairGeo=new T.BufferGeometry(),v=[],ix=[],cols=[],uv=[],N=40,R=14;
 for(let j=0;j<=R;j++){let q=j/R;for(let k=0;k<=N;k++){const a=-PI+k*2*PI/N;let front=Math.cos(a),lineY=front>.28?.216+.012*front:front<-.3?.133+.019*(front+1):.155+.031*(front+.3)/.58;
  if(o.teacher)lineY+=front>.45?.015:0;const rx=(.107+.009*Math.sin(a*7))*Math.cos(q*PI/2),rz=(.103+.007*Math.sin(a*5+1))*Math.cos(q*PI/2);
  let noise=curly?.004*(Math.sin(k*2.1+j*3.1)+Math.cos(k*1.5-j*2)): .0016*Math.sin(k*5+j*2);
  v.push((rx+noise)*Math.sin(a),mix(lineY,curly?.313:.291,Math.sin(q*PI/2))+noise,.017-(rz+noise)*Math.cos(a));
  let sh=.76+.23*rand();cols.push(sh,sh,sh);uv.push(k/N,q);
 }}
 for(let j=0;j<R;j++)for(let k=0;k<N;k++){let a=j*(N+1)+k,b=a+1,d=a+N+1,e=d+1;ix.push(a,d,b,b,d,e)}
 hairGeo.setAttribute('position',new T.Float32BufferAttribute(v,3));hairGeo.setAttribute('color',new T.Float32BufferAttribute(cols,3));hairGeo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));hairGeo.setIndex(ix);hairGeo.computeVertexNormals();mesh(head,hairGeo,hairBase);
 if(curly){
  const geometry=paintGeometry(new T.IcosahedronGeometry(1,2),(x,y,z,i)=>.84+.16*Math.sin(i*2.4)**2);
  const curls=new T.InstancedMesh(geometry,hairBase,72);curls.castShadow=true;const temp=new T.Object3D();
  for(let i=0;i<72;i++){let a=i*2.399963,ring=(i+.5)/72,theta=Math.acos(1-1.28*ring),u=Math.sin(theta),z=.017+.110*u*Math.cos(a),y=.231+.079*Math.cos(theta);if(z<-.045)y=Math.max(y,.244);else if(z>.05)y-=.012;
   let r=.014+rand()*.011;temp.position.set(.104*u*Math.sin(a),y,z);temp.rotation.set(rand()*PI,rand()*PI,rand()*PI);temp.scale.set(r,r*(.83+rand()*.45),r);temp.updateMatrix();curls.setMatrixAt(i,temp.matrix)}
  head.add(curls);
 }
 return head;
}
export function createActor(scene,o={}){
 const root=new T.Group();scene.add(root);root.scale.setScalar(o.scale??1);const body=new T.Group();root.add(body);
 const seed=((o.skin??0xb3815b)^(o.shirt??0x695640))>>>0,young=o.age==='young',long=o.longSleeves??(o.teacher||o.ali&&o.age!=='young'||o.sleeves===o.shirt),skinColor=o.skin??(o.ali?0xb98158:0xac7c57);
 const shirt=shadeMaterial(o.shirt??0x695640),sleeve=shadeMaterial(o.sleeves??o.shirt??0x695640),pants=shadeMaterial(o.pants??0x424a4a),skin=shadeMaterial(skinColor,'skin'),hair=shadeMaterial(o.hair??0x29221e,'hair');
 const rib=shadeMaterial(new T.Color(o.shirt??0x695640).multiplyScalar(.76).getHex(),'cloth'),pantsRib=shadeMaterial(new T.Color(o.pants??0x424a4a).multiplyScalar(.78).getHex(),'cloth');
 // Body proportions in the original concept, with closer chest, waist,
 // hips and shoulder contours than the older mannequin.
 const torso=profile(body,[[.921,.197,.117,0,.012],[.956,.200,.121,0,.011],[.995,.186,.113,0,.014],[1.05,.177,.107,0,.010],[1.14,.177,.109,0,.008],[1.235,.192,.113,0,.008],[1.33,.214,.11,0,.012],[1.40,.205,.101,0,.018],[1.443,.151,.080,0,.009],[1.468,.083,.068,0,0]],shirt,28,clothFold(.009),clothColor);
 profile(body,[[.917,.194,.12,0,.012],[.935,.201,.124,0,.012],[.958,.201,.123,0,.012]],rib,28,clothFold(.003),clothColor);
 for(const s of [-1,1])seam(body,[[s*.08,1.464,.006],[s*.145,1.438,.015],[s*.194,1.404,.019]],rib,.0028);
 profile(body,[[1.445,.089,.072],[1.47,.085,.066],[1.48,.077,.062]],rib,24);
 profile(body,[[.867,.153,.087,0,.016],[.912,.17,.11,0,.009],[.965,.174,.104,0,.013],[1.005,.151,.097]],pants,24,clothFold(.006),clothColor);
 profile(body,[[1.442,.066,.059],[1.49,.065,.058],[1.535,.073,.061]],skin,24);
 const head=makeHead(body,{...o,skin:skinColor},skin,hair,young,seed);
 if(o.backpack){const bag=shadeMaterial(0x364b5a),pocket=shadeMaterial(0x273947),strap=shadeMaterial(0x465360);profile(body,[[1.04,.135,.075,0,.189],[1.10,.173,.096,0,.211],[1.34,.173,.098,0,.211],[1.416,.13,.07,0,.199]],bag,22,clothFold(.004),clothColor);profile(body,[[1.077,.118,.033,0,.29],[1.115,.132,.055,0,.31],[1.23,.129,.052,0,.31],[1.25,.109,.035,0,.30]],pocket,20);for(let s of [-1,1])seam(body,[[s*.12,1.02,-.095],[s*.14,1.30,-.104],[s*.123,1.43,-.051],[s*.11,1.45,.10]],strap,.021);}
 if(o.teacher){const tie=shadeMaterial(0x494345,'shoe');profile(body,[[1.025,.015,.009,0,-.111],[1.1,.035,.009,0,-.115],[1.39,.021,.008,0,-.116],[1.426,.027,.012,0,-.107],[1.445,.012,.012,0,-.09]],tie,8);}
 const arms=[],legs=[];
 for(let s of [-1,1]){
  const al=.274,bl=.263;
  const ar=long?[[-.54,.043,.043],[-.516,.048,.044],[-.46,.051,.049],[-.36,.063,.059],[-.3,.064,.064],[-.274,.062,.062],[-.23,.063,.063],[-.16,.074,.071],[-.08,.079,.075],[-.015,.078,.074],[.035,.059,.059,-s*.014],[.055,.025,.025,-s*.021]]:
   [[-.54,.034,.032],[-.51,.038,.035],[-.43,.046,.043],[-.36,.051,.049],[-.30,.056,.055],[-.274,.058,.055],[-.235,.060,.059],[-.205,.07,.066],[-.14,.072,.068],[-.08,.078,.076],[-.014,.081,.075],[.035,.06,.056,-s*.014],[.055,.024,.023,-s*.021]];
  const a=limb(body,ar,long?[sleeve,rib]:[skin,sleeve],[s*.192,1.385,.013],al,bl,24,clothFold(.0035),y=>long?(y<-.516?1:0):(y<-.235?0:1));
  const arm=a.upper,elbow=a.lower,hand=a.end;
  arm.rotation.z=s*.085;elbow.rotation.x=.045;
  profile(hand,[[-.111,.030,.018,0,-.002],[-.084,.038,.022,0,-.003],[-.055,.039,.024,0,0],[-.022,.034,.024,0,0],[.018,.034,.032,0,0]],skin,20);
  for(let j=0;j<4;j++){const x=(j-1.5)*.016;orb(hand,x,-.106-(1-Math.abs(j-1.5)/2)*.011,-.009,.0095,.029-(j===3?.008:0),.0105,skin,9,6)}
  const thumb=orb(hand,-s*.035,-.055,-.008,.015,.039,.014,skin,10,7);thumb.rotation.z=-s*.28;
  arms.push({arm,elbow,hand});
  const l1=.440,l2=.407;
  const L=limb(body,[[-.852,.046,.049],[-.825,.050,.052],[-.783,.065,.063],[-.68,.079,.075,0,.009],[-.57,.082,.080,0,.010],[-.46,.077,.079],[-.44,.079,.08],[-.39,.082,.083],[-.29,.093,.092,0,.008],[-.18,.099,.099,0,.01],[-.08,.103,.105,0,.008],[.025,.094,.098,0,.01]],[pants,pantsRib],[s*.091,.931,.008],l1,l2,26,clothFold(.007),y=>y<-.825?1:0);
  const leg=L.upper,knee=L.lower,ankle=L.end;sneaker(ankle,o.shoes??0xdedbd0);
  legs.push({leg,knee,ankle,lenA:l1,lenB:l2,side:s});
 }
 let phase=0,lastT=null,smoothed=0;
 function setFoot(i,y,z,spread=0,pitch=0){
  const l=legs[i],a=l.lenA,b=l.lenB,dy=y-.931-body.position.y,dz=z-.008;
  // Solve the sagittal knee angle with a slightly open stance.
  let d=clamp(Math.hypot(dy,dz),.18,a+b-.002),k=-Math.acos(clamp((d*d-a*a-b*b)/(2*a*b),-1,1)),hip=Math.atan2(-dz,-dy)-Math.atan2(b*Math.sin(k),a+b*Math.cos(k));
  l.leg.rotation.set(hip,0,l.side*Math.atan2(spread,Math.abs(dy)));l.knee.rotation.set(k,0,0);l.ankle.rotation.set(-hip-k+pitch,0,-l.leg.rotation.z);
 }
 function resetPose(){phase=0;smoothed=0;lastT=null;body.position.set(0,0,0);body.rotation.set(0,0,0);head.rotation.set(0,0,0);for(let i=0;i<2;i++){let s=legs[i].side;setFoot(i,.085,0,0);arms[i].arm.rotation.set(-.035,0,s*.085);arms[i].elbow.rotation.set(-.10,0,0)}}
 function animate(t,speed){
  let dt=lastT===null?0:clamp(t-lastT,0,.09);lastT=t;
  smoothed=mix(smoothed,speed,1-Math.exp(-dt*13));if(speed<.02&&smoothed<.05)smoothed=0;
  const stride=clamp(smoothed/2.45,0,1),run=clamp((smoothed-2.8)/1.9,0,1),frequency=mix(1.74,2.18,run)*clamp(smoothed/2.65,.42,1);
  phase=(phase+dt*frequency)%1;
  const breathe=Math.sin(t*1.7+seed%9);
  body.rotation.y=0;body.rotation.x=-(.016+.09*run)*stride;body.rotation.z=Math.sin(phase*2*PI)*.018*stride;
  body.position.y=-(.047+.015*run)*stride+(.020+.025*run)*(1-Math.cos(phase*4*PI))*.5*stride+.004*breathe*(1-stride);
  body.position.x=Math.sin(phase*2*PI)*.012*stride;
  head.rotation.x=.014*Math.sin(phase*4*PI)*stride+.009*breathe;head.rotation.y=.018*Math.sin(t*1.1)*(1-stride);
  let step=.33*stride+.075*run;const stance=mix(.58,.46,run);
  for(let i=0;i<2;i++){
   let p=(phase+i*.5)%1,f,z,h=0,pitch=0;
   if(p<stance){f=p/stance;z=mix(-step,step,f);pitch=.12*Math.sin(f*PI*2)*stride;}
   else{f=(p-stance)/(1-stance);z=mix(step,-step,f*f*(3-2*f));h=Math.sin(f*PI)*(.08+.13*run)*stride;pitch=-.19*Math.sin(f*PI)*stride;}
   setFoot(i,.085+h,z,0,pitch);
   const a=Math.sin(p*2*PI+PI/4)*stride,s=legs[i].side;
   arms[i].arm.rotation.set(a*(.37+.22*run)-.055,0,s*(.095+.025*stride));
   arms[i].elbow.rotation.set(.14+.86*run+Math.max(0,-a)*.21,0,0);
  }
 }
 function setClothes(top,bottom){// Materials are cloned per customizable player.
  for(const m of topMats)m.color.set(top).multiplyScalar(m===ribClone?1.56:2.10);
  for(const m of bottomMats)m.color.set(bottom).multiplyScalar(m===pantsRibClone?1.64:2.10);
 }
 // Wardrobe materials are instance-local; other NPCs never change outfits.
 const topMats=[],bottomMats=[];let ribClone=null,pantsRibClone=null;
 if(o.customizable){const replacements=new Map([shirt,sleeve,rib,pants,pantsRib].map(m=>[m,m.clone()]));
  body.traverse(obj=>{if(obj.isMesh){if(Array.isArray(obj.material))obj.material=obj.material.map(m=>replacements.get(m)??m);else if(replacements.has(obj.material))obj.material=replacements.get(obj.material)}});
  ribClone=replacements.get(rib);pantsRibClone=replacements.get(pantsRib);topMats.push(...new Set([replacements.get(shirt),replacements.get(sleeve),ribClone]));bottomMats.push(replacements.get(pants),pantsRibClone);
 }
 for(const a of arms)mergeRigid(a.hand);for(const l of legs)mergeRigid(l.ankle);mergeRigid(head);mergeRigid(body);resetPose();return {root,body,head,arms,legs,animate,setFoot,resetPose,setClothes};
}
