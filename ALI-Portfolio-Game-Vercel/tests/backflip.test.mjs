import assert from 'node:assert/strict';
import {CharacterMotor,MOTION} from '../dist/src/movement.js';
import {BackflipAction,FLIP,flipPose} from '../dist/src/backflip.js';
const world={bounds:{minX:-20,maxX:20,minZ:-20,maxZ:20},obstacles:[]};
for(const dt of [1/120,1/60,1/30,.14]){
 const motor=new CharacterMotor({x:0,y:0,z:0}),flip=new BackflipAction(),pos={x:0,y:0,z:0},rotation={y:0};
 assert.ok(flip.start(motor,world,pos,1,3.56));
 assert.equal(flip.start(motor,world,pos),false);
 let apex=0,maxAngle=0,takeoffs=0,landings=0,stages=new Set(),t=0;
 while(flip.active&&t<3){
  const f=flip.update(dt,motor,world,pos,rotation,0,{height:1.84,ceiling:3.56});
  stages.add(f.stage);takeoffs+=+motor.tookOff;landings+=+motor.landed;
  apex=Math.max(apex,pos.y);if(f.stage==='air')maxAngle=Math.max(maxAngle,flipPose(f.stage,f.progress).angle);
  t+=dt;
 }
 assert.equal(flip.active,false);assert.equal(takeoffs,1);assert.equal(landings,1);
 assert.ok(stages.has('air')&&stages.has('landing'));assert.ok(apex>.95&&apex<1.28);assert.ok(maxAngle>5.6);
 assert.equal(pos.y,0);assert.equal(pos.x,0);assert.equal(pos.z,0);assert.ok(motor.grounded);
 assert.ok(t<1.65&&t>1.03);
}
assert.equal(flipPose('air',0).angle,0);assert.equal(flipPose('air',1).angle,2*Math.PI);
assert.ok(Math.abs(flipPose('air',.5).angle-Math.PI)<.0001);assert.equal(flipPose('air',.5).tuck,1);
assert.ok(flipPose('coil',.5).lower>.2);assert.ok(flipPose('landing',.5).lower>.15);
const motor=new CharacterMotor({x:0,y:0,z:0}),action=new BackflipAction(),pos={x:0,y:0,z:0};
assert.equal(action.start(motor,{...world,obstacles:[{x:.4,z:0,w:.1,d:2,height:2}]},pos),false);
assert.equal(action.start(motor,world,pos,1,2.9),false);
assert.equal(action.start(motor,world,pos),true);action.reset();assert.equal(action.active,false);
assert.equal(MOTION.jumpSpeed,5.55,'previous chapters retain the original impulse');
console.log('Backflip: crouch, full rotation, tuck, single physics takeoff/landing, planted recovery and obstacle/ceiling clearance at multiple frame rates.');
