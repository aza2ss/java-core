
import assert from 'node:assert/strict';
import test from 'node:test';
import {createCourseRouter} from '../src/app/router.mjs';
import {curriculum} from '../content/level-0/curriculum.mjs';
import {modules} from '../course-runtime.mjs';
import {workbook} from '../workbook.mjs';
import {newLearnerState} from '../src/app/state.mjs';
import {databaseIntro} from '../content/level-1/database-intro.mjs';
import {portfolioBackupText,parsePortfolioBackup} from '../src/progress/backup.mjs';

const router=createCourseRouter({curriculum,modules,workbook,transitionTasks:()=>[]});
test('Module 02 owns its route family without redirecting any Module 01 URL',()=>{
 assert.deepEqual(router.resolve('#sql').sql,{view:'module'});
 assert.deepEqual(router.resolve('#sql/lesson/first-select').sql,{view:'lesson',id:'first-select'});
 assert.deepEqual(router.resolve('#sql/task/db-list-clients').sql,{view:'task',id:'db-list-clients'});
 for(const page of ['', '/practice','/sources','/checkpoint']){
  const route=router.resolve('#sql/postgresql'+page);
  assert.equal(route.kind,'sql');
  assert.equal(route.sql.moduleId,'postgresql-intro');
  assert.equal(route.sql.view,page.slice(1)||'module');
 }
 assert.deepEqual(router.resolve('#sql/postgresql/lesson/connect-local').sql,{view:'lesson',id:'connect-local',moduleId:'postgresql-intro'});
 assert.equal(router.resolve('#sql/postgresql/task/db-list-clients').kind,'unknown');
 assert.equal(router.resolve('#sql/module-03').kind,'unknown');
});

const nodes=new Map(),onWindow={};
const node=key=>nodes.get(key)??nodes.set(key,{
 innerHTML:'',textContent:'',value:'',checked:false,dataset:{},events:{},classList:{toggle(){},add(){}},
 setAttribute(){},focus(){},remove(){},querySelector(){return null;},
 querySelectorAll(selector){
  return selector==='[data-sql-answer]'?[...this.innerHTML.matchAll(/data-sql-answer="(\d+)"/g)].map(([,index])=>{
   const button=node('quiz-'+index);button.dataset.sqlAnswer=index;return button;
  }):[];
 },
 addEventListener(event,handler){this.events[event]=handler;}
}).get(key);
const {lang,theme,sidebarCollapsed,...space}=newLearnerState();
const oldQuizIds=databaseIntro.checkpoint.map(q=>q.id);
const savedAttempt={initial:oldQuizIds,list:oldQuizIds,index:1,pick:null,answers:{[oldQuizIds[0]]:true},stage:0,done:false,revision:'db-intro-v1'};
const oldState={version:2,activeLevelId:'level-1',preferences:{lang,theme,sidebarCollapsed},levels:{
 'level-0':space,
 'level-1':{...space,quiz:{'database-intro':savedAttempt},progress:{'database-intro':{read:[1,2,3,4,5,6],passedTasks:['db-list-clients','db-find-aida'],quizPassed:true}},drafts:{'db-list-clients':{code:'SELECT id,name FROM clients;',input:''}}},
}};
const records={'java-core-v2':JSON.stringify(oldState)};
globalThis.document={documentElement:node('html'),body:node('body'),querySelector:node};
globalThis.window={addEventListener:(event,handler)=>{onWindow[event]=handler;},scrollTo(){}};
globalThis.localStorage={getItem:k=>records[k]??null,setItem:(k,v)=>{records[k]=v;}};
globalThis.location={hash:'#sql/practice'};
const html=()=>node('#main').innerHTML;
const go=hash=>{location.hash=hash;onWindow.hashchange();return html();};
const sql=()=>JSON.parse(records['java-core-v2']).levels['level-1'];

