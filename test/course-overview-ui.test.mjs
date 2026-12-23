
import assert from 'node:assert/strict';
import test from 'node:test';
import {newLearnerState} from '../src/app/state.mjs';

const nodes=new Map(),handlers={};
const node=name=>nodes.get(name)??nodes.set(name,{
 innerHTML:'',textContent:'',value:'',checked:false,dataset:{},events:{},classList:{toggle(){},add(){}},setAttribute(){},focus(){},remove(){},querySelector(){return null;},querySelectorAll(){return [];},
 addEventListener(k,fn){this.events[k]=fn;}
}).get(name);
const {lang,theme,sidebarCollapsed,...space}=newLearnerState();
const start={version:2,activeLevelId:'level-0',preferences:{lang,theme,sidebarCollapsed},levels:{
 'level-0':{...space,resume:'lesson/start/2'},
 'level-1':{...space,resume:'sql/lesson/first-select',progress:{'database-intro':{read:[1,2],passedTasks:['db-list-clients'],quizPassed:false}}}
}};
const records={'java-core-v2':JSON.stringify(start)};
globalThis.document={documentElement:node('html'),body:node('body'),querySelector:node};
globalThis.location={hash:'#route'};
const history={state:null,replaceState(next){this.state=next;}};
globalThis.window={history,addEventListener:(type,f)=>{handlers[type]=f;},scrollTo(){}};
globalThis.localStorage={getItem:k=>records[k]??null,setItem:(k,v)=>{records[k]=v;}};
const main=()=>node('#main').innerHTML;
const go=(path,entry=null)=>{location.hash=path;history.state=entry;handlers.hashchange();return main();};
const state=()=>JSON.parse(records['java-core-v2']);

test('one Java Overview keeps the saved lesson and adds a direct SQL text link without a course chooser',async()=>{
 await import('../app.mjs?course-overview');
 assert.match(main(),/data-course-level="level-0"/);
 assert.equal((main().match(/class="course-hero"/g)??[]).length,1);
 assert.doesNotMatch(main(),/overview-courses|href="#route\/(java|sql)"/);
 assert.match(main(),/<h1>Основы Java<\/h1>/);
 assert.match(main(),/href="#lesson\/start\/2"/);
 assert.match(main(),/href="#setup"/);
 assert.match(main(),/Main\.java/);
 assert.match(main(),/data-total-lessons="86"/);
 assert.match(main(),/data-total-modules="14"/);
 assert.match(main(),/data-total-code-tasks="25"/);
 assert.match(main(),/data-sql-overview-next/);
 assert.match(main(),/href="#sql\/lesson\/first-select"/);
 assert.doesNotMatch(main(),/data-sql-overview-progress/);
 assert.match(main(),/PostgreSQL \+ Git · Level 1/);
 assert.equal(history.state.overviewLevel,'level-0');
});

test('active SQL is not reset on Overview: one main Java panel and a compact real SQL progress line',()=>{
 const view=go('#route/sql');
 assert.match(view,/data-course-level="level-1"/);
 assert.equal((view.match(/class="course-hero"/g)??[]).length,1);
 assert.match(view,/<h1>Основы Java<\/h1>/);
 assert.doesNotMatch(view,/overview-courses|clients\.sql/);
 assert.match(view,/href="#setup"/);
 assert.match(view,/href="#sql\/lesson\/first-select"/);
 assert.match(view,/data-sql-overview-progress[^>]*data-total-modules="20"[^>]*data-total-lessons="161"[^>]*data-total-code-tasks="67"/);
 assert.match(view,/data-sql-overview-progress[^>]*data-read-count="2"[^>]*data-passed-code="1"/);
 assert.equal(document.title,'Java Core · SQL / PostgreSQL');
 assert.equal(state().activeLevelId,'level-1');
 assert.match(go('#route'),/data-course-level="level-1"/);
 assert.equal(history.state.overviewLevel,'level-1');
 assert.match(go('#route',{overviewLevel:'level-0'}),/data-course-level="level-0"/);
 assert.match(go('#route/java'),/data-course-level="level-0"/);
 assert.equal(state().activeLevelId,'level-0');
 assert.equal(document.title,'Java Core · Level 0');
 assert.equal(state().levels['level-0'].resume,'lesson/start/2');
 assert.equal(state().levels['level-1'].resume,'sql/lesson/first-select');
});

test('overview statistics ignore planned modules, optional labs and manual work in the same catalogue',async()=>{
 const {overviewTotals}=await import('../src/components/course-overview.mjs');
 const totals=overviewTotals([
  {status:'available',complete:false,lessons:[{read:true},{read:false}],tasks:[{kind:'sql',done:true},{kind:'sql',optional:true,done:true},{kind:'manual',done:true}]},
  {status:'available',complete:true,lessons:[{read:true}],tasks:[{kind:'java',done:false}]},
  {status:'planned',complete:true,lessons:[{read:true}],tasks:[{kind:'sql',done:true}]},
 ]);
 assert.deepEqual(totals,{modules:2,complete:1,lessons:3,read:2,code:2,passed:1});
});

test('Level 1 practice identifies the graded CRUD plan and prediction before listing modules',()=>{
 const intro=go('#sql/course/practice').split('data-sql-credit-guide')[0];
 assert.match(intro,/CRUD[^<]*план[^<]*прогноз/);
});
