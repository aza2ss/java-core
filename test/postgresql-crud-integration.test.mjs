import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {sqlCatalogue} from '../content/level-1/catalogue.mjs';
import {postgresqlCrud as course} from '../content/level-1/crud.mjs';
import {createCourseRouter} from '../src/app/router.mjs';
import {newLearnerState} from '../src/app/state.mjs';
import {escapeHtml as esc} from '../src/components/html.mjs';
import {makeDatabaseCourse} from '../src/components/database-course.mjs';
import {checkContentRegistry} from '../src/content/registry.mjs';
import {createSqlRequest} from '../server/sql/api.mjs';

const root='sql/crud',marker='pg-crud-v1';

test('16 preview: stable Level 1 routes and already registered M15 handoff',()=>{
 const entry=sqlCatalogue.find(e=>e.module===course);
 assert.ok(entry);
 assert.deepEqual([entry.root,entry.order,entry.marker],[root,16,marker]);
 assert.equal(sqlCatalogue[sqlCatalogue.indexOf(entry)-1].root,'sql/design');
 assert.deepEqual(checkContentRegistry(),[]);
 const router=createCourseRouter({modules:[],curriculum:[]});
 assert.equal(router.resolve('#sql/design/practice/transition').sql?.moduleId,'postgresql-design');
 assert.equal(router.resolve('#'+root).sql.moduleId,course.id);
 const id=course.tasks[0].id;
 assert.deepEqual(router.resolve('#'+root+'/task/'+id+'/transition').sql,{view:'task',moduleId:course.id,viaTransition:true,id});
 assert.equal(router.resolve('#sql/transactions').sql?.moduleId,'postgresql-transactions');
});

test('16 preview: explicit statics only, no CRUD task reaches the server SQL runner',async()=>{
 const source=readFileSync(new URL('../server.mjs',import.meta.url),'utf8');
 for(const suffix of ['','-data','-lessons','-tasks','-checkpoint','-model','-simulator'])
  assert.ok(source.includes("'content/level-1/crud"+suffix+".mjs'"));
 for(const filename of ['crud-practice','sql-simulation-view'])assert.ok(source.includes("'src/components/"+filename+".mjs'"));
 assert.doesNotMatch(source,/['"]server\/sql\/crud-|server\/sql\/transactions|booking-capstone/);
 let called=0;
 const request=createSqlRequest(async()=>{called++;return {status:'unavailable'};});
 for(const t of course.tasks)for(const mode of ['check','run'])
  assert.deepEqual(await request({task:t.id,mode,query:'SELECT id FROM clients'}),{status:'invalid'});
 assert.equal(called,0);
});

test('16 preview: three locales, withheld worked example, and isolated plan/prediction form',()=>{
 for(const [i,lang] of ['ru','kk','en'].entries()){
  const state=newLearnerState(),txt=v=>esc(v[lang]),ui=(...values)=>values[i];
  const attrs={},handlers={},reply={innerHTML:''},reveal={
   addEventListener:(event,fn)=>{handlers[event]=fn;},getAttribute:k=>attrs[k],setAttribute:(k,v)=>{attrs[k]=v;}
  };
  const main={innerHTML:'',querySelector:s=>s==='[data-crud-lesson-reveal]'?reveal:s==='#crud-lesson-reply'?reply:null,
   querySelectorAll:()=>[]
  };
  let saved=0;
  const view=makeDatabaseCourse({module:course,root,order:16,marker,document:{querySelector:()=>null},main,
   location:{hash:'#'+root},getState:()=>state,persist:()=>{saved++;},render:()=>{},refreshRail:()=>{},ui,txt,inline:txt,
   pageIntro:(...values)=>values.join(' '),goLink:(url,label)=>'<a href="#'+url+'">'+label+'</a>'
  });
  const open=(section,id)=>{view.open({path:[root,section,id].filter(Boolean).join('/'),sql:{view:section,id}});return main.innerHTML;};
  const practice=open('practice');
  for(const task of course.tasks)assert.ok(practice.includes('href="#'+root+'/task/'+task.id+'"'));
  const capstone=open('task',course.tasks.at(-1).id);
  assert.match(capstone,/data-crud-form[\s\S]*data-crud-prediction disabled/);
  assert.doesNotMatch(capstone,/<textarea|data-schema-form|id="sql-(run|check)"|<details/);
  const lesson=course.lessons[1];
  const html=open('lesson',lesson.id);
  assert.match(html,/data-crud-lesson-reveal/);
  assert.ok(html.includes(txt(lesson.example.description)));
  assert.ok(!html.includes(esc(lesson.example.code)));
  assert.doesNotMatch(html,/<table/);
  const snapshot=structuredClone(state),count=saved;
  handlers.click();
  assert.ok(reply.innerHTML.includes(esc(lesson.example.code)));
  assert.match(reply.innerHTML,/<table/);
  assert.equal(attrs['aria-expanded'],'true');
  assert.deepEqual(state,snapshot);
  assert.equal(saved,count);
  assert.equal(view.done(),false);
  for(const [id,inputs] of [
   ['registration',['13','Dana','Aktau','client_id','name','city']],
   ['defaults',['505','11','506','12','state','balance']],
   ['removal',['11','month','pinned']],
   ['conflict',['11','12','week','Weekly']],
   ['upsert',['11','week','Weekly','title']],
  ]){
   const item=course.lessons.find(l=>l.id==='m16-lesson-'+id);
   for(const value of inputs)assert.ok(item.example.description[lang].includes(value),lang+' '+id+' missing '+value);
  }
  attrs['aria-expanded']='false';
  reply.innerHTML='';
  const profile=open('lesson','m16-lesson-profile');
  assert.doesNotMatch(profile,/UPDATE 0/);
  const beforeComparison=structuredClone(state),beforeSaves=saved;
  handlers.click();
  assert.match(reply.innerHTML,/UPDATE 0/);
  assert.match(reply.innerHTML,/RETURNING/);
  assert.deepEqual(state,beforeComparison);
  assert.equal(saved,beforeSaves);
 }
});
