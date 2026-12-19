// Shared professional content for the world objects and phone.
import {profile,experience,cloudClub,service,technicalSkills,training,coursework,campusActivities,projects} from './portfolio.js';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const section=title=>'<h3 class="portfolio-section-title">'+esc(title)+'</h3>';
const card=(title,body)=>'<article class="portfolio-card"><strong>'+esc(title)+'</strong>'+body+'</article>';
const p=content=>'<p>'+esc(content)+'</p>';
const list=items=>'<ul class="portfolio-details">'+items.map(item=>'<li>'+esc(item)+'</li>').join('')+'</ul>';
const meta=(...parts)=>'<div class="portfolio-meta">'+parts.filter(Boolean).map(esc).join(' · ')+'</div>';
const external=(url,label)=>'<a class="portfolio-link portfolio-external" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>';
const itemCard=o=>card(o.organization,meta(o.role,o.dates,o.location)+(o.detail?p(o.detail):''));
const cloudCard=()=>card(cloudClub.organization,meta(cloudClub.role,cloudClub.dates,cloudClub.location)+list(cloudClub.activities));
const educationCard=()=>card('Wayne State University',meta('B.S. in Information Technology',profile.graduation)+p('Minor: '+profile.minor+' · GPA: '+profile.gpa+' · '+profile.honors));
export const downloadResume=()=>'<a class="portfolio-link portfolio-download" href="'+esc(profile.resume)+'" download="Ali_Badawy_Resume.pdf">Download résumé (PDF)</a>';
export function professionalProfile(){
 return '<div class="portfolio-profile"><strong>'+esc(profile.name)+'</strong><span>'+esc(profile.location)+'</span>'+p(profile.summary)+'</div>'
  +downloadResume()+external(profile.linkedin,'LinkedIn profile')+external(profile.github,'GitHub profile')
  +section('Education')+educationCard()+section('Experience')+experience.map(itemCard).join('')
  +section('Technical skills')+technicalSkills.map(s=>card(s.name,p(s.detail))).join('')
  +section('Training & certifications')+card('Training and badges',list(training))
  +section('Leadership & community service')+service.map(itemCard).join('')
  +section('Honors & activities')+cloudCard()+campusActivities.map(itemCard).join('');
}
export function educationProfile(){
 return educationCard()+section('Relevant coursework')+card('Academic focus',list(coursework))
  +section('Student organizations')+cloudCard()+campusActivities.map(itemCard).join('')
  +section('Training & certifications')+card('Training and badges',list(training))
  +section('Outside of class')+card('Interests',p('Basketball, skateboarding, video games, public speaking, community service and making videos.'));
}
export function contactProfile(){
 return '<p>Connect with Ali about opportunities in IT, cloud engineering and community service.</p>'
  +external(profile.linkedin,'LinkedIn · Ali Badawy')+external(profile.github,'GitHub · Alibadwy0')
  +'<a class="portfolio-link portfolio-external" href="mailto:'+esc(profile.email)+'">Email Ali</a>'+downloadResume();
}
export function projectsProfile(){
 return '<p>Selected projects in technology and business.</p>'+projects.map(pj=>card(pj.name,p(pj.detail))).join('')+external(profile.github,'View GitHub');
}
