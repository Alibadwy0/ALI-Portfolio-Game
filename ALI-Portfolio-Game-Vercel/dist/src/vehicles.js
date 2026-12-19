// Original PS2-era parked sedan and wagon. Curved bodywork, open wheel arches,
// sloping glass, door gaps, lamps, alloy wheels and trim.
import * as T from '../vendor/three.module.js';
const PI=Math.PI,clamp=x=>Math.max(0,Math.min(1,x)),mat=(color,roughness=.76,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
const rubber=mat(0x272a29,.97),sidewall=mat(0x454744,.93),alloy=mat(0xb4b8b6,.35,.45),black=mat(0x252b2b),trim=mat(0x646867,.55,.25),glass=mat(0x364c58,.22,.25),lamp=mat(0xd9e1d9,.26,.12),amber=mat(0xb96d31,.3),red=mat(0xa32b2b,.32),reverse=mat(0xd4d0bf,.34),seamMat=mat(0x363836);
let glassReady=false;
function initGlass(){
 if(glassReady)return;glassReady=true;const c=document.createElement('canvas');c.width=128;c.height=128;const x=c.getContext('2d');
 const grad=x.createLinearGradient(0,0,0,128);grad.addColorStop(0,'#90a4ad');grad.addColorStop(.38,'#68818e');grad.addColorStop(.65,'#3e535e');grad.addColorStop(1,'#273d46');x.fillStyle=grad;x.fillRect(0,0,128,128);
 x.fillStyle='#c9d8dd30';x.beginPath();x.moveTo(0,0);x.lineTo(45,0);x.lineTo(128,84);x.lineTo(128,118);x.closePath();x.fill();
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;glass.map=t;glass.color.set(0x9aa7ae);glass.needsUpdate=true;
}
function mesh(g,geo,m){const o=new T.Mesh(geo,m);o.castShadow=true;o.receiveShadow=true;g.add(o);return o}
function box(g,x,y,z,w,h,d,m){const o=mesh(g,new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);return o}
function cyl(g,x,y,z,r,l,m,n=24){const o=mesh(g,new T.CylinderGeometry(r,r,l,n),m);o.rotation.z=PI/2;o.position.set(x,y,z);return o}
function panel(g,pts,m){const a=pts.flat(),idx=[],uv=[],xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),zs=pts.map(p=>p[2]),bounds=a=>[Math.min(...a),Math.max(...a)],bx=bounds(xs),by=bounds(ys),bz=bounds(zs);let axis=bx[1]-bx[0]>bz[1]-bz[0]?0:2,bb=axis===0?bx:bz;for(const p of pts)uv.push((p[axis]-bb[0])/Math.max(.001,bb[1]-bb[0]),(p[1]-by[0])/Math.max(.001,by[1]-by[0]));for(let i=1;i<pts.length-1;i++)idx.push(0,i,i+1);let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(a,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();m.side=T.DoubleSide;return mesh(g,geo,m)}
function tube(g,pts,r,m){return mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),Math.max(6,pts.length*3),r,5,false),m)}
function plate(g,z){const c=document.createElement('canvas');c.width=192;c.height=96;const x=c.getContext('2d');x.fillStyle='#e1dfd1';x.fillRect(0,0,192,96);x.strokeStyle='#2d4960';x.lineWidth=5;x.strokeRect(6,6,180,84);x.fillStyle='#2d4960';x.textAlign='center';x.font='bold 16px Arial';x.fillText('MICHIGAN',96,22);x.font='bold 36px monospace';x.fillText('DTR 021',96,65);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const o=mesh(g,new T.PlaneGeometry(.31,.145),new T.MeshBasicMaterial({map:t}));o.position.set(0,.57,z);if(z<0)o.rotation.y=PI;}
function wheel(parent,x,z,r=.329){
 const g=new T.Group();g.position.set(x,r,z);parent.add(g);const s=Math.sign(x);
 const points=[[0,.067],[r*.65,.067],[r*.87,.095],[r*.98,.077],[r,.038],[r,-.038],[r*.98,-.077],[r*.89,-.103],[r*.67,-.103],[0,-.067]].map(p=>new T.Vector2(...p));
 const tire=mesh(g,new T.LatheGeometry(points,32),rubber);tire.rotation.z=PI/2;
 cyl(g,s*.095,0,0,r*.78,.044,sidewall,28);cyl(g,s*.126,0,0,r*.66,.020,alloy,28);cyl(g,s*.141,0,0,r*.52,.012,black,24);cyl(g,s*.15,0,0,r*.20,.028,alloy,20);
 for(let j=0;j<5;j++){const a=j*2*PI/5;for(let k of [-1,1]){let ang=a+k*.13,o=box(g,s*.153,Math.cos(ang)*r*.36,Math.sin(ang)*r*.36,.024,r*.46,.036,alloy);o.rotation.x=ang;}cyl(g,s*.17,Math.cos(a+.3)*r*.13,Math.sin(a+.3)*r*.13,.016,.014,trim,9)}
 return g;
}
export function createCar(parent,x,z,color=0x466273,opts={}){
 initGlass();const g=new T.Group();g.position.set(x,0,z);g.rotation.y=opts.rotation??0;parent.add(g);
 const paint=new T.MeshPhysicalMaterial({color,roughness:.31,metalness:.17,clearcoat:.62,clearcoatRoughness:.34,side:T.DoubleSide});
 const wBody=opts.wagon?.91:.88,roofWidth=opts.wagon?.735:.68,roofY=opts.wagon?1.58:1.46,r=.33,arch=.39;
 const zs=[-2.05,-1.99,-1.91,-1.77,-1.58,-1.56,-1.47,-1.35,-1.17,-.99,-.87,-.78,-.64,-.25,.18,.62,.78,.87,.99,1.17,1.35,1.47,1.56,1.68,1.86,1.99,2.04].sort((a,b)=>a-b),rows=[],v=[],idx=[];
 for(const zz of zs){
  const end=Math.abs(zz),w=wBody*(end>1.86?1-.12*(end-1.86)/.19:1),top=zz<-.64?.98-.15*clamp((-zz-.64)/1.41):zz>.77?.98-.09*clamp((zz-.77)/1.27):1;
  let nearest=Math.min(Math.abs(zz-1.17),Math.abs(zz+1.17)),lower=.235;if(nearest<arch)lower=r+Math.sqrt(arch*arch-nearest*nearest);
  rows.push([[-w*.77,.235,zz],[-w*.95,Math.max(.32,lower),zz],[-w,Math.max(.52,lower+.025),zz],[-w*.965,top-.13,zz],[-w*.83,top-.04,zz],[-w*.54,top,zz],[0,top+.014,zz],[w*.54,top,zz],[w*.83,top-.04,zz],[w*.965,top-.13,zz],[w,Math.max(.52,lower+.025),zz],[w*.95,Math.max(.32,lower),zz],[w*.77,.235,zz]]);
 }
 for(const row of rows)for(const p of row)v.push(...p);
 for(let i=0;i<rows.length-1;i++)for(let j=0;j<12;j++){let k=i*13+j;idx.push(k,k+1,k+13,k+1,k+14,k+13)}
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));const uv=[];for(let i=0;i<v.length;i+=3)uv.push((v[i]+.91)/1.82,(v[i+2]+2.05)/4.1);geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();mesh(g,geo,paint);
 panel(g,rows[0],paint);panel(g,rows.at(-1).slice().reverse(),paint);
 for(let s of [-1,1]){let zz=s*2.065;panel(g,[[-.72,.30,zz],[-.85,.45,zz],[-.85,.54,zz],[-.71,.57,zz],[.71,.57,zz],[.85,.54,zz],[.85,.45,zz],[.72,.30,zz]],trim);tube(g,[[-.80,.49,zz+s*.01],[0,.47,zz+s*.035],[.80,.49,zz+s*.01]],.036,paint);}
 box(g,0,.67,-2.058,.60,.16,.035,black);for(let y=.62;y<=.73;y+=.035)box(g,0,y,-2.08,.56,.012,.014,trim);box(g,0,.43,-2.07,.86,.10,.018,black);
 for(let s of [-1,1]){
  panel(g,[[s*.32,.67,-2.092],[s*.73,.66,-2.082],[s*.84,.75,-2.043],[s*.69,.84,-2.052],[s*.32,.83,-2.088]],lamp);
  panel(g,[[s*.70,.67,-2.096],[s*.78,.67,-2.080],[s*.84,.75,-2.044],[s*.77,.77,-2.066]],amber);
  panel(g,[[s*.40,.69,2.088],[s*.75,.67,2.072],[s*.81,.80,2.039],[s*.40,.83,2.084]],red);
  box(g,s*.51,.735,2.059,.17,.042,.016,reverse);box(g,s*.64,.69,2.067,.25,.018,.014,red);
 }plate(g,2.07);plate(g,-2.085);
 const fy=-.46,ry=opts.wagon?1.00:.58,bf=-.94,br=opts.wagon?1.43:1.17,low=.985,high=roofY-.06,rf=roofWidth;
 panel(g,[[-rf*.94,high+.035,fy],[rf*.94,high+.035,fy],[rf,high+.025,ry],[-rf,high+.025,ry]],paint);
 panel(g,[[-.80,low,bf],[.80,low,bf],[rf*.92,high,fy],[-rf*.92,high,fy]],glass);
 panel(g,[[-.79,low,br],[-rf,high,ry],[rf,high,ry],[.79,low,br]],glass);
 for(let s of [-1,1]){
  const A=[s*.80,low,bf],B=[s*rf,high,fy],C=[s*rf,high,ry],D=[s*.80,low,br];
  panel(g,[A,B,C,D],glass);tube(g,[A,B,C,D,A],.026,paint);
  tube(g,[[s*.80,low,.14],[s*rf,high,.165]],.037,black);tube(g,[[s*.81,low+.013,bf],[s*.82,low+.013,br]],.011,trim);
  for(let zz of [bf-.045,.14,br+.07])tube(g,[[s*.85,.46,zz],[s*(wBody+.004),.68,zz],[s*.845,.92,zz]],.005,seamMat);
  for(let zz of [-.13,.66])box(g,s*.86,.895,zz,.034,.033,.16,trim);
  tube(g,[[s*.86,.37,-.69],[s*.88,.37,0],[s*.86,.37,.69]],.020,black);
  for(let zz of [-1.17,1.17])wheel(g,s*.85,zz,r);
  box(g,s*.84,1.03,-.70,.18,.045,.07,black);const mirror=mesh(g,new T.SphereGeometry(1,12,8),paint);mirror.scale.set(.12,.066,.095);mirror.position.set(s*.95,1.06,-.70);
  panel(g,[[s*.88,1.02,-.61],[s*1.04,1.02,-.61],[s*1.03,1.10,-.61],[s*.89,1.10,-.61]],lamp);
 }
 tube(g,[[-rf*.94,high,fy],[0,high+.011,fy],[rf*.94,high,fy]],.025,paint);tube(g,[[-rf,high,ry],[0,high+.008,ry],[rf,high,ry]],.025,paint);
 for(let s of [-1,1])tube(g,[[s*.38,.976,-1.55],[s*.40,.99,-1.08],[s*.49,.99,-.93]],.005,seamMat);
 return g;
}
