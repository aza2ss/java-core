import assert from 'node:assert/strict';
import test from 'node:test';
import {spawn,spawnSync} from 'node:child_process';
import {createServer} from 'node:net';
import {createRequire} from 'node:module';
import {postgresqlFunctions as module07} from '../content/level-1/functions.mjs';
import {sqlCatalogue} from '../content/level-1/catalogue.mjs';
import {newLearnerState} from '../src/app/state.mjs';
import {parseFunctions} from '../server/sql/select.mjs';
import {runPostgres,POSTGRES_IMAGE} from '../server/sql/runner.mjs';

const {lessons,tasks,checkpoint,sources}=module07;
const isLocal=x=>['ru','kk','en'].every(id=>typeof x?.[id]==='string'&&x[id].trim());
const exactNative="SELECT CURRENT_DATE = CAST(CURRENT_TIMESTAMP AS date) AS same_date, CAST(DATE '2026-11-30' + INTERVAL '1 day' AS date) AS next_day, CAST(TIMESTAMPTZ '2026-11-30 20:30:00+00' AT TIME ZONE 'Asia/Almaty' AS date) AS almaty_day;";
const nativeLesson=lessons.find(l=>l.example.engine==='native');
const sample=module07.fixture.rows;
const modulePath='sql/functions';
const examPath=modulePath+'/checkpoint';

test('eight trilingual lessons, nine graded tasks and ten explained checkpoint questions are published only at Module 07',()=>{
 assert.deepEqual(sqlCatalogue.map(e=>e.root),['sql','sql/postgresql','sql/types','sql/select','sql/filter','sql/sorting',modulePath,'sql/relationships','sql/joins','sql/aggregates','sql/grouping','sql/subqueries','sql/ddl','sql/normalization','sql/design','sql/crud','sql/transactions','sql/indexes','sql/advanced-git','sql/teamwork']);
 assert.equal(lessons.length,8);assert.equal(tasks.length,9);assert.equal(checkpoint.length,10);
 assert.equal(new Set([...lessons,...tasks,...checkpoint].map(item=>item.id)).size,27);
 assert.deepEqual(tasks.map(task=>task.stage),['A','A','B','B','C','debug','B','C','capstone']);
 assert.equal(tasks.at(-1).starter,'');assert.deepEqual(tasks.at(-1).hints,[]);
 assert.deepEqual(tasks.filter(t=>t.independent).map(t=>t.id),['pg-fn-ledger']);
 assert.ok(tasks.filter(task=>!task.starter).length>=5);
 assert.ok(tasks.find(task=>task.stage==='debug').starter.includes("COALESCE(channel,'unknown')"));
 assert.ok(sample.some(r=>r[1]===null)&&sample.some(r=>r[1]==='')&&sample.some(r=>r[2]?.trim()===''));
 assert.ok(sample.some(r=>r[4]<0)&&sample.some(r=>r[5]===1000));
 assert.ok(sample.some(r=>r[6]==='2026-12-01 00:00:00')&&sample.some(r=>r[6]?.startsWith('2025-11')));
 const taught=lessons.map(l=>l.theory.en).join(' ');
 for(const word of ['LOWER','UPPER','LENGTH','OCTET_LENGTH','CONCAT','TRIM','SUBSTRING','REPLACE','ROUND','ABS','FLOOR','CEIL','CASE','COALESCE','NULLIF','CAST','CURRENT_DATE','CURRENT_TIMESTAMP','INTERVAL','EXTRACT','DATE_TRUNC'])assert.ok(taught.includes(word),word);
 for(const lesson of lessons){
  for(const item of [lesson.title,lesson.goal,lesson.theory,lesson.plain,lesson.mistake,lesson.example.description])assert.ok(isLocal(item),lesson.id);
  assert.ok(lesson.sourceIds.every(id=>sources.some(source=>source.id===id)),lesson.id);
  assert.ok(lesson.taskIds.every(id=>tasks.some(task=>task.id===id)),lesson.id);
 }
 assert.ok(checkpoint.every(q=>isLocal(q.prompt)&&isLocal(q.why)&&q.options.length===4&&
  q.options.every(isLocal)&&q.feedback.length===4&&q.feedback.every(isLocal)&&new Set(q.feedback.map(f=>f.en)).size===4));
 assert.equal(new Set(checkpoint.map(q=>q.answer)).size,4);
 assert.equal(nativeLesson.example.code,exactNative);
});

