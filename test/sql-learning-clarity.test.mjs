import assert from 'node:assert/strict';
import test from 'node:test';
import {spawn} from 'node:child_process';
import {createServer} from 'node:net';
import {createRequire} from 'node:module';
import {createSqlRequest,sqlRequest} from '../server/sql/api.mjs';
import {sqlCatalogue} from '../content/level-1/catalogue.mjs';
import {newLearnerState} from '../src/app/state.mjs';

const knownOutside="SELECT id, name FROM clients WHERE id = 102";
const invalidSyntax="SELECT id, name FROM clients WHERE name = 'Aida";
const plainUnknown="SELECT id FROM";
const equivalences=["SELECT id, name FROM clients WHERE name IN ('Aida','Miras')",
 "SELECT id, name FROM clients WHERE name = 'Aida' OR name = 'Miras'"];
const projection='pg-select-client-names',filter='pg-filter-in';
const outsideResult={status:'invalid',reason:'unsupported_clause'};
const syntaxResult={status:'syntax_error',reason:'unclosed_quote'};

test('only evidenced SQL rejections carry a review reason; rejected queries never run',async()=>{
 let ran=0;
 const exec=createSqlRequest(async()=>{ran++;return {status:'ok',sets:[[[102,'Aida']]]};});
 for(const mode of ['run','check']){
  assert.deepEqual(await exec({mode,task:projection,query:knownOutside}),outsideResult);
  assert.deepEqual(await exec({mode,task:filter,query:'SELECT id, name FROM clients ORDER BY id'}),outsideResult);
  assert.deepEqual(await exec({mode,task:filter,query:invalidSyntax}),syntaxResult);
  assert.deepEqual(await exec({mode,task:projection,query:plainUnknown}),{status:'syntax_error'});
  assert.deepEqual(await exec({mode,task:projection,query:'SELECT name FROM clients /* note'}),{status:'syntax_error',reason:'unclosed_comment'});
  assert.deepEqual(await exec({mode,task:projection,query:'SELECT name FROM clients WHERE'}),{status:'invalid'});
 }
 assert.equal(ran,0);
});

test('the IN exercise recommends the technique in three languages and specifies equivalent supported results',()=>{
 const task=sqlCatalogue.find(e=>e.root==='sql/filter').module.tasks.find(t=>t.id===filter);
 for(const lang of ['ru','kk','en'])assert.match(task.prompt[lang],/\bIN\b/);
 assert.match(task.prompt.ru,/эквивалентн/);
 assert.match(task.prompt.kk,/балама/);
 assert.match(task.prompt.en,/equivalent/);
 assert.doesNotMatch(task.prompt.en,/Use a list membership test\./);
});

test('PostgreSQL 18 confirms the recognized WHERE feature is valid and both admitted IN/OR solutions earn the same credit',{
 skip:process.env.CHECK_POSTGRES_SQL!=='1',timeout:30000
},async()=>{
 const allowed=await sqlRequest({mode:'run',task:filter,query:knownOutside});
 assert.equal(allowed.status,'ok');
 assert.deepEqual(allowed.columns,['id','name']);
 assert.equal(allowed.rows.length,1);
 assert.equal(allowed.rows[0][0],102);
 assert.deepEqual(await sqlRequest({mode:'run',task:projection,query:knownOutside}),outsideResult);
 for(const query of equivalences)assert.deepEqual(await sqlRequest({mode:'check',task:filter,query}),{status:'passed',count:2});
});

