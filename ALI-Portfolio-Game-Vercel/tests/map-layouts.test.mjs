import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.js';
import {clearAt} from '../dist/src/movement.js';
const gradient={addColorStop(){}},ctx=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,getImageData:()=>({data:new Uint8ClampedArray(256*256*4)})},{get:(o,k)=>o[k]??(()=>{})});
globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
T.TextureLoader.prototype.load=()=>new T.Texture();
const {buildSchool}=await import('../dist/src/school.js');
const {buildNeighborhood}=await import('../dist/src/neighborhood.js');
const {buildWard,wardTasks}=await import('../dist/src/ward.js');
const {buildCampus,campusSpots}=await import('../dist/src/campus.js');
const {buildDetroit}=await import('../dist/src/detroit.js');
const {needs,officeSpot}=await import('../dist/src/budget.js');
const builders=[buildSchool,buildNeighborhood,buildWard,buildCampus,buildDetroit];
for(let i=0;i<builders.length;i++){
 const root=new T.Group(),world=builders[i](root);
 assert.ok(world.mapFeatures.length>=5,'missing real minimap data');
 assert.ok(clearAt(world,world.spawn.x,world.spawn.z), 'blocked spawn '+i);
 root.traverse(o=>{assert.ok([o.position.x,o.position.y,o.position.z,o.rotation.x,o.rotation.y,o.rotation.z].every(Number.isFinite),'invalid transform '+o.name);});
 const b=world.bounds,step=.35,r=.3,nx=Math.floor((b.maxX-b.minX)/step),nz=Math.floor((b.maxZ-b.minZ)/step);
 const X=i=>b.minX+i*step,Z=j=>b.minZ+j*step;
 const queue=[[Math.round((world.spawn.x-b.minX)/step),Math.round((world.spawn.z-b.minZ)/step)]],seen=new Set(),points=[];
 for(let k=0;k<queue.length;k++){let [x,z]=queue[k];if(x<0||z<0||x>nx||z>nz)continue;let key=x+z*(nx+1);if(seen.has(key))continue;seen.add(key);if(!clearAt(world,X(x),Z(z),r))continue;points.push({x:X(x),z:Z(z)});for(let [a,c] of [[1,0],[-1,0],[0,1],[0,-1]])queue.push([x+a,z+c]);}
 const targets=i===0?[world.goal,world.checkpoint,{x:-10.1,z:6},{x:10.1,z:-5.6}]:i===1?[world.spot,{x:-29,z:8.6},{x:29,z:-21}]:i===2?wardTasks:i===3?campusSpots:[...needs,officeSpot];
 for(const t of targets)assert.ok(points.some(p=>Math.hypot(p.x-t.x,p.z-t.z)<1.05),'unreachable on chapter '+(i+2)+': '+(t.id??JSON.stringify(t)));
 console.log('Chapter',i+2,':',Math.round((b.maxX-b.minX)*(b.maxZ-b.minZ)),'m²,',points.length,'walkable grid cells;',targets.length,'reachable targets.');
}
