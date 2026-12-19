import {createCar} from './vehicles.js';
import {surface,decoratePalette,makeTree,contactShadow} from './graphics.js';
import * as T from '../vendor/three.module.js';
import {box,createCharacter} from './world.js';
import {SHOTS,GOAL,powerAt,evaluateShot,shotPoint,resultFor} from './basketball.js';
import {U,district,building,residence,plaque,material,line as streetLine} from './urban.js';

const M=(color,roughness=.91)=>new T.MeshStandardMaterial({color,roughness});
const mat={grass:M(0x728855),pavement:M(0xb4ad98),curb:M(0xa3a197),road:M(0x4e5454),court:M(0x536e74),paint:M(0xd9cbb2),key:M(0x9c7058),brick:M(0xa06d55),brick2:M(0x9b8267),siding:M(0xc1b49a),trim:M(0xe9dcc0),roof:M(0x55554f),window:M(0x45575d,.48),door:M(0x5e6257),wood:M(0x77604c),metal:M(0x697976,.52),dark:M(0x384442),backboard:M(0xe4dfcd),orange:M(0xe76c31),net:M(0xf5ead4),leaf:M(0x668451),leaf2:M(0x849a5b),leaf3:M(0x526f48),tire:M(0x333936),gold:new T.MeshBasicMaterial({color:0xffd47e})};
decoratePalette(mat,[['grass','grass',{natural:true}],['pavement curb','concrete'],['road court key','asphalt',{strength:.7}],['brick brick2','brick'],['siding trim','stone',{strength:.6}],['roof','shingles'],['wood','wood'],['metal','steel']]);

