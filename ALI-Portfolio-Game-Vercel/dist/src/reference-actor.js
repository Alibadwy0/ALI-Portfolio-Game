// Original reference-sheet reconstruction. Geometry and paint are baked from
// art/ali-concept.png by tools/build_reference_actor.py, not assembled blocks.
import * as T from '../vendor/three.module.js';
import {createActor,genericFace} from './actors.js';
import {contactShadow} from './graphics.js';
import {shapePoint,stylePart,makeHair} from './character-style.js';
const clamp=T.MathUtils.clamp,mix=T.MathUtils.lerp,PI=Math.PI;
let asset=null,aliAsset=null,loading=null;
const u=name=>new URL('../assets/'+name,import.meta.url);
const types={'<f4':Float32Array,'<u2':Uint16Array,'<u4':Uint32Array};
const vec=a=>new T.Vector3().fromArray(a);
export function decodeReference(manifest,buffer){
 if(manifest.version!==1||!manifest.bones.length)throw Error('Unsupported character revision');
 const array=v=>new types[v.type](buffer,v.offset,v.count);
 const parts=manifest.parts.map(p=>{
  const geometry=new T.BufferGeometry();
  for(const [dest,key,n] of [['position','position',3],['normal','normal',3],['color','color',3],['uv','uv',2],['skinIndex','joints',4],['skinWeight','weights',4]])geometry.setAttribute(dest,new T.BufferAttribute(array(p[key]),n));
  geometry.setIndex(new T.BufferAttribute(array(p.index),1));geometry.computeBoundingSphere();
  return {name:p.name,kind:p.kind,geometry};
 });
 return {bones:manifest.bones,parts};
}
export function initializeReferenceAsset(){
 if(loading)return loading;
 loading=(async()=>{
  const loader=new T.TextureLoader();
  async function loadModel(stem,faces){
   const [manifest,binary,...textures]=await Promise.all([fetch(u(stem+'.json')),fetch(u(stem+'.bin')),...faces.map(async n=>{const tex=await loader.loadAsync(u(n).href);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex;})]);
   if(!manifest.ok||!binary.ok)throw Error('Character asset could not load');
   return {...decodeReference(await manifest.json(),await binary.arrayBuffer()),adult:textures[0],young:textures[1]};
  }
  [asset,aliAsset]=await Promise.all([loadModel('ali-reference',['reference-face.jpg','reference-face-young.jpg']),loadModel('ali-v2',['ali-v2-face.jpg','ali-v2-face-young.jpg'])]);
  return true;
 })().catch(e=>{console.warn('Using fallback character asset:',e);return false});
 return loading;
}
const tint=(value,reference,amount=1)=>{
 const a=new T.Color(value),b=new T.Color(reference);a.setRGB(clamp(a.r/Math.max(.012,b.r),.15,5.5),clamp(a.g/Math.max(.012,b.g),.15,5.5),clamp(a.b/Math.max(.012,b.b),.15,5.5));return new T.Color(1,1,1).lerp(a,amount);
};
function pack(parent,o){
 const bag=new T.Group();bag.position.set(0,1.26,.164);parent.add(bag);
 const m=new T.MeshStandardMaterial({color:o.ali?0x333f49:0x574d43,roughness:.95});
 const trim=new T.MeshStandardMaterial({color:0x20282c,roughness:.87});
 const b=new T.Mesh(new T.SphereGeometry(1,16,10),m);b.scale.set(.157,.222,.105);b.castShadow=true;bag.add(b);
 const pocket=new T.Mesh(new T.SphereGeometry(1,12,8),trim);pocket.position.set(0,-.08,.071);pocket.scale.set(.135,.101,.052);bag.add(pocket);
 for(const s of [-1,1]){
  const points=[new T.Vector3(s*.125,.16,.015),new T.Vector3(s*.145,.16,-.185),new T.Vector3(s*.13,.04,-.27),new T.Vector3(s*.12,-.17,-.23),new T.Vector3(s*.13,-.19,0)];
  const strap=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),18,.018,5,false),trim);bag.add(strap);
 }
}
export function createReferenceActor(scene,o={}){
 if(!asset)return createActor(scene,o);
 const root=new T.Group(),body=new T.Group();root.name='Reference actor';root.add(body);scene.add(root);root.scale.setScalar(o.scale??1);
 const shadow=contactShadow(root,0,0,.78,.53,.07,.70);root.userData.footShadow=shadow;
 const seed=((o.skin??0xb98158)^(o.shirt??0x48484d))>>>0,young=o.age==='young';
 const clothTop=o.shirt??0x48484d,clothBottom=o.pants??0x3a3b3d;
 const skin=o.skin??0xb98158,hair=o.hair??0x211b18,shoes=o.shoes??0xdedbd0;
 const data=o.ali?aliAsset:asset;
 const style=o.ali?'ali-v2':o.gender==='female'?'feminine':o.build??'regular';
 const hairStyle=o.ali?'ali-curls':o.hairStyle??(o.gender==='female'?'bob':'sidepart');
 const face=o.ali?(young?data.young:data.adult):genericFace(skin,seed,young?'young':'adult',o);
 root.userData.appearance={style,gender:o.gender??'male',hair:hairStyle};
 const mats={};
 for(const kind of ['sweater','pants','skin','shoes','hair','head']){
  mats[kind]=new T.MeshStandardMaterial({vertexColors:true,roughness:kind==='shoes'?.84:.95,flatShading:kind==='hair',map:kind==='head'?face:null});
 }
 function setClothes(top,bottom){mats.sweater.color.copy(tint(top,0x48484d));mats.pants.color.copy(tint(bottom,0x3a3b3d));}
 setClothes(clothTop,clothBottom);mats.skin.color.copy(tint(skin,0xb98158,.92));mats.hair.color.copy(tint(hair,0x211b18,.72));mats.shoes.color.copy(tint(shoes,0xdedbd0,.85));
 const bones=[],absolute=[],names={};
 for(const [i,b] of data.bones.entries()){
  const bone=new T.Bone();bone.name=b.name;const p=vec(shapePoint(...b.p,style));
  const q=/^(UpperArm|Forearm|Thigh|Shin)/.test(b.name)?new T.Quaternion().setFromUnitVectors(new T.Vector3(0,-1,0),vec(shapePoint(...b.end,style)).sub(p).normalize()):new T.Quaternion();
  absolute.push(q.clone());
  if(b.parent<0){body.add(bone);bone.position.copy(p);bone.quaternion.copy(q);}
  else{const inv=absolute[b.parent].clone().invert();bones[b.parent].add(bone);bone.position.copy(p.sub(vec(shapePoint(...data.bones[b.parent].p,style))).applyQuaternion(inv));bone.quaternion.copy(inv.multiply(q));}
  names[b.name]=bone;bones.push(bone);
 }
 root.updateMatrixWorld(true);const skeleton=new T.Skeleton(bones);
 for(const p of data.parts){
  if(p.kind==="hair")continue;
  const geometry=stylePart(p,style);
  const mesh=new T.SkinnedMesh(geometry,mats[p.kind]);mesh.name=p.name;mesh.castShadow=true;mesh.frustumCulled=false;body.add(mesh);root.updateMatrixWorld(true);mesh.bind(skeleton,mesh.matrixWorld);
 }
 if(o.backpack)pack(names.Spine,o);
 const head=names.Head;
 makeHair(head,hairStyle,hair,seed%3,shapePoint(...data.bones[1].p,style));
 const arms=['R','L'].map(side=>({arm:names['UpperArm_'+side],elbow:names['Forearm_'+side],hand:names['Hand_'+side]}));
 const legs=['R','L'].map((side,i)=>{const leg=names['Thigh_'+side],knee=names['Shin_'+side],ankle=names['Foot_'+side];return {leg,knee,ankle,lenA:knee.position.length(),lenB:ankle.position.length(),side:i?1:-1};});
 let phase=0,smoothed=0,lastT=null,airBlend=0,turnLean=0;
 function setFoot(i,y,z,spread=0,pitch=0){
  const l=legs[i],a=l.lenA,b=l.lenB,dy=y+.049-l.leg.position.y-body.position.y,dz=z-l.leg.position.z;
  const targetX=.026+spread,vertical=-Math.hypot(dy,targetX);
  const d=clamp(Math.hypot(vertical,dz),.18,a+b-.002),k=-Math.acos(clamp((d*d-a*a-b*b)/(2*a*b),-1,1)),hip=Math.atan2(-dz,-vertical)-Math.atan2(b*Math.sin(k),a+b*Math.cos(k));
  l.leg.rotation.set(hip,0,l.side*Math.atan2(targetX,Math.abs(dy)));l.knee.rotation.set(k,0,0);l.ankle.rotation.set(-hip-k+pitch,0,-l.leg.rotation.z);
 }
 function resetPose(){phase=0;smoothed=0;lastT=null;airBlend=0;turnLean=0;body.position.set(0,0,0);body.rotation.set(0,0,0);head.rotation.set(0,0,0);
  for(let i=0;i<2;i++){setFoot(i,.085,0,0);arms[i].arm.rotation.set(-.035,0,legs[i].side*.075);arms[i].elbow.rotation.set(.10,0,0);}
 }
 function animate(t,speed,motion=null){
  const dt=motion?.dt??(lastT===null?0:clamp(t-lastT,0,.12));lastT=t;
  smoothed=mix(smoothed,Math.min(7.5,Math.max(0,speed)),1-Math.exp(-dt*11));
  if(speed<.025&&smoothed<.045)smoothed=0;
  const stride=clamp(smoothed/1.7,0,1),jog=clamp((smoothed-1.5)/2.05,0,1),run=clamp((smoothed-3.5)/2.6,0,1);
  const cycle=mix(mix(1.05,1.49,jog),2.03,run),travel=motion?.distance??smoothed*dt;
  // Advance by ground distance, not the render clock: stance feet track
  // the surface consistently at different frame rates and speeds.
  if(motion?.grounded!==false)phase=(phase+travel/cycle)%1;
  const breathe=Math.sin(t*1.9+seed%9),wave=Math.sin(phase*2*PI);
  airBlend=mix(airBlend,motion?.grounded===false?1:0,1-Math.exp(-dt*(motion?.grounded===false?19:15)));
  turnLean=mix(turnLean,clamp(-(motion?.turn??0)*.023,-.15,.15)*stride,1-Math.exp(-dt*8));
  const air=airBlend,vy=motion?.verticalSpeed??0,ascending=clamp(vy/5.5,0,1),falling=clamp(-vy/5.5,0,1);
  const tuck=(1-Math.max(ascending,falling))*.16,land=motion?.landTime??1;
  const landing=land<.25?Math.sin(PI*clamp(land/.25,0,1))*.105:0;
  // Small pelvic roll, forward lean and counter-rotation give the upper
  // body momentum without making the character a rigid pivot.
  body.rotation.y=wave*(.035+.026*jog)*stride*(1-air);
  body.rotation.x=mix(-(.029+.07*jog+.11*run)*stride,-.09-.10*ascending,air)-landing*.7;
  body.rotation.z=wave*(.025+.014*run)*stride*(1-air)+turnLean;
  body.position.y=mix(-(.038+.045*jog+.038*run)*stride+(.025+.023*run)*(1-Math.cos(phase*4*PI))*.5*stride+.005*breathe*(1-stride),-.025,air)-landing;
  body.position.x=wave*.025*stride*(1-air);
  head.rotation.x=-body.rotation.x*.45+.008*breathe+landing*.4;head.rotation.y=-body.rotation.y*.55+(motion?.turn??0)*.009;head.rotation.z=-body.rotation.z*.38;
  const stance=mix(mix(.65,.53,jog),.43,run),step=cycle*stance*.5*stride;
  for(let i=0;i<2;i++){
   const p=(phase+i*.5)%1;let f,z,h=0,pitch=0;
   if(p<stance){f=p/stance;z=mix(-step,step,f);pitch=.13*Math.sin(f*PI*2)*stride;}
   else{f=(p-stance)/(1-stance);z=mix(step,-step,f*f*(3-2*f));h=Math.sin(f*PI)*(.105+.075*jog+.14*run)*stride; pitch=-.23*Math.sin(f*PI)*stride;}
   const lead=Math.sin((phase+i*.5)*2*PI)>0?1:-1;
   const jumpH=.13+tuck+.08*ascending+(lead>0?.11:0),jumpZ=lead*.20*(1-.45*falling);
   setFoot(i,.085+mix(h,jumpH,air),mix(z,jumpZ,air),.025*air,mix(pitch,-.22*ascending,air));
   const swing=-Math.cos(p*2*PI)*stride,side=legs[i].side;
   const ax=swing*(.34+.27*jog+.17*run)-.06;
   arms[i].arm.rotation.set(mix(ax,.45+ascending*.72-falling*.33+lead*.15,air),.04*swing*(1-air),side*mix(.07+.04*run,.28+.25*falling,air));
   arms[i].elbow.rotation.set(mix(.15+.45*jog+.46*run+Math.max(0,-swing)*.24,.69+.40*ascending,air),0,0);
  }
 }
 resetPose();return {root,body,head,arms,legs,animate,setFoot,resetPose,setClothes,referenceModel:true};
}
