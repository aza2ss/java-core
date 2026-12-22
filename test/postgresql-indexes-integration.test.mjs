import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {sqlCatalogue} from '../content/level-1/catalogue.mjs';
import {createCourseRouter} from '../src/app/router.mjs';
import {newLearnerState} from '../src/app/state.mjs';
import {escapeHtml as esc} from '../src/components/html.mjs';
import {makeDatabaseCourse} from '../src/components/database-course.mjs';
import {checkContentRegistry} from '../src/content/registry.mjs';
import {createSqlRequest} from '../server/sql/api.mjs';

const root='sql/indexes',moduleId='postgresql-indexes',marker='pg-indexes-v1';
const registry=()=>{const entry=sqlCatalogue.find(e=>e.module.id===moduleId);assert.ok(entry,'M18 must exist in the catalogue');return entry;};
const router=createCourseRouter({modules:[],curriculum:[]});
const node=()=>({events:{},innerHTML:'',addEventListener(event,callback){this.events[event]=callback;}});
function harness(entry,language=2,{next,previous,nodes={}}={}){
 const state=newLearnerState(),main={innerHTML:'',querySelector:s=>nodes[s]??null,querySelectorAll:()=>[]};
 const ui=(...v)=>v[language],txt=v=>esc(v[['ru','kk','en'][language]]);
 const api=makeDatabaseCourse({...entry,next,previous,document:{querySelector:()=>null},main,
  location:{hash:'#'+entry.root},getState:()=>state,persist:()=>{},render:()=>{},refreshRail:()=>{},ui,txt,inline:txt,
  pageIntro:(...v)=>v.join(' '),goLink:(path,label)=>'<a href="#'+path+'">'+label+'</a>'});
 const open=(suffix='')=>{api.open(router.resolve('#'+entry.root+suffix));return main.innerHTML;};
 return {api,open,state,txt,ui};
}

test('18 preview: stable route and credit with previous-module practice handoff',()=>{
 const entry=registry(),prev=sqlCatalogue[sqlCatalogue.indexOf(entry)-1];
 assert.deepEqual([entry.root,entry.order,entry.marker],[root,18,marker]);
 assert.equal(prev.root,'sql/transactions');
 assert.deepEqual(checkContentRegistry(),[]);
 const id=entry.module.tasks.at(-1).id;
 assert.deepEqual(router.resolve('#'+root+'/task/'+id+'/transition').sql,{view:'task',moduleId,viaTransition:true,id});
 assert.equal(router.resolve('#'+root+'/checkpoint').sql.view,'checkpoint');
 const m17=harness(prev,2,{next:entry}), m18=harness(entry,2,{previous:prev});
 assert.match(m17.open(),/data-sql-next[^>]*href="#sql\/transactions\/practice\/transition"/);
 m17.state.progress[prev.module.id]={passedTasks:prev.module.tasks.map(t=>t.id),quizPassed:false};
 assert.match(m17.open(),/data-sql-skip[^>]*href="#sql\/indexes"/);
 assert.match(m17.open('/practice/transition'),/data-sql-transition-practice[\s\S]*href="#sql\/indexes"/);
 assert.match(m18.open(),/href="#sql\/transactions"/);
 assert.equal(router.resolve('#sql/advanced-git').sql.moduleId,'advanced-git');
});

