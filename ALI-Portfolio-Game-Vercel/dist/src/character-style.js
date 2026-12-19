// Original low-poly hair and body shapes for the shared skinned character rig.
import * as T from '../vendor/three.module.js';
import {mergeGeometries} from '../vendor/BufferGeometryUtils.js';
export const HAIR_STYLES=['ali-curls','curly','buzz','sidepart','afro','bob','ponytail','long','bun','locs'];
const cache=new Map(),hairCache=new Map(),clamp=T.MathUtils.clamp,PI=Math.PI;
const rng=s=>()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
export function shapePoint(x,y,z,style){
 if(style==='ali-v2')return [x,y,z];
 if(style==='ali'){const head=clamp((y-1.57)/.075,0,1);return [x*(1+head*.085),y+(y-1.575)*head*.035,z*(1+head*.025)];}
 let fx=1,fz=1;
 if(style==='feminine'){
  fx=y<.92?T.MathUtils.lerp(.90,1.055,y/.92):y<1.13?T.MathUtils.lerp(1.055,.84,(y-.92)/.21):y<1.53?T.MathUtils.lerp(.84,.89,(y-1.13)/.4):.94;
  fz=y<1.05?1.01:y<1.5?.94:.96;
 }else if(style==='slim'){fx=.91;fz=.92;}else if(style==='broad'){fx=y<1?.99:1.12;fz=1.10;}
 return [x*fx,y,z*fz];
}
export function stylePart(part,style){
 const key=part.name+'|'+style;if(cache.has(key))return cache.get(key);
 const g=part.geometry.clone(),p=g.attributes.position,c=g.attributes.color;
 for(let i=0;i<p.count;i++){
  p.setXYZ(i,...shapePoint(p.getX(i),p.getY(i),p.getZ(i),style));
  if(part.kind==='sweater'||part.kind==='pants'){
   const l=.2126*c.getX(i)+.7152*c.getY(i)+.0722*c.getZ(i),v=clamp(.012+l*.77,.025,.115);
   c.setXYZ(i,v*.98,v,v*1.035);
  }
 }
 g.computeVertexNormals();g.computeBoundingSphere();cache.set(key,g);return g;
}
export function hairGeometry(style='curly',variant=0){
 if(!HAIR_STYLES.includes(style))style='curly';
 const key=style+'-'+variant;if(hairCache.has(key))return hairCache.get(key);
 const rand=rng(715+variant*119+HAIR_STYLES.indexOf(style)*53),parts=[];
 const paint=(g,tone)=>{const c=[];for(let i=0;i<g.attributes.position.count;i++){const s=tone*(.91+.14*rand());c.push(s,s,s)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));return g};
 function lock(x,y,z,rx,ry,rz,tilt=0,tone=1,detail=1){const g=new T.IcosahedronGeometry(1,detail);g.scale(rx,ry,rz);g.rotateZ(tilt);g.translate(x,y,z);parts.push(paint(g,tone));}
 const ali=style==='ali-curls',full=ali||style==='curly'||style==='afro',short=style==='buzz',flow=['bob','long','ponytail','bun','locs'].includes(style);
 const rx=ali?.123:style==='afro'?.126:style==='curly'?.116:short?.102:.108;
 const rz=ali?.136:style==='afro'?.135:style==='curly'?.130:short?.123:.128;
 const top=ali?1.855:style==='afro'?1.886:style==='curly'?1.853:short?1.833:1.844;
 const verts=[],uv=[],ix=[],N=36,R=10;
 const line=c=>(ali?1.652:1.666)+.092*Math.max(0,c)**1.4-.035*Math.max(0,-c)-(flow?.008:0);
 for(let j=0;j<=R;j++){const q=j/R;for(let k=0;k<=N;k++){const a=k/N*2*PI,c=Math.cos(a),y0=line(c),s=Math.pow(Math.cos(q*PI/2),.72);verts.push(rx*s*Math.sin(a),y0+(top-y0)*Math.sin(q*PI/2),.018-rz*s*c);uv.push(k/N,q);}}
 for(let j=0;j<R;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+N+1;ix.push(a,b,a+1,b,b+1,a+1)}
 const cap=new T.BufferGeometry();cap.setAttribute('position',new T.Float32BufferAttribute(verts,3));cap.setAttribute('uv',new T.Float32BufferAttribute(uv,2));cap.setIndex(ix);cap.computeVertexNormals();const nc=cap.toNonIndexed();cap.dispose();parts.push(paint(nc,.88));
 if(full){
  const count=ali?112:style==='afro'?100:82;for(let j=0;j<count;j++){
   const a=j*2.39996323,q=(j+.6)/count,c=Math.cos(a),theta=Math.acos(1-q),s=Math.sin(theta),y=line(c)+(top-line(c))*Math.cos(theta),r=(ali?.017:style==='afro'?.022:.019)+rand()*.014;
   lock(rx*s*Math.sin(a),y,.018-rz*s*c,r*(.85+rand()*.27),r*(.8+rand()*.4),r*(.9+rand()*.2),rand()*2,.83+rand()*.27);
  }
  if(ali||style==='curly')for(let i=0;i<11;i++){const a=-1.1+i*.22;lock(.11*Math.sin(a),1.755+(rand()-.5)*.018,.018-.115*Math.cos(a),.016,.024,.018,a*.5,.90+rand()*.15);}
 }else if(style==='sidepart'){for(let i=0;i<8;i++)lock(-.068+i*.019,1.799+i*.001,-.036-i*.004,.038,.021,.06,-.36,.94+i*.012);}
 else if(style==='bob'||style==='long'||style==='locs'){
  const n=style==='locs'?15:11,low=style==='long'?1.42:style==='locs'?1.51:1.58;
  for(let i=0;i<n;i++){const a=.83+(2*PI-1.66)*i/(n-1),x=.084*Math.sin(a),z=.027-.097*Math.cos(a),y=low+(i%3)*.022;lock(x*1.16,(1.75+y)/2,z+.009,style==='locs'?.017:.029,(1.75-y)/2,.032,Math.sin(a)*.14,.85+rand()*.2);if(style==='locs')lock(x*1.23,y,z+.02,.016,.039,.017,-Math.sin(a)*.2,.88+rand()*.17);}
 }else if(style==='ponytail'){lock(0,1.72,.145,.050,.062,.055,0,.98);lock(.012,1.60,.178,.036,.124,.044,-.12,1);lock(.028,1.495,.16,.025,.060,.030,-.13,.85);}
 else if(style==='bun'){lock(0,1.822,.125,.064,.063,.063,0,.92);for(let i=0;i<5;i++)lock(Math.sin(i*1.26)*.036,1.83+Math.cos(i*1.26)*.035,.15,.032,.024,.028,i*.45,.96);}
 const g=mergeGeometries(parts);parts.forEach(p=>p.dispose());g.computeVertexNormals();g.computeBoundingSphere();hairCache.set(key,g);return g;
}
export function makeHair(head,style,color,variant=0,origin=[0,1.575905882,.004329412]){
 const m=new T.MeshStandardMaterial({color,vertexColors:true,roughness:.96,flatShading:style!=='buzz',side:T.DoubleSide});
 const hair=new T.Mesh(hairGeometry(style,variant),m);hair.position.set(-origin[0],-origin[1],-origin[2]);head.add(hair);hair.castShadow=true;hair.name='Hair / '+style;return hair;
}
