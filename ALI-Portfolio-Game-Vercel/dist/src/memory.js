// Untimed, forgiving matching game. On a mismatch, both cards stay visible until the next selection.
export function makeDeck(random=Math.random){
 const a=['Sun','Star','Heart','Sun','Star','Heart'];
 for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
 return a;
}
export function newMemory(deck=makeDeck()){return {deck,open:[],matched:[],mistake:false};}
export function flipCard(state,index){
 if(index<0||index>=state.deck.length||state.matched.includes(index))return state;
 let open=state.mistake?[]:[...state.open];
 if(open.includes(index)||open.length===2)return state;
 open.push(index);const matched=[...state.matched];let mistake=false;
 if(open.length===2){
  if(state.deck[open[0]]===state.deck[open[1]]){matched.push(...open);open=[];}
  else mistake=true;
 }
 return {...state,open,matched,mistake};
}
export function memoryComplete(state){return state.matched.length===state.deck.length;}
