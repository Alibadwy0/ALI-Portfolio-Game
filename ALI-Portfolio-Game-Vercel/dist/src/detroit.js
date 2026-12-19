import {createCar} from './vehicles.js';
import {surface,decoratePalette,makeTree,contactShadow} from './graphics.js';
import * as T from '../vendor/three.module.js';
import {box,createCharacter} from './world.js';
import {needs,officeSpot} from './budget.js';
import {U,district,building as block,fountain,plaque,groupAt,material,line as streetLine,cylinder as ucyl} from './urban.js';

const M=(color,roughness=.9)=>new T.MeshStandardMaterial({color,roughness});
const mat={asphalt:M(0x555d60),roadLine:M(0xdbba76),sidewalk:M(0xbab7a5),joint:M(0x888d83),grass:M(0x71845b),grass2:M(0x88985f),brick:M(0x95604a),brick2:M(0xac7d60),brick3:M(0x805c4d),stone:M(0xd0c1a2),trim:M(0xe3dbc3),glass:M(0x49676c,.5),dark:M(0x344a4b),blue:M(0x3c6674),green:M(0x597558),wood:M(0x9c7955),roof:M(0x4a535a),white:M(0xeee5cf),leaf:M(0x637b49),leaf2:M(0x7e9856),tree:M(0x7e654f),orange:M(0xb68151),black:M(0x354340),cardboard:M(0xc6a479),paper:M(0xf4ebd4),desk:M(0x866b51),carpet:M(0x6a7c82)};
decoratePalette(mat,[['asphalt','asphalt',{natural:true}],['sidewalk joint','concrete'],['grass grass2','grass',{natural:true}],['brick brick2 brick3','brick'],['stone trim','stone'],['wood desk tree','wood'],['roof','shingles'],['carpet','carpet']]);

function cyl(g,top,bottom,h,x,y,z,m,s=8){const o=new T.Mesh(new T.CylinderGeometry(top,bottom,h,s),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;g.add(o);return o}
function ico(g,r,x,y,z,m,sx=1,sy=1,sz=1){const o=new T.Mesh(new T.IcosahedronGeometry(r,1),m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;g.add(o);return o}
function sign(g,lines,w,h,x,y,z,angle=0,bg='#344b51',fg='#f0dfbc'){
 const c=document.createElement('canvas');c.width=768;c.height=192;const ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,768,192);ctx.strokeStyle=fg;ctx.lineWidth=4;ctx.strokeRect(10,10,748,172);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=fg;
 lines.forEach((line,i)=>{ctx.font=(i===0?'bold 60px':'bold 30px')+' Arial';ctx.fillText(line,384,96+(i-(lines.length-1)/2)*63,700)});
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}));o.position.set(x,y,z);o.rotation.y=angle;g.add(o);return o;
}
function tree(g,x,z){makeTree(g,x,z,.95);}
function bench(g,x,z){box(g,2.15,.12,.52,x,.47,z,mat.wood);box(g,2.15,.46,.10,x,.77,z-.23,mat.wood);for(let a of [-.8,.8]){box(g,.13,.45,.45,x+a,.22,z,mat.dark);box(g,.09,.7,.09,x+a,.65,z-.21,mat.dark)}}
function lamp(g,x,z){cyl(g,.065,.12,3.65,x,1.825,z,mat.dark);box(g,.64,.085,.13,x+.25,3.58,z,mat.dark);box(g,.36,.14,.28,x+.52,3.53,z,mat.trim);}
function window(g,x,y,z,angle=0,w=1.2,h=1.4){const k=new T.Group();k.position.set(x,y,z);k.rotation.y=angle;g.add(k);box(k,w+.15,h+.14,.08,0,0,0,mat.trim);box(k,w,h,.09,0,0,.045,mat.glass);box(k,.06,h,.12,0,0,.09,mat.dark);box(k,w,.06,.12,0,0,.09,mat.dark);}
function store(g,x,z,w,d,h,title,sub,color,face=1){
 box(g,w,h,d,x,h/2,z,color);box(g,w+.25,.18,d+.25,x,h+.06,z,mat.stone);
 const front=z+face*d/2, angle=face===1?0:Math.PI;
 for(let y=3.9;y<h-.55;y+=1.65)for(let dx=-w/2+1.25;dx<w/2-.7;dx+=2.2)window(g,x+dx,y,front+face*.07,angle,1.2,1.15);
 for(let dx of [-w*.28,w*.28])window(g,x+dx,1.38,front+face*.07,angle,2.0,1.9);
 box(g,1.37,2.30,.13,x,1.15,front+face*.09,mat.dark);box(g,1.13,1.40,.06,x,1.53,front+face*.18,mat.glass);
 box(g,w+.04,.22,.85,x,2.62,front+face*.35,mat.green);
 sign(g,[title,sub],w-.5,.78,x,3.04,front+face*.11,angle);
 for(let y=.35;y<h;y+=.42)box(g,w,.014,.021,x,y,front+face*.015,mat.brick3,false);
}
function house(g,x,z,w,d,h,color){box(g,w,h,d,x,h/2,z,color);box(g,w+.24,.22,d+.24,x,h+.08,z,mat.roof);const front=z+d/2;
 for(let y of [1.55,3.35])for(let dx of [-w*.26,w*.26])window(g,x+dx,y,front+.08,0,1.25,1.32);
 box(g,1.2,2.14,.12,x,1.07,front+.09,mat.wood);box(g,2.2,.17,.8,x,.09,front+.41,mat.stone);box(g,1.8,.14,.45,x,.07,front+1,mat.stone);box(g,w,.18,.16,x,2.45,front+.08,mat.stone);}
