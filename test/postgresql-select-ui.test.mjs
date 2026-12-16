
import assert from 'node:assert/strict';
import test from 'node:test';
import {createCourseRouter} from '../src/app/router.mjs';
import {curriculum} from '../content/level-0/curriculum.mjs';
import {modules} from '../course-runtime.mjs';
import {workbook} from '../workbook.mjs';
import {newLearnerState} from '../src/app/state.mjs';
import {portfolioBackupText,parsePortfolioBackup} from '../src/progress/backup.mjs';

const router=createCourseRouter({curriculum,modules,workbook,transitionTasks:()=>[]});
test('Module04 retains its SQL lesson and task routes without accepting unrelated aliases',()=>{
 assert.equal(router.resolve('#sql/select').sql.moduleId,'postgresql-select');
 assert.deepEqual(router.resolve('#sql/select/lesson/distinct-tuples').sql,{view:'lesson',id:'distinct-tuples',moduleId:'postgresql-select'});
 assert.deepEqual(router.resolve('#sql/select/task/pg-select-aliases').sql,{view:'task',id:'pg-select-aliases',moduleId:'postgresql-select'});
 assert.equal(router.resolve('#sql/select/sources').sql.view,'sources');
 assert.equal(router.resolve('#sql/sort').kind,'unknown');
 assert.equal(router.resolve('#sql/types/task/pg-select-aliases').kind,'unknown');
 assert.equal(router.resolve('#sql/task/db-list-clients').sql.view,'task');
});

const nodes=new Map(),events={};
const node=key=>nodes.get(key)??nodes.set(key,{
 innerHTML:'',textContent:'',value:'',checked:false,dataset:{},events:{},classList:{toggle(){},add(){}},setAttribute(){},focus(){},remove(){},querySelector(){return null;},
 querySelectorAll(selector){return selector==='[data-sql-answer]'?[...this.innerHTML.matchAll(/data-sql-answer="(\d+)"/g)].map(([,id])=>{const b=node('answer-'+id);b.dataset.sqlAnswer=id;return b;}):[];},
 addEventListener(k,f){this.events[k]=f;}
}).get(key);
const {lang,theme,sidebarCollapsed,...space}=newLearnerState();
const records={'java-core-v2':JSON.stringify({version:2,activeLevelId:'level-1',preferences:{lang,theme,sidebarCollapsed},levels:{
 'level-0':space,'level-1':{...space,resume:'sql/types',progress:{'postgresql-types':{read:[1,2,3,4,5,6,7],quizPassed:true}},
  drafts:{'db-list-clients':{code:'SELECT id, name FROM clients;',input:''}}}
}})};
globalThis.document={documentElement:node('html'),body:node('body'),querySelector:node};
globalThis.location={hash:'#sql/types'};
globalThis.window={addEventListener:(k,f)=>{events[k]=f;},scrollTo(){}};
globalThis.localStorage={getItem:k=>records[k]??null,setItem:(k,v)=>{records[k]=v;}};
const page=()=>node('#main').innerHTML;
const go=hash=>{location.hash=hash;events.hashchange();return page();};
const snapshot=()=>JSON.parse(records['java-core-v2']);

test('03 goes to Module04, assisted work uses the same API and independent work starts with a blank editor',async()=>{
 await import('../app.mjs?postgresql-select-work');
 assert.match(page(),/Текущий модуль зачтён/);
 assert.match(page(),/href="#sql\/select"/);
 assert.match(go('#sql/select'),/href="#sql\/types"[^>]*>← К модулю 03/);
 assert.match(go('#sql/select/task/pg-select-client-names'),/Подсказка 1/);
 const query='SELECT name FROM clients;';
 node('#sql-code').value=query;
 const original=globalThis.fetch;
 globalThis.fetch=async(path,request)=>{
  assert.equal(path,'/api/sql/check');
  assert.deepEqual(JSON.parse(request.body),{query,task:'pg-select-client-names'});
  return {json:async()=>({status:'passed',count:2})};
 };
 try{await node('#sql-check').events.click();}finally{globalThis.fetch=original;}
 assert.match(node('#sql-result').innerHTML,/href="#sql\/select\/task\//);
 assert.match(go('#sql/select/task/pg-select-distinct-pairs'),/id="sql-code"[^>]*><\/textarea>/);
 assert.doesNotMatch(page(),/Подсказка/);
 let sql=snapshot().levels['level-1'];
 assert.deepEqual(sql.progress['postgresql-select'].passedTasks,['pg-select-client-names']);
 assert.equal(sql.drafts['db-list-clients'].code,'SELECT id, name FROM clients;');
 assert.equal(sql.progress['postgresql-types'].quizPassed,true);
 go('#route/sql');
 assert.match(page(),/data-passed-code="1"/);
});

test('Module04 checkpoint treats explanation and retry independently of live practice and earlier modules',async()=>{
 const {postgresqlSelect}=await import('../content/level-1/select.mjs');
 const [first,...others]=postgresqlSelect.checkpoint;
 assert.match(go('#sql/select/checkpoint'),/data-sql-checkpoint/);
 const choose=i=>node('answer-'+i).events.click(),next=()=>node('#sql-next-answer').events.click();
 choose((first.answer+1)%4);assert.match(page(),/Правильный ответ/);next();
 for(const q of others){choose(q.answer);next();}
 assert.match(page(),/Повтор ошибок/);
 choose(first.answer);next();
 const sql=parsePortfolioBackup(portfolioBackupText(snapshot())).levels['level-1'];
 assert.equal(sql.quiz['postgresql-select'].first,others.length);
 assert.equal(sql.quiz['postgresql-types'],undefined);
 assert.deepEqual(sql.progress['postgresql-select'].passedTasks,['pg-select-client-names']);
 assert.equal(sql.progress['postgresql-select'].quizPassed,true);
 assert.equal(sql.drafts['db-list-clients'].code,'SELECT id, name FROM clients;');
});
