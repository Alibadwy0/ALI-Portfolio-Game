import assert from 'node:assert/strict';
import {HAIR_STYLES,hairGeometry,shapePoint} from '../dist/src/character-style.js';
import {normalizeSettings,defaultSettings} from '../dist/src/phone.js';
const shapes=new Set();
for(const style of HAIR_STYLES){const g=hairGeometry(style);assert.ok(g.attributes.position.count>100);assert.ok(g.attributes.position.array.every(Number.isFinite));assert.ok(g.attributes.color.array.every(Number.isFinite));shapes.add(g.attributes.position.count+'|'+g.boundingSphere.radius.toFixed(4));}
assert.equal(shapes.size,HAIR_STYLES.length);
assert.ok(shapePoint(.2,1.43,0,'feminine')[0]<.2);
assert.ok(shapePoint(.2,1.43,0,'broad')[0]>.2);
assert.deepEqual(normalizeSettings(null),defaultSettings);
assert.equal(normalizeSettings({sensitivity:99}).sensitivity,1.8);
assert.equal(normalizeSettings({quality:'broken'}).quality,'auto');
assert.equal(normalizeSettings({hud:false,sound:false}).hud,false);
console.log('Nine distinct hair silhouettes, body proportion profiles and saved settings validation passed.');
