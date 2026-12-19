export const chapters = [
  {title:'Where It All Began',mission:'A Ticket to Tomorrow',location:'Egypt · Hospital'},
  {title:'Here Comes Trouble',mission:'Late Again!',location:'Detroit · School'},
  {title:'Neighborhood Days',mission:'King of the Court',location:'Detroit · Neighborhood'},
  {title:'Another Chance',mission:'Make Their Day',location:'Detroit · Children’s ward'},
  {title:'The College Years',mission:'The Scholarship Challenge',location:'Detroit · Wayne State University'},
  {title:'Serving Detroit',mission:'A Better Detroit',location:'Detroit · Mayoral Fellowship'},
  {title:'The Story Continues',mission:'Choose Your Own Adventure',location:'Detroit · Present day'}
];
export const missionItems = [
  {id:'paperwork',name:'Medical paperwork', x:-5.0,z:-3.4, y:1.2, message:'Medical paperwork collected.'},
  {id:'medicine',name:'Medication & supplies', x:4.75,z:-3.35,y:1.05,message:'Medication and supplies collected.'},
  {id:'instructions',name:"Doctor’s instructions", x:4.9,z:3.4,y:1.12,message:'Doctor’s instructions collected.'},
  {id:'ticket',name:'Raffle seller',x:1.65,z:10.75,y:1.05,message:'A chance at a new beginning.',requires:['paperwork','medicine','instructions']}
];
