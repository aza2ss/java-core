import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {sqlCatalogue} from '../content/level-1/catalogue.mjs';
import {postgresqlDdl as course} from '../content/level-1/ddl.mjs';
import {checkContentRegistry} from '../src/content/registry.mjs';
import {createCourseRouter} from '../src/app/router.mjs';
import {newLearnerState} from '../src/app/state.mjs';
import {escapeHtml} from '../src/components/html.mjs';
import {makeDatabaseCourse} from '../src/components/database-course.mjs';
import {createSqlRequest} from '../server/sql/api.mjs';

const root='sql/ddl',entry=()=>sqlCatalogue.find(x=>x.root===root);

test('13 preview: published identifiers are stable in the candidate without changing Module 12',()=>{
 assert.ok(entry());
 assert.equal(entry().module,course);
 assert.deepEqual([entry().order,entry().marker],[13,'pg-ddl-v1']);
 assert.equal(sqlCatalogue[11].module.id,'postgresql-subqueries');
 assert.deepEqual(checkContentRegistry(),[]);
 const r=createCourseRouter({modules:[],curriculum:[]});
 assert.equal(r.resolve('#sql/subqueries/practice/transition').sql.moduleId,'postgresql-subqueries');
 assert.equal(r.resolve('#'+root).sql.moduleId,course.id);
 assert.equal(r.resolve('#'+root+'/lesson/'+course.lessons[0].id).view,'reading');
 assert.deepEqual(r.resolve('#'+root+'/task/'+course.tasks.at(-1).id+'/transition').sql,{
  view:'task',moduleId:course.id,viaTransition:true,id:course.tasks.at(-1).id
 });
});

test('13 preview: authored examples are visible as content only, with no editor or server registration',async()=>{
 const source=readFileSync(new URL('../server.mjs',import.meta.url),'utf8');
 for(const suffix of ['','-data','-lessons','-checkpoint','-tasks'])
  assert.ok(source.includes("'content/level-1/ddl"+suffix+".mjs'"));
 assert.doesNotMatch(source,/['"]server\/sql\/ddl-/);
 const request=createSqlRequest(async()=>assert.fail('A schema-choice task must not reach PostgreSQL'));
 for(const task of course.tasks)for(const mode of ['run','check'])
  assert.deepEqual(await request({task:task.id,mode,query:'SELECT id FROM demo13_scratch'}),{status:'invalid'});
});

test('13 preview: local practice is separate from the seven tasks, quiz, and persistent credit',()=>{
 assert.equal(course.workshop,undefined);
 assert.equal(course.tasks.length,7);
 assert.equal(course.checkpoint.length,10);
 const p=course.localPractice;
 assert.ok(p);
 assert.equal(p.graded,false);
 assert.deepEqual(p.rows,[[1,null],[2,'new']]);
 assert.match(p.code,/^BEGIN;\nCREATE TEMP TABLE .*ALTER TABLE .*SET DEFAULT 'new';.*ROLLBACK;$/s);
 assert.doesNotMatch(p.code,/\b(?:DROP|TRUNCATE|GRANT|DELETE|CREATE DATABASE)\b/i);
 for(const [i,lang] of ['ru','kk','en'].entries()){
  const main={querySelector:()=>null,querySelectorAll:()=>[],innerHTML:''};
  const state=newLearnerState(),txt=v=>escapeHtml(v[lang]),ui=(...labels)=>labels[i];
  const view=makeDatabaseCourse({module:course,root,order:13,marker:'pg-ddl-v1',main,document:main,location:{hash:'#'+root},
   getState:()=>state,persist:()=>{},render:()=>{},refreshRail:()=>{},ui,txt,inline:txt,
   pageIntro:(...values)=>values.join(' '),goLink:(url,label)=>'<a href="#'+url+'">'+label+'</a>'
  });
  view.open({path:root+'/practice',sql:{view:'practice'}});
  assert.match(main.innerHTML,/data-sql-ddl-local/);
  assert.doesNotMatch(main.innerHTML,/<textarea|id="sql-(run|check|code)"|data-sql-workshop/);
  assert.ok(main.innerHTML.includes(txt(p.instructions))&&main.innerHTML.includes('class="sql-null"'));
  for(const task of course.tasks)assert.ok(main.innerHTML.includes('href="#'+root+'/task/'+task.id+'"'));
  assert.equal(view.done(),false);
  assert.deepEqual(state.progress,{});
 }
});
