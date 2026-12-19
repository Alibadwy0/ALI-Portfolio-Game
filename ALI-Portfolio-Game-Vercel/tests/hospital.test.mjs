import assert from 'node:assert/strict';
import {huntComplete,canMeetSeller,raffleBeat,raffleDuration} from '../dist/src/hospital-story.js';
import {missionItems} from '../dist/src/chapters.js';
import {clearAt} from '../dist/src/movement.js';
import * as T from '../dist/vendor/three.module.js';
const noop=()=>{};
const context=new Proxy({},{get:(o,k)=>o[k]??noop});
globalThis.document={createElementNS:()=>({addEventListener:noop,removeEventListener:noop,set src(v){}}),createElement:()=>({getContext:()=>context})};
T.TextureLoader.prototype.load=()=>new T.Texture();
const {buildHospital}=await import('../dist/src/world.js');
const world=buildHospital(new T.Group());
world.bounds={minX:-7.05,maxX:7.05,minZ:-5.5,maxZ:17.4};
// The baby is part of the actual world, underneath clear acrylic; breathing
// only changes the swaddle scale and never changes mission logic.
assert.equal(world.newborn.root.name,'Newborn incubator');
assert.ok(world.newborn.baby.getObjectByName('Infant head'));
const hood=world.newborn.root.getObjectByName('Clear acrylic hood');
assert.equal(hood.material.transparent,true);
assert.equal(hood.material.depthWrite,false);
assert.ok(hood.material.opacity<.25);
assert.equal(clearAt(world,-3.2,.55),false);
world.newborn.animate(.5);
assert.ok(world.newborn.body.scale.y>1);
const entered=new Set();
assert.equal(huntComplete(entered),false);
assert.equal(clearAt(world,1.65,6),false);
assert.equal(canMeetSeller(entered,{x:1.65,z:10.75}),false);
for(const item of missionItems.slice(0,3))entered.add(item.id);
assert.equal(huntComplete(entered),true);
assert.equal(canMeetSeller(entered,{x:1.65,z:4}),false);
world.setExitOpen(true);
assert.equal(clearAt(world,1.65,6),true);
assert.equal(clearAt(world,-4,6),false);
// Real world geometry, not hardcoded mocks: verify each target can be reached
// with the character radius, and vendor is accessible only after gate unlock.
const scale=.25,seed=[0,2.25];
function reachable(open){
 world.setExitOpen(open);let todo=[seed],seen=new Set();for(let index=0;index<todo.length;index++){
 let [x,z]=todo[index],key=x+','+z;if(seen.has(key)||!clearAt(world,x,z))continue;seen.add(key);
 for(const [dx,dz] of [[scale,0],[-scale,0],[0,scale],[0,-scale]])todo.push([x+dx,z+dz]);}
 return [...seen].map(k=>k.split(',').map(Number));
}
let inside=reachable(false),outside=reachable(true);
for(const item of missionItems.slice(0,3))assert.ok(inside.some(([x,z])=>Math.hypot(x-item.x,z-item.z)<2));
let vendor=missionItems[3];
assert.ok(!inside.some(([x,z])=>Math.hypot(x-vendor.x,z-vendor.z)<2));
assert.ok(outside.some(([x,z])=>Math.hypot(x-vendor.x,z-vendor.z)<2));
assert.ok(canMeetSeller(entered,vendor));assert.match(raffleBeat(6).line,/won a trip/i);
assert.ok(raffleDuration>6);
world.updateExit(.5,{z:10},{z:12,y:2});assert.ok(world.portal.rotation.y<-.5);
world.resetExit();assert.equal(world.portal.rotation.y,0);assert.equal(clearAt(world,1.65,6),false);
console.log('Hospital pathfinding: all search items reachable, exit locked then passable, vendor reachable, cinematic reveal and reset verified.');