const rng=(()=>{let s=92348;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}})();
function cyl(g,a,b,h,x,y,z,m,seg=12){const o=new T.Mesh(new T.CylinderGeometry(a,b,h,seg),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;g.add(o);return o}
function ico(g,r,x,y,z,m,sx=1,sy=1,sz=1){const o=new T.Mesh(new T.IcosahedronGeometry(r,1),m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;o.receiveShadow=true;g.add(o);return o}
function label(g,lines,w,h,x,y,z,fg='#e8d9b3',bg='#3f5350'){
 const c=document.createElement('canvas');c.width=512;c.height=256;const ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,512,256);ctx.strokeStyle=fg;ctx.lineWidth=8;ctx.strokeRect(12,12,488,232);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=fg;
 lines.forEach((l,i)=>{ctx.font=(i===0?'bold 49px':'bold 24px')+' Arial';ctx.fillText(l,256,128+(i-(lines.length-1)/2)*59,475)});
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}));o.position.set(x,y,z);g.add(o);return o;
}
function line(g,x1,z1,x2,z2,width=.075,m=mat.paint,y=.063){
 const len=Math.hypot(x2-x1,z2-z1);const o=box(g,width,.014,len,(x1+x2)/2,y,(z1+z2)/2,m,false);o.rotation.y=Math.atan2(x2-x1,z2-z1);return o;
}
function arc(g,x,z,r,start,end,segments=36){for(let i=0;i<segments;i++){let a=start+(end-start)*i/segments,b=start+(end-start)*(i+1)/segments;line(g,x+Math.cos(a)*r,z+Math.sin(a)*r,x+Math.cos(b)*r,z+Math.sin(b)*r);}}
function tree(g,x,z,scale=1){makeTree(g,x,z,scale*.86);}
function house(g,x,z,w,d,color){
 const h=4.3;box(g,w,h,d,x,h/2+.20,z,color);
 // Distinct Detroit-inspired detached two-storey homes, porches and gables.
 const roof=new T.Mesh(new T.CylinderGeometry(0,w*.78,2.1,4,1,false,Math.PI/4),mat.roof);roof.scale.z=d/w;roof.position.set(x,h+1.1,z);roof.castShadow=true;g.add(roof);
 box(g,w+.35,.18,d+.28,x,h+.22,z,mat.trim);
 box(g,2.75,.27,1.7,x,.135,z+d/2+.66,mat.pavement);box(g,2.85,.13,1.75,x+0,2.6,z+d/2+.7,mat.roof);
 for(let side of [-1,1]){box(g,.14,2.6,.14,x+side*1.16,1.44,z+d/2+1.32,mat.trim);box(g,.9,1.14,.08,x+side*w*.31,1.61,z+d/2+.05,mat.trim);box(g,.75,.99,.08,x+side*w*.31,1.61,z+d/2+.10,mat.window);box(g,.055,1,.09,x+side*w*.31,1.61,z+d/2+.15,mat.trim);
 box(g,.94,1.22,.1,x+side*w*.25,3.38,z+d/2+.07,mat.trim);box(g,.77,1.04,.1,x+side*w*.25,3.38,z+d/2+.13,mat.window);box(g,.052,1,.11,x+side*w*.25,3.38,z+d/2+.19,mat.trim);}
 box(g,1.05,2.15,.11,x,1.28,z+d/2+.08,mat.trim);box(g,.86,1.98,.15,x,1.26,z+d/2+.17,mat.door);box(g,.055,.055,.07,x+.31,1.15,z+d/2+.27,mat.metal);
 if(color===mat.brick||color===mat.brick2){for(let j=0;j<10;j++)box(g,w,.015,.035,x,.44+j*.36,z+d/2+.015,mat.brick2,false);}
}
function bench(g,x,z){box(g,2,.12,.52,x,.51,z,mat.wood);box(g,2,.42,.11,x,.92,z-.23,mat.wood);for(const s of [-1,1]){box(g,.12,.5,.38,x+s*.72,.25,z,mat.metal);box(g,.11,.65,.09,x+s*.72,.82,z-.22,mat.metal);}}
function fence(g,x1,z1,x2,z2){let l=Math.hypot(x2-x1,z2-z1), n=Math.ceil(l/2.4),dx=(x2-x1)/n,dz=(z2-z1)/n;for(let i=0;i<=n;i++)cyl(g,.048,.048,1.7,x1+i*dx,.85,z1+i*dz,mat.metal,8);
 for(let h of [.15,1.67]){const beam=box(g,.055,.055,l,(x1+x2)/2,h,(z1+z2)/2,mat.metal);beam.rotation.y=Math.atan2(x2-x1,z2-z1);}
 // Fine chain-link lattice drawn using lines instead of hundreds of heavy meshes.
 const verts=[], rows=7, count=Math.ceil(l/.23);
 for(let j=0;j<rows;j++)for(let i=0;i<=count;i++){
  const t=(i+(j%2)*.5)/count;if(t>1)continue;
  for(const sign of [-1,1]){const t2=t+sign*.5/count;if(t2<0||t2>1)continue;
   verts.push(x1+(x2-x1)*t,.16+1.48*j/rows,z1+(z2-z1)*t,x1+(x2-x1)*t2,.16+1.48*(j+1)/rows,z1+(z2-z1)*t2);}
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.add(new T.LineSegments(geo,new T.LineBasicMaterial({color:0x81918b,transparent:true,opacity:.62})));
}
export function buildNeighborhood(root){
 const staticGroup=new T.Group();root.add(staticGroup);const g=staticGroup,obstacles=[],bounds={minX:-34,maxX:34,minZ:-33,maxZ:28};const layout=district(g,obstacles);
 const coll=(x,z,w,d,height=2)=>obstacles.push({x,z,w,d,height});
 layout.ground(0,0,122,112,U.grass,'grass',-.09);
 // Two parallel residential blocks with a genuine connected street grid.
 layout.street(0,8.6,84,6.9,{name:'NEIGHBORHOOD ST',sidewalk:1.85,lines:false});
 layout.street(0,-21.0,84,6.8,{name:'PARKSIDE AVE',sidewalk:1.8,lines:false});
 for(let side of [-1,1]){layout.street(side*29.1,-1,6.6,70,{name:side<0?'WEST OAK':'EAST OAK',sidewalk:1.75,lines:false});for(let z of [8.6,-21])layout.crossing(side*29.1,z+4.25,6.7,2.55);}
 layout.ground(0,-5.7,18.3,19.4,U.concrete,'pavement',-.025);
 layout.feature(0,-5.75,16,17.3,'court',0,'COURT');
  // The park court. The south opening faces the street.
 box(g,16,.055,17,0,.01,-5.6,mat.court,false);
 box(g,5.1,.016,6.1,0,.046,-10.55,mat.key,false);
 for(let x of [-7.65,7.65])line(g,x,-13.8,x,2.6,.085,mat.paint,.052);
 for(let z of [-13.8,2.6])line(g,-7.65,z,7.65,z,.085,mat.paint,.052);
 for(let x of [-2.55,2.55])line(g,x,-13.8,x,-7.5,.08,mat.paint,.052);
 line(g,-2.55,-7.5,2.55,-7.5,.08,mat.paint,.052);arc(g,0,-7.5,2.55,0,Math.PI);
 arc(g,0,-12.6,6.5,0,Math.PI);line(g,-6.5,-13.8,-6.5,-12.6);line(g,6.5,-13.8,6.5,-12.6);
 line(g,-7.65,2.5,7.65,2.5);arc(g,0,2.5,1.65,Math.PI,2*Math.PI);
 for(const [x1,z1,x2,z2] of [[-8,-14.4,8,-14.4],[-8,-14.4,-8,2.9],[8,-14.4,8,2.9],[-8,2.9,-2.2,2.9],[2.2,2.9,8,2.9]]){
  fence(g,x1,z1,x2,z2);coll((x1+x2)/2,(z1+z2)/2,Math.abs(x2-x1)+.1,Math.abs(z2-z1)+.1,1.7);
 }
 // Regulation-inspired hoop assembly; no copied assets.
 const rim={x:0,y:3.05,z:-12.48};
 cyl(g,.11,.16,3.82,0,1.91,-13.65,mat.dark);box(g,.15,.15,1.12,0,3.69,-13.14,mat.metal);box(g,1.85,1.12,.10,0,3.58,-12.98,mat.backboard);box(g,1.85,.065,.12,0,3.05,-12.90,mat.dark);
 for(let x of [-.3,.3])box(g,.045,.45,.02,x,3.35,-12.916,mat.orange);
 for(let y of [3.125,3.575])box(g,.63,.045,.02,0,y,-12.916,mat.orange);
 const rimMesh=new T.Mesh(new T.TorusGeometry(.245,.031,8,28),mat.orange);rimMesh.rotation.x=Math.PI/2;rimMesh.position.set(rim.x,rim.y,rim.z);rimMesh.castShadow=true;g.add(rimMesh);box(g,.13,.07,.34,0,3.05,-12.85,mat.orange);
 const net=[];for(let i=0;i<12;i++){const a=i*Math.PI/6,b=a+Math.PI/6;net.push(Math.cos(a)*.235,3.035,rim.z+Math.sin(a)*.235,Math.cos(b)*.12,2.68,rim.z+Math.sin(b)*.12,Math.cos(b)*.235,3.035,rim.z+Math.sin(b)*.235,Math.cos(a)*.12,2.68,rim.z+Math.sin(a)*.12);}
 const ng=new T.BufferGeometry();ng.setAttribute('position',new T.Float32BufferAttribute(net,3));g.add(new T.LineSegments(ng,new T.LineBasicMaterial({color:0xfff8e4})));
 coll(0,-13.65,.35,.35,3.8);
 // Original brick bungalows, Tudor-like gables and two-story homes with
 // narrow paved driveways, front porches, back gardens and distinct rooflines.
 const colors=[0x91533e,0xb28765,0xad9f88,0x967461,0x9f6049,0xc7b6a0,0x885749];
 function lot(x,z,rot,kind,i){
  const width=5.6+(i%2)*.45,depth=7.3+(i%3)*.45;
  const front=Math.cos(rot);
  layout.ground(x,z,8.4,11.8,U.grass,'grass',-.025);
  const h=residence(g,x,z,width,depth,{rot,kind,paint:colors[i%colors.length],roof:[0x55585a,0x5e5147,0x65605c][i%3]});
  coll(x,z,width+.12,depth+.1,h.height);coll(x+h.porchX*front,z+front*(depth/2+.62),h.porchW+.2,1.36,2.65);
  layout.ground(x+h.porchX*front,z+front*(depth/2+2.0),1.05,2.80,U.walk,'pavement',.005);
  layout.ground(x+3.46,z,1.50,11.8,U.concrete,'pavement',.001);
  // Front planting and setbacks echo the smaller historic Detroit lots.
  for(let side of [-1,1])layout.shrub(x+side*width*.33,z+front*(depth/2+.78),.45);
  for(let side of [-1,1])if(i%3!==0){const p=x+side*4.05;box(g,.13,.60,3.8,p,.3,z-front*3.8,U.wood);coll(p,z-front*3.8,.17,3.8,.62);}
 }
 for(let side of [-1,1])for(let i=0;i<2;i++){let x=side*(13.0+i*8.4);lot(x,-7.2,0,(i+(side>0?1:0))%3,i+(side>0?3:0));}
 for(let i=0;i<6;i++)lot(-23+i*9.2,19.0,Math.PI,(i+1)%3,i+1);
 for(let i=0;i<6;i++)lot(-23+i*9.2,-29.1,0,i%3,i+2);
 // A corner shop, loading alley and extra street-side garages.
 building(g,20.8,-16.0,8.3,4.9,5.1,{style:'brick',name:'PARKSIDE MARKET',sub:'GROCERY • SNACKS',front:Math.PI});
 coll(20.8,-16,8.3,4.9,5.5);layout.feature(20.8,-16,8.3,4.9,'building');
 layout.ground(20.8,-12.65,8.7,1.7,U.concrete,'pavement',-.01);
 for(let side of [-1,1])for(let i=0;i<4;i++){const x=side*40,z=-24+i*13;residence(g,x,z,6.4,8.5,{rot:side*Math.PI/2,kind:i%3,paint:colors[(i+3)%colors.length]});}
 // Public pocket park, a small play area, and a skate-friendly paved loop.
 layout.ground(-16.9,-16.5,14.6,6.1,U.grass,'grass',-.015);
 layout.ground(-16.9,-16.5,11.8,3.35,U.concrete,'pavement',.008);
 for(let x of [-20,-14]){cyl(g,.064,.08,2.46,x,1.23,-17.05,mat.metal);coll(x,-17.05,.22,.22,2.46);}
 box(g,6.2,.12,.12,-17,2.4,-17.05,mat.metal);for(let x of [-19,-15]){for(let a of [-.35,.35])cyl(g,.022,.022,1.42,x+a,1.70,-17.05,mat.dark);box(g,.72,.09,.28,x,1.03,-17.05,mat.key);}
 for(const x of [-5.4,5.4])layout.bench(x,3.50);
 for(const x of [-2.1,2.1])layout.lamp(x,3.88);
 for(let x of [-24,-15,-7,7,15,24]){layout.tree(x,2.8,.92);layout.tree(x,14.35,.92+(Math.abs(x)%3)*.08);layout.tree(x,-24.9,.85);}
 for(let x of [-21,-11,2,13,24])layout.tree(x,-18.1,.88);
 // Real street scenery: overhead utility lines, mailbox, signposts and parked cars.
 for(const x of [-25,-12,2,16,26]){cyl(g,.088,.15,6.5,x,3.25,12.35,mat.wood,8);box(g,1.5,.12,.13,x,6.16,12.35,mat.wood);coll(x,12.35,.29,.29,6.5);}
 for(const z of [12.35-.35,12.35+.35])streetLine(g,-25,z,26,z,.035,mat.dark,6.16); 
 layout.sign('PARKSIDE AVE',25.6,-17.1,0);layout.sign('WEST OAK',-25.4,4.0,Math.PI/2);
 for(const [x,z,color] of [[-17,6.6,0x657989],[16,10.6,0x9f6753],[-22,10.6,0xa4a49c],[12,-19.0,0x596d6d],[-11,-22.9,0x7f6660]]){
  createCar(g,x,z,color,{wagon:x===16,rotation:Math.PI/2});coll(x,z,4.2,2.15,1.6);}
 plaque(g,['NEIGHBORHOOD PARK','BASKETBALL COURT'],3.0,.82,-5.5,1.8,3.92,{bg:'#364f41'});box(g,3.06,.92,.08,-5.5,1.8,3.86,U.green);
 for(let x of [-6.6,-4.4])cyl(g,.045,.065,1.8,x,.9,3.86,mat.metal);
  // A neighborhood friend stands just off the painted court.
 const friend=createCharacter(root,{scale:.87,skin:0x885b43,shirt:0x9e5238,sleeves:0xb36a49,pants:0x363f47,shoes:0xc5bc9c});friend.root.position.set(3.85,0,-4.25);friend.root.rotation.y=-1.1;
 const spot={x:0,z:-5.1};const markerGroup=new T.Group();markerGroup.position.set(spot.x,.075,spot.z);root.add(markerGroup);
 const ring=new T.Mesh(new T.RingGeometry(.66,.82,36),new T.MeshBasicMaterial({color:0xffd47e,side:T.DoubleSide,transparent:true,opacity:.95}));ring.rotation.x=-Math.PI/2;markerGroup.add(ring);
 const ring2=new T.Mesh(new T.RingGeometry(.27,.31,32),new T.MeshBasicMaterial({color:0xffdc86,side:T.DoubleSide,transparent:true,opacity:.85}));ring2.rotation.x=-Math.PI/2;ring2.position.y=1.46;markerGroup.add(ring2);
 const diamond=new T.Mesh(new T.OctahedronGeometry(.18),mat.gold);diamond.position.y=1.76;markerGroup.add(diamond);
 // Basketball with painted seams, animated independently of the static geometry.
 const ball=new T.Group();root.add(ball);
 const bmesh=new T.Mesh(new T.SphereGeometry(.145,18,12),mat.orange);bmesh.castShadow=true;ball.add(bmesh);
 for(let i=0;i<3;i++){const seam=new T.Mesh(new T.TorusGeometry(.145,.006,5,36),mat.dark);seam.rotation.set(i===0?Math.PI/2:0,i===2?Math.PI/2:0,0);ball.add(seam);}
 const state={active:false,shots:0,makes:0,results:[],power:0,meterTime:0,flight:null,feedback:'',outcome:null};
 const start=[.07,1.36,spot.z-.55];const rest=()=>{ball.position.set(spot.x+.36,.19,spot.z-.30);ball.rotation.set(0,0,0);};
 function reset(){Object.assign(state,{active:false,shots:0,makes:0,results:[],power:0,meterTime:0,flight:null,feedback:'',outcome:null});markerGroup.visible=true;rest();}
 function begin(){state.active=true;state.feedback='Time your release!';state.meterTime=0;state.power=0;markerGroup.visible=false;ball.position.set(...start);}
 function shoot(){if(!state.active||state.flight||state.outcome||state.shots>=SHOTS)return false;let result=evaluateShot(state.power);let end=result==='made'?[rim.x,rim.y,rim.z]:result==='short'?[.35,2.66,rim.z+.75]:[-.6,3.22,rim.z-.6];state.flight={t:0,result,end};state.shots++;state.feedback=result==='made'?'Nice release!':result==='short'?'Too little power.':'Too much power.';return true;}
 function update(dt,elapsed){
  friend.animate(elapsed,0);
  if(!state.active||state.outcome)return;
  if(state.flight){const f=state.flight;f.t+=dt;let t=Math.min(1,f.t/1.0);
   if(f.t<1){ball.position.set(...shotPoint(start,f.end,2.15,t));}
   else{const drop=Math.min(1,(f.t-1)/.57);ball.position.set(f.end[0]+(f.result==='made'?.12:.6)*drop,f.end[1]*(1-drop)+.15*drop,f.end[2]+(f.result==='made'?0:.3)*drop);}
   ball.rotation.x-=dt*9;ball.rotation.z+=dt*2;
   if(f.t>=1.62){state.results.push(f.result);if(f.result==='made')state.makes++;state.feedback=f.result==='made'?'BUCKET!':f.result==='short'?'Short — aim for green.':'Long — aim for green.';state.flight=null;const outcome=resultFor(state.makes,state.shots);if(outcome!=='playing'){state.outcome=outcome;return outcome;}
    state.meterTime=0;state.power=0;ball.position.set(...start);}
  }else{state.meterTime+=dt;state.power=powerAt(state.meterTime);}
 }
 reset();
 return {staticGroup,obstacles,bounds,mapFeatures:layout.mapFeatures,walls:[],markers:[{group:markerGroup,diamond,ring2}],spawn:{x:0,z:6.0},spot,rim,ball,friend,state,reset,begin,shoot,update};
}
