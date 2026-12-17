import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createServer} from 'node:net';
import {randomInt} from 'node:crypto';
import {createRequire} from 'node:module';
import test from 'node:test';

// Windows PowerShell:
//   $env:CHECK_SQL_SCHEMA_MODULE='13'; node --test test/sql-schema-sequence-browser.test.mjs
// Set SQL_SCHEMA_PLAYWRIGHT to a resolvable Playwright package path if needed.
// Uses Microsoft Edge, a disposable loopback server and fresh browser contexts.
const matrix={
 13:{root:'sql/ddl',id:'postgresql-ddl',task:'pg-ddl-library',bad:{field:'code',choice:'optional'},solutions:4,questions:10},
 14:{root:'sql/normalization',id:'postgresql-normalization',task:'pg-norm-stock',bad:{field:'key',choice:'id'},solutions:4,questions:10},
 15:{root:'sql/design',id:'postgresql-design',task:'pg-design-report',bad:{field:'method',choice:'topics'},solutions:3,questions:12},
};
const requested=process.env.CHECK_SQL_SCHEMA_MODULE;
const key='java-core-v2';
const viewports=[[320,'ru'],[390,'kk'],[1440,'en']];
const compact=s=>s.replaceAll('`','').replace(/\s+/g,' ').trim();

function candidate(catalogue,version){
 assert.ok(Object.hasOwn(matrix,version),'Set CHECK_SQL_SCHEMA_MODULE to 13, 14 or 15.');
 const spec=matrix[version], number=Number(version);
 const at=catalogue.findIndex(entry=>entry.root===spec.root);
 const entry=catalogue[at],previous=catalogue[at-1],module=entry?.module;
 assert.equal(entry?.order,number,'Requested module is not published at its expected route/order.');
 assert.equal(module?.id,spec.id);
 assert.equal(previous?.order,number-1,'The immediate predecessor must be published for the handoff test.');
 if(number===14)assert.equal(previous.root,matrix[13].root);
 if(number===15)assert.equal(previous.root,matrix[14].root);
 assert.ok(previous.module.tasks.length&&previous.module.lessons.length,'The previous module must have practice.');
 assert.equal(module.lessons.length,8);
 assert.equal(module.tasks.length,7);
 assert.equal(module.checkpoint.length,spec.questions);
 assert.ok(module.tasks.every(task=>task.kind==='schema'));
 const task=module.tasks.find(t=>t.id===spec.task);
 assert.ok(task?.independent);
 assert.equal(task.solutions.length,spec.solutions);
 assert.equal(new Set(task.solutions.map(answer=>JSON.stringify(answer))).size,spec.solutions);
 const invalid=task.fields.find(f=>f.id===spec.bad.field);
 assert.ok(invalid?.options.some(o=>o.id===spec.bad.choice));
 assert.ok(task.solutions.every(s=>s[invalid.id]!==spec.bad.choice));
 return {entry,previous,module,task,invalid,spec};
}

async function browserPort(){
 for(let i=0;i<8;i++){
  const candidate=randomInt(30000,50000), socket=createServer();
  try{
   await new Promise((resolve,reject)=>{socket.once('error',reject);socket.listen(candidate,'127.0.0.1',resolve);});
   await new Promise((resolve,reject)=>socket.close(error=>error?reject(error):resolve()));
   return String(candidate);
  }catch(error){if(error.code!=='EADDRINUSE')throw error;}
 }
 throw Error('No available loopback port in the browser-safe range');
}

