import assert from 'node:assert/strict';
import test from 'node:test';
import {createLearnerStore,newLearnerState} from '../src/app/state.mjs';
import {createCourseRouter} from '../src/app/router.mjs';
import {curriculum} from '../content/level-0/curriculum.mjs';
import {modules} from '../course-runtime.mjs';
import {workbook} from '../workbook.mjs';
import {databaseIntro} from '../content/level-1/database-intro.mjs';
import {sqlCatalogue} from '../content/level-1/catalogue.mjs';
import {parsePortfolioBackup,portfolioBackupText} from '../src/progress/backup.mjs';

test('a background Java completion cannot write into SQL after changing the active level',()=>{
 const records={};
 const store=createLearnerStore(()=>({getItem:k=>records[k],setItem:(k,v)=>{records[k]=v;}}),
  {registry:[{id:'level-0',status:'available'},{id:'level-1',status:'available'}]});
 assert.equal(typeof store.forLevel,'function');
 assert.equal(store.forLevel('level-1',{create:false}),null);
 assert.deepEqual(Object.keys(store.snapshot().levels),['level-0']);
 const java=store.forLevel('level-0'),sql=store.forLevel('level-1');
 java.drafts.shared={code:'Java',input:''};
 assert.equal(store.selectLevel('level-1'),true);
 sql.drafts.shared={code:'SQL',input:''};
 java.examTasks.shared=true;
 assert.equal(store.save(),true);
 const copy=JSON.parse(records['java-core-v2']);
 assert.equal(copy.levels['level-0'].drafts.shared.code,'Java');
 assert.equal(copy.levels['level-1'].drafts.shared.code,'SQL');
 assert.equal(copy.levels['level-0'].examTasks.shared,true);
 assert.equal(copy.levels['level-1'].examTasks.shared,undefined);
 assert.equal(store.activeLevelId,'level-1');
 assert.equal(store.forLevel('level-2'),null);
});

test('only the SQL pilot has SQL routes and Java links retain their original routes',()=>{
 const router=createCourseRouter({curriculum,modules,workbook,transitionTasks:()=>[]});
 assert.equal(router.resolve('#sql').kind,'sql');
 assert.deepEqual(router.resolve('#sql/lesson/first-select').sql,{view:'lesson',id:'first-select'});
 assert.deepEqual(router.resolve('#sql/task/db-list-clients').sql,{view:'task',id:'db-list-clients'});
 assert.equal(router.resolve('#sql/module/next').kind,'unknown');
 assert.equal(router.resolve('#lesson/start/2').kind,'legacy-lesson');
 assert.equal(router.resolve('#task/start-b').kind,'exercise');
});

const nodes=new Map(),handlers={};
const stub=key=>nodes.get(key)??nodes.set(key,{
 innerHTML:'',textContent:'',value:'',checked:false,dataset:{},events:{},classList:{toggle(){},add(){}},
 setAttribute(){},focus(){},remove(){},querySelector(){return null;},
 querySelectorAll(selector){
  return selector==='[data-sql-answer]'?[...this.innerHTML.matchAll(/data-sql-answer="(\d+)"/g)].map(([,index])=>{
   const button=stub('sql-choice-'+index);button.dataset.sqlAnswer=index;return button;
  }):[];
 },
 addEventListener(name,fn){this.events[name]=fn;}
}).get(key);
let saved={'java-core-v1':JSON.stringify({...newLearnerState(),drafts:{'start-b':{code:'// original Java',input:'Ada'}},resume:'lesson/start/2'})};
const legacy=saved['java-core-v1'];
globalThis.document={documentElement:stub('html'),body:stub('body'),querySelector:stub};
globalThis.localStorage={getItem:k=>saved[k]??null,setItem:(k,v)=>{saved[k]=v;}};
globalThis.location={hash:'#lesson/start/2'};
globalThis.window={addEventListener:(k,f)=>{handlers[k]=f;},scrollTo(){}};
const page=()=>stub('#main').innerHTML;
const go=hash=>{location.hash=hash;handlers.hashchange();return page();};

test('app sidebar opens SQL alongside Java and prior Java and SQL drafts are isolated',async()=>{
 await import('../app.mjs?sql-pilot');
 assert.match(stub('#sidebar').innerHTML,/<details[^>]+data-rail-level="level-0"/);
 assert.match(stub('#sidebar').innerHTML,/<details[^>]+data-rail-level="level-1"/);
 assert.equal(JSON.parse(saved['java-core-v2']).levels['level-1'],undefined);
 assert.match(go('#sql'),/data-sql-module/);
 assert.match(stub('#sidebar').innerHTML,/href="#sql\/lesson\//);
 assert.match(go('#sql\/task\/db-list-clients'),/id="sql-code"/);
 assert.match(stub('#sidebar').innerHTML,/href="#sql\/practice" aria-current="location"/);
 assert.ok(stub('#sidebar').innerHTML.includes('0/'+sqlCatalogue.length+' · SQL'));
 stub('#sql-code').value='SELECT id, name FROM clients;';
 stub('#sql-code').events.input();
 assert.match(go('#task/start-b'),/original Java/);
 const portfolio=JSON.parse(saved['java-core-v2']);
 assert.equal(portfolio.levels['level-0'].drafts['db-list-clients'],undefined);
 assert.equal(portfolio.levels['level-1'].drafts['db-list-clients'].code,'SELECT id, name FROM clients;');
 assert.equal(portfolio.levels['level-1'].drafts['start-b'],undefined);
 assert.equal(saved['java-core-v1'],legacy);
});

test('checkpoint explains a mistake, retries it, and preserves credited SQL data through backup',()=>{
 const list=databaseIntro.checkpoint;
 assert.match(go('#sql/checkpoint'),/data-sql-checkpoint/);
 function answer(q,index=q.answer){
  assert.equal(typeof stub('sql-choice-'+index).events.click,'function');
  stub('sql-choice-'+index).events.click();
 }
 const next=()=>stub('#sql-next-answer').events.click();
 answer(list[0],(list[0].answer+1)%4);
 assert.match(page(),/Правильный ответ/);
 next();
 for(const q of list.slice(1)){answer(q);next();}
 assert.match(page(),/Повтор ошибок/);
 answer(list[0]);next();
 assert.match(page(),/Зачтено/);
 assert.match(page(),/7 \/ 8/);
 go('#lesson/start/2');
 const snapshot=JSON.parse(saved['java-core-v2']);
 const restored=parsePortfolioBackup(portfolioBackupText(snapshot));
 assert.equal(restored.levels['level-0'].quiz['database-intro'],undefined);
 assert.equal(restored.levels['level-1'].progress['database-intro'].quizPassed,true);
 assert.equal(restored.levels['level-1'].progress['database-intro'].checkpointPercent,88);
 assert.equal(restored.levels['level-1'].quiz['database-intro'].answers[list[0].id],true);
 assert.equal(restored.levels['level-1'].drafts['db-list-clients'].code,'SELECT id, name FROM clients;');
 assert.equal(restored.levels['level-0'].drafts['start-b'].code,'// original Java');
});
