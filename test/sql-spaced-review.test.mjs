import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
import test from 'node:test';
import {sqlCatalogue} from '../content/level-1/catalogue.mjs';
import {newLearnerState} from '../src/app/state.mjs';
import {DAY} from '../src/assessments/schedule.mjs';
import {parsePortfolioBackup,portfolioBackupText} from '../src/progress/backup.mjs';

const intro=sqlCatalogue[0],sorting=sqlCatalogue.find(e=>e.root==='sql/sorting');
const [older,ignored]=intro.module.checkpoint;
const [due,future]=sorting.module.checkpoint;
const javaQuestion='arith-int-division',stateKey='java-core-v2';
const olderAttempt={initial:[older.id],list:[older.id],index:1,stage:1,pick:null,done:true,first:0,
 firstAnswers:{[older.id]:false},answers:{[older.id]:true},revision:intro.marker};
const {lang,theme,sidebarCollapsed,...space}=newLearnerState();
function seed(now){
 return {version:2,activeLevelId:'level-0',preferences:{lang,theme,sidebarCollapsed},levels:{
  'level-0':{...structuredClone(space),progress:{'track-intro':{read:[1],passedTasks:[],quizPassed:false}},
   resume:'lesson/start/2',drafts:{'start-a':{code:'// original Java code',input:''}},
   queue:{[javaQuestion]:true,[due.id]:true},review:{[javaQuestion]:{step:1,dueAt:now-2},[due.id]:{step:1,dueAt:now-2}}},
  'level-1':{...structuredClone(space),resume:'sql/sorting/lesson/stable-pages',
   progress:{[intro.module.id]:{read:[1],passedTasks:[],quizPassed:true,checkpointPercent:100}},
   review:{[due.id]:{step:1,dueAt:now-2,topicId:sorting.module.id},[future.id]:{step:2,dueAt:now+2*DAY},unknown:{step:0,dueAt:now-3}},
   queue:{[due.id]:true,[javaQuestion]:true,[ignored.id]:false},quiz:{[intro.module.id]:olderAttempt},
   quizArchive:{[sorting.module.id]:[{...olderAttempt,firstAnswers:{[future.id]:false},revision:sorting.marker}]},
 }}};
}

test('SQL Review recovers eligible legacy mistakes and retains exact existing review dates',async()=>{
 const {sqlReviewEntries,noteSqlCheckpointMiss,answerSqlReview}=await import('../src/components/sql-review.mjs');
 const now=Date.UTC(2026,11,17,10,30),profile=seed(now),sql=profile.levels['level-1'];
 sql.review[ignored.id]={step:1,dueAt:Number.MAX_SAFE_INTEGER};
 const before=structuredClone(sql),java=structuredClone(profile.levels['level-0']);
 const list=()=>sqlReviewEntries(sql,sqlCatalogue,now).map(({id,when,step})=>[id,when,step]);
 assert.deepEqual(list(),[[due.id,now-2,1],[older.id,null,null],[future.id,now+2*DAY,2]]);
 assert.deepEqual(sql,before);
 assert.equal(answerSqlReview(sql,sqlCatalogue,future.id,true,now),false);
 assert.deepEqual(sql,before);
 noteSqlCheckpointMiss(sql,due.id,sorting.module.id,now);
 assert.deepEqual(sql.review[due.id],before.review[due.id]);
 assert.equal(answerSqlReview(sql,sqlCatalogue,due.id,true,now),true);
 assert.deepEqual(sql.review[due.id],{step:2,dueAt:now+7*DAY,topicId:sorting.module.id});
 assert.equal(answerSqlReview(sql,sqlCatalogue,older.id,true,now),true);
 assert.deepEqual(sql.review[older.id],{step:0,dueAt:now+DAY,topicId:intro.module.id});
 assert.equal(answerSqlReview(sql,sqlCatalogue,older.id,true,now),false);
 assert.deepEqual(sql.quiz,before.quiz);
 assert.deepEqual(sql.quizArchive,before.quizArchive);
 assert.deepEqual(sql.progress,before.progress);
 assert.deepEqual(profile.levels['level-0'],java);
});

test('wrong review restarts the clock without making the question immediately due, and graduation cannot recover old misses',async()=>{
 const {sqlReviewEntries,noteSqlCheckpointMiss,answerSqlReview}=await import('../src/components/sql-review.mjs');
 const now=Date.UTC(2026,11,17,10,30),profile=seed(now),sql=profile.levels['level-1'];
 assert.equal(answerSqlReview(sql,sqlCatalogue,due.id,false,now),true);
 assert.deepEqual(sql.review[due.id],{step:0,dueAt:now+DAY,topicId:sorting.module.id});
 assert.equal(answerSqlReview(sql,sqlCatalogue,due.id,true,now),false);
 sql.review[older.id]={step:4,dueAt:now};
 assert.equal(answerSqlReview(sql,sqlCatalogue,older.id,true,now),true);
 assert.equal(sql.review[older.id],undefined);
 const restored=parsePortfolioBackup(portfolioBackupText(profile)).levels['level-1'];
 assert.equal(sqlReviewEntries(restored,sqlCatalogue,now).some(x=>x.id===older.id),false);
 noteSqlCheckpointMiss(restored,older.id,intro.module.id,now+1);
 assert.equal(restored.review[older.id].dueAt,now+DAY+1);
});

