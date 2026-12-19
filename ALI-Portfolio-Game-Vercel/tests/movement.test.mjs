import assert from 'node:assert/strict';
import {CharacterMotor,MOTION,clearAt,groundSupport} from '../dist/src/movement.js';
import {fitLane} from '../dist/src/crowd.js';
const world={bounds:{minX:-20,maxX:20,minZ:-20,maxZ:20},obstacles:[]};
function make(w=world){const v={x:0,y:0,z:0},p={x:0,y:0,z:0},r={y:0},m=new CharacterMotor(v);return {v,p,r,m,t:(dt,axes,opts={})=>m.update(dt,w,p,r,axes,0,opts)}}
let a=make();
for(let i=0;i<60;i++)a.t(1/60,{z:-1});assert.ok(a.p.z< -3&&a.p.z>-3.6,'jog reaches speed smoothly');
assert.ok(Math.abs(a.v.z+MOTION.jog)<.02);
for(let i=0;i<60;i++)a.t(1/60,{});assert.ok(Math.abs(a.v.z)<.03,'stopping settles');
let b=make();for(let i=0;i<60;i++)b.t(1/60,{x:1,z:1,sprint:true});assert.ok(Math.abs(Math.hypot(b.v.x,b.v.z)-MOTION.sprint)<.03,'normalized diagonal sprint');
let c=make();let apex=0,landed=false,jumps=0;
for(let i=0;i<120;i++){c.t(1/60,{jump:true,z:-1});apex=Math.max(apex,c.p.y);landed||=c.m.landed;if(c.m.tookOff)jumps++;}
assert.ok(apex>.8&&apex<.93,apex);assert.ok(landed&&c.m.grounded&&c.p.y===0);assert.equal(jumps,1,'hold space must not bunny-hop');
let w={...world,obstacles:[{x:0,z:-1,w:8,d:.07,height:3}]};let d=make(w);for(let i=0;i<20;i++)d.t(.1,{z:-1,sprint:true,jump:true});assert.ok(d.p.z>-.75,'thin wall collision with substeps');
let low={...world,obstacles:[{x:0,z:-1.2,w:3,d:.72,height:.45}]};let e=make(low);for(let i=0;i<60;i++)e.t(1/60,{z:-1,jump:i<8});assert.ok(e.p.z<-2,'jump clears low obstacle');
let sky=make();let high=0;for(let i=0;i<60;i++){sky.t(1/60,{jump:true},{height:1.8,ceiling:2.2});high=Math.max(high,sky.p.y)}assert.ok(high<=.400001&&sky.m.grounded);
let sk=make();sk.p.y=.146;let max=0;for(let i=0;i<90;i++){sk.t(1/60,{jump:true,z:-1},{base:.146,skate:true});max=Math.max(max,sk.p.y)}assert.ok(max>.7&&max<.83&&Math.abs(sk.p.y-.146)<1e-6);
let lane=fitLane(w,[-10,-1,10,-1]);assert.ok(lane&&lane.every(p=>clearAt(w,p.x,p.z,.36)));
let turn=make();for(let i=0;i<35;i++)turn.t(.016,{x:1});assert.ok(turn.r.y< -1.45&&turn.r.y>-1.65);
console.log('Locomotion: acceleration, stop, normalized sprint, jump/landing, hold-repeat prevention, ceiling, thin walls, low obstacle, skateboard ollie and lane fitting verified.');
