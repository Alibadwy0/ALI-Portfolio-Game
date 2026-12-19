import {surface,decoratePalette,makeTree,contactShadow} from './graphics.js';
import * as T from '../vendor/three.module.js';
import {box,createCharacter} from './world.js';
import {U,district,building,plaque,material,groupAt} from './urban.js';

const M=(color,roughness=.88)=>new T.MeshStandardMaterial({color,roughness});
const mat={floor:M(0xd7d7d1),tile:M(0xefeee9),wall:M(0xf2e9de),blue:M(0x93b6ce),teal:M(0x568eae),wood:M(0xb88f61),woodDark:M(0x795e47),white:M(0xf5eadb),steel:M(0x90a5a5,.55),dark:M(0x485d5c),linen:M(0xa7c9df),yellow:M(0xe2b95c),orange:M(0xc88663),violet:M(0x9a8ca9),leaf:M(0x77a176),pot:M(0xbe906e),ink:M(0x516c73),glass:new T.MeshStandardMaterial({color:0xb9d6db,transparent:true,opacity:.38,roughness:.2}),gold:new T.MeshBasicMaterial({color:0xffd68b})};
decoratePalette(mat,[['floor tile','tile',{strength:.74}],['wall','plaster',{strength:.7,wall:true}],['blue teal','steel',{strength:.45}],['wood woodDark','wood'],['white linen','fabric',{strength:.46}],['steel','steel',{strength:.4}]]);

