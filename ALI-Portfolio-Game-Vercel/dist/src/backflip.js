// Chapter 7's standing backflip. The existing collision motor owns takeoff and
// landing; only the action's inputs, flight impulse, and skeletal pose differ.
import {MOTION,clearAt} from './movement.js';

const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
const ease=t=>{t=clamp(t);return t*t*(3-2*t);};
export const FLIP=Object.freeze({coil:.22,landing:.28,jumpSpeed:6.65,pivot:.92,clearance:.64});

export class BackflipAction {
 constructor(){this.reset();}
 reset(){this.stage='idle';this.time=0;}
 get active(){return this.stage!=='idle';}
 start(motor,world,pos,scale=1,ceiling=Infinity){
  if(this.active||!motor.grounded||ceiling-pos.y<3.1*scale||!clearAt(world,pos.x,pos.z,FLIP.clearance*scale,pos.y))return false;
  motor.stop();this.stage='coil';this.time=0;return true;
 }
 update(dt,motor,world,pos,rotation,yaw,opts){
  const step=Math.min(Math.max(0,dt),.20);
  let launch=false;
  this.time+=step;
  if(this.stage==='coil'&&this.time>=FLIP.coil){this.stage='air';this.time=0;launch=true;}
  const motion=motor.update(step,world,pos,rotation,{x:0,z:0,jumpPressed:launch},yaw,{...opts,jumpSpeed:FLIP.jumpSpeed});
  if(this.stage==='air'&&(motor.landed||motor.grounded&&!motor.tookOff)){this.stage='landing';this.time=0;}
  if(this.stage==='landing'&&this.time>=FLIP.landing)this.reset();
  const progress=this.stage==='air'?clamp(motion.airTime/(2*FLIP.jumpSpeed/MOTION.gravity)):this.stage==='coil'?clamp(this.time/FLIP.coil):this.stage==='landing'?clamp(this.time/FLIP.landing):0;
  return {motion,stage:this.stage,progress};
 }
}

// Angles and body pivot are independent of the rendering engine, so the full
// rotation, crouch, tuck, and landing can be tested without a WebGL context.
export function flipPose(stage,u){
 u=clamp(u);
 if(stage==='coil'){
  const dip=Math.sin(Math.PI*u);
  return {angle:-.16*dip,lower:.235*dip,tuck:0,feetZ:0,arm:-.92*dip+2.68*ease(Math.max(0,(u-.54)/.46)),elbow:.24+.3*dip,head:.08*dip};
 }
 if(stage==='air'){
  const tuck=Math.pow(Math.sin(Math.PI*u),1.35);
  return {angle:Math.PI*2*ease(u),lower:0,tuck,feetZ:-.24*tuck,arm:2.68*(1-ease(u))*(1-tuck)+.82*tuck,elbow:.22+1.02*tuck,head:.28*tuck};
 }
 if(stage==='landing'){
  const dip=Math.sin(Math.PI*u)*Math.pow(1-u,.28);
  return {angle:-.19*dip,lower:.235*dip,tuck:0,feetZ:0,arm:.52*dip,elbow:.15+.45*dip,head:.1*dip};
 }
 return {angle:0,lower:0,tuck:0,feetZ:0,arm:-.035,elbow:.10,head:0};
}
export function applyBackflipPose(actor,stage,progress){
 const p=flipPose(stage,progress),b=actor.body;
 // Solve the feet in the unrotated body frame before moving its pivot.
 b.position.set(0,-p.lower,0);b.rotation.set(0,0,0);
 actor.head.rotation.set(p.head,0,0);
 for(let i=0;i<2;i++){
  actor.setFoot(i,.085+.53*p.tuck,p.feetZ,.015+.025*p.tuck,-.15*p.tuck);
  actor.arms[i].arm.rotation.set(p.arm,0,actor.legs[i].side*(.075+.13*p.tuck));
  actor.arms[i].elbow.rotation.set(p.elbow,0,0);
 }
 // Rotate around the center of the body, not the feet. The foot shadow
 // remains under the actor and the motor's capsule stays upright.
 if(stage==='air'){
  b.position.y+=FLIP.pivot*(1-Math.cos(p.angle));b.position.z=-FLIP.pivot*Math.sin(p.angle);
 }else{
  const pivot=.52;
  b.position.y+=pivot*(1-Math.cos(p.angle));b.position.z=-pivot*Math.sin(p.angle);
 }
 b.rotation.x=p.angle;
 return p;
}
