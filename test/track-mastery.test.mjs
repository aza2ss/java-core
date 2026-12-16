import test from 'node:test';
import assert from 'node:assert/strict';
import {moduleCheckpoint,trackCredit} from '../src/progress/mastery-state.mjs';
test('module requires all readings, required applications, independent work and checkpoint',()=>{
 const ready={total:5,read:5,required:3,passed:3,standalone:true,checkpoint:true};
 assert.equal(trackCredit(ready),true);
 for(const [k,v] of [['read',4],['passed',2],['standalone',false],['checkpoint',false],['gitRequired',true]])assert.equal(trackCredit({...ready,[k]:v}),false,k);
 assert.equal(trackCredit({...ready,gitRequired:true,gitReady:true}),true);
});
test('module checkpoint keeps the first-round threshold after corrections',()=>{
 const ids=['a','b','c','d','e'];
 const corrected=Object.fromEntries(ids.map(k=>[k,true]));
 assert.ok(moduleCheckpoint(ids,{a:true,b:true,c:true,d:true},corrected));
 assert.equal(moduleCheckpoint(ids,{a:true,b:true,c:true},corrected),false);
 assert.equal(moduleCheckpoint(ids,corrected,{...corrected,e:false}),false);
});
