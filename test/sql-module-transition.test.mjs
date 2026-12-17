import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createServer} from 'node:net';
import {randomInt} from 'node:crypto';
import {createRequire} from 'node:module';
import test from 'node:test';
import {sqlCatalogue} from '../content/level-1/catalogue.mjs';
import {newLearnerState} from '../src/app/state.mjs';
import {createCourseRouter} from '../src/app/router.mjs';

const key='java-core-v2';
const catalogueAt=root=>sqlCatalogue.find(entry=>entry.root===root);
const sorting=catalogueAt('sql/sorting').module,intro=catalogueAt('sql').module,setup=catalogueAt('sql/postgresql').module;
const initial=sorting.checkpoint.map(q=>q.id),answers=Object.fromEntries(initial.map(id=>[id,true]));
const checkpoint={revision:catalogueAt('sql/sorting').marker,done:true,initial,list:initial,index:initial.length,
 answers,firstAnswers:answers,first:initial.length,stage:0,pick:null};
const next='[data-sql-next-module] [data-sql-next]';
const dialog='dialog[data-sql-repeat-dialog]';
const repeat='[data-sql-repeat]';
const skip='[data-sql-skip]';
const handoff='[data-sql-transition-practice]';

test('SQL handoff paths stay distinct from ordinary module and practice routes',()=>{
 const router=createCourseRouter({curriculum:[],modules:[],workbook:{},transitionTasks:()=>[]});
 const routes=[
  ['#sql/sorting/practice','postgresql-sorting','practice',undefined],
  ['#sql/sorting/practice/transition','postgresql-sorting','practice',true],
  ['#sql/task/db-list-clients/transition','database-intro','task',true],
  ['#sql/select/task/pg-select-aliases/transition','postgresql-select','task',true],
  ['#sql/postgresql/practice/transition','postgresql-intro','practice',true],
 ];
 for(const [hash,id,view,viaTransition] of routes){
  const route=router.resolve(hash);
  assert.equal(route.kind,'sql',hash);
  assert.equal(route.sql.moduleId,id,hash);
  assert.equal(route.sql.view,view,hash);
  assert.equal(route.sql.viaTransition,viaTransition,hash);
 }
 for(const path of ['#sql/course/practice/transition','#sql/types/task/pg-sort-ids/transition','#sql/sorting/lesson/stable-pages/transition'])
  assert.equal(router.resolve(path).kind,'unknown',path);
});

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

async function freshServer(t){
 const port=await browserPort();
 const proc=spawn(process.execPath,['server.mjs'],{cwd:new URL('../',import.meta.url),env:{...process.env,PORT:port},stdio:['ignore','pipe','pipe']});
 t.after(()=>proc.kill());
 await new Promise((resolve,reject)=>{
  let info='';proc.stdout.on('data',chunk=>{info+=chunk;if(info.includes('http://127.0.0.1:'+port))resolve();});
  proc.once('error',reject);proc.once('exit',code=>reject(Error('preview exited '+code)));
 });
 return 'http://localhost:'+port+'/#';
}
function profile(lang,options){
 const {lang:defaultLanguage,theme,sidebarCollapsed,...space}=newLearnerState();
 const java={...structuredClone(space),resume:'lesson/start/2',drafts:{'start-a':{code:'// Keep Java',input:''}}};
 const sql={...structuredClone(space),resume:'sql/sorting/lesson/stable-pages',
  drafts:{'pg-sort-ids':{code:'SELECT id, name FROM clients ORDER BY id;',input:''}},
  output:{'pg-sort-ids':{code:'SELECT id, name FROM clients ORDER BY id;',status:'passed',count:2}},
  quiz:{[sorting.id]:checkpoint},progress:{
   [sorting.id]:{readLessonIds:sorting.lessons.map(lesson=>lesson.id),passedTasks:sorting.tasks.slice(0,options.incomplete?-1:sorting.tasks.length).map(task=>task.id),quizPassed:true,checkpointPercent:100},
   [intro.id]:{readLessonIds:[intro.lessons[0].id],passedTasks:intro.tasks.map(task=>task.id)},
  }};
 return {version:2,activeLevelId:'level-1',preferences:{lang,theme,sidebarCollapsed},levels:{'level-0':java,'level-1':sql}};
}
async function freshPage(browser,width,lang,options={}){
 const context=await browser.newContext({viewport:{width,height:850}});
 await context.addInitScript(([key,initial])=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(initial));},[key,profile(lang,options)]);
 const page=await context.newPage();
 return {page,close:()=>context.close()};
}
const saved=page=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);

