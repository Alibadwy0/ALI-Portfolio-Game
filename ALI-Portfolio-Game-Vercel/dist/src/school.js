import {surface,decoratePalette,makeTree,contactShadow} from './graphics.js';
import * as THREE from '../vendor/three.module.js';
import {box,createCharacter} from './world.js';
import {canSee,clamp,rayLimit} from './stealth.js';
import {U,district,building,plaque,groupAt,material} from './urban.js';
const M=(c,r=.9)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
const p={brick:M(0xe5d6c4),base:M(0x8da9b4),navy:M(0x3f6375),trim:M(0xd1beb1),wood:M(0x916d49),frame:M(0x514d43),metal:M(0x73898c),dark:M(0x39494d),white:M(0xeae7d9),red:M(0xbb6956),glass:M(0x9bbdbe,.35),blue:M(0x55798c),locker:M(0x468598),locker2:M(0x72a7b5),gold:M(0xb88c4e),board:M(0x4a6759)};
decoratePalette(p,[
 ['brick','plaster',{strength:.8,wall:true}],['base trim','steel',{strength:.52,wall:true}],['wood frame','wood'],['metal locker locker2','steel'],['navy dark','steel',{strength:.45}],['board','paper',{strength:.25}]
]);

function canvasTexture(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.magFilter=THREE.LinearFilter;return t;}
const noise=(()=>{let s=10231;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}})();
const wallTexture=canvasTexture(256,256,(g,w,h)=>{g.fillStyle='#c0b49f';g.fillRect(0,0,w,h);for(let row=0;row<8;row++)for(let col=-1;col<4;col++){let x=col*85+(row%2)*43;g.fillStyle=['#ddd0b9','#d1c5b1','#d5c8b3','#cbbda9'][Math.floor(noise()*4)];g.fillRect(x+1,row*32+1,83,30)}for(let i=0;i<1600;i++){g.fillStyle=noise()>.5?'#ffffff0e':'#2622180c';g.fillRect(noise()*w,noise()*h,2,1)}});
wallTexture.wrapS=wallTexture.wrapT=THREE.RepeatWrapping;wallTexture.repeat.set(6,1);
const longWall=surface(new THREE.MeshStandardMaterial({color:0xe5d1bd,roughness:1}),'brick',{strength:.65,wall:true});
const floorTex=canvasTexture(256,256,(g,w,h)=>{g.fillStyle='#a9a399';g.fillRect(0,0,256,256);for(let y=0;y<8;y++)for(let x=0;x<8;x++){const v=(x+y)%2;g.fillStyle=v?'#cfc8b8':'#b7c4bc';g.fillRect(x*32+1,y*32+1,30,30);for(let j=0;j<14;j++){g.fillStyle='#514e4112';g.fillRect(x*32+noise()*30,y*32+noise()*30,1.5,1)}}});
floorTex.wrapS=floorTex.wrapT=THREE.RepeatWrapping;floorTex.repeat.set(4,7);
function sign(parent,text,w,h,x,y,z,rotation=0,background='#e0d9bf',color='#344e58'){
 const t=canvasTexture(512,128,(g,W,H)=>{g.fillStyle=background;g.fillRect(0,0,W,H);g.fillStyle=color;g.font='bold 50px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(text,W/2,H/2,W-30);});
 const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide}));mesh.position.set(x,y,z);mesh.rotation.y=rotation;parent.add(mesh);return mesh;
}
function door(parent,x,z,rotation,number){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rotation;parent.add(g);box(g,1.58,2.76,.16,0,1.38,0,p.frame);box(g,1.41,2.58,.13,0,1.30,.11,p.wood);box(g,.4,.76,.04,.28,1.73,.19,p.glass);box(g,.22,.057,.08,-.46,1.03,.21,p.metal);sign(g,'ROOM '+number,1.12,.32,0,2.98,.13);return g}
function lockers(parent,x,z,count,rot,obstacles){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rot;parent.add(g);const w=count*.68;box(g,w+.1,2.02,.69,0,1.04,0,p.dark);
for(let j=0;j<count;j++){const lx=-w/2+.34+j*.68;box(g,.64,1.92,.66,lx,1.04,0,j%4===0?p.locker2:p.locker);for(const side of [-1,1]){box(g,.48,.73,.028,lx,1.54,side*.35,p.locker2,false);box(g,.48,1.03,.028,lx,.59,side*.35,p.locker,false);for(let k=0;k<3;k++)box(g,.25,.018,.025,lx,1.84-k*.055,side*.373,p.dark,false);box(g,.044,.21,.04,lx+.19,1.27,side*.375,p.metal,false);box(g,.034,.18,.04,lx+.19,.73,side*.375,p.metal,false);}}
box(g,w+.17,.08,.79,0,2.075,0,p.trim);
const turn=Math.abs(Math.sin(rot))>.5;obstacles.push({x,z,w:turn?.79:w+.17,d:turn?w+.17:.79,height:2.15});return g;
}
function bulletin(parent,x,z,rot,title){const g=new THREE.Group();g.position.set(x,1.75,z);g.rotation.y=rot;parent.add(g);box(g,2.6,1.4,.1,0,0,0,p.frame);box(g,2.47,1.26,.04,0,0,.065,p.gold);sign(g,title,2.29,.24,0,.45,.099,0, '#324d52','#f5e9cb');for(let j=0;j<4;j++){let c=box(g,.43,.62,.014,-.84+j*.56,-.15,.1,j===1?p.blue:p.white,false);c.rotation.z=(j%2?.10:-.07);for(let n=0;n<4;n++)box(g,.27,.016,.012,-.84+j*.56,-.02-n*.10,.12,p.dark,false);}return g}
function clock(parent,x,z,rot){const g=new THREE.Group();g.position.set(x,2.9,z);g.rotation.y=rot;parent.add(g);const disk=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.08,32),p.frame);disk.rotation.x=Math.PI/2;g.add(disk);const white=new THREE.Mesh(new THREE.CircleGeometry(.30,32),new THREE.MeshBasicMaterial({color:0xf6f3dc}));white.position.z=.052;g.add(white);for(let i=0;i<12;i++){const a=i*Math.PI/6,mesh=box(g,.018,.042,.022,Math.sin(a)*.25,Math.cos(a)*.25,.061,p.dark,false);mesh.rotation.z=-a;}box(g,.022,.19,.025,-.035,.086,.077,p.dark,false).rotation.z=.38;box(g,.17,.018,.025,.076,0,.082,p.dark,false).rotation.z=-.38;}
// Side corridors are real playable shortcuts. The walls are segmented around
// two doorways instead of placing an invisible barrier across the opening.
function boundary(scene,side,obstacles){
 const g=new THREE.Group();scene.add(g);
 const gaps=side<0?[[3.25,5.25],[8.25,10.25]]:[[-9.7,-7.7],[-4.2,-2.2]];
 const spans=[];let lo=-14;for(const [a,b] of gaps){spans.push([lo,a]);lo=b;}spans.push([lo,14]);
 for(const [a,b] of spans){const z=(a+b)/2,d=b-a;box(g,.21,1.18,d,side*8,.59,z,p.base);box(g,.21,2.62,d,side*8,2.49,z,longWall);box(g,.29,.13,d,side*8,1.215,z,p.navy);box(g,.28,.12,d,side*8,.065,z,p.dark);obstacles.push({x:side*8,z,w:.22,d,height:3.8});}
 for(const [a,b] of gaps){const z=(a+b)/2;box(g,.3,.69,b-a,side*8,3.45,z,p.base);for(const end of [a,b])box(g,.32,2.97,.12,side*8,1.48,end,p.frame);sign(g,side<0?'ART / LIBRARY':'SCIENCE / MUSIC',2.0,.35,side*7.86,3.10,z,-side*Math.PI/2,'#4d7182','#fff5e5');}
 for(const z of [-11.8,-.2,12.5])if(!gaps.some(([a,b])=>z>a-.8&&z<b+.8))door(g,side*7.86,z,-side*Math.PI/2,side===1?206+Math.round(z/3):115+Math.round(z/3));
 return g;
}
function schoolWing(g,side,obstacles,layout){
 const x=side*11.55,z=side<0?6.8:-6.0,d=side<0?9.7:11.0,w=7.05;
 layout.ground(x,z,w,d,material(0xe5dfd3,'tile',.85,{strength:.55}),'interior',.005);
 const backX=side*14.98;
 for(const zz of [z-d/2,z+d/2]){
  box(g,w,3.55,.20,x,1.775,zz,p.brick);box(g,w,1.05,.25,x,.525,zz,p.base);box(g,w,.12,.29,x,1.11,zz,p.navy);
  obstacles.push({x,z:zz,w,d:.22,height:3.55});
 }
 box(g,.2,1.04,d,backX,.52,z,p.base);box(g,.2,.62,d,backX,3.24,z,p.brick);
 for(let zz=z-d/2+.8;zz<z+d/2-.5;zz+=1.72){box(g,.15,1.84,1.48,backX,2.04,zz,p.glass);box(g,.20,1.94,.15,backX,2.04,zz-.76,p.frame);}
 obstacles.push({x:backX,z,w:.23,d,height:3.55});
 // Side rooms open to the corridor, with bookshelves and a large display table.
 for(let zz of [z-2.35,z+2.35]){const cx=side*13.15;box(g,1.72,.08,1.16,cx,.89,zz,p.wood);for(let a of [-.65,.65])for(let b of [-.44,.44])box(g,.075,.84,.075,cx+a,.42,zz+b,p.metal);obstacles.push({x:cx,z:zz,w:1.72,d:1.16,height:.95});
  for(let n=0;n<4;n++)box(g,.14,.25,.3,cx-.55+n*.35,1.04,zz-.14,[p.red,p.navy,p.gold,p.white][n]);
 }
 for(let zz=z-d/2+.55;zz<z+d/2-.45;zz+=1.1){box(g,.55,1.38,.92,side*14.3,.69,zz,p.wood);for(let n=0;n<3;n++)box(g,.11,.22,.25,side*13.99,1.13,zz-.26+n*.22,[p.red,p.board,p.blue][n]);}
 obstacles.push({x:side*14.3,z,w:.6,d:d-.75,height:1.4});sign(g,side<0?'ART CLUB':'SCIENCE LAB',3.15,.53,x,2.65,z-d/2+.13,0,'#d2ae88','#395362');
 // The remainder of the school footprint is occupied by closed classrooms.
 for(const [a,b] of [[-13.55,z-d/2],[z+d/2,14]])if(b-a>.3){box(g,w,3.6,b-a,x,1.8,(a+b)/2,p.brick);obstacles.push({x,z:(a+b)/2,w,d:b-a,height:3.6});}
}
function marker(parent,x,z){let group=new THREE.Group();group.position.set(x,.035,z);parent.add(group);const ring=new THREE.Mesh(new THREE.RingGeometry(.99,1.15,48),new THREE.MeshBasicMaterial({color:0xf5cd78,side:THREE.DoubleSide,transparent:true,opacity:.9,depthWrite:false}));ring.rotation.x=-Math.PI/2;group.add(ring);
const inner=new THREE.Mesh(new THREE.CircleGeometry(.99,40),new THREE.MeshBasicMaterial({color:0xf1ba55,side:THREE.DoubleSide,transparent:true,opacity:.22,depthWrite:false}));inner.rotation.x=-Math.PI/2;group.add(inner);let diamond=new THREE.Mesh(new THREE.OctahedronGeometry(.19),new THREE.MeshBasicMaterial({color:0xffdc89}));diamond.position.y=1.8;group.add(diamond);const ring2=new THREE.Mesh(new THREE.RingGeometry(.31,.35,32),new THREE.MeshBasicMaterial({color:0xffde9f,side:THREE.DoubleSide,transparent:true,opacity:.9}));ring2.rotation.x=-Math.PI/2;ring2.position.y=1.46;group.add(ring2);return {group,diamond,ring2};}
function coneMesh(parent){const geometry=new THREE.BufferGeometry(),count=26;geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(count*9),3));const material=new THREE.MeshBasicMaterial({color:0xe4af4b,transparent:true,opacity:.27,depthWrite:false,side:THREE.DoubleSide});const mesh=new THREE.Mesh(geometry,material);mesh.frustumCulled=false;mesh.renderOrder=1;parent.add(mesh);return {mesh,count};}
function teacher(parent,x,z,min,max,direction,options){const actor=createCharacter(parent,{...options,teacher:true});actor.root.position.set(x,0,z);return {actor,x,z,min,max,direction,dx:direction,dz:0,cone:coneMesh(parent),wait:0,distraction:0,lookX:0,lookZ:0,points:[]};}
export function buildSchool(parent){const staticGroup=new THREE.Group(),dynamic=new THREE.Group();parent.add(staticGroup,dynamic);const obstacles=[],walls=[];const layout=district(staticGroup,obstacles);
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(16,28),surface(new THREE.MeshStandardMaterial({roughness:.82}),'tile',{natural:true,scale:2.1}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;staticGroup.add(floor);
 layout.ground(0,0,47,58,U.grass,'grass',-.10);
 layout.feature(0,0,16,28,'interior');
 for(const side of [-1,1]){const g=boundary(parent,side,obstacles);walls.push({group:g,side,max:15.0});schoolWing(staticGroup,side,obstacles,layout);}
 // The school entrance has a courtyard, entry canopy, pennants and brick wings.
 layout.ground(0,16.4,30,5.0,U.concrete,'pavement',-.026);layout.ground(0,13.9,15.9,2.2,material(0xd7d0bc,'tile'),'interior',-.025);
 box(staticGroup,29,.45,1.05,0,3.7,14.06,p.red);box(staticGroup,12,.22,3.7,0,3.82,15.6,p.navy);
 for(const x of [-13.5,-8.15,8.15,13.5]){box(staticGroup,.38,3.7,.38,x,1.85,14,p.frame);obstacles.push({x,z:14,w:.38,d:.38,height:3.7});}
 plaque(staticGroup,['MAPLEWOOD HIGH','DETROIT • MAIN ENTRANCE'],8.9,.97,0,4.25,14.65,{bg:'#eee0cb',fg:'#385b6b'});
 for(let side of [-1,1]){building(staticGroup,side*22,-2.5,12,22,6.9,{style:'school',name:side<0?'GYMNASIUM':'AUDITORIUM'});layout.tree(side*12.5,17.3,.74);layout.bench(side*10.9,16.4);}
 // High clerestory strips and colored structural beams.
 for(let z=-12.4;z<14;z+=4.5){box(staticGroup,15.7,.20,.23,0,3.63,z,p.trim);box(staticGroup,4.8,.085,.32,0,3.49,z,p.white,false);}
 for(let side of [-1,1])for(let z=-12.5;z<13;z+=3.4)box(staticGroup,.12,.10,2.6,side*7.6,3.30,z,p.white,false);
 for(let side of [-1,1]){layout.ground(side*18,17.3,5,7,U.grass,'grass',-.02);}
 
 // Wide blue strips in the tiles, and an open entrance to the final classroom.
 for(const side of [-1,1]){box(staticGroup,.32,.008,27.4,side*6.1,.008,0,p.navy,false);box(staticGroup,.13,.009,27.4,side*5.81,.01,0,p.red,false);}
 box(staticGroup,6.9,3.8,.22,-4.55,1.9,-14,longWall);box(staticGroup,6.9,3.8,.22,4.55,1.9,-14,longWall);box(staticGroup,2.2,.80,.22,0,3.4,-14,p.base);
 for(const side of [-1,1]){box(staticGroup,6.9,1.18,.06,side*4.55,.59,-13.86,p.base);box(staticGroup,6.9,.11,.12,side*4.55,1.22,-13.83,p.navy);box(staticGroup,.14,2.95,.17,side*1.15,1.48,-13.8,p.frame);}
 box(staticGroup,2.45,.15,.2,0,2.99,-13.8,p.frame);sign(staticGroup,'ROOM 208  ·  HISTORY',2.35,.42,0,3.4,-13.69,0,'#324d52','#f2e9cc');clock(staticGroup,-3.9,-13.72,0);
 // A glimpse of the classroom beyond the goal.
 box(staticGroup,6.8,.12,4.7,0,-.055,-16.5,p.wood,false);box(staticGroup,6.8,3.6,.22,0,1.8,-18.9,p.brick);
 box(staticGroup,4.9,1.42,.12,0,2,-18.71,p.board);box(staticGroup,4.95,.09,.16,0,1.25,-18.61,p.frame);
 for(let i=0;i<3;i++){let x=-1.9+i*1.9;box(staticGroup,1.2,.13,.65,x,.86,-16.9,p.wood);for(let dx of [-.47,.47])for(let dz of [-.22,.22])box(staticGroup,.055,.78,.055,x+dx,.40,-16.9+dz,p.metal);}
 // Freestanding locker banks double as visual cover; gaps are navigable.
 lockers(staticGroup,-2.8,6.0,8,0,obstacles);lockers(staticGroup,2.8,-4.1,8,0,obstacles);
 lockers(staticGroup,-7.28,0.3,4,Math.PI/2,obstacles);lockers(staticGroup,7.28,4.9,5,Math.PI/2,obstacles);
 lockers(staticGroup,-7.28,-7.1,4,Math.PI/2,obstacles);lockers(staticGroup,7.28,10.9,4,Math.PI/2,obstacles);
 // Low benches and trophy cabinet placed along walls.
 for(const [x,z] of [[-6.9,11.2],[6.9,-10.0]]){box(staticGroup,.63,.15,2.35,x,.49,z,p.wood);for(let s of [-1,1])box(staticGroup,.52,.43,.12,x,.23,z+s*.9,p.metal);obstacles.push({x,z,w:.65,d:2.35,height:.6});}
 const cabinet=new THREE.Group();cabinet.position.set(-6.75,0,-0.8);staticGroup.add(cabinet);box(cabinet,.7,2.25,2.0,0,1.12,0,p.frame);box(cabinet,.06,1.6,1.83,.37,1.22,0,p.glass);for(let z of [-.62,0,.62]){box(cabinet,.34,.09,.25,.44,.77,z,p.gold);const trophy=new THREE.Mesh(new THREE.CylinderGeometry(.15,.074,.25,8),p.gold);trophy.position.set(.44,.97,z);cabinet.add(trophy);}obstacles.push({x:-6.75,z:-.8,w:.9,d:2,height:2.3});
 sign(staticGroup,'STAY CURIOUS',2.05,.45,4.0,2.75,-13.72,0,'#e1d9c2','#3e5b61');
 const goal={x:0,z:-12.1};const goalMarker=marker(dynamic,goal.x,goal.z);
 const teachers=[teacher(dynamic,-3.9,2.05,-5.1,5.1,1,{shirt:0x966b4e,sleeves:0xa77a58,pants:0x414649,skin:0xc49672,hair:0x4d3827}),teacher(dynamic,4.6,-8.6,-5.1,5.1,-1,{shirt:0x657b7a,sleeves:0x718c8a,pants:0x3d484a,skin:0x956846,hair:0x302c23,gender:"female",hairStyle:"bun"})];
 const ball=new THREE.Mesh(new THREE.DodecahedronGeometry(.12),M(0xf1eddb));ball.castShadow=true;dynamic.add(ball);ball.visible=false;
 const state={suspicion:0,strikes:0,balls:3,checkpoint:false,grace:0,throw:null,seen:false};
 const bounds={minX:-14.74,maxX:14.74,minZ:-13.55,maxZ:18.4};
 function reset(){Object.assign(state,{suspicion:0,strikes:0,balls:3,checkpoint:false,grace:1.5,throw:null,seen:false});ball.visible=false;Object.assign(teachers[0],{x:-3.9,z:2.05,direction:1,dx:1,dz:0,wait:0,distraction:0});Object.assign(teachers[1],{x:4.6,z:-8.6,direction:-1,dx:-1,dz:0,wait:0,distraction:0});for(const t of teachers){t.actor.root.position.set(t.x,0,t.z);t.actor.root.rotation.y=Math.atan2(-t.dx,-t.dz);}}
 function throwPaper(position,rotation){
  if(state.balls<=0||state.throw)return false;
  const dx=-Math.sin(rotation),dz=-Math.cos(rotation);
  const dist=rayLimit(position.x,position.z,dx,dz,obstacles.filter(o=>o.height>1),5.2);
  const end={x:clamp(position.x+dx*Math.max(.35,dist-.15),bounds.minX,bounds.maxX),z:clamp(position.z+dz*Math.max(.35,dist-.15),bounds.minZ,bounds.maxZ)};
  state.balls--;state.throw={t:0,start:{x:position.x,z:position.z},end};ball.visible=true;return true;
 }
 function updateCone(t){
  const range=t.distraction>0?0:6.1;const center=Math.atan2(t.dz,t.dx),half=.53;
  const pos=t.cone.mesh.geometry.getAttribute('position');const data=pos.array;const points=[];
  const cover=obstacles.filter(o=>o.height>1);
  for(let j=0;j<=t.cone.count;j++){let a=center-half+2*half*j/t.cone.count,dx=Math.cos(a),dz=Math.sin(a);let len=rayLimit(t.x,t.z,dx,dz,cover,range);points.push([clamp(t.x+dx*len,bounds.minX,bounds.maxX),clamp(t.z+dz*len,bounds.minZ,bounds.maxZ)]);}
  for(let j=0;j<t.cone.count;j++){let k=j*9;data.set([t.x,.022,t.z,points[j][0],.022,points[j][1],points[j+1][0],.022,points[j+1][1]],k);}
  pos.needsUpdate=true;t.points=points;t.cone.mesh.material.color.setHex(t.distraction>0?0x6dcce9:state.seen?0xe86a53:0xe4af4b);t.cone.mesh.visible=t.distraction<=0;
 }
 function update(dt,pos,elapsed){
  state.grace=Math.max(0,state.grace-dt);
  let cue=null;
  if(state.throw){const shot=state.throw;shot.t+=dt;const u=clamp(shot.t/.55,0,1);ball.position.set(shot.start.x+(shot.end.x-shot.start.x)*u,.10+1.2*(1-u)+Math.sin(Math.PI*u)*1.6,shot.start.z+(shot.end.z-shot.start.z)*u);ball.rotation.x+=dt*12;
   if(u>=1){ball.visible=false;state.throw=null;let target=teachers.filter(t=>t.distraction<=0).sort((a,b)=>Math.hypot(a.x-shot.end.x,a.z-shot.end.z)-Math.hypot(b.x-shot.end.x,b.z-shot.end.z))[0];if(target&&Math.hypot(target.x-shot.end.x,target.z-shot.end.z)<8){target.distraction=4.1;target.lookX=shot.end.x;target.lookZ=shot.end.z;cue='Teacher distracted! Go!';}else cue='The paper landed too far from a teacher.';}
  }
  for(const t of teachers){
   if(t.distraction>0){t.distraction=Math.max(0,t.distraction-dt);let dx=t.lookX-t.x,dz=t.lookZ-t.z,n=Math.hypot(dx,dz)||1;t.dx=dx/n;t.dz=dz/n;t.actor.animate(elapsed,0);}
   else if(t.wait>0){t.wait=Math.max(0,t.wait-dt);t.actor.animate(elapsed,0);t.dx=t.direction;t.dz=0;}
   else {t.x+=t.direction*1.65*dt;if(t.x>=t.max||t.x<=t.min){t.x=clamp(t.x,t.min,t.max);t.direction*=-1;t.wait=.50;}t.dx=t.direction;t.dz=0;t.actor.animate(elapsed,1.65);}
   t.actor.root.position.set(t.x,0,t.z);const angle=Math.atan2(-t.dx,-t.dz);t.actor.root.rotation.y=angle;
  }
  const cover=obstacles.filter(o=>o.height>1);
  state.seen=state.grace<=0&&teachers.some(t=>t.distraction<=0&&canSee(t,pos,cover));
  state.suspicion=clamp(state.suspicion+dt*(state.seen?.75:-.92),0,1);
  for(const t of teachers)updateCone(t);
  let checkpointReached=false;
  if(!state.checkpoint&&pos.z<-.85&&pos.z>-3.2){state.checkpoint=true;checkpointReached=true;}
  if(state.suspicion>=1){state.strikes++;state.suspicion=0;state.grace=2.6;state.seen=false;return {caught:true,cue,checkpointReached};}
  return {caught:false,complete:Math.hypot(pos.x-goal.x,pos.z-goal.z)<1.25,cue,checkpointReached};
 }
 reset();for(const t of teachers)updateCone(t);
 return {staticGroup,obstacles,walls,mapFeatures:layout.mapFeatures,markers:[goalMarker],teachers,goal,state,bounds,spawn:{x:0,z:16.2},checkpoint:{x:-1.4,z:-1.5},reset,update,throwPaper};
}
