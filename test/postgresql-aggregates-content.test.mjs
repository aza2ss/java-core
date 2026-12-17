import assert from 'node:assert/strict';
import test from 'node:test';
import {spawn} from 'node:child_process';
import {createServer} from 'node:net';
import {createRequire} from 'node:module';
import {sqlCatalogue} from '../content/level-1/catalogue.mjs';
import {newLearnerState} from '../src/app/state.mjs';

const root='sql/aggregates', key='java-core-v2';
const module=sqlCatalogue.find(e=>e.root===root)?.module;
const previous=sqlCatalogue.find(e=>e.root==='sql/joins').module;
const capstone=module?.tasks.find(task=>task.independent);
const capstoneSql="SELECT COUNT(*) AS n, COUNT(DISTINCT client_id) AS clients, SUM(amount) AS total, ROUND(AVG(amount),2) AS mean_amount FROM payments WHERE kind='transfer' AND amount >= 10";

test('Aggregates: eight worked lessons, four predictions, nine progressively graded tasks, ten fresh questions',()=>{
 assert.equal(module?.id,'postgresql-aggregates');
 const {lessons,tasks,checkpoint,sources}=module;
 const isLocal=x=>['ru','kk','en'].every(lang=>typeof x?.[lang]==='string'&&x[lang].trim());
 const quick=lessons.flatMap(l=>l.question?[l.question]:[]);
 const items=[...lessons,...tasks,...checkpoint,...quick];
 assert.equal(new Set(items.map(x=>x.id)).size,items.length);
 assert.deepEqual([lessons.length,quick.length,tasks.length,checkpoint.length],[8,4,9,10]);
 assert.deepEqual(tasks.map(t=>t.stage),['A','A','A','B','B','debug','B','C','capstone']);
 assert.equal(tasks.filter(t=>t.starter==='').length,7);
 assert.match(tasks.find(t=>t.stage==='debug').starter,/WHERE balance > 0/);
 assert.equal(capstone.starter,'');assert.deepEqual(capstone.hints,[]);
 for(const task of tasks){
  assert.ok([task.title,task.prompt,...task.hints].every(isLocal),task.id);
  assert.equal(task.expectedRows.length,1);
  assert.equal(task.expectedRows[0].length,task.columns.length);
  assert.ok(module.aggregateTables.some(f=>f.name===task.relation));
 }
 for(const lesson of lessons){
  assert.ok([lesson.title,lesson.goal,lesson.theory,lesson.plain,lesson.mistake,lesson.example.description].every(isLocal),lesson.id);
  assert.ok(lesson.sourceIds.every(id=>sources.some(s=>s.id===id)),lesson.id);
  assert.ok(lesson.taskIds.every(id=>tasks.some(task=>task.id===id)),lesson.id);
  assert.ok(lesson.example.relation&&lesson.example.rows.length===1);
 }
 assert.deepEqual(new Set(lessons.flatMap(l=>l.taskIds)),new Set(tasks.map(t=>t.id)));
 for(const phrase of ['COUNT(*)','COUNT(DISTINCT','AVG','SUM','MIN','MAX','NULL','numeric'])
  assert.ok(lessons.some(l=>l.theory.en.includes(phrase)),phrase);
 assert.doesNotMatch(JSON.stringify(lessons),/GROUP BY|HAVING/);
 assert.ok(sources.every(s=>isLocal(s.title)&&isLocal(s.relevance)&&s.url.startsWith('https://')));
 for(const q of [...quick,...checkpoint]){
  assert.ok(isLocal(q.prompt)&&isLocal(q.why)&&q.options.every(isLocal));
  assert.ok(q.answer>=0&&q.answer<q.options.length);
  for(const lang of ['ru','kk','en'])assert.equal(new Set(q.options.map(o=>o[lang])).size,q.options.length);
 }
 assert.ok(checkpoint.every(q=>q.options.length===4&&q.feedback.every(isLocal)&&new Set(q.feedback.map(f=>f.en)).size===4));
 assert.equal(new Set(checkpoint.map(q=>q.answer)).size,4);
});

