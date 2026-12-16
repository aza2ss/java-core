import assert from 'node:assert/strict';
import test from 'node:test';
import {readLevel0Record} from '../scripts/ui-profile-fixture.mjs';
import {modules, questionBank, finalQuestions, finalDrills, examQuestions, extrasPractice} from '../course-runtime.mjs';
import {retiredFinalQuestions} from '../assessments-upgrade.mjs';
import {FINAL_REVISION} from '../mastery.mjs';
import {validExamSample} from '../src/assessments/attempt.mjs';
import {curriculum} from '../content/level-0/curriculum.mjs';

const stub = (key, nodes) => nodes.get(key) ?? nodes.set(key,{
  innerHTML:'',textContent:'',value:'',dataset:{},events:{}, classList:{toggle(){}}, setAttribute(){}, focus(){},
  addEventListener(k,f){this.events[k]=f;}, querySelector(){return null;},
  querySelectorAll(selector){
    if(key==='#main' && selector==='[data-answer]') return [...this.innerHTML.matchAll(/data-answer="(\d+)"/g)].map(([,i])=>{
      const b=stub('answer-'+i,nodes);b.dataset.answer=i;return b;
    });
    if(key==='#languages' && selector==='[data-lang]') return ['ru','kk','en'].map(lang=>{
      const b=stub('lang-'+lang,nodes);b.dataset.lang=lang;return b;
    });
    return [];
  }
}).get(key);

const completeModules = Object.fromEntries(modules.map(m=>[m.id,{
  passedTasks:m.tasks.map(t=>t.id),quizPassed:true,manual:true,
  gitChecks:['git-index-predict','git-recipe-history']
}]));
Object.assign(completeModules,Object.fromEntries(curriculum.map(m=>['track-'+m.id,{passedTasks:[],quizPassed:true,read:m.lessons.map((_,i)=>i+1)}])));
const readyTrack={
  progress:completeModules,
  independentPassed:[...modules.flatMap(m=>m.tasks),...extrasPractice].map(t=>t.id),
  optionalPassed:extrasPractice.map(t=>t.id),
  gitSimulation:{actions:('init create status add commit log edit diff add cached commit build ignore stage-ignore commit branch feature add commit main local add commit merge both add commit log remote push clone pull').split(' ')}
};
const completeChecks = Object.fromEntries([...modules.flatMap(m=>m.tasks),...finalDrills,{id:'library',contract:'library',contractRevision:2}].filter(t=>t.contract).map(t=>[t.id,t.contractRevision??true]));
async function scene(id,seed,route){
  const records={'java-core-v1':JSON.stringify(seed)}; const nodes=new Map(), n=k=>stub(k,nodes), events={};
  globalThis.document={documentElement:n('html'),body:n('body'),querySelector:n};
  globalThis.localStorage={getItem:key=>records[key],setItem:(key,v)=>{records[key]=v;}};
  globalThis.location={hash:route};globalThis.window={addEventListener:(k,f)=>events[k]=f,scrollTo(){}};
  await import('../app.mjs?mastery='+id);
  return {n,state:()=>readLevel0Record(records['java-core-v2']),click:key=>n(key).events.click(),page:()=>n('#main').innerHTML,go:path=>{location.hash=path; events.hashchange(); return n('#main').innerHTML;}};
}

test('coded thresholds, classification and older questions are preserved',()=>{
  assert.equal(finalQuestions.length,28);
  assert.equal(finalDrills.length,3);
  for(const m of modules.filter(x=>x.id!=='git')) {
    assert.deepEqual(m.tasks.filter(t=>!t.optional).map(t=>t.grade).sort(),['A','B','C','D']);
    assert.ok(m.tasks.some(t=>t.optional&&t.grade==='X'),m.id);
  }
  for(const q of retiredFinalQuestions) assert.ok(questionBank.includes(q),q.id);
});

test('old structural credit is held for recheck and final history remains intact',async()=>{
  const id=retiredFinalQuestions[0].id;
  const s=await scene('legacy',{lang:'en',progress:completeModules,finalQuiz:true,quiz:{final:{initial:[id],list:[id],done:true,first:1,answers:{[id]:true},index:1}},drafts:{'methods-a':{code:'// saved',input:''}}},'#task/methods-a');
  assert.match(s.page(),/data-contract-recheck/);
  assert.match(s.page(),/\/\/ saved/);
  assert.match(s.go('#task/'+finalDrills[0].id),/data-final-locked/);
  assert.ok(s.state().quiz.final.done);
});

test('first-pass threshold cannot be rescued by review alone; switching language keeps the same selected answer',async()=>{
  const s=await scene('threshold',{...readyTrack,lang:'en',contractPassed:completeChecks},'#quiz/final');
  assert.equal(s.state().quiz.final.revision,FINAL_REVISION);
  const sampled=s.state().quiz.final.initial.map(id=>examQuestions.find(q=>q.id===id));
  for(const [i,q] of sampled.entries()){
    s.click('answer-'+(i<8?(q.answer+1)%q.options.length:q.answer));
    if(i===0){
      const before=s.state().quiz.final;
      s.n('lang-ru').onclick();
      s.n('lang-kk').onclick();
      const after=s.state().quiz.final;
      assert.equal(after.list[after.index],q.id);
      assert.equal(after.pick,before.pick);
      assert.match(s.page(),/Дұрыс жауап/);
      s.n('lang-en').onclick();
    }
    s.click('#next');
  }
  for(const q of sampled.slice(0,8)){
    s.click('answer-'+q.answer);
    s.click('#next');
  }
  for(const id of s.state().quiz.final.focusList??[]){const q=examQuestions.find(x=>x.id===id);s.click('answer-'+q.answer);s.click('#next');}
  assert.equal(s.state().quiz.final.first,20);
  assert.equal(s.state().finalQuiz,false);
  assert.match(s.page(),/First-pass score is below/);
  assert.match(s.go('#task/'+finalDrills[0].id),/data-assessment-task/);
  assert.doesNotMatch(s.page(),/<summary>Hints/);
  assert.doesNotMatch(s.go('#final'),/Level 0 is complete/);
});

