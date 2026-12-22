
import assert from 'node:assert/strict';
import test from 'node:test';
import {createCourseRouter} from '../src/app/router.mjs';
import {curriculum} from '../content/level-0/curriculum.mjs';
import {modules} from '../course-runtime.mjs';
import {workbook} from '../workbook.mjs';
import {newLearnerState} from '../src/app/state.mjs';
import {portfolioBackupText,parsePortfolioBackup} from '../src/progress/backup.mjs';

const router=createCourseRouter({curriculum,modules,workbook,transitionTasks:()=>[]});
test('filter retains its routes without accepting unrelated SQL paths',()=>{
 assert.equal(router.resolve('#sql/filter').sql?.moduleId,'postgresql-filter');
 assert.deepEqual(router.resolve('#sql/filter/lesson/unknown-in-where').sql,{view:'lesson',id:'unknown-in-where',moduleId:'postgresql-filter'});
 assert.deepEqual(router.resolve('#sql/filter/task/pg-filter-independent').sql,{view:'task',id:'pg-filter-independent',moduleId:'postgresql-filter'});
 assert.deepEqual(router.resolve('#sql/select/task/pg-select-aliases').sql,{view:'task',id:'pg-select-aliases',moduleId:'postgresql-select'});
 assert.equal(router.resolve('#sql/types/task/pg-filter-independent').kind,'unknown');
 for(const path of ['#sql/sort','#sql/order','#sql/join'])assert.equal(router.resolve(path).kind,'unknown');
});

const nodes=new Map(),events={};
const node=key=>nodes.get(key)??nodes.set(key,{
 innerHTML:'',textContent:'',value:'',checked:false,dataset:{},events:{},classList:{toggle(){},add(){}},setAttribute(){},focus(){},remove(){},querySelector(){return null;},
 querySelectorAll(selector){return selector==='[data-sql-answer]'?[...this.innerHTML.matchAll(/data-sql-answer="(\d+)"/g)].map(([,id])=>{const b=node('answer-'+id);b.dataset.sqlAnswer=id;return b;}):[];},
 addEventListener(k,f){this.events[k]=f;}
}).get(key);
const {lang,theme,sidebarCollapsed,...space}=newLearnerState();
const prevProgress={read:[1,2,3,4,5,6,7],quizPassed:true,passedTasks:['pg-select-client-names']};
const records={'java-core-v2':JSON.stringify({version:2,activeLevelId:'level-1',preferences:{lang,theme,sidebarCollapsed},levels:{
 'level-0':space,'level-1':{...space,resume:'sql/select',progress:{'postgresql-select':prevProgress},drafts:{'pg-select-client-names':{code:'SELECT name FROM clients;',input:''}}}
}})};
globalThis.document={documentElement:node('html'),body:node('body'),querySelector:node};
globalThis.location={hash:'#sql/select/practice'};
globalThis.window={addEventListener:(k,f)=>{events[k]=f;},scrollTo(){}};
globalThis.localStorage={getItem:k=>records[k]??null,setItem:(k,v)=>{records[k]=v;}};
const page=()=>node('#main').innerHTML;
const go=hash=>{location.hash=hash;events.hashchange();return page();};
const snapshot=()=>JSON.parse(records['java-core-v2']);

test('04→05 preserves previous active learning, and new filter practice only starts from its own tasks',async()=>{
 await import('../app.mjs?postgresql-filter-work');
 assert.match(page(),/Практика: осталось 5/);
 assert.match(page(),/data-sql-next[^>]*href="#sql\/select\/practice\/transition"/);
 assert.match(go('#sql/filter'),/href="#sql\/select"[^>]*>← К модулю 04/);
 assert.match(go('#sql/filter/task/pg-filter-after-id'),/Подсказка 1/);
 const query='SELECT id, name FROM clients WHERE id > 102;';
 node('#sql-code').value=query;
 const original=globalThis.fetch;
 globalThis.fetch=async(path,request)=>{
  assert.equal(path,'/api/sql/check');
  assert.deepEqual(JSON.parse(request.body),{query,task:'pg-filter-after-id'});
  return {json:async()=>({status:'passed',count:2})};
 };
 try{await node('#sql-check').events.click();}finally{globalThis.fetch=original;}
 assert.match(node('#sql-result').innerHTML,/href="#sql\/filter\/task\//);
 assert.match(go('#sql/filter/task/pg-filter-independent'),/id="sql-code"[^>]*><\/textarea>/);
 assert.doesNotMatch(page(),/Подсказка/);
 const sql=snapshot().levels['level-1'];
 assert.deepEqual(sql.progress['postgresql-filter'].passedTasks,['pg-filter-after-id']);
 assert.equal(sql.drafts['pg-select-client-names'].code,'SELECT name FROM clients;');
 assert.deepEqual(sql.progress['postgresql-select'],{...prevProgress,readLessonIds:["select-and-from","pick-columns","select-star","column-aliases","distinct-tuples","calculated-columns","sql-comments"]});
 assert.match(go('#route/sql'),/data-total-modules="18"/);
 assert.match(page(),/data-total-code-tasks="67"/);
 assert.match(page(),/data-passed-code="2"/);
});

test('Module05 explains and repeats a missed checkpoint item, without touching previous SQL credits or drafts',async()=>{
 const {postgresqlFilter}=await import('../content/level-1/filter.mjs');
 const [first,...others]=postgresqlFilter.checkpoint;
 assert.match(go('#sql/filter/checkpoint'),/data-sql-checkpoint/);
 const choose=i=>node('answer-'+i).events.click(),next=()=>node('#sql-next-answer').events.click();
 choose((first.answer+1)%4);assert.match(page(),/Правильный ответ/);next();
 for(const q of others){choose(q.answer);next();}
 assert.match(page(),/Повтор ошибок/);
 choose(first.answer);next();
 const sql=parsePortfolioBackup(portfolioBackupText(snapshot())).levels['level-1'];
 assert.equal(sql.quiz['postgresql-filter'].first,others.length);
 assert.equal(sql.quiz['postgresql-select'],undefined);
 assert.deepEqual(sql.progress['postgresql-filter'].passedTasks,['pg-filter-after-id']);
 assert.equal(sql.progress['postgresql-filter'].quizPassed,true);
 assert.deepEqual(sql.progress['postgresql-select'],{...prevProgress,readLessonIds:["select-and-from","pick-columns","select-star","column-aliases","distinct-tuples","calculated-columns","sql-comments"]});
 assert.equal(sql.drafts['pg-select-client-names'].code,'SELECT name FROM clients;');
});
