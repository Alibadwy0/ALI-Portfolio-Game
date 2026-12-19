// Original game materials, atmosphere and low-poly foliage. The repeating
// material textures are cut from the generated material atlas in /art.
import * as T from '../vendor/three.module.js';
const loader=new T.TextureLoader(),textures=new Map();
const length={plaster:2.2,brick:1.35,brick2:1.35,floorboards:1.7,asphalt:1.45,concrete:1.6,grass:1.5,shingles:1.45,tile:1.65,steel:1.1,wood:1.2,fabric:.38,carpet:.65,soil:1.2,stone:1.9,paper:.5};
function tex(name,detail=false){
 const k=name+(detail?'-detail':'');
 if(!textures.has(k)){const t=loader.load(new URL('../assets/textures/'+k+'.jpg',import.meta.url).href);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.anisotropy=4;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;textures.set(k,t);}
 return textures.get(k);
}
export function surface(material,type,opts={}){
 if(!material||!type||!material.isMeshStandardMaterial)return material;
 const natural=opts.natural??false,scale=opts.scale??length[type]??1.4,strength=opts.strength??.90,wall=opts.wall??false,local=opts.local??false;
 const t=tex(type,!natural);
 material.map=t;material.roughness=opts.roughness??material.roughness;
 if(natural)material.color.set(0xffffff);
 material.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 vSurfacePosition; varying vec3 vSurfaceNormal;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n'+(local?'vSurfacePosition=transformed; vSurfaceNormal=normalize(objectNormal);':'vSurfacePosition=(modelMatrix*vec4(transformed,1.0)).xyz; vSurfaceNormal=normalize(mat3(modelMatrix)*objectNormal);'));
  shader.fragmentShader='varying vec3 vSurfacePosition; varying vec3 vSurfaceNormal;\n'+shader.fragmentShader;
  const mapCode=`
  vec3 sn=normalize(vSurfaceNormal);
  vec3 an=abs(sn);
  vec2 uvWorld;
  if(an.y>an.x&&an.y>an.z) uvWorld=vSurfacePosition.xz;
  else if(an.x>an.z) uvWorld=vec2(vSurfacePosition.z,vSurfacePosition.y);
  else uvWorld=vSurfacePosition.xy;
  vec4 sampledDiffuseColor=texture2D(map,uvWorld/${scale.toFixed(3)});
  ${natural?'diffuseColor.rgb *= mix(vec3(1.0),sampledDiffuseColor.rgb,'+strength.toFixed(3)+');':'diffuseColor.rgb *= mix(vec3(1.0),sampledDiffuseColor.rgb*1.95,'+strength.toFixed(3)+');'}
  ${wall?'diffuseColor.rgb *= mix(.69,1.0,smoothstep(0.02,.82,vSurfacePosition.y));':''}
  `;
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',mapCode);
 };
 material.customProgramCacheKey=()=>['surface',type,natural,scale,strength,wall,local].join('-');
 material.needsUpdate=true;
 return material;
}
export function decoratePalette(p,mapping){for(const [keys,type,opts] of mapping)for(const key of keys.split(' '))if(p[key])surface(p[key],type,opts);}
function seeded(seed){return()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}}
function canvasTexture(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;}
let leafMat=null,barkMat=null,shadowMat=null;
function foliageMaterial(){
 if(leafMat)return leafMat;
 const t=canvasTexture(256,256,(ctx,W,H)=>{
  const rand=seeded(92462);
  // irregular layered leaf clump, with gaps along its silhouette
  let centers=[];for(let j=0;j<13;j++){let a=j*2.4,r=.17+.38*rand();centers.push([128+Math.cos(a)*r*W*.83,128+Math.sin(a)*r*H*.83]);}
  for(let i=0;i<1450;i++){
   const c=centers[i%centers.length],a=rand()*Math.PI*2,r=Math.sqrt(rand())*48,x=c[0]+Math.cos(a)*r,y=c[1]+Math.sin(a)*r;
   if(x<5||x>251||y<5||y>251)continue;
   let v=rand(),rr=40+Math.floor(v*60),gg=66+Math.floor(v*78),bb=25+Math.floor(v*36);
   ctx.fillStyle='rgb('+rr+','+gg+','+bb+')';ctx.beginPath();ctx.ellipse(x,y,2.2+rand()*4.8,4+rand()*6.3,rand()*Math.PI,0,Math.PI*2);ctx.fill();
  }
 });
 t.anisotropy=4;leafMat=new T.MeshStandardMaterial({map:t,alphaTest:.45,roughness:1,side:T.DoubleSide,color:0xffffff});return leafMat;
}
function branch(g,a,b,r1,r2,material){const v=new T.Vector3().subVectors(b,a),o=new T.Mesh(new T.CylinderGeometry(r2,r1,v.length(),7),material);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());o.castShadow=true;o.receiveShadow=true;g.add(o);}
export function makeTree(parent,x,z,scale=1,seed=0){
 const g=new T.Group();g.position.set(x,0,z);g.scale.setScalar(scale);parent.add(g);const rand=seeded((Math.floor(x*307+z*419+seed+123456))>>>0);
 if(!barkMat){barkMat=new T.MeshStandardMaterial({color:0x6d5948,roughness:1});surface(barkMat,'wood',{scale:.65,strength:.9});}
 const origin=new T.Vector3(0,0,0),mid=new T.Vector3(.07,2.9,.03),top=new T.Vector3(.17,4.7,-.08);
 branch(g,origin,mid,.23,.13,barkMat);branch(g,mid,top,.13,.035,barkMat);
 const mat=foliageMaterial();
 for(let i=0;i<7;i++){
  const a=i*2.399+rand()*.3,r=.65+rand()*.75;
  const end=new T.Vector3(Math.cos(a)*r,3.9+rand()*1.55,Math.sin(a)*r);
  branch(g,new T.Vector3(.06,2.5+rand()*.65,.02),end,.085,.015,barkMat);
  // Axis-crossed leaf cards, not camera-facing billboards.
  for(let j=0;j<3;j++){
   const mesh=new T.Mesh(new T.PlaneGeometry(2.85+rand()*.6,2.55+rand()*.7),mat);
   mesh.position.copy(end);mesh.rotation.set((rand()-.5)*.45,a+j*Math.PI/3,(rand()-.5)*.25);mesh.castShadow=true;mesh.receiveShadow=true;g.add(mesh);
  }
 }
 for(let i=0;i<3;i++){const mesh=new T.Mesh(new T.PlaneGeometry(3.3,2.75),mat);mesh.position.set(.14,5.0,-.08);mesh.rotation.set(.05+rand()*.3,i*Math.PI/3,0);mesh.castShadow=true;mesh.receiveShadow=true;g.add(mesh);}
 return g;
}
export function contactShadow(parent,x,z,w,d,y=.095,opacity=.65){
 if(!shadowMat){const t=canvasTexture(128,128,(ctx,W,H)=>{let g=ctx.createRadialGradient(64,64,5,64,64,64);g.addColorStop(0,'rgba(25,19,14,.7)');g.addColorStop(.35,'rgba(25,19,14,.55)');g.addColorStop(.75,'rgba(25,19,14,.16)');g.addColorStop(1,'rgba(25,19,14,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);});shadowMat=new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,opacity:.66,polygonOffset:true,polygonOffsetFactor:-1});}
 const mesh=new T.Mesh(new T.PlaneGeometry(w,d),shadowMat.clone());mesh.material.opacity=opacity;mesh.rotation.x=-Math.PI/2;mesh.position.set(x,y,z);mesh.renderOrder=1;parent.add(mesh);return mesh;
}
// Custom sky dome. Low-frequency noise produces cloud banks and distant haze,
// keeping the original console atmosphere without expensive real-time effects.
export function makeSky(scene){
 const mat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{time:{value:0},warm:{value:1},topColor:{value:new T.Color(0x5d8fad)},horizonColor:{value:new T.Color(0xd6c3a2)}},
 vertexShader:'varying vec3 vDir; void main(){vDir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 vDir;uniform float warm;uniform vec3 topColor;uniform vec3 horizonColor;
 float hash(vec2 x){return fract(sin(dot(x,vec2(127.1,311.7)))*43758.5453123);}
 float n(vec2 x){vec2 i=floor(x),f=fract(x);vec2 u=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);}
 float fbm(vec2 v){float f=0.;float a=.52;for(int i=0;i<5;i++){f+=a*n(v);v=v*2.06+vec2(5.2,1.3);a*=.5;}return f;}
 void main(){vec3 d=normalize(vDir);float h=max(0.,d.y);vec3 col=mix(horizonColor,topColor,pow(h,.6));vec2 uv=d.xz/(max(.12,d.y)+.18);float c=fbm(uv*2.5+vec2(19.1,5.1));float cloud=smoothstep(.51,.77,c)*smoothstep(.02,.20,d.y);vec3 cloudColor=mix(vec3(.61,.68,.72),vec3(.94,.87,.71),warm);col=mix(col,cloudColor,cloud*.88);float glow=pow(max(0.,dot(d,normalize(vec3(-.55,.28,.43)))),11.);col=mix(col,vec3(1.,.64,.29),glow*.21*warm);gl_FragColor=vec4(col,1.);#include <colorspace_fragment>}`.replace('#include <colorspace_fragment>','\n#include <colorspace_fragment>\n')
 });
 const sky=new T.Mesh(new T.SphereGeometry(115,32,16),mat);sky.frustumCulled=false;sky.renderOrder=-1000;scene.add(sky);return sky;
}
