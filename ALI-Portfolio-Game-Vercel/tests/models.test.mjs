import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.js';
// Canvas/texture IO is browser-only; test actual geometry and animation maths
// without creating a renderer. Browser preview covers material rendering.
const grad={addColorStop(){}},ctx=new Proxy({createLinearGradient:()=>grad,createRadialGradient:()=>grad},{get:(o,k)=>o[k]??(()=>{})});
globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
T.TextureLoader.prototype.load=function(){return new T.Texture()};
const {createActor}=await import('../dist/src/actors.js');
const {createCar}=await import('../dist/src/vehicles.js');
const {createSkateboard,createBoardModel}=await import('../dist/src/skateboard.js');
const scene=new T.Scene();
const actor=createActor(scene,{ali:true,age:'young',scale:.92,longSleeves:false});
let skins=0;actor.body.traverse(o=>{if(o.isSkinnedMesh){skins++;assert.equal(o.skeleton.bones.length,2);const w=o.geometry.getAttribute('skinWeight');for(let i=0;i<w.count;i++)assert.ok(Math.abs(w.getX(i)+w.getY(i)-1)<1e-5);}});
assert.equal(skins,4);
const check=()=>{scene.updateMatrixWorld(true);for(const a of [...actor.arms.map(x=>x.hand),...actor.legs.map(x=>x.ankle)])assert.ok(a.getWorldPosition(new T.Vector3()).toArray().every(Number.isFinite));};
for(const velocity of [0,1.65,2.65,4.7]){for(let n=0;n<90;n++)actor.animate(n/60,velocity);check();}
actor.resetPose();scene.updateMatrixWorld(true);for(const {ankle} of actor.legs){const p=ankle.getWorldPosition(new T.Vector3());assert.ok(p.y>.05&&p.y<.12);}
const board=createSkateboard(actor);board.setMounted(true);assert.ok(board.board.visible);assert.ok(Math.abs(actor.root.position.y-.146*.92)<1e-8);for(let n=0;n<120;n++)board.pose(n/60,Math.min(n*.08,6.3),1/60);check();assert.ok(board.board.userData.wheels.every(w=>Math.abs(w.rotation.x)>0));board.reset();assert.equal(board.board.visible,false);assert.equal(actor.root.position.y,0);assert.ok(Math.abs(actor.body.rotation.y)<1e-6);
const parked=createCar(scene,4,2,0x63778b,{rotation:Math.PI/2});const box=new T.Box3().setFromObject(parked),size=box.getSize(new T.Vector3());assert.ok(size.x>3.8&&size.x<4.4);assert.ok(size.y>1.25&&size.y<1.8);assert.ok(size.z>1.7&&size.z<2.3);
const prop=createBoardModel();const b=new T.Box3().setFromObject(prop),bs=b.getSize(new T.Vector3());assert.ok(bs.z>.80&&bs.z<.88);assert.equal(prop.userData.wheels.length,4);
console.log('Four deforming limbs, animation poses, mounted skateboard, wheel rotation, realistic vehicle and board bounds verified.');
