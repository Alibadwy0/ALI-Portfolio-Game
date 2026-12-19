// Narrow glTF 2.0 reader for the original, locally generated Ali asset.
// Supports the mesh, material, embedded texture and animation subset emitted
// by tools/build_ali.py. No external model-service requests or runtime dependencies.
import * as THREE from '../vendor/three.module.js';
import {createCharacter} from './world.js';
import {surface} from './graphics.js';
const modelUrl=new URL('../assets/ali-present.glb',import.meta.url);
const sizes={SCALAR:1,VEC2:2,VEC3:3,VEC4:4};
const arrays={5126:Float32Array,5125:Uint32Array,5123:Uint16Array,5121:Uint8Array};
export async function readAliModel(){
 const r=await fetch(modelUrl);if(!r.ok)throw new Error('Character asset HTTP '+r.status);
 const data=await r.arrayBuffer(),dv=new DataView(data);
 if(dv.getUint32(0,true)!==0x46546c67||dv.getUint32(4,true)!==2)throw new Error('Invalid GLB');
 const jsonLen=dv.getUint32(12,true);
 const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(data,20,jsonLen)));
 const binOffset=20+jsonLen+8;
 const bytesOf=i=>{const v=doc.bufferViews[i];return new Uint8Array(data,binOffset+(v.byteOffset||0),v.byteLength);};
 const readAccessor=i=>{const a=doc.accessors[i],v=doc.bufferViews[a.bufferView],Type=arrays[a.componentType],size=sizes[a.type];if(!Type||!size||v.byteStride)throw new Error('Unsupported model accessor');return {array:new Type(data,binOffset+(v.byteOffset||0)+(a.byteOffset||0),a.count*size),size};};
 const textures=await Promise.all(doc.images.map(async image=>{
  const blob=new Blob([bytesOf(image.bufferView)],{type:image.mimeType});const bitmap=await createImageBitmap(blob,{imageOrientation:'none',premultiplyAlpha:'none',colorSpaceConversion:'none'});
  const t=new THREE.Texture(bitmap);t.colorSpace=THREE.SRGBColorSpace;t.flipY=false;t.wrapS=THREE.RepeatWrapping;t.wrapT=THREE.ClampToEdgeWrapping;t.needsUpdate=true;return t;
 }));
 const materials=doc.materials.map(m=>{const p=m.pbrMetallicRoughness||{};return new THREE.MeshStandardMaterial({vertexColors:true,roughness:p.roughnessFactor??1,metalness:p.metallicFactor??0,map:p.baseColorTexture?textures[doc.textures[p.baseColorTexture.index].source]:null});});
 const objects=doc.nodes.map(n=>{const obj=new THREE.Group();obj.name=n.name||'';if(n.translation)obj.position.fromArray(n.translation);if(n.rotation)obj.quaternion.fromArray(n.rotation);if(n.scale)obj.scale.fromArray(n.scale);
  if(n.mesh!==undefined)for(const p of doc.meshes[n.mesh].primitives){const geo=new THREE.BufferGeometry();for(const [a,idx] of Object.entries(p.attributes)){const attr=readAccessor(idx),name={POSITION:'position',NORMAL:'normal',COLOR_0:'color',TEXCOORD_0:'uv'}[a];if(name)geo.setAttribute(name,new THREE.BufferAttribute(attr.array,attr.size));}if(p.indices!==undefined){const a=readAccessor(p.indices);geo.setIndex(new THREE.BufferAttribute(a.array,1));}geo.computeBoundingSphere();let mat=materials[p.material??0];if(/^(Sweater|UpperArm_|Forearm_|Jogger_Hips|Thigh_|Shin_)/.test(n.name||''))mat=surface(mat.clone(),'fabric',{local:true,strength:.48,scale:.42});const mesh=new THREE.Mesh(geo,mat);mesh.castShadow=true;mesh.receiveShadow=true;obj.add(mesh);}
  return obj;
 });
 doc.nodes.forEach((n,i)=>{for(const c of n.children||[])objects[i].add(objects[c]);});
 const model=new THREE.Group();model.name='Ali_Model';for(const i of doc.scenes[doc.scene??0].nodes)model.add(objects[i]);
 const clips=doc.animations.map(a=>new THREE.AnimationClip(a.name,-1,a.channels.map(c=>{const s=a.samplers[c.sampler],t=readAccessor(s.input).array,v=readAccessor(s.output).array,name=objects[c.target.node].name;return c.target.path==='rotation'?new THREE.QuaternionKeyframeTrack(name+'.quaternion',t,v):new THREE.VectorKeyframeTrack(name+'.position',t,v);})));
 return {model,clips};
}
export function createAliCharacter(scene){
 const avatar=createCharacter(scene,{scale:1,ali:true,customizable:true,longSleeves:true,shirt:0x48484d,sleeves:0x48484d,pants:0x3a3b3d,skin:0xb98158,hair:0x211b18,shoes:0xdedbd0});
 avatar.modelReady=true;document.getElementById('game').dataset.aliModel=avatar.referenceModel?'reference-rig':'fallback';
 avatar.applyOutfit=()=>{const o=getOutfit();avatar.setClothes(sweaterColors.find(c=>c.id===o.sweater).hex,pantsColors.find(c=>c.id===o.pants).hex);};
 avatar.applyOutfit();return avatar;
}

export const sweaterColors=[
 {id:'charcoal',name:'Charcoal',hex:0x48484d},
 {id:'navy',name:'Navy',hex:0x445879},
 {id:'olive',name:'Olive',hex:0x647658},
 {id:'oatmeal',name:'Oatmeal',hex:0xa69a85}
];
export const pantsColors=[
 {id:'charcoal',name:'Charcoal',hex:0x3a3b3d},
 {id:'gray',name:'Gray',hex:0x74757c},
 {id:'navy',name:'Navy',hex:0x3c4d65}
];
export function getOutfit(){
 let o={};try{o=JSON.parse(localStorage.getItem('ali-outfit-v1')||'{}');}catch{}
 return {sweater:sweaterColors.find(c=>c.id===o?.sweater)?.id||'charcoal',pants:pantsColors.find(c=>c.id===o?.pants)?.id||'charcoal'};
}
export function saveOutfit(o){try{localStorage.setItem('ali-outfit-v1',JSON.stringify(o));}catch{}}
