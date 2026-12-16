import assert from 'node:assert/strict';
import test from 'node:test';
import {modules, questionBank, finalQuestions, finalDrills} from '../course-runtime.mjs';
import {retiredFinalQuestions} from '../assessments-upgrade.mjs';
import {FINAL_REVISION} from '../mastery.mjs';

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
const completeChecks = {'methods-a':true,'oop-a':true};
async function scene(id,seed,route){
  let save=JSON.stringify(seed); const nodes=new Map(), n=k=>stub(k,nodes), events={};
  globalThis.document={documentElement:n('html'),body:n('body'),querySelector:n};
  globalThis.localStorage={getItem:()=>save,setItem:(_,v)=>{save=v;}};
  globalThis.location={hash:route};globalThis.window={addEventListener:(k,f)=>events[k]=f,scrollTo(){}};
  await import('../app.mjs?mastery='+id);
  return {n,state:()=>JSON.parse(save),click:key=>n(key).events.click(),page:()=>n('#main').innerHTML,go:path=>{location.hash=path; events.hashchange(); return n('#main').innerHTML;}};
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
  const s=await scene('threshold',{lang:'en',progress:completeModules,contractPassed:completeChecks},'#quiz/final');
  assert.equal(s.state().quiz.final.revision,FINAL_REVISION);
  for(const [i,q] of finalQuestions.entries()){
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
  for(const q of finalQuestions.slice(0,8)){
    s.click('answer-'+q.answer);
    s.click('#next');
  }
  assert.equal(s.state().quiz.final.first,20);
  assert.equal(s.state().finalQuiz,false);
  assert.match(s.page(),/First-pass score is below/);
  assert.match(s.go('#task/'+finalDrills[0].id),/data-assessment-task/);
  assert.doesNotMatch(s.page(),/<summary>Hints/);
  assert.doesNotMatch(s.go('#final'),/Level 0 is complete/);
});

test('all graded drills and theory are required; old final stays archived after opening the current bank',async()=>{
  const id=retiredFinalQuestions[1].id;
  const base={lang:'en',progress:completeModules,contractPassed:completeChecks,projectPassed:true,finalQuiz:true};
  const s=await scene('archive',{...base,quiz:{final:{initial:[id],list:[id],index:1,done:true,first:1,answers:{[id]:true}}}},'#quiz/final');
  assert.equal(s.state().quizArchive.final.initial[0],id);
  assert.deepEqual(s.state().quiz.final.initial,finalQuestions.map(q=>q.id));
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
 const seed={lang:'en',progress:completeModules,contractPassed:completeChecks,projectPassed:true,examTasks:{
   [finalDrills[0].id]:true,[finalDrills[1].id]:true
 }};
 const s=await scene('pass',seed,'#quiz/final');
 for(const [i,q] of finalQuestions.entries()){
  s.click('answer-'+(i<7?(q.answer+1)%q.options.length:q.answer));
  s.click('#next');
 }
 for(const q of finalQuestions.slice(0,7)){s.click('answer-'+q.answer);s.click('#next');}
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
