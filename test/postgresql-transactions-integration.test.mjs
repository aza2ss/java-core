import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {sqlCatalogue} from '../content/level-1/catalogue.mjs';
import {postgresqlTransactions as course} from '../content/level-1/transactions.mjs';
import {createCourseRouter} from '../src/app/router.mjs';
import {newLearnerState} from '../src/app/state.mjs';
import {escapeHtml as esc} from '../src/components/html.mjs';
import {makeDatabaseCourse} from '../src/components/database-course.mjs';
import {checkContentRegistry} from '../src/content/registry.mjs';
import {createSqlRequest} from '../server/sql/api.mjs';

const root='sql/transactions',marker='pg-transactions-v1';
test('17 preview: registered after CRUD with schema routes; no new SQL runner tasks',async()=>{
 const entry=sqlCatalogue.find(e=>e.module===course);
 assert.ok(entry);
 assert.deepEqual([entry.root,entry.order,entry.marker],[root,17,marker]);
 assert.equal(sqlCatalogue[sqlCatalogue.indexOf(entry)-1].root,'sql/crud');
 assert.deepEqual(checkContentRegistry(),[]);
 const router=createCourseRouter({modules:[],curriculum:[]});
 assert.equal(router.resolve('#sql/crud/practice/transition').sql?.moduleId,'postgresql-crud');
 assert.equal(router.resolve('#'+root).sql.moduleId,course.id);
 const id=course.tasks.at(-1).id;
 assert.deepEqual(router.resolve('#'+root+'/task/'+id+'/transition').sql,{view:'task',moduleId:course.id,viaTransition:true,id});
 const src=readFileSync(new URL('../server.mjs',import.meta.url),'utf8');
 for(const suffix of ['','-data','-lessons','-tasks','-checkpoint','-model'])
  assert.ok(src.includes("'content/level-1/transactions"+suffix+".mjs'"));
 assert.ok(src.includes("'src/components/transaction-examples.mjs'"));
 assert.doesNotMatch(src,/['"]server\/sql\/transactions|booking-capstone/);
 let called=0;
 const request=createSqlRequest(async()=>{called++;return {status:'unavailable'};});
 for(const task of course.tasks)for(const mode of ['run','check'])
  assert.deepEqual(await request({task:task.id,mode,query:'SELECT id FROM clients'}),{status:'invalid'});
 assert.equal(called,0);
});

test('17 preview: optional comparison after grading only; retained credit survives edits',()=>{
 const task=course.tasks.find(task=>task.id==='pg-tx-zero-credit'),good=task.solutions[0];
 const node=()=>({events:{},innerHTML:'',hidden:true,addEventListener(event,cb){this.events[event]=cb;}});
 for(const [i,lang] of ['ru','kk','en'].entries()){
  const state=newLearnerState(),txt=v=>esc(v[lang]),ui=(...v)=>v[i];
  state.progress['postgresql-crud']={passedTasks:['m16-city'],quizPassed:true};
  const past=structuredClone(state.progress['postgresql-crud']);
  const fields=task.fields.map(f=>({...node(),dataset:{schemaField:f.id},value:''}));
  const form=node(),result=node(),extras=node(),caseBody=node(),caseRow=node();
  form.querySelectorAll=()=>fields;
  extras.querySelector=()=>caseBody;
  caseBody.querySelector=()=>caseRow;
  const main={
   innerHTML:'',querySelector:s=>({
    '[data-schema-form]':form,'[data-schema-result]':result,'[data-schema-comparison]':extras
   })[s]??null,querySelectorAll:()=>[]
  };
  const view=makeDatabaseCourse({module:course,root,order:17,marker,document:{querySelector:()=>null},main,
   location:{hash:'#'+root},getState:()=>state,persist:()=>{},render:()=>{},refreshRail:()=>{},ui,txt,inline:txt,
   pageIntro:(...values)=>values.join(' '),goLink:(url,label)=>'<a href="#'+url+'">'+label+'</a>'
  });
  const open=(section,id)=>{view.open({path:[root,section,id].filter(Boolean).join('/'),sql:{view:section,id}});
   return main.innerHTML;};
  const practice=open('practice');
  assert.ok(course.tasks.every(t=>practice.includes('href="#'+root+'/task/'+t.id+'"')));
  const html=open('task',task.id);
  assert.match(html,/data-schema-result aria-live="polite"><\/div><section[^>]*data-schema-comparison hidden/);
  assert.doesNotMatch(html,/data-transaction-case|<textarea|id="sql-(run|check)"/);
  const submit=()=>form.events.submit({preventDefault(){}});
  submit();
  assert.equal(extras.hidden,true);
  assert.equal(state.progress[course.id],undefined);
  for(const f of fields)f.value=good[f.dataset.schemaField];
  const status=fields.find(f=>f.dataset.schemaField==='status');
  status.value='failed';
  submit();
  assert.equal(extras.hidden,false);
  assert.match(caseRow.innerHTML,new RegExp(ui('Блок открыт','Блок ашық','The block is open')));
  assert.equal(state.progress[course.id],undefined);
  status.value='open';
  submit();
  assert.deepEqual(state.progress[course.id].passedTasks,[task.id]);
  assert.equal(view.done(),false);
  status.value='failed';form.events.change();
  assert.equal(extras.hidden,true);
  assert.equal(extras.innerHTML,'');
  assert.ok(result.innerHTML.includes(ui('Предыдущий зачёт сохранён','Алдыңғы нәтиже сақталды','Previous credit is saved')));
  assert.deepEqual(state.progress[course.id].passedTasks,[task.id]);
  assert.deepEqual(state.progress['postgresql-crud'],past);
 }
});
