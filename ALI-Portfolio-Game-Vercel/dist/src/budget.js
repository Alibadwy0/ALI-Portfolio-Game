// Fictional community-planning exercise. Values are intentionally simplified.
export const totalBudget=100000;
export const step=5000;
export const needs=[
 {id:'food',name:'Food assistance',minimum:30000,person:'Pantry volunteer',request:'“Families stop by our pantry every week. We could stock more fresh food and keep the shelves full.”',detail:'Groceries, pantry supplies and distribution',x:-24,z:-13.4,action:'Speak to pantry volunteer'},
 {id:'youth',name:'Youth programs',minimum:20000,person:'Youth mentor',request:'“The kids need somewhere safe to go after school. Sports, homework help, and something to look forward to.”',detail:'After-school activities and mentoring',x:22,z:-13.4,action:'Speak to youth mentor'},
 {id:'housing',name:'Housing repairs',minimum:25000,person:'Neighborhood resident',request:'“A few homes on this block need repairs. Neighbors want to stay in the community they’ve built.”',detail:'Small grants for essential home repairs',x:-23,z:15.3,action:'Speak to neighborhood resident'},
 {id:'parks',name:'Parks & recreation',minimum:15000,person:'Park organizer',request:'“We’d love a cleaner park and a place for families to spend time together.”',detail:'Park cleanup, benches and play equipment',x:5.3,z:0.8,action:'Speak to park organizer'}
];
export const officeSpot={id:'office',x:17.5,z:24.1,action:'Open the community budget'};
export const dollars=n=>'$'+n.toLocaleString('en-US');
export const newBudget=()=>Object.fromEntries(needs.map(n=>[n.id,20000]));
export const totalAllocated=state=>needs.reduce((sum,n)=>sum+state[n.id],0);
export const remaining=state=>totalBudget-totalAllocated(state);
export const funded=state=>needs.filter(n=>state[n.id]>=n.minimum).length;
export const canSubmit=state=>remaining(state)===0&&funded(state)===needs.length;
export function adjustAllocation(state,id,delta){
 if(!needs.some(n=>n.id===id)||![step,-step].includes(delta)||state[id]+delta<0||remaining(state)<delta)return state;
 return {...state,[id]:state[id]+delta};
}
