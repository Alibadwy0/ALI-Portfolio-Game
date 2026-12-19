// A separate state machine keeps the timed hunt and the dramatized raffle independent.
export const huntIds=['paperwork','medicine','instructions'];
export const huntComplete=collected=>huntIds.every(id=>collected.has(id));
export const canMeetSeller=(collected,p)=>huntComplete(collected)&&p.z>7.0;
export const raffleDuration=8.6;
export function raffleBeat(t){
 if(t<1.15)return {speaker:'',line:''};
 if(t<3.3)return {speaker:'Raffle seller',line:'One ticket. You never know what tomorrow might bring.'};
 if(t<5.05)return {speaker:'Raffle seller',line:'Let’s see…'};
 return {speaker:'Raffle seller',line:'Congratulations! You’ve won a trip to America!'};
}
