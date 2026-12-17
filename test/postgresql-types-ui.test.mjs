
import assert from 'node:assert/strict';
import test from 'node:test';
import {createCourseRouter} from '../src/app/router.mjs';
import {curriculum} from '../content/level-0/curriculum.mjs';
import {modules} from '../course-runtime.mjs';
import {workbook} from '../workbook.mjs';
import {sqlCatalogue} from '../content/level-1/catalogue.mjs';
import {newLearnerState} from '../src/app/state.mjs';
import {portfolioBackupText,parsePortfolioBackup} from '../src/progress/backup.mjs';

const router=createCourseRouter({curriculum,modules,workbook,transitionTasks:()=>[]});
test('types route preserves previous Java and SQL links without opening unpublished routes',()=>{
 assert.equal(router.resolve('#lesson/start/2').kind,'legacy-lesson');
 assert.deepEqual(router.resolve('#sql/task/db-missing-city').sql,{view:'task',id:'db-missing-city'});
 assert.deepEqual(router.resolve('#sql/postgresql/lesson/connect-local').sql,{view:'lesson',id:'connect-local',moduleId:'postgresql-intro'});
 for(const page of ['', '/practice','/sources','/checkpoint']){
  const route=router.resolve('#sql/types'+page);
  assert.equal(route.kind,'sql');assert.equal(route.sql.moduleId,'postgresql-types');
  assert.equal(route.sql.view,page.slice(1)||'module');
 }
 assert.deepEqual(router.resolve('#sql/types/lesson/date-and-time').sql,{view:'lesson',id:'date-and-time',moduleId:'postgresql-types'});
 for(const path of ['#sql/types/task/db-list-clients','#sql/module-04','#sql/sort'])assert.equal(router.resolve(path).kind,'unknown');
});

const nodes=new Map(),handlers={};
const node=key=>nodes.get(key)??nodes.set(key,{
 innerHTML:'',textContent:'',value:'',checked:false,dataset:{},events:{},classList:{toggle(){},add(){}},setAttribute(){},focus(){},remove(){},querySelector(){return null;},
 querySelectorAll(selector){return selector==='[data-sql-answer]'?[...this.innerHTML.matchAll(/data-sql-answer="(\d+)"/g)].map(([,id])=>{const b=node('answer-'+id);b.dataset.sqlAnswer=id;return b;}):[];},
 addEventListener(type,fn){this.events[type]=fn;}
}).get(key);
const {lang,theme,sidebarCollapsed,...space}=newLearnerState();
const oldOne={read:[1,2,3,4,5,6,7],passedTasks:['db-list-clients','db-find-aida','db-missing-city'],quizPassed:true};
const oldTwo={read:[1,2,3,4,5,6],quizPassed:true,passedTasks:[]};
const records={'java-core-v2':JSON.stringify({version:2,activeLevelId:'level-1',preferences:{lang,theme,sidebarCollapsed},levels:{
 'level-0':space,'level-1':{...space,progress:{'database-intro':oldOne,'postgresql-intro':oldTwo},
  drafts:{'db-list-clients':{code:'SELECT id,name FROM clients;',input:''},'postgresql-intro-workshop':{code:'old Postgres notes',input:''}}}
}})};
globalThis.localStorage={getItem:k=>records[k]??null,setItem:(k,v)=>{records[k]=v;}};
globalThis.document={documentElement:node('html'),body:node('body'),querySelector:node};
globalThis.location={hash:'#sql/postgresql/practice'};
globalThis.window={addEventListener:(k,fn)=>{handlers[k]=fn;},scrollTo(){}};
const html=()=>node('#main').innerHTML;
const go=hash=>{location.hash=hash;handlers.hashchange();return html();};
const state=()=>JSON.parse(records['java-core-v2']);

