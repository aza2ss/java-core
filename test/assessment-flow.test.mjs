import assert from 'node:assert/strict';
import test from 'node:test';
import {readLevel0Record} from '../scripts/ui-profile-fixture.mjs';
import {modules} from '../course-runtime.mjs';

test('a missed answer is explained, reappears at the end and clears after a correct retry', async () => {
  const saved = {};
  const nodes = new Map();
  const node = (key) => {
    if (!nodes.has(key)) nodes.set(key,{
      dataset:{}, innerHTML:'', textContent:'', events:{},
      classList:{toggle(){}}, setAttribute(){}, removeAttribute(){}, focus(){},
      addEventListener(name,fn){this.events[name]=fn;},
      querySelector(){return null;},
      querySelectorAll(selector){
        if (key!=='#main'||selector!=='[data-answer]') return [];
        return [...this.innerHTML.matchAll(/data-answer="(\d+)"/g)].map(([_,i])=>{
          const button=node('answer-'+i);
          button.dataset.answer=i;
          return button;
        });
      }
    });
    return nodes.get(key);
  };
  globalThis.document = {documentElement:node('html'),body:node('body'),querySelector:node};
  globalThis.location = {hash:'#quiz/start'};
  globalThis.window = {addEventListener(){},scrollTo(){}};
  globalThis.matchMedia = () => ({matches:false,addEventListener(){}});
  globalThis.localStorage = {getItem:k=>saved[k],setItem:(k,v)=>saved[k]=v};
  await import('../app.mjs');

  const state = () => readLevel0Record(saved['java-core-v2']);
  const bank = modules.find(x=>x.id==='start').questions;
  const first = bank[0];
  const click = (key) => node(key).events.click();
  click('answer-'+((first.answer+1)%first.options.length));
  assert.match(node('#main').innerHTML,/class="quiz-feedback" role="status"/);
  assert.ok(state().queue[first.id]);
  assert.equal(state().quiz.start.answers[first.id],false);
  click('#next');
  for(const question of bank.slice(1)){
    click('answer-'+question.answer);
    click('#next');
  }
  assert.deepEqual(state().quiz.start.list,[first.id]);
  assert.equal(state().quiz.start.stage,1);
  click('answer-'+first.answer);
  click('#next');
  assert.equal(state().quiz.start.first,bank.length-1);
  assert.equal(state().queue[first.id],undefined);
  assert.equal(state().progress.start.quizPassed,true);
});

test('an unfinished old quiz cannot award completion using the retired bank', async () => {
  const {modules:legacy} = await import('../course.mjs');
  const old = legacy.find(m=>m.id==='start').questions[0].id;
  let save=JSON.stringify({lang:'en',drafts:{'start-a':{code:'// saved work'}},queue:{[old]:true},quiz:{start:{
    initial:[old],list:[old],index:0,pick:null,stage:0,done:false,answers:{}
  }}});
  const nodes = new Map();
  const node = key => {
    if (!nodes.has(key)) nodes.set(key,{
      textContent:'',innerHTML:'',dataset:{},classList:{toggle(){}},focus(){},
      setAttribute(){},removeAttribute(){},querySelectorAll(){return [];},addEventListener(){}
    });
    return nodes.get(key);
  };
  globalThis.document={documentElement:node('html'),body:node('body'),querySelector:node};
  globalThis.location={hash:'#quiz/start'};
  globalThis.window={addEventListener(){},scrollTo(){}};
  globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
  const records={'java-core-v1':save};
  globalThis.localStorage={getItem:key=>records[key],setItem:(key,v)=>{records[key]=v;}};
  await import('../app.mjs?legacy-attempt');
  const current=readLevel0Record(records['java-core-v2']);
  assert.deepEqual(current.quiz.start.initial,modules.find(m=>m.id==='start').questions.map(q=>q.id));
  assert.equal(current.quiz.start.answers[old],undefined);
  assert.equal(current.queue[old],true);
  assert.equal(current.drafts['start-a'].code,'// saved work');
});
