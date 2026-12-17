import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {sqlCatalogue} from '../content/level-1/catalogue.mjs';
import {postgresqlNormalization as course} from '../content/level-1/normalization.mjs';
import {createCourseRouter} from '../src/app/router.mjs';
import {newLearnerState} from '../src/app/state.mjs';
import {escapeHtml} from '../src/components/html.mjs';
import {makeDatabaseCourse} from '../src/components/database-course.mjs';
import {checkContentRegistry} from '../src/content/registry.mjs';
import {createSqlRequest} from '../server/sql/api.mjs';

const root='sql/normalization',marker='pg-normalization-v1';
const entry=()=>sqlCatalogue.find(e=>e.module===course);

test('14 preview: linked immediately after Module 13, with exact schema exercise routes',()=>{
 const m=entry();
 assert.ok(m);
 assert.deepEqual([m.root,m.order,m.marker],[root,14,marker]);
 const previous=sqlCatalogue[sqlCatalogue.indexOf(m)-1];
 assert.equal(previous?.root,'sql/ddl');
 assert.deepEqual(checkContentRegistry(),[]);
 const router=createCourseRouter({modules:[],curriculum:[]});
 assert.equal(router.resolve('#sql/ddl/practice/transition').sql?.moduleId,'postgresql-ddl');
 assert.equal(router.resolve('#'+root).sql.moduleId,course.id);
 const route=router.resolve('#'+root+'/lesson/'+course.lessons[0].id);
 assert.equal(route.view,'reading');
 assert.equal(route.sql.id,course.lessons[0].id);
 const id=course.tasks.at(-1).id;
 assert.deepEqual(router.resolve('#'+root+'/task/'+id+'/transition').sql,{
  view:'task',id,moduleId:course.id,viaTransition:true
 });
});

test('14 preview: deliver only browser content; neither Run nor Check accepts schema controls as SQL task IDs',async()=>{
 const staticFiles=readFileSync(new URL('../server.mjs',import.meta.url),'utf8');
 for(const suffix of ['','-data','-lessons','-tasks','-checkpoint'])
  assert.ok(staticFiles.includes("'content/level-1/normalization"+suffix+".mjs'"));
 assert.doesNotMatch(staticFiles,/['"]server\/sql\/normalization|PRIVATE-HANDOFF/);
 let postgresCalls=0;
 const request=createSqlRequest(async()=>{postgresCalls++;return {status:'unavailable'};});
 for(const task of course.tasks)for(const mode of ['run','check'])
  assert.deepEqual(await request({task:task.id,mode,query:'SELECT id FROM clients'}),{status:'invalid'});
 assert.equal(postgresCalls,0);
});

test('14 preview: each locale has the readings, worked decompositions, and finite choices with no editor',()=>{
 for(const [i,lang] of ['ru','kk','en'].entries()){
  const main={innerHTML:'',querySelector:()=>null,querySelectorAll:()=>[]};
  const state=newLearnerState(),txt=o=>escapeHtml(o[lang]),ui=(...values)=>values[i];
  const view=makeDatabaseCourse({module:course,root,order:14,marker,document:main,main,
   location:{hash:'#'+root},getState:()=>state,persist:()=>{},render:()=>{},refreshRail:()=>{},
   ui,txt,inline:txt,pageIntro:(...values)=>values.join(' '),goLink:(url,label)=>'<a href="#'+url+'">'+label+'</a>'
  });
  function open(section,id){
   const path=[root,section,id].filter(Boolean).join('/');
   view.open({path,sql:{view:section,id}});
   assert.equal(state.resume,path);
   assert.doesNotMatch(main.innerHTML,/undefined|<textarea|data-sql-workshop|id="sql-(code|run|check)"/);
   return main.innerHTML;
  }
  assert.match(open(),/data-sql-module="postgresql-normalization"/);
  const practice=open('practice');
  assert.match(practice,/data-sql-practice-stage="capstone"/);
  for(const lesson of course.lessons){
   const html=open('lesson',lesson.id);
   assert.ok(html.includes(txt(lesson.title))&&html.includes(txt(lesson.example.description)));
   assert.match(html,/<details class="plain-explanation">[\s\S]*data-sql-schema-diagram/);
  }
  for(const task of course.tasks){
   assert.ok(practice.includes('href="#'+root+'/task/'+task.id+'"'));
   const html=open('task',task.id);
   assert.equal((html.match(/data-schema-field=/g)??[]).length,task.fields.length);
   for(const field of task.fields)assert.ok(!html.includes(txt(field.explain)));
  }
  assert.match(open('checkpoint'),/data-sql-checkpoint/);
  assert.ok(course.sources.every(s=>open('sources').includes(s.url)));
  assert.equal(view.done(),false);
  assert.deepEqual(state.progress,{});
 }
});