test('Edge: explicit advance with incomplete Sorting practice stays in Sorting and can go straight to Functions', {
 skip:process.env.CHECK_SQL_MOBILE!=='1',timeout:40000
},async t=>{
 const site=await freshServer(t);
 const {chromium}=createRequire(import.meta.url)(process.env.SQL_MOBILE_PLAYWRIGHT||'playwright');
 const browser=await chromium.launch({chromiumSandbox:true,executablePath:process.env.SQL_MOBILE_CHROMIUM||undefined});
 t.after(()=>browser.close());
 const {page,close}=await freshPage(browser,390,'ru',{incomplete:true});
 await page.goto(site+'sql/sorting');
 const baseline=await saved(page);
 const nextLink=page.locator(next);
 await nextLink.click();
 await page.waitForURL('**#sql/sorting/practice/transition',{timeout:2500});
 await page.locator(handoff).waitFor();
 assert.equal(await page.locator(dialog+'[open]').count(),0);
 assert.equal(await page.locator(handoff+' a[href="#sql/functions"]').count(),1);
 assert.equal(await page.locator('[data-sql-next-module]').count(),0);
 assert.equal(await page.locator('.sql-module-tabs [aria-current]').getAttribute('href'),'#sql/sorting/practice');
 await page.locator('#main a[href="#sql/sorting/task/'+sorting.tasks.at(-1).id+'/transition"]').click();
 await page.locator('#sql-code').waitFor();
 assert.equal(await page.locator(handoff+' a[href="#sql/functions"]').count(),1);
 await page.locator('#main a[href="#sql/sorting/practice/transition"]').first().click();
 await page.locator(handoff).waitFor();
 await page.reload();await page.locator(handoff).waitFor();
 const intermediate=await saved(page);
 assert.deepEqual(intermediate.levels['level-1'],baseline.levels['level-1']);
 await page.locator(handoff+' a[href="#sql/functions"]').click();
 await page.waitForURL('**#sql/functions');
 await page.locator('[data-sql-module="postgresql-functions"]').waitFor();
 await page.goBack();await page.locator(handoff).waitFor();
 await page.goForward();await page.locator('[data-sql-module="postgresql-functions"]').waitFor();
 assert.deepEqual((await saved(page)).levels['level-0'],baseline.levels['level-0']);
 await close();
});

