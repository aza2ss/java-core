import assert from 'node:assert/strict';
import test from 'node:test';
import {spawn} from 'node:child_process';
import {createServer} from 'node:net';
import {createRequire} from 'node:module';
import {sqlCatalogue} from '../content/level-1/catalogue.mjs';
import {newLearnerState} from '../src/app/state.mjs';

const path='sql/relationships',key='java-core-v2';
const module=sqlCatalogue.find(e=>e.root===path).module;
const previous=sqlCatalogue.find(e=>e.root==='sql/functions').module;
const capstone=module.tasks.find(t=>t.independent);
const snapshot=page=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);

test('Edge: Module 08 links, diagrams, structured choices and checkpoint preserve real course progress',{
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
 const base='http://localhost:'+port+'/#', {chromium}=createRequire(import.meta.url)(process.env.SQL_MOBILE_PLAYWRIGHT||'playwright');
 const browser=await chromium.launch({chromiumSandbox:true,executablePath:process.env.SQL_MOBILE_CHROMIUM||undefined});
 t.after(()=>browser.close());
 const {lang:initialLanguage,theme,sidebarCollapsed,...space}=newLearnerState();
 const oldCredit={readLessonIds:previous.lessons.map(l=>l.id),passedTasks:previous.tasks.map(task=>task.id),quizPassed:true,checkpointPercent:90};
 const javaDraft={code:'// unaffected by schema exercises',input:''};
 for(const [width,lang] of [[320,'ru'],[390,'kk'],[1440,'en']]){
  const context=await browser.newContext({viewport:{width,height:880}});
  const seed={version:2,activeLevelId:'level-1',preferences:{lang,theme,sidebarCollapsed},levels:{
   'level-0':{...structuredClone(space),resume:'lesson/start/2',drafts:{'start-a':javaDraft}},
   'level-1':{...structuredClone(space),resume:'sql/functions',progress:{[previous.id]:oldCredit}},
  }};
  await context.addInitScript(([key,seed])=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(seed));},[key,seed]);
  const page=await context.newPage(),go=route=>page.goto(base+route);
  const api=[],pageErrors=[];
  page.on('request',request=>{if(new URL(request.url()).pathname.startsWith('/api/'))api.push(request.url());});
  page.on('pageerror',error=>pageErrors.push(error.message));
  const widthFits=async label=>assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,width+' '+label);
  await go('sql/functions');
  await page.locator('[data-sql-next-module] [data-sql-next]').click();
  await page.locator('dialog[data-sql-repeat-dialog] [data-sql-skip]').click();
  await page.locator('[data-sql-module="postgresql-relationships"]').waitFor();
  assert.equal(await page.locator('.sql-lesson-list a').count(),8);
  for(const lesson of module.lessons){
   await go(path+'/lesson/'+lesson.id);
   await page.locator('[data-sql-lesson="'+lesson.id+'"]').waitFor();
   await page.locator('[data-sql-schema-diagram]').waitFor();
   assert.ok((await page.locator('[data-sql-schema-diagram] pre').innerText()).trim());
   assert.equal(await page.locator('details.plain-explanation').first().evaluate(x=>x.open),false);
   await widthFits(lesson.id);
  }
  await go(path+'/practice');
  await page.locator('[data-sql-practice-stage="capstone"]').waitFor();
  assert.equal(await page.locator('[data-sql-practice-stage]').count(),7);
  assert.equal(await page.locator('#sql-workshop-confirm').count(),0);
  await go(path+'/task/'+capstone.id);
  await page.locator('[data-schema-form]').waitFor();
  assert.equal(await page.locator('#sql-code,#sql-run,#sql-check').count(),0);
  assert.deepEqual(await page.locator('[data-schema-field]').evaluateAll(fields=>fields.map(f=>f.value)),['','','','']);
  await widthFits('schema exercise');
  const check=page.locator('[data-schema-form] button[type="submit"]');
  const result=page.locator('[data-schema-result]');
  await check.click();
  assert.equal(await result.locator('li').count(),4);
  assert.equal((await snapshot(page)).levels['level-1'].progress[module.id],undefined);
  const fill=async (response)=>{
   for(const [field,choice] of Object.entries(response))await page.locator('[data-schema-field="'+field+'"]').selectOption(choice);
  };
  const canonical=capstone.solutions[width===1440?0:1],bad={...canonical,identity:'id-only'};
  await fill(bad);await check.click();
  assert.equal(await result.locator('li').count(),1);
  assert.ok((await result.innerText()).includes(capstone.fields.find(f=>f.id==='identity').explain[lang]));
  assert.equal((await snapshot(page)).levels['level-1'].progress[module.id],undefined);
  await page.reload();
  assert.equal(await page.locator('#schema-identity').inputValue(),'id-only');
  await fill(canonical);await check.click();
  assert.equal(await result.locator('.grader-card.success').count(),1);
  await check.click();
  let stored=await snapshot(page);
  assert.deepEqual(stored.levels['level-1'].progress[module.id].passedTasks,[capstone.id]);
  await page.reload();
  await result.locator('.grader-card.success').waitFor();
  assert.equal(await page.locator('#schema-identity').inputValue(),canonical.identity);
  await page.locator('#schema-identity').selectOption('id-only');await check.click();
  assert.equal(await result.locator('.grader-card.success').count(),0);
  assert.deepEqual((await snapshot(page)).levels['level-1'].progress[module.id].passedTasks,[capstone.id]);
  if(width===390){
   await go(path+'/checkpoint');
   await page.locator('[data-sql-answer]').first().waitFor();
   const order=async()=>page.locator('[data-sql-answer]').evaluateAll(nodes=>nodes.map(b=>Number(b.dataset.sqlAnswer)));
   const firstOrder=await order();assert.equal(new Set(firstOrder).size,4);
   await page.reload();await page.locator('[data-sql-answer]').first().waitFor();assert.deepEqual(await order(),firstOrder);
   const choose=async (q,correct)=>{
    await page.locator('[data-sql-answer="'+(correct?q.answer:(q.answer+1)%4)+'"]').click();
    assert.ok((await page.locator('.quiz-feedback').innerText()).includes(q.why[lang]));
    await page.locator('#sql-next-answer').click();
   };
   await choose(module.checkpoint[0],false);
   for(const q of module.checkpoint.slice(1))await choose(q,true);
   await choose(module.checkpoint[0],true);
   await page.locator('[data-sql-attempt-result="passed"]').waitFor();
   stored=await snapshot(page);
   assert.equal(stored.levels['level-1'].progress[module.id].checkpointPercent,90);
   assert.ok(stored.levels['level-1'].review[module.checkpoint[0].id].dueAt>Date.now());
   assert.deepEqual(stored.levels['level-1'].progress[previous.id],oldCredit);
   assert.deepEqual(stored.levels['level-0'].drafts['start-a'],javaDraft);
  }
  await go('route');
  await page.locator('[data-course-overview]').waitFor();
  assert.equal(await page.locator('.course-hero').count(),1);
  assert.equal(await page.locator('.overview-sql-note').count(),1);
  assert.equal(await page.locator('[data-sql-overview-progress]').getAttribute('data-total-code-tasks'),'32');
  assert.deepEqual(api,[]);
  assert.deepEqual(pageErrors,[]);
  await context.close();
 }
});
