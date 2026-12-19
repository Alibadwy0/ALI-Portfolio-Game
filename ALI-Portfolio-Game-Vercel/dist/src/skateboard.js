// Full original street deck with concave cross section, kicktails, laminated
// maple, axle hangers, polyurethane wheels, bearings and a grip texture.
import * as T from '../vendor/three.module.js';
export const skateMotion={speed:6.3,acceleration:4.8,braking:2.8};
const mat=(color,roughness=.9,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
const wood=mat(0xc49a6c),ply=mat(0x62452f),metal=mat(0xa8aeac,.39,.48),dark=mat(0x333735,.9),wheelMat=mat(0xd9c7a2,.73),bearing=mat(0x747c7b,.35,.65),bushing=mat(0x943e30,.85);
let grip,art;
function tex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;}
function init(){
 if(grip)return;let seed=57;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const grit=tex(256,512,(x,w,h)=>{x.fillStyle='#303334';x.fillRect(0,0,w,h);for(let i=0;i<35000;i++){const n=Math.floor(27+rand()*54);x.fillStyle='rgb('+n+','+(n+1)+','+(n+1)+')';x.fillRect(rand()*w,rand()*h,.8+rand(),.8+rand());}x.fillStyle='#b3aaa0';x.fillRect(30,251,196,5);x.fillStyle='#a07446';x.fillRect(30,257,196,3);});
 grip=new T.MeshStandardMaterial({map:grit,roughness:1,side:T.DoubleSide});
 const graphic=tex(256,768,(x,w,h)=>{x.fillStyle='#292f35';x.fillRect(0,0,w,h);x.fillStyle='#a96943';x.beginPath();x.moveTo(0,0);x.lineTo(w,0);x.lineTo(w,h*.54);x.lineTo(0,h*.84);x.fill();x.fillStyle='#e2d4b5';x.beginPath();x.moveTo(0,h*.65);x.lineTo(w,h*.35);x.lineTo(w,h*.46);x.lineTo(0,h*.76);x.fill();x.save();x.translate(w*.50,h*.50);x.rotate(-Math.PI/2);x.font='bold 59px Arial';x.textAlign='center';x.fillText('DETROIT',0,15);x.font='bold 26px monospace';x.fillText('313 • ALI',0,52);x.restore();});
 art=new T.MeshStandardMaterial({map:graphic,roughness:.63,side:T.DoubleSide});
}
function mesh(g,geo,m){const o=new T.Mesh(geo,m);o.castShadow=true;o.receiveShadow=true;g.add(o);return o}
function box(g,x,y,z,w,h,d,m){const o=mesh(g,new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);return o}
function cylinder(g,x,y,z,r1,r2,h,m,seg=16){const o=mesh(g,new T.CylinderGeometry(r1,r2,h,seg),m);o.position.set(x,y,z);return o}
function deckY(z,x){const tail=Math.max(0,(Math.abs(z)-.245)/.16);return tail*tail*.065+.012*Math.pow(x/.115,2);}
function deckSurface(offset,layer,matr){
 const v=[],uv=[],idx=[],N=36,K=10;
 for(let i=0;i<=N;i++){const z=-.418+i*.836/N,tail=Math.max(0,(Math.abs(z)-.290)/.128),w=.116*Math.sqrt(Math.max(.0001,1-tail*tail));for(let k=0;k<=K;k++){let x=w*(k/K*2-1);v.push(x,deckY(z,x)+offset,z);uv.push((x/.232)+.5,i/N);}}
 for(let i=0;i<N;i++)for(let k=0;k<K;k++){let a=i*(K+1)+k;idx.push(a,a+K+1,a+1,a+1,a+K+1,a+K+2)}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();return geo;
}
function edge(g,y0,y1,m){const v=[],ix=[],N=60;for(let i=0;i<=N;i++){const a=i/N*2*Math.PI,zz=.418*Math.cos(a),tail=Math.max(0,(Math.abs(zz)-.29)/.128),x=Math.sign(Math.sin(a))*.116*Math.sqrt(Math.max(.0001,1-tail*tail));for(const y of [y0,y1])v.push(x,deckY(zz,x)+y,zz)}
 for(let i=0;i<N;i++){let k=i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(ix);geo.computeVertexNormals();m.side=T.DoubleSide;mesh(g,geo,m);}
export function createBoardModel(){
 init();const board=new T.Group();board.name='Street skateboard';
 mesh(board,deckSurface(.002,0,grip),grip);mesh(board,deckSurface(-.019,1,art),art);
 // seven visible veneers, with an alternating thin darker edge.
 for(let i=0;i<7;i++)edge(board,-.019+i*.003,-.016+i*.003,i%3===1?ply:wood);
 const wheels=[];
 for(const z of [-.249,.249]){
  box(board,0,-.025,z,.083,.013,.105,metal);
  for(const x of [-.027,.027])for(const dz of [-.037,.037]){const bolt=cylinder(board,x,deckY(z+dz,x)+.005,z+dz,.006,.006,.003,metal,10);}
  cylinder(board,0,-.053,z,.021,.025,.045,bushing,14);
  let stem=cylinder(board,0,-.057,z,.012,.009,.061,metal,8);stem.rotation.x=.22;
  const axle=cylinder(board,0,-.095,z,.012,.012,.258,metal,16);axle.rotation.z=Math.PI/2;
  const hanger=cylinder(board,0,-.087,z,.021,.015,.198,metal,16);hanger.rotation.z=Math.PI/2;
  for(const s of [-1,1]){
   const roller=new T.Group();roller.position.set(s*.117,-.098,z);board.add(roller);
   const tyre=cylinder(roller,0,0,0,.048,.048,.039,wheelMat,24);tyre.rotation.z=Math.PI/2;
   for(let a of [-1,1]){const cap=cylinder(roller,a*.021,0,0,.021,.021,.006,bearing,18);cap.rotation.z=Math.PI/2;const nut=cylinder(roller,a*.025,0,0,.009,.009,.007,metal,6);nut.rotation.z=Math.PI/2;}
   const logo=cylinder(roller,s*.021,0,0,.038,.038,.002,dark,24);logo.rotation.z=Math.PI/2;const center=cylinder(roller,s*.022,0,0,.033,.033,.002,wheelMat,24);center.rotation.z=Math.PI/2;
   wheels.push(roller);
  }
 }
 board.userData.wheels=wheels;return board;
}
export function createSkateboard(player){
 const board=createBoardModel();player.root.add(board);board.visible=false;
 let prevSpeed=0,prevYaw=0,lean=0,pushPhase=0,pushAmount=0,then=0,mounted=false;
 function setMounted(value){
  mounted=value;board.visible=value;player.root.position.y=value?.146*player.root.scale.y:0;if(player.root.userData.footShadow)player.root.userData.footShadow.position.y=.07-(value?.146:0);prevSpeed=0;prevYaw=player.root.rotation.y;lean=0;pushPhase=0;pushAmount=0;
  player.resetPose?.();player.body.rotation.y=value?Math.PI/2:0;board.rotation.set(0,0,0);
 }
 function pose(t,speed,dt,motion=null){
  if(!mounted)return;
  let turn=Math.atan2(Math.sin(player.root.rotation.y-prevYaw),Math.cos(player.root.rotation.y-prevYaw))/Math.max(.016,dt);
  prevYaw=player.root.rotation.y;
  lean=T.MathUtils.lerp(lean,T.MathUtils.clamp(-turn*.035,-.13,.13)*Math.min(speed/3,1),1-Math.exp(-dt*6));
  board.rotation.z=lean;const accel=(speed-prevSpeed)/Math.max(.016,dt);prevSpeed=speed;
  const airborne=motion?.grounded===false,air=airborne?Math.sin(Math.PI*Math.min(1,(motion.airTime??0)/.53)):0;
  board.rotation.x=-.14*air;
  const pushing=!airborne&&speed>.28&&speed<4.9&&accel>.17;
  pushAmount=T.MathUtils.lerp(pushAmount,pushing?1:0,1-Math.exp(-dt*5));pushPhase=(pushPhase+dt*(1.1+speed*.12))%1;
  const push=airborne?0:pushAmount*Math.sin(pushPhase*Math.PI)**2,glide=Math.min(speed/6.3,1);
  player.body.rotation.y=Math.PI*.46;
  player.body.position.y=-.10-.055*push-.018*glide-.095*air;player.body.position.x=lean*.14;
  player.body.rotation.x=.025+.045*push;player.body.rotation.z=-.055+lean*.65+Math.sin(t*3.3)*.014*glide;
  if(player.head)player.head.rotation.y=-Math.PI*.40;
  // Board is beneath each foot; crouch and push with one foot beside the deck.
  player.setFoot?.(0,.085,-.006,.125,0);
  player.setFoot?.(1,.085-.137*push,.28*push,.125+.04*push,0);
  for(let i=0;i<2;i++){const {arm,elbow}=player.arms[i],s=i?1:-1;arm.rotation.x=.04+s*.20*glide+s*.35*push;arm.rotation.z=s*(.21+.14*glide+Math.abs(lean));elbow.rotation.x=.22+.13*push;}
  for(const w of board.userData.wheels)w.rotation.x-=speed*dt/.048;
 }
 function reset(){setMounted(false);}
 return {board,setMounted,pose,reset};
}