test('02→03 is visibly available without awarding the last missing reading or requiring a local installation',async()=>{
 await import('../app.mjs?postgres-types');
 assert.match(html(),/href="#sql\/types"/);
 assert.match(html(),/Уроки: осталось 1/);
 assert.doesNotMatch(html(),/Практика: осталось|href="#sql\/(?:module-04|select)"/);
 assert.match(go('#sql/types'),/data-sql-module="postgresql-types"/);
 assert.match(html(),/href="#sql\/postgresql"[^>]*>← К модулю 02/);
 assert.match(node('#sidebar').innerHTML,/href="#sql\/types\/lesson\/date-and-time"/);
 assert.ok(node('#sidebar').innerHTML.includes('1/'+sqlCatalogue.length+' · SQL'));
 assert.match(go('#sql/types/lesson/date-and-time'),/href="#sql\/types\/lesson\/boolean-and-null" rel="prev" aria-label="[^"]+"/);
 assert.match(html(),/href="#sql\/types\/lesson\/uuid-identifiers" rel="next" aria-label="[^"]+"/);
 assert.doesNotMatch(html(),/data-sql-lesson="verify-your-database"/);
 assert.deepEqual(state().levels['level-1'].progress['postgresql-intro'],{...oldTwo,readLessonIds:["postgresql-components","install-postgresql-windows","connect-local","choose-a-client","database-and-schema","create-clients-table"]});
 assert.equal(state().levels['level-1'].progress['postgresql-types'],undefined);
});

test('the types workbook keeps the new note and progress independent of both earlier SQL modules',()=>{
 assert.match(go('#sql/types/practice'),/id="sql-workshop-notes"/);
 assert.doesNotMatch(html(),/id="sql-run"|id="sql-check"/);
 assert.match(html(),/Установка и выполнение не нужны для зачёта/);
 node('#sql-workshop-notes').value='types only';node('#sql-workshop-notes').events.input();
 node('#sql-workshop-confirm').checked=true;node('#sql-workshop-confirm').events.change();
 const snapshot=parsePortfolioBackup(portfolioBackupText(state()));
 const p=snapshot.levels['level-1'];
 assert.equal(p.drafts['postgresql-intro-workshop'].code,'old Postgres notes');
 assert.equal(p.drafts['db-list-clients'].code,'SELECT id,name FROM clients;');
 assert.equal(p.drafts['postgresql-types-workshop'].code,'types only');
 assert.equal(p.progress['postgresql-types'].manual,true);
 assert.doesNotMatch(go('#sql/types'),/Модуль зачтён/);
 assert.deepEqual(p.progress['database-intro'],{...oldOne,readLessonIds:["why-databases","memory-files-database","postgres-and-sql","tables-and-schema","keys-and-uniqueness","java-to-banking-table","first-select"]});
 assert.deepEqual(p.progress['postgresql-intro'],{...oldTwo,readLessonIds:["postgresql-components","install-postgresql-windows","connect-local","choose-a-client","database-and-schema","create-clients-table"]});
 assert.equal(snapshot.levels['level-0'].drafts['postgresql-types-workshop'],undefined);
});

test('Module 03 retries a wrong answer, then records an independent first-pass result',async()=>{
 const {postgresqlTypes}=await import('../content/level-1/postgresql-types.mjs');
 const [first,...remaining]=postgresqlTypes.checkpoint;
 assert.match(go('#sql/types/checkpoint'),/data-sql-checkpoint/);
 const next=()=>node('#sql-next-answer').events.click();
 const answer=i=>node('answer-'+i).events.click();
 answer((first.answer+1)%4);assert.match(html(),/Правильный ответ/);next();
 for(const q of remaining){answer(q.answer);next();}
 assert.match(html(),/Повтор ошибок/);
 assert.equal(state().levels['level-1'].progress['postgresql-types'].quizPassed,false);
 answer(first.answer);next();
 const p=state().levels['level-1'];
 assert.equal(p.progress['postgresql-types'].quizPassed,true);
 assert.equal(p.quiz['postgresql-types'].first,remaining.length);
 assert.equal(p.quiz['postgresql-intro'],undefined);
 assert.equal(p.quiz['database-intro'],undefined);
 assert.deepEqual(p.progress['postgresql-intro'],{...oldTwo,readLessonIds:["postgresql-components","install-postgresql-windows","connect-local","choose-a-client","database-and-schema","create-clients-table"]});
});