test('Edge: completed Sorting practice has localized keyboard-accessible Repeat/Skip without changing credit or direct routes',{
 skip:process.env.CHECK_SQL_MOBILE!=='1',timeout:55000
},async t=>{
 const site=await freshServer(t);
 const {chromium}=createRequire(import.meta.url)(process.env.SQL_MOBILE_PLAYWRIGHT||'playwright');
 const browser=await chromium.launch({chromiumSandbox:true,executablePath:process.env.SQL_MOBILE_CHROMIUM||undefined});
 t.after(()=>browser.close());
 for(const [width,lang,repeatText,skipText] of [[320,'ru','Повторить','Пропустить'],[390,'kk','Қайталау','Өткізу'],[1440,'en','Repeat','Skip']]){
  const {page,close}=await freshPage(browser,width,lang);
  await page.goto(site+'sql/sorting');
  await page.locator('[data-sql-module-credit="passed"]').waitFor();
  const before=await saved(page);
  const trigger=page.locator(next);
  await trigger.focus();await page.keyboard.press('Enter');
  const modal=page.locator(dialog+'[open]');
  await modal.waitFor({timeout:2500});
  assert.ok(await modal.getAttribute('aria-labelledby'));
  assert.equal(await modal.locator(repeat).innerText(),repeatText);
  assert.equal(await modal.locator(skip).innerText(),skipText);
  assert.equal(await page.evaluate(()=>document.activeElement?.dataset.sqlRepeat!==undefined),true);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  const box=await modal.boundingBox();assert.ok(box.x>=0&&box.x+box.width<=width+1);
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(()=>document.activeElement?.dataset.sqlSkip!==undefined),true);
  await page.keyboard.press('Escape');await modal.waitFor({state:'hidden'});
  assert.equal(await trigger.evaluate(e=>e===document.activeElement),true);
  assert.equal(page.url().split('#')[1],'sql/sorting');
  await trigger.focus();await page.keyboard.press('Enter');
  await modal.locator(repeat).press('Enter');
  await page.waitForURL('**#sql/sorting/practice/transition');
  await page.locator(handoff).waitFor();
  assert.deepEqual((await saved(page)).levels,before.levels);
  await page.goto(site+'sql/sorting');
  await trigger.click();await modal.locator(skip).click();
  await page.waitForURL('**#sql/functions');
  await page.locator('[data-sql-module="postgresql-functions"]').waitFor();
  assert.equal(await page.locator(dialog+'[open]').count(),0);
  await page.goto(site+'sql/sorting/practice');
  await page.locator('.sql-module-tabs [aria-current][href="#sql/sorting/practice"]').waitFor();
  assert.equal(await page.locator(handoff).count(),0);
  await page.goto(site+'sql/functions');await page.locator('[data-sql-module="postgresql-functions"]').waitFor();
  const after=await saved(page);
  assert.deepEqual(after.levels['level-1'].progress,before.levels['level-1'].progress);
  assert.deepEqual(after.levels['level-1'].drafts,before.levels['level-1'].drafts);
  assert.deepEqual(after.levels['level-1'].quiz,before.levels['level-1'].quiz);
  assert.deepEqual(after.levels['level-1'].output,before.levels['level-1'].output);
  if(width===390){
   await page.goto(site+'sql/sorting/checkpoint');
   await page.locator('[data-sql-attempt-result="passed"]').waitFor();
   await trigger.click();await modal.waitFor();
   await page.keyboard.press('Escape');await modal.waitFor({state:'hidden'});
   assert.equal(await page.locator('[data-sql-attempt-result="passed"]').count(),1);
   assert.deepEqual((await saved(page)).levels['level-1'].quiz,before.levels['level-1'].quiz);
  }
  assert.deepEqual(after.levels['level-0'],before.levels['level-0']);
  await close();
 }
});

test('Edge: prior modules apply the same deliberate flow; optional workshop remains optional and ungraded',{
 skip:process.env.CHECK_SQL_MOBILE!=='1',timeout:40000
},async t=>{
 const site=await freshServer(t);
 const {chromium}=createRequire(import.meta.url)(process.env.SQL_MOBILE_PLAYWRIGHT||'playwright');
 const browser=await chromium.launch({chromiumSandbox:true,executablePath:process.env.SQL_MOBILE_CHROMIUM||undefined});
 t.after(()=>browser.close());
 const {page,close}=await freshPage(browser,390,'en');
 await page.goto(site+'sql');
 await page.locator(next).click();
 await page.locator(dialog+'[open]').waitFor({timeout:2500});
 await page.locator(dialog+' '+skip).click();
 await page.locator('[data-sql-module="postgresql-intro"]').waitFor();
 const opt=page.locator('[data-sql-next-module] a[href="#sql/postgresql/practice"]');
 assert.match(await opt.innerText(),/optional/i);
 await page.locator(next).click();
 await page.waitForURL('**#sql/types');
 assert.equal(await page.locator(dialog+'[open]').count(),0);
 assert.equal((await saved(page)).levels['level-1'].progress[setup.id]?.manual,undefined);
 await page.goto(site+'sql/postgresql/practice');
 await page.locator('#sql-workshop-confirm').check();
 const before=await saved(page);
 await page.locator(next).click();
 const modal=page.locator(dialog+'[open]');await modal.waitFor();
 assert.match(await modal.innerText(),/optional.*self-check|self-check.*optional/is);
 await modal.locator(repeat).click();
 await page.locator(handoff).waitFor();
 assert.equal(await page.locator('#sql-workshop-confirm').isChecked(),true);
 assert.deepEqual((await saved(page)).levels['level-1'].progress,before.levels['level-1'].progress);
 await page.locator(handoff+' a[href="#sql/types"]').click();await page.waitForURL('**#sql/types');
 await page.goto(site+'transition/variables/operators');
 await page.locator('[data-module-transition]').waitFor();
 await close();
});
