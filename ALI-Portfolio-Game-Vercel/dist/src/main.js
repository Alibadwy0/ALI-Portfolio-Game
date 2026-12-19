import * as THREE from '../vendor/three.module.js';
import {mergeGeometries} from '../vendor/BufferGeometryUtils.js';
import {buildHospital,createCharacter} from './world.js';
import {chapters,missionItems} from './chapters.js';
import {buildSchool} from './school.js';
import {rayBox} from './stealth.js';
import {buildNeighborhood} from './neighborhood.js';
import {buildWard,wardTasks} from './ward.js';
import {createSkateboard,skateMotion} from './skateboard.js';
import {newMemory,flipCard,memoryComplete} from './memory.js';
import {buildCampus,campusSpots} from './campus.js';
import {questions,requiredScore,newQuiz,selectAnswer,submitAnswer,nextQuestion,passed} from './quiz.js';
import {buildDetroit} from './detroit.js';
import {needs,officeSpot,totalBudget,step,dollars,newBudget,remaining,funded,canSubmit,adjustAllocation} from './budget.js';

import {buildHome} from './home.js';
import {makeSky} from './graphics.js';
import {createAliCharacter,sweaterColors,pantsColors,getOutfit,saveOutfit} from './ali-character.js';
import {videos,spots,getSpot,validVisited} from './portfolio.js';
import {professionalProfile,educationProfile,contactProfile,projectsProfile} from './portfolio-view.js';
import {initializeReferenceAsset} from './reference-actor.js';
import {CharacterMotor} from './movement.js';
import {BackflipAction,applyBackflipPose} from './backflip.js';
import {createCrowd} from './crowd.js';
import {huntComplete,canMeetSeller,raffleDuration,raffleBeat} from './hospital-story.js';
import {createPhoneUi,loadSettings,saveSettings} from './phone.js';
await initializeReferenceAsset();

