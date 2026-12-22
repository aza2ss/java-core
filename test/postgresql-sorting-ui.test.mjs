
import assert from 'node:assert/strict';
import test from 'node:test';
import {createCourseRouter} from '../src/app/router.mjs';
import {curriculum} from '../content/level-0/curriculum.mjs';
import {modules} from '../course-runtime.mjs';
import {workbook} from '../workbook.mjs';
import {newLearnerState} from '../src/app/state.mjs';
import {portfolioBackupText,parsePortfolioBackup} from '../src/progress/backup.mjs';

const router=createCourseRouter({curriculum,modules,workbook,transitionTasks:()=>[]});
test('sorting retains its routes alongside later published modules',()=>{
 assert.equal(router.resolve('#sql/sorting').sql?.moduleId,'postgresql-sorting');
 assert.deepEqual(router.resolve('#sql/sorting/lesson/stable-pages').sql,
  {view:'lesson',id:'stable-pages',moduleId:'postgresql-sorting'});
 assert.deepEqual(router.resolve('#sql/sorting/task/pg-sort-second-page').sql,
  {view:'task',id:'pg-sort-second-page',moduleId:'postgresql-sorting'});
 assert.deepEqual(router.resolve('#sql/lesson/first-select').sql,{view:'lesson',id:'first-select'});
 assert.equal(router.resolve('#sql/filter/task/pg-filter-independent').sql?.moduleId,'postgresql-filter');
 assert.equal(router.resolve('#sql/grouping').sql?.moduleId,'postgresql-grouping');
 assert.equal(router.resolve('#sql/subqueries').sql?.moduleId,'postgresql-subqueries');
 assert.equal(router.resolve('#sql/normalization').sql?.moduleId,'postgresql-normalization');
 assert.equal(router.resolve('#sql/design').sql?.moduleId,'postgresql-design');
 for(const path of ['#sql/join','#sql/aggregation','#sql/dml'])assert.equal(router.resolve(path).kind,'unknown');
});

const nodes=new Map(),events={};
const node=key=>nodes.get(key)??nodes.set(key,{
 innerHTML:'',textContent:'',value:'',checked:false,dataset:{},events:{},classList:{toggle(){},add(){}},setAttribute(){},focus(){},remove(){},querySelector(){return null;},
 querySelectorAll(selector){return selector==='[data-sql-answer]'?[...this.innerHTML.matchAll(/data-sql-answer="(\d+)"/g)].map(([,id])=>{const b=node('answer-'+id);b.dataset.sqlAnswer=id;return b;}):[];},
 addEventListener(k,f){this.events[k]=f;}
}).get(key);
const {lang,theme,sidebarCollapsed,...space}=newLearnerState();
const filterState={read:[1,2,3,4,5,6,7],quizPassed:true,passedTasks:['pg-filter-after-id']};
const filterDraft={code:'SELECT id,name FROM clients WHERE id > 102;',input:''};
const javaDraft={code:'// My existing Java draft',input:''};
const records={'java-core-v2':JSON.stringify({version:2,activeLevelId:'level-1',preferences:{lang,theme,sidebarCollapsed},levels:{
 'level-0':{...space,resume:'lesson/start/2',drafts:{'start-a':javaDraft}},
 'level-1':{...space,resume:'sql/filter',progress:{'postgresql-filter':filterState},drafts:{'pg-filter-after-id':filterDraft}}
}})};
globalThis.document={documentElement:node('html'),body:node('body'),querySelector:node};
globalThis.location={hash:'#sql/filter/practice'};
globalThis.window={addEventListener:(k,f)=>{events[k]=f;},scrollTo(){}};
globalThis.localStorage={getItem:k=>records[k]??null,setItem:(k,v)=>{records[k]=v;}};
const page=()=>node('#main').innerHTML;
const go=hash=>{location.hash=hash;events.hashchange();return page();};
const snapshot=()=>JSON.parse(records['java-core-v2']);

test('05→06 offers scoped practice; the grader explains that sequence is part of the result',async()=>{
 await import('../app.mjs?postgresql-sorting-work');
 assert.match(page(),/Практика: осталось 6/);
 assert.match(page(),/data-sql-next[^>]*href="#sql\/filter\/practice\/transition"/);
 assert.match(go('#sql/sorting'),/href="#sql\/filter"[^>]*>← К модулю 05/);
 assert.match(go('#sql/sorting/lesson/stable-pages'),/Простыми словами/);
 assert.match(go('#sql/sorting/task/pg-sort-ids'),/Подсказка 1/);
 assert.match(page(),/Важен порядок строк и столбцов/);
 assert.match(page(),/от 0 до 32/);
 const query='SELECT id, name FROM clients ORDER BY id;';
 node('#sql-code').value=query;
 let reply={status:'incorrect'};
 const original=globalThis.fetch;
 globalThis.fetch=async(path,request)=>{
  assert.equal(path,'/api/sql/check');
  assert.deepEqual(JSON.parse(request.body),{query,task:'pg-sort-ids'});
  return {json:async()=>reply};
 };
 try{
  await node('#sql-check').events.click();
  assert.match(node('#sql-result').innerHTML,/Проверь ORDER BY, порядок строк/);
  reply={status:'passed',count:2};
  await node('#sql-check').events.click();
  assert.match(node('#sql-result').innerHTML,/href="#sql\/sorting\/task\//);
 }finally{globalThis.fetch=original;}
 assert.match(go('#sql/sorting/task/pg-sort-second-page'),/id="sql-code"[^>]*><\/textarea>/);
 assert.doesNotMatch(page(),/Подсказка/);
 assert.match(go('#sql/filter/task/pg-filter-after-id'),/Порядок строк в этих заданиях не важен/);
 assert.match(go('#route/sql'),/data-total-modules="18"/);
 assert.match(page(),/data-total-lessons="141"/);
 assert.match(page(),/data-total-code-tasks="67"/);
 assert.match(page(),/data-passed-code="2"/);
 assert.equal((page().match(/class="course-hero"/g)??[]).length,1);
});

test('Module06 checkpoint repeats only the missed item and round-trips without disturbing prior work',async()=>{
 const {postgresqlSorting}=await import('../content/level-1/sorting.mjs');
 const [first,...others]=postgresqlSorting.checkpoint;
 assert.match(go('#sql/sorting/checkpoint'),/data-sql-checkpoint/);
 const choose=i=>node('answer-'+i).events.click(),next=()=>node('#sql-next-answer').events.click();
 choose((first.answer+1)%4);assert.match(page(),/Правильный ответ/);next();
 for(const q of others){choose(q.answer);next();}
 assert.match(page(),/Повтор ошибок · 1 \/ 1/);
 choose(first.answer);next();
 const levels=parsePortfolioBackup(portfolioBackupText(snapshot())).levels;
 const sql=levels['level-1'];
 assert.equal(sql.quiz['postgresql-sorting'].first,others.length);
 assert.equal(sql.quiz['postgresql-filter'],undefined);
 assert.deepEqual(sql.progress['postgresql-sorting'].passedTasks,['pg-sort-ids']);
 assert.equal(sql.progress['postgresql-sorting'].quizPassed,true);
 assert.deepEqual(sql.progress['postgresql-filter'],{...filterState,readLessonIds:["where-comparisons","and-or-not","in-membership","between-inclusive","like-and-ilike","is-null","unknown-in-where"]});
 assert.deepEqual(sql.drafts['pg-filter-after-id'],filterDraft);
 assert.deepEqual(levels['level-0'].drafts['start-a'],javaDraft);
 assert.equal(levels['level-0'].resume,'lesson/start/2');
});