test('Edge: 09→10 handoff, predictions, actual aggregate, retry and review work in all languages',{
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
 const oldDraft={code:'SELECT COUNT(*) /* draft */',input:''};
 const javaDraft={code:'// unchanged Java draft',input:''};
 for(const [width,lang] of [[320,'ru'],[390,'kk'],[1440,'en']]){
  const context=await browser.newContext({viewport:{width,height:880}});
  const seed={version:2,activeLevelId:'level-1',preferences:{lang,theme,sidebarCollapsed},levels:{
   'level-0':{...structuredClone(space),resume:'lesson/start/2',drafts:{'start-a':javaDraft}},
   'level-1':{...structuredClone(space),resume:'sql/joins',progress:{[previous.id]:oldCredit},drafts:{'pg-join-bank-export':oldDraft}},
  }};
  await context.addInitScript(([key,seed])=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(seed));},[key,seed]);
  const page=await context.newPage(),go=route=>page.goto(base+route);
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  const snapshot=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const sizeFits=async label=>assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,width+' '+label);
  await go('sql/joins');
  await page.locator('[data-sql-next-module] [data-sql-next]').click();
  await page.locator('dialog[data-sql-repeat-dialog] [data-sql-skip]').click();
  await page.locator('[data-sql-module="postgresql-aggregates"]').waitFor();
  assert.equal(await page.locator('.sql-lesson-list a').count(),8);
  for(const lesson of module.lessons){
   await go(root+'/lesson/'+lesson.id);
   await page.locator('[data-sql-lesson="'+lesson.id+'"]').waitFor();
   assert.equal(await page.locator('details.plain-explanation').first().evaluate(x=>x.open),false);
   assert.equal(await page.locator('.reading-deep:has([data-sql-aggregate-fixtures]) pre').innerText(),lesson.example.code,lesson.id);
   await sizeFits(lesson.id);
  }
  await go(root+'/lesson/'+module.lessons[0].id);
  await page.locator('[data-sql-lesson-answer="'+module.lessons[0].question.answer+'"]').click();
  await page.locator('.quiz-feedback').waitFor();
  await page.locator('[data-sql-aggregate-fixtures] summary').click();
  assert.equal(await page.locator('[data-sql-aggregate-fixtures] table').count(),1);
  await sizeFits('training data');
  await go(root+'/practice');
  await page.locator('[data-sql-practice-stage="capstone"]').waitFor();
  assert.equal(await page.locator('[data-sql-practice-stage]').count(),9);
  for(const task of module.tasks){
   await go(root+'/task/'+task.id);
   await page.locator('[data-sql-task="'+task.id+'"]').waitFor();
   assert.ok((await page.locator('.sql-workspace').innerText()).includes(task.columns.join(', ')));
   assert.equal(await page.locator('#sql-code').inputValue(),task.starter);
   await sizeFits(task.id);
  }
  const code=page.locator('#sql-code');assert.equal(await code.inputValue(),'');
  assert.equal(await page.locator('.sql-workspace #task-hints').count(),0);
  const fixture=page.locator('[data-sql-aggregate-fixtures]');
  assert.equal(await fixture.locator('table').count(),1);
  await fixture.locator('summary').click();await sizeFits('payments');
  assert.match(await fixture.innerText(),/numeric\(12,2\)/);
  assert.match(await page.locator('.sql-workspace').innerText(),/n, clients, total, mean_amount/);
  if(width===390&&process.env.CHECK_POSTGRES_SQL==='1'){
   const check=async query=>{
    await code.fill(query);
    const response=page.waitForResponse(r=>r.url()===origin+'/api/sql/check');
    await page.locator('#sql-check').click();
    return (await response).json();
   };
   assert.deepEqual(await check(capstoneSql.replace('>=','>')),{status:'incorrect'});
   assert.deepEqual(await check(capstoneSql),{status:'passed',count:5});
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
   const {portfolioBackupText,parsePortfolioBackup}=await import('../src/progress/backup.mjs');
   const restored=parsePortfolioBackup(portfolioBackupText(saved));
   assert.deepEqual(restored.levels['level-1'].progress,saved.levels['level-1'].progress);
   assert.deepEqual(restored.levels['level-1'].drafts,saved.levels['level-1'].drafts);
   assert.deepEqual(restored.levels['level-1'].review,saved.levels['level-1'].review);
   assert.equal(saved.levels['level-1'].progress[module.id].checkpointPercent,90);
   assert.ok(saved.levels['level-1'].review[module.checkpoint[0].id].dueAt>Date.now());
   assert.deepEqual(saved.levels['level-1'].progress[previous.id],oldCredit);
   assert.deepEqual(saved.levels['level-1'].drafts['pg-join-bank-export'],oldDraft);
   assert.deepEqual(saved.levels['level-0'].drafts['start-a'],javaDraft);
  }
  await go('route');await page.locator('.course-hero').waitFor();
  assert.equal(await page.locator('.overview-sql-note').count(),1);
  assert.equal(await page.locator('[data-sql-overview-progress]').getAttribute('data-total-code-tasks'),'67');
  assert.deepEqual(errors,[]);
  await context.close();
 }
});
