// A fictional academic challenge, not Wayne State's real scholarship assessment.
export const questions=[
 {category:'Warm-up',question:'What is 1 + 1?',options:['2','1','3','4'],answer:0,explanation:'One plus one equals two.'},
 {category:'General knowledge',question:'Which is the largest planet in our solar system?',options:['Earth','Jupiter','Saturn','Neptune'],answer:1,explanation:'Jupiter is the largest planet in our solar system.'},
 {category:'Information technology',question:'Which of these helps protect an online account even if its password is stolen?',options:['Using the same password everywhere','Turning off updates','Enabling multi-factor authentication','Sharing your password with friends'],answer:2,explanation:'Multi-factor authentication requires an additional proof of identity beyond a password.'},
 {category:'Business & problem solving',question:'A student organization has $120. It spends $35 on supplies and $25 on food. How much remains?',options:['$50','$85','$70','$60'],answer:3,explanation:'Subtract both expenses from the budget: $120 − $35 − $25 = $60.'},
 {category:'Programming',question:'What does this Java loop print?',code:'for (int i = 1; i <= 3; i++) {\n    System.out.print(i);\n}',options:['012','123','1234','333'],answer:1,explanation:'The loop starts at 1, increments by 1, and continues through 3.'}
];
export const requiredScore=4;
export function newQuiz(){return {index:0,score:0,selected:null,answered:false,history:[],done:false};}
export function selectAnswer(state,index){
 if(state.answered||state.done||!Number.isInteger(index)||index<0||index>=questions[state.index].options.length)return state;
 return {...state,selected:index};
}
export function submitAnswer(state){
 if(state.done||state.answered||state.selected===null)return state;
 const correct=state.selected===questions[state.index].answer;
 return {...state,answered:true,score:state.score+(correct?1:0),history:[...state.history,correct]};
}
export function nextQuestion(state){
 if(state.done||!state.answered)return state;
 if(state.index===questions.length-1)return {...state,done:true};
 return {...state,index:state.index+1,selected:null,answered:false};
}
export function passed(state){return state.done&&state.score>=requiredScore;}
