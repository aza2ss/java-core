import assert from 'node:assert/strict';
import test from 'node:test';
import {makeDatabaseCourse} from '../src/components/database-course.mjs';
import {noteSqlCheckpointMiss,retainLegacySqlMisses,sqlReviewEntries} from '../src/components/sql-review.mjs';
import {sqlCatalogue} from '../content/level-1/catalogue.mjs';
import {createLearnerStore} from '../src/app/state.mjs';
import {escapeHtml} from '../src/components/html.mjs';
import {parsePortfolioBackup,portfolioBackupText} from '../src/progress/backup.mjs';

const [intro,,,,,sorting]=sqlCatalogue;
function harness(entry,records={}){
 const store=createLearnerStore({getItem:k=>records[k]??null,setItem:(k,v)=>{records[k]=v;}});
 const getState=()=>store.forLevel('level-1');
 const nodes=new Map(),url={hash:'#'+entry.root+'/checkpoint'};
 const node=key=>nodes.get(key)??nodes.set(key,{innerHTML:'',dataset:{},events:{},focus(){},
  addEventListener(event,handler){this.events[event]=handler;}
 }).get(key);
 const main=node('#main');
 main.querySelectorAll=what=>what==='[data-sql-answer]'?
  [...main.innerHTML.matchAll(/data-sql-answer="(\d+)"/g)].map(([,id])=>{
   const b=node('option'+id);b.dataset.sqlAnswer=id;return b;
  }):[];
 main.querySelector=()=>null;
 const ui=(ru,kk,en)=>({ru,kk,en})[store.state.lang];
 const txt=v=>escapeHtml(typeof v==='string'?v:v?.[store.state.lang]??'');
 const render=()=>view.open({path:entry.root+'/checkpoint',sql:{view:'checkpoint'}});
 const view=makeDatabaseCourse({...entry,document:{querySelector:node},location:url,main,getState,
  persist:store.save,render,refreshRail(){},ui,txt,inline:txt,pageIntro:(_,title,desc)=>'<h1>'+title+'</h1><p>'+desc+'</p>',
  goLink:(path,label)=>'<a href="#'+path+'">'+label+'</a>',scheduleMistake:noteSqlCheckpointMiss,retainLegacyMisses:retainLegacySqlMisses});
 const choose=id=>node('option'+id).events.click();
 const advance=()=>node('#sql-next-answer').events.click();
 const order=()=>main.querySelectorAll('[data-sql-answer]').map(b=>Number(b.dataset.sqlAnswer));
 return {records,store,getState,render,choose,advance,order,html:()=>main.innerHTML,
  attempt:()=>getState().quiz[entry.module.id],restart:()=>node('#sql-restart-quiz').events.click()};
}
function withEntropy(values,fn){
 let i=0;
 const descriptor=Object.getOwnPropertyDescriptor(globalThis,'crypto');
 Object.defineProperty(globalThis,'crypto',{configurable:true,value:{getRandomValues(buffer){
  buffer[0]=values[i++%values.length];return buffer;
 }}});
 try{return fn();}
 finally{Object.defineProperty(globalThis,'crypto',descriptor);}
}

test('fresh checkpoints shuffle canonical option IDs for every SQL module',()=>{
 withEntropy([0],()=>{
  for(const entry of sqlCatalogue){
   const h=harness(entry);h.render();
   const first=entry.module.checkpoint[0];
   const expected=Array.from({length:first.options.length},(_,i)=>(i+1)%first.options.length);
   assert.deepEqual(h.order(),expected,entry.module.id);
   // A code sample can contain the same number as an answer. Compare button labels,
   // not the first occurrence of that text in the entire question.
   const buttons=[...h.html().matchAll(/<button[^>]* data-sql-answer="\d+"[^>]*>(.*?)<\/button>/g)].map(match=>match[1]);
   assert.deepEqual(buttons,expected.map(i=>escapeHtml(first.options[i].ru)),entry.module.id);
   assert.deepEqual(h.attempt().order[first.id],expected);
  }
 });
});

test('the order algorithm can produce every four-option permutation once',()=>{
 const observed=[];
 for(let a=0;a<4;a++)for(let b=0;b<3;b++)for(let c=0;c<2;c++){
  withEntropy([a,b,c],()=>{
   const h=harness(sorting);h.render();observed.push(h.order().join(''));
  });
 }
 assert.equal(new Set(observed).size,24);
 assert.ok(observed.every(seq=>[...seq].sort().join('')==='0123'));
});

