import {surface,decoratePalette,makeTree,contactShadow} from './graphics.js';
import * as T from '../vendor/three.module.js';
import {box,createCharacter} from './world.js';
import {U,district,building as block,oldMain,fountain,plaque,groupAt,material} from './urban.js';

const M=(color,roughness=.90)=>new T.MeshStandardMaterial({color,roughness});
const mat={grass:M(0x78935d),grass2:M(0x6d8551),path:M(0xc4b99e),concrete:M(0x9b9e94),brick:M(0x956c52),brickAlt:M(0xb18a68),limestone:M(0xd4c7a9),trim:M(0xe9dfc7),glass:M(0x54717a,.43),frames:M(0x334a45),green:M(0x365d49),gold:M(0xd8b768),roof:M(0x686b60),wood:M(0x917158),dark:M(0x37463f),metal:M(0x7b8a81,.55),leaf:M(0x68834b),leaf2:M(0x87a460),leaf3:M(0x536f43),white:M(0xf2e9d6),wall:M(0xecdfbf),whiteboard:M(0xe4e8dd,.58),carpet:M(0x6a877f),marker:new T.MeshBasicMaterial({color:0xffd88c})};
decoratePalette(mat,[['grass grass2','grass',{natural:true}],['path concrete','concrete'],['brick brickAlt','brick'],['limestone trim','stone'],['roof','shingles'],['wood','wood'],['wall','plaster',{wall:true}],['metal','steel'],['carpet','carpet']]);

function cyl(g,a,b,h,x,y,z,m,segments=10){const o=new T.Mesh(new T.CylinderGeometry(a,b,h,segments),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;g.add(o);return o}
function ico(g,r,x,y,z,m,sx=1,sy=1,sz=1){const o=new T.Mesh(new T.IcosahedronGeometry(r,1),m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;g.add(o);return o}
function label(g,lines,w,h,x,y,z,fg='#f4e2b4',bg='#365d49',rotation=0){
 const c=document.createElement('canvas');c.width=768;c.height=256;const ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,768,256);ctx.strokeStyle=fg;ctx.lineWidth=6;ctx.strokeRect(12,12,744,232);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=fg;
 lines.forEach((l,i)=>{ctx.font=(i===0?'bold 66px':'bold 32px')+' Arial';ctx.fillText(l,384,128+(i-(lines.length-1)/2)*72,724)});
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}));o.position.set(x,y,z);o.rotation.y=rotation;g.add(o);return o;
}
function tree(g,x,z,scale=1){makeTree(g,x,z,scale);}