test('Edge: due SQL and legacy corrections persist across reload and language changes without touching Java or checkpoint credit',{
 skip:process.env.CHECK_SQL_MOBILE!=='1',timeout:90000
},async t=>{
 const {chromium}=createRequire(import.meta.url)(process.env.SQL_MOBILE_PLAYWRIGHT||'playwright');
 const proc=spawn(process.execPath,['server.mjs'],{cwd:new URL('../',import.meta.url),env:{...process.env,PORT:'0'},stdio:['ignore','pipe','pipe']});
 t.after(()=>proc.kill());
 const address=await new Promise((resolve,reject)=>{
  let data='';proc.stdout.on('data',s=>{data+=s;const hit=data.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];if(hit)resolve(hit);});
  proc.once('error',reject);proc.once('exit',code=>reject(Error('preview exited '+code)));
 });
 const browser=await chromium.launch({headless:true,chromiumSandbox:true,executablePath:process.env.SQL_MOBILE_CHROMIUM||undefined});
 t.after(()=>browser.close());
 const ctx=await browser.newContext({viewport:{width:390,height:850}});
 const profile=seed(Date.now());
 profile.levels['level-1'].review[due.id].dueAt-=DAY;
 await ctx.addInitScript(([k,v])=>{if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify(v));},[stateKey,profile]);
 const page=await ctx.newPage();
 await page.goto(address+'/#sql/review');
 const ui=page.locator('[data-sql-review]');
 await ui.waitFor({timeout:5000});
 assert.equal(await ui.getAttribute('data-sql-review-due'),'2');
 const read=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),stateKey);
 await page.locator('#sql-review-start').click();
 await page.locator('[data-sql-review-question="'+due.id+'"]').waitFor();
 const options=page.locator('[data-sql-review-answer]');
 const order=()=>options.evaluateAll(bs=>bs.map(b=>b.dataset.sqlReviewAnswer));
 const first=await order();
 assert.deepEqual([...first].sort(),['0','1','2','3']);
 const miss=(due.answer+1)%4;
 await page.locator('[data-sql-review-answer="'+miss+'"]').click();
 const correct=page.locator('[data-sql-review-answer="'+due.answer+'"]');
 assert.match(await correct.getAttribute('class'),/correct/);
 for(const lang of ['kk','en','ru']){
  await page.locator('#language-select').selectOption(lang);
  await page.reload();await page.locator('#sql-review-continue').waitFor();
  assert.deepEqual(await order(),first);
  assert.match(await correct.getAttribute('class'),/correct/);
  const feedback=await page.locator('.quiz-feedback').innerText();
  assert.ok(feedback.includes(due.feedback[miss][lang].replaceAll('`','')),lang);
 }
 await page.locator('#sql-review-continue').click();
 await page.locator('[data-sql-review-question="'+older.id+'"]').waitFor();
 await page.locator('[data-sql-review-answer="'+older.answer+'"]').click();
 await page.locator('#sql-review-continue').click();
 assert.equal(await ui.getAttribute('data-sql-review-due'),'0');
 assert.equal(await page.locator('[data-sql-review-next]').count(),1);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 const persisted=await read();
 assert.deepEqual(persisted.levels['level-0'],profile.levels['level-0']);
 assert.deepEqual(persisted.levels['level-1'].quiz[intro.module.id],olderAttempt);
 assert.deepEqual(persisted.levels['level-1'].quizArchive,profile.levels['level-1'].quizArchive);
 assert.deepEqual(persisted.levels['level-1'].progress,{[intro.module.id]:{...profile.levels['level-1'].progress[intro.module.id],readLessonIds:['why-databases']}});
 assert.equal(persisted.levels['level-1'].resume,profile.levels['level-1'].resume);
 assert.deepEqual(persisted.levels['level-1'].review[future.id],profile.levels['level-1'].review[future.id]);
 await page.locator('#course-level-picker > summary').click();
 await page.locator('#course-level-picker [data-select-level="level-1"]').click();
 await ui.waitFor();
 await page.locator('#nav a[href="#sql/progress"]').click();
 await page.locator('[data-sql-course="progress"]').waitFor();
 await page.locator('#sidebar .mobile-contents > summary').click();
 const reviewLink=page.locator('#sidebar .mobile-contents a[href="#sql/review"]');
 assert.match(await reviewLink.innerText(),/0/);
 await reviewLink.click();
 await ui.waitFor();
 await page.goBack();await page.locator('[data-sql-course="progress"]').waitFor();
 await page.goForward();await ui.waitFor();
 await page.goto(address+'/#repeat');await page.locator('#nav a[href="#syllabus"]').waitFor();
 assert.equal(await ui.count(),0);
 assert.deepEqual((await read()).levels['level-1'],persisted.levels['level-1']);
 await ctx.close();
});
