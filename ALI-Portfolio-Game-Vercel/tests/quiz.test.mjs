import assert from 'node:assert/strict';
import {questions,requiredScore,newQuiz,selectAnswer,submitAnswer,nextQuestion,passed} from '../dist/src/quiz.js';
assert.equal(questions.length,5);
assert.equal(requiredScore,4);
let s=newQuiz();assert.equal(submitAnswer(s),s);assert.equal(nextQuestion(s),s);
s=selectAnswer(s,questions[0].answer);s=submitAnswer(s);assert.equal(s.score,1);assert.equal(s.history.length,1);
assert.equal(submitAnswer(s),s);assert.equal(selectAnswer(s,2),s);
for(let i=1;i<questions.length;i++){s=nextQuestion(s);s=selectAnswer(s,i===2?(questions[i].answer+1)%4:questions[i].answer);s=submitAnswer(s);}
s=nextQuestion(s);assert.equal(s.done,true);assert.equal(s.score,4);assert.equal(passed(s),true);
let fail=newQuiz();for(let i=0;i<questions.length;i++){fail=selectAnswer(fail,(questions[i].answer+1)%4);fail=submitAnswer(fail);fail=nextQuestion(fail);}assert.equal(fail.score,0);assert.equal(passed(fail),false);
assert.equal(newQuiz().history.length,0);
console.log('Scholarship quiz rules passed.');