test('all graded drills and theory are required; old final stays archived after opening the current bank',async()=>{
  const id=retiredFinalQuestions[1].id;
  const base={...readyTrack,lang:'en',contractPassed:completeChecks,projectPassed:true,finalQuiz:true};
  const s=await scene('archive',{...base,quiz:{final:{initial:[id],list:[id],index:1,done:true,first:1,answers:{[id]:true}}}},'#quiz/final');
  assert.equal(s.state().quizArchive.final.initial[0],id);
  assert.ok(validExamSample(s.state().quiz.final.initial,examQuestions));
  assert.doesNotMatch(s.go('#final'),/Level 0 is complete/);
});

test('study tools render on each lesson and extension is not represented as a database level',async()=>{
  const s=await scene('study',{lang:'en'},'#lesson/start/1');
  assert.match(s.page(),/data-study-tools/);
  assert.match(s.page(),/<table/);
  assert.doesNotMatch(s.page(),/href="https?:\/\//);
  assert.match(s.go('#syllabus'),/href="#extension"/);
  assert.match(s.go('#extension'),/href="#extension\/dispatch"/);
  assert.match(s.go('#extension/dispatch'),/data-extension-lesson="dispatch"/);
});
test('exactly 21 initial answers plus correct retries and all three drills earn final completion',async()=>{
 const passId=finalDrills[2].id;
 const seed={...readyTrack,lang:'en',contractPassed:completeChecks,projectPassed:true,examTasks:{
   [finalDrills[0].id]:true,[finalDrills[1].id]:true
 }};
 const s=await scene('pass',seed,'#quiz/final');
 const sampled=s.state().quiz.final.initial.map(id=>examQuestions.find(q=>q.id===id));
 for(const [i,q] of sampled.entries()){
  s.click('answer-'+(i%4===0?(q.answer+1)%q.options.length:q.answer));
  s.click('#next');
 }
 for(const q of sampled.filter((q,i)=>i%4===0)){s.click('answer-'+q.answer);s.click('#next');}
 assert.equal(s.state().quiz.final.first,21);
 assert.equal(s.state().finalQuizRevision,FINAL_REVISION);
 assert.doesNotMatch(s.go('#final'),/Level 0 is complete/);
 const beforeFetch=globalThis.fetch;
 try {
   s.go('#task/'+passId);
   globalThis.fetch=async(url,opts)=>{
     assert.equal(url,'/api/check');
     assert.equal(JSON.parse(opts.body).task,passId);
     return {json:async()=>({status:'passed',count:3})};
   };
   await s.click('#check');
   assert.equal(s.state().examTasks[passId],true);
 }finally{globalThis.fetch=beforeFetch;}
 assert.match(s.go('#final'),/Level 0 is complete/);
});
test('independent workspace is blank and leaves an assisted draft untouched',async()=>{
 const id='graded-start-preview';
 const s=await scene('separate-drafts',{...readyTrack,lang:'en',contractPassed:completeChecks,drafts:{[id]:{code:'// assisted private draft',input:''}}},'#independent/'+id);
 assert.match(s.page(),/data-independent-task/);
 assert.doesNotMatch(s.page(),/assisted private draft|<summary>Hints/);
 s.n('#code').value='// independent draft';
 s.n('#code').events.input();
 assert.equal(s.state().drafts[id].code,'// assisted private draft');
 assert.equal(s.state().drafts['independent-'+id].code,'// independent draft');
 assert.match(s.go('#task/'+id),/assisted private draft/);
});
test('scheduled review is visible and uses its own quiz route',async()=>{
 const id=modules[0].questions[0].id;
 const s=await scene('scheduled',{lang:'en',review:{[id]:{step:0,dueAt:1,topicId:'start'}}},'#repeat');
 assert.match(s.page(),/id="start-scheduled"/);
 s.click('#start-scheduled');
 assert.match(s.go('#quiz/scheduled'),/Scheduled review/);
 assert.deepEqual(s.state().quiz.scheduled.initial,[id]);
 assert.doesNotMatch(s.go('#repeat'),/Operators/);
});
test('a stale server cannot award exam transfer credit for output alone',async()=>{
 const task=finalDrills.find(t=>t.id==='graded-exam-credit'), beforeFetch=globalThis.fetch;
 const s=await scene('old-server',{...readyTrack,lang:'en',contractPassed:completeChecks},'#task/'+task.id);
 try{
   globalThis.fetch=async()=>({json:async()=>({status:'passed',count:5})});
   await s.click('#check');
   assert.notEqual(s.state().examTasks[task.id],true);
   assert.equal(s.state().output[task.id].status,'outdated_runner');
   globalThis.fetch=async()=>({json:async()=>({status:'passed',count:7,contractRevision:2})});
   await s.click('#check');
   assert.equal(s.state().examTasks[task.id],true);
 }finally{globalThis.fetch=beforeFetch;}
});