test('18 preview: eight local structured tasks never enter an API execution callback',async()=>{
 const {module}=registry();
 assert.equal(module.workshop,undefined);
 assert.equal(module.tasks.length,8);
 const src=readFileSync(new URL('../server.mjs',import.meta.url),'utf8');
 for(const suffix of ['','-data','-lessons','-tasks','-checkpoint'])
  assert.ok(src.includes("'content/level-1/indexes"+suffix+".mjs'"));
 assert.doesNotMatch(src,/['"]server\/sql\/indexes|PRIVATE-HANDOFF/);
 let called=0;
 const request=createSqlRequest(async()=>{called++;return {status:'unavailable'};});
 for(const task of module.tasks)for(const mode of ['run','check'])
  assert.deepEqual(await request({task:task.id,mode,query:'SELECT id FROM clients'}),{status:'invalid'});
 assert.equal(called,0);
});

test('18 preview: illustrative plans and optional isolated native instructions are distinct, not graded',()=>{
 const entry=registry();
 const lab=entry.module.lessons.find(l=>l.example.engine==='native');
 for(let i=0;i<3;i++){
  const h=harness(entry,i),practice=h.open('/practice');
  assert.ok(practice.includes(h.ui('Индексы и планы запросов','Индекстер мен сұрау жоспарлары','Indexes and query plans')));
  assert.ok(practice.includes(h.ui('Сайт не запускает SQL','Сайт SQL орындамайды','The site does not run SQL')));
  assert.ok(practice.includes('href="#'+root+'/lesson/'+lab.id+'"'));
  assert.doesNotMatch(practice,/<textarea|data-sql-workshop|id="sql-(run|check|code)"/);
  const lookup=h.open('/lesson/idx-lookup');
  const table=lookup.match(/<table class="sql-table">[\s\S]*?<\/table>/)?.[0];
  assert.ok(table);
  assert.deepEqual([...table.matchAll(/<th[^>]*>([^<]+)<\/th>/g)].map(x=>x[1]),['payment_id','amount_kzt']);
  assert.equal((table.match(/<td>/g)??[]).length,20);
  const explain=h.open('/lesson/idx-explain');
  assert.match(explain,/data-sql-schema-diagram/);
  assert.doesNotMatch(explain,/data-sql-native-example/);
  assert.ok(explain.includes(h.ui('не реальные замеры','нақты өлшем емес','not measured output')));
  const html=h.open('/lesson/'+lab.id);
  assert.match(html,/data-sql-native-example/);
  assert.match(html,/BEGIN;[\s\S]*CREATE TEMP TABLE payments_lab[\s\S]*INSERT INTO pg_temp\.payments_lab[\s\S]*EXPLAIN \(ANALYZE\)[\s\S]*CREATE INDEX payments_account_idx ON pg_temp\.payments_lab[\s\S]*EXPLAIN \(ANALYZE\)[\s\S]*ROLLBACK;/);
  assert.doesNotMatch(html,/<textarea|data-sql-workshop|id="sql-(run|check|code)"/);
  assert.equal(h.state.progress[moduleId],undefined);
  assert.equal(h.api.done(),false);
 }
});

test('18 preview: incomplete and wrong choices do not award credit, two valid order directions do',()=>{
 const entry=registry(),task=entry.module.tasks.at(-1);
 for(let i=0;i<3;i++){
  const fields=task.fields.map(f=>({dataset:{schemaField:f.id},value:''}));
  const form=node(),result=node();
  form.querySelectorAll=()=>fields;
  const h=harness(entry,i,{nodes:{'[data-schema-form]':form,'[data-schema-result]':result}});
  const html=h.open('/task/'+task.id);
  assert.ok(html.includes(h.ui('Проверить решение','Шешімді тексеру','Check reasoning')));
  assert.doesNotMatch(html,/<textarea|data-schema-comparison|id="sql-(run|check|code)"/);
  const submit=()=>form.events.submit({preventDefault(){}});
  const choose=values=>{for(const f of fields)f.value=values[f.dataset.schemaField]??'';};
  submit();
  assert.match(result.innerHTML,/<h3>/);
  assert.equal(h.state.output[task.id].status,'incomplete');
  assert.equal(h.state.progress[moduleId],undefined);
  choose({...task.solutions[0],direction:'mixed'});
  submit();
  assert.equal(h.state.output[task.id].status,'incorrect');
  assert.equal(h.state.progress[moduleId],undefined);
  for(const direction of ['asc','desc']){
   choose({...task.solutions[0],direction});
   submit();
   assert.equal(h.state.output[task.id].status,'passed');
   assert.deepEqual(h.state.progress[moduleId].passedTasks,[task.id]);
  }
  choose({...task.solutions[0],direction:'mixed'});
  form.events.change();
  assert.ok(result.innerHTML.includes(h.ui('Предыдущий зачёт сохранён','Алдыңғы нәтиже сақталды','Previous credit is saved')));
  assert.deepEqual(h.state.progress[moduleId].passedTasks,[task.id]);
  assert.equal(h.api.done(),false);
 }
});

test('18 B3 explains the account-first search requirement and why date-first can still sort',()=>{
 const entry=registry(),task=entry.module.tasks.find(t=>t.id==='pg-index-latest');
 for(let i=0;i<3;i++){
  const fields=task.fields.map(f=>({dataset:{schemaField:f.id},value:''}));
  const form=node(),result=node();
  form.querySelectorAll=()=>fields;
  const h=harness(entry,i,{nodes:{'[data-schema-form]':form,'[data-schema-result]':result}});
  const html=h.open('/task/'+task.id);
  assert.ok(html.includes(h.ui('сначала ограничь сканирование одним счётом','алдымен іздеуді бір шотпен','the scan is limited to one account first')));
  const option=(field,value)=>{fields.find(f=>f.dataset.schemaField===field).value=value;};
  const solve=solution=>{for(const f of fields)option(f.dataset.schemaField,solution[f.dataset.schemaField]);};
  const submit=()=>form.events.submit({preventDefault(){}});
  solve(task.solutions[0]);option('key','date-account');submit();
  assert.equal(h.state.output[task.id].status,'incorrect');
  assert.equal(h.state.progress[moduleId],undefined);
  assert.ok(result.innerHTML.includes(h.ui('может дать тот же порядок','сол ретті бере алады','can still produce the same order')));
  for(const answer of task.solutions){solve(answer);submit();assert.equal(h.state.output[task.id].status,'passed');}
  assert.deepEqual(h.state.progress[moduleId].passedTasks,[task.id]);
  assert.doesNotMatch(h.open('/lesson/idx-explain'),/\[P\]\[X\]/);
 }
});

test('18 direct route specifies DATE and labels every targeted actual-time fragment as illustrative',()=>{
 const entry=registry(),byId=id=>entry.module.tasks.find(task=>task.id===id);
 const q=entry.module.checkpoint.find(question=>question.id==='pg-index-exam-loops');
 for(const [i,lang] of ['ru','kk','en'].entries()){
  const h=harness(entry,i);
  const types=[['pg-index-latest','paid_on'],['pg-index-airport','depart_on']];
  for(const [id,field] of types){
   const declared=h.ui(field+' имеет тип DATE',field+' түрі — DATE',field+' column has type DATE');
   assert.ok(byId(id).prompt[lang].includes(declared));
   assert.ok(h.open('/task/'+byId(id).id).includes(declared));
  }
  const note=h.ui('не результат замера','нақты өлшем нәтижесі емес','not measured output');
  const questionCode=h.open('/task/'+entry.module.tasks[4].id);
  assert.ok(questionCode.indexOf(note)>=0&&questionCode.indexOf(note)<questionCode.indexOf('actual time'));
  assert.ok(q.prompt[lang].includes(note));
  assert.match(q.code,/actual time/);
 }
});
