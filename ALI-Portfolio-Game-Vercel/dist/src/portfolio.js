// Professional details from Ali's résumé and Cloud Club description.
export const profile={
 name:'Ali A. Badawy',location:'Detroit, Michigan',
 education:'Wayne State University · B.S. in Information Technology',
 minor:'Business Administration',graduation:'Expected May 2027',gpa:'3.6 / 4.0',honors:'Dean’s List',
 summary:'First-generation IT student with hands-on experience in network infrastructure, IT support and municipal data analytics. Interested in cloud network engineering, network reliability and infrastructure automation.',
 linkedin:'https://www.linkedin.com/in/alibadawy05/',github:'https://github.com/Alibadwy0',
 email:'alibadawyy05@gmail.com',youtube:null,resume:'./Ali_Badawy_Resume.pdf'
};
export const experience=[
 {organization:'The Zillennial Advisors',role:'Campus Growth Associate',location:'Detroit Metropolitan Area',dates:'Aug 2026 – Present',detail:'Coordinate campus financial-wellness workshops and outreach, manage campus communications, and deliver educational presentations.'},
 {organization:'City of Detroit',role:'Mayoral Fellow – Data Analytics & Applications',location:'Detroit, MI',dates:'Jun 2026 – Aug 2026',detail:'Analyzed municipal datasets, prepared dashboards and reports, supported data collection and validation, and presented recommendations to stakeholders.'},
 {organization:'Marosa School of Phlebotomy & Healthcare Trades Inc.',role:'Information Technology Intern',location:'Southfield, MI',dates:'Sep 2025 – Dec 2025',detail:'Deployed laptops and desktops, troubleshot hardware, software and connectivity, configured routers and Wi-Fi, and supported network monitoring and device management.'},
 {organization:'IT Solution Shop',role:'Electrical Engineering Intern',location:'Sterling Heights, MI',dates:'Jul 2023 – Sep 2023',detail:'Installed and configured commercial surveillance systems, connected networked equipment and monitoring software, and assisted with system troubleshooting.'}
];
export const cloudClub={
 organization:'WSU AWS Cloud Club',role:'Member',location:'Detroit, Michigan',dates:'August 2023 – Present',activities:[
 'Participate in workshops and meetings focused on AWS cloud services, cloud architecture, and real-world cloud computing applications.',
 'Collaborate with peers to expand knowledge of cloud infrastructure, deployment, and security best practices.',
 'Engage in discussions and technical activities related to AWS tools, cloud networking, and scalable system design.'
 ]
};
export const service=[
 {organization:'The Halimah Project',role:'Student Mentor',dates:'Sep 2026 – Present',detail:'Mentor students in leadership development, educational planning and personal growth.'},
 {organization:'Auntie Na’s Village',role:'Food Distribution Volunteer',dates:'Sep 2026 – Present',detail:'Help organize and distribute free meals and fresh produce to Detroit-area families.'},
 {organization:'Islamic Cultural Institute',role:'Youth Group Leader',dates:'Aug 2022 – Apr 2025',detail:'Led weekly youth programs, retreats and community outreach, coordinating logistics, volunteers and budgets.'}
];
export const technicalSkills=[
 {name:'Networking & infrastructure',detail:'Router configuration, Wi-Fi, network troubleshooting, network-connected systems'},
 {name:'IT support',detail:'Hardware and software troubleshooting, device deployment, operating system and software installation'},
 {name:'Monitoring & data',detail:'Network monitoring support, device management, data cleaning and validation, dashboards and reports'},
 {name:'Cloud & systems',detail:'AWS cloud fundamentals, Linux for cloud and DevOps, cloud storage, Java and Python'}
];
export const training=[
 'AWS Educate: Introduction to Cloud 101 – Training Badge',
 'AWS Educate: Getting Started with Storage – Training Badge',
 'Linux for Cloud and DevOps Engineers',
 'Essential Skills in Microsoft Excel'
];
export const coursework=['Data Structures & Algorithms','Objects & Design','Cloud Computing & Programming','Analytics','Machine Learning & AI','Java','Python','Network & Infrastructure'];
export const campusActivities=[
 {organization:'Engineering Technology Student Organization',role:'Member',dates:'Aug 2023 – Present'},
 {organization:'Wayne State University',role:'Detroit Leadership Award',dates:'Aug 2023'}
];
export const projects=[
 {name:'ALI — The Story So Far',detail:'A chapter-based adventure game built with JavaScript and Three.js.'},
 {name:'Text Analysis & Similarity Engine',detail:'Java text processing, vocabulary and similarity analysis.'},
 {name:'JavaFX Temperature Converter',detail:'A desktop application for converting temperatures.'},
 {name:'SipSync',detail:'A team marketing plan for a smart water bottle.'}
];
export const videos=['I Tried Learning the Backflip — Best Mistake','Why You Can’t Find a Job (And How I Finally Did)'];
export const spots=[
 {id:'computer',label:'Projects',title:'On my computer',x:-5.5,z:-7.5,icon:'▣'},
 {id:'resume',label:'Résumé',title:'Professional profile',x:-1.4,z:-8.0,icon:'▤'},
 {id:'map',label:'Future ambitions',title:'Places and possibilities',x:4.5,z:-8,icon:'◉'},
 {id:'books',label:'Education & interests',title:'Bookshelf',x:-5.8,z:-4.1,icon:'▥'},
 {id:'tv',label:'YouTube',title:'Behind the camera',x:5.7,z:-4.1,icon:'▶'},
 {id:'album',label:'Memories',title:'The photo album',x:-5.4,z:.1,icon:'◇'},
 {id:'phone',label:'Contact & socials',title:'Get in touch',x:5.4,z:.1,icon:'▯'},
 {id:'ball',label:'Basketball',title:'King of the Court',x:-5.3,z:6.8,icon:'●'},
 {id:'board',label:'Skateboard',title:'Neighborhood Days',x:5.4,z:6.8,icon:'▬'},
 {id:'door',label:'Neighborhood',title:'Step outside',x:0,z:2.5,icon:'↗'}
];
export const getSpot=id=>spots.find(s=>s.id===id);
export const validVisited=ids=>new Set(Array.isArray(ids)?ids.filter(id=>!!getSpot(id)):[]);
