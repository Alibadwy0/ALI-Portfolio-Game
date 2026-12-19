import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const load=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');
let main=load('src/main.js');
assert.ok(main.includes('Collect three items before time runs out for your baby. Then leave the hospital and meet the raffle seller in the village.'));
assert.ok(main.includes('An unexpected opportunity! You win a trip to America!'));
for(const file of ['index.html','src/main.js','src/phone.js','src/portfolio.js']){
 const copy=load(file);
 assert.doesNotMatch(copy,/kidney|transplant|immigrat|fictionalized|Ali’s (life|childhood|story|journey|family)|his family|his parents|autobiograph/i);
}
assert.equal((main.match(/CHAPTER 0[1-7] COMPLETE/g)||[]).length,7);
console.log('Seven chapter completion screens; personal medical narration and biographical disclaimers removed.');
