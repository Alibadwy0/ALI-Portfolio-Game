import {createReferenceActor} from './reference-actor.js';
import {surface,decoratePalette,makeTree,contactShadow} from './graphics.js';
import * as THREE from '../vendor/three.module.js';
import {missionItems} from './chapters.js';

const materialCache=new Map(); const mat=(c,roughness=.86)=>{const key=c+':'+roughness;if(!materialCache.has(key))materialCache.set(key,new THREE.MeshStandardMaterial({color:c,roughness}));return materialCache.get(key);};
const palette={cream:mat(0xddd2af),teal:mat(0x8caa9e),trim:mat(0x4e7771),steel:mat(0x859799,.55),dark:mat(0x3b4e43),wood:mat(0x9c7751),woodDark:mat(0x674d38),white:mat(0xeceaD9),linen:mat(0xb5d4cd),green:mat(0x739c7c),floor:mat(0xc8c1a8),paper:mat(0xf2e9cb),ink:mat(0x55635a),glass:new THREE.MeshStandardMaterial({color:0xb3d0cc,transparent:true,opacity:.31,roughness:.2}),gold:new THREE.MeshStandardMaterial({color:0xffcd76,emissive:0x6c4310,emissiveIntensity:1})};
const egypt=(type,scale=1.2,roughness=.94)=>surface(new THREE.MeshStandardMaterial({roughness}),'egypt-'+type,{natural:true,scale});
Object.assign(palette,{cream:egypt('plaster',2.2),teal:egypt('green',1.65),trim:egypt('door',.95),steel:egypt('enamel',.8,.58),wood:egypt('wood',1.0),woodDark:egypt('wood',.7),white:egypt('sheet',.7),linen:egypt('blanket',.9),paper:egypt('paper',.6)});
const sand=egypt('sand',3.1),adobe=egypt('adobe',2.1),mud=egypt('mud',2.3),brick=egypt('brick',1.8),concrete=egypt('concrete',1.6),awning=egypt('awning',1.1);
const rnd=(()=>{let s=84526;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}})();
function texture(draw){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');draw(x,256);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;return t;}
const tiles=texture((x,s)=>{x.fillStyle='#9e9d86';x.fillRect(0,0,s,s);for(let y=0;y<4;y++)for(let i=0;i<4;i++){const light=173+Math.floor(rnd()*20);x.fillStyle='rgb('+light+','+(light-5)+','+(light-20)+')';x.fillRect(i*64+1,y*64+1,62,62);for(let n=0;n<100;n++){x.fillStyle=rnd()>.5?'#fff1':'#242b2312';x.fillRect(i*64+3+rnd()*57,y*64+3+rnd()*57,1+rnd()*3,1+rnd()*2)}}});tiles.repeat.set(4,3);
const plaster=texture((x,s)=>{x.fillStyle='#e0d5bb';x.fillRect(0,0,s,s);for(let n=0;n<3000;n++){x.fillStyle=rnd()>.45?'#483c2509':'#fff1';x.fillRect(rnd()*s,rnd()*s,1+rnd()*4,1+rnd()*4)}});
const plasterMat=palette.cream;
export function box(parent,w,h,d,x,y,z,material,cast=true){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);mesh.position.set(x,y,z);mesh.castShadow=cast;mesh.receiveShadow=true;parent.add(mesh);return mesh}
function cylinder(parent,rt,rb,h,x,y,z,material,segments=10){let m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,segments),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function sphere(parent,r,x,y,z,material,sx=1,sy=1,sz=1,detail=2){let m=new THREE.Mesh(new THREE.IcosahedronGeometry(r,detail),material);m.scale.set(sx,sy,sz);m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m}
function label(parent,words,w,h,x,y,z,color='#31493e',background='#eee6ce',angle=0){let t=texture((c,s)=>{c.fillStyle=background;c.fillRect(0,0,s,s);c.strokeStyle=color;c.lineWidth=7;c.strokeRect(7,7,s-14,s-14);c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.font='bold 29px Arial';let lines=words.split('|');lines.forEach((v,i)=>c.fillText(v,s/2,s/2+(i-(lines.length-1)/2)*35,s-24))});let m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}));m.position.set(x,y,z);m.rotation.y=angle;parent.add(m);return m;}
function table(parent,x,z,w,d,height=1.0,metal=false){const g=new THREE.Group();parent.add(g);let m=metal?palette.steel:palette.wood;box(g,w,.09,d,x,height,z,m);for(const dx of [-1,1])for(const dz of [-1,1])box(g,.09,height-.05,.09,x+dx*(w/2-.13),(height-.05)/2,z+dz*(d/2-.13),metal?palette.steel:palette.woodDark);return g;}
function paper(parent,x,y,z,rotation=0){let g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=rotation;parent.add(g);box(g,.36,.025,.47,0,0,0,palette.paper);for(let i=0;i<5;i++)box(g,.24-(i%3)*.035,.006,.014,-.02,.016,-.15+i*.064,palette.ink,false);return g;}
function rounded(parent,w,h,d,x,y,z,m,r=.055){
 const geo=new THREE.BoxGeometry(w,h,d,6,4,8),p=geo.attributes.position;
 r=Math.min(r,w/2,h/2,d/2);for(let i=0;i<p.count;i++){let q=new THREE.Vector3(p.getX(i),p.getY(i),p.getZ(i)),v=q.clone().clamp(new THREE.Vector3(-w/2+r,-h/2+r,-d/2+r),new THREE.Vector3(w/2-r,h/2-r,d/2-r));q.sub(v).normalize().multiplyScalar(r).add(v);p.setXYZ(i,q.x,q.y,q.z);}geo.computeVertexNormals();let mesh=new THREE.Mesh(geo,m);mesh.position.set(x,y,z);mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);return mesh;
}
function tube(parent,a,b,r,m){let v=new THREE.Vector3(...b).sub(new THREE.Vector3(...a)),mid=new THREE.Vector3(...a).addScaledVector(v,.5);let t=cylinder(parent,r,r,v.length(),mid.x,mid.y,mid.z,m,9);t.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());return t;}
function bed(scene,x,z){
 const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);
 rounded(g,1.75,.16,3.02,0,.55,0,palette.steel,.035);
 rounded(g,1.72,.25,2.84,0,.76,0,palette.white,.10);
 const pillow=rounded(g,1.12,.19,.54,-.06,.97,-1.01,palette.white,.09);pillow.rotation.y=.035;
 const blanket=new THREE.PlaneGeometry(1.88,2.63,18,30),p=blanket.attributes.position;
 for(let i=0;i<p.count;i++){let x=p.getX(i),v=(p.getY(i)+1.315)/2.63,z=-.89+v*2.63,edge=Math.max(0,Math.abs(x)-.79),end=Math.max(0,z-1.35);let y=.925-.62*edge-1.25*end+.014*Math.sin(x*20+v*5)+.018*Math.sin(v*25+x*6);if(end>0)z=1.35+end*.28;p.setXYZ(i,x,y,z);}blanket.computeVertexNormals();const cloth=palette.linen.clone();cloth.side=THREE.DoubleSide;const cover=new THREE.Mesh(blanket,cloth);cover.castShadow=cover.receiveShadow=true;g.add(cover);
 for(let side of [-1,1])for(let end of [-1,1]){tube(g,[side*.78,.12,end*1.31],[side*.78,.59,end*1.31],.043,palette.steel);let wheel=cylinder(g,.102,.102,.08,side*.78,.105,end*1.31,palette.dark,14);wheel.rotation.z=Math.PI/2;cylinder(g,.047,.047,.10,side*.78,.105,end*1.31,palette.steel,12).rotation.z=Math.PI/2;}
 for(let e of [-1,1]){for(let side of [-1,1])tube(g,[side*.82,.52,e*1.48],[side*.82,1.35,e*1.48],.043,palette.steel);tube(g,[-.82,1.35,e*1.48],[.82,1.35,e*1.48],.045,palette.steel);tube(g,[-.82,.76,e*1.48],[.82,.76,e*1.48],.032,palette.steel);for(let i=-2;i<=2;i++)tube(g,[i*.25,.79,e*1.48],[i*.25,1.32,e*1.48],.024,palette.steel);}
 for(let side of [-1,1]){tube(g,[side*.86,.77,-.98],[side*.86,.77,.35],.027,palette.steel);for(let z of [-.98,.35])tube(g,[side*.86,.56,z],[side*.86,.77,z],.027,palette.steel);}
 return g;
}
// Original low-poly newborn incubator: a lightweight acrylic hood, wheeled
// stand and sleeping swaddled infant. It is a scene prop, not a health meter.
function incubator(parent,x,z){
 const g=new THREE.Group();g.name='Newborn incubator';g.position.set(x,0,z);parent.add(g);
 const enamel=mat(0xe4ded0,.57),base=mat(0xb4b8ae,.55),edge=mat(0x7f9997,.42),rubber=mat(0x454847),trim=mat(0xcac7bb,.5);
 const glass=new THREE.MeshStandardMaterial({color:0xd4eff1,roughness:.16,metalness:.03,transparent:true,opacity:.12,side:THREE.DoubleSide,depthWrite:false});
 const mattress=mat(0xf2ece0),swaddle=mat(0xaabfc9,.98),fold=mat(0x90a5b1,.94),skin=mat(0xc58a65,.82),cheek=mat(0xd69775,.9),hair=mat(0x504033,.93),features=mat(0x765044,.95);
 // Stable wheeled undercarriage and control pod.
 for(const z0 of [-.51,.51]){
  rounded(g,.94,.08,.11,0,.14,z0,base,.025);
  for(const s of [-1,1]){
   box(g,.07,.11,.07,s*.39,.13,z0,edge);
   let wheel=cylinder(g,.073,.073,.065,s*.39,.073,z0,rubber,16);wheel.rotation.z=Math.PI/2;
   let hub=cylinder(g,.036,.036,.071,s*.39,.073,z0,trim,14);hub.rotation.z=Math.PI/2;
  }
 }
 rounded(g,.38,.61,.47,0,.48,0,enamel,.048);
 rounded(g,.86,.10,1.14,0,.36,0,base,.032);
 for(const s of [-1,1])tube(g,[s*.32,.36,-.46],[s*.32,.89,.48],.029,edge);
 rounded(g,1.02,.20,1.53,0,.96,0,enamel,.065);
 rounded(g,.97,.055,1.48,0,1.085,0,edge,.024);
 rounded(g,.86,.085,1.34,0,1.118,0,mattress,.04);
 // The slightly inclined front panel is readable as an older nursery unit.
 const panel=rounded(g,.68,.14,.06,0,.965,.782,trim,.02);
 const screen=rounded(g,.24,.072,.01,-.13,.977,.818,mat(0x293a37,.46),.008);
 const indicator=new THREE.MeshBasicMaterial({color:0xb1dfb4});
 box(g,.13,.018,.006,-.132,.982,.826,indicator,false);
 for(let i=0;i<3;i++)cylinder(g,.025,.025,.013,.08+i*.079,.976,.828,i===0?mat(0x70977e):rubber,12).rotation.x=Math.PI/2;
 // Curved acrylic hood. Each end and the curved shell render after opaque
 // meshes, and never write depth, leaving the newborn clearly visible.
 const w=.475,h=.40,L=.685,lip=1.15,segments=22,verts=[],ix=[];
 for(let e=0;e<=1;e++)for(let i=0;i<=segments;i++){let a=i*Math.PI/segments;verts.push(w*Math.cos(a),lip+h*Math.sin(a),e?L:-L)}
 for(let i=0;i<segments;i++){let a=i,b=i+segments+1;ix.push(a,a+1,b,a+1,b+1,b)}
 const hoodGeo=new THREE.BufferGeometry();hoodGeo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));hoodGeo.setIndex(ix);hoodGeo.computeVertexNormals();
 const hood=new THREE.Mesh(hoodGeo,glass);hood.name='Clear acrylic hood';hood.renderOrder=4;g.add(hood);
 const shape=new THREE.Shape();shape.moveTo(-w,1.11);shape.lineTo(w,1.11);shape.lineTo(w,lip);for(let i=0;i<=segments;i++){let a=i*Math.PI/segments;shape.lineTo(w*Math.cos(a),lip+h*Math.sin(a));}shape.lineTo(-w,1.11);shape.closePath();
 for(const zz of [-L,L]){
  const cap=new THREE.Mesh(new THREE.ShapeGeometry(shape,segments),glass);cap.position.z=zz;cap.renderOrder=3;cap.name='Acrylic end panel';g.add(cap);
  let points=[];for(let i=0;i<=24;i++){let a=i*Math.PI/24;points.push(new THREE.Vector3(w*Math.cos(a),lip+h*Math.sin(a),zz));}
  const rim=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),24,.012,8,false),edge);g.add(rim);
 }
 for(let side of [-1,1]){
  const pane=box(g,.011,.065,L*2,side*w,1.122,0,glass,false);pane.renderOrder=3;
  for(const zz of [-.26,.25]){
   let ring=new THREE.Mesh(new THREE.TorusGeometry(.107,.014,8,20),edge);ring.position.set(side*.412,1.34,zz);ring.rotation.y=Math.PI/2;g.add(ring);
   const port=new THREE.Mesh(new THREE.CircleGeometry(.095,20),glass);port.position.set(side*.412,1.34,zz);port.rotation.y=Math.PI/2;port.renderOrder=5;g.add(port);
  }
 }
 // Swaddled infant, proportioned as one small body with a visible sleeping
 // face, little ears and hand. Keep the baby separate from static batching.
 const baby=new THREE.Group();baby.name='Sleeping baby';baby.position.set(0,1.16,.012);g.add(baby);
 const body=new THREE.Group();body.position.set(0,0,-.08);body.name='Swaddled body';baby.add(body);
 sphere(body,1,0,.073,-.025,swaddle,.12,.077,.235,2);
 sphere(body,1,0,.073,-.172,swaddle,.086,.066,.092,2);
 // Sculpted overlapping folds following the blanket's curved surface.
 for(let i=0;i<3;i++){let mesh=sphere(body,1,-.007,.098,.085-i*.075,i%2?swaddle:fold,.112,.017,.041,2);mesh.rotation.y=.38-i*.31;}
 sphere(baby,1,0,.061,.258,mattress,.153,.028,.122,2);
 const head=sphere(baby,1,0,.104,.171,skin,.088,.083,.096,3);head.name='Infant head';
 for(const s of [-1,1]){
  sphere(baby,1,s*.082,.105,.173,skin,.018,.026,.022,2);
  sphere(baby,1,s*.052,.163,.149,cheek,.024,.011,.026,2);
  const eyepoints=[new THREE.Vector3(s*.019,.178,.165),new THREE.Vector3(s*.034,.181,.166),new THREE.Vector3(s*.052,.174,.164)];
  const lid=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(eyepoints),8,.0029,5,false),features);baby.add(lid);
 }
 sphere(baby,1,0,.185,.143,skin,.014,.013,.019,2);
 const lips=sphere(baby,1,0,.164,.123,features,.018,.004,.006,2);lips.rotation.x=.22;
 // Fine dark hair at the rear crown instead of copying an adult model.
 sphere(baby,1,0,.155,.226,hair,.066,.036,.04,2);
 for(let i=0;i<5;i++)sphere(baby,1,(i-2)*.018,.171-.003*Math.abs(i-2),.211,hair,.019,.018,.022,1);
 const hand=sphere(body,1,-.083,.128,.105,skin,.027,.017,.04,2);hand.rotation.y=-.32;
 for(let i=0;i<3;i++)sphere(body,1,-.099+i*.012,.139,.131,skin,.0065,.008,.013,1);
 function animate(t){body.scale.y=1+Math.sin(t*2.7)*.025;}
 return {root:g,baby,body,animate};
}

