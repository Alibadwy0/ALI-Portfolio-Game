// Independent deterministic locomotion motor. Z- is forward in the game.
export const MOTION=Object.freeze({walk:1.75,jog:3.55,sprint:6.15,ward:2.6,skate:6.3,gravity:17.5,jumpSpeed:5.55,ollieSpeed:4.7,coyote:.1,buffer:.13,maxStep:1/120});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const mix=(a,b,t)=>a+(b-a)*t;
export function angleDelta(a,b){return Math.atan2(Math.sin(a-b),Math.cos(a-b))}
export function withinObstacle(x,z,o,r=.28){const dx=Math.max(0,Math.abs(x-o.x)-o.w*.5),dz=Math.max(0,Math.abs(z-o.z)-o.d*.5);return dx*dx+dz*dz<r*r}
export function clearAt(world,x,z,r=.28,y=0){
 const b=world.bounds;if(x<b.minX+r||x>b.maxX-r||z<b.minZ+r||z>b.maxZ-r)return false;
 return !world.obstacles.some(o=>(o.height??2.5)>y+.045&&withinObstacle(x,z,o,r));
}
// Only known low colliders are landable; implicit walls are always solid.
export function groundSupport(world,x,z,r,below){
 let h=0;for(const o of world.obstacles){const top=o.height??Infinity;if(top<=below&&top<=1.12&&withinObstacle(x,z,o,r))h=Math.max(h,top);}
 return h;
}
export class CharacterMotor {
 constructor(velocity){this.velocity=velocity;this.reset();}
 reset(){Object.assign(this.velocity,{x:0,y:0,z:0});this.grounded=true;this.jumpHeld=false;this.jumpBuffer=0;this.coyote=MOTION.coyote;this.distance=0;this.landed=false;this.tookOff=false;this.airTime=0;this.impact=0;this.turn=0;this.heading=null;this.landTime=1;}
 stop(){this.velocity.x=this.velocity.z=0;this.jumpBuffer=0;this.jumpHeld=false;}
 update(dt,world,pos,rotation,axes,yaw,{radius=.28,base=0,height=1.8,ceiling=Infinity,skate=false,ward=false,jumpSpeed=MOTION.jumpSpeed}={}){
  dt=clamp(Number.isFinite(dt)?dt:0,0,.20);this.distance=0;this.landed=false;this.tookOff=false;this.impact=0;
  const press=!!axes.jumpPressed||!!axes.jump&&!this.jumpHeld;this.jumpHeld=!!axes.jump;if(press)this.jumpBuffer=MOTION.buffer;
  const inputX=Number(axes.x)||0,inputZ=Number(axes.z)||0;
  const magnitude=Math.min(1,Math.hypot(inputX,inputZ)),norm=Math.hypot(inputX,inputZ)||1;
  const dx=(inputX*Math.cos(yaw)+inputZ*Math.sin(yaw))/norm,dz=(-inputX*Math.sin(yaw)+inputZ*Math.cos(yaw))/norm;
  const speed=skate?MOTION.skate:ward?MOTION.ward:axes.walk?MOTION.walk:axes.sprint?MOTION.sprint:MOTION.jog;
  const tx=dx*speed*magnitude,tz=dz*speed*magnitude;
  let py=pos.y-base;
  const steps=Math.max(1,Math.ceil(dt/MOTION.maxStep)),h=dt/steps;
  for(let i=0;i<steps;i++){
   this.jumpBuffer=Math.max(0,this.jumpBuffer-h);this.coyote=this.grounded?MOTION.coyote:Math.max(0,this.coyote-h);
   if(this.jumpBuffer>0&&(this.grounded||this.coyote>0)){
    this.velocity.y=skate?MOTION.ollieSpeed:jumpSpeed;this.grounded=false;this.coyote=0;this.jumpBuffer=0;this.tookOff=true;this.landTime=1;this.airTime=0;
   }
   const moving=magnitude>.04,align=this.velocity.x*tx+this.velocity.z*tz;
   const response=this.grounded?(skate?(moving?4.5:2.2):moving?(align<-.2?16:11.5):15):(moving?3.7:.35);
   const a=1-Math.exp(-h*response);this.velocity.x=mix(this.velocity.x,tx,a);this.velocity.z=mix(this.velocity.z,tz,a);
   if(!moving&&Math.hypot(this.velocity.x,this.velocity.z)<.025){this.velocity.x=0;this.velocity.z=0}
   const oldX=pos.x,oldZ=pos.z,oldY=py;
   const nx=pos.x+this.velocity.x*h;if(clearAt(world,nx,pos.z,radius,py))pos.x=nx;else this.velocity.x=0;
   const nz=pos.z+this.velocity.z*h;if(clearAt(world,pos.x,nz,radius,py))pos.z=nz;else this.velocity.z=0;
   this.distance+=Math.hypot(pos.x-oldX,pos.z-oldZ);
   if(this.grounded){
    const below=groundSupport(world,pos.x,pos.z,radius,py+.045);
    if(py-below>.05){this.grounded=false;this.velocity.y=0;this.airTime=0;}
    else{py=below;this.velocity.y=0;}
   }
   if(!this.grounded){
    this.airTime+=h;const vy=this.velocity.y;py+=vy*h-.5*MOTION.gravity*h*h;this.velocity.y-=MOTION.gravity*h;
    if(py+base+height>ceiling){py=ceiling-height-base;this.velocity.y=Math.min(0,this.velocity.y);}
    const floor=groundSupport(world,pos.x,pos.z,radius,oldY+.025);
    if(this.velocity.y<=0&&py<=floor&&oldY>=floor-.04){this.impact=Math.abs(this.velocity.y);py=floor;this.velocity.y=0;this.grounded=true;this.landed=true;this.landTime=0;this.coyote=MOTION.coyote;}
   }
   this.landTime=Math.min(1,this.landTime+h);
  }
  pos.y=py+base;
  const oldHeading=rotation.y;this.heading=magnitude>.04?Math.atan2(-dx,-dz):null;
  if(this.heading!==null){const delta=angleDelta(this.heading,rotation.y),rate=this.grounded?(skate?5.4:10.2):4.2;rotation.y+=clamp(delta*(1-Math.exp(-rate*dt)),-dt*(skate?5.7:10.5),dt*(skate?5.7:10.5));}
  this.turn=mix(this.turn,clamp(angleDelta(rotation.y,oldHeading)/Math.max(.001,dt),-8,8),1-Math.exp(-dt*9));
  return {speed:dt>0?this.distance/dt:0,distance:this.distance,grounded:this.grounded,verticalSpeed:this.velocity.y,airTime:this.airTime,landTime:this.landTime,turn:this.turn,dt};
 }
}