test('remaining Module 01 requirements and open Module 02 are both visible with no fake pass',async()=>{
 await import('../app.mjs?postgres-module2');
 assert.match(html(),/data-sql-next[^>]*href="#sql\/practice\/transition"/);
 assert.match(html(),/Уроки: осталось 1/);
 assert.match(html(),/href="#sql\/task\/db-missing-city"/);
 assert.equal(sql().progress['database-intro'].read.length,6);
 assert.equal(sql().progress['postgresql-intro'],undefined);
 assert.match(go('#sql/postgresql'),/data-sql-module="postgresql-intro"/);
 assert.match(node('#sidebar').innerHTML,/href="#sql\/postgresql\/lesson\/connect-local"/);
 assert.match(go('#sql/postgresql/practice'),/id="sql-workshop-notes"/);
 assert.match(html(),/Установка и выполнение не нужны для зачёта/);
 assert.match(html(),/CREATE DATABASE banking_db/);
 assert.doesNotMatch(html(),/id="sql-run"|id="sql-check"/);
 node('#sql-workshop-notes').value='-- a local practice note';
 node('#sql-workshop-notes').events.input();
 assert.match(go('#sql/task/db-list-clients'),/SELECT id,name FROM clients/);
 assert.equal(sql().drafts['postgresql-intro-workshop'].code,'-- a local practice note');
 assert.deepEqual(sql().progress['database-intro'],{...oldState.levels['level-1'].progress['database-intro'],readLessonIds:["why-databases","memory-files-database","postgres-and-sql","tables-and-schema","keys-and-uniqueness","java-to-banking-table"]});
});

test('Module 02 checkpoint keeps attempts independent and retries mistakes before award',async()=>{
 const {postgresqlIntro}=await import('../content/level-1/postgresql-intro.mjs');
 assert.match(go('#sql/postgresql/checkpoint'),/data-sql-checkpoint/);
 const [first,...rest]=postgresqlIntro.checkpoint;
 node('quiz-'+((first.answer+1)%4)).events.click();
 assert.match(html(),/Правильный ответ/);
 node('#sql-next-answer').events.click();
 for(const q of rest){node('quiz-'+q.answer).events.click();node('#sql-next-answer').events.click();}
 assert.match(html(),/Повтор ошибок/);
 assert.notEqual(sql().progress['postgresql-intro']?.quizPassed,true);
 node('quiz-'+first.answer).events.click();
 node('#sql-next-answer').events.click();
 const snapshot=JSON.parse(records['java-core-v2']);
 const roundTrip=parsePortfolioBackup(portfolioBackupText(snapshot));
 const p=roundTrip.levels['level-1'];
 assert.equal(p.progress['postgresql-intro'].quizPassed,true);
 assert.deepEqual(p.quiz['database-intro'],savedAttempt);
 assert.equal(p.drafts['postgresql-intro-workshop'].code,'-- a local practice note');
 assert.deepEqual(p.progress['database-intro'],{...oldState.levels['level-1'].progress['database-intro'],readLessonIds:["why-databases","memory-files-database","postgres-and-sql","tables-and-schema","keys-and-uniqueness","java-to-banking-table"]});
 assert.equal(roundTrip.levels['level-0'].progress['postgresql-intro'],undefined);
});

test('after verified Module 01 credit the same next-module entry switches to the passed message',async()=>{
 go('#sql/lesson/first-select');node('#sql-mark-read').events.click();
 go('#sql/task/db-missing-city');node('#sql-code').value='SELECT id, city FROM clients WHERE city IS NULL;';
 const original=globalThis.fetch;
 globalThis.fetch=async(path,request)=>{
  assert.equal(path,'/api/sql/check');
  assert.equal(JSON.parse(request.body).task,'db-missing-city');
  return {json:async()=>({status:'passed',count:2})};
 };
 try{await node('#sql-check').events.click();}finally{globalThis.fetch=original;}
 assert.match(go('#sql/practice'),/Текущий модуль зачтён/);
 assert.match(html(),/data-sql-next[^>]*href="#sql\/practice\/transition"/);
 assert.doesNotMatch(html(),/Практика: осталось/);
 assert.equal(sql().progress['postgresql-intro']?.manual,undefined);
});
