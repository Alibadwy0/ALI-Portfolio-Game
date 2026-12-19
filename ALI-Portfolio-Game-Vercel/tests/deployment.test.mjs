import assert from 'node:assert/strict';
import {existsSync,readFileSync,readdirSync,statSync} from 'node:fs';
import {resolve,dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chapters} from '../dist/src/chapters.js';
const root=dirname(dirname(fileURLToPath(import.meta.url)));
const config=JSON.parse(readFileSync(join(root,'vercel.json'),'utf8'));
assert.equal(config.framework,null);
assert.equal(config.outputDirectory,'dist');
assert.equal(config.buildCommand,'');assert.equal(config.installCommand,'');
const dist=join(root,config.outputDirectory);
assert.equal(chapters.length,7);
assert.ok(!existsSync(join(root,'.openai')));
const paths=['index.html','style.css','src/main.js','src/portfolio-view.js','src/backflip.js','vendor/three.module.js','vendor/three.core.js','vendor/THREE-LICENSE.txt','assets/menu-wayne-state.webp','assets/ali-present.glb','assets/ali-v2.bin','assets/ali-v2.json','assets/ali-reference.bin','assets/ali-reference.json','Ali_Badawy_Resume.pdf'];
for(const route of paths)assert.ok(statSync(join(dist,route)).size>0,route);
for(const name of ['world','school','neighborhood','ward','campus','detroit','home'])assert.ok(existsSync(join(dist,'src',name+'.js')));
for(const file of [...readdirSync(join(dist,'src')).map(x=>'src/'+x),...readdirSync(join(dist,'vendor')).filter(x=>x.endsWith('.js')).map(x=>'vendor/'+x)]){
 const text=readFileSync(join(dist,file),'utf8');
 assert.doesNotMatch(text,/chatgpt\.site|api\.openai\.com/);
 for(const m of text.matchAll(/(?:from\s*|import\s*)['"]([^'"]+)['"]/g)){
  if(m[1].startsWith('.'))assert.ok(existsSync(resolve(dirname(join(dist,file)),m[1])),file+': '+m[1]);
 }
}
console.log('Standalone Vercel entry point, chapters, key local assets, and relative module imports verified.');
