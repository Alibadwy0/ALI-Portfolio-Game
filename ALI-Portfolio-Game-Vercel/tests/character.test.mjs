import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const b=readFileSync(new URL('../dist/assets/ali-present.glb',import.meta.url));
assert.equal(b.toString('utf8',0,4),'glTF');assert.equal(b.readUInt32LE(4),2);assert.equal(b.readUInt32LE(8),b.length);
const l=b.readUInt32LE(12),d=JSON.parse(b.toString('utf8',20,20+l));
assert.deepEqual(d.animations.map(a=>a.name),['Idle','Walk','Run']);
for(const clip of d.animations){assert.equal(clip.channels.length,10);assert.ok(clip.channels.every(c=>d.nodes[c.target.node]));}
for(const name of ['Sweater','Jogger_Hips','Head','Curly_Hair','UpperArm_L','UpperArm_R','Thigh_L','Thigh_R','Sneaker_L','Sneaker_R'])assert.ok(d.nodes.some(n=>n.name===name),name);
const bin=b.readUInt32LE(20+l);assert.equal(bin,d.buffers[0].byteLength);
for(const v of d.bufferViews)assert.ok((v.byteOffset||0)+v.byteLength<=bin);
assert.ok(d.images[0].bufferView>=0);
console.log('GLB structure, mesh nodes and animated joints verified.');
