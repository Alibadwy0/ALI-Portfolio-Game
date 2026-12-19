import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.js';
import {createCrowd,routesByChapter,fitLane} from '../dist/src/crowd.js';
import {clearAt} from '../dist/src/movement.js';
const grad={addColorStop(){}},ctx=new Proxy({createLinearGradient:()=>grad,createRadialGradient:()=>grad,getImageData:()=>({data:new Uint8ClampedArray(256*256*4)})},{get:(o,k)=>o[k]??(()=>{})});
globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
T.TextureLoader.prototype.load=()=>new T.Texture();
const builders=await Promise.all([
 import('../dist/src/world.js').then(m=>m.buildHospital),
 import('../dist/src/school.js').then(m=>m.buildSchool),
 import('../dist/src/neighborhood.js').then(m=>m.buildNeighborhood),
 import('../dist/src/ward.js').then(m=>m.buildWard),
 import('../dist/src/campus.js').then(m=>m.buildCampus),
 import('../dist/src/detroit.js').then(m=>m.buildDetroit),
 import('../dist/src/home.js').then(m=>m.buildHome)]);
const min=[1,3,8,2,9,8,8],counts=[];
for(let index=0;index<builders.length;index++){
 const root=new T.Group(),world=builders[index](root);if(index===0)world.bounds={minX:-7.05,maxX:7.05,minZ:-5.5,maxZ:5.6};
 let actors=[];const crowd=createCrowd(root,world,index,()=>{let root=new T.Group(),body=new T.Group();root.add(body);const actor={root,body,animate(){}};actors.push(actor);return actor;});
 counts.push(crowd.count);assert.ok(crowd.count>=min[index],`Chapter ${index+1} has only ${crowd.count} viable lanes`);
 const start=actors.map(a=>a.root.position.clone());
 for(let i=0;i<900;i++){crowd.update(1/60,i/60,{x:100,z:100},{x:0,z:0});for(const a of actors){const p=a.root.position;assert.ok(clearAt(world,p.x,p.z,.29),`NPC left safe lane in chapter ${index+1}`);}}
 assert.ok(actors.some((a,i)=>a.root.position.distanceTo(start[i])>.5));
 crowd.reset();actors.forEach((a,i)=>assert.ok(a.root.position.distanceTo(start[i])<.001));
}
console.log('Ambient pedestrian counts by chapter:',counts.join(', '),'—',counts.reduce((a,b)=>a+b,0),'new NPCs; fifteen seconds of collision-safe movement per chapter.');