test('fixed authored PostgreSQL examples reproduce lesson tables, with native-only date examples in a private container',{
 skip:process.env.CHECK_POSTGRES_SQL!=='1',timeout:55000
},async()=>{
 for(const {id,example} of lessons.filter(lesson=>lesson.example.engine==='editor')){
  const plan=parseFunctions(example.code);
  assert.deepEqual(plan.columns,example.columns,id);
  assert.deepEqual(await runPostgres(plan),{status:'ok',sets:[example.rows]},id);
 }
 // Only predetermined, checked lesson text is sent to this test subprocess;
 // browser/learner input has no bearing on this native example route.
 assert.equal(nativeLesson.example.code,exactNative);
 const script=[
  'set -eu','umask 077',
  'export PGDATA=/var/lib/postgresql/lab PGHOST=/tmp/lab-socket LC_ALL=C.UTF-8',
  'mkdir -p "$PGHOST"',
  'initdb --username=example_owner --auth-local=trust --auth-host=reject --locale=C --encoding=UTF8 --no-sync >/dev/null',
  'pg_ctl -w -t 5 -l /tmp/postgres.log -o "-c listen_addresses=\'\' -c unix_socket_directories=$PGHOST -c shared_buffers=16MB -c max_connections=5 -c fsync=off" start >/dev/null',
  "trap 'pg_ctl -m immediate -W stop >/dev/null 2>&1 || true' EXIT",
  'psql -X -q --csv --no-password -v ON_ERROR_STOP=1 -U example_owner -d postgres'
 ].join('\n');
 const sql=["SET TIME ZONE 'UTC';",'BEGIN READ ONLY;',exactNative,
  "SELECT LENGTH('Әли') AS chars, OCTET_LENGTH('Әли') AS bytes;",'COMMIT;',''].join('\n');
 const args=['run','--rm','--pull=never','-i','--init','--network=none','--read-only',
  '--cap-drop=ALL','--security-opt=no-new-privileges','--user=999:999','--memory=256m','--memory-swap=256m',
  '--cpus=1','--pids-limit=32','--shm-size=16m','--log-driver=none',
  '--tmpfs','/var/lib/postgresql:rw,nosuid,nodev,noexec,size=96m,mode=1777',
  '--tmpfs','/tmp:rw,nosuid,nodev,noexec,size=8m,mode=1777',
  '--entrypoint','/usr/bin/timeout',POSTGRES_IMAGE,'-k','2','12','/bin/sh','-c',script];
 const result=spawnSync('docker',args,{input:sql,encoding:'utf8',windowsHide:true,timeout:17000,maxBuffer:32768});
 assert.equal(result.error?.code,undefined);
 assert.equal(result.status,0,result.stderr?.slice(0,500));
 assert.deepEqual(result.stdout.trim().split(/\r?\n/),[
  nativeLesson.example.columns.join(','),nativeLesson.example.rows[0].map(v=>v===true?'t':v).join(','),'chars,bytes','3,6'
 ]);
});

