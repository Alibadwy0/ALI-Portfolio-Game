import {profile,cloudClub} from './portfolio.js';
import {downloadResume} from './portfolio-view.js';
export const defaultSettings=Object.freeze({sound:true,sensitivity:1,quality:'auto',hud:true,hints:true});
export function normalizeSettings(raw){
 const o=raw&&typeof raw==='object'?raw:{};
 return {sound:typeof o.sound==='boolean'?o.sound:true,sensitivity:Number.isFinite(o.sensitivity)?Math.max(.5,Math.min(1.8,o.sensitivity)):1,quality:['auto','sharp','smooth'].includes(o.quality)?o.quality:'auto',hud:typeof o.hud==='boolean'?o.hud:true,hints:typeof o.hints==='boolean'?o.hints:true};
}
export function loadSettings(){try{return normalizeSettings(JSON.parse(localStorage.getItem('ali-phone-settings')||'{}'));}catch{return {...defaultSettings}}}
export function saveSettings(settings){try{localStorage.setItem('ali-phone-settings',JSON.stringify(settings))}catch{}}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icons={journal:'✎',chapters:'▤',settings:'⚙',controls:'✥',portfolio:'◈',wardrobe:'♧',resume:'▶',menu:'⌂'};
export function createPhoneUi(api){
 const $=id=>document.getElementById(id),overlay=$('phone-overlay'),content=$('phone-content');let page='home',state;
 const link=(id,name,disabled=false)=>'<button class="phone-app app-'+id+'" data-app="'+id+'" '+(disabled?'disabled':'')+'><span class="app-icon" aria-hidden="true">'+icons[id]+'</span><span>'+esc(name)+'</span></button>';
 const title=(name,tag='')=>'<div class="phone-app-title"><h2>'+esc(name)+'</h2>'+(tag?'<p>'+esc(tag)+'</p>':'')+'</div>';
 const action=(name,fn,secondary=false)=>'<button class="phone-action '+(secondary?'subtle':'')+'" data-action="'+fn+'">'+esc(name)+'</button>';
 function render(app='home'){
  page=app;state=api.snapshot();$('phone-clock').textContent=new Date().toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});overlay.dataset.app=app;$('phone-back').disabled=app==='home';let html='';
  if(app==='home'){
   html='<div class="phone-wallpaper"><div class="phone-date">'+esc(new Date().toLocaleDateString([],{weekday:'long',month:'long',day:'numeric'}))+'</div><div class="phone-owner">Ali<span>.</span></div><div class="phone-notification"><span class="mission-dot"></span><div><strong>'+esc(state.chapter.mission)+'</strong><small>'+esc(state.objective)+'</small></div></div><div class="phone-grid">'+link('journal','Journal')+link('chapters','Chapters')+link('settings','Settings')+link('controls','Controls')+link('portfolio','Portfolio')+link('wardrobe','Wardrobe',state.index!==6)+'</div><div class="phone-dock">'+link('resume','Resume')+link('menu','Title screen')+'</div></div>';
  }else if(app==='settings'){
   const o=api.settings;
   const toggle=(label,key,sub)=>'<label class="phone-setting"><span><strong>'+label+'</strong><small>'+sub+'</small></span><input type="checkbox" role="switch" data-setting="'+key+'" '+(o[key]?'checked':'')+'><i class="switch"></i></label>';
   html=title('Settings')+'<div class="phone-section">'+toggle('Sound','sound','Mission and action sounds')+toggle('Mission HUD','hud','Objectives and minimap')+toggle('Control hints','hints','Keyboard shortcuts')+'</div><div class="phone-section"><label class="phone-setting range-setting"><span><strong>Camera sensitivity</strong><small id="camera-value">'+o.sensitivity.toFixed(1)+'×</small></span><input type="range" min=".5" max="1.8" step=".1" value="'+o.sensitivity+'" data-setting="sensitivity"></label><label class="phone-setting select-setting"><span><strong>Graphics quality</strong><small>Balance detail and frame rate</small></span><select data-setting="quality"><option value="auto" '+(o.quality==='auto'?'selected':'')+'>Automatic</option><option value="sharp" '+(o.quality==='sharp'?'selected':'')+'>Sharp</option><option value="smooth" '+(o.quality==='smooth'?'selected':'')+'>Performance</option></select></label></div>'+action('Restore defaults','resetSettings',true);
  }else if(app==='journal'){
   html=title('Journal',state.chapter.location)+'<article class="phone-note"><span>Current mission</span><h3>'+esc(state.chapter.mission)+'</h3><p>'+esc(state.objective)+'</p><div class="phone-journal-details">'+state.details+'</div></article>'+action(state.index===6?'Finish the story':'Restart chapter',state.index===6?'finish':'restart',true);
   if(state.replay)html+=action('Return to your world','portfolio');
  }else if(app==='chapters'){
   html=title('Memories','Revisit any part of the story.')+state.chapters.map((c,i)=>'<button class="phone-chapter" data-chapter="'+i+'"><span class="chapter-number">'+String(i+1).padStart(2,'0')+'</span><span><strong>'+esc(c.title)+'</strong><small>'+esc(c.location)+'</small></span><span>'+(state.completed[i]?'✓':i===state.index?'●':'')+'</span></button>').join('');
  }else if(app==='controls'){
   html=title('Controls','Keyboard & mouse')+'<div class="phone-section">'+[['Move','W A S D / arrows'],['Look / zoom','Drag / scroll'],['Jump / ollie (Ch. 1–6)','Space'],['Backflip (Ch. 7)','Space'],['Sprint / skate (Chapter 3)','Shift'],['Walk','Alt'],['Interact','E'],['Distract (Chapter 2)','Q'],['Look back (Chapter 7)','C'],['Open phone','P / Esc']].map(([a,b])=>'<div class="phone-key"><span>'+a+'</span><kbd>'+b+'</kbd></div>').join('')+'</div><p class="phone-help">On touchscreens, use the arrows and action buttons.</p>';
  }else if(app==='portfolio'){
   html=title('Portfolio','Ali Badawy · Detroit')+'<article class="phone-note"><h3>Professional profile</h3><p>'+esc(profile.education)+'<br>Minor: '+esc(profile.minor)+'<br>'+esc(profile.graduation)+'</p><p>'+esc(cloudClub.organization)+' · '+esc(cloudClub.role)+'</p>'+downloadResume()+'<div class="phone-profile-links"><a href="'+esc(profile.linkedin)+'" target="_blank" rel="noopener noreferrer">LinkedIn</a><a href="'+esc(profile.github)+'" target="_blank" rel="noopener noreferrer">GitHub</a><a href="mailto:'+esc(profile.email)+'">Email</a></div></article>'+action(state.index===6?'Open portfolio index':'Visit your world','portfolio');
  }else if(app==='wardrobe'){
   html=title('Wardrobe','Sweater & sweatpants')+state.wardrobe.map(({kind,choices,current})=>'<h3 class="phone-wardrobe-label">'+esc(kind)+'</h3><div class="phone-swatches">'+choices.map(c=>'<button data-outfit="'+kind+':'+c.id+'" aria-pressed="'+(current===c.id)+'" class="'+(current===c.id?'selected':'')+'"><i style="background:#'+c.hex.toString(16).padStart(6,'0')+'"></i>'+esc(c.name)+'</button>').join('')+'</div>').join('')+action('Reset original outfit','resetOutfit',true);
  }
  content.innerHTML=html;content.scrollTop=0;
 }
 content.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.dataset.app){const a=b.dataset.app;if(a==='resume')api.close();else if(a==='menu')api.act('menu');else render(a);}
  if(b.dataset.action){if(b.dataset.action==='resetSettings'){Object.assign(api.settings,defaultSettings);api.changed();render('settings')}else if(b.dataset.action==='resetOutfit'){api.outfit('reset');render('wardrobe')}else api.act(b.dataset.action)}
  if(b.dataset.chapter!==undefined)api.act('chapter',Number(b.dataset.chapter));
  if(b.dataset.outfit){api.outfit(...b.dataset.outfit.split(':'));render('wardrobe');}
 });
 content.addEventListener('input',e=>{const k=e.target.dataset.setting;if(!k)return;api.settings[k]=e.target.type==='checkbox'?e.target.checked:e.target.type==='range'?Number(e.target.value):e.target.value;api.changed();if(k==='sensitivity')$('camera-value').textContent=api.settings[k].toFixed(1)+'×';});
 $('phone-home').onclick=()=>render();$('phone-back').onclick=()=>render();$('phone-close').onclick=api.close;$('phone-dismiss').onclick=api.close;
 return {open(app){overlay.hidden=false;render(app);$('phone-close').focus({preventScroll:true})},hide(){overlay.hidden=true},get page(){return page}};
}
