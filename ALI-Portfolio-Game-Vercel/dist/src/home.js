import {createCar} from './vehicles.js';
import {createBoardModel} from './skateboard.js';
import * as T from '../vendor/three.module.js';
import {box} from './world.js';
import {spots} from './portfolio.js';
import {surface,decoratePalette,makeTree,contactShadow} from './graphics.js';
const M=color=>new T.MeshStandardMaterial({color,roughness:.86});
const m={grass:M(0x718658),grass2:M(0x89975e),road:M(0x515b61),pave:M(0xc1b5a0),wall:M(0xe5d6b9),trim:M(0xf2e3c6),wood:M(0x98714e),wood2:M(0xb08a61),wood3:M(0x9f7959),dark:M(0x3f4b43),green:M(0x486657),blue:M(0x537178),grey:M(0x7a8c91),orange:M(0xb37541),paper:M(0xf0e6d0),glass:M(0x79aab6),screen:M(0x263a42),brick:M(0x976751),roof:M(0x525a59),leaf:M(0x567340),floor:M(0xffffff),carpet:M(0x776b58),linen:M(0xc7b9a2),cushion:M(0x59645a),lamp:M(0xe4cda4),black:M(0x272d2c),earth:M(0x78634c),bronze:M(0x777265),brick2:M(0xaf8d73),cream:M(0xd1c4ae),curtain:M(0x81796e)};
decoratePalette(m,[['floor','floorboards',{natural:true,scale:1.9}],['grass grass2','grass',{natural:true}],['road','asphalt',{natural:true}],['pave','concrete',{natural:true,strength:.9}],['wall cream','plaster',{strength:.7,wall:true}],['wood wood2 wood3','wood',{strength:.88}],['green cushion linen curtain','fabric',{strength:.86}],['carpet','carpet',{natural:true}],['brick brick2','brick',{strength:.88}],['roof','shingles',{natural:true}],['earth','soil'],['grey bronze','steel',{strength:.35}],['paper','paper',{strength:.3}]]);
export function buildHome(root){
 const staticGroup=new T.Group();root.add(staticGroup);const g=staticGroup,obstacles=[];
 const b=(w,h,d,x,y,z,mat,shadow=true)=>box(g,w,h,d,x,y,z,mat,shadow);
 const coll=(x,z,w,d,height=1)=>obstacles.push({x,z,w,d,height});
 function cyl(r1,r2,h,x,y,z,mat,n=10){const o=new T.Mesh(new T.CylinderGeometry(r1,r2,h,n),mat);o.position.set(x,y,z);o.castShadow=true;g.add(o);return o;}
 function sign(lines,w,h,x,y,z,bg='#344b43',fg='#e4d9b9',rot=0){const c=document.createElement('canvas');c.width=512;c.height=256;const ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,512,256);ctx.strokeStyle=fg;ctx.lineWidth=3;ctx.strokeRect(10,10,492,236);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=fg;lines.forEach((l,i)=>{ctx.font=(i?'26px':'bold 40px')+' Arial';ctx.fillText(l,256,128+(i-(lines.length-1)/2)*49,474)});const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const p=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}));p.position.set(x,y,z);p.rotation.y=rot;g.add(p);return p;}
 function table(x,z,w,d,h=.95){b(w,.12,d,x,h,z,m.wood2);for(const u of [-1,1])for(const v of [-1,1])b(.12,h,.12,x+u*(w/2-.15),h/2,z+v*(d/2-.13),m.wood);coll(x,z,w,d,h);}
 function window(x,y,z,w=1.5,h=1.3){b(w+.15,h+.15,.10,x,y,z,m.trim);b(w,h,.12,x,y,z+.04,m.glass);b(.06,h,.14,x,y,z+.08,m.trim);b(w,.06,.14,x,y,z+.08,m.trim);}
 function tree(x,z,scale=1){makeTree(g,x,z,scale);coll(x,z,.48,.48,3);}
 function roundBox(w,h,d,x,y,z,mat,r=.065){
  r=Math.min(r,w/4,h/3,d/4);const shape=new T.Shape();const a=w/2-r,c=h/2-r;
  shape.moveTo(-a,-c);shape.lineTo(a,-c);shape.lineTo(a,c);shape.lineTo(-a,c);shape.closePath();
  const geo=new T.ExtrudeGeometry(shape,{depth:d-2*r,bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:2,steps:1,curveSegments:1});
  geo.translate(0,0,-d/2+r);const mesh=new T.Mesh(geo,mat);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;g.add(mesh);return mesh;
 }
 function line(a,c,r,material){const v=new T.Vector3().subVectors(c,a),mesh=new T.Mesh(new T.CylinderGeometry(r,r,v.length(),7),material);mesh.position.copy(a).add(c).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());mesh.castShadow=true;g.add(mesh);return mesh;}
 function plant(x,z,size=1){
  cyl(.24*size,.19*size,.38*size,x,.19*size,z,m.earth);cyl(.21*size,.21*size,.022,x,.385*size,z,m.black);
  const leaf=new T.MeshStandardMaterial({color:0x435e3d,roughness:.88,side:T.DoubleSide});for(let i=0;i<10;i++){let a=i*2.4,h=size*(.52+(i%4)*.17);let end=new T.Vector3(x+Math.cos(a)*.3*size,h,z+Math.sin(a)*.3*size);line(new T.Vector3(x,.37*size,z),end,.012,leaf);
  let mesh=new T.Mesh(new T.SphereGeometry(.19*size,6,5),leaf);mesh.scale.set(.7,1.55,.23);mesh.position.copy(end);mesh.rotation.set(Math.sin(a)*.85,a,Math.cos(a)*.8);g.add(mesh);mesh.castShadow=true;}
 }
 function lightFixture(x,z,height=2.0){cyl(.19,.23,.045,x,.04,z,m.black);cyl(.025,.035,height-.25,x,(height-.25)/2,z,m.bronze);let shade=cyl(.18,.34,.35,x,height,z,m.lamp,18);shade.material=m.lamp;const bulb=new T.PointLight(0xffc27f,11,5,2);bulb.position.set(x,height-.15,z);root.add(bulb);}
 function framedCanvas(draw,w,h,x,y,z){
  const c=document.createElement('canvas');c.width=512;c.height=384;const ctx=c.getContext('2d');draw(ctx,512,384);
  b(w+.13,h+.13,.12,x,y,z-.06,m.wood3);const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:texture,roughness:.8}));mesh.position.set(x,y,z+.008);g.add(mesh);
 }
 function cityHouse(x,z,w,d,mat,face=1,style=0){
  let h=4.4+(style%3)*.33,roofH=1.55+(style%2)*.4;
  b(w,.31,d,x,.155,z,m.cream);b(w,h,d,x,h/2+.2,z,mat);b(w+.3,.17,d+.3,x,h+.18,z,m.trim);
  const slope=Math.hypot(w/2+.3,roofH),angle=Math.atan2(roofH,w/2+.3);
  for(let side of [-1,1]){const r=b(slope,.16,d+.65,x+side*(w/2+.3)/2,h+.18+roofH/2,z,m.roof);r.rotation.z=-side*angle;}
  // Triangular masonry gable joins the angled roof.
  const v=new Float32Array([-w/2,0,0,w/2,0,0,0,roofH,0]);for(const f of [-1,1]){let geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(v,3));geo.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,.5,1],2));geo.computeVertexNormals();let mm=surface(mat.clone(),'brick',{strength:.85});mm.side=T.DoubleSide;const mmsh=new T.Mesh(geo,mm);mmsh.position.set(x,h+.26,z+f*d/2);mmsh.castShadow=true;g.add(mmsh);}
  const front=z+face*(d/2+.065);
  for(let y of [1.55,3.45])for(let dx of [-w*.29,w*.29]){
   if(face===1)window(x+dx,y,front,1.24,1.38);
   else{b(1.40,1.54,.11,x+dx,y,front,m.trim);b(1.21,1.36,.14,x+dx,y,front-.045,m.screen);b(.06,1.38,.18,x+dx,y,front-.08,m.trim);b(1.26,.06,.18,x+dx,y,front-.08,m.trim);}
   b(1.6,.12,.22,x+dx,y-.78,front,m.cream);
  }
  const doorZ=front+face*.09;b(1.22,2.16,.16,x,1.22,doorZ,m.dark);b(.88,1.36,.06,x,1.38,doorZ+face*.09,m.wood2);b(.09,.06,.08,x+.38,1.1,doorZ+face*.16,m.bronze);
  b(2.75,.22,1.5,x,.11,front+face*.69,m.pave);b(2.85,.12,1.65,x,2.68,front+face*.63,m.roof);
  for(let side of [-1,1])b(.14,2.6,.14,x+side*1.2,1.36,front+face*1.25,m.trim);
  for(let q=0;q<3;q++)b(2.6-q*.18,.12,.36,x,.06+q*.05,front+face*(1.6-q*.33),m.pave);
  for(let side of [-1,1]){b(.16,1.3,1.3,x+side*1.27,.77,front+face*.66,m.trim);}
  b(.66,1.23,.55,x+w*.28,h+roofH*.75,z-d*.2,m.brick);b(.84,.12,.72,x+w*.28,h+roofH*.75+.66,z-d*.2,m.cream);
 }
 b(100,.15,100,0,-.12,0,m.grass,false);
 b(16,.16,13,0,-.025,-4.3,m.floor,false);
 // Real opening for broad window. Interior baseboards + wall trim.
 b(5.45,3.65,.23,-5.28,1.825,-10.8,m.wall);b(6.1,3.65,.23,4.95,1.825,-10.8,m.wall);
 b(4.45,1.32,.23,-.35,.66,-10.8,m.wall);b(4.45,.56,.23,-.35,3.37,-10.8,m.wall);
 b(.22,3.65,13,-8,1.825,-4.3,m.wall);b(.22,3.65,13,8,1.825,-4.3,m.wall);
 coll(0,-10.8,16,.25,3.65);coll(-8,-4.3,.24,13,3.65);coll(8,-4.3,.24,13,3.65);
 b(16,.18,.13,0,.14,-10.62,m.trim);b(16,.16,.25,0,3.64,-10.8,m.trim);
 for(const side of [-1,1]){b(.12,.16,13,side*7.86,.14,-4.3,m.trim);b(.23,.15,13,side*7.94,3.58,-4.3,m.trim);}
 b(4.65,.13,.38,-.35,1.37,-10.59,m.wood2);
 for(let x of [-2.55,-1.1,.38,1.85])b(.11,1.84,.18,x,2.23,-10.65,m.trim);
 b(4.5,.1,.18,-.35,3.14,-10.65,m.trim);b(4.5,.075,.15,-.35,2.25,-10.60,m.trim);
 // Sheer tinted glass and curtain folds at either edge.
 let glass=new T.MeshStandardMaterial({color:0xbad0d6,transparent:true,opacity:.12,roughness:.18,metalness:.1,side:T.DoubleSide});
 b(4.4,1.77,.025,-.35,2.23,-10.77,glass,false);
 cyl(.035,.035,5.15,-.35,3.29,-10.38,m.bronze).rotation.z=Math.PI/2;
 for(let side of [-1,1])for(let j=0;j<8;j++){let x=-.35+side*(1.73+j*.08);roundBox(.095,1.91,.08,x,2.23,-10.36+Math.sin(j*1.5)*.045,m.curtain,.02);}
 // Distant buildings beyond the window.
 for(let j=0;j<7;j++){let x=-28+j*9;cityHouse(x,-21-(j%2)*3,6.5,5.9,j%2?m.brick:m.brick2,1,j);tree(x+4,-17-(j%2)*2,.75);}
 // Wall art: understated original typographic poster.
 framedCanvas((c,w,h)=>{c.fillStyle='#d2c3a5';c.fillRect(0,0,w,h);c.fillStyle='#2d413f';c.fillRect(25,25,w-50,h-50);c.fillStyle='#d9c39b';c.font='bold 58px Georgia';c.textAlign='center';c.fillText('DETROIT',w/2,132);c.font='italic 31px Georgia';c.fillText('The story continues.',w/2,185);c.strokeStyle='#d9c39b';c.lineWidth=3;c.beginPath();c.moveTo(90,230);c.lineTo(430,230);c.stroke();c.fillStyle='#d9c39b';c.font='18px Arial';c.fillText('HOME  •  FAMILY  •  FUTURE',w/2,275);},2.25,1.52,-5.7,2.72,-10.61);
 // Workstation and résumé.
 table(-5.5,-9.25,3.3,1.15);
 b(.75,.73,.92,-6.65,.46,-9.25,m.wood3);for(let j=0;j<3;j++){b(.67,.18,.035,-6.65,.23+j*.24,-8.76,m.wood2);b(.21,.035,.04,-6.65,.23+j*.24,-8.73,m.bronze);}
 roundBox(.42,.56,.74,-4.12,.37,-9.31,m.black,.035);for(let i=0;i<6;i++)b(.28,.023,.016,-4.12,.28+i*.04,-8.93,m.grey);b(.04,.04,.02,-4.12,.59,-8.91,m.green);
 b(.89,.045,.36,-5.5,1.03,-8.93,m.black);for(let i=0;i<12;i++)for(let j=0;j<4;j++)b(.057,.011,.052,-5.88+i*.069,1.06,-9.04+j*.073,m.grey,false);
 b(.14,.035,.21,-4.85,1.035,-8.95,m.dark);cyl(.12,.14,.04,-6.85,1.05,-9.36,m.bronze);line(new T.Vector3(-6.85,1.07,-9.36),new T.Vector3(-6.7,1.65,-9.44),.025,m.bronze);let deskShade=cyl(.065,.19,.18,-6.56,1.61,-9.36,m.lamp);deskShade.rotation.z=-.4;
 const deskLight=new T.PointLight(0xffce98,5,2.8,2);deskLight.position.set(-6.56,1.51,-9.27);root.add(deskLight);b(1.6,.93,.13,-5.5,1.62,-9.56,m.dark);sign(['ALI / PROJECTS','BUILD • LEARN • CREATE'],1.4,.76,-5.5,1.62,-9.47,'#243b42','#9fd4bd');b(.5,.08,.4,-5.5,1.05,-9.4,m.dark);b(.85,.04,.28,-5.5,1.03,-8.92,m.dark);
 table(-1.4,-9.45,2.3,1.03);b(.52,.025,.7,-1.4,1.035,-9.3,m.paper);for(let i=0;i<6;i++)b(.36,.008,.022,-1.4,1.052,-9.55+i*.08,m.dark,false);b(.25,.085,.36,-.65,1.06,-9.4,m.green);
 // Wall hanging with illustrated map, small pinned destinations, work bench.
 framedCanvas((c,w,h)=>{c.fillStyle='#8d9d98';c.fillRect(0,0,w,h);c.strokeStyle='#e4d5b363';c.lineWidth=1;for(let x=0;x<w;x+=48){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke();}for(let y=0;y<h;y+=48){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();}c.fillStyle='#d9c5a0';let land=[[[22,75],[77,40],[140,52],[182,86],[145,119],[122,170],[82,159],[55,116]],[[135,172],[186,178],[205,211],[181,278],[160,333],[135,294],[127,245]],[[223,79],[267,47],[323,48],[367,72],[430,68],[483,115],[465,158],[407,169],[380,216],[340,186],[316,134],[278,142],[248,123]],[[246,142],[300,155],[327,205],[305,279],[275,308],[250,247],[232,190]],[[398,263],[455,245],[486,278],[459,316],[411,306]]];for(const poly of land){c.beginPath();poly.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();}c.fillStyle='#ae5b3c';for(const [x,y,t] of [[115,100,'DETROIT'],[296,181,'EGYPT']]){c.beginPath();c.arc(x,y,6,0,Math.PI*2);c.fill();c.font='bold 14px Arial';c.fillText(t,x+9,y-8);}c.fillStyle='#3b4b48';c.font='15px Georgia';c.fillText('Places that shape us',18,h-16);},3.35,2.0,4.9,2.08,-10.60);
 b(3.75,.11,.35,4.9,.80,-10.42,m.wood);for(let i=0;i<7;i++)b(.16,.3+(i%3)*.09,.27,3.5+i*.22,1.01,-10.36,[m.blue,m.wood2,m.paper,m.green][i%4]);
 // Bookshelf and cushions.
 b(1.15,2.75,2.8,-7.0,1.375,-4.1,m.wood);coll(-7,-4.1,1.15,2.8,2.75);
 for(let y of [.38,.99,1.60,2.21]){b(1.3,.09,2.75,-6.85,y,-4.1,m.wood2);for(let j=0;j<10;j++){let h=.27+(j%4)*.06;let zz=-5.25+j*.24;b(.22,h,.20,-6.35,y+h/2+.048,zz,[m.green,m.orange,m.blue,m.paper,m.wood3][(j+Math.round(y*10))%5]);b(.235,.026,.19,-6.32,y+h*.76,zz,m.paper,false);}}
 b(1.24,.12,2.9,-6.96,2.77,-4.1,m.wood2);b(1.24,.13,2.9,-6.96,.09,-4.1,m.wood3);
 // Textured rug, proper upholstery, individual back & seat cushions, throw pillows.
 b(4.7,.035,4.5,2.35,.071,-4.1,m.carpet,false);
 for(let dx of [-2.18,2.18])b(.055,.012,4.28,2.35+dx,.101,-4.1,m.linen,false);
 for(let dz of [-2.02,2.02])b(4.42,.012,.066,2.35,.102,-4.1+dz,m.linen,false);
 contactShadow(g,1.8,-4.2,3.8,1.85,.108,.72);
 roundBox(2.96,.40,1.2,1.8,.34,-4.2,m.green,.09);roundBox(2.85,.72,.27,1.8,.91,-4.74,m.green,.09);
 for(let i=0;i<3;i++){let x=.93+i*.87;roundBox(.83,.18,.81,x,.61,-4.07,m.cushion,.078);roundBox(.82,.52,.24,x,.95,-4.59,m.cushion,.07);}
 for(const x of [.39,3.21]){roundBox(.29,.50,1.23,x,.63,-4.2,m.green,.08);for(const z of [-4.62,-3.79])b(.12,.15,.12,x,.11,z,m.wood3);}
 let pillow=roundBox(.48,.43,.22,.94,1.03,-4.43,m.linen,.08);pillow.rotation.z=-.19;
 pillow=roundBox(.48,.43,.22,2.67,1.03,-4.43,m.wood2,.08);pillow.rotation.z=.22;coll(1.8,-4.2,3.1,1.25,1.3);
 // TV console with narrow legs, cabinet doors, older television.
 table(7,-4.1,1.33,2.65,.69);b(1.16,.41,2.40,7,.46,-4.1,m.wood3);b(.035,.38,2.3,6.39,.46,-4.1,m.wood2);
 for(const z of [-4.79,-4.1,-3.41]){b(.05,.31,.64,6.35,.48,z,m.wood);b(.06,.035,.18,6.31,.48,z,m.bronze);}
 roundBox(.23,1.17,1.96,7.28,1.32,-4.1,m.black,.05);sign(['ALI','VIDEO JOURNAL'],1.69,.89,7.14,1.33,-4.1,'#202b31','#c9af7c',-Math.PI/2);b(.47,.055,.62,7.2,.76,-4.1,m.black);
 table(-6.9,.1,1.25,1.65,.78);b(.58,.085,.8,-6.68,.87,.1,m.blue);b(.52,.014,.69,-6.68,.92,.1,m.paper);
 table(6.9,.1,1.25,1.65,.78);b(.28,.065,.53,6.62,.87,.1,m.dark);b(.23,.01,.45,6.62,.91,.1,m.glass);
 lightFixture(4.15,-4.92,1.88);plant(-7.12,-7.03,.95);plant(7.14,-7.3,.85);plant(-6.96,1.38,.78);
 // Surface contact shading beneath low furniture.
 for(const [x,z,w,d] of [[-5.5,-9.25,3.9,1.6],[-1.4,-9.45,2.8,1.5],[-7,-4.1,1.9,3.45],[7,-4.1,1.9,3.15],[-6.9,.1,1.7,2.0],[6.9,.1,1.7,2.0]])contactShadow(g,x,z,w,d,.059,.75);
 // The roof and front facade are camera-aware cutaway groups so the room
 // reads as a real interior without the camera ever hiding the player.
 const ceiling=new T.Group(),frontWall=new T.Group();root.add(ceiling,frontWall);
 box(ceiling,16.22,.21,13.16,0,3.72,-4.3,m.cream,true);
 box(ceiling,16.40,.21,13.35,0,3.91,-4.3,m.roof,true);
 for(const x of [-4.8,4.8]){box(frontWall,6.4,3.58,.23,x,1.79,2.22,m.wall);box(frontWall,6.4,.14,.13,x,.14,2.08,m.trim);coll(x,2.22,6.4,.23,3.58);}
 box(frontWall,3.2,.80,.22,0,3.18,2.22,m.wall);box(frontWall,3.3,.13,.32,0,2.81,2.22,m.wood2);
 for(const x of [-1.57,1.57])box(frontWall,.13,2.81,.31,x,1.41,2.22,m.wood2);
 for(const x of [-3.9,3.9]){let lamp=new T.PointLight(0xffe3bd,13,10,2);lamp.position.set(x,3.35,-5.5);root.add(lamp);box(ceiling,.76,.12,.76,x,3.49,-5.5,m.lamp,false);}
 // Open front door and neighborhood.
 b(6.5,.16,.25,-4.75,.15,2.2,m.trim);b(6.5,.16,.25,4.75,.15,2.2,m.trim);
 for(const x of [-1.55,1.55])b(.18,.98,.23,x,.49,2.2,m.wood);
 b(4,.08,5.7,0,.015,4.95,m.pave,false);b(44,.07,5.6,0,-.015,11,m.road,false);b(44,.1,1.7,0,.02,7.3,m.pave,false);b(44,.1,1.5,0,.02,14.55,m.pave,false);
 for(let x=-21;x<22;x+=3)b(1.45,.015,.10,x,.031,11,m.paper,false);
 for(let i=0;i<7;i++)b(2.45,.012,.28,0,.037,8.65+i*.71,m.paper,false);
 // A believable block instead of isolated boxes: porches, window trim, sloped
 // roofs, sidewalk joints, power lines and more houses across the street.
 for(let x of [-15,15]){cityHouse(x,-2.2,7.0,5.4,x<0?m.brick:m.brick2,1,x<0?1:2);coll(x,-2.2,7,5.4,4.6);tree(x-1,5.2,.90);}
 for(let i=0;i<7;i++){let x=-32+i*10.7;cityHouse(x,21.9+(i%2)*1.0,7.1,5.8,i%3===0?m.brick2:m.brick,-1,i);if(i%2===0)tree(x+4,16.95,.94);b(2.1,.065,5.4,x,.01,16.75,m.pave,false);}
 for(let x=-20;x<21;x+=1.7)for(let z of [7.3,14.55])b(.025,.013,1.67,x,.077,z,m.grey,false);
 for(const x of [-17,-10,10,17])tree(x,15.9,.82);
 // Sidewalk posts and overhead utility wiring.
 for(const x of [-19,0,19]){cyl(.085,.14,6.6,x,3.3,15.7,m.wood3,8);b(1.3,.12,.15,x,6.27,15.7,m.wood3);for(const dx of [-.5,.5]){cyl(.075,.075,.13,x+dx,6.41,15.7,m.cream);}}
 for(let i=0;i<2;i++)for(const side of [-1,1]){let start=-19+i*19;for(let j=0;j<7;j++){let a=j/7,c=(j+1)/7;line(new T.Vector3(start+a*19+side*.5,6.39-Math.sin(a*Math.PI)*.65,15.7),new T.Vector3(start+c*19+side*.5,6.39-Math.sin(c*Math.PI)*.65,15.7),.012,m.black);}}
 // Far skyline visible behind the neighborhood, softly fading into the fog.
 for(let i=0;i<14;i++){const x=-68+i*10,h=5+(i*7%11)*1.1,z=43+(i%3)*4;b(7.1,h,6.0,x,h/2,z,i%2?m.brick2:m.cream,false);for(let y=2;y<h-.7;y+=2.1)for(let j=-1;j<=1;j++)b(.81,1.1,.025,x+j*2,y,z-3.03,m.screen,false);}
 // Parked cars with panel lines, wheel wells and glass.
 for(const [x,z,c,w] of [[-10,9.5,0x456077,false],[11.8,12.65,0x733d36,true]]){createCar(g,x,z,c,{rotation:Math.PI/2,wagon:w});coll(x,z,4.2,2.14,1.65);}
 // Outdoor props.
 const ball=new T.Mesh(new T.SphereGeometry(.32,16,10),m.orange);ball.position.set(-5.3,.37,6.0);ball.castShadow=true;g.add(ball);
 for(let i=0;i<3;i++){const ring=new T.Mesh(new T.TorusGeometry(.32,.012,5,24),m.dark);ring.position.copy(ball.position);ring.rotation.set(i*Math.PI/2,i*Math.PI/3,0);g.add(ring);}
 const boardProp=createBoardModel();boardProp.position.set(5.4,.156,6.0);boardProp.rotation.y=-.36;g.add(boardProp);
 const markers=spots.map(item=>{const group=new T.Group();root.add(group);group.position.set(item.x,.1,item.z);const ring=new T.Mesh(new T.RingGeometry(.44,.50,32),new T.MeshBasicMaterial({color:0xffcf78,side:T.DoubleSide,transparent:true,opacity:.72}));ring.rotation.x=-Math.PI/2;group.add(ring);const ring2=new T.Mesh(new T.RingGeometry(.14,.17,24),new T.MeshBasicMaterial({color:0xffcf78,side:T.DoubleSide,transparent:true,opacity:.62}));ring2.position.y=1.48;ring2.rotation.x=-Math.PI/2;group.add(ring2);const diamond=new T.Mesh(new T.OctahedronGeometry(.125),new T.MeshBasicMaterial({color:0xffcf78}));diamond.position.y=1.72;group.add(diamond);return {group,item,ring,ring2,diamond};});
 return {staticGroup,obstacles,walls:[],bounds:{minX:-19.5,maxX:19.5,minZ:-13.8,maxZ:15.4},markers,ceiling,frontWall,spawn:{x:0,z:-1.5},reset(){},update(){},updateCutaway(camera,player){ceiling.visible=camera.position.y<3.48;frontWall.visible=player.root.position.z>2.6||camera.position.z<1.96;},updateVisited(visited){for(const a of markers)for(const mesh of [a.ring,a.ring2,a.diamond])mesh.material.color.set(visited.has(a.item.id)?0xa9dbc0:0xffcf78);}};
}
