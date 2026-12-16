import assert from 'node:assert/strict';
import test from 'node:test';
import {readLevel0Record} from '../scripts/ui-profile-fixture.mjs';
import {curriculum} from '../content/level-0/curriculum.mjs';

const nodes=new Map(), handlers={};
const stub=key=>nodes.get(key)??nodes.set(key,{
 innerHTML:'',textContent:'',value:'',dataset:{},events:{}, classList:{toggle(){},add(){}},
 setAttribute(){},focus(){},remove(){},showModal(){this.open=true;},querySelector(){return null;},querySelectorAll(){return [];},
 addEventListener(name,fn){this.events[name]=fn;}
}).get(key);
let saved=JSON.stringify({lang:'ru',drafts:{'start-b':{code:'// original variable draft',input:'Azamat'}},progress:{}});
globalThis.document={documentElement:stub('html'),body:stub('body'),querySelector:stub};
const records={'java-core-v1':saved};
globalThis.localStorage={getItem:key=>records[key],setItem:(key,value)=>{records[key]=value;}};
globalThis.location={hash:'#track/variables/read-line'};
globalThis.window={addEventListener:(key,fn)=>{handlers[key]=fn;},scrollTo(){}};
let payload;
globalThis.fetch=async (url, options)=>{
 assert.equal(url,'/api/check');payload=JSON.parse(options.body);
 return {json:async()=>({status:'passed',count:4})};
};
await import('../app.mjs?module-transition');
const page=()=>stub('#main').innerHTML;
const go=hash=>{location.hash=hash;handlers.hashchange();return page();};
const current=()=>readLevel0Record(records['java-core-v2']);
const fromVariables='#transition/variables/operators';

test('only explicit module progression enters a source-scoped bridge',()=>{
 assert.match(go('#track/variables/read-line'),/class="lesson-dock"[\s\S]*href="#transition\/variables\/operators"/);
 assert.match(go('#track/variables'),/href="#transition\/variables\/operators"/);
 assert.match(go('#track/variables/tokens'),/class="lesson-dock"[\s\S]*href="#track\/variables\/read-line"/);
 assert.doesNotMatch(page(),/class="lesson-dock"[\s\S]*href="#transition\//);
 assert.match(go('#track/operators'),/class="module-head"/);
 assert.doesNotMatch(page(),/data-module-transition/);
 assert.match(page(),/class="task-row" [^>]*href="#task\/graded-start-time"/);
 assert.match(go('#practice'),/class="task-row" [^>]*href="#task\/start-b"/);
 assert.ok(!current().progress['track-variables'].read.length);
});

test('bridge only offers Variables tasks, preserving the destination and canonical draft',async ()=>{
 const bridge=go(fromVariables);
 assert.match(bridge,/data-module-transition/);
 assert.match(bridge,/<h1>Переменные и типы данных[^<]*Операторы/);
 assert.match(bridge,/class="primary" href="#transition\/variables\/operators\/start-b"/);
 assert.doesNotMatch(bridge,/href="#(?:task|transition)\/[^"]*(?:start-receipt|graded-start-time)/);
 assert.match(bridge,/href="#track\/operators"/);
 assert.ok(!current().progress['track-variables'].read.length);

 assert.match(go(fromVariables+'/start-b'),/\/\/ original variable draft/);
 await import('../app.mjs?module-transition-reload');
 assert.match(page(),/href="#transition\/variables\/operators"/);
 assert.match(page(),/\/\/ original variable draft/);
 assert.match(go('#route'),/class="primary" href="#transition\/variables\/operators\/start-b"/);
 go(fromVariables+'/start-b');
 stub('#code').value='class Main {}';stub('#stdin').value='Ada';
 await stub('#check').events.click();
 assert.deepEqual(payload,{code:'class Main {}',input:'Ada',task:'start-b'});
 assert.match(stub('#grade-feedback').innerHTML,/class="secondary" href="#track\/operators">Перейти без зачёта:/);
 const completed=go(fromVariables);
 assert.match(completed,/<dialog id="practice-repeat-dialog"/);
 assert.match(completed,/Вы уже прошли практику по этому модулю\. Хотите пройти её ещё раз\?/);
 assert.match(completed,/href="#track\/operators">Пропустить</);
 assert.equal(stub('#practice-repeat-dialog').open,true);
 assert.doesNotMatch(page(),/class="primary" href="#transition\/variables\/operators\/start-b"/);
 assert.match(go('#task/start-b'),/class Main \{\}/);
 assert.ok(!current().progress['track-variables'].quizPassed);
});