test('selection, feedback and order survive locale, reload, backup import and correction',()=>{
 const [q,...rest]=sorting.module.checkpoint;
 const wrong=(q.answer+2)%4;
 const h=withEntropy([0],()=>{const x=harness(sorting);x.render();return x;});
 const firstOrder=h.order();
 h.choose(wrong);
 const scheduled=structuredClone(h.getState().review[q.id]);
 assert.ok(scheduled.dueAt>Date.now());
 assert.equal(h.getState().queue[q.id],true);
 assert.equal(h.attempt().pick,wrong);
 assert.ok(h.html().includes(escapeHtml(q.feedback[wrong].ru)));
 assert.ok(h.html().includes(escapeHtml(q.options[q.answer].ru)));
 h.store.state.lang='en';h.store.save();h.render();
 assert.deepEqual(h.order(),firstOrder);
 assert.ok(h.html().includes(escapeHtml(q.feedback[wrong].en)));
 const restored=harness(sorting);
 assert.ok(restored.store.restorePortfolio(parsePortfolioBackup(portfolioBackupText(h.store.snapshot()))));
 const resumed=withEntropy([4391],()=>{const x=harness(sorting,restored.records);x.render();return x;});
 assert.deepEqual(resumed.order(),firstOrder);
 assert.equal(resumed.attempt().pick,wrong);
 resumed.advance();
 for(const item of rest){resumed.choose(item.answer);resumed.advance();}
 assert.deepEqual(resumed.attempt().list,[q.id]);
 assert.deepEqual(resumed.order(),firstOrder);
 resumed.choose(q.answer);resumed.advance();
 assert.equal(resumed.getState().queue[q.id],undefined);
 assert.deepEqual(resumed.getState().review[q.id],scheduled);
 assert.equal(sqlReviewEntries(resumed.getState(),sqlCatalogue,scheduled.dueAt).find(entry=>entry.id===q.id)?.when,scheduled.dueAt);
 assert.equal(resumed.attempt().first,rest.length);
 assert.equal(resumed.getState().progress[sorting.module.id].quizPassed,true);
 assert.match(resumed.html(),/data-sql-attempt-result="passed"/);
});

test('old in-progress checkpoint resumes in original order and keeps its selected canonical answer',()=>{
 const h=harness(intro);
 const ids=intro.module.checkpoint.map(q=>q.id),first=intro.module.checkpoint[0],pick=(first.answer+1)%4;
 const legacy={initial:ids,list:ids,index:0,pick,answers:{[first.id]:false},stage:0,done:false,revision:intro.marker};
 h.getState().quiz[intro.module.id]=structuredClone(legacy);h.store.save();
 const resumed=harness(intro,h.records);resumed.render();
 assert.deepEqual(resumed.order(),[0,1,2,3]);
 assert.equal(resumed.attempt().pick,pick);
 assert.ok(resumed.html().includes(escapeHtml(first.feedback[pick].ru)));
 assert.deepEqual(resumed.attempt(),legacy);
 resumed.advance();
 assert.equal(resumed.attempt().index,1);
});

test('a completed 0-of-9 repeat is reported as failed, leaving earlier checkpoint credit intact',()=>{
 const h=harness(sorting);
 const credit={read:[1],passedTasks:['pg-sort-ids'],quizPassed:true,checkpointPercent:89,checkpointRevision:sorting.marker};
 h.getState().progress[sorting.module.id]=structuredClone(credit);h.store.save();
 h.render();
 for(const q of sorting.module.checkpoint){h.choose((q.answer+1)%4);h.advance();}
 assert.equal(h.attempt().first,0);
 for(const q of sorting.module.checkpoint){h.choose(q.answer);h.advance();}
 assert.equal(h.attempt().done,true);
 assert.match(h.html(),/data-sql-attempt-result="failed"/);
 assert.match(h.html(),/попытка не зачтена/i);
 assert.match(h.html(),/Ранее полученный зачёт по контролю знаний сохранён/);
 assert.deepEqual(h.getState().progress[sorting.module.id],credit);
 h.store.state.lang='kk';h.store.save();h.render();
 assert.match(h.html(),/data-sql-attempt-result="failed"/);
 h.store.state.lang='en';h.store.save();h.render();
 assert.match(h.html(),/earlier checkpoint credit is still valid/i);
 withEntropy([3],()=>h.restart());
 assert.equal(h.attempt().index,0);
 assert.equal(h.attempt().done,false);
 assert.deepEqual(h.getState().progress[sorting.module.id],credit);
});

test('starting a new checkpoint keeps recoverable legacy mistakes and existing review dates',()=>{
 const h=harness(sorting),qs=sorting.module.checkpoint,[old,scheduled]=qs,ids=qs.map(q=>q.id);
 const credit={read:[1],passedTasks:['pg-sort-ids'],quizPassed:true,checkpointPercent:89,checkpointRevision:sorting.marker};
 h.getState().progress[sorting.module.id]=structuredClone(credit);
 h.getState().quiz[sorting.module.id]={initial:ids,list:[old.id],index:1,pick:null,
  answers:Object.fromEntries(ids.map(id=>[id,true])),firstAnswers:{[old.id]:false,[scheduled.id]:false},
  first:7,stage:1,done:true,revision:sorting.marker};
 const dueAt=Date.now()+60000;
 h.getState().review[scheduled.id]={step:1,dueAt,topicId:sorting.module.id};
 h.render();h.restart();
 assert.equal(h.attempt().done,false);
 assert.deepEqual(h.getState().progress[sorting.module.id],credit);
 assert.equal(h.getState().review[scheduled.id].dueAt,dueAt);
 assert.equal(h.getState().review[old.id]?.step,0);
 assert.ok(h.getState().review[old.id]?.dueAt<=Date.now());
});

test('75% first-pass boundary in a nine-question checkpoint is seven, independent of corrections',()=>{
 for(const firstRight of [6,7]){
  const h=harness(sorting);h.render();
  sorting.module.checkpoint.forEach((q,i)=>{
   h.choose(i<firstRight?q.answer:(q.answer+1)%4);h.advance();
  });
  for(const q of sorting.module.checkpoint.slice(firstRight)){h.choose(q.answer);h.advance();}
  assert.equal(h.attempt().first,firstRight);
  assert.equal(h.getState().progress[sorting.module.id]?.quizPassed??false,firstRight===7);
  assert.match(h.html(),new RegExp('data-sql-attempt-result="'+(firstRight===7?'passed':'failed')+'"'));
 }
});