function door(scene,x,y,z){box(scene,1.75,2.98,.17,x,y,z,palette.woodDark);box(scene,1.51,2.76,.12,x,y-.03,z+.12,palette.wood);box(scene,.56,.75,.04,x,y+.62,z+.2,palette.glass);box(scene,.05,.05,.04,x+.52,y-.12,z+.22,palette.steel);box(scene,.25,.045,.045,x+.49,y-.12,z+.24,palette.steel);}
function plant(scene,x,z){cylinder(scene,.34,.24,.48,x,.24,z,mat(0xa06746));cylinder(scene,.29,.29,.05,x,.5,z,mat(0x4a4930));for(let i=0;i<8;i++){const a=i*2.4;let l=sphere(scene,.32,x+Math.cos(a)*.25,.86+(i%3)*.19,z+Math.sin(a)*.25,palette.green,.44,1.2,.38,1);l.rotation.z=Math.sin(a)*.8;l.rotation.x=Math.cos(a)*.6}}
function villageHouse(scene,x,z,w,d,h,m,angle=0){
 const g=new THREE.Group();scene.add(g);g.position.set(x,0,z);g.rotation.y=angle;
 box(g,w,h,d,0,h/2,0,m);box(g,w+.18,.17,d+.15,0,h+.07,0,concrete);
 for(let k of [-1,1]){box(g,w+.12,.35,.13,0,h+.29,k*d/2,m);box(g,.14,.35,d,k*w/2,h+.29,0,m);}
 let front=-d/2-.025;box(g,.84,1.9,.09,-w*.23,.95,front,palette.trim);
 for(let xx of [w*.14,w*.36]){box(g,.66,.79,.10,xx,h*.58,front,palette.dark);for(let k of [-1,1])box(g,.13,.82,.13,xx+k*.33,h*.58,front-.035,palette.wood);box(g,.78,.12,.18,xx,h*.58-.42,front-.03,concrete);for(let j=0;j<3;j++)box(g,.51,.04,.07,xx,h*.58-.22+j*.22,front-.09,palette.woodDark);}
 box(g,w,.17,.22,0,.12,front,concrete);return g;
}
function outdoor(scene){
 box(scene,100,.21,100,0,-.13,2,sand,false);
 box(scene,3.05,.035,16,1.6,.005,12,concrete,false);
 for(let i=0;i<15;i++){let x=-35+i*5,z=-13-rnd()*9;villageHouse(scene,x,z,4.2,3.5,2.7+rnd()*2.8,[mud,adobe,brick][i%3],Math.PI)}
 for(let side of [-1,1])for(let i=0;i<5;i++){let x=side*(12+rnd()*4),z=4+i*5;villageHouse(scene,x,z,4.4+rnd(),4.0,2.7+rnd()*2.4,[adobe,mud,brick][(i+(side+1))%3],side*Math.PI/2);}
 for(let i=0;i<5;i++)villageHouse(scene,-11+i*5.8,23,4.8,4.2,3.0+rnd()*2,mud);
 for(let side of [-1,1]){for(let z of [8,16]){const x=side*7.8;cylinder(scene,.12,.19,4.6,x,2.3,z,palette.woodDark,9);for(let a=0;a<9;a++){let theta=a*Math.PI*2/9,pts=[];for(let j=0;j<=10;j++){let t=j/10;pts.push(new THREE.Vector3(x+Math.sin(theta)*2.1*t,4.65+Math.sin(t*Math.PI)*.6-.65*t,z+Math.cos(theta)*2.1*t));}let geom=new THREE.BufferGeometry(),verts=[],idx=[];for(let i=0;i<pts.length;i++){let v=pts[i],q=Math.sin(Math.PI*i/10)*.28;verts.push(v.x+Math.cos(theta)*q,v.y,v.z-Math.sin(theta)*q,v.x-Math.cos(theta)*q,v.y,v.z+Math.sin(theta)*q);if(i<10){let n=2*i;idx.push(n,n+1,n+2,n+1,n+3,n+2)}}geom.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geom.setIndex(idx);geom.computeVertexNormals();let mesh=new THREE.Mesh(geom,new THREE.MeshStandardMaterial({color:a%2?0x526e3a:0x657e43,side:THREE.DoubleSide,roughness:1}));mesh.castShadow=true;scene.add(mesh);}}
 for(let z of [10.1,13.8])plant(scene,side*6.5,z);for(let z of [8.2,15.8]){cylinder(scene,.23,.32,.46,side*6.9,.23,z,mat(0xa66d46),14);cylinder(scene,.24,.24,.045,side*6.9,.47,z,palette.dark,14);}for(let k=0;k<3;k++){box(scene,.54,.45,.55,side*(6.0+k*.55),.225,16.0,palette.wood);box(scene,.57,.05,.57,side*(6.0+k*.55),.45,16.0,palette.woodDark);}}
}
export function buildHospital(scene){const obstacles=[],walls=[];outdoor(scene);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(15,12),egypt('tile',1.55));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
for(const x of [-3.3,3.3]){const lamp=new THREE.Group();scene.add(lamp);lamp.position.set(x,3.57,-.6);box(lamp,1.65,.09,.38,0,0,0,palette.steel,false);box(lamp,1.50,.045,.29,0,-.05,0,new THREE.MeshBasicMaterial({color:0xfff1d7}),false);box(lamp,.10,.23,.10,0,.12,0,palette.steel,false);}
const coll=(x,z,w,d)=>obstacles.push({x,z,w,d});
function wall(w,h,d,x,y,z,m=plasterMat){return box(scene,w,h,d,x,y,z,m)}
// Back wall, with a real opening for the sunlit window.
wall(5.7,3.8,.23,-4.65,1.9,-6);wall(4.4,3.8,.23,5.3,1.9,-6);wall(4.9,1.25,.23,.65,.625,-6);wall(4.9,.6,.23,.65,3.5,-6);wall(4.9,.13,.3,.65,1.3,-5.9,palette.wood);
for(let i=0;i<4;i++)wall(.09,1.9,.15,-1.8+i*1.63,2.26,-5.96,palette.woodDark);
wall(4.9,.07,.15,.65,2.2,-5.96,palette.woodDark);wall(4.86,1.9,.018,.65,2.26,-6,palette.glass);
for(let side of [-1,1]){let g=new THREE.Group();scene.add(g);// side walls can be hidden when the orbit camera crosses them
  box(g,.2,1.25,12,side*7.5,.625,0,palette.teal);box(g,.2,2.55,12,side*7.5,2.525,0,plasterMat);box(g,.24,.12,12,side*7.5,1.28,0,palette.trim);box(g,.24,.13,12,side*7.5,.07,0,palette.woodDark);walls.push({group:g,side});
}
wall(15,1.25,.1,0,.625,-5.87,palette.teal);wall(15,.11,.16,0,1.27,-5.84,palette.trim);wall(15,.12,.16,0,.06,-5.84,palette.woodDark);
door(scene,-4.9,1.48,-5.74);label(scene,'ROOM 04',.8,.32,-4.9,3.23,-5.56);
// Curtain rail with gently folded fabric.
cylinder(scene,.045,.045,5.6,.65,3.38,-5.57,palette.steel).rotation.z=Math.PI/2;
for(let side of [-1,1])for(let i=0;i<7;i++){let x=side===-1?-1.82+i*.11:3.05-i*.11;box(scene,.12,2.05,.09,x,2.29,-5.50+Math.sin(i*2)*.075,palette.linen)}
// Two beds. One tucked against the window, with a bedside cabinet.
bed(scene,-2.2,-2.55);coll(-2.2,-2.55,2.1,3.3);bed(scene,1.8,-2.55);coll(1.8,-2.55,2.1,3.3);
const newborn=incubator(scene,-3.2,.55);coll(-3.2,.55,1.05,1.63);
let desk=table(scene,-5,-3.4,1.58,1.22,1.06);coll(-5,-3.4,1.58,1.22);
box(desk,1.28,.3,1.13,-5,.82,-3.4,palette.wood);box(desk,.3,.055,.04,-5,.82,-2.81,palette.steel);
paper(desk,-5,1.135,-3.4,-.16);paper(desk,-5.22,1.16,-3.38,.26);box(desk,.04,.025,.25,-4.7,1.135,-3.4,palette.trim);
let cart=table(scene,4.75,-3.35,1.62,1.08,.99,true);coll(4.75,-3.35,1.62,1.08);
box(cart,1.5,.07,1.02,4.75,.36,-3.35,palette.steel);box(cart,.53,.24,.34,4.95,.55,-3.3,palette.white);box(cart,.54,.085,.34,4.95,.71,-3.3,palette.linen);
box(cart,.38,.22,.45,4.96,1.14,-3.42,palette.white);box(cart,.38,.052,.45,4.96,1.27,-3.42,palette.teal);for(let i=0;i<3;i++){cylinder(cart,.09,.1,.22,4.28+i*.21,1.15,-3.42,mat(i===1?0xad7545:0xe3dabc),8);cylinder(cart,.1,.1,.055,4.28+i*.21,1.28,-3.42,palette.white,8);}
// Readable paperwork and labelled medicine instead of anonymous boxes.
let folder=rounded(desk,.57,.035,.45,-5.18,1.143,-3.33,mat(0xa99166),.006);folder.rotation.y=-.17;
let sheet=paper(desk,-5.15,1.168,-3.34,-.17);paper(desk,-4.89,1.157,-3.47,.18);
for(let i=0;i<2;i++){const bottle=cylinder(cart,.088,.091,.235,4.36+i*.25,1.18,-3.13,mat(0x965b31,.61),16);cylinder(cart,.095,.095,.045,4.36+i*.25,1.32,-3.13,palette.white,16);cylinder(cart,.092,.092,.10,4.36+i*.25,1.168,-3.13,palette.paper,16);}
let band=cylinder(cart,.10,.10,.28,5.17,1.15,-3.17,palette.white,16);band.rotation.z=Math.PI/2;
let blister=rounded(cart,.35,.022,.18,4.82,1.055,-3.00,palette.steel,.009);for(let i=0;i<4;i++)for(let j=0;j<2;j++)sphere(cart,.032,4.69+i*.087,1.077,-3.04+j*.077,palette.white,1,.38,1,1);
let doctor=table(scene,4.9,3.4,2.0,1.2,1.06);coll(4.9,3.4,2,1.2);box(doctor,.63,.46,.09,5.4,1.47,3.78,palette.dark);box(doctor,.53,.35,.02,5.4,1.47,3.72,palette.teal,false);box(doctor,.35,.04,.23,5.4,1.13,3.78,palette.dark);box(doctor,.49,.055,.57,4.65,1.13,3.4,palette.woodDark);paper(doctor,4.65,1.17,3.4,.03);
box(doctor,.20,.033,.055,4.66,1.195,3.16,palette.steel);
let stetho=new THREE.Mesh(new THREE.TorusGeometry(.13,.013,8,28,Math.PI*1.72),palette.dark);stetho.rotation.x=-Math.PI/2;stetho.position.set(5.06,1.13,3.36);doctor.add(stetho);cylinder(doctor,.043,.043,.025,5.17,1.13,3.22,palette.steel,14);
const chair=new THREE.Group();scene.add(chair);box(chair,.63,.11,.66,4.9,.57,4.55,palette.green);box(chair,.63,.69,.09,4.9,.93,4.86,palette.green);for(let s of [-1,1])for(let e of [-1,1])box(chair,.07,.52,.07,4.9+s*.25,.26,4.55+e*.25,palette.steel);coll(4.9,4.55,.65,.66);
let cabinet=table(scene,-5.1,3.6,1.44,1.1,1.0);coll(-5.1,3.6,1.44,1.1);box(cabinet,1.32,.86,1.02,-5.1,.49,3.6,palette.wood);box(cabinet,1.27,.018,.015,-5.1,.54,3.08,palette.woodDark);box(cabinet,.25,.06,.06,-5.1,.72,3.04,palette.steel);
let suitcase=new THREE.Group();scene.add(suitcase);box(suitcase,1.02,.29,.68,-5.1,1.2,3.63,mat(0x7d573e));box(suitcase,.86,.04,.66,-5.1,1.36,3.63,palette.woodDark);box(suitcase,.28,.08,.11,-5.1,1.15,3.25,palette.dark);for(let dx of [-.3,.3])box(suitcase,.075,.3,.69,-5.1+dx,1.2,3.63,palette.woodDark);
// The raffle takes place outside the hospital, not inside the suitcase.
const front=new THREE.Group();scene.add(front);
const roof=new THREE.Group();scene.add(roof);box(roof,15.35,.22,12.35,0,3.86,0,palette.cream,false);box(roof,15.54,.12,12.55,0,4.02,0,concrete,false);for(const x of [-7.4,7.4])box(roof,.17,.32,12.1,x,4.18,0,adobe,false);for(const z of [-6.0,6.0])box(roof,15,.32,.17,0,4.18,z,adobe,false);
const exitX=1.65,openWidth=2.15,exitZ=6.0,left=exitX-openWidth/2,right=exitX+openWidth/2;
for(const [a,b] of [[-7.5,left],[right,7.5]]){const x=(a+b)/2,w=b-a;box(front,w,3.8,.25,x,1.9,exitZ,palette.cream);box(front,w,1.20,.045,x,.61,exitZ-.15,palette.teal);box(front,w,.11,.08,x,1.25,exitZ-.15,palette.trim);coll(x,exitZ,w,.26);}
box(front,openWidth,1.02,.25,exitX,3.29,exitZ,palette.cream);label(front,'VILLAGE CLINIC',2.10,.36,exitX,3.27,exitZ+.145,'#354b45','#e5dcc6');box(front,openWidth+.26,.12,.37,exitX,2.79,exitZ,palette.woodDark);
for(const x of [left,right])box(front,.12,2.8,.33,x,1.4,exitZ,palette.woodDark);
const portal=new THREE.Group();scene.add(portal);portal.position.set(left,0,exitZ);
rounded(portal,openWidth-.13,2.68,.12,(openWidth-.13)/2,1.34,0,palette.trim,.034);
for(const y of [.44,1.38,2.28])box(portal,openWidth-.26,.055,.035,(openWidth-.13)/2,y,-.074,palette.woodDark);
box(portal,.76,.67,.035,openWidth*.49,2.10,-.075,palette.glass);
cylinder(portal,.042,.042,.14,openWidth-.27,1.14,-.11,palette.steel).rotation.x=Math.PI/2;
const barrier={x:exitX,z:exitZ,w:openWidth,d:.32};obstacles.push(barrier);let gate=false;
const vendorX=1.65,vendorZ=13.35;const booth=new THREE.Group();scene.add(booth);booth.position.set(vendorX,0,vendorZ);
rounded(booth,2.75,.11,1.10,0,1.03,-.83,palette.wood,.035);
for(const x of [-1.2,1.2]){for(const z of [-1.26,-.40])box(booth,.11,.97,.11,x,.49,z,palette.woodDark);for(const z of [-1.75,1.03])box(booth,.085,2.55,.085,x,1.28,z,palette.woodDark);}
box(booth,2.93,.08,3.06,0,2.58,-.36,awning);
box(booth,2.55,.29,.07,0,2.45,-1.91,awning);
label(booth,'RAFFLE TICKETS',2.25,.38,0,2.21,-1.83,'#412b22','#e8d6b4',Math.PI);
for(let i=0;i<4;i++)rounded(booth,.25,.012,.13,-.65+i*.31,1.10,-.95,palette.paper,.005);
rounded(booth,.53,.28,.41,.77,1.21,-.85,palette.woodDark,.025);
coll(vendorX,vendorZ-.83,2.75,1.08);
const ticket=new THREE.Group();scene.add(ticket);const card=rounded(ticket,.18,.003,.095,0,0,0,palette.paper,.002);for(let i=0;i<3;i++)box(ticket,.11,.002,.008,0,.004,-.022+i*.024,palette.ink,false);ticket.visible=false;
function setExitOpen(open){gate=open;const i=obstacles.indexOf(barrier);if(open&&i>=0)obstacles.splice(i,1);if(!open&&i<0)obstacles.push(barrier);}
function updateExit(dt,player,camera){portal.rotation.y=THREE.MathUtils.lerp(portal.rotation.y,gate?-Math.PI*.54:0,1-Math.exp(-dt*4));front.visible=player.z>6.1||camera.z<5.9;roof.visible=player.z>6.1||camera.y<3.68;portal.visible=gate||front.visible;}
function resetExit(){setExitOpen(false);portal.rotation.y=0;ticket.visible=false;}
// Props: wall clock, signs, stools, examination equipment, washstand.
const clock=cylinder(scene,.31,.31,.07,5.9,2.8,-5.68,palette.white,24);clock.rotation.x=Math.PI/2;let hand=box(scene,.025,.22,.02,5.9,2.84,-5.63,palette.dark,false);hand.rotation.z=-.8;box(scene,.17,.025,.02,5.98,2.8,-5.63,palette.dark,false);
label(scene,'PATIENT|WARD',1.05,.47,4.1,2.65,-5.72);label(scene,'CARE',.7,.39,1.2,2.8,-5.72);
let sink=table(scene,6.25,.25,1.1,.7,1.15,true);coll(6.25,.25,1.1,.7);box(sink,1.04,.14,.65,6.25,1.25,.25,palette.white);box(sink,.67,.02,.39,6.25,1.33,.25,palette.steel);cylinder(sink,.04,.04,.24,6.25,1.44,.45,palette.steel);
for(let z of [-.4,1.15]){cylinder(scene,.31,.31,.11,-6.2,.54,z,palette.green,12);cylinder(scene,.075,.075,.49,-6.2,.28,z,palette.steel,8);cylinder(scene,.27,.27,.08,-6.2,.06,z,palette.steel,12);coll(-6.2,z,.62,.62)}
plant(scene,6.5,-5.23);coll(6.5,-5.23,.7,.7);
let standX=.0,standZ=-4.55;cylinder(scene,.035,.035,2.22,standX,1.12,standZ,palette.steel);cylinder(scene,.33,.33,.07,standX,.06,standZ,palette.steel);box(scene,.32,.05,.05,standX,2.23,standZ,palette.steel);box(scene,.22,.36,.12,standX+.13,1.95,standZ,palette.glass);coll(standX,standZ,.5,.5);
let bench=box(scene,2.55,.17,.66,-1.5,.54,4.96,palette.wood);for(let dx of [-1,1])box(scene,.12,.5,.55,-1.5+dx,.25,4.96,palette.woodDark);coll(-1.5,4.96,2.55,.66);
const markers=missionItems.map((item,i)=>{const group=new THREE.Group();group.position.set(item.x,.035,item.z);scene.add(group);
let ring=new THREE.Mesh(new THREE.RingGeometry(.56,.68,40),new THREE.MeshBasicMaterial({color:0xe8a466,side:THREE.DoubleSide,transparent:true,opacity:.72,depthWrite:false}));ring.rotation.x=-Math.PI/2;group.add(ring);
let halo=new THREE.Mesh(new THREE.CircleGeometry(.56,40),new THREE.MeshBasicMaterial({color:0xf9b34d,transparent:true,opacity:.07,side:THREE.DoubleSide,depthWrite:false}));halo.rotation.x=-Math.PI/2;group.add(halo);
let diamond=new THREE.Mesh(new THREE.OctahedronGeometry(.10),new THREE.MeshBasicMaterial({color:0xffeee2}));diamond.position.y=1.85;group.add(diamond);
let ring2=new THREE.Mesh(new THREE.RingGeometry(.27,.31,32), new THREE.MeshBasicMaterial({color:0xffdc86,side:THREE.DoubleSide,transparent:true,opacity:.48}));ring2.position.y=1.46;ring2.rotation.x=-Math.PI/2;group.add(ring2);return {item,group,diamond,ring2}});
return {obstacles,walls,markers,ticket,front,portal,roof,newborn,vendorX,vendorZ,setExitOpen,updateExit,resetExit};
}
// Shared character rig: all player ages and NPCs use deforming meshes.
export const createCharacter = createReferenceActor;
