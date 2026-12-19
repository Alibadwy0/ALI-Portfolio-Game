// Original modular streets and architecture. The game uses compressed, handcrafted
// districts, not downloaded proprietary map imagery or building meshes.
import * as T from '../vendor/three.module.js';
import {box} from './world.js';
import {surface,makeTree,contactShadow} from './graphics.js';
const mats=new Map();
export function material(color,type=null,roughness=.88,opts={}){
 const k=[color,type,roughness,JSON.stringify(opts)].join(':');
 if(!mats.has(k)){let m=new T.MeshStandardMaterial({color,roughness});if(type)surface(m,type,opts);mats.set(k,m);}
 return mats.get(k);
}
export const U={
 grass:material(0x83975c,'grass',1,{strength:.7}),soil:material(0x79715a,'soil',1),
 concrete:material(0xc6c5bb,'concrete',.95,{strength:.65}),walk:material(0xc4bdb0,'concrete',.95,{strength:.68}),pavers:material(0xb39b81,'brick2',.95,{scale:1.5,strength:.62}),
 asphalt:material(0x55595d,'asphalt',.98,{strength:.65}),line:material(0xe8d6a8),white:material(0xf0eee4),
 steel:material(0x424e53,'steel',.6),glass:material(0x7693a0,null,.32),darkGlass:material(0x334c5b,null,.34),
 limestone:material(0xd2c3a8,'stone',.87,{strength:.60}),redBrick:material(0x9d5f49,'brick',1,{strength:.65,scale:2}),
 tanBrick:material(0xb09a83,'brick2',1,{strength:.60,scale:2}),roof:material(0x53585a,'shingles',1,{strength:.7}),
 wood:material(0x8e6b4e,'wood'),pine:material(0x60714c,'wood'),green:material(0x315c46),gold:material(0xc6a450),
 water:material(0x5c879b,null,.28),accent:material(0xb47556)
};
export function cylinder(g,top,bottom,h,x,y,z,m,segments=12){
 const obj=new T.Mesh(new T.CylinderGeometry(top,bottom,h,segments),m);obj.position.set(x,y,z);obj.castShadow=true;obj.receiveShadow=true;g.add(obj);return obj;
}
const labels=new Map();
export function plaque(g,txt,w,h,x,y,z,{rot=0,bg='#394b49',fg='#f6eed8',border=true}={}){
 const lines=Array.isArray(txt)?txt:[txt],key=JSON.stringify([lines,bg,fg,border]);
 if(!labels.has(key)){
  const c=document.createElement('canvas');c.width=768;c.height=192;const ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,c.width,c.height);
  if(border){ctx.strokeStyle=fg;ctx.lineWidth=5;ctx.strokeRect(8,8,752,176);}ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=fg;
  lines.forEach((line,i)=>{ctx.font=(lines.length===1?'bold 70px':i===0?'bold 55px':'28px')+' Arial';ctx.fillText(line,384,96+(i-(lines.length-1)/2)*65,720)});
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;labels.set(key,new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}));
 }
 const obj=new T.Mesh(new T.PlaneGeometry(w,h),labels.get(key));obj.position.set(x,y,z);obj.rotation.y=rot;g.add(obj);return obj;
}
export function groupAt(parent,x,z,rot=0){const g=new T.Group();g.position.set(x,0,z);g.rotation.y=rot;parent.add(g);return g;}
export function line(g,x1,z1,x2,z2,w=.09,m=U.white,y=.045){
 const len=Math.hypot(x2-x1,z2-z1);const ob=box(g,w,.009,len,(x1+x2)/2,y,(z1+z2)/2,m,false);ob.rotation.y=Math.atan2(x2-x1,z2-z1);return ob;
}
export function district(g,obstacles){
 const mapFeatures=[];
 const feature=(x,z,w,d,kind='pavement',rotation=0,label=null)=>{mapFeatures.push({x,z,w,d,kind,rotation,label});};
 const solid=(x,z,w,d,height=2)=>{obstacles.push({x,z,w,d,height});};
 function ground(x,z,w,d,m=U.grass,kind='grass',y=-.025,rot=0){const mesh=box(g,w,.04,d,x,y,z,m,false);mesh.rotation.y=rot;feature(x,z,w,d,kind,rot);return mesh;}
 function street(x,z,w,d,{name,rotation=0,sidewalk=1.6,lines=true}={}){
  const vertical=d>w,long=vertical?d:w,width=vertical?w:d;
  const r=groupAt(g,x,z,rotation+(vertical?0:Math.PI/2));
  box(r,width+sidewalk*2,.055,long,0,-.008,0,U.walk,false);box(r,width,.038,long,0,.007,0,U.asphalt,false);
  for(const s of [-1,1]){
   box(r,.13,.12,long,s*(width/2+.035),.035,0,U.concrete,false);
   for(let n=-long/2+1.7;n<long/2;n+=2.2)box(r,sidewalk-.17,.009,.025,s*(width/2+sidewalk/2),.024,n,U.steel,false);
  }
  if(lines)for(let n=-long/2+1.8;n<long/2-1;n+=3.8)box(r,.085,.009,1.75,0,.034,n,U.line,false);
  feature(x,z,w+(vertical?sidewalk*2:0),d+(vertical?0:sidewalk*2),'pavement',rotation);feature(x,z,w,d,'road',rotation,name);
  return r;
 }
 function crossing(x,z,w,d,rot=0){const k=groupAt(g,x,z,rot);for(let h=-d/2+.25;h<d/2;h+=.62)box(k,w,.012,.31,0,.055,h,U.white,false);}
 function shrub(x,z,size=.65){const el=new T.Mesh(new T.IcosahedronGeometry(size,1),material(0x687e48));el.scale.set(1,.64,1);el.position.set(x,size*.48,z);el.castShadow=true;g.add(el);}
 function tree(x,z,s=1){makeTree(g,x,z,s);solid(x,z,s*.53,s*.53,5*s);}
 function bench(x,z,rot=0){const k=groupAt(g,x,z,rot);for(let i=0;i<4;i++)box(k,2.08,.075,.125,0,.48,-.24+i*.15,U.wood);for(let i=0;i<3;i++)box(k,2.08,.105,.07,0,.71+i*.13,-.29,U.wood);for(let s of [-1,1]){box(k,.12,.47,.54,s*.77,.235,0,U.steel);box(k,.09,.55,.08,s*.77,.74,-.29,U.steel);}const turned=Math.abs(Math.sin(rot))>.5;solid(x,z,turned?.65:2.1,turned?2.1:.65,1.02);}
 function lamp(x,z,rot=0){const k=groupAt(g,x,z,rot);cylinder(k,.055,.125,3.65,0,1.825,0,U.steel,10);box(k,.85,.085,.09,.34,3.58,0,U.steel);box(k,.36,.12,.27,.68,3.52,0,U.steel);box(k,.28,.055,.20,.68,3.43,0,U.white,false);solid(x,z,.29,.29,3.7);}
 function sign(txt,x,z,rot=0){const k=groupAt(g,x,z,rot);cylinder(k,.045,.055,2.65,0,1.325,0,U.steel,8);box(k,2.5,.42,.07,0,2.67,0,U.green);plaque(k,txt,2.42,.38,0,2.67,.04,{bg:'#2d5c46',fg:'#fff9e4'});solid(x,z,.18,.18,2.9);}
 function planter(x,z,w,d){box(g,w,.42,d,x,.21,z,U.limestone);box(g,w-.17,.04,d-.17,x,.435,z,U.soil,false);for(let i=0;i<Math.max(2,Math.floor(w));i++)shrub(x-w/2+.38+i*(w-.76)/Math.max(1,Math.floor(w)-1),z,.44);solid(x,z,w,d,.46);}
 return {mapFeatures,feature,solid,ground,street,crossing,tree,bench,lamp,sign,planter,shrub};
}
const styles={
 brick:{wall:'#a16850',mortar:'#755041',frame:'#bba58a',glass:'#526873',base:U.redBrick,trim:U.limestone},
 cream:{wall:'#cfbda2',mortar:'#ae9e87',frame:'#eee0c8',glass:'#445762',base:U.limestone,trim:U.limestone},
 modern:{wall:'#9a9992',mortar:'#777f82',frame:'#b6b9b3',glass:'#668591',base:material(0x9b9f9b,'concrete'),trim:U.steel},
 glass:{wall:'#527585',mortar:'#2e4957',frame:'#899ca3',glass:'#467082',base:U.darkGlass,trim:U.steel},
 school:{wall:'#b48a7c',mortar:'#9c7062',frame:'#ede1d1',glass:'#7899a4',base:U.redBrick,trim:U.limestone},
 hospital:{wall:'#ebdfcf',mortar:'#c6bcb0',frame:'#d1dfe2',glass:'#4d809d',base:U.limestone,trim:U.steel},
 deco:{wall:'#b18d61',mortar:'#876b4d',frame:'#dfbb80',glass:'#375260',base:material(0xb18d61,'stone'),trim:U.limestone}
};
const facadeCache=new Map();
function facadeMat(style,nx,ny){
 const key=style+':'+nx+':'+ny;if(facadeCache.has(key))return facadeCache.get(key);
 const s=styles[style],c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d');
 ctx.fillStyle=s.wall;ctx.fillRect(0,0,256,256);
 for(let row=0;row<13;row++){ctx.strokeStyle=s.mortar;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,row*20);ctx.lineTo(256,row*20);ctx.stroke();for(let j=-1;j<4;j++){const x=j*85+row%2*42;ctx.fillStyle=s.mortar;ctx.fillRect(x,row*20,1,20);}}
 const x=style==='glass'?12:38,y=style==='glass'?15:35,w=256-2*x,h=style==='glass'?218:170;
 ctx.fillStyle='#0005';ctx.fillRect(x-6,y-7,w+16,h+17);ctx.fillStyle=s.frame;ctx.fillRect(x,y,w,h);
 ctx.fillStyle='#2c3f49';ctx.fillRect(x+5,y+5,w-10,h-10);
 const gr=ctx.createLinearGradient(x,y,x+w,y+h);gr.addColorStop(0,s.glass);gr.addColorStop(.52,'#80969d');gr.addColorStop(.54,'#586c75');gr.addColorStop(1,'#263e4b');ctx.fillStyle=gr;ctx.fillRect(x+9,y+9,w-18,h-18);
 ctx.fillStyle=s.frame;ctx.fillRect(125,y+4,6,h-8);ctx.fillRect(x+6,y+h*.55,w-12,5);ctx.fillStyle='#c4c8c36a';ctx.fillRect(x+13,y+13,(w-24)*.35,h*.42);ctx.fillStyle='#0003';ctx.fillRect(0,239,256,17);ctx.fillStyle=s.frame;ctx.fillRect(0,238,256,4);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(nx,ny);tex.anisotropy=4;
 const m=new T.MeshStandardMaterial({map:tex,roughness:.77});facadeCache.set(key,m);return m;
}
function facadePanel(g,w,h,x,y,z,rot,style,floor=2.8){
 const nx=Math.max(1,Math.round(w/2.15)),ny=Math.max(1,Math.round(h/floor));
 const obj=new T.Mesh(new T.PlaneGeometry(w,h),facadeMat(style,nx,ny));obj.position.set(x,y,z);obj.rotation.y=rot;obj.receiveShadow=true;g.add(obj);
}
// Multiple floors use a baked architectural facade, relieved at the corners
// and cornice. Each block has readable entrances rather than featureless cubes.
export function building(g,x,z,w,d,h,{style='brick',name='',sub='',front=0,groundFloor=3.1,rot=0,roof=true}={}){
 const s=styles[style],k=groupAt(g,x,z,rot);const crown=style==='deco'?.55:.23;
 box(k,w,h,d,0,h/2,0,s.base);
 const top=Math.max(1,h-groundFloor-crown);
 for(const [fx,fz,angle,width] of [[0,d/2+.016,0,w],[0,-d/2-.016,Math.PI,w],[w/2+.016,0,Math.PI/2,d],[-w/2-.016,0,-Math.PI/2,d]]){
  facadePanel(k,width-.22,top,fx,groundFloor+top/2,fz,angle,style);
  const side=groupAt(k,fx,fz,angle);
  for(let off=-width/2+1;off<width/2-.7;off+=2.45){
   box(side,1.72,2.12,.06,off,1.65,.025,s.trim);box(side,1.52,1.91,.08,off,1.65,.07,U.darkGlass);
   box(side,.055,1.92,.10,off,1.65,.11,s.trim);box(side,1.54,.06,.11,off,2.15,.11,s.trim);
  }
  box(side,width,.17,.14,0,groundFloor,.04,s.trim);
 }
 for(let side of [-1,1])for(let dz of [-1,1])box(k,.23,h,.23,side*(w/2-.04),h/2,dz*(d/2-.04),s.trim);
 if(roof){box(k,w+.38,crown,d+.38,0,h+crown/2,0,s.trim);box(k,w*.29,.95,d*.33,w*.19,h+.62,-d*.19,U.roof);}
 const f=groupAt(k,0,0,front);const depth=Math.abs(Math.sin(front))>.5?w:d;
 box(f,3.1,2.7,.13,0,1.35,depth/2+.09,s.trim);for(const side of [-1,1])box(f,1.30,2.47,.06,side*.69,1.29,depth/2+.18,U.darkGlass);
 box(f,3.6,.18,1.03,0,2.76,depth/2+.42,s.trim);box(f,3.4,.095,1.25,0,.05,depth/2+.60,U.concrete,false);
 if(name){box(f,Math.min(w-1,6.5),.63,.13,0,groundFloor+.46,depth/2+.09,s.trim);plaque(f,sub?[name,sub]:name,Math.min(w-1.15,6.34),.56,0,groundFloor+.46,depth/2+.17,{bg:style==='glass'?'#305261':'#344c43'});}
 return k;
}
function gable(g,w,d,y,roofHeight,mat,wall){
 const shape=new T.Shape();shape.moveTo(-w/2,0);shape.lineTo(w/2,0);shape.lineTo(0,roofHeight);shape.closePath();
 const geom=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false});const end=new T.Mesh(geom,wall);end.position.set(0,y,-d/2);end.castShadow=true;end.receiveShadow=true;g.add(end);
 const run=w/2+.24,slope=Math.atan2(roofHeight, w/2),length=run/Math.cos(slope);
 for(const s of [-1,1]){const r=box(g,length,.16,d+.51,s*run/2,y+roofHeight-Math.tan(slope)*run/2+.08,0,mat);r.rotation.z=-s*slope;}
}
export function residence(g,x,z,w,d,{rot=0,kind=0,paint=0x9a664e,roof=0x55565b}={}){
 const k=groupAt(g,x,z,rot),h=kind===1?3.0:kind===2?4.8:3.7;const wall=material(paint,kind===2?'plaster':'brick',.96,{strength:.7,scale:1.7}),roofM=material(roof,'shingles',.99,{strength:.65});
 box(k,w,h,d,0,h/2,0,wall);gable(k,w,d,h,kind===1?1.95:2.35,roofM,wall);
 box(k,w+.12,.22,d+.1,0,.27,0,U.limestone);
 const front=d/2;const porchX=kind===2?0:-w*.19,porchW=kind===2?w-.5:3.0;
 box(k,porchW,.21,1.24,porchX,.105,front+.62,U.concrete);box(k,porchW+.22,.13,1.42,porchX,2.54,front+.62,roofM);
 for(let s of [-1,1])box(k,.14,2.44,.15,porchX+s*(porchW/2-.16),1.29,front+1.1,U.limestone);
 box(k,1.39,2.27,.085,porchX,1.17,front+.04,U.limestone);box(k,1.12,2.07,.09,porchX,1.15,front+.10,material(0x536152,'wood'));box(k,.075,.075,.075,porchX+.43,1.10,front+.18,U.gold);
 const win=(px,py,pz,rot=0,w=1.2,h=1.18)=>{const q=groupAt(k,px,pz,rot);box(q,w+.21,h+.16,.09,0,py,0,U.limestone);box(q,w,h,.075,0,py,.06,U.darkGlass);box(q,.055,h,.08,0,py,.11,U.limestone);box(q,w,.055,.085,0,py,.12,U.limestone);box(q,w+.3,.085,.18,0,py-h/2-.06,.09,U.limestone);};
 win(w*.25,1.57,front+.035,0,kind===1?1.72:1.4,1.4);
 if(kind===2)for(let xx of [-w*.28,0,w*.28])win(xx,3.66,front+.04);else win(0,h+.75,front+.03,0,.88,.91);
 for(const s of [-1,1]){win(s*(w/2+.03),1.7,-d*.18,s*Math.PI/2);win(s*(w/2+.03),1.7,d*.21,s*Math.PI/2);if(kind===2)win(s*(w/2+.03),3.6,0,s*Math.PI/2);}
 box(k,.65,2.25,.7,w*.34,h+.85,-d*.27,U.redBrick);box(k,.81,.16,.86,w*.34,h+2.0,-d*.27,U.limestone);
 return {group:k,height:h+2.4,porchX,porchW};
}
export function fountain(g,x,z,r=3){
 cylinder(g,r+.24,r+.30,.32,x,.16,z,U.limestone,40);cylinder(g,r,r,.055,x,.343,z,U.water,40);
 cylinder(g,.50,.74,.85,x,.52,z,U.limestone,18);cylinder(g,.97,.64,.18,x,1.0,z,U.limestone,24);
 const jet=new T.Mesh(new T.CylinderGeometry(.045,.075,1.35,7),new T.MeshStandardMaterial({color:0xb8dceb,transparent:true,opacity:.65,roughness:.2}));jet.position.set(x,1.72,z);g.add(jet);
 const rim=new T.Mesh(new T.TorusGeometry(r,.12,6,48),U.limestone);rim.rotation.x=Math.PI/2;rim.position.set(x,.37,z);g.add(rim);
}
export function oldMain(g,x,z,{rotation=0}={}){
 const k=groupAt(g,x,z,rotation);
 building(k,0,0,23,12,11.2,{style:'cream',groundFloor:2.7,roof:false});
 for(const side of [-1,1]){
  building(k,side*9.0,2.0,6.0,13.5,12.1,{style:'cream',roof:false,groundFloor:2.8});
  const t=groupAt(k,side*9.0,2.0);gable(t,6.5,14,12.1,3.1,U.roof,U.limestone);
 }
 const tower=groupAt(k,0,4.15);building(tower,0,0,5.1,5.3,19.5,{style:'cream',roof:false,groundFloor:2.8});
 for(let side of [-1,1]){box(tower,.5,14,.5,side*2.45,13.7,2.7,U.limestone);}
 const cap=new T.Mesh(new T.ConeGeometry(3.9,3.8,4,1,false,Math.PI/4),U.roof);cap.position.y=21.3;cap.castShadow=true;tower.add(cap);
 const clock=new T.Mesh(new T.CircleGeometry(.98,32),new T.MeshBasicMaterial({color:0xf2e7d5}));clock.position.set(0,17.8,2.698);tower.add(clock);
 for(let i=0;i<12;i++){const a=i*Math.PI/6;const tick=box(tower,.035,.14,.04,Math.sin(a)*.79,17.8+Math.cos(a)*.79,2.73,U.steel,false);tick.rotation.z=-a;}
 box(tower,.065,.55,.045,0,18.04,2.75,U.steel,false).rotation.z=-.7;box(tower,.38,.065,.045,.16,17.8,2.76,U.steel,false);
 plaque(k,'OLD MAIN',4.4,.57,0,3.6,6.75,{bg:'#ded0b6',fg:'#504537'});return k;
}