export function buildDetroit(root){
 const staticGroup=new T.Group();root.add(staticGroup);const g=staticGroup,obstacles=[];
 const coll=(x,z,w,d,height=2)=>obstacles.push({x,z,w,d,height});
 const layout=district(g,obstacles),bounds={minX:-42,maxX:42,minZ:-39,maxZ:43};
 // Compressed downtown geography: Woodward links Campus Martius to Jefferson;
 // Cadillac Square is east of the park, and the river lies to the south.
 layout.ground(0,0,155,144,U.concrete,'pavement',-.08);
 layout.street(0,-23.0,9.3,34.0,{name:'WOODWARD',sidewalk:2.2});
 layout.street(0,22.0,9.3,34.0,{name:'WOODWARD ESPLANADE',sidewalk:2.0});
 layout.street(0,39.0,98,8.1,{name:'JEFFERSON AVE',sidewalk:2.0});
 layout.street(-35.9,-2.0,7.4,83,{name:'GRISWOLD',sidewalk:1.6});
 layout.street(36,-2.0,7.2,83,{name:'RANDOLPH',sidewalk:1.6});
 layout.street(-23,-2.7,29.0,7.2,{name:'MICHIGAN AVE',sidewalk:1.6,rotation:-.11});
 layout.street(24,-1.0,26.0,7.2,{name:'CADILLAC SQUARE',sidewalk:1.6,rotation:.08});
 layout.street(-18,25.4,34.4,6.2,{name:'LARNED ST',sidewalk:1.6});
 layout.street(23,12.5,27,6.0,{name:'CONGRESS ST',sidewalk:1.5});
 layout.street(-20,-22.7,30.6,6.1,{name:'STATE ST',sidewalk:1.7});
 layout.street(20,-22.7,30.6,6.1,{name:'MONROE ST',sidewalk:1.7});
 for(let x of [-36,0,36])layout.crossing(x,39,4.0,7.6);
 for(let z of [-8.2,7.2])layout.crossing(0,z,8.7,2.1,0);
 for(let side of [-1,1])layout.crossing(side*11.5,-2.5,3.3,6.7,0);
 // Public square and small planted island surrounded by diagonal streets.
 const park=new T.Mesh(new T.CylinderGeometry(7.3,7.3,.055,48),U.pavers);park.position.set(0,.015,-.7);park.receiveShadow=true;g.add(park);
 const green=new T.Mesh(new T.CylinderGeometry(5.8,5.8,.054,48),U.grass);green.position.set(0,.049,-.7);green.receiveShadow=true;g.add(green);
 layout.feature(0,-.7,14.6,14.6,'plaza',0,'CAMPUS MARTIUS');
 fountain(g,-.8,-1.8,2.0);coll(-.8,-1.8,4.37,4.37,.55);layout.feature(-.8,-1.8,4.1,4.1,'water');
 for(let angle of [.2,1.8,3.3,5.05]){const x=Math.cos(angle)*5.3,z=-.7+Math.sin(angle)*5.3;layout.tree(x,z,.91);}
 for(let [x,z,rot] of [[-3.6,3.8,0],[3.8,-4.6,0],[-5.1,-3.75,Math.PI/2]])layout.bench(x,z,rot);
 plaque(g,['CAMPUS MARTIUS','DETROIT'],3.1,.77,-3.4,1.21,5.35,{bg:'#304b45',fg:'#f2e2c6'});box(g,3.15,.83,.11,-3.4,1.21,5.28,U.green);coll(-3.4,5.28,3.15,.12,1.7);
 // Ground floor community organizations on mixed historic buildings.
 function cityBlock(x,z,w,d,h,style,name='',front=0,sub=''){
  block(g,x,z,w,d,h,{style,name,sub,front});coll(x,z,w+.2,d+.2,h+.3);layout.feature(x,z,w,d,'building',0,name||null);
 }
 cityBlock(-24,-17.4,12.6,5.6,10.6,'brick','COMMUNITY PANTRY',0,'FOOD FOR NEIGHBORS');
 cityBlock(22,-17.4,13,5.6,12.5,'cream','YOUTH CENTER',0,'AFTER-SCHOOL PROGRAMS');
 cityBlock(-23,20.4,16.1,6.9,13.8,'brick','NEIGHBORHOOD OUTREACH',Math.PI,'HOUSING SUPPORT');
 for(let i=0;i<4;i++){box(g,.63,.46,.55,-28.15+i*.68,.23,-13.7,mat.cardboard);coll(-28.15+i*.68,-13.7,.63,.55,.46);}
 // Distinguishable high-rise silhouettes; proportionally compressed to fit
 // the running distance. Glass, limestone and terra-cotta styles differ.
 cityBlock(-18.8,-32.0,18.6,12.4,32.0,'cream','',0);
 cityBlock(19.8,-32.0,19.8,12.5,29.0,'glass','ONE CAMPUS MARTIUS',0);
 cityBlock(-24.7,6.0,13.2,7.9,17.0,'deco','',0);
 cityBlock(23.8,6.2,16.0,8.8,18.5,'modern','CADILLAC SQUARE',Math.PI);
 const guardian=groupAt(g,-11.5,19.8);block(guardian,0,0,6.8,7.5,31.3,{style:'deco',groundFloor:3.4,roof:false});block(guardian,0,0,5.2,5.8,35.0,{style:'deco',roof:false});block(guardian,0,0,3.6,3.9,37.8,{style:'deco',roof:false}); // tower's stacked volumes stay above the street
 coll(-11.5,19.8,6.95,7.7,38);layout.feature(-11.5,19.8,6.95,7.7,'building',0,'GUARDIAN');
 plaque(guardian,'GUARDIAN',5.5,.60,0,3.32,-3.87,{rot:Math.PI,bg:'#68492f'});
 // A narrower tower, stepped crown and roof spire give the skyline depth.
 const tower=groupAt(g,-29.7,30.6);block(tower,0,0,10,7.1,24,{style:'cream',roof:false});
 box(tower,7.6,7.0,5.6,0,27.5,0,U.limestone);box(tower,4.8,5.9,3.3,0,33.9,0,U.limestone);ucyl(tower,.06,.25,4.5,0,39,0,U.steel);coll(-29.7,30.6,10.2,7.3,41);layout.feature(-29.7,30.6,10.2,7.3,'building');
 // Woodward Esplanade and Spirit Plaza are separate pedestrian spaces.
 layout.ground(7.05,25.0,3.1,21.0,U.pavers,'pavement',.02);
 layout.ground(8.0,34,13.5,4.45,U.pavers,'plaza',.024);layout.feature(8,34,13.5,4.45,'plaza',0,'SPIRIT PLAZA');
 const pedestal=groupAt(g,8.6,34.7);box(pedestal,1.88,.44,1.62,0,.22,0,U.limestone);const abstract=new T.Mesh(new T.TorusKnotGeometry(.58,.16,48,8,2,3),material(0x527b66,null,.65));abstract.position.y=1.42;abstract.rotation.z=.6;pedestal.add(abstract);coll(8.6,34.7,1.88,1.62,2.2);
 // The civic center's ground-floor mission room is a fictional walk-in
 // annex, built into a taller modern office mass.
 const office=groupAt(g,17.5,24.1,Math.PI);
 layout.ground(17.5,24.1,10.8,8.4,U.concrete,'interior',-.012);box(office,10.4,.04,8.0,0,.02,0,mat.carpet,false);
 for(let side of [-1,1]){box(office,.23,4.1,8.4,side*5.27,2.05,0,mat.stone);coll(17.5+side*5.27,24.1,.26,8.4,4.1);
  box(office,.11,1.1,8.15,side*5.11,.60,0,mat.blue);
  for(let z of [-2.75,0,2.75])window(office,side*5.09,2.35,z,-side*Math.PI/2,1.68,1.4);
 }
 box(office,10.8,4.1,.25,0,2.05,-4.2,mat.stone);coll(17.5,28.3,10.8,.27,4.1);
 box(office,10.8,.52,.55,0,3.82,4.11,mat.stone);
 for(let x of [-5,-3,3,5]){box(office,.42,3.55,.42,x,1.78,4.03,mat.stone);coll(17.5-x,20.07,.45,.45,3.6);}
 plaque(office,['COLEMAN A. YOUNG','MUNICIPAL CENTER • CIVIC OFFICE'],9.6,1.02,0,4.02,4.41,{bg:'#d8c9ad',fg:'#3a5660'});
 plaque(office,['COMMUNITY PLANNING','PROJECT REVIEW'],6.5,1.1,0,2.53,-4.05,{bg:'#e2d8bc',fg:'#355d5a'});
 box(office,3.55,.88,1.0,0,.47,-2.94,mat.desk);box(office,3.7,.095,1.06,0,.95,-2.94,mat.wood);coll(17.5,27.04,3.7,1.06,1);
 box(office,.72,.42,.1,-1.05,1.23,-2.96,mat.dark);box(office,.62,.34,.045,-1.05,1.23,-3.02,mat.blue);
 for(let i=0;i<3;i++)box(office,.4,.026,.29,.3+i*.36,1.01,-2.76,mat.paper,false);
 cityBlock(17.5,32.5,15.4,7.6,29.8,'modern','MUNICIPAL CENTER',0);
 layout.feature(17.5,24.1,10.8,8.4,'interior',0,'CIVIC OFFICE');
 layout.ground(17.5,17.8,10.2,4.1,U.pavers,'pavement',.005);
 // Detroit River waterfront and Renaissance Center-inspired cylindrical skyline.
 layout.ground(0,56,145,27,U.water,'water',-.09);
 layout.ground(0,45.8,123,4.3,U.pavers,'pavement',-.023);
 const ren=groupAt(g,37.0,56.0);const cylindrical=(x,z,r,h)=>{
  ucyl(ren,r,r,h,x,h/2,z,U.darkGlass,20);
  for(let row=3;row<h-1;row+=2.1){const ring=new T.Mesh(new T.TorusGeometry(r+.025,.065,5,20),U.steel);ring.rotation.x=Math.PI/2;ring.position.set(x,row,z);ren.add(ring);}
  for(let i=0;i<16;i++){const a=i*Math.PI*2/16;ucyl(ren,.035,.035,h,Math.cos(a)*r+x,h/2,Math.sin(a)*r+z,U.steel,5);}
  ucyl(ren,r+.1,r+.1,.50,x,h+.25,z,U.steel,20);
 };
 cylindrical(0,0,5.2,52);for(let x of [-7,7])for(let z of [-7,7])cylindrical(x,z,3.9,32+(z>0?2:0));box(ren,26,3,23,0,1.5,0,U.limestone);
 // Public street furniture, wayfinding signs, public plaza market stands.
 for(const [x,z] of [[-9,-9],[9,-9],[-9,8.6],[9.1,8.6],[-30,-8],[-30,3],[30,-8],[30,14.8],[-6,18],[6,19],[-6,30],[6.3,31]])layout.lamp(x,z,x<0?0:Math.PI);
 for(const [x,z] of [[-11,-12],[12,-10],[-31.5,9.5],[30.5,17.4],[-6.5,32.8],[12.6,32.7],[-30.3,-26.9],[30,-26.9]])layout.tree(x,z,.85);
 for(let x of [15.3,20.8,26.1]){
  const z=-.8;box(g,2.32,.12,1.60,x,1.03,z,mat.wood);box(g,2.45,.22,1.78,x,2.6,z,x===20.8?U.accent:U.green);
  for(let a of [-1,1])for(let b of [-1,1])box(g,.08,2.6,.08,x+a*1.08,1.3,z+b*.76,U.steel);
  coll(x,z,2.45,1.78,2.75);for(let i=0;i<3;i++)box(g,.36,.27,.44,x-.7+i*.65,1.23,z,mat.cardboard);
 }
 layout.sign('WOODWARD AVE',-6.0,-9.2,0);layout.sign('MICHIGAN AVE',-12.2,-6.6,Math.PI/2);layout.sign('CADILLAC SQUARE',13.0,3.7,0);layout.sign('JEFFERSON AVE',-6.0,34.6,0);
 for(const [x,z,c,rot] of [[-18,-.7,0x5e6a71,Math.PI/2],[28,1.7,0x936c51,Math.PI/2],[-2.6,-18,0x677d83,0],[2.6,20.3,0x717d69,0],[-19,27.1,0x735c58,Math.PI/2],[27,40.5,0x9b9b90,Math.PI/2]]){
  createCar(g,x,z,c,{rotation:rot});coll(x,z,rot?4.2:2.16,rot?2.16:4.2,1.63);
 }
 for(let i=0;i<7;i++){const x=-53+i*17;block(g,x,-49,13.6,9.9,18+(i*9)%24,{style:['glass','cream','brick','modern'][i%4]});}
  // Residents are fictional, and each stands near an unobstructed interaction ring.
 const outfit=[{skin:0x80573c,shirt:0x8d694d,pants:0x44525f},{skin:0xc39772,shirt:0x547c8e,pants:0x474c51},{skin:0x9c7759,shirt:0x937761,pants:0x575f61},{skin:0x704a36,shirt:0x658051,pants:0x4b555f}];
 const npcs=needs.map((n,i)=>{const npc=createCharacter(root,{...outfit[i],gender:i%2===0?"female":"male",hairStyle:["bob","buzz","long","locs"][i],sleeves:outfit[i].shirt,scale:1.02});npc.root.position.set(n.x+.83,0,n.z-.65);npc.root.rotation.y=Math.PI;return npc});
 const clerk=createCharacter(root,{gender:"female",hairStyle:"bun",skin:0xb88b62,shirt:0x5c707b,sleeves:0x5c707b,pants:0x414e54});clerk.root.position.set(15.25,0,26.8);clerk.root.rotation.y=0;npcs.push(clerk);
 const markers=[...needs,officeSpot].map(item=>{const color=item.id==='office'?0xffd57e:0xa9d6dc;const group=new T.Group();root.add(group);group.position.set(item.x,.12,item.z);
 const ring=new T.Mesh(new T.RingGeometry(.63,.77,36),new T.MeshBasicMaterial({color,side:T.DoubleSide,transparent:true,opacity:.96}));ring.rotation.x=-Math.PI/2;group.add(ring);
 const ring2=new T.Mesh(new T.RingGeometry(.23,.27,28),new T.MeshBasicMaterial({color,side:T.DoubleSide,transparent:true,opacity:.85}));ring2.position.y=1.46;ring2.rotation.x=-Math.PI/2;group.add(ring2);
 const diamond=new T.Mesh(new T.OctahedronGeometry(.19),new T.MeshBasicMaterial({color}));diamond.position.y=1.72;group.add(diamond);return {group,item,ring2,diamond};
 });
 const state={heard:new Set()};
 function sync(){for(const m of markers)m.group.visible=m.item.id==='office'?state.heard.size===needs.length:!state.heard.has(m.item.id);}
 function reset(){state.heard.clear();sync();}
 function hear(id){if(needs.some(n=>n.id===id))state.heard.add(id);sync();}
 function available(item){return item.id==='office'?state.heard.size===needs.length:!state.heard.has(item.id);}
 reset();
 return {staticGroup,obstacles,walls:[],bounds,mapFeatures:layout.mapFeatures,markers,spawn:{x:0,z:10.3},state,reset,hear,available,update(t){for(const n of npcs)n.animate(t,0)}};
}
