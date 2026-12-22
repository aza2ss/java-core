import assert from 'node:assert/strict';
import test from 'node:test';
import {spawn} from 'node:child_process';
import {randomInt} from 'node:crypto';
import {createServer} from 'node:net';
import {createRequire} from 'node:module';
import {sqlCatalogue} from '../content/level-1/catalogue.mjs';
import {newLearnerState} from '../src/app/state.mjs';

const root='sql/subqueries', key='java-core-v2';
const module=sqlCatalogue.find(e=>e.root===root)?.module;
const previous=sqlCatalogue.find(e=>e.root==='sql/grouping').module;
const capstone=module.tasks.at(-1);
const capstoneSql="SELECT c.id,c.name, COUNT(a.id) n FROM customers c JOIN accounts a ON c.id=a.customer_id WHERE a.balance > (SELECT AVG(balance) FROM accounts) AND c.id NOT IN (SELECT customer_id FROM sent WHERE customer_id IS NOT NULL) GROUP BY c.id,c.name ORDER BY c.id";
const combine="SELECT customer_id FROM accounts WHERE balance>=40000 UNION SELECT customer_id FROM sent WHERE customer_id IS NOT NULL ORDER BY customer_id";
const above="SELECT id,balance FROM accounts WHERE balance > (SELECT AVG(balance) FROM accounts) ORDER BY id";
const withMean="WITH threshold AS (SELECT AVG(balance) AS mean FROM accounts) SELECT a.id,a.balance FROM accounts a CROSS JOIN threshold t WHERE a.balance>t.mean ORDER BY a.id";

