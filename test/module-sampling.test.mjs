import assert from 'node:assert/strict';
import test from 'node:test';
import {sampleModule,validModuleSample} from '../src/assessments/module-sampling.mjs';
const bank=Array.from({length:8},(_,i)=>({id:'module-q'+i}));
test('new checkpoint draws five, prioritizes unseen items and rejects old lesson IDs',()=>{
 const a=sampleModule(bank,{},()=>0);
 const b=sampleModule(bank,Object.fromEntries(a.map(id=>[id,1])),()=>0);
 assert.equal(b.filter(i=>!a.includes(i)).length,3);
 assert.ok(validModuleSample(b,bank));
 assert.equal(validModuleSample(a.with(1,a[0]),bank),false);
 assert.equal(validModuleSample(a.with(1,'check-old-lesson'),bank),false);
});