test('Edge: lesson/optional workshop/editor/checkpoint guide and feedback are separate in all three languages',{
 skip:process.env.CHECK_SQL_MOBILE!=='1',timeout:90000
},async t=>{
 const {chromium}=createRequire(import.meta.url)(process.env.SQL_MOBILE_PLAYWRIGHT||'playwright');
 // The live origin check uses the configured port: choose an unused loopback
 // port, then give both the server and browser the same concrete origin.
 const listener=createServer();
 await new Promise((resolve,reject)=>{listener.once('error',reject);listener.listen(0,'127.0.0.1',resolve);});
 const port=String(listener.address().port);
 await new Promise((resolve,reject)=>listener.close(error=>error?reject(error):resolve()));
 const proc=spawn(process.execPath,['server.mjs'],{cwd:new URL('../',import.meta.url),env:{...process.env,PORT:port},stdio:['ignore','pipe','pipe']});
 t.after(()=>proc.kill());
 const address=await new Promise((resolve,reject)=>{
  let data='';proc.stdout.on('data',s=>{data+=s;const hit=data.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];if(hit)resolve(hit);});
  proc.once('error',reject);proc.once('exit',code=>reject(Error('preview exited '+code)));
 });
 const browser=await chromium.launch({headless:true,chromiumSandbox:true,executablePath:process.env.SQL_MOBILE_CHROMIUM||undefined});
 t.after(()=>browser.close());
 const {lang,theme,sidebarCollapsed,...space}=newLearnerState(),key='java-core-v2';
 const intro=sqlCatalogue.find(e=>e.root==='sql/postgresql').module;
 const manualStatus={readLessonIds:intro.lessons.map(l=>l.id),passedTasks:[],quizPassed:true,checkpointPercent:100};
 const seed={version:2,activeLevelId:'level-1',preferences:{lang,theme,sidebarCollapsed},levels:{
  'level-0':{...structuredClone(space),resume:'lesson/start/2',drafts:{'start-a':{code:'// preserve',input:''}}},
  'level-1':{...structuredClone(space),progress:{[intro.id]:manualStatus}}}};
 const labels={
  ru:{optional:'Необязательный локальный практикум',grade:'Проверяемая задача в редакторе',read:'Прочитанный урок',checkpoint:'Контроль знаний',
   outside:'Конструкция доступна в PostgreSQL',syntax:'Не закрыта кавычка',unknown:'Корректность в PostgreSQL не проверялась'},
  kk:{optional:'Міндетті емес жергілікті практикум',grade:'Редактордағы тексерілетін есеп',read:'Оқылған сабақ',checkpoint:'Білімді тексеру',
   outside:'Бұл құрылым PostgreSQL-де бар',syntax:'Тырнақша жабылмаған',unknown:'PostgreSQL-де дұрыстығы тексерілген жоқ'},
  en:{optional:'Optional local workshop',grade:'Graded editor exercise',read:'Lesson marked as read',checkpoint:'Checkpoint',
   outside:'PostgreSQL supports this clause',syntax:'A quotation mark is not closed',unknown:'Validity in PostgreSQL was not checked'}
 };
 for(const [width,lang] of [[320,'ru'],[390,'kk'],[1440,'en']]){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  await ctx.addInitScript(([key,seed,lang])=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({...seed,preferences:{...seed.preferences,lang}}));},[key,seed,lang]);
  const page=await ctx.newPage(),base=address+'/#',words=labels[lang];
  const assertGuide=async path=>{
   await page.goto(base+path);const guide=page.locator('[data-sql-credit-guide]');await guide.waitFor({timeout:5000});
   const texts=await guide.innerText();
   for(const part of ['read','grade','optional','checkpoint'])assert.ok(texts.includes(words[part]),lang+' '+part);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,width);
  };
  for(const path of ['sql/program','sql/course/practice','sql/progress','sql/postgresql'])await assertGuide(path);
  if(lang==='ru'){
   const picker=page.locator('#course-level-picker');
   assert.equal(await picker.locator('[data-select-level="level-1"] small').textContent(),'Пилот · модулей: '+sqlCatalogue.length);
  }
  await page.goto(base+'sql/postgresql/practice');
  const manual=page.locator('#sql-workshop-confirm');
  await manual.waitFor();assert.equal(await manual.isChecked(),false);
  await manual.check();await page.goto(base+'sql/postgresql');
  assert.equal(await page.locator('[data-sql-module-credit="passed"]').count(),1);
  await page.goto(base+'sql/postgresql/practice');await page.locator('#sql-workshop-confirm').uncheck();
  const snapshot=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  assert.equal(snapshot.levels['level-1'].progress[intro.id].quizPassed,true);
  assert.equal(snapshot.levels['level-1'].progress[intro.id].manual,false);
  assert.deepEqual(snapshot.levels['level-0'].drafts,seed.levels['level-0'].drafts);
  for(const [task,query,kind] of [[projection,knownOutside,'outside'],[filter,invalidSyntax,'syntax'],[projection,plainUnknown,'unknown']]){
   const path=task===projection?'sql/select':'sql/filter';
   await page.goto(base+path+'/task/'+task);await page.locator('#sql-code').fill(query);
   const request=page.waitForResponse(r=>r.url()===address+'/api/sql/run',{timeout:6000});
   await page.locator('#sql-run').click();
   const result=await (await request).json();
   assert.deepEqual(result,kind==='outside'?outsideResult:kind==='syntax'?syntaxResult:{status:'syntax_error'});
   await page.locator('#sql-result p').filter({hasText:words[kind]}).waitFor({timeout:6000});
   assert.doesNotMatch(await page.locator('#sql-result').innerText(),/correct in PostgreSQL/i);
  }
  await ctx.close();
 }
});