test('Edge: Module 06 transition, Module 07 editor and correction/review preserve the old Java and SQL work',{
 skip:process.env.CHECK_SQL_MOBILE!=='1',timeout:90000
},async t=>{
 const {chromium}=createRequire(import.meta.url)(process.env.SQL_MOBILE_PLAYWRIGHT||'playwright');
 const listener=createServer();
 await new Promise((resolve,reject)=>{listener.once('error',reject);listener.listen(0,'127.0.0.1',resolve);});
 const port=String(listener.address().port);
 await new Promise((resolve,reject)=>listener.close(error=>error?reject(error):resolve()));
 const proc=spawn(process.execPath,['server.mjs'],{cwd:new URL('../',import.meta.url),env:{...process.env,PORT:port},stdio:['ignore','pipe','pipe']});
 t.after(()=>proc.kill());
 const site=await new Promise((resolve,reject)=>{
  let data='';proc.stdout.on('data',s=>{data+=s;const hit=data.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];if(hit)resolve(hit);});
  proc.once('error',reject);proc.once('exit',code=>reject(Error('preview exited '+code)));
 });
 const browser=await chromium.launch({headless:true,chromiumSandbox:true,executablePath:process.env.SQL_MOBILE_CHROMIUM||undefined});
 t.after(()=>browser.close());
 const sorting=sqlCatalogue.find(e=>e.root==='sql/sorting').module;
 const {lang,theme,sidebarCollapsed,...space}=newLearnerState(),key='java-core-v2';
 const oldCredit={readLessonIds:sorting.lessons.map(l=>l.id),passedTasks:sorting.tasks.map(t=>t.id),quizPassed:true,checkpointPercent:100};
 const javaDraft={code:'// Keep the prior Java draft',input:''};
 for(const [width,lang] of [[320,'ru'],[390,'kk'],[1440,'en']]){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  const profile={version:2,activeLevelId:'level-1',preferences:{lang,theme,sidebarCollapsed},levels:{
   'level-0':{...structuredClone(space),resume:'lesson/start/2',drafts:{'start-a':javaDraft}},
   'level-1':{...structuredClone(space),progress:{[sorting.id]:oldCredit}}
  }};
  await ctx.addInitScript(([k,s])=>{if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify(s));},[key,profile]);
  const page=await ctx.newPage(),go=path=>page.goto(site+'/#'+path);
  await go('sql/sorting');
  await page.locator('[data-sql-next-module] [data-sql-next]').click();
  await page.locator('dialog[data-sql-repeat-dialog] [data-sql-skip]').click();
  await page.locator('[data-sql-module="postgresql-functions"]').waitFor();
  assert.equal(await page.locator('#main .sql-lesson-list a').count(),8);
  for(const lesson of lessons){
   await go(modulePath+'/lesson/'+lesson.id);
   await page.locator('[data-sql-lesson="'+lesson.id+'"]').waitFor();
   assert.equal(await page.locator('details.plain-explanation').first().evaluate(e=>e.open),false,lesson.id);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,width+' '+lesson.id);
  }
  await go(modulePath+'/practice');await page.locator('[data-sql-practice-stage="debug"]').waitFor();
  assert.ok((await page.locator('#main').innerText()).includes('operations'));
  await go(modulePath+'/task/pg-fn-ledger');await page.locator('#sql-code').waitFor();
  assert.equal(await page.locator('#sql-code').inputValue(),'');
  assert.equal(await page.locator('.sql-workspace #task-hints').count(),0);
  await go(examPath);await page.locator('[data-sql-answer]').first().waitFor();
  const ordered=()=>page.locator('[data-sql-answer]').evaluateAll(nodes=>nodes.map(b=>Number(b.dataset.sqlAnswer)));
  const order=await ordered();assert.deepEqual([...order].sort(),[0,1,2,3]);
  await page.reload();await page.locator('[data-sql-answer]').first().waitFor();assert.deepEqual(await ordered(),order);
  if(width===390){
   const pick=async (q,correct=true)=>{
    const id=correct?q.answer:(q.answer+1)%4;
    await page.locator('[data-sql-answer="'+id+'"]').click();
    assert.ok((await page.locator('.quiz-feedback').innerText()).includes(q.why[lang]));
    await page.locator('#sql-next-answer').click();
   };
   await pick(checkpoint[0],false);
   for(const q of checkpoint.slice(1))await pick(q);
   await pick(checkpoint[0]);
   await page.locator('[data-sql-attempt-result="passed"]').waitFor();
   const state=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
   assert.equal(state.levels['level-1'].progress[module07.id].checkpointPercent,90);
   assert.ok(state.levels['level-1'].review[checkpoint[0].id].dueAt>Date.now());
   assert.deepEqual(state.levels['level-1'].progress[sorting.id],oldCredit);
   assert.deepEqual(state.levels['level-0'].drafts['start-a'],javaDraft);
  }
  await ctx.close();
 }
});