test('Edge: 11→12 handoff, native examples, Run-only duplicates and review work in all languages',{
 skip:process.env.CHECK_SQL_MOBILE!=='1',timeout:90000
},async t=>{
 // The real API validates the configured Origin, so start on a concrete
 // unprivileged loopback port outside browser-reserved ranges.
 let port;
 for(let retry=0;retry<8&&!port;retry++){
  const socket=createServer(),candidate=randomInt(30000,50000);
  try{
   await new Promise((resolve,reject)=>{socket.once('error',reject);socket.listen(candidate,'127.0.0.1',resolve);});
   await new Promise((resolve,reject)=>socket.close(error=>error?reject(error):resolve()));
   port=String(candidate);
  }catch(error){if(error.code!=='EADDRINUSE')throw error;}
 }
 assert.ok(port,'No available browser-safe test port');
 const proc=spawn(process.execPath,['server.mjs'],{cwd:new URL('../',import.meta.url),env:{...process.env,PORT:port},stdio:['ignore','pipe','pipe']});
 t.after(()=>proc.kill());
 await new Promise((resolve,reject)=>{
  let seen='';proc.stdout.on('data',chunk=>{
   seen+=chunk; const hit=/http:\/\/127\.0\.0\.1:(\d+)/.exec(seen);
   if(hit)resolve(hit[1]);
  });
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
   'level-1':{...structuredClone(space),resume:'sql/grouping',progress:{[previous.id]:oldCredit},drafts:{'pg-group-product':oldDraft}},
  }};
  await context.addInitScript(([key,seed])=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(seed));},[key,seed]);
  const page=await context.newPage(),go=route=>page.goto(base+route);
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  const snapshot=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const sizeFits=async label=>assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,width+' '+label);
  await go('sql/grouping');
  await page.locator('[data-sql-next-module] [data-sql-next]').click();
  await page.locator('dialog[data-sql-repeat-dialog] [data-sql-skip]').click();
  await page.locator('[data-sql-module="postgresql-subqueries"]').waitFor();
  assert.equal(await page.locator('.sql-lesson-list a').count(),8);
  for(const lesson of module.lessons){
   await go(root+'/lesson/'+lesson.id);
   await page.locator('[data-sql-lesson="'+lesson.id+'"]').waitFor();
   assert.equal(await page.locator('details.plain-explanation').first().evaluate(x=>x.open),false);
   assert.equal((await page.locator('.reading-deep pre').first().innerText()).trim(),lesson.example.code.trim(),lesson.id);
   await sizeFits(lesson.id);
  }
  const quick=module.lessons.find(l=>l.question);
  await go(root+'/lesson/'+quick.id);
  await page.locator('[data-sql-lesson-answer="'+quick.question.answer+'"]').click();
  await page.locator('.quiz-feedback').waitFor();
  await go(root+'/lesson/sub-union');
  const native=page.locator('[data-sql-native-example]');
  assert.match(await native.locator('pre').innerText(),/WITH [\s\S]+UNION ALL/);
  await sizeFits('copyable native SQL');
  await go(root+'/practice');
  await page.locator('[data-sql-practice-stage="capstone"]').waitFor();
  assert.equal(await page.locator('[data-sql-practice-stage]').count(),7);
  for(const task of module.tasks){
   await go(root+'/task/'+task.id);
   await page.locator('[data-sql-task="'+task.id+'"]').waitFor();
   assert.ok((await page.locator('.sql-workspace').innerText()).includes(task.columns.join(', ')));
   assert.equal(await page.locator('#sql-code').inputValue(),task.starter);
   await sizeFits(task.id);
  }
  await go(root+'/task/'+capstone.id);
  const code=page.locator('#sql-code');assert.equal(await code.inputValue(),'');
  assert.equal(await page.locator('.sql-workspace #task-hints').count(),0);
  const fixture=page.locator('[data-sql-join-fixtures]');
  assert.equal(await fixture.locator('table').count(),3);
  await fixture.locator('summary').click();await sizeFits('three training tables');

  assert.match(await page.locator('.sql-workspace').innerText(),/id, name, n/);
  if(width===390&&process.env.CHECK_POSTGRES_SQL==='1'){
   const submit=async(mode,query)=>{
    const editor=page.locator('#sql-code');
    await editor.fill(query);
    const response=page.waitForResponse(r=>r.url()===origin+'/api/sql/'+mode);
    await page.locator('#sql-'+mode).click();
    return (await response).json();
   };
   await go(root+'/task/'+module.tasks[4].id);
   assert.deepEqual(await submit('check',above),{status:'passed',count:7});
   assert.deepEqual(await submit('check',withMean),{status:'passed',count:7});
   await go(root+'/task/'+module.tasks[5].id);
   const compare=page.locator('[data-sql-subquery-comparison]');
   await compare.locator('summary').click();
   assert.equal(await compare.locator('tbody tr').count(),6);
   const all=combine.replace(' UNION ',' UNION ALL ');
   const output=await submit('run',all);
   assert.equal(output.status,'ok');
   assert.deepEqual(output.rows,module.tasks[5].comparison.rows);
   assert.deepEqual(await submit('check',all),{status:'invalid',reason:'ungraded_union_all'});
   assert.notEqual((await snapshot()).levels['level-1'].progress[module.id].passedTasks.includes(module.tasks[5].id),true);
   await page.locator('#sql-result p').filter({hasText:'UNION ALL'}).waitFor();
   assert.deepEqual(await submit('check',combine),{status:'passed',count:7});
   await go(root+'/task/'+capstone.id);
   assert.deepEqual(await submit('check',capstoneSql.replace(' ORDER BY c.id','')),{status:'incorrect'});
   assert.deepEqual(await submit('check',capstoneSql),{status:'passed',count:7});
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
    await page.locator('[data-sql-answer="'+(correct?q.answer:(q.answer+1)%q.options.length)+'"]').click();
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
   assert.equal(saved.levels['level-1'].progress[module.id].checkpointPercent,Math.round(100*(module.checkpoint.length-1)/module.checkpoint.length));
   assert.ok(saved.levels['level-1'].review[module.checkpoint[0].id].dueAt>Date.now());
   assert.deepEqual(saved.levels['level-1'].progress[previous.id],oldCredit);
   assert.deepEqual(saved.levels['level-1'].drafts['pg-group-product'],oldDraft);
   assert.deepEqual(saved.levels['level-0'].drafts['start-a'],javaDraft);
  }
  await go('route');await page.locator('.course-hero').waitFor();
  assert.equal(await page.locator('.overview-sql-note').count(),1);
  const overview=page.locator('[data-sql-overview-progress]');
  assert.deepEqual(await overview.evaluate(e=>[e.dataset.totalModules,e.dataset.totalLessons,e.dataset.totalCodeTasks]),['18','141','67']);
  assert.deepEqual(errors,[]);
  await context.close();
 }
});
