import assert from 'node:assert/strict';
import test from 'node:test';
import {spawn} from 'node:child_process';
import {createServer} from 'node:net';
import {createRequire} from 'node:module';
import {sqlCatalogue} from '../content/level-1/catalogue.mjs';
import {newLearnerState} from '../src/app/state.mjs';
import {equalRows} from '../server/sql/api.mjs';
import {parseJoin} from '../server/sql/join-select.mjs';
import {runPostgres} from '../server/sql/runner.mjs';
import {predictOpenAccountPairs} from '../src/components/join-prediction.mjs';

const root='sql/joins', key='java-core-v2';
const module=sqlCatalogue.find(e=>e.root===root).module;
const previous=sqlCatalogue.find(e=>e.root==='sql/relationships').module;
const capstone=module.tasks.find(task=>task.independent);
const capstoneSql="SELECT c.id AS customer_id,a.id AS account_id,o.id AS operation_id FROM customers c LEFT JOIN accounts a ON c.id=a.customer_id LEFT JOIN operations o ON a.id=o.account_id AND o.status='posted' AND o.kind='credit'";

test('JOIN module publishes nine trilingual lessons, examples, ten tasks and ten explained questions',()=>{
 const {lessons,tasks,checkpoint,sources}=module;
 const isLocal=x=>['ru','kk','en'].every(lang=>typeof x?.[lang]==='string'&&x[lang].trim());
 const items=[...lessons,...tasks,...checkpoint,...lessons.flatMap(l=>l.question?[l.question]:[])];
 assert.equal(new Set(items.map(x=>x.id)).size,items.length);
 assert.deepEqual([lessons.length,tasks.length,checkpoint.length],[9,10,10]);
 assert.ok(tasks.filter(t=>t.starter==='').length>=6);
 assert.ok(tasks.find(t=>t.stage==='debug').starter.includes("WHERE a.status = 'open'"));
 assert.equal(capstone.starter,'');assert.deepEqual(capstone.hints,[]);
 assert.ok(tasks.every(t=>t.order==='any'&&t.relations.every(r=>module.joinTables.some(f=>f.name===r))));
 for(const lesson of lessons){
  assert.ok([lesson.title,lesson.goal,lesson.theory,lesson.plain,lesson.mistake,lesson.example.description].every(isLocal),lesson.id);
  assert.ok(lesson.sourceIds.every(id=>sources.some(s=>s.id===id)),lesson.id);
  assert.ok(lesson.taskIds.every(id=>tasks.some(task=>task.id===id)),lesson.id);
 }
 const theory=lessons.map(l=>l.theory.en).join(' ');
 for(const phrase of ['INNER JOIN','LEFT JOIN','RIGHT JOIN','FULL JOIN','CROSS JOIN','no SELF keyword','DISTINCT','UNKNOWN'])
  assert.ok(theory.includes(phrase),phrase);
 assert.doesNotMatch(theory,/\b(?:GROUP BY|SUM|COUNT)\s*\(/);
 assert.deepEqual(predictOpenAccountPairs('on'),[[11,501],[12,null],[13,null]]);
 assert.deepEqual(predictOpenAccountPairs('where'),[[11,501]]);
 assert.ok(checkpoint.every(q=>isLocal(q.prompt)&&isLocal(q.why)&&q.options.length===4&&
  q.options.every(isLocal)&&q.feedback.every(isLocal)&&new Set(q.feedback.map(f=>f.en)).size===4));
 assert.equal(new Set(checkpoint.map(q=>q.answer)).size,4);
});

test('authored Module 09 worked examples match real PostgreSQL 18, including NULL padding and row multiplicity',{
 skip:process.env.CHECK_POSTGRES_SQL!=='1',timeout:65000
},async()=>{
 for(const {id,example} of module.lessons){
  const plan=parseJoin(example.code);
  assert.deepEqual(plan.columns,example.columns,id);
  const output=await runPostgres(plan);
  assert.equal(output.status,'ok',id);
  assert.equal(equalRows(output.sets[0],example.rows),true,id+': '+JSON.stringify(output.sets[0]));
 }
});

test('Edge: 08→09 handoff, read/predict, actual banking JOIN and correction work in all languages',{
 skip:process.env.CHECK_SQL_MOBILE!=='1',timeout:90000
},async t=>{
 const socket=createServer();
 await new Promise((resolve,reject)=>{socket.once('error',reject);socket.listen(0,'127.0.0.1',resolve);});
 const port=String(socket.address().port);
 await new Promise((resolve,reject)=>socket.close(error=>error?reject(error):resolve()));
 const proc=spawn(process.execPath,['server.mjs'],{cwd:new URL('../',import.meta.url),env:{...process.env,PORT:port},stdio:['ignore','pipe','pipe']});
 t.after(()=>proc.kill());
 await new Promise((resolve,reject)=>{
  let seen='';proc.stdout.on('data',chunk=>{seen+=chunk;if(seen.includes('http://127.0.0.1:'+port))resolve();});
  proc.once('error',reject);proc.once('exit',code=>reject(Error('preview exit '+code)));
 });
 const origin='http://localhost:'+port, base=origin+'/#', {chromium}=createRequire(import.meta.url)(process.env.SQL_MOBILE_PLAYWRIGHT||'playwright');
 const browser=await chromium.launch({chromiumSandbox:true,executablePath:process.env.SQL_MOBILE_CHROMIUM||undefined});
 t.after(()=>browser.close());
 const {lang:unused,theme,sidebarCollapsed,...space}=newLearnerState();
 const oldCredit={readLessonIds:previous.lessons.map(l=>l.id),passedTasks:previous.tasks.map(task=>task.id),quizPassed:true,checkpointPercent:90};
 const oldDraft={code:'{"parents":"both","required":"both","identity":"pair","quantity":"line"}',input:''};
 const javaDraft={code:'// unchanged Java draft',input:''};
 for(const [width,lang] of [[320,'ru'],[390,'kk'],[1440,'en']]){
  const context=await browser.newContext({viewport:{width,height:880}});
  const seed={version:2,activeLevelId:'level-1',preferences:{lang,theme,sidebarCollapsed},levels:{
   'level-0':{...structuredClone(space),resume:'lesson/start/2',drafts:{'start-a':javaDraft}},
   'level-1':{...structuredClone(space),resume:'sql/relationships',progress:{[previous.id]:oldCredit},drafts:{'pg-rel-order-design':oldDraft}},
  }};
  await context.addInitScript(([key,seed])=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(seed));},[key,seed]);
  const page=await context.newPage(),go=route=>page.goto(base+route);
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  const snapshot=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const sizeFits=async label=>assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,width+' '+label);
  await go('sql/relationships');
  await page.locator('[data-sql-next-module] [data-sql-next]').click();
  await page.locator('dialog[data-sql-repeat-dialog] [data-sql-skip]').click();
  await page.locator('[data-sql-module="postgresql-joins"]').waitFor();
  assert.equal(await page.locator('.sql-lesson-list a').count(),9);
  for(const lesson of module.lessons){
   await go(root+'/lesson/'+lesson.id);
   await page.locator('[data-sql-lesson="'+lesson.id+'"]').waitFor();
   assert.equal(await page.locator('details.plain-explanation').first().evaluate(x=>x.open),false);
   assert.ok((await page.locator('#main .reading-deep pre').last().innerText()).includes('JOIN'),lesson.id);
   await sizeFits(lesson.id);
  }
  await go(root+'/lesson/join-on-versus-where');
  const predict=page.locator('[data-join-prediction]');
  await predict.locator('[data-join-pick="3"]').click();
  assert.deepEqual(await predict.locator('tbody tr').allInnerTexts(),['11\t501','12\tNULL','13\tNULL']);
  await sizeFits('ON row pairs');
  await predict.locator('[data-join-placement="where"]').click();
  assert.equal(await predict.locator('tbody tr').count(),0);
  await predict.locator('[data-join-pick="1"]').click();
  assert.deepEqual(await predict.locator('tbody tr').allInnerTexts(),['11\t501']);
  assert.equal((await snapshot()).levels['level-1'].progress[module.id],undefined);
  await go(root+'/practice');
  await page.locator('[data-sql-practice-stage="capstone"]').waitFor();
  assert.equal(await page.locator('[data-sql-practice-stage]').count(),10);
  await go(root+'/task/'+capstone.id);
  const code=page.locator('#sql-code');assert.equal(await code.inputValue(),'');
  assert.equal(await page.locator('.sql-workspace #task-hints').count(),0);
  const fixture=page.locator('[data-sql-join-fixtures]');
  assert.equal(await fixture.locator('table').count(),3);
  await fixture.locator('summary').click();await sizeFits('three training tables');
  if(width===390&&process.env.CHECK_POSTGRES_SQL==='1'){
   const check=async query=>{
    await code.fill(query);
    const response=page.waitForResponse(r=>r.url()===origin+'/api/sql/check');
    await page.locator('#sql-check').click();
    return (await response).json();
   };
   assert.deepEqual(await check(capstoneSql.replace(" AND o.kind='credit'","")),{status:'incorrect'});
   assert.deepEqual(await check(capstoneSql),{status:'passed',count:2});
   await page.locator('#sql-result .success').waitFor();
   await page.reload();await page.locator('#sql-result .success').waitFor();
  }
  if(width===390){
   await go(root+'/checkpoint');
   await page.locator('[data-sql-answer]').first().waitFor();
   const order=async()=>page.locator('[data-sql-answer]').evaluateAll(nodes=>nodes.map(b=>Number(b.dataset.sqlAnswer)));
   const first=await order();await page.reload();
   await page.locator('[data-sql-answer]').first().waitFor();assert.deepEqual(await order(),first);
   const choose=async (q,correct=true)=>{
    await page.locator('[data-sql-answer="'+(correct?q.answer:(q.answer+1)%4)+'"]').click();
    await page.locator('.quiz-feedback').waitFor();
    await page.locator('#sql-next-answer').click();
   };
   await choose(module.checkpoint[0],false);
   for(const question of module.checkpoint.slice(1))await choose(question);
   await choose(module.checkpoint[0]);
   await page.locator('[data-sql-attempt-result="passed"]').waitFor();
   const saved=await snapshot();
   assert.equal(saved.levels['level-1'].progress[module.id].checkpointPercent,90);
   assert.ok(saved.levels['level-1'].review[module.checkpoint[0].id].dueAt>Date.now());
   assert.deepEqual(saved.levels['level-1'].progress[previous.id],oldCredit);
   assert.deepEqual(saved.levels['level-1'].drafts['pg-rel-order-design'],oldDraft);
   assert.deepEqual(saved.levels['level-0'].drafts['start-a'],javaDraft);
  }
  await go('route');await page.locator('.course-hero').waitFor();
  assert.equal(await page.locator('.overview-sql-note').count(),1);
  assert.equal(await page.locator('[data-sql-overview-progress]').getAttribute('data-total-code-tasks'),'67');
  assert.deepEqual(errors,[]);
  await context.close();
 }
});