function cylinder(g,r1,r2,h,x,y,z,m,seg=12){const o=new T.Mesh(new T.CylinderGeometry(r1,r2,h,seg),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;g.add(o);return o}
function sphere(g,r,x,y,z,m,sx=1,sy=1,sz=1){const o=new T.Mesh(new T.IcosahedronGeometry(r,1),m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;g.add(o);return o}
function sign(g,lines,w,h,x,y,z,fg='#425e5f',bg='#eae4cf'){
 const c=document.createElement('canvas');c.width=512;c.height=256;const ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,512,256);ctx.strokeStyle=fg;ctx.lineWidth=7;ctx.strokeRect(12,12,488,232);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=fg;
 lines.forEach((l,i)=>{ctx.font=(i===0?'bold 48px':'bold 25px')+' Arial';ctx.fillText(l,256,128+(i-(lines.length-1)/2)*60,475)});
 const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;const obj=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture}));obj.position.set(x,y,z);g.add(obj);return obj
}
function table(g,x,z,w,d,h=.8,m=mat.wood){box(g,w,.12,d,x,h,z,m);for(const dx of [-1,1])for(const dz of [-1,1])box(g,.095,h-.07,.095,x+dx*(w/2-.1),(h-.07)/2,z+dz*(d/2-.1),mat.steel);}
function chair(g,x,z,color=mat.teal,dir=0){const o=new T.Group();g.add(o);o.position.set(x,0,z);o.rotation.y=dir;box(o,.57,.12,.55,0,.49,0,color);box(o,.58,.55,.11,0,.82,.25,color);for(let x of [-.23,.23])for(let z of [-.2,.2])box(o,.07,.45,.07,x,.225,z,mat.steel);return o}
function couch(g,x,z,w,m=mat.linen){box(g,w,.36,.78,x,.32,z,m);box(g,w,.59,.17,x,.77,z-.37,m);for(let s of [-1,1]){box(g,.16,.45,.72,x+s*(w/2-.09),.66,z,m);box(g,.10,.15,.1,x+s*(w/2-.2),.08,z+.25,mat.woodDark);}}
function plant(g,x,z){cylinder(g,.29,.20,.47,x,.235,z,mat.pot);for(let i=0;i<7;i++){let a=i*2.4;sphere(g,.3,x+Math.cos(a)*.22,.70+(i%3)*.15,z+Math.sin(a)*.22,mat.leaf,.75,1.4,.8);}}
function bed(g,x,z,m=mat.linen){
 // Actual bed silhouette: wheels, chassis, raised head cushion, molded ends,
 // mattress, rail guards and a folded blanket rather than a stack of cubes.
 const k=groupAt(g,x,z);const plastic=material(0xe7e7df,null,.7),soft=material(0xf0eee8,'fabric',.83,{strength:.45});
 box(k,1.05,.14,1.92,0,.25,0,mat.steel);box(k,1.27,.07,2.28,0,.47,0,mat.steel);
 for(let dx of [-.53,.53])for(let dz of [-.96,.96]){cylinder(k,.069,.062,.23,dx,.22,dz,mat.steel);const wheel=new T.Mesh(new T.CylinderGeometry(.10,.10,.075,14),mat.dark);wheel.rotation.z=Math.PI/2;wheel.position.set(dx,.105,dz);k.add(wheel);}
 box(k,1.42,.22,2.38,0,.60,0,soft);const head=box(k,1.37,.18,.68,0,.73,-.85,soft);head.rotation.x=-.16;box(k,1.13,.16,.51,0,.87,-.86,mat.white);box(k,1.44,.075,1.67,0,.745,.34,m);box(k,1.43,.045,.35,0,.80,-.28,mat.white);
 for(let s of [-1,1]){box(k,.12,.55,.11,s*.73,.80,-.6,plastic);box(k,.12,.55,.11,s*.73,.80,.45,plastic);box(k,.12,.12,1.19,s*.73,1.07,-.08,plastic);box(k,.085,.095,1.05,s*.73,.83,-.08,mat.steel);}
 for(let dz of [-1.25,1.25]){box(k,1.53,.59,.14,0,.90,dz,plastic);box(k,1.15,.16,.19,0,1.13,dz,mat.blue);}
 // Bedside monitor is scenery only.
 const mm=mat.dark;box(k,.54,.39,.13,.92,1.5,-1.2,mm);box(k,.45,.30,.04,.92,1.5,-1.12,material(0x385567));box(k,.025,.025,.04,.78,1.52,-1.08,material(0x79bd95));box(k,.10,.66,.1,.92,1.10,-1.25,mat.steel);
}
function partition(g,x,a,b,obstacles,accent){
 const d=b-a,z=(a+b)/2;if(d<=0)return;box(g,.18,3.24,d,x,1.62,z,mat.wall);box(g,.21,.81,d,x,.405,z,mat.blue);box(g,.23,.075,d,x,.84,z,accent);box(g,.23,.09,d,x,.07,z,mat.steel);
 obstacles.push({x,z,w:.22,d,height:3.24});
}
function wallDoor(g,x,z,side,name){
 box(g,.28,3.07,.12,x,1.535,z-1.12,mat.steel);box(g,.28,3.07,.12,x,1.535,z+1.12,mat.steel);box(g,.28,.35,2.35,x,3.02,z,mat.wall);
 plaque(g,name,2.08,.36,x-side*.16,2.9,z,{rot:-side*Math.PI/2,bg:'#376681',fg:'#ffffff'});
}
function teddy(g,x,y,z){const t=new T.Group();g.add(t);t.position.set(x,y,z);
 const brown=M(0xc99860);sphere(t,.16,0,.17,0,brown,.9,1.1,.8);sphere(t,.14,0,.36,0,brown,1,1,.9);
 for(let x of [-.11,.11]){sphere(t,.075,x,.46,0,brown);sphere(t,.077,x,.05,.045,brown);sphere(t,.065,x*1.45,.19,.02,brown);sphere(t,.024,x*.45,.385,-.113,mat.dark,1,1,.4);}
 sphere(t,.07,0,.33,-.11,mat.woodDark,1,.7,.5);return t;
}
function drawing(g,x,y,z){const p=new T.Group();g.add(p);p.position.set(x,y,z);box(p,.42,.016,.53,0,0,0,mat.white);
 for(const [a,b,c,d,m] of [[-.12,.1,.04,.045,mat.teal],[.02,.1,.06,.045,mat.orange],[.11,.1,.04,.045,mat.violet],[0,-.07,.24,.03,mat.yellow]])box(p,c,.004,d,a,.011,b,m,false);
 return p;
}
export const wardTasks=[
 {id:'toy',label:'Return the teddy bear',x:-6.2,z:5.15,action:'Pick up the teddy bear',kind:'pickup'},
 {id:'teddyChild',label:'Return the teddy bear',x:-6.2,z:-2.8,action:'Talk to the child',kind:'toyChild'},
 {id:'memoryChild',label:'Play a matching game',x:6.2,z:-2.8,action:'Play a matching game',kind:'memory'},
 {id:'drawing',label:'Deliver a drawing',x:6.2,z:5.15,action:'Pick up the drawing',kind:'pickup'},
 {id:'drawingChild',label:'Deliver a drawing',x:0,z:-7.2,action:'Talk to the child',kind:'drawingChild'}
];
export function buildWard(root){
 const staticGroup=new T.Group();root.add(staticGroup);const g=staticGroup,obstacles=[],walls=[];const layout=district(g,obstacles);
 const coll=(x,z,w,d,height=2)=>obstacles.push({x,z,w,d,height});
 const bounds={minX:-9.2,maxX:9.2,minZ:-9.3,maxZ:15.5};
 // Sunlit pediatric floor: reception lobby, two patient bays, two
 // activity rooms and a central blue wayfinding corridor.
 layout.ground(0,3,19.2,25.5,mat.floor,'interior',-.046);
 layout.ground(0,3,3.65,25.2,material(0xb8cdd8,'tile',.85,{strength:.48}),'pavement',-.007);
 for(const x of [-1.84,1.84])box(g,.092,.012,25.1,x,.027,3,mat.teal,false);
 for(const x of [-9.2,9.2])box(g,.1,.014,24.9,x,.024,3,mat.teal,false);
 for(const side of [-1,1]){
  const x=side*3.75;
  for(const [a,b] of [[-9.35,-8.25],[-6.05,-4.10],[-1.90,3.95],[6.15,9.1]])partition(g,x,a,b,obstacles,mat.teal);
  for(const [z,name] of [[-7.15,'PATIENT ROOMS'],[-3.0,side<0?'PLAYROOM':'ACTIVITY ROOM'],[5.05,side<0?'TOY LIBRARY':'ART STUDIO']])wallDoor(g,x,z,side,name);
  layout.feature(side*6.5,-5.9,5.3,6.6,'interior');layout.feature(side*6.5,4.6,5.3,7.6,'interior');
 }
 // Overhead corridor lights and wall protection strips.
 for(let z=-7.8;z<14.5;z+=3.1){box(g,2.9,.11,.40,0,3.24,z,mat.white,false);box(g,3.1,.05,.49,0,3.31,z,mat.steel,false);}
 for(let side of [-1,1]){
  box(g,5.1,.11,.13,side*6.5,.94,9.08,mat.steel);box(g,5.1,3.33,.18,side*6.5,1.665,9.23,mat.wall);coll(side*6.5,9.23,5.1,.18,3.33);
  box(g,.18,3.33,6.3,side*9.6,1.665,12.4,mat.wall);coll(side*9.6,12.4,.18,6.3,3.33);
 }
 box(g,19.2,.48,.24,0,3.1,15.7,mat.blue);
 plaque(g,['CHILDREN’S HOSPITAL','PEDIATRIC CARE • FLOOR 4'],7.8,1.0,0,3.23,15.49,{rot:Math.PI,bg:'#376681'});
 // Welcoming reception, waiting furniture and colored information desk.
 for(const x of [-6.5,6.5]){couch(g,x,13.25,3.55,x<0?mat.orange:mat.linen);coll(x,13.25,3.55,.8,1.15);plant(g,x,15);coll(x,15,.65,.65,1);}
 table(g,-5.3,11,3.4,1.25,1.05,mat.white);coll(-5.3,11,3.4,1.25,1.1);
 box(g,3.38,.73,.15,-5.3,.55,11.67,mat.teal);box(g,.68,.44,.12,-5.7,1.36,11.0,mat.dark);box(g,.57,.34,.04,-5.7,1.36,11.08,mat.blue);
 plaque(g,'RECEPTION',3.0,.46,-5.3,1.45,11.80,{bg:'#c7dfed',fg:'#315d72'});
 for(let i=0;i<3;i++){const x=4.4+i*1.27;chair(g,x,10.65,mat.blue,Math.PI);coll(x,10.65,.62,.62,1);}
 plaque(g,'WAITING AREA',3.1,.45,6.6,2.65,9.38,{rot:Math.PI,bg:'#c7dfed',fg:'#315d72'});
  // Rear window wall with glazed upper windows and low protective panel.
 box(g,19.2,1.18,.22,0,.59,-9.5,mat.blue);box(g,19.2,.16,.25,0,1.24,-9.47,mat.teal);
 box(g,19.2,.5,.22,0,3.23,-9.5,mat.wall);
 for(let x of [-8.8,-5.8,-2.8,.2,3.2,6.2,9.25])box(g,.19,1.82,.24,x,2.2,-9.5,mat.wall);
 box(g,18,1.75,.06,0,2.2,-9.53,mat.glass,false);
 for(let side of [-1,1]){
  const w=new T.Group();root.add(w);box(w,.22,1.18,18.8,side*9.6,.59,-.1,mat.blue);box(w,.22,2.25,18.8,side*9.6,2.305,-.1,mat.wall);box(w,.28,.12,18.8,side*9.6,1.24,-.1,mat.teal);walls.push({group:w,side,max:9.2});
  // Half-height room dividers and colored bands along the walkways.
  box(g,4.7,2.92,.18,side*7.12,1.46,.8,mat.wall);box(g,4.78,.84,.24,side*7.12,.42,.8,mat.blue);coll(side*7.12,.8,4.7,.18,2.92);
  box(g,4.7,.045,.08,side*7.12,.095,-9.33,mat.teal,false);
  plant(g,side*8.7,7.9);coll(side*8.7,7.9,.61,.61,.9);
 }
 // Simple outdoor view through the window.
 layout.ground(0,-23,80,40,U.grass,'grass',-.19);for(let i=0;i<5;i++)building(g,-32+i*16,-25-(i%2)*9,13.5,9.4,12+(i%3)*4.5,{style:i%2?'hospital':'modern',groundFloor:3.4});
 for(let x of [-14,-6,5,15])makeTree(g,x,-15,1.0);
 // Wall artwork and information boards.
 sign(g,['CHILDREN’S WARD','PLAY • REST • RECOVER'],3.6,.85,0,3.1,-9.34);
 sign(g,['PLAYROOM'],1.7,.54,-6.6,1.74,-9.32);
 sign(g,['ACTIVITY CORNER'],2.1,.54,6.5,1.74,-9.32);
 for(let x of [-3.2,3.2]){const image=sign(g,x<0?['HELLO!','You belong here']:['KEEP GOING','One day at a time'],1.3,.67,x,1.85,-9.35,'#536d69','#dfd5aa');}
 // Toy shelf, cubbies and a teddy.
 const shelfX=-6.2,shelfZ=5.9;box(g,2.42,1.2,.66,shelfX,.6,shelfZ,mat.wood);for(let i=0;i<3;i++){box(g,2.26,.035,.04,shelfX,.31+i*.32,shelfZ-.35,mat.woodDark);for(let j=0;j<3;j++)box(g,.055,.32,.61,shelfX-1.06+j*1.06,.31+i*.32,shelfZ,mat.woodDark);}
 coll(shelfX,shelfZ,2.42,.68,1.2);const toy=teddy(root,shelfX,1.25,shelfZ-.05);
 for(let i=0;i<4;i++){box(g,.18,.22,.22,shelfX-.84+i*.22,1.32,shelfZ+.1,[mat.blue,mat.orange,mat.yellow,mat.violet][i]);}
 sign(g,['TOYS'],1.05,.45,shelfX,1.7,shelfZ-.345,'#576d66','#e7dec4').rotation.y=Math.PI;
 // Arts table with crayons and the drawing.
 table(g,6.2,5.95,2.55,1.15,.83);coll(6.2,5.95,2.55,1.15,1);const card=drawing(root,6.2,.91,5.7);
 for(let i=0;i<5;i++)box(g,.055,.05,.33,6.77+i*.13,.92,5.98,[mat.yellow,mat.orange,mat.blue,mat.violet,mat.teal][i]);
 chair(g,7.9,5.95,mat.blue,Math.PI/2);coll(7.9,5.95,.6,.6,1);
 // Rest and play alcoves.
 bed(g,-7.65,-6.85);coll(-7.65,-6.85,1.6,2.7,1.4);bed(g,7.65,-6.85,mat.violet);coll(7.65,-6.85,1.6,2.7,1.4);
 couch(g,-6.3,-3.65,2.65,mat.blue);coll(-6.3,-3.65,2.65,.78,1.1);
 table(g,6.2,-3.75,2.30,1.25,.73);coll(6.2,-3.75,2.3,1.25,.8);
 for(let i=0;i<3;i++)for(let j=0;j<2;j++)box(g,.23,.015,.33,5.75+i*.42,.805,-3.98+j*.43,mat.white);
 couch(g,0,-8.65,3.8,mat.teal);coll(0,-8.65,3.8,.80,1.1);
 table(g,-3.1,-7.8,1.0,.77,.76);coll(-3.1,-7.8,1,.77,.8);
 plant(g,3.45,-8.15);coll(3.45,-8.15,.61,.61,.9);
 // Friendly fictional characters; each interaction spot is clear of furniture.
 const children=[
  createCharacter(root,{gender:"female",hairStyle:"ponytail",scale:.65,age:"young",skin:0x9b7057,shirt:0xc28a53,sleeves:0xe0ae69,pants:0x577286,shoes:0xd7ceb1}),
  createCharacter(root,{hairStyle:"buzz",scale:.72,age:"young",skin:0x75513e,shirt:0x7d9da6,sleeves:0x9bb5b7,pants:0x4d6470,shoes:0xbfc0a3}),
  createCharacter(root,{gender:"female",hairStyle:"bob",scale:.73,age:"young",skin:0xc39478,shirt:0xa58caf,sleeves:0xb9a6c0,pants:0x536c79,shoes:0xd3c7ac})
 ];
 [[-6.2,-2.95],[6.2,-2.65],[0,-7.58]].forEach(([x,z],i)=>{children[i].root.position.set(x,0,z);children[i].root.rotation.y=Math.PI;});
 // Small nurse station, seating, and signage near arrival.
 table(g,-3.85,7.65,2.3,.85,1.05,mat.white);coll(-3.85,7.65,2.3,.85,1.15);box(g,.55,.37,.10,-4.2,1.28,7.62,mat.dark);box(g,.55,.09,.38,-4.2,1.105,7.62,mat.steel);
 couch(g,4,7.95,2.7,mat.orange);coll(4,7.95,2.7,.8,1.1);
 const markers=wardTasks.map(item=>{const group=new T.Group();group.position.set(item.x,.04,item.z);root.add(group);
 const ring=new T.Mesh(new T.RingGeometry(.56,.68,36),new T.MeshBasicMaterial({color:0xffd184,side:T.DoubleSide,transparent:true,opacity:.96}));ring.rotation.x=-Math.PI/2;group.add(ring);
 const ring2=new T.Mesh(new T.RingGeometry(.23,.27,28),new T.MeshBasicMaterial({color:0xffd68a,side:T.DoubleSide,transparent:true,opacity:.83}));ring2.rotation.x=-Math.PI/2;ring2.position.y=1.46;group.add(ring2);
 const diamond=new T.Mesh(new T.OctahedronGeometry(.15),mat.gold);diamond.position.y=1.76;group.add(diamond);return {group,ring2,diamond,item};
 });
 const state={toy:false,drawing:false,helped:new Set()};
 function reset(){state.toy=false;state.drawing=false;state.helped.clear();toy.visible=true;card.visible=true;refresh();}
 function available(item){if(item.id==='toy')return !state.toy&&!state.helped.has('teddyChild');if(item.id==='drawing')return !state.drawing&&!state.helped.has('drawingChild');return !state.helped.has(item.id);}
 function refresh(){toy.visible=!state.toy&&!state.helped.has('teddyChild');card.visible=!state.drawing&&!state.helped.has('drawingChild');for(const marker of markers)marker.group.visible=available(marker.item);}
 function update(t){for(const child of children)child.animate(t,0);}
 reset();
 return {staticGroup,obstacles,walls,bounds,mapFeatures:layout.mapFeatures,markers,spawn:{x:0,z:13.3},state,available,refresh,reset,update};
}