const $=id=>document.getElementById(id);
let renderer;
try {renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});} catch(e){$('loader').hidden=true;$('error').hidden=false;throw e;}
renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.15));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
$('scene').appendChild(renderer.domElement);renderer.domElement.setAttribute('aria-label','3D hospital room');renderer.domElement.tabIndex=0;
const scene=new THREE.Scene();scene.background=new THREE.Color(0xb8b8ac);scene.fog=new THREE.Fog(0xbcb7a7,27,80);const sky=makeSky(scene);
const camera=new THREE.PerspectiveCamera(55,innerWidth/innerHeight,.07,130);
const hemi=new THREE.HemisphereLight(0xbdd8f2,0x967657,1.35);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffd4a0,2.7);sun.position.set(-4,9,-11);sun.target.position.set(0,0,0);scene.add(sun,sun.target);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-12;sun.shadow.camera.right=12;sun.shadow.camera.top=12;sun.shadow.camera.bottom=-12;sun.shadow.camera.near=.1;sun.shadow.camera.far=35;sun.shadow.normalBias=.022;sun.shadow.bias=-.00012;sun.shadow.radius=2;
const fill=new THREE.DirectionalLight(0xb7d0e8,.44);fill.position.set(8,5,8);scene.add(fill);
function mergeStatic(staticWorld){
staticWorld.updateMatrixWorld(true);
const buckets=new Map();
staticWorld.traverse(mesh=>{if(!mesh.isMesh||Array.isArray(mesh.material)||mesh.material.transparent)return;let k=mesh.material.uuid+'|'+mesh.castShadow+'|'+mesh.receiveShadow;if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(mesh);});
for(const meshes of buckets.values()){
 if(meshes.length<2)continue;
 const geometries=meshes.map(m=>{const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();return g.applyMatrix4(m.matrixWorld);});
 const geo=mergeGeometries(geometries);if(!geo){geometries.forEach(g=>g.dispose());continue;}
 const result=new THREE.Mesh(geo,meshes[0].material);result.castShadow=meshes[0].castShadow;result.receiveShadow=meshes[0].receiveShadow;staticWorld.add(result);
 for(const m of meshes){m.removeFromParent();m.geometry.dispose();}
 geometries.forEach(g=>g.dispose());
}

}
const hospitalRoot=new THREE.Group();scene.add(hospitalRoot);
const staticWorld=new THREE.Group();hospitalRoot.add(staticWorld);
const hospital=buildHospital(staticWorld);
for(const m of hospital.markers)hospitalRoot.add(m.group);
for(const w of hospital.walls)hospitalRoot.add(w.group);
hospitalRoot.add(hospital.ticket,hospital.front,hospital.portal,hospital.roof);hospitalRoot.attach(hospital.newborn.baby);mergeStatic(staticWorld);mergeStatic(hospital.front);
hospital.bounds={minX:-7.05,maxX:7.05,minZ:-5.5,maxZ:17.4};
hospital.spawn={x:0,z:2.3};
const raffleSeller=createCharacter(hospitalRoot,{skin:0xa46b42,shirt:0x987651,pants:0x53504a,shoes:0x3e352b,hairStyle:'buzz',build:'broad'});
raffleSeller.root.position.set(hospital.vendorX,0,hospital.vendorZ);
const parentPlayer=createCharacter(hospitalRoot,{skin:0xb17c52,shirt:0x746153,pants:0x454847,longSleeves:true});
let schoolRoot=null,school=null,studentPlayer=null,neighborhoodRoot=null,neighborhood=null,teenPlayer=null,wardRoot=null,ward=null,wardPlayer=null,campusRoot=null,campus=null,adultPlayer=null,quizState=null,detroitRoot=null,detroit=null,fellowPlayer=null,budgetState=null,skateboard=null,skating=false,memoryState=null,world=hospital,player=parentPlayer,activeChapter=0;
function prepareSchool(){
 if(school)return;
 schoolRoot=new THREE.Group();scene.add(schoolRoot);
 school=buildSchool(schoolRoot);mergeStatic(school.staticGroup);for(const wall of school.walls)mergeStatic(wall.group);
 studentPlayer=createCharacter(schoolRoot,{scale:.82,ali:true,age:'young',shirt:0x426681,sleeves:0x557e94,pants:0x555e69,backpack:true});
 schoolRoot.visible=false;
}
function prepareNeighborhood(){
 if(neighborhood)return;
 neighborhoodRoot=new THREE.Group();scene.add(neighborhoodRoot);
 neighborhood=buildNeighborhood(neighborhoodRoot);mergeStatic(neighborhood.staticGroup);
 teenPlayer=createCharacter(neighborhoodRoot,{scale:.92,ali:true,age:'young',shirt:0x495f78,sleeves:0x495f78,pants:0x414a53,shoes:0xd5c9aa,longSleeves:false});
 skateboard=createSkateboard(teenPlayer);neighborhoodRoot.visible=false;
}
function prepareWard(){
 if(ward)return;
 wardRoot=new THREE.Group();scene.add(wardRoot);ward=buildWard(wardRoot);mergeStatic(ward.staticGroup);for(const wall of ward.walls)mergeStatic(wall.group);
 wardPlayer=createCharacter(wardRoot,{scale:.97,ali:true,age:'young',shirt:0x678ca0,sleeves:0x91aebe,pants:0x4e5e68,shoes:0xd7ccb7});wardRoot.visible=false;
}
function prepareCampus(){
 if(campus)return;
 campusRoot=new THREE.Group();scene.add(campusRoot);campus=buildCampus(campusRoot);mergeStatic(campus.staticGroup);
 adultPlayer=createCharacter(campusRoot,{scale:1.02,ali:true,shirt:0x416650,sleeves:0x567d63,pants:0x4b535c,shoes:0xd6c7a6,backpack:true});campusRoot.visible=false;
}
function prepareDetroit(){
 if(detroit)return;
 detroitRoot=new THREE.Group();scene.add(detroitRoot);detroit=buildDetroit(detroitRoot);mergeStatic(detroit.staticGroup);
 fellowPlayer=createCharacter(detroitRoot,{scale:1.02,ali:true,shirt:0x547184,sleeves:0x7793a0,pants:0x3e4c56,shoes:0x393d3b});detroitRoot.visible=false;
}
let homeRoot=null,home=null,homePlayer=null,replayFromHome=false;
let homeVisited;try{homeVisited=validVisited(JSON.parse(localStorage.getItem('ali-portfolio-visited')||'[]'));}catch{homeVisited=new Set();}
function prepareHome(){if(home)return;homeRoot=new THREE.Group();scene.add(homeRoot);home=buildHome(homeRoot);mergeStatic(home.staticGroup);homePlayer=createAliCharacter(homeRoot);homeRoot.visible=false;}
function selectLevel(index){
 if(skateboard)skateboard.reset();skating=false;activeChapter=Number.isInteger(index)&&index>=0&&index<=6?index:0;$('game').classList.remove('court-active');
 if(activeChapter===1)prepareSchool();if(activeChapter===2)prepareNeighborhood();if(activeChapter===3)prepareWard();if(activeChapter===4)prepareCampus();if(activeChapter===5)prepareDetroit();if(activeChapter===6)prepareHome();
 hospitalRoot.visible=activeChapter===0;if(schoolRoot)schoolRoot.visible=activeChapter===1;if(neighborhoodRoot)neighborhoodRoot.visible=activeChapter===2;if(wardRoot)wardRoot.visible=activeChapter===3;if(campusRoot)campusRoot.visible=activeChapter===4;if(detroitRoot)detroitRoot.visible=activeChapter===5;if(homeRoot)homeRoot.visible=activeChapter===6;
 world=[hospital,school,neighborhood,ward,campus,detroit,home][activeChapter];player=[parentPlayer,studentPlayer,teenPlayer,wardPlayer,adultPlayer,fellowPlayer,homePlayer][activeChapter];
 if(!world.crowd)world.crowd=createCrowd([hospitalRoot,schoolRoot,neighborhoodRoot,wardRoot,campusRoot,detroitRoot,homeRoot][activeChapter],world,activeChapter,createCharacter);
 $('game').dataset.pedestrians=String(world.crowd.count);
 const place=['hospital room','Maplewood High','Detroit neighborhood','children’s hospital','Wayne State campus','Downtown Detroit','Ali’s world'][activeChapter];
 renderer.domElement.setAttribute('aria-label','3D '+place);
 $('game').dataset.chapter=String(activeChapter+1);
 $('game').dataset.backflip='idle';
 const chapter=chapters[activeChapter];const header=document.querySelector('.chapter-label');
 header.querySelector('span').textContent='CHAPTER '+String(activeChapter+1).padStart(2,'0');
 header.querySelector('h2').textContent=chapter.title;header.querySelector('p').textContent=chapter.location;
 document.querySelector('.mission-panel h3').textContent=chapter.mission;
 $('hospital-objectives').hidden=activeChapter!==0;$('school-objectives').hidden=activeChapter!==1;$('court-objectives').hidden=activeChapter!==2;$('ward-objectives').hidden=activeChapter!==3;$('campus-objectives').hidden=activeChapter!==4;$('detroit-objectives').hidden=activeChapter!==5;$('home-objectives').hidden=activeChapter!==6;
 $('timed-objectives').hidden=activeChapter>=2;$('shot-ui').hidden=true;
 $('interaction-control').hidden=activeChapter===1;$('paper-control').hidden=activeChapter!==1;
 $('map-label').textContent=place.toUpperCase();$('map').setAttribute('aria-label','Map of '+place);
 $('touchPaper').hidden=activeChapter!==1||!touchDevice;$('touchSkate').hidden=true;$('speed-control').textContent=activeChapter===2?'Skateboard':'Sprint';$('speed-control').parentElement.hidden=activeChapter===3;
 const extent=activeChapter>=1&&activeChapter<=5?23:activeChapter===6?25:19;
 sun.shadow.camera.left=-extent;sun.shadow.camera.right=extent;sun.shadow.camera.top=extent;sun.shadow.camera.bottom=-extent;sun.shadow.camera.far=activeChapter===2||activeChapter>=4?100:65;sun.shadow.camera.updateProjectionMatrix();
 const outdoor=activeChapter===0||activeChapter===2||activeChapter>=4;
 const homeLook=activeChapter===6, cold=activeChapter===3, schoolLook=activeChapter===1;
 sun.target.position.set(0,0,activeChapter===0?5:0);sun.position.set(homeLook?-13:outdoor?-18:-7,homeLook?11:outdoor?20:9,homeLook?16:outdoor?14:-12);
 sun.color.set(cold?0xe3edf8:schoolLook?0xfff1e3:activeChapter>=2&&activeChapter<=5?0xffe5c2:0xffcf91);
 sun.intensity=cold?2.35:schoolLook?2.3:homeLook?2.9:2.72;
 hemi.intensity=cold?1.72:schoolLook?1.6:1.30;
 hemi.color.set(cold?0xd4e6f2:0xbdd8f2);hemi.groundColor.set(homeLook?0x9b7450:0x8e8067);
 scene.fog.color.set(outdoor?0xc2b9a5:0xbfc3b8);scene.fog.near=activeChapter>=2&&activeChapter<=5?44:outdoor?27:32;scene.fog.far=activeChapter>=2&&activeChapter<=5?118:outdoor?83:85;
 sky.material.uniforms.topColor.value.set(homeLook?0x6e99b4:outdoor?0x719fb7:0x9fbaba);
 sky.material.uniforms.horizonColor.value.set(homeLook?0xe2c3a0:0xc4c6bc);
 sky.material.uniforms.warm.value=homeLook?1:.53;
}
const keys=new Set(), collected=new Set();
const clock=new THREE.Clock();
const cameraTarget=new THREE.Vector3(),desiredCam=new THREE.Vector3(),desiredTarget=new THREE.Vector3(),velocity=new THREE.Vector3();
const motor=new CharacterMotor(velocity),backflip=new BackflipAction();let jumpQueued=false;
let mode='menu',yaw=0,pitch=.52,camDist=5.6,time=120,elapsed=0,toastTime=0,nearest=null,muted=false,drag=null,audioCtx=null;
let raffleTime=0;const raffleCamStart=new THREE.Vector3(),raffleTargetStart=new THREE.Vector3();
const phoneSettings=loadSettings();
let touchDevice=matchMedia('(pointer:coarse)').matches;
const localKey='ali-story-chapter-';
const hasCompleted=(index=0)=>{try{return localStorage.getItem(localKey+(index+1)+'-completed')==='yes'}catch{return false}};
const saveCompletion=()=>{try{localStorage.setItem(localKey+(activeChapter+1)+'-completed','yes')}catch{}};
function beep(type='collect'){if(muted)return;try{audioCtx=audioCtx||new(window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume();let notes=type==='complete'?[392,494,587,784]:[620,830];notes.forEach((f,i)=>{const n=audioCtx.currentTime+i*.105,o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(.07,n+.018);g.gain.exponentialRampToValueAtTime(.0001,n+.16);o.connect(g);g.connect(audioCtx.destination);o.start(n);o.stop(n+.18)})}catch{}}
function resetMission(){
 collected.clear();time=120;elapsed=0;toastTime=0;nearest=null;yaw=0;pitch=activeChapter===6?.23:activeChapter===2||activeChapter>=4?.30:activeChapter===3?.32:activeChapter===1?.30:.24;camDist=activeChapter===6?3.9:activeChapter===2||activeChapter>=4?5.65:activeChapter===3?5.5:activeChapter?5.2:4.5;player.root.position.set(world.spawn.x,0,world.spawn.z);player.root.rotation.y=0;player.resetPose?.();motor.reset();backflip.reset();jumpQueued=false;world.crowd?.reset();
 if(activeChapter===2){neighborhood.reset();skating=false;skateboard.reset();player.arms.forEach(({arm},i)=>arm.rotation.z=(i?1:-1)*.10);}else if(activeChapter===1)school.reset();else if(activeChapter===3){ward.reset();memoryState=null;}else if(activeChapter===4){campus.reset();quizState=null;}else if(activeChapter===5){detroit.reset();budgetState=newBudget();}else if(activeChapter===6){home.reset();home.updateVisited(homeVisited);}else {world.resetExit();raffleTime=0;raffleSeller.resetPose();hospitalRoot.add(hospital.ticket);hospital.ticket.visible=false;}
 $('cinematic').hidden=true; $('hud').classList.remove('cinema');camera.fov=55;camera.updateProjectionMatrix();
 keys.clear();$('toast').textContent='';$('toast').classList.remove('show');$('shot-ui').hidden=true;$('prompt').hidden=true;$('touchInteract').hidden=true;updateHud();
}
const heldPhone=new THREE.Group();
const phoneShell=new THREE.Mesh(new THREE.BoxGeometry(.076,.139,.014),new THREE.MeshStandardMaterial({color:0x171d25,roughness:.42}));
const phoneGlass=new THREE.Mesh(new THREE.BoxGeometry(.064,.120,.002),new THREE.MeshStandardMaterial({color:0x385757,emissive:0x65998c,emissiveIntensity:.4,roughness:.38}));
phoneGlass.position.z=-.009;heldPhone.add(phoneShell,phoneGlass);heldPhone.position.set(0,-.075,-.025);heldPhone.rotation.x=-.2;heldPhone.visible=false;
function closePhoneVisual(){phoneUi.hide();heldPhone.visible=false;heldPhone.removeFromParent();$('game').classList.remove('phone-open');}
function applySettings(){muted=!phoneSettings.sound;$('game').classList.toggle('hide-mission',!phoneSettings.hud);$('game').classList.toggle('hide-hints',!phoneSettings.hints);saveSettings(phoneSettings);}
const phoneUi=createPhoneUi({settings:phoneSettings,changed:applySettings,close:resumeGame,
 snapshot(){const ids=['hospital-objectives','school-objectives','court-objectives','ward-objectives','campus-objectives','detroit-objectives','home-objectives'];const copy=$(ids[activeChapter]).cloneNode(true);copy.querySelectorAll('button').forEach(x=>x.remove());copy.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));const outfit=getOutfit();return {index:activeChapter,chapter:chapters[activeChapter],chapters,completed:chapters.map((_,i)=>hasCompleted(i)),objective:$('objective-text').textContent,details:copy.innerHTML,replay:replayFromHome,wardrobe:[{kind:'sweater',choices:sweaterColors,current:outfit.sweater},{kind:'pants',choices:pantsColors,current:outfit.pants}]};},
 act(action,index){closePhoneVisual();if(action==='chapter'){replayFromHome=activeChapter===6&&index!==6;enterGame(index);}else if(action==='menu')showMenu();else if(action==='restart')enterGame();else if(action==='finish')completeMission();else if(action==='portfolio'){if(activeChapter===6)showPortfolio();else returnToHome();}},
 outfit(kind,color){if(activeChapter!==6)return;const o=kind==='reset'?{sweater:'charcoal',pants:'charcoal'}:getOutfit();if(kind!=='reset')o[kind]=color;saveOutfit(o);homePlayer.applyOutfit();}
});
applySettings();
function showMenu(){closePhoneVisual();replayFromHome=false;mode='menu';keys.clear();selectLevel(6);resetMission();player.root.position.set(1.65,0,7.7);player.root.rotation.y=Math.PI;$('modal').hidden=true;$('hud').hidden=true;$('menu').hidden=false;$('start').textContent=hasCompleted(0)?(hasCompleted(1)&&hasCompleted(2)&&hasCompleted(3)&&hasCompleted(4)&&hasCompleted(5)&&hasCompleted(6)?'▶  Replay story':'▶  Continue story'):'▶  New game';}
function modal(html){$('modal').dataset.kind=mode;$('modal-card').innerHTML=html;$('modal').hidden=false;const b=$('modal-card').querySelector('button:not(:disabled)');if(b)b.focus();}
function hideModal(){$('modal').hidden=true;}
function enterGame(index=activeChapter){
 closePhoneVisual();selectLevel(index);for(const m of world.markers)m.group.visible=true;mode='intro';resetMission();$('menu').hidden=true;$('hud').hidden=false;
 cameraTarget.set(world.spawn.x,activeChapter?1.05:1.2,world.spawn.z);camera.position.set(world.spawn.x,activeChapter===0?2.37:4.1,world.spawn.z+(activeChapter===0?4.35:5.2));
 if(activeChapter===6)modal('<div class="eyebrow">CHAPTER 07 · PRESENT DAY</div><h2>The Story Continues</h2><p>Explore your room and neighborhood. Discover projects, change outfits, and replay your favorite chapters.</p><p>There is no timer and no required mission. Press <kbd>SPACE</kbd> for a backflip, <kbd>E</kbd> to interact, or <kbd>P</kbd> to open your phone.</p><button id="beginMission" class="primary">Explore your world</button><button id="backMenu" class="secondary">Main menu</button>');
 else if(activeChapter===5)modal('<div class="eyebrow">CHAPTER 06 · DETROIT</div><h2>A Better Detroit</h2><p>You’re a city fellow for the day. Meet four residents, listen to their needs, and allocate your $100,000 mission budget at City Hall.</p><button id="beginMission" class="primary">Begin chapter</button><button id="backMenu" class="secondary">Main menu</button>');
 else if(activeChapter===4)modal('<div class="eyebrow">CHAPTER 05 · DETROIT</div><h2>The Scholarship Challenge</h2><p>Explore campus and head into State Hall. Answer at least four of five questions correctly to unlock your scholarship.</p><button id="beginMission" class="primary">Begin chapter</button><button id="backMenu" class="secondary">Main menu</button>');
 else if(activeChapter===3)modal('<div class="eyebrow">CHAPTER 04 · DETROIT</div><h2>Make Their Day</h2><p>Make the day a little brighter. Find a missing teddy bear, play a matching game, and deliver a drawing.</p><p>Take your time — there’s no timer.</p><button id="beginMission" class="primary">Begin chapter</button><button id="backMenu" class="secondary">Main menu</button>');
 else if(activeChapter===2)modal('<div class="eyebrow">CHAPTER 03 · DETROIT</div><h2>King of the Court</h2><p>Explore the neighborhood and head to the basketball court. Press <kbd>SHIFT</kbd> to hop on your skateboard, and again to hop off.</p><p>Enter the gold marker and press <kbd>E</kbd> to start. Make at least three out of five shots by pressing <kbd>SPACE</kbd> when the power meter is green. No time limit — enjoy the neighborhood.</p><button id="beginMission" class="primary">Begin mission</button><button id="backMenu" class="secondary">Main menu</button>');
 else if(activeChapter===1)modal('<div class="eyebrow">CHAPTER 02 · DETROIT</div><h2>Late Again!</h2><p>You’re late again! Reach Room 208 before the bell rings.</p><p>Avoid teachers’ yellow vision zones. Hide behind the locker banks, or press <kbd>Q</kbd> to distract a nearby teacher with a paper ball. Getting caught sends you to your last checkpoint. Three strikes and the mission ends.</p><button id="beginMission" class="primary">Begin mission</button><button id="backMenu" class="secondary">Main menu</button>');
 else modal('<div class="eyebrow">CHAPTER 01 · EGYPT</div><h2>Where It All Began</h2><p>Collect three items before time runs out for your baby. Then leave the hospital and meet the raffle seller in the village.</p><button id="beginMission" class="primary">Begin mission</button><button id="backMenu" class="secondary">Main menu</button>');
 $('beginMission').onclick=()=>{mode='playing';hideModal();updateSkateControl();renderer.domElement.focus();};$('backMenu').onclick=showMenu;addHomeReturn();
}
function pauseGame(page='home'){if(mode!=='playing'||activeChapter===6&&backflip.active)return;mode='paused';keys.clear();motor.stop();jumpQueued=false;$('shot-ui').hidden=true;$('touchSkate').hidden=true;$('prompt').hidden=true;$('touchInteract').hidden=true;$('touchPaper').hidden=true;$('game').classList.add('phone-open');player.arms[0].hand.add(heldPhone);heldPhone.visible=true;phoneUi.open(typeof page==='string'?page:'home');}
function resumeGame(){if(mode!=='paused')return;closePhoneVisual();mode='playing';hideModal();updateSkateControl();$('touchPaper').hidden=activeChapter!==1||!touchDevice;if(activeChapter===2&&neighborhood.state.active)$('shot-ui').hidden=false;renderer.domElement.focus();}
function showChapters(){
 modal('<div class="eyebrow">STORY MODE</div><h2>Chapter select</h2>'+chapters.map((c,i)=>'<button class="chapter-row" '+(i>6?'disabled':'data-chapter="'+i+'"')+'><span>'+String(i+1).padStart(2,'0')+' · '+c.title+'</span><span>'+(i>6?'COMING LATER':hasCompleted(i)?'COMPLETED':'PLAY')+'</span></button>').join('')+'<button id="closeModal" class="secondary">Back</button>');
 document.querySelectorAll('#modal-card button[data-chapter]').forEach(b=>b.onclick=()=>enterGame(Number(b.dataset.chapter)));$('closeModal').onclick=hideModal;
}
function showControls(){modal('<div class="eyebrow">CONTROLS</div><h2>How to play</h2><div class="key-row">Move <span><kbd>W A S D</kbd> / <kbd>↑ ← ↓ →</kbd></span></div><div class="key-row">Sprint (Ch. 1–2, 5–7) <kbd>SHIFT</kbd></div><div class="key-row">Skateboard on/off (Ch. 3) <kbd>SHIFT</kbd></div><div class="key-row">Look around <kbd>DRAG MOUSE</kbd></div><div class="key-row">Zoom <kbd>SCROLL</kbd></div><div class="key-row">Collect nearby item <kbd>E</kbd></div><div class="key-row">Throw paper (school) <kbd>Q</kbd></div><div class="key-row">Jump / skateboard ollie (Ch. 1–6) <kbd>SPACE</kbd></div><div class="key-row">Backflip (Ch. 7) <kbd>SPACE</kbd></div><div class="key-row">Shoot (court challenge only) <kbd>SPACE</kbd></div><div class="key-row">Slow walk <kbd>ALT</kbd></div><div class="key-row">Phone: portfolio, settings, journal <kbd>P</kbd></div><div class="key-row">Open / close phone <kbd>ESC</kbd></div><p>Follow the gold markers. In the school, avoid the teachers’ vision zones and use lockers for cover. Touch controls are available on mobile.</p><button id="closeModal" class="primary">Back</button>');$('closeModal').onclick=hideModal;}
function showToast(message){$('toast').textContent=message;$('toast').classList.add('show');toastTime=3.4;}
function completeMission(){
 closePhoneVisual();$('cinematic').hidden=true;$('hud').classList.remove('cinema');mode='complete';keys.clear();$('shot-ui').hidden=true;$('touchSkate').hidden=true;saveCompletion();beep('complete');$('prompt').hidden=true;$('touchInteract').hidden=true;$('touchPaper').hidden=true;
 if(activeChapter===6){modal('<div class="completion-icon">◆</div><div class="eyebrow">CHAPTER 07 COMPLETE</div><h2>The Adventure<br>Continues</h2><p>Your adventure isn’t over. Keep exploring!</p><div class="completion-summary">'+homeVisited.size+' / '+spots.length+' discoveries · '+chapters.filter((_,i)=>hasCompleted(i)).length+' / 7 chapters</div><button id="keepExploring" class="primary">Keep exploring</button><button id="backMenu" class="secondary">Main menu</button>');$('keepExploring').onclick=returnHomeWorld;$('backMenu').onclick=showMenu;return;}
 if(activeChapter===5)modal('<div class="completion-icon">◆</div><div class="eyebrow">CHAPTER 06 COMPLETE</div><h2>For the<br>People</h2><p>Community plan approved! You listened to the residents and put the budget to work.</p><div class="budget-result"><div class="list-heading"><span>COMMUNITY PLAN</span><span>APPROVED</span></div>'+needs.map(n=>'<div class="school-resource"><span>'+n.name+'</span><strong>'+dollars(budgetState[n.id])+'</strong></div>').join('')+'<div class="budget-result-total"><span>Total allocated</span><strong>'+dollars(totalBudget)+'</strong></div></div><button id="nextChapter" class="primary">Continue to Chapter 7</button><button id="again" class="secondary">Replay chapter</button><button id="backMenu" class="secondary">Main menu</button>');
 else if(activeChapter===4)modal('<div class="completion-icon">◆</div><div class="eyebrow">CHAPTER 05 COMPLETE</div><div class="scholarship-letter"><div class="letter-top">WAYNE STATE UNIVERSITY</div><h2>Scholarship<br>Acquired</h2><p class="letter-name">ALI</p><div class="letter-rule"></div><p>Information Technology<br>&amp; Business Administration</p><div class="letter-score">ACADEMIC CHALLENGE · '+quizState.score+' / '+questions.length+'</div></div><h3 class="reward-title">Against All Odds</h3><p>You passed the challenge and earned your scholarship!</p><button id="nextChapter" class="primary">Continue to Chapter 6</button><button id="again" class="secondary">Replay chapter</button><button id="backMenu" class="secondary">Main menu</button>');
 else if(activeChapter===3)modal('<div class="completion-icon">◆</div><div class="eyebrow">CHAPTER 04 COMPLETE</div><h2>A Second<br>Chance</h2><p>You made three new friends and brightened their day.</p><div class="list-heading"><span>KIND ACTS</span><span>3 / 3</span></div><button id="nextChapter" class="primary">Continue to Chapter 5</button><button id="again" class="secondary">Replay chapter</button><button id="backMenu" class="secondary">Main menu</button>');
 else if(activeChapter===2)modal('<div class="completion-icon">◆</div><div class="eyebrow">CHAPTER 03 COMPLETE</div><h2>Neighborhood<br>Legend</h2><p>Nice shots! You’ve earned your place on the court.</p><div class="list-heading"><span>BUCKETS</span><span>'+neighborhood.state.makes+' / 5</span></div><button id="nextChapter" class="primary">Continue to Chapter 4</button><button id="again" class="secondary">Replay chapter</button><button id="backMenu" class="secondary">Main menu</button>');
 else if(activeChapter===1)modal('<div class="completion-icon">◆</div><div class="eyebrow">CHAPTER 02 COMPLETE</div><h2>Certified<br>Troublemaker</h2><p>You made it to class. Somehow, that counts as a win!</p><div class="list-heading"><span>STRIKES</span><span>'+school.state.strikes+' / 3</span></div><button id="nextChapter" class="primary">Continue to Chapter 3</button><button id="again" class="secondary">Replay chapter</button><button id="backMenu" class="secondary">Main menu</button>');
 else modal('<div class="completion-icon">◆</div><div class="eyebrow">CHAPTER 01 COMPLETE</div><h2>A New Life<br>in America</h2><p>An unexpected opportunity! You win a trip to America!</p><button id="nextChapter" class="primary">Continue to Chapter 2</button><button id="again" class="secondary">Replay chapter</button><button id="backMenu" class="secondary">Main menu</button>');
 $('again').onclick=()=>enterGame();$('backMenu').onclick=showMenu;if($('nextChapter'))$('nextChapter').onclick=()=>{if(replayFromHome)returnToHome();else enterGame(activeChapter+1);};addHomeReturn();
}
function timeOut(cause='time'){mode='failed';keys.clear();$('prompt').hidden=true;$('touchInteract').hidden=true;$('touchPaper').hidden=true;
 const title=cause==='strikes'?'Too much trouble':activeChapter?'The bell rang!':'Try again';
 const message=activeChapter?(cause==='strikes'?'Three strikes. Time to try a different route.':'Class has started. Try the hallway again.'): 'You ran out of time! Try collecting the three items again.';
 modal('<div class="eyebrow">'+(cause==='strikes'?'MISSION FAILED':'TIME EXPIRED')+'</div><h2>'+title+'</h2><p>'+message+'</p><button id="retry" class="primary">Restart chapter</button><button id="backMenu" class="secondary">Main menu</button>');$('retry').onclick=()=>enterGame();$('backMenu').onclick=showMenu;addHomeReturn();
}
function updateSchoolHud(){
 const st=school.state;$('objective-text').textContent=st.seen?'Teacher spotted you! Break line of sight.':st.checkpoint?'Make it to Room 208 before the bell.':'Reach the checkpoint, then Room 208.';
 $('strikes-text').textContent=st.strikes+' / 3';[...$('strikes-bar').children].forEach((el,i)=>el.classList.toggle('struck',i<st.strikes));
 $('suspicion-fill').style.width=(st.suspicion*100)+'%';$('suspicion-fill').style.background=st.seen?'#e6745f':'#edbd65';
 $('suspicion-text').textContent=st.seen?'Spotted!':st.suspicion>.01?'Losing sight':st.grace>0?'Safe':'Clear';
 $('paper-count').textContent=String(st.balls);$('checkpoint-label').textContent=st.checkpoint?'Reached':'Not reached';$('checkpoint-label').classList.toggle('active',st.checkpoint);
 $('touchPaper').hidden=!touchDevice||mode!=='playing';$('touchPaper').disabled=st.balls<=0||!!st.throw;
}
function throwPaper(){
 if(mode!=='playing'||activeChapter!==1)return;
 if(school.throwPaper(player.root.position,player.root.rotation.y)){beep();showToast('Paper ball thrown.');updateSchoolHud();}
 else if(school.state.balls===0)showToast('No paper balls left.');
}
function updateSchool(dt){
 const result=school.update(dt,player.root.position,elapsed);if(result.cue)showToast(result.cue);
 if(result.checkpointReached){showToast('Checkpoint reached. Keep going!');beep();}
 if(result.caught){if(school.state.strikes>=3){updateSchoolHud();timeOut('strikes');return;}
  const spawn=school.state.checkpoint?school.checkpoint:school.spawn;player.root.position.set(spawn.x,0,spawn.z);player.root.rotation.y=0;yaw=0;motor.reset();jumpQueued=false;player.resetPose?.();keys.clear();camera.position.set(spawn.x,4.1,spawn.z+4.3);cameraTarget.set(spawn.x,1.05,spawn.z);
  showToast('Caught! Strike '+school.state.strikes+' of 3.');time=Math.max(0,time-4);
 }if(result.complete&&mode==='playing')completeMission();updateSchoolHud();
}
const bestCourt=()=>{try{return Number(localStorage.getItem('ali-court-best'))||0}catch{return 0}};
function updateCourtHud(){
 const st=neighborhood.state;
 $('objective-text').textContent=st.active?'Make at least 3 of 5 shots.':'Head to the gold marker on the basketball court.';
 $('court-score').textContent=st.makes;$('court-attempts').textContent=st.shots+'/5';$('court-best').textContent=Math.max(st.makes,bestCourt())+' / 5';
 [...$('court-dots').children].forEach((el,i)=>{el.className=st.results[i]==='made'?'made':st.results[i]?'used':i<st.shots?'pending':''});
 $('shot-ui').hidden=!(mode==='playing'&&st.active&&!st.outcome);$('game').classList.toggle('court-active',st.active);$('jump-label').textContent=st.active?'Shoot':skating?'Ollie':'Jump';
 $('shot-status').textContent=st.feedback||'Time your release';
 $('shot-percent').textContent=Math.round(st.power*100)+'%';
 $('shot-needle').style.left=(st.power*100)+'%';
 $('shoot-button').disabled=!!st.flight||!!st.outcome;
}
function beginCourt(){
 const st=neighborhood.state;if(st.active)return;
 setSkating(false);$('touchSkate').hidden=true;keys.clear();motor.reset();jumpQueued=false;player.root.position.set(neighborhood.spot.x,0,neighborhood.spot.z);
 player.root.rotation.y=0;yaw=0;neighborhood.begin();nearest=null;$('prompt').hidden=true;$('touchInteract').hidden=true;
 beep();updateCourtHud();renderer.domElement.focus();
}
function shootBasketball(){
 if(mode!=='playing'||activeChapter!==2||!neighborhood.state.active)return;
 if(neighborhood.shoot()){beep();updateCourtHud();renderer.domElement.focus();}
}
function updateCourt(dt){
 const st=neighborhood.state,result=neighborhood.update(dt,elapsed);
 // Raise the hands into a basic release pose, then return to the stance.
 const f=st.flight?st.flight.t:0,shooting=st.flight?Math.max(0,1-f*2.2):0;
 player.body.position.y=-.028*(1-shooting)+.04*shooting;player.setFoot?.(0,.085,0,.035);player.setFoot?.(1,.085,0,.035);
 player.arms.forEach(({arm,elbow},i)=>{arm.rotation.x=1.08+shooting*1.08;elbow.rotation.x=.92-shooting*.68;arm.rotation.z=(i?-1:1)*.10;});
 if(result){try{localStorage.setItem('ali-court-best',String(Math.max(bestCourt(),st.makes)));}catch{}}
 updateCourtHud();
 if(result==='won'){completeMission();}
 else if(result==='retry'){
  mode='failed';keys.clear();$('shot-ui').hidden=true;
  modal('<div class="eyebrow">CHALLENGE COMPLETE</div><h2>One more round?</h2><p>You made '+st.makes+' of five shots. You need three buckets to earn Neighborhood Legend. You can retry as many times as you like.</p><button id="retryCourt" class="primary">Try again</button><button id="backMenu" class="secondary">Main menu</button>');
  $('retryCourt').onclick=()=>{mode='playing';hideModal();neighborhood.reset();beginCourt();};$('backMenu').onclick=showMenu;addHomeReturn();
 }
}
function updateSkateControl(){
 const riding=activeChapter===2&&skating;const court=activeChapter===2&&neighborhood?.state.active;
 const action=activeChapter===6?'Backflip':court?'Shoot':riding?'Ollie':'Jump';$('jump-label').textContent=action;$('touchJump').textContent=action;$('touchJump').setAttribute('aria-label',action);
 $('touchSkate').hidden=activeChapter!==2||!touchDevice||mode!=='playing'||(neighborhood?.state.active??false);
 $('touchSkate').textContent=riding?'Hop off':'Ride skateboard';
 $('speed-control').textContent=activeChapter===2?(riding?'Hop off':'Skateboard'):activeChapter===3?'Walk only':'Sprint';
}
function setSkating(value){
 if(!skateboard)return;skating=value;
 if(skating)skateboard.setMounted(true);else skateboard.reset();
 velocity.multiplyScalar(.35);velocity.y=0;motor.grounded=true;motor.airTime=0;motor.jumpBuffer=0;jumpQueued=false;updateSkateControl();
}
function toggleSkate(){
 if(mode!=='playing'||activeChapter!==2||neighborhood.state.active||!motor.grounded)return;
 setSkating(!skating);showToast(skating?'Skateboard equipped.':'Back on foot.');
}
function updateWardHud(){
 const st=ward.state;const tasks=[['teddyChild','Return the teddy bear'],['memoryChild','Play a matching game'],['drawingChild','Deliver a drawing']];
 $('ward-progress').textContent=st.helped.size+' / 3';
 $('objective-text').textContent='Spend some time with the kids in the ward.';
 $('ward-checklist').innerHTML=tasks.map(([id,label])=>'<li class="'+(st.helped.has(id)?'done':'')+'"><span class="ward-check">'+(st.helped.has(id)?'✓':'')+'</span><span>'+label+'</span></li>').join('');
 $('ward-teddy').textContent=st.helped.has('teddyChild')?'Delivered':st.toy?'Found':'Find it';
 $('ward-drawing').textContent=st.helped.has('drawingChild')?'Delivered':st.drawing?'Found':'Find it';
 ward.refresh();
}
function updateWardPrompt(){
 const p=player.root.position;nearest=null;let best=Infinity;
 for(const item of wardTasks){if(!ward.available(item))continue;let d=Math.hypot(p.x-item.x,p.z-item.z);if(d<1.7&&d<best){best=d;nearest=item;}}
 $('prompt').hidden=!nearest;$('touchInteract').hidden=!nearest||!touchDevice;
 if(nearest)$('prompt-text').textContent=nearest.id==='teddyChild'&&ward.state.toy?'Return the teddy bear':nearest.id==='drawingChild'&&ward.state.drawing?'Deliver the drawing':nearest.action;
}
function returnWard(){hideModal();mode='playing';keys.clear();renderer.domElement.focus();}
function wardDialog(title,body,button,callback){
 mode='activity';keys.clear();velocity.set(0,0,0);$('prompt').hidden=true;$('touchInteract').hidden=true;
 modal('<div class="eyebrow">MAKE THEIR DAY</div><h2>'+title+'</h2><p>'+body+'</p><button id="wardContinue" class="primary">'+button+'</button>');
 $('wardContinue').onclick=callback;
}
function finishKindAct(id){
 ward.state.helped.add(id);if(id==='teddyChild')ward.state.toy=false;if(id==='drawingChild')ward.state.drawing=false;
 updateWardHud();nearest=null;beep();if(ward.state.helped.size===3)completeMission();else{returnWard();showToast('A little kindness goes a long way.');}
}
function interactWard(){
 if(!nearest||!ward.available(nearest))return;
 const item=nearest,st=ward.state;nearest=null;
 $('prompt').hidden=true;$('touchInteract').hidden=true;
 if(item.id==='toy'){st.toy=true;beep();updateWardHud();showToast('Teddy bear found. Return it to the child by the blue couch.');}
 else if(item.id==='drawing'){st.drawing=true;beep();updateWardHud();showToast('Drawing collected. Share it with the child by the window.');}
 else if(item.id==='teddyChild'){
  if(!st.toy)wardDialog('A missing friend','“I can’t find my teddy. I think I left it near the toy shelf.”','I’ll look for it',returnWard);
  else wardDialog('A familiar face','“You found him! Thanks for looking.”<br><br>Sometimes the smallest thing can make a difficult day a little better.','You’re welcome',()=>finishKindAct(item.id));
 }else if(item.id==='drawingChild'){
  if(!st.drawing)wardDialog('Something to look at','“It gets a little boring in here sometimes.”<br><br>There’s a drawing on the art table that might brighten the room.','I’ll bring something',returnWard);
  else wardDialog('A splash of color','“Did you make this for me? I love the colors.”<br><br>You sit together for a moment.','Stay a while',()=>finishKindAct(item.id));
 }else if(item.id==='memoryChild'){
  wardDialog('Want to play?','“I’ve got a few matching cards. Want to play a round with me?”','Let’s play',()=>{memoryState=newMemory();renderMemory();});
 }
}
const cardSymbols={Sun:'☀',Star:'★',Heart:'♥'};
function renderMemory(){
 mode='activity';const st=memoryState,done=memoryComplete(st);
 const desc=done?'“We got them all! That was fun.”':st.mistake?'Not quite a match. Choose another card to try again.':st.open.length===1?'Find its matching card.':'Find the three pairs. No rush.';
 modal('<div class="eyebrow">A GAME TOGETHER</div><h2>Match the cards</h2><p id="memory-status">'+desc+'</p><div class="list-heading"><span>PAIRS FOUND</span><span>'+st.matched.length/2+' / 3</span></div><div class="memory-grid">'+st.deck.map((value,i)=>{
  const matched=st.matched.includes(i),opened=st.open.includes(i),visible=matched||opened;
  return '<button class="memory-card '+(matched?'matched':opened?'flipped':'')+'" data-card="'+i+'" aria-label="Card '+(i+1)+(visible?': '+value:': face down')+'" '+(matched||opened?'disabled':'')+'>'+(visible?'<span class="symbol '+value.toLowerCase()+'">'+cardSymbols[value]+'</span><span>'+value+'</span>':'<span class="card-back">✦</span>')+'</button>';
 }).join('')+'</div>'+(done?'<button id="memoryDone" class="primary">Good game!</button>':'<button id="memoryExit" class="secondary">Back to ward</button>'));
 document.querySelectorAll('button[data-card]').forEach(b=>b.onclick=()=>{memoryState=flipCard(memoryState,Number(b.dataset.card));beep();renderMemory();});
 if(done)$('memoryDone').onclick=()=>finishKindAct('memoryChild');else $('memoryExit').onclick=returnWard;
}
function updateCampusHud(){
 const c=campus.state;
 $('objective-text').textContent=c.started?'Answer at least four of five questions.':'Reach the classroom in State Hall.';
 $('quiz-progress').textContent=(quizState?.history.length??0)+' / '+questions.length;$('quiz-score').textContent=quizState?.score??0;
 const labels=[['study','Academic life'],['community','Student life']];
 $('campus-progress').textContent=c.visited.size+' / 2';
 $('campus-checklist').innerHTML=labels.map(([id,label])=>'<li class="'+(c.visited.has(id)?'done':'')+'"><span class="ward-check">'+(c.visited.has(id)?'✓':'')+'</span><span>'+label+'</span></li>').join('');
}
function updateCampusPrompt(){
 const p=player.root.position;nearest=null;let best=Infinity;
 for(const spot of campusSpots){if(campus.state.visited.has(spot.id))continue;const d=Math.hypot(p.x-spot.x,p.z-spot.z);if(d<1.85&&d<best){best=d;nearest=spot;}}
 $('prompt').hidden=!nearest;$('touchInteract').hidden=!nearest||!touchDevice;if(nearest)$('prompt-text').textContent=nearest.action;
}
function returnCampus(){mode='playing';hideModal();keys.clear();velocity.set(0,0,0);renderer.domElement.focus();}
function interactCampus(){
 if(!nearest)return;const spot=nearest;nearest=null;keys.clear();velocity.set(0,0,0);$('prompt').hidden=true;$('touchInteract').hidden=true;mode='activity';
 if(spot.id==='study'){
  campus.visit(spot.id);updateCampusHud();beep();
  modal('<div class="eyebrow">CAMPUS MEMORY</div><h2>Academic life</h2><p>Your next challenge awaits in State Hall. Get ready to test your knowledge of technology and problem solving.</p><button id="campusBack" class="primary">Back to campus</button>');$('campusBack').onclick=returnCampus;
 }else if(spot.id==='community'){
  campus.visit(spot.id);updateCampusHud();beep();
  modal('<div class="eyebrow">CAMPUS MEMORY</div><h2>Student life</h2><p>Check out the student organizations, volunteering opportunities and campus events.</p><button id="campusBack" class="primary">Back to campus</button>');$('campusBack').onclick=returnCampus;
 }else{campus.state.started=true;quizState=newQuiz();updateCampusHud();renderQuiz();}
}
function renderQuiz(){
 mode='activity';const q=questions[quizState.index],a=quizState,correct=a.answered&&a.selected===q.answer;
 const progress='<div class="quiz-segments">'+questions.map((_,i)=>'<i class="'+(i<a.history.length?(a.history[i]?'right':'wrong'):i===a.index?'current':'')+'"></i>').join('')+'</div>';
 const choices=q.options.map((option,i)=>{
  const selected=a.selected===i;const result=a.answered?(i===q.answer?'correct':selected?'incorrect':''):'';
  return '<button type="button" class="quiz-option '+(selected?'selected ':'')+result+'" data-answer="'+i+'" aria-pressed="'+selected+'" '+(a.answered?'disabled':'')+'><span class="quiz-letter">'+String.fromCharCode(65+i)+'</span><span>'+option+'</span>'+(a.answered&&i===q.answer?'<span class="quiz-check">✓</span>':'')+'</button>';
 }).join('');
 const feedback=a.answered?'<div class="quiz-feedback '+(correct?'is-correct':'is-incorrect')+'" role="status"><strong>'+(correct?'Correct!':'Not quite.')+'</strong><span>'+q.explanation+'</span></div>':'';
 modal('<div class="eyebrow">ACADEMIC CHALLENGE · '+q.category.toUpperCase()+'</div><div class="quiz-meta"><span>Question '+(a.index+1)+' of '+questions.length+'</span><strong>Score: '+a.score+'</strong></div>'+progress+'<h2 class="quiz-question">'+q.question+'</h2>'+(q.code?'<pre class="quiz-code"><code>'+q.code.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')+'</code></pre>':'')+'<div class="quiz-choices">'+choices+'</div>'+feedback+(a.answered?'<button id="quizNext" class="primary">'+(a.index===questions.length-1?'View results':'Next question')+'</button>':'<button id="quizSubmit" class="primary" '+(a.selected===null?'disabled':'')+'>Submit answer</button>')+'<button id="quizExit" class="secondary">Back to campus</button>');
 document.querySelectorAll('#modal-card button[data-answer]').forEach(el=>el.onclick=()=>{quizState=selectAnswer(quizState,Number(el.dataset.answer));renderQuiz();$('quizSubmit')?.focus();});
 if(a.answered)$('quizNext').onclick=()=>{quizState=nextQuestion(quizState);if(quizState.done)finishQuiz();else renderQuiz();};
 else $('quizSubmit').onclick=()=>{quizState=submitAnswer(quizState);if(quizState.answered){beep();updateCampusHud();renderQuiz();}};
 $('quizExit').onclick=()=>{campus.state.started=false;quizState=null;updateCampusHud();returnCampus();};
}
function finishQuiz(){
 if(passed(quizState)){completeMission();return;}
 modal('<div class="eyebrow">ACADEMIC CHALLENGE COMPLETE</div><h2>Keep learning.</h2><p>You answered '+quizState.score+' of '+questions.length+' questions correctly. Four correct answers earn the scholarship achievement. You can try again as many times as you like.</p><button id="quizRetry" class="primary">Try again</button><button id="quizBack" class="secondary">Back to campus</button>');
 $('quizRetry').onclick=()=>{quizState=newQuiz();updateCampusHud();renderQuiz();};
 $('quizBack').onclick=()=>{campus.state.started=false;quizState=null;updateCampusHud();returnCampus();};
}
function updateDetroitHud(){
 const st=detroit.state;
 $('objective-text').textContent=st.heard.size===needs.length?'Head to the gold marker at City Hall.':'Speak with all four neighborhood residents.';
 $('resident-progress').textContent=st.heard.size+' / '+needs.length;
 $('resident-checklist').innerHTML=needs.map(n=>'<li class="'+(st.heard.has(n.id)?'done':'')+'"><span class="ward-check">'+(st.heard.has(n.id)?'✓':'')+'</span><span>'+n.name+'</span></li>').join('');
 $('office-status').textContent=st.heard.size===needs.length?'Ready':'Listen first';
}
function updateDetroitPrompt(){
 const p=player.root.position;nearest=null;let best=Infinity;
 for(const item of [...needs,officeSpot]){if(!detroit.available(item))continue;let d=Math.hypot(p.x-item.x,p.z-item.z);if(d<1.95&&d<best){best=d;nearest=item;}}
 $('prompt').hidden=!nearest;$('touchInteract').hidden=!nearest||!touchDevice;if(nearest)$('prompt-text').textContent=nearest.action;
}
function returnDetroit(){mode='playing';hideModal();keys.clear();velocity.set(0,0,0);renderer.domElement.focus();}
function interactDetroit(){
 if(!nearest||!detroit.available(nearest))return;const item=nearest;nearest=null;keys.clear();velocity.set(0,0,0);mode='activity';$('prompt').hidden=true;$('touchInteract').hidden=true;
 if(item.id==='office'){renderBudget();return;}
 modal('<div class="eyebrow">NEIGHBORHOOD VOICES</div><h2>'+item.person+'</h2><div class="resident-quote"><p>'+item.request+'</p></div><div class="resident-note"><span>'+item.name+'</span><strong>Minimum '+dollars(item.minimum)+'</strong><p>'+item.detail+'.</p></div><button id="hearResident" class="primary">Add to community plan</button><button id="residentBack" class="secondary">Back to neighborhood</button>');
 $('hearResident').onclick=()=>{detroit.hear(item.id);updateDetroitHud();beep();returnDetroit();showToast(detroit.state.heard.size===needs.length?'All residents heard. Head to City Hall.':'Community need recorded.');};
 $('residentBack').onclick=returnDetroit;
}
function renderBudget(){
 if(detroit.state.heard.size!==needs.length)return;
 mode='activity';
 modal('<div class="eyebrow">CITY HALL · COMMUNITY DEVELOPMENT</div><h2>Allocate your budget</h2><p class="budget-instruction">Use the $5,000 controls to meet every minimum and allocate the full budget.</p><div class="budget-summary"><div><span>MISSION BUDGET</span><strong>'+dollars(totalBudget)+'</strong></div><div><span>REMAINING</span><strong id="budget-remaining" aria-live="polite"></strong></div></div><div class="budget-track"><div id="budget-fill"></div></div><div class="budget-list">'+needs.map(n=>'<section class="budget-row" data-need="'+n.id+'"><div class="budget-row-title"><strong>'+n.name+'</strong><span class="budget-status" id="status-'+n.id+'"></span></div><div class="budget-detail">'+n.detail+' · Min '+dollars(n.minimum)+'</div><div class="budget-amount"><button type="button" id="minus-'+n.id+'" aria-label="Decrease '+n.name+' by $5,000">−</button><strong id="amount-'+n.id+'"></strong><button type="button" id="plus-'+n.id+'" aria-label="Increase '+n.name+' by $5,000">+</button></div><div class="need-track"><div id="fill-'+n.id+'"></div></div></section>').join('')+'</div><div id="budget-advice" role="status"></div><button id="submitPlan" class="primary">Submit community plan</button><div class="budget-actions"><button id="resetBudget" class="secondary">Reset budget</button><button id="budgetExit" class="secondary">Back to neighborhood</button></div>');
 for(const n of needs)for(const [prefix,delta] of [['minus-',-step],['plus-',step]])$(prefix+n.id).onclick=()=>{budgetState=adjustAllocation(budgetState,n.id,delta);syncBudget();};
 $('resetBudget').onclick=()=>{budgetState=newBudget();syncBudget();};
 $('budgetExit').onclick=returnDetroit;
 $('submitPlan').onclick=()=>{if(canSubmit(budgetState)&&detroit.state.heard.size===needs.length)completeMission();};
 syncBudget();
}
function syncBudget(){
 const left=remaining(budgetState),count=funded(budgetState);
 $('budget-remaining').textContent=dollars(left);$('budget-fill').style.width=(100-left/totalBudget*100)+'%';
 for(const n of needs){const amount=budgetState[n.id],met=amount>=n.minimum;
  $('amount-'+n.id).textContent=dollars(amount);$('status-'+n.id).textContent=met?'✓ Met':'Underfunded';$('status-'+n.id).classList.toggle('met',met);
  $('minus-'+n.id).disabled=amount<step;$('plus-'+n.id).disabled=left<step;
  $('fill-'+n.id).style.width=Math.min(100,amount/n.minimum*100)+'%';$('fill-'+n.id).classList.toggle('met',met);
 }
 $('budget-advice').textContent=canSubmit(budgetState)?'All four needs are funded. Your plan is ready!':count+' of 4 needs funded. '+(left===0?'Reallocate funds to meet each minimum.':count===4?'Allocate the remaining funds to a priority of your choice.':'Fund the remaining community needs.');
 $('submitPlan').disabled=!canSubmit(budgetState);
}
function updateHomeHud(){
 $('objective-text').textContent='Explore your world. Discover the objects that tell your story.';
 $('home-progress').textContent=homeVisited.size+' / '+spots.length;
 $('home-discovery-fill').style.width=(homeVisited.size/spots.length*100)+'%';
 home.updateVisited(homeVisited);
}
function updateHomePrompt(){
 const p=player.root.position;nearest=null;let best=1.85;
 for(const spot of spots){const d=Math.hypot(p.x-spot.x,p.z-spot.z);if(d<best){best=d;nearest=spot;}}
 $('prompt').hidden=!nearest;$('touchInteract').hidden=!nearest||!touchDevice;
 if(nearest)$('prompt-text').textContent='Explore '+nearest.label;
}
function markHomeVisited(id){if(!getSpot(id))return;const fresh=!homeVisited.has(id);homeVisited.add(id);try{localStorage.setItem('ali-portfolio-visited',JSON.stringify([...homeVisited]));}catch{}updateHomeHud();if(fresh)beep();}
function returnHomeWorld(){closePhoneVisual();mode='playing';keys.clear();hideModal();velocity.set(0,0,0);renderer.domElement.focus();}
function returnToHome(){replayFromHome=false;enterGame(6);returnHomeWorld();showToast('Welcome back!');}
function addHomeReturn(){
 if(!replayFromHome||activeChapter===6)return;
 const next=$('nextChapter');if(next)next.textContent='Return to portfolio';
 else if(!$('returnHome')){const b=document.createElement('button');b.id='returnHome';b.className='secondary';b.textContent='Return to portfolio';b.onclick=returnToHome;$('modal-card').append(b);}
}
function launchMemory(i){replayFromHome=true;enterGame(i);}
function pauseForPortfolio(){mode='activity';keys.clear();velocity.set(0,0,0);$('prompt').hidden=true;$('touchInteract').hidden=true;}
function openWardrobe(){
 if(activeChapter!==6||backflip.active)return;pauseForPortfolio();
 const outfit=getOutfit();
 const options=(kind,choices)=>choices.map(c=>'<button class="wardrobe-swatch '+(outfit[kind]===c.id?'selected':'')+'" data-kind="'+kind+'" data-color="'+c.id+'" aria-pressed="'+(outfit[kind]===c.id)+'"><span style="background:#'+c.hex.toString(16).padStart(6,'0')+'"></span>'+c.name+'</button>').join('');
 modal('<div class="eyebrow">ALI · WARDROBE</div><h2>Change outfit</h2><p>Pick your sweater and sweatpants. Changes save automatically on this device.</p><div class="wardrobe-label">Sweater</div><div class="wardrobe-grid">'+options('sweater',sweaterColors)+'</div><div class="wardrobe-label">Sweatpants</div><div class="wardrobe-grid">'+options('pants',pantsColors)+'</div><button class="primary" id="wardrobeDone">Back to game</button><button class="secondary" id="wardrobeReset">Reset to original</button>');
 document.querySelectorAll('[data-kind]').forEach(b=>b.onclick=()=>{const o=getOutfit();o[b.dataset.kind]=b.dataset.color;saveOutfit(o);homePlayer.applyOutfit();document.querySelectorAll('[data-kind="'+b.dataset.kind+'"]').forEach(x=>{const selected=x===b;x.classList.toggle('selected',selected);x.setAttribute('aria-pressed',String(selected));});});
 $('wardrobeReset').onclick=()=>{saveOutfit({sweater:'charcoal',pants:'charcoal'});homePlayer.applyOutfit();openWardrobe();};
 $('wardrobeDone').onclick=()=>{returnHomeWorld();showToast('Outfit updated. Press C to look at your character.');};
}
function showPortfolio(){
 if(activeChapter!==6||backflip.active)return;
 pauseForPortfolio();
 modal('<div class="eyebrow">CHAPTER 07 · PORTFOLIO</div><h2>Explore your world</h2><p>Discover the room at your own pace, or open any object here. '+homeVisited.size+' of '+spots.length+' discovered.</p><div class="hub-index">'+spots.map(s=>'<button class="hub-index-item" data-spot="'+s.id+'"><span class="hub-icon">'+s.icon+'</span><span>'+s.label+'</span><span class="hub-seen">'+(homeVisited.has(s.id)?'✓':'→')+'</span></button>').join('')+'</div><button class="primary" id="backWorld">Back to world</button><button class="secondary" id="finishStory">Finish the story</button>');
 document.querySelectorAll('[data-spot]').forEach(el=>el.onclick=()=>renderPortfolioSpot(el.dataset.spot));$('backWorld').onclick=returnHomeWorld;$('finishStory').onclick=completeMission;
}
function renderPortfolioSpot(id){
 const spot=getSpot(id);if(!spot)return;pauseForPortfolio();markHomeVisited(id);
 let content='';
 if(id==='computer')content=projectsProfile();
 if(id==='resume')content=professionalProfile();
 if(id==='map')content='<p>Explore your next adventure.</p><div class="portfolio-card"><strong>Detroit</strong><p>Build opportunities through technology and community service.</p></div><div class="portfolio-card"><strong>Egypt</strong><p>Explore ways to support local communities.</p></div><div class="portfolio-card"><strong>Future</strong><p>Learn, create and make a positive impact wherever you go.</p></div>';
 if(id==='books')content=educationProfile();
 if(id==='tv')content='<p>Take on new challenges. See what happens along the way.</p>'+videos.map(v=>'<div class="portfolio-card"><strong>▶ '+v+'</strong></div>').join('')+'<p class="credits">YouTube channel link not provided yet.</p>';
 if(id==='album')content='<p>Revisit any memory from the first six chapters.</p>'+chapters.slice(0,6).map((c,i)=>'<button class="chapter-row" data-memory="'+i+'"><span>'+String(i+1).padStart(2,'0')+' · '+c.title+'</span><span>PLAY</span></button>').join('');
 if(id==='phone')content=contactProfile();
 if(id==='ball')content='<p>Head back to the neighborhood court and try to beat your best score.</p><button class="primary" data-memory="2">Play basketball</button>';
 if(id==='board')content='<p>Take a ride around the neighborhood. Press SHIFT to hop on or off your skateboard.</p><button class="primary" data-memory="2">Go skateboarding</button>';
 if(id==='door')content='<p>The neighborhood is yours to explore. Walk around, find the basketball and skateboard, or return to the room.</p><button class="primary" id="stepOutside">Step outside</button>';
 modal('<div class="eyebrow">PORTFOLIO · '+spot.label.toUpperCase()+'</div><h2>'+spot.title+'</h2>'+content+'<button class="secondary" id="backIndex">Portfolio index</button><button class="secondary" id="backWorld">Keep exploring</button>');
 document.querySelectorAll('[data-memory]').forEach(el=>el.onclick=()=>launchMemory(Number(el.dataset.memory)));
 $('backIndex').onclick=showPortfolio;$('backWorld').onclick=returnHomeWorld;
 if($('stepOutside'))$('stepOutside').onclick=()=>{player.root.position.set(0,0,5);motor.reset();jumpQueued=false;player.root.rotation.y=Math.PI;yaw=Math.PI;returnHomeWorld();};
}

const unlocked=item=>!item.requires||item.requires.every(id=>collected.has(id));
function updateHud(){const seconds=Math.max(0,Math.ceil(time));$('timer').textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');$('timer').style.color=seconds<20?'#ff796c':'';$('timer-fill').style.width=(Math.max(0,time)/120*100)+'%';$('timer-fill').style.background=seconds<20?'#ed6558':'';
$('timed-objectives').hidden=activeChapter>=2||(activeChapter===0&&huntComplete(collected));
if(activeChapter===6){updateHomeHud();return;}if(activeChapter===5){updateDetroitHud();return;}if(activeChapter===4){updateCampusHud();return;}if(activeChapter===3){updateWardHud();return;}if(activeChapter===2){updateCourtHud();return;}if(activeChapter===1){updateSchoolHud();return;}
const done=huntComplete(collected);
$('progress').textContent=Math.min(3,collected.size)+' / 3';
$('checklist').innerHTML=missionItems.map(i=>'<li class="'+(collected.has(i.id)?'done':unlocked(i)?'':'locked')+'"><span class="check">'+(collected.has(i.id)?'✓':unlocked(i)?'':'·')+'</span><span>'+i.name+'</span></li>').join('');
$('objective-text').textContent=done?'Leave the hospital and meet the raffle seller.':'Collect the paperwork, supplies and instructions for your baby.';
for(const m of world.markers)m.group.visible=unlocked(m.item)&&!collected.has(m.item.id);hospital.setExitOpen(done);
}
function startRaffle(){
 if(mode!=='playing'||!canMeetSeller(collected,player.root.position))return;
 mode='cinematic';keys.clear();motor.stop();jumpQueued=false;nearest=null;raffleTime=0;
 raffleCamStart.copy(camera.position);raffleTargetStart.copy(cameraTarget);
 $('hud').classList.add('cinema');$('cinematic').hidden=false;$('subtitle-speaker').textContent='';$('subtitle-line').textContent='';
 hospital.markers.forEach(m=>m.group.visible=false);$('toast').classList.remove('show');$('prompt').hidden=true;$('touchInteract').hidden=true;
 player.root.rotation.y=Math.PI;player.resetPose();raffleSeller.resetPose();
 hospital.ticket.visible=false;
}
function finishRaffle(){
 if(mode!=='cinematic')return;
 collected.add('ticket');$('cinematic').hidden=true;updateHud();completeMission();
}
function updateRaffle(dt){
 raffleTime=Math.min(raffleDuration,raffleTime+dt);const t=raffleTime,vx=hospital.vendorX,vz=hospital.vendorZ;
 const ease=x=>{x=THREE.MathUtils.clamp(x,0,1);return x*x*(3-2*x)};
 const v=(x,y,z)=>new THREE.Vector3(x,y,z);
 const wide=v(vx-2.3,2.15,vz-3.6),close=v(vx-1.02,1.93,vz-2.12),reveal=v(vx-.70,1.84,vz-1.87);
 const target=v(vx,1.39,vz-.18),head=v(vx,1.64,vz);
 if(t<1.4){camera.position.copy(raffleCamStart).lerp(wide,ease(t/1.4));cameraTarget.copy(raffleTargetStart).lerp(target,ease(t/1.4));}
 else if(t<4.9){camera.position.copy(wide).lerp(close,ease((t-1.4)/3.5));cameraTarget.copy(target).lerp(head,ease((t-1.4)/3.5));}
 else{camera.position.copy(close).lerp(reveal,ease((t-4.9)/2.4));cameraTarget.copy(head).lerp(v(vx,1.48,vz-.10),ease((t-4.9)/2.4));}
 camera.fov=THREE.MathUtils.lerp(55,39,ease(t/3.5));camera.updateProjectionMatrix();camera.lookAt(cameraTarget);
 raffleSeller.animate(t,0,{dt,distance:0,grounded:true});player.animate(t,0,{dt,distance:0,grounded:true});
 const greeting=ease((t-.9)/.65)*(1-ease((t-2.65)/.7)),read=ease((t-3)/.7)*(1-ease((t-4.8)/.5)),win=ease((t-4.85)/.55);
 const hand=raffleSeller.arms[0],other=raffleSeller.arms[1];
 hand.arm.rotation.set(.12+.7*greeting+.62*read+1.10*win,-.14,-.12-.24*win);
 hand.elbow.rotation.x=.13+.62*greeting+.87*read+.63*win;
 other.arm.rotation.set(.12+.46*read+.66*win,.08,.15+.22*win);other.elbow.rotation.x=.21+.55*read+.30*win;
 raffleSeller.head.rotation.x=.08*Math.sin(t*4)*greeting+.26*read-.10*win;raffleSeller.head.rotation.y=.06*Math.sin(t*3);
 if(t>3.15){if(hospital.ticket.parent!==hand.hand){hand.hand.add(hospital.ticket);hospital.ticket.position.set(0,-.09,-.014);hospital.ticket.rotation.set(Math.PI*.16,0,Math.PI*.09);}hospital.ticket.visible=true;}
 const beat=raffleBeat(t);$('subtitle-speaker').textContent=beat.speaker;$('subtitle-line').textContent=beat.line;
 if(t>=raffleDuration)finishRaffle();
}
function interact(){if(mode!=='playing'||!motor.grounded||activeChapter===6&&backflip.active)return;if(activeChapter===6){if(nearest)renderPortfolioSpot(nearest.id);return;}if(activeChapter===5){interactDetroit();return;}if(activeChapter===4){interactCampus();return;}if(activeChapter===3){interactWard();return;}if(activeChapter===2){if(neighborhood.state.active){shootBasketball();return;}if(nearest)beginCourt();return;}if(activeChapter||!nearest)return;let item=nearest;if(collected.has(item.id)||!unlocked(item))return;if(item.id==='ticket'){startRaffle();return;}collected.add(item.id);beep();updateHud();showToast(item.message);nearest=null;$('prompt').hidden=true;$('touchInteract').hidden=true;
if(huntComplete(collected))showToast('Search complete. The front door is open.');}
function move(dt){
 const x=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0),z=(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-(keys.has('KeyW')||keys.has('ArrowUp')?1:0);
 const pos=player.root.position,scale=player.root.scale.y;
 const indoor=(activeChapter===0&&pos.z<6.0)||activeChapter===1||activeChapter===3||(activeChapter===6&&Math.abs(pos.x)<8&&pos.z<2.22&&pos.z>-10.8);
 const opts={radius:.28*scale,base:skating?.146*scale:0,height:1.84*scale,ceiling:indoor?(activeChapter===6?3.56:3.25):Infinity,skate:skating,ward:activeChapter===3};
 let motion;
 if(activeChapter===6&&jumpQueued&&!backflip.active&&motor.grounded){
  if(!backflip.start(motor,world,pos,scale,opts.ceiling))showToast('Take a step into an open space to backflip.');
 }
 if(activeChapter===6&&backflip.active){
  const flip=backflip.update(dt,motor,world,pos,player.root.rotation,yaw,opts);motion=flip.motion;
  applyBackflipPose(player,flip.stage,flip.progress);
  if(!backflip.active)player.resetPose?.();
 }else{
  motion=motor.update(dt,world,pos,player.root.rotation,{x,z,jump:activeChapter!==6&&keys.has('Space'),jumpPressed:activeChapter!==6&&jumpQueued,walk:keys.has('AltLeft')||keys.has('AltRight'),sprint:activeChapter!==2&&(keys.has('ShiftLeft')||keys.has('ShiftRight'))},yaw,opts);
  if(skating)skateboard.pose(elapsed,motion.speed,dt,motion);else player.animate(elapsed,motion.speed,motion);
 }
 jumpQueued=false;
 $('game').dataset.backflip=activeChapter===6?backflip.stage:'idle';
 const shadow=player.root.userData.footShadow;if(shadow){shadow.position.y=(motor.grounded?pos.y-(skating?.146*scale:0):0)/scale-pos.y/scale+.07;shadow.material.opacity=.70/(1+Math.max(0,pos.y)*.8);}
 $('game').dataset.grounded=String(motor.grounded);
}
function updateCamera(dt){const p=player.root.position;
if(activeChapter===2&&neighborhood.state.active){
 desiredTarget.set(.0,2.15,-8.1);desiredCam.set(2.9,3.2,-1.5);
 let f=1-Math.exp(-dt*7);camera.position.lerp(desiredCam,f);cameraTarget.lerp(desiredTarget,f);camera.lookAt(cameraTarget);return;
}
const followY=Math.max(0,p.y)*.75;desiredTarget.set(p.x,(activeChapter===1?1.06:activeChapter===6?1.38:1.27)+followY,p.z);
let horizontal=camDist*Math.cos(pitch);desiredCam.set(p.x+Math.sin(yaw)*horizontal,(activeChapter===6?1.39:activeChapter?1.06:1.27)+camDist*Math.sin(pitch)+followY,p.z+Math.cos(yaw)*horizontal);
const backLimit=world.bounds.minZ-.1;
if(desiredCam.z<backLimit){let amount=(p.z-backLimit)/Math.max(.01,p.z-desiredCam.z);desiredCam.lerp(desiredTarget,1-Math.max(.28,amount));desiredCam.y=Math.max(desiredCam.y,2.3);}
if(activeChapter){
 let dx=desiredCam.x-p.x,dz=desiredCam.z-p.z,len=Math.hypot(dx,dz);
 if(len>.1){let nearest=len;for(const o of world.obstacles){if((o.height??2)<1.1)continue;let hit=rayBox(p.x,p.z,dx/len,dz/len,o,len);if(hit<len&&desiredTarget.y+(desiredCam.y-desiredTarget.y)*hit/len<(o.height??2)+.2)nearest=Math.min(nearest,hit);}
 if(nearest<len)desiredCam.lerp(desiredTarget,1-Math.max(.30,(nearest-.18)/len));}
}
let f=1-Math.exp(-dt*8.5);camera.position.lerp(desiredCam,f);cameraTarget.lerp(desiredTarget,f);camera.lookAt(cameraTarget);}
function updatePrompt(){if(activeChapter===6){updateHomePrompt();return;}if(activeChapter===5){updateDetroitPrompt();return;}if(activeChapter===4){updateCampusPrompt();return;}if(activeChapter===3){updateWardPrompt();return;}if(activeChapter===2){const p=player.root.position;nearest=!neighborhood.state.active&&Math.hypot(p.x-neighborhood.spot.x,p.z-neighborhood.spot.z)<1.65?neighborhood.spot:null;$('prompt').hidden=!nearest;$('touchInteract').hidden=!nearest||!touchDevice;if(nearest)$('prompt-text').textContent='Start basketball challenge';return;}if(activeChapter===1){$('prompt').hidden=true;$('touchInteract').hidden=true;return;}let p=player.root.position,best=Infinity;nearest=null;for(let item of missionItems){if(!collected.has(item.id)&&unlocked(item)){let d=Math.hypot(p.x-item.x,p.z-item.z);if(d<2.05&&d<best&&(item.id!=='ticket'||canMeetSeller(collected,p))){best=d;nearest=item;}}}
$('prompt').hidden=!nearest;$('touchInteract').hidden=!nearest||!touchDevice;if(nearest)$('prompt-text').textContent=nearest.id==='ticket'?'Talk to the raffle seller':'Collect '+nearest.name.toLowerCase();}
function drawMap(){
 const c=$('map').getContext('2d'),W=170,H=170,full=world.mapFeatures?.length>0,b=world.bounds;
 const s=full?Math.min(130/(b.maxX-b.minX),130/(b.maxZ-b.minZ)):activeChapter===2||activeChapter>=4?3.8:activeChapter===3?7.9:activeChapter===1?5.1:6.0;
 const centerX=full?(b.minX+b.maxX)/2:0,centerZ=full?(b.minZ+b.maxZ)/2:activeChapter===0?5.5:0,mapX=x=>W/2+(x-centerX)*s,mapZ=z=>H/2+(z-centerZ)*s;
 c.clearRect(0,0,W,H);c.fillStyle='#262524';c.fillRect(0,0,W,H);
 let w=activeChapter===2||activeChapter>=4?42:activeChapter===3?19:activeChapter===1?16:15,d=activeChapter===2||activeChapter>=4?35:activeChapter===3?18.8:activeChapter===1?28:12;
 if(full){
  c.save();c.beginPath();c.rect(mapX(b.minX),mapZ(b.minZ),(b.maxX-b.minX)*s,(b.maxZ-b.minZ)*s);c.clip();
  c.fillStyle='#646d65';c.fillRect(mapX(b.minX),mapZ(b.minZ),(b.maxX-b.minX)*s,(b.maxZ-b.minZ)*s);
  const colors={grass:'#657c5c',pavement:'#b1aa98',road:'#444c53',interior:'#8b9b9d',building:'#b9a99c',court:'#4d7180',plaza:'#b2a48c',water:'#477889'};
  for(const f of world.mapFeatures){c.save();c.translate(mapX(f.x),mapZ(f.z));c.rotate(-(f.rotation||0));c.fillStyle=colors[f.kind]||'#8e9690';c.fillRect(-f.w*s/2,-f.d*s/2,f.w*s,f.d*s);
   if(['building','court','plaza','interior'].includes(f.kind)){c.strokeStyle='#d0c7ae66';c.lineWidth=.6;c.strokeRect(-f.w*s/2,-f.d*s/2,f.w*s,f.d*s);}c.restore();}
  for(const o of world.obstacles){c.fillStyle=(o.height??2)>3?'#c1b0a2':'#968c7e';c.fillRect(mapX(o.x-o.w/2),mapZ(o.z-o.d/2),o.w*s,o.d*s);}
  // Names of the major public spaces keep the minimap navigable at this scale.
  const keyLabels=new Set(['GULLEN MALL','WILLIAMS MALL','CAMPUS MARTIUS','WOODWARD','CASS AVENUE','W WARREN AVE','COURT','SPIRIT PLAZA']);
  c.font='bold 7px Arial';c.textAlign='center';c.textBaseline='middle';for(const f of world.mapFeatures){if(!keyLabels.has(f.label))continue;c.save();c.translate(mapX(f.x),mapZ(f.z));if(f.d>f.w*2)c.rotate(-Math.PI/2);c.fillStyle='#282d2dbb';const len=Math.min(f.w>f.d?f.w*s:f.d*s,65);c.fillRect(-len/2,-4,len,8);c.fillStyle='#f5f0df';c.fillText(f.label,0,0,len-2);c.restore();}
  c.restore();
 }else{
  c.fillStyle='#706c64';c.fillRect(mapX(-w/2),mapZ(-d/2),w*s,d*s);c.strokeStyle='#b0aba2';c.lineWidth=1.5;c.strokeRect(mapX(-w/2),mapZ(-d/2),w*s,d*s);
  c.fillStyle='#aaa39a';for(const o of world.obstacles)c.fillRect(mapX(o.x-o.w/2),mapZ(o.z-o.d/2),o.w*s,o.d*s);
 }
  if(activeChapter===6){
 c.fillStyle='#a48260';c.fillRect(mapX(-8),mapZ(-10.8),16*s,13*s);c.strokeStyle='#d6c5a5';c.strokeRect(mapX(-8),mapZ(-10.8),16*s,13*s);c.fillStyle='#394345';c.fillRect(mapX(-21),mapZ(8.2),42*s,5.6*s);
 for(const spot of spots){c.fillStyle=homeVisited.has(spot.id)?'#a9dbc0':'#f4ca72';c.beginPath();c.arc(mapX(spot.x),mapZ(spot.z),3.4,0,Math.PI*2);c.fill();}
 }else if(activeChapter===5){
 for(const item of [...needs,officeSpot]){if(!detroit.available(item))continue;c.fillStyle=item.id==='office'?'#f4ca72':'#a9d6dc';c.beginPath();c.arc(mapX(item.x),mapZ(item.z),item.id==='office'?4.5:3.8,0,Math.PI*2);c.fill();}
 }else if(activeChapter===4){
 for(const spot of campusSpots){if(campus.state.visited.has(spot.id))continue;c.fillStyle=spot.id==='exam'?'#f4ca72':'#baf0c1';c.beginPath();c.arc(mapX(spot.x),mapZ(spot.z),spot.id==='exam'?4.5:3.4,0,Math.PI*2);c.fill();}
 }else if(activeChapter===3){
 for(const item of wardTasks){if(!ward.available(item))continue;c.fillStyle=item.kind==='pickup'?'#f4ca72':'#baf0c1';c.beginPath();c.arc(mapX(item.x),mapZ(item.z),3.7,0,Math.PI*2);c.fill();}
 }else if(activeChapter===2){
 c.fillStyle='#f49c72';c.beginPath();c.arc(mapX(neighborhood.spot.x),mapZ(neighborhood.spot.z),4,0,Math.PI*2);c.fill();
 }else if(activeChapter===1){
  for(const t of school.teachers){if(t.distraction<=0){c.fillStyle=school.state.seen?'#e5766266':'#f0be6066';c.beginPath();c.moveTo(mapX(t.x),mapZ(t.z));for(const pt of t.points)c.lineTo(mapX(pt[0]),mapZ(pt[1]));c.closePath();c.fill();}
   c.fillStyle=t.distraction>0?'#9dd6e5':'#e39368';c.beginPath();c.arc(mapX(t.x),mapZ(t.z),3.2,0,Math.PI*2);c.fill();}
  c.fillStyle='#f49c72';c.beginPath();c.arc(mapX(school.goal.x),mapZ(school.goal.z),4.5,0,Math.PI*2);c.fill();
  c.strokeStyle=school.state.checkpoint?'#a9d89e':'#d0dfc2';c.setLineDash([2,3]);c.beginPath();c.moveTo(mapX(-5.9),mapZ(-.85));c.lineTo(mapX(5.9),mapZ(-.85));c.stroke();c.setLineDash([]);
 }else {c.fillStyle='#77716a';c.fillRect(mapX(-7.5),mapZ(-6),15*s,12*s);c.strokeStyle='#bcb7ae';c.strokeRect(mapX(-7.5),mapZ(-6),15*s,12*s);c.fillStyle='#9d9587';c.fillRect(mapX(.12),mapZ(6),3.05*s,11*s);c.fillStyle='#aaa39a';for(const o of world.obstacles)c.fillRect(mapX(o.x-o.w/2),mapZ(o.z-o.d/2),o.w*s,o.d*s);for(const i of missionItems){if(collected.has(i.id)||!unlocked(i))continue;c.fillStyle='#f49c72';c.beginPath();c.arc(mapX(i.x),mapZ(i.z),3.5,0,Math.PI*2);c.fill();}}
 c.save();c.translate(mapX(player.root.position.x),mapZ(player.root.position.z));c.rotate(-player.root.rotation.y);c.beginPath();c.moveTo(0,-7);c.lineTo(5,5);c.lineTo(0,2);c.lineTo(-5,5);c.closePath();c.fillStyle='#ffffff';c.fill();c.restore();
 c.font='10px monospace';c.fillStyle='#e7e4de';c.textAlign='center';c.fillText('N',W/2,12);
}
$('skip-raffle').onclick=finishRaffle;
$('start').onclick=()=>enterGame(!hasCompleted(0)?0:!hasCompleted(1)?1:!hasCompleted(2)?2:!hasCompleted(3)?3:!hasCompleted(4)?4:!hasCompleted(5)?5:!hasCompleted(6)?6:0);$('portfolio-entry').onclick=()=>enterGame(6);$('portfolio-index').onclick=showPortfolio;$('wardrobe-button').onclick=openWardrobe;$('chapters').onclick=showChapters;$('howto').onclick=showControls;$('pause').onclick=()=>pauseGame();$('journal-button').onclick=()=>pauseGame('journal');$('touchInteract').onclick=interact;$('touchPaper').onclick=throwPaper;$('shoot-button').onclick=shootBasketball;$('touchSkate').onclick=toggleSkate;$('touchJump').onclick=()=>{if(mode==='playing')jumpQueued=true;};
addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','AltLeft','AltRight'].includes(e.code)&&mode==='playing')e.preventDefault();if(e.code==='Escape'||e.code==='KeyP'&&!e.repeat&&(mode==='playing'||mode==='paused')){if(mode==='playing')pauseGame();else if(mode==='paused')resumeGame();else if(mode==='menu')hideModal();return;}if(mode==='playing'){keys.add(e.code);if(e.code==='KeyE'&&!e.repeat)interact();if(e.code==='KeyC'&&!e.repeat&&activeChapter===6)yaw+=Math.PI;if(e.code==='KeyQ'&&!e.repeat)throwPaper();if(e.code==='Space'&&!e.repeat){if(activeChapter===2&&neighborhood?.state.active)shootBasketball();else jumpQueued=true;}if((e.code==='ShiftLeft'||e.code==='ShiftRight')&&!e.repeat&&activeChapter===2)toggleSkate();}});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>{keys.clear();drag=null;if(mode==='playing')pauseGame();});
renderer.domElement.addEventListener('pointerdown',e=>{if(mode!=='playing'||(activeChapter===2&&neighborhood.state.active))return;drag={id:e.pointerId,x:e.clientX,y:e.clientY};renderer.domElement.setPointerCapture(e.pointerId);});
renderer.domElement.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId||mode!=='playing')return;yaw-=(e.clientX-drag.x)*.006*phoneSettings.sensitivity;pitch=THREE.MathUtils.clamp(pitch+(e.clientY-drag.y)*.005*phoneSettings.sensitivity,.13,1.05);drag.x=e.clientX;drag.y=e.clientY;});
for(const name of ['pointerup','pointercancel','lostpointercapture'])renderer.domElement.addEventListener(name,()=>drag=null);
renderer.domElement.addEventListener('wheel',e=>{if(mode!=='playing')return;e.preventDefault();camDist=THREE.MathUtils.clamp(camDist+e.deltaY*.005,3.1,7.5);},{passive:false});
for(const button of document.querySelectorAll('[data-key]')){let key=button.dataset.key;button.addEventListener('pointerdown',e=>{e.preventDefault();button.setPointerCapture(e.pointerId);keys.add(key);});for(const name of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(name,()=>keys.delete(key));}
$('turnLeft').onclick=()=>yaw+=.55;$('turnRight').onclick=()=>yaw-=.55;
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);touchDevice=matchMedia('(pointer:coarse)').matches;$('touch-controls').hidden=!touchDevice;$('touchPaper').hidden=activeChapter!==1||!touchDevice||mode!=='playing';updateSkateControl();});
$('touch-controls').hidden=!touchDevice;
let lastSec=-1,globalT=0,mapTime=0;
let pixelRatio=Math.min(window.devicePixelRatio,1.15),perfTime=0,frameCount=0;
function adaptiveQuality(realDt){
 perfTime+=Math.min(realDt,.25);frameCount++;
 if(perfTime<1.5)return;
 const fps=frameCount/perfTime,maximum=Math.min(window.devicePixelRatio,1.15);
 const wanted=phoneSettings.quality==='sharp'?Math.min(window.devicePixelRatio,1.5):phoneSettings.quality==='smooth'?.70:fps<28?Math.max(.67,pixelRatio-.12):fps>51?Math.min(maximum,pixelRatio+.06):pixelRatio;
 if(Math.abs(wanted-pixelRatio)>.01){pixelRatio=wanted;renderer.setPixelRatio(pixelRatio);}
 perfTime=0;frameCount=0;
}
function frame(){requestAnimationFrame(frame);const realDt=clock.getDelta(),dt=Math.min(realDt,.20);globalT+=dt;adaptiveQuality(realDt);
if(mode==='menu'){return;}
else if(mode==='cinematic'){updateRaffle(dt);hospital.updateExit(dt,player.root.position,camera.position);}
else{if(mode==='playing'){elapsed+=dt;if(activeChapter===1||(activeChapter===0&&!huntComplete(collected)))time=Math.max(0,time-realDt);if(activeChapter===2&&neighborhood.state.active){player.animate(elapsed,0);updateCourt(dt);}else{move(dt);if(activeChapter===1)updateSchool(dt);else if(activeChapter===2){neighborhood.update(dt,elapsed);updatePrompt();}else if(activeChapter===3){ward.update(elapsed);updatePrompt();}else if(activeChapter===4){campus.update(elapsed);updatePrompt();}else if(activeChapter===5){detroit.update(elapsed);updatePrompt();}else if(activeChapter===6){home.update(elapsed);updatePrompt();}else updatePrompt();}world.crowd?.update(dt,elapsed,player.root.position,camera.position);if(Math.ceil(time)!==lastSec){lastSec=Math.ceil(time);updateHud();}if(mode==='playing'&&(activeChapter===1||(activeChapter===0&&!huntComplete(collected)))&&time<=0)timeOut();if(toastTime>0){toastTime-=dt;if(toastTime<=0)$('toast').classList.remove('show');}}else{if(skating)skateboard.pose(elapsed,0,0);else player.animate(globalT,0);if(mode==='paused'){player.arms[0].arm.rotation.set(.70,0,-.32);player.arms[0].elbow.rotation.x=1.22;player.head.rotation.x=.22;}}if(!(activeChapter===0&&mode==='complete'))updateCamera(dt);mapTime+=dt;if(!$('hud').hidden&&mapTime>.09){drawMap();mapTime=0;}}
if(activeChapter>=1&&activeChapter<=5&&mode!=='menu'){
 const x=Math.round(player.root.position.x),z=Math.round(player.root.position.z),outside=activeChapter===2||activeChapter>=4;
 sun.target.position.set(x,0,z);sun.position.set(x+(outside?-18:-7),outside?20:10,z+(outside?14:-12));sun.target.updateMatrixWorld();
}
for(const w of world.walls)w.group.visible=w.side*camera.position.x<(w.max??7.2);
for(let i=0;i<world.markers.length;i++){let m=world.markers[i];m.diamond.position.y=1.72+Math.sin(globalT*3+i)*.11;m.diamond.rotation.y=globalT*1.7;m.ring2.rotation.z=globalT*.5;}
if(activeChapter===0)hospital.newborn.animate(globalT);
if(activeChapter===0&&mode!=='cinematic'){hospital.updateExit(dt,player.root.position,camera.position);if(mode!=='complete')raffleSeller.animate(globalT,0);}
if(activeChapter===6&&home)home.updateCutaway(camera,player);sky.position.copy(camera.position);renderer.render(scene,camera);}
showMenu();$('loader').hidden=true;frame();
