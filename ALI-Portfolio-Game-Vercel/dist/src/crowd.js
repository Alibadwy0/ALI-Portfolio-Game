// Ambient pedestrians deliberately keep off the mission markers and court.
// They follow validated, separate walking lanes with pauses and soft avoidance.
import {clearAt,angleDelta} from './movement.js';
export const routesByChapter=[
 [[-3.4,1.0,3.5,1.0],[-.4,-.8,-.4,1.2],[-5.7,8.7,-2.1,8.7],[4.4,8.6,4.4,15.6],[-4.6,14.7,-4.6,9.1]],
 [[-5.4,9.5,5.5,9.5],[-5.4,-11.4,5.4,-11.4],[-5.8,4.1,-5.8,10.8],[5.5,-9.8,5.5,-3.5],[-9.5,3.1,-9.5,10.5],[9.6,-9.5,9.6,-2.2],[-6.1,16.7,6,16.7]],
 [[-18,4.6,-2.8,4.6],[2.9,4.55,18,4.55],[-18,12.8,-1.8,12.8],[1.8,12.8,18,12.8],[-18,5.25,-5,5.25],[5,3.85,18,3.85],[-18,-16,18,-16],[9.7,-1.3,9.7,3.0],[-5.9,-10.9,-5.9,1.2],[5.9,-10.9,5.9,1.2],[-25,4.2,-13,4.2],[13,4.2,25,4.2],[-25.0,-18.0,25,-18.0],[-25,-24.9,25,-24.9],[25.0,-16.0,25,3.0],[-25,-16,-25,3],[-25,13.0,25,13.0]],
 [[-2.2,5.4,2.2,5.4],[-1.25,-4.2,-1.25,2.9],[1.4,1.5,1.4,6.6],[-1.2,7.2,-1.2,14.0],[1.1,9.8,1.1,15.0],[-7.5,9.9,-7.5,14.4]],
 [[-2.2,18.6,-2.2,-28],[-4.3,-26.8,-4.3,18.8],[-27,-10.1,26.1,-10.1],[-26,-11.8,25,-11.8],[-27,-25.0,25,-25.0],[-24,19.4,-8.0,19.4],[3.0,12.3,22,12.3],[-9.4,5.6,-9.4,-7.1],[-9.4,-24.7,-9.4,-12.1],[24.7,-19.9,24.7,20.0],[26,23.4,26,41.4],[-26,30.1,-4,30.1],[1.0,19.5,1.0,-31.0],[-27,7.7,-27,-29.9],[6.4,-26.7,24,-26.7],[-28.1,20.0,-28.1,-29.0],[15.0,15.5,24.0,15.5]],
 [[-7.7,-37.2,-7.7,-9.1],[7.7,-36.9,7.7,-9.1],[-32,-7.9,-9,-7.9],[10,-7.1,31,-7.1],[-31,2.0,-9.2,2.0],[10.6,3.5,31,3.5],[-7.8,9.1,-7.8,33.3],[6.8,9.0,6.8,34.4],[-32.3,13.2,-10,13.2],[10.5,15.9,32.4,15.9],[-32.0,34.8,-9.1,34.8],[7.4,36.4,31.0,36.4],[-32,-26.8,-10,-26.8],[10,-26.8,32,-26.8],[14,-12.0,31,-12.0],[-30,-12,-12,-12],[31,-17,31,-4],[31,16,31,34]],
 [[-18,7.2,-1.7,7.2],[1.8,7.2,18,7.2],[-18,14.55,-2.0,14.55],[2,14.55,18,14.55],[-18,7.85,-2.3,7.85],[2.3,7.85,18,7.85],[-16,14.0,-5,14.0],[4.8,14.0,18,14.0],[-3.0,6.8,-3.0,4.2],[3,4.2,3,6.8]]
];
// Find the longest unobstructed part of a lane, using a tighter sample
// spacing than the body's collision diameter. Pure function for testing.
export function fitLane(world,lane){
 const [x,z,X,Z]=lane,dist=Math.hypot(X-x,Z-z),N=Math.max(1,Math.ceil(dist/.15));let best=null,start=-1;
 for(let i=0;i<=N+1;i++){
  const t=i/N,ok=i<=N&&clearAt(world,x+(X-x)*t,z+(Z-z)*t,.36);
  if(ok&&start<0)start=i;
  if(!ok&&start>=0){let end=i-1;if(!best||end-start>best[1]-best[0])best=[start,end];start=-1;}
 }
 if(!best||(best[1]-best[0])*dist/N<1.15)return null;
 return best.map(i=>({x:x+(X-x)*i/N,z:z+(Z-z)*i/N}));
}
const skins=[0x925937,0xbf8e62,0x6e4936,0xd2a282,0x9b7358,0xb27d52,0xe0bca0];
const shirts=[0x526e83,0x86764d,0x945d54,0x636b61,0x9e9e9a,0x4e526c,0x976a40,0x487777,0x774b65,0x3b4c55];
const pants=[0x4b535c,0x3a3b3d,0x706858,0x3d4b66,0x565b58];
const hair=[0x201b17,0x32271d,0x2a211d,0x5a3926,0x211c17,0x947052,0x743c24];
const appearances=[{gender:"female",hairStyle:"long"},{gender:"male",hairStyle:"buzz",build:"broad"},{gender:"female",hairStyle:"ponytail"},{gender:"male",hairStyle:"afro",build:"slim"},{gender:"female",hairStyle:"bob"},{gender:"male",hairStyle:"sidepart"},{gender:"female",hairStyle:"bun"},{gender:"male",hairStyle:"locs"},{gender:"female",hairStyle:"curly"},{gender:"male",hairStyle:"curly",build:"broad"}];
export function createCrowd(root,world,index,createCharacter){
 const group=[];const lanes=routesByChapter[index]||[];
 lanes.forEach((lane,i)=>{
  const fit=fitLane(world,lane);if(!fit)return;
  const [a,b]=fit,dist=Math.hypot(b.x-a.x,b.z-a.z);const child=index===1||index===2&&i%3===2;
  const medical=index===0&&i<2||index===3;
  const actor=createCharacter(root,{...appearances[(i+index*2)%appearances.length],scale:child?.79+(i%3)*.045:.91+(i%5)*.035,age:child?'young':'adult',skin:skins[i%skins.length],shirt:medical?[0x859fa1,0x899eb1,0x95a99b][i%3]:shirts[i%shirts.length],pants:medical?0x738487:pants[i%pants.length],hair:hair[i%hair.length],backpack:(index===1||index===4)&&i%3!==1,shoes:i%3===0?0xcac3ae:0x6d6b62});
  // The player retains directional shadows. Background characters use
  // inexpensive contact shadows and shared skinned geometry.
  actor.body.traverse(o=>{if(o.isMesh)o.castShadow=false;});
  const phase=.19+((i*37)%65)/100,dir=i%2?1:-1;
  actor.root.scale.x*=.91+(i%4)*.065;actor.root.scale.z*=.96+(i%3)*.045;
  const p=actor.root.position;p.set(a.x+(b.x-a.x)*phase,0,a.z+(b.z-a.z)*phase);
  actor.root.rotation.y=Math.atan2(-(b.x-a.x)*dir,-(b.z-a.z)*dir);
  group.push({actor,a,b,dist,phase,dir,speed:1.22+(i%4)*.19,wait:(i%4)*.27,actual:0,start:phase,startDir:dir});
 });
 return {count:group.length,reset(){for(const n of group){n.phase=n.start;n.dir=n.startDir;n.wait=0;n.actual=0;n.actor.resetPose?.();n.actor.root.position.set(n.a.x+(n.b.x-n.a.x)*n.phase,0,n.a.z+(n.b.z-n.a.z)*n.phase);}},update(dt,t,player,focus){
  for(const n of group){
   const p=n.actor.root.position,oldX=p.x,oldZ=p.z,delta=Math.hypot(p.x-player.x,p.z-player.z);
   // Stop or give way briefly in close quarters, never block the player.
   const goal=n.dir>0?n.b:n.a,dx=goal.x-p.x,dz=goal.z-p.z,len=Math.hypot(dx,dz);
   let target=n.wait>0||delta<.82?0:n.speed;
   if(len<.12&&n.wait<=0){n.dir*=-1;n.wait=.65+(n.speed%1)*1.5;target=0;}
   n.wait=Math.max(0,n.wait-dt);n.actual+=(target-n.actual)*(1-Math.exp(-dt*7));
   if(len>.02&&n.actual>.025){const amount=Math.min(len,n.actual*dt);const x=p.x+dx/len*amount,z=p.z+dz/len*amount;if(clearAt(world,x,z,.30)){p.x=x;p.z=z;}}
   const next=n.dir>0?n.b:n.a,angle=Math.atan2(-(next.x-p.x),-(next.z-p.z));
   n.actor.root.rotation.y+=angleDelta(angle,n.actor.root.rotation.y)*(1-Math.exp(-dt*6));
   const visible=Math.hypot(p.x-focus.x,p.z-focus.z)<29;n.actor.root.visible=visible;
   if(visible){const traveled=Math.hypot(p.x-oldX,p.z-oldZ);n.actor.animate(t,dt?traveled/dt:0,{dt,distance:traveled,grounded:true,turn:0,landTime:1});}
  }
 }};
}
