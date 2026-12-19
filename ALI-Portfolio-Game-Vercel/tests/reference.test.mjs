import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const path=name=>new URL('../dist/assets/'+name,import.meta.url);
const doc=JSON.parse(readFileSync(path('ali-reference.json'),'utf8'));
const bytes=readFileSync(path('ali-reference.bin')),buf=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength);
const types={'<f4':Float32Array,'<u2':Uint16Array,'<u4':Uint32Array};
const get=d=>new types[d.type](buf,d.offset,d.count);
assert.equal(doc.bones.length,14);
assert.ok(doc.parts.length>=10);
let triangles=0;
for(const part of doc.parts){
 const p=get(part.position),norm=get(part.normal),j=get(part.joints),w=get(part.weights),ind=get(part.index);
 assert.equal(p.length,norm.length);assert.equal(j.length,w.length);assert.equal(p.length/3,j.length/4);
 assert.ok(p.every(Number.isFinite));assert.ok(norm.every(Number.isFinite));assert.ok(ind.every(i=>i<p.length/3));
 assert.ok(j.every(i=>i<doc.bones.length));
 for(let i=0;i<w.length;i+=4)assert.ok(Math.abs(w[i]+w[i+1]+w[i+2]+w[i+3]-1)<.0001);
 assert.ok(get(part.color).every(x=>x>=0&&x<=1));triangles+=ind.length/3;
}
assert.ok(triangles>12000&&triangles<36000);assert.ok(bytes.length<2e6);
for(const name of ['reference-face.jpg','reference-face-young.jpg'])assert.equal(readFileSync(path(name)).readUInt16BE(0),0xffd8);
// Load the same actor factory in a non-WebGL test environment. Mock only
// browser image and canvas creation, never the geometry or animation math.
const noop=()=>{};const gradient={addColorStop:noop};
const canvasContext=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,getImageData:()=>({data:new Uint8ClampedArray(256*256*4)})},{get:(o,k)=>o[k]??noop});
globalThis.document={createElementNS:()=>({addEventListener:noop,removeEventListener:noop,set src(v){}}),createElement:()=>({getContext:()=>canvasContext})};
const T=await import('../dist/vendor/three.module.js');
T.TextureLoader.prototype.loadAsync=async()=>new T.Texture();
globalThis.fetch=async url=>{const b=readFileSync(url);return {ok:true,json:async()=>JSON.parse(b.toString()),arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}};
const {initializeReferenceAsset,createReferenceActor}=await import('../dist/src/reference-actor.js');
assert.equal(await initializeReferenceAsset(),true);
const scene=new T.Scene();
const {applyBackflipPose}=await import('../dist/src/backflip.js');
const revisedDoc=JSON.parse(readFileSync(path('ali-v2.json'),'utf8'));
assert.notDeepEqual(readFileSync(path('ali-v2.bin')),bytes);
assert.equal(revisedDoc.bones.length,doc.bones.length);
for(const name of ['ali-v2-face.jpg','ali-v2-face-young.jpg'])assert.equal(readFileSync(path(name)).readUInt16BE(0),0xffd8);
for(const age of ['adult','young']){
 const actor=createReferenceActor(scene,{ali:true,age,scale:age==='young'?.82:1,customizable:true});
 assert.equal(actor.referenceModel,true);
 let meshes=[];actor.body.traverse(x=>{if(x.isSkinnedMesh)meshes.push(x)});
 assert.equal(meshes.length,revisedDoc.parts.length-1);assert.equal(actor.root.userData.appearance.style,'ali-v2');assert.equal(actor.root.userData.appearance.hair,'ali-curls');
 function verify(){
  scene.updateMatrixWorld(true);for(const mesh of meshes){
   mesh.skeleton.update();let point=new T.Vector3();const count=mesh.geometry.attributes.position.count;
   for(let n=0;n<count;n+=7){mesh.getVertexPosition(n,point);assert.ok(point.toArray().every(Number.isFinite));assert.ok(point.length()<2.5);}
  }
 }
 verify();for(let i=0;i<35;i++)actor.animate(i*.04,3.2);verify();
 actor.setFoot(0,.1,-.2,.07,.1);actor.setFoot(1,.1,.2,.07,0);actor.head.rotation.y=-.8;actor.arms[0].arm.rotation.x=1.8;verify();
 for(let i=0;i<35;i++){actor.animate(4+i*.016,3.2,{dt:.016,distance:.05,grounded:false,verticalSpeed:5.5-i*.23,airTime:i*.016,turn:2,landTime:1});verify();}actor.animate(5,2,{dt:.016,distance:.032,grounded:true,landTime:.12,turn:-1});verify();
 actor.setClothes(0x647658,0x74757c);actor.resetPose();verify();
 if(age==='adult'){
  // Evaluate every action phase against the actual rig and validate geometry.
  for(const stage of ['coil','air','landing'])for(let i=0;i<=20;i++){applyBackflipPose(actor,stage,i/20);verify();}
  actor.resetPose();verify();assert.equal(actor.body.rotation.x,0);
 }
}
console.log('Reference rig: '+triangles+' indexed triangles, '+doc.bones.length+' bones; walk, run and action pose vertices valid.');