function bench(g,x,z,rot=0){const o=new T.Group();g.add(o);o.position.set(x,0,z);o.rotation.y=rot;box(o,2.25,.12,.58,0,.52,0,mat.wood);box(o,2.25,.48,.10,0,.94,-.24,mat.wood);for(let s of [-1,1]){box(o,.11,.52,.44,s*.83,.26,0,mat.metal);box(o,.12,.64,.09,s*.83,.8,-.25,mat.metal);}}
function flowerPlanter(g,x,z){box(g,1.55,.43,1.55,x,.215,z,mat.limestone);box(g,1.38,.07,1.38,x,.455,z,mat.dark);for(let i=0;i<8;i++){const a=i*2.4;ico(g,.23,x+Math.cos(a)*.47,.65,z+Math.sin(a)*.47,i%2?mat.leaf2:mat.leaf,1,1.3,1);ico(g,.10,x+Math.cos(a)*.47,.87,z+Math.sin(a)*.47,i%3?mat.gold:mat.white);}}
function building(g,x,z,w,d,h,title,color){
 box(g,w,h,d,x,h/2,z,color);box(g,w+.26,.28,d+.28,x,h+.12,z,mat.limestone);box(g,w+.35,.20,d+.35,x,.16,z,mat.limestone);
 for(let i=0;i<Math.ceil(w/2.15);i++){const xx=x-w/2+1.03+i*2.15;if(xx>x+w/2-.55)continue;
  for(let y=2.35;y<h-.55;y+=2.1){box(g,1.31,1.45,.08,xx,y,z+d/2+.045,mat.limestone);box(g,1.14,1.29,.085,xx,y,z+d/2+.10,mat.glass);box(g,.055,1.29,.10,xx,y,z+d/2+.15,mat.frames);box(g,1.14,.055,.10,xx,y,z+d/2+.15,mat.frames);}
 }
 for(let side of [-1,1])for(let zz=z-d/2+1.15;zz<z+d/2-.65;zz+=2.0)for(let y=2.35;y<h-.55;y+=2.1){box(g,.09,1.3,1.28,x+side*(w/2+.045),y,zz,mat.limestone);box(g,.10,1.14,1.12,x+side*(w/2+.09),y,zz,mat.glass);}
 box(g,2.84,.30,1.25,x,.15,z+d/2+.62,mat.limestone);box(g,2.55,2.34,.075,x,1.45,z+d/2+.08,mat.frames);for(let s of [-1,1])box(g,1.10,2.06,.08,x+s*.60,1.45,z+d/2+.13,mat.glass);
 box(g,3.15,.21,1.19,x,2.75,z+d/2+.52,mat.limestone);
 label(g,[title],Math.min(5.4,w-.4),.69,x,3.25,z+d/2+.14);
 // Slightly irregular stone courses lend an old campus look without using photographs.
 for(let y=.45;y<h;y+=.55)box(g,w,.018,.016,x,y,z+d/2+.015,mat.brickAlt,false);
}
function lamp(g,x,z){
 cyl(g,.07,.14,3.3,x,1.65,z,mat.dark,8);cyl(g,.26,.14,.23,x,3.4,z,mat.dark,10);cyl(g,.21,.19,.23,x,3.57,z,mat.white,10);cyl(g,.09,.27,.12,x,3.75,z,mat.dark,10);
}
function banner(g,x,z,side){
 cyl(g,.045,.072,4.2,x,2.1,z,mat.dark,8);box(g,.9,.045,.045,x+side*.45,3.95,z,mat.dark);
 box(g,.76,1.55,.035,x+side*.44,3.14,z,mat.green,false);
 box(g,.76,.11,.045,x+side*.44,2.43,z,mat.gold,false);label(g,['WSU','CAMPUS'],.66,.9,x+side*.44,3.15,z+.023,'#ead4a0','#365d49');
}
function desk(g,x,z,w=1.45){
 box(g,w,.10,.66,x,.79,z,mat.wood);
 for(let s of [-1,1]){box(g,.07,.76,.07,x+s*(w/2-.11),.38,z-.20,mat.metal);box(g,.07,.76,.07,x+s*(w/2-.11),.38,z+.2,mat.metal);}
 box(g,.43,.025,.31,x-.18,.85,z,mat.white,false);box(g,.23,.04,.10,x+.34,.85,z-.05,mat.dark,false);
}
function chair(g,x,z){box(g,.48,.095,.47,x,.45,z,mat.green);box(g,.5,.45,.1,x,.72,z+.21,mat.green);for(let dx of [-.19,.19])for(let dz of [-.18,.18])box(g,.055,.43,.055,x+dx,.215,z+dz,mat.metal);}
export const campusSpots=[
 {id:'exam',x:14,z:4.0,action:'Start scholarship challenge'},
 {id:'study',x:-10.0,z:3.0,action:'Read the academic noticeboard'},
 {id:'community',x:-10.0,z:-15.3,action:'Read the student life noticeboard'}
];
export function buildCampus(root){
 const staticGroup=new T.Group();root.add(staticGroup);const g=staticGroup,obstacles=[];
 const coll=(x,z,w,d,height=2)=>obstacles.push({x,z,w,d,height});
 const layout=district(g,obstacles),bounds={minX:-35.5,maxX:35.5,minZ:-34,maxZ:43.5};
 // A north-up, compressed section of Midtown: Gullen Mall is inland of Cass;
 // Warren forms the southern edge and Old Main is across it. Buildings and
 // student paths are interpreted from university campus maps, not a traced tile.
 layout.ground(0,0,124,125,U.grass,'grass',-.09);
 layout.street(0,24.5,102,8.0,{name:'W WARREN AVE',sidewalk:2.1});
 layout.street(30.5,0,7.5,95,{name:'CASS AVENUE',sidewalk:1.8});
 layout.street(-31,0,7.0,90,{name:'ANTHONY WAYNE DR',sidewalk:1.6});
 for(const x of [-3,30.5,-31])layout.crossing(x,24.5,4.0,7.5,0);
 layout.ground(-3,-3,7.1,47.0,U.pavers,'pavement',-.011);
 layout.feature(-3,-3,7.1,47.0,'pavement',0,'GULLEN MALL');
 layout.ground(-1,-10,53.5,5.0,U.concrete,'pavement',-.006);
 layout.feature(-1,-10,53.5,5.0,'pavement',0,'WILLIAMS MALL');
 layout.ground(-1,-25.6,53.5,4.5,U.concrete,'pavement',-.006);
 layout.feature(-1,-25.6,53.5,4.5,'pavement',0,'GILMOUR MALL');
 // Campus buildings have different massing and facade families.
 function hall(x,z,w,d,h,style,name,front=0){block(g,x,z,w,d,h,{style,name,front});coll(x,z,w+.28,d+.28,h+.3);layout.feature(x,z,w,d,'building',0,name);}
 hall(-19,0,15.8,11.8,10.2,'modern','UNDERGRADUATE LIBRARY',Math.PI/2);
 hall(-19,-18.0,15.5,10.0,12.4,'brick','STUDENT CENTER',Math.PI/2);
 hall(17,-17.5,17.5,10.6,8.2,'cream','PURDY / KRESGE',-Math.PI/2);
 hall(16,-31.6,16.8,7.0,10.7,'modern','REUTHER LIBRARY',Math.PI/2);
 hall(-17,-32.0,14.8,6.8,8.4,'cream','COMMUNITY ARTS',0);
 hall(-18.8,14.2,15.5,8.0,9.8,'brick','ENGINEERING',Math.PI/2);
 // State Hall: modern masonry wings and a walk-in, intentionally cutaway
 // ground-level classroom at the mission entrance.
 const room=groupAt(g,14,4.0);
 layout.ground(14,4,12.8,10.0,U.concrete,'interior',-.02);box(room,12.4,.045,9.4,0,.02,0,mat.carpet,false);
 for(const side of [-1,1]){
  box(room,.26,4.0,9.8,side*6.45,2,0,mat.brick);coll(14+side*6.45,4,.29,9.8,4);
  box(room,.12,1.18,9.55,side*6.28,.62,0,mat.wall);
  for(let z of [-3.45,-.4,2.9]){box(room,.09,1.36,1.9,side*6.24,2.5,z,mat.trim);box(room,.095,1.22,1.76,side*6.17,2.5,z,mat.glass);box(room,.105,1.22,.065,side*6.12,2.5,z,mat.frames);}
 }
 box(room,13.2,4,.27,0,2,-4.95,mat.brick);coll(14,-.95,13.2,.27,4);
 box(room,12.65,3.78,.07,0,2.03,-4.79,mat.wall);box(room,8.5,1.75,.11,0,2.31,-4.71,mat.frames);box(room,8.25,1.52,.08,0,2.31,-4.63,mat.whiteboard);
 label(room,['SCHOLARSHIP CHALLENGE','Choose your own future'],7.0,1.09,0,2.28,-4.57,'#3f5c4d','#e4e8dd');
 box(room,2.55,.79,.95,0,.50,-3.25,mat.wood);box(room,2.67,.10,1.02,0,.94,-3.25,mat.wood);coll(14,.75,2.67,1.02,1);
 for(let side of [-1,1])for(let row=0;row<3;row++){const xx=side*3.5,zz=2.7-row*1.65;desk(room,xx,zz,2.25);chair(room,xx-.58,zz+.56);chair(room,xx+.58,zz+.56);coll(14+xx,4+zz+.22,2.28,1.2,.9);}
 for(let xx of [-6.1,-2.8,2.8,6.1]){box(room,.44,3.35,.42,xx,1.68,4.83,mat.limestone);coll(14+xx,8.83,.46,.46,3.4);}
 box(room,13.65,.55,.60,0,3.65,4.84,mat.limestone);box(room,13.2,.12,1.25,0,3.92,5.14,mat.green);
 plaque(room,['STATE HALL','WAYNE STATE UNIVERSITY'],7.6,.88,0,3.94,5.19,{bg:'#3c5e48',fg:'#e9d096'});
 // Rear wing supplies the exterior height while the accessible exam room
 // remains visible to a third-person player; no inaccessible fake ceiling.
 hall(14,-4.65,17.2,7.1,11.9,'cream','STATE HALL',Math.PI);
 layout.feature(14,4,13,10,'interior',0,'STATE HALL');
 layout.ground(14,12.4,9.2,7.6,U.concrete,'pavement',-.006);
 layout.ground(3.2,12.4,12.3,3.4,U.concrete,'pavement',-.008);
 // McGregor-inspired reflecting pool and a planted, walkable quadrangle.
 layout.ground(10.8,-24.1,13.0,4.45,U.concrete,'pavement',-.002);
 box(g,8.7,.30,2.9,10.4,.15,-24.1,U.limestone);box(g,8.2,.055,2.4,10.4,.32,-24.1,U.water,false);coll(10.4,-24.1,8.7,2.9,.36);
 const sculpture=new T.Mesh(new T.TorusGeometry(.65,.14,8,24),U.steel);sculpture.position.set(10.4,1.12,-24.1);sculpture.rotation.set(.2,.3,.3);g.add(sculpture);
 layout.ground(8.0,17.7,12.3,5.2,U.grass,'grass',-.024);fountain(g,8.2,17.4,1.76);coll(8.2,17.4,3.8,3.8,.55);
 // Old Main's recognizable limestone massing and clock tower south of Warren.
 oldMain(g,17.3,36.0,{rotation:Math.PI});coll(17.3,36,23.5,14.2,22);layout.feature(17.3,36,23.5,14.2,'building',0,'OLD MAIN');
 hall(-19,36.5,17.5,11.2,8.7,'brick','MIDTOWN',Math.PI);
 for(let x of [-24,-15,-3,10,22]){layout.tree(x,29.8,.88);}
 for(const [x,z] of [[-7.3,-30],[1.6,-22],[-7.3,-13.4],[1.6,-5.5],[-7.3,6.2],[1.6,15.8]])layout.tree(x,z,.78+(Math.abs(z)%3)*.07);
 for(const [x,z,w,h] of [[-22,-43,15,9.2],[0,-42,18,11.1],[22,-43,15,8.5]])block(g,x,z,w,9,h,{style:x===0?'modern':'brick',front:0});
 for(let z of [-22,-6,6,19]){layout.lamp(-5.2,z);layout.lamp(.1,z,Math.PI);banner(g,-5.4,z+1.35,-1);}
 for(const [x,z,rot] of [[-7.5,8.5,Math.PI/2],[3.4,15.3,0],[-7.5,-18.5,Math.PI/2],[5.2,-12.8,0],[24,11.8,Math.PI/2]])layout.bench(x,z,rot);
 for(const [x,z] of [[3.8,-17.3],[24.2,16.0],[-9.8,16.6]])layout.planter(x,z,3.2,1.2);
 layout.sign('CASS AVENUE',25.7,20.8,0);layout.sign('W WARREN AVE',-8.5,20.2,0);layout.sign('GULLEN MALL',2.3,-4.9,Math.PI/2);
 plaque(g,['WAYNE STATE UNIVERSITY','MAIN CAMPUS • DETROIT'],6.2,1.10,8.3,1.55,21.31,{rot:Math.PI,bg:'#2e5c40',fg:'#edcd78'});
 box(g,6.32,1.2,.13,8.3,1.55,21.4,U.green); // set off path with passable sides
 coll(8.3,21.4,6.32,.14,2.2);
 // Noticeboards sit on the plaza side of their corresponding buildings.
 for(const [x,z,lines] of [[-10.0,2.0,['ACADEMIC LIFE','IT • BUSINESS']],[-10.0,-16.3,['STUDENT LIFE','GET INVOLVED']]]){
  for(let side of [-1,1])cyl(g,.071,.075,1.88,x+side*.92,.94,z,mat.dark,8);
  box(g,2.26,1.05,.15,x,1.72,z,mat.wood);label(g,lines,2.14,.94,x,1.72,z+.09,'#f2e7c6','#45655a');coll(x,z,2.26,.18,2.2);
 }
 const npcs=[
  {x:-8.75,z:3.2,angle:.1,skin:0xa87957,shirt:0x567f99,pants:0x535d65},
  {x:-8.5,z:-15.0,angle:2.0,skin:0x815439,shirt:0xb77e57,pants:0x526975},
  {x:4.1,z:13.9,angle:-.5,skin:0xd1a086,shirt:0x81956e,pants:0x4b5e6d},
  {x:15.8,z:1.60,angle:Math.PI,skin:0x956e51,shirt:0x667264,pants:0x47515a}
 ].map((o,i)=>{const p=createCharacter(root,{gender:i%2===0?"female":"male",hairStyle:["ponytail","afro","bob","sidepart"][i],scale:1,skin:o.skin,shirt:o.shirt,sleeves:o.shirt,pants:o.pants,backpack:i<3});p.root.position.set(o.x,0,o.z);p.root.rotation.y=o.angle;return p});
  const markers=campusSpots.map(item=>{
  const group=new T.Group();group.position.set(item.x,.18,item.z);root.add(group);
  const color=item.id==='exam'?0xffd47e:0xa8d5b4;
  const ring=new T.Mesh(new T.RingGeometry(.59,.73,36),new T.MeshBasicMaterial({color,side:T.DoubleSide,transparent:true,opacity:.96}));ring.rotation.x=-Math.PI/2;group.add(ring);
  const ring2=new T.Mesh(new T.RingGeometry(.24,.28,28),new T.MeshBasicMaterial({color,side:T.DoubleSide,transparent:true,opacity:.86}));ring2.rotation.x=-Math.PI/2;ring2.position.y=1.46;group.add(ring2);
  const diamond=new T.Mesh(new T.OctahedronGeometry(item.id==='exam'?.19:.14),new T.MeshBasicMaterial({color}));diamond.position.y=1.76;group.add(diamond);return {group,ring2,diamond,item};
 });
 const state={visited:new Set(),started:false};
 function reset(){state.visited.clear();state.started=false;for(const m of markers)m.group.visible=true;}
 function visit(id){state.visited.add(id);for(const m of markers)if(m.item.id===id&&id!=='exam')m.group.visible=false;}
 return {staticGroup,obstacles,walls:[],bounds,mapFeatures:layout.mapFeatures,markers,spawn:{x:-3,z:18.8},state,reset,visit,update(t){for(const npc of npcs)npc.animate(t,0);}};
}
