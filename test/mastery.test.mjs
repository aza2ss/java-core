import test from 'node:test';
import assert from 'node:assert/strict';
import {passesFinalTheory, passesFinalLevel, creditForTask} from '../mastery.mjs';

test('the final theory needs enough first-pass answers and successful review',()=>{
 const initial=Array.from({length:28},(_,i)=>'q'+i);
 const answers=Object.fromEntries(initial.map(id=>[id,true]));
 const attempt={initial,answers,done:true,first:21};
 assert.equal(passesFinalTheory(attempt),true);
 assert.equal(passesFinalTheory({...attempt,first:20}),false);
 assert.equal(passesFinalTheory({...attempt,answers:{...answers,q27:false}}),false);
 assert.equal(passesFinalTheory({...attempt,done:false}),false);
 assert.equal(passesFinalTheory({initial:[],answers:{},done:true,first:0}),false);
});
test('historical practice stays credited unless it predates a structural check',()=>{
 const state={progress:{methods:{passedTasks:['methods-a','methods-b']}},optionalPassed:['methods-optional']};
 assert.equal(creditForTask(state,{id:'methods-b'},'methods'),true);
 assert.equal(creditForTask(state,{id:'methods-optional'},'methods'),true);
 assert.equal(creditForTask(state,{id:'methods-a',contract:true},'methods'),false);
 state.contractPassed={'methods-a':true};
 assert.equal(creditForTask(state,{id:'methods-a',contract:true},'methods'),true);
});
test('course completion also requires every independent coding assessment',()=>{
 const state={allModulesPassed:true,currentTheoryPassed:true,projectPassed:true,examTasks:{one:true,two:true}};
 assert.equal(passesFinalLevel(state,['one','two']),true);
 assert.equal(passesFinalLevel(state,['one','two','three']),false);
 assert.equal(passesFinalLevel({...state,currentTheoryPassed:false},['one','two']),false);
 assert.equal(passesFinalLevel({...state,projectPassed:false},['one','two']),false);
});