async function startPreview(t){
 const port=await browserPort();
 const proc=spawn(process.execPath,['server.mjs'],{
  cwd:new URL('../',import.meta.url),env:{...process.env,PORT:port},stdio:['ignore','pipe','pipe'],
 });
 t.after(()=>{if(proc.exitCode===null&&proc.signalCode===null)proc.kill();});
 return new Promise((resolve,reject)=>{
  let stdout='', stderr='';
  const deadline=setTimeout(()=>reject(Error('Schema preview did not start: '+stderr)),15000);
  function finish(err,origin){
   clearTimeout(deadline);
   if(err)reject(err);else resolve(origin);
  }
  proc.stdout.on('data',chunk=>{
   stdout=(stdout+chunk).slice(-2048);
   const match=stdout.match(/http:\/\/127\.0\.0\.1:\d+/);
   if(match)finish(null,match[0]);
  });
  proc.stderr.on('data',chunk=>{stderr=(stderr+chunk).slice(-2048);});
  proc.once('error',error=>finish(error));
  proc.once('exit',code=>finish(Error('Schema preview exited ('+code+'): '+stderr)));
 });
}

test('Edge · finite SQL schema sequence'+(requested===undefined?'':' · M'+requested),{
 skip:requested===undefined?'Set CHECK_SQL_SCHEMA_MODULE=13, 14 or 15 to run actual Edge.':false,
 timeout:180000,
},async t=>{
 const {sqlCatalogue}=await import('../content/level-1/catalogue.mjs');
 const {newLearnerState}=await import('../src/app/state.mjs');
 const {parsePortfolioBackup}=await import('../src/progress/backup.mjs');
 const {entry,previous,module,task,invalid,spec}=candidate(sqlCatalogue,requested);
 const {chromium}=createRequire(import.meta.url)(process.env.SQL_SCHEMA_PLAYWRIGHT||process.env.SQL_MOBILE_PLAYWRIGHT||'playwright');
 const origin=await startPreview(t);
 const browser=await chromium.launch({channel:'msedge',chromiumSandbox:true});
 t.after(()=>browser.close());
 const {lang:_,theme,sidebarCollapsed,...blank}=newLearnerState();
 const javaDraft={code:'// synthetic Java draft for schema acceptance',input:''};
 const previousDraft={code:'synthetic predecessor draft',input:''};
 const previousTask=previous.module.tasks[0].id;

 for(const [size,locale] of viewports){
  await t.test(size+'px · '+locale,async()=>{
   const context=await browser.newContext({viewport:{width:size,height:900},acceptDownloads:true,serviceWorkers:'block'});
   try{
    context.setDefaultTimeout(8000);
    const prevCredit={
     readLessonIds:previous.module.lessons.map(l=>l.id),quizPassed:true,checkpointPercent:90,
     passedTasks:previous.module.tasks.slice(size===320?1:0).map(v=>v.id),
    };
    const seed={version:2,activeLevelId:'level-1',preferences:{lang:locale,theme,sidebarCollapsed},levels:{
     'level-0':{...structuredClone(blank),resume:'lesson/start/2',drafts:{'start-a':javaDraft}},
     'level-1':{...structuredClone(blank),resume:previous.root,progress:{[previous.module.id]:prevCredit},drafts:{[previousTask]:previousDraft}},
    }};
    await context.addInitScript(([k,seed])=>{
     if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify(seed));
    },[key,seed]);
    const api=[];
    await context.route('**/*',route=>{
     const url=new URL(route.request().url());
     if(url.origin!==origin)return route.abort();
     // Never allow an unexpected request to reach a grading backend.
     if(url.pathname.startsWith('/api/')){api.push(url.pathname);return route.abort();}
     return route.continue();
    });
    const page=await context.newPage();
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    const main=page.locator('#main');
    const go=path=>page.goto(origin+'/#'+path);
    const snapshot=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
    const sql=async()=> (await snapshot()).levels['level-1'];
    const fits=async label=>assert.ok(await page.evaluate(
     ()=>document.documentElement.scrollWidth<=window.innerWidth),size+'px: horizontal page overflow on '+label);
    const text=async (node,expected)=>{
     await node.waitFor({state:'visible'});
     assert.ok(compact(await node.innerText()).includes(compact(expected)),locale+': expected '+expected);
    };

    await go(previous.root);
    await main.locator('[data-sql-module="'+previous.module.id+'"]').waitFor();
    await main.locator('[data-sql-next-module] [data-sql-next]').click();
    if(size!==320){
     const dialog=main.locator('dialog[data-sql-repeat-dialog]');
     await dialog.waitFor({state:'visible'});
     await fits('repeat dialog');
     await dialog.locator(size===390?'[data-sql-repeat]':'[data-sql-skip]').click();
    }
    if(size!==1440){
     const transition=main.locator('[data-sql-transition-practice]');
     await text(transition,previous.module.title[locale]);
     assert.equal(new URL(page.url()).hash,'#'+previous.root+'/practice/transition');
     assert.equal(await main.locator('a[href="#'+previous.root+'/task/'+previousTask+'/transition"]').count(),1);
     assert.equal(await main.locator('a[href="#'+entry.root+'/task/'+task.id+'"]').count(),0);
     await transition.locator('a[href="#'+entry.root+'"]').click();
    }
    await main.locator('[data-sql-module="'+module.id+'"]').waitFor();
    assert.equal(new URL(page.url()).hash,'#'+entry.root);
    await text(main.locator('h1'),module.title[locale]);
    assert.equal(await main.locator('.sql-lesson-list a').count(),module.lessons.length);
    await fits('overview');
    assert.equal((await sql()).progress[module.id],undefined,'Navigation must not award credit.');

    for(const [i,lesson] of module.lessons.entries()){
     await go(entry.root+'/lesson/'+lesson.id);
     const article=main.locator('[data-sql-lesson="'+lesson.id+'"]');
     await text(article.locator('h1'),lesson.title[locale]);
     const diagram=article.locator('[data-sql-schema-diagram]');
     await diagram.waitFor();
     assert.ok((await diagram.locator('pre').innerText()).trim(),lesson.id+' worked example');
     const plain=article.locator('details.plain-explanation').first();
     assert.equal(await plain.evaluate(details=>details.open),false);
     if(!i){
      await plain.locator('summary').click();
      await text(plain,lesson.plain[locale]);
      await fits('expanded explanation');
     }
     await fits(lesson.id);
    }
    await go(entry.root+'/practice');
    await main.locator('[data-sql-practice-stage="capstone"]').waitFor();
    assert.equal(await main.locator('[data-sql-practice-stage]').count(),module.tasks.length);
    assert.equal(await main.locator('#sql-workshop-confirm').count(),0);
    const path=entry.root+'/task/'+task.id;
    await main.locator('a[href="#'+path+'"]').click();
    await page.waitForURL(url=>url.hash==='#'+path);
    const exercise=main.locator('[data-sql-task="'+task.id+'"]');
    await text(exercise.locator('h1'),task.title[locale]);
    const form=main.locator('[data-schema-form]'),result=main.locator('[data-schema-result]');
    const submit=form.locator('button[type="submit"]');
    const select=id=>form.locator('[data-schema-field="'+id+'"]');
    const fill=async answers=>{
     for(const [id,option] of Object.entries(answers))await select(id).selectOption(option);
    };
    await form.waitFor();
    assert.equal(await main.locator('#sql-code,#sql-run,#sql-check').count(),0);
    assert.deepEqual(await form.locator('[data-schema-field]').evaluateAll(fields=>fields.map(f=>f.value)),
     task.fields.map(()=>''));
    await fits('schema form');
    await submit.click();
    assert.equal(await result.locator('li').count(),task.fields.length);
    assert.equal((await sql()).progress[module.id],undefined);

    const canonical=task.solutions[0], wrong={...canonical,[invalid.id]:spec.bad.choice};
    await fill(wrong);await submit.click();
    await text(result,invalid.explain[locale]);
    assert.equal(await result.locator('li').count(),1);
    assert.equal((await sql()).progress[module.id],undefined);
    await page.reload();await form.waitFor();
    assert.equal(await select(invalid.id).inputValue(),spec.bad.choice);
    await text(result,invalid.explain[locale]);

    for(const solution of task.solutions){
     await fill(solution);await submit.click();
     await result.locator('.grader-card.success').waitFor();
     assert.deepEqual((await sql()).progress[module.id].passedTasks,[task.id],'Equivalent answers must not duplicate credit.');
    }
    await page.reload();await result.locator('.grader-card.success').waitFor();
    for(const [id,option] of Object.entries(task.solutions.at(-1)))assert.equal(await select(id).inputValue(),option);
    await fill(wrong);await submit.click();
    await text(result,invalid.explain[locale]);
    assert.equal(await result.locator('.grader-card.success').count(),0);
    assert.deepEqual((await sql()).progress[module.id].passedTasks,[task.id]);
    await fits('feedback');

    if(size===390){
     await go(entry.root+'/checkpoint');
     const options=main.locator('[data-sql-answer]');
     await options.first().waitFor();
     const order=()=>options.evaluateAll(nodes=>nodes.map(n=>Number(n.dataset.sqlAnswer)));
     const beforeOrder=await order(),first=module.checkpoint[0];
     assert.deepEqual([...beforeOrder].sort((a,b)=>a-b),[...first.options.keys()]);
     await page.reload();await options.first().waitFor();
     assert.deepEqual(await order(),beforeOrder);
     const choose=async (q,right=true)=>{
      await main.locator('[data-sql-answer="'+(right?q.answer:(q.answer+1)%q.options.length)+'"]').click();
      await text(main.locator('.quiz-feedback'),q.why[locale]);
      await main.locator('#sql-next-answer').click();
     };
     await choose(first,false);
     for(const q of module.checkpoint.slice(1))await choose(q);
     await choose(first);
     await main.locator('[data-sql-attempt-result="passed"]').waitFor();
     const resultState=await sql();
     assert.equal(resultState.progress[module.id].checkpointPercent,Math.round((module.checkpoint.length-1)*100/module.checkpoint.length));
     assert.equal(resultState.quiz[module.id].firstAnswers[first.id],false);
    }

    await go('sql/progress');
    const backup=main.locator('[data-progress-backup]');
    await backup.waitFor();
    const before=await snapshot();
    assert.deepEqual(before.levels['level-0'].drafts['start-a'],javaDraft);
    assert.deepEqual(before.levels['level-1'].drafts[previousTask],previousDraft);
    assert.deepEqual(before.levels['level-1'].progress[previous.module.id],prevCredit);
    const [download]=await Promise.all([page.waitForEvent('download'),backup.locator('#save-backup').click()]);
    const chunks=[];
    for await(const chunk of await download.createReadStream())chunks.push(chunk);
    const buffer=Buffer.concat(chunks),parsed=parsePortfolioBackup(buffer.toString('utf8'));
    assert.deepEqual(parsed.levels['level-0'].drafts['start-a'],javaDraft);
    assert.deepEqual(parsed.levels['level-1'].drafts[previousTask],previousDraft);
    assert.deepEqual(parsed.levels['level-1'].drafts[task.id],before.levels['level-1'].drafts[task.id]);
    assert.deepEqual(parsed.levels['level-1'].progress[previous.module.id],prevCredit);
    assert.deepEqual(parsed.levels['level-1'].progress[module.id],before.levels['level-1'].progress[module.id]);
    await backup.locator('#backup-file').setInputFiles({name:'schema-acceptance.json',mimeType:'application/json',buffer});
    await backup.locator('[data-backup-level="level-1"]').waitFor();
    assert.ok(await backup.locator('#restore-backup').isDisabled());
    await fits('backup comparison');
    assert.deepEqual(await snapshot(),before,'Reviewing the backup without confirmation must not modify progress.');
    assert.deepEqual(api,[]);
    assert.deepEqual(errors,[]);
   }finally{
    await context.close();
   }
  });
 }
});