test('required exercises advance in syllabus order, never to another module or optional task',async ()=>{
 const path='#transition/loops/functions';
 assert.match(go(path),/class="primary" href="#transition\/loops\/functions\/flow-b"/);
 go(path+'/flow-b');
 await stub('#check').events.click();
 assert.match(stub('#grade-feedback').innerHTML,/class="primary" href="#transition\/loops\/functions\/flow-daily-balance"/);
 assert.match(go(path),/class="primary" href="#transition\/loops\/functions\/flow-daily-balance"/);
 assert.doesNotMatch(go(path+'/flow-a'),/id="code"/);
 assert.doesNotMatch(go('#transition/loops/objects'),/data-module-transition/);
});

test('Git leads from its simulator to the final and does not grant completion by navigation',()=>{
 assert.match(go('#track/workflow/remote'),/class="lesson-dock"[\s\S]*href="#transition\/workflow\/final"/);
 const git=go('#transition/workflow/final');
 assert.match(git,/id="git-simulator"/);
 assert.match(git,/href="#final"/);
 assert.match(go('#final'),/data-final-locked/);
 assert.equal(current().gitSimulation.actions.length,0);
});

test('bridge copy is localized without changing the URL or destination',()=>{
 go(fromVariables);
 stub('#language-select').events.change({target:{value:'en'}});
 assert.match(page(),/<h1>Variables and data types[^<]*Operators/);
 assert.match(page(),/You’ve already completed this module’s practice/);
 assert.match(page(),/href="#track\/operators">Skip</);
 stub('#language-select').events.change({target:{value:'kk'}});
 assert.match(page(),/Операторлар/);
 assert.match(page(),/href="#track\/operators">Өткізіп жіберу</);
 assert.match(page(),/href="#transition\/variables\/operators\/repeat">Қайталау</);
 assert.equal(location.hash,fromVariables);
 stub('#language-select').events.change({target:{value:'ru'}});
});

test('practice already passed manually can be repeated without losing credit, skipped, or revisited without looping',async ()=>{
 go('#task/flow-a');
 stub('#code').value='// keep manual solution';stub('#stdin').value='2';
 await stub('#check').events.click();
 const credits=current().progress.flow.passedTasks;
 const path='#transition/conditions/loops';
 assert.match(go(path),/<dialog id="practice-repeat-dialog"/);
 assert.match(page(),/href="#transition\/conditions\/loops\/repeat">Повторить</);
 assert.match(page(),/href="#track\/loops">Пропустить</);
 assert.doesNotMatch(go(path+'/repeat'),/<dialog/);
 assert.match(page(),/class="primary" href="#transition\/conditions\/loops\/repeat\/flow-a"/);
 assert.match(go(path+'/repeat/flow-a'),/\/\/ keep manual solution/);
 assert.doesNotMatch(page(),/<dialog/);
 assert.match(stub('#grade-feedback').innerHTML,/class="secondary" href="#track\/loops">Перейти без зачёта:/);
 assert.deepEqual(current().progress.flow.passedTasks,credits);
 assert.match(go('#track/loops'),/class="module-head"/);
 assert.doesNotMatch(page(),/<dialog/);
 assert.match(go('#route'),/class="primary" href="#track\/loops\/while-loop"/);
});

test('every module’s last lesson uses its own transition and preserves the ordinary catalogue route',()=>{
 for(const [i,m] of curriculum.entries()){
  const destination=curriculum[i+1]?.id??'final';
  const url='#transition/'+m.id+'/'+destination;
  assert.ok(go('#track/'+m.id+'/'+m.lessons.at(-1).id).includes('href="'+url+'"'),m.id);
  const transition=go(url);
  assert.match(transition,/data-module-transition/,m.id);
  assert.ok(transition.includes('href="#'+(destination==='final'?'final':'track/'+destination)+'"'),m.id);
  assert.match(go('#track/'+m.id),/class="module-head"/,m.id);
 }
});

test('Extras has an independent exercise, not a false empty or completed message',()=>{
 const bridge=go('#transition/extras/workflow');
 assert.match(bridge,/Задача откроется после чтения уроков/);
 assert.doesNotMatch(bridge,/Вы уже прошли практику/);
 assert.doesNotMatch(go('#transition/extras/workflow/graded-extras-renewal-date'),/id="code"/);
});

test('the 14 two-item progress summaries have a dedicated layout rather than the numbered syllabus grid',()=>{
 const progress=go('#progress');
 assert.equal((progress.match(/<summary class="progress-module-heading" data-module-status=/g)??[]).length,14);
 assert.doesNotMatch(go('#syllabus'),/class="progress-module-heading"/);
});
