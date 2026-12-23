import assert from 'node:assert/strict';
import test from 'node:test';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
import {sqlCatalogue} from '../content/level-1/catalogue.mjs';
import {newLearnerState} from '../src/app/state.mjs';

const navSql=['route','sql/program','sql/course/practice','sql/progress'];
const navJava=['route','syllabus','practice','progress'];
const sortLesson='sql/sorting/lesson/stable-pages';
const {lang,theme,sidebarCollapsed,...space}=newLearnerState();
const initial={version:2,activeLevelId:'level-0',preferences:{lang,theme,sidebarCollapsed},levels:{
 'level-0':{...space,resume:'lesson/start/2',drafts:{'start-a':{code:'// retained',input:''}}},
 'level-1':{...space,resume:sortLesson},
}};
const finished=Object.fromEntries(sqlCatalogue.map(({module,order})=>[module.id,{
 // Modules 01–06 had a numbered release; all newer modules started with stable IDs.
 ...(order>=7?{readLessonIds:module.lessons.map(lesson=>lesson.id)}:
  {read:module.lessons.map((_,i)=>i+1)}),
 passedTasks:module.tasks.map(t=>t.id),quizPassed:true
}]));
const key='java-core-v2';

test('SQL section URLs retain course context and never overwrite the exact learner resume',async()=>{
 const nodes=new Map(),events={};
 const node=name=>nodes.get(name)??nodes.set(name,{
  innerHTML:'',textContent:'',value:'',dataset:{},events:{},classList:{toggle(){},add(){}},
  setAttribute(){},focus(){},remove(){},querySelector(){return null;},querySelectorAll(){return [];},
  addEventListener(k,fn){this.events[k]=fn;},
 }).get(name);
 const records={[key]:JSON.stringify(initial)};
 const history={state:null,replaceState(next){this.state=next;}};
 globalThis.document={documentElement:node('html'),body:node('body'),querySelector:node};
 globalThis.location={hash:'#'+sortLesson};
 globalThis.window={history,addEventListener:(k,fn)=>{events[k]=fn;},scrollTo(){}};
 globalThis.localStorage={getItem:k=>records[k]??null,setItem:(k,v)=>{records[k]=v;}};
 const saved=()=>JSON.parse(records[key]);
 const links=()=>[...node('#nav').innerHTML.matchAll(/href="#([^"]+)"/g)].map(m=>m[1]);
 const main=()=>node('#main').innerHTML;
 const go=(path,entry=null)=>{location.hash='#'+path;history.state=entry;events.hashchange();return main();};
 await import('../app.mjs?sql-navigation-context');
 assert.deepEqual(links(),navSql);
 assert.match(node('#sidebar').innerHTML,/<div class="rail-desktop">[\s\S]+?<strong>SQL \/ PostgreSQL<\/strong>/);
 assert.match(node('#sidebar').innerHTML,/data-rail-level="level-1" open/);
 assert.doesNotMatch(node('#sidebar').innerHTML,/data-rail-level="level-0" open/);
 for(const [view,path] of ['syllabus','practice','progress'].map((view,i)=>[view,navSql[i+1]])){
  assert.match(go(path),new RegExp('data-sql-course="'+view+'"'));
  assert.match(node('#nav').innerHTML,new RegExp('href="#'+path+'" aria-current="page"'));
  assert.equal(saved().activeLevelId,'level-1');
  assert.equal(saved().levels['level-1'].resume,sortLesson);
  assert.equal(saved().levels['level-0'].resume,'lesson/start/2');
 }
 assert.match(go('route'),/data-course-level="level-1"/);
 assert.match(main(),/href="#setup"/);
 assert.equal((main().match(/class="course-hero"/g)||[]).length,1);
 assert.match(main(),new RegExp('href="#'+sortLesson+'"'));
 assert.match(go('route',{overviewLevel:'level-0'}),/data-course-level="level-0"/);
 assert.equal(saved().activeLevelId,'level-1');
 assert.deepEqual(links(),navJava);
 assert.match(go('sql/lesson/first-select'),/data-sql-lesson/);
 assert.deepEqual(links(),navSql);
 assert.match(go('sql/practice'),/href="#sql\/practice" aria-current="page"/);
 assert.match(go('progress'),/data-progress-track/);
 assert.deepEqual(links(),navJava);
 assert.match(go('lesson/start/2'),/data-lesson|Java/);
 assert.deepEqual(saved().levels['level-0'].drafts,initial.levels['level-0'].drafts);
});

test('finishing currently published SQL shows honest progress instead of restarting module 01',async()=>{
 const previous=JSON.parse(localStorage.getItem(key));
 previous.activeLevelId='level-1';
 previous.levels['level-1'].progress=finished;
 previous.levels['level-1'].resume='sql/lesson/first-select';
 localStorage.setItem(key,JSON.stringify(previous));
 location.hash='#sql/progress';window.history.state=null;
 await import('../app.mjs?sql-published-finished');
 const get=selector=>document.querySelector(selector).innerHTML;
 assert.match(get('#main'),/data-sql-published-complete/);
 assert.match(get('#main'),/Все опубликованные модули Level 1 зачтены/);
 assert.doesNotMatch(get('#main'),/Level 1 зачтён/);
 assert.match(get('#main'),/href="#sql\/program"/);
 for(const [lang,expected] of [['kk','Жарияланған Level 1 модульдерінің бәрі аяқталды'],['en','All published Level 1 modules are passed'],['ru','Все опубликованные модули Level 1 зачтены']]){
  document.querySelector('#language-select').events.change({target:{value:lang}});
  assert.ok(get('#main').includes(expected),lang);
 }
 location.hash='#'+sqlCatalogue.at(-1).root;
 await import('../app.mjs?sql-published-last-module');
 assert.match(get('#main'),/data-sql-published-complete[\s\S]*href="#sql\/progress"/);
 const before=JSON.parse(localStorage.getItem(key));
 location.hash='#route';
 // Rendering through a new page also exercises the direct reload path.
 await import('../app.mjs?sql-published-overview');
 const note=get('#main').match(/<div class="overview-sql-note"[\s\S]*?<\/div>/)?.[0]??'';
 assert.match(note,/Все опубликованные модули Level 1 зачтены/);
 assert.match(note,/href="#sql\/progress"/);
 assert.doesNotMatch(note,/href="#sql(?:\/lesson[^"]*)?"/);
 const after=JSON.parse(localStorage.getItem(key));
 assert.deepEqual(after.levels,before.levels);
});

test('Edge: SQL section reload and history preserve context; independent accordion toggles remain keyboard operable', {
 skip:process.env.CHECK_SQL_MOBILE!=='1', timeout:90000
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
 for(const width of [320,390,1440]){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  await ctx.addInitScript(([key,data])=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(data));},[key,initial]);
  const page=await ctx.newPage();
  const wide=width===1440;
  await page.goto(address+'/#'+sortLesson);
  const groupSel=wide?'.rail-desktop':'.mobile-contents';
  const groups=page.locator(groupSel+' [data-rail-level]');
  if(!wide){
   const contents=page.locator('.mobile-contents');
   assert.equal(await contents.evaluate(e=>e.open),false);
   await contents.locator(':scope > summary').press('Enter');
  }
  assert.deepEqual(await groups.evaluateAll(nodes=>nodes.map(n=>[n.dataset.railLevel,n.open])),[['level-1',true],['level-0',false]],width);
  await groups.nth(0).locator('summary').press('Space');
  await groups.nth(1).locator('summary').press('Enter');
  assert.deepEqual(await groups.evaluateAll(nodes=>nodes.map(n=>n.open)),[false,true],width);
  const section=async (path,name)=>{
   await page.locator('#nav a[href="#'+path+'"]').click();
   await page.waitForURL('**#'+path);
   await page.locator('#main [data-sql-course="'+name+'"]').waitFor();
   assert.deepEqual(await groups.evaluateAll(nodes=>nodes.map(n=>n.open)),[false,true],width);
   assert.equal(await page.locator('#nav [aria-current]').getAttribute('href'),'#'+path);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,width);
  };
  await section(navSql[1],'syllabus');await section(navSql[2],'practice');
  await page.reload();await page.locator('[data-sql-course="practice"]').waitFor();
  await section(navSql[3],'progress');
  await page.reload();await page.locator('[data-sql-course="progress"]').waitFor();
  assert.deepEqual(await groups.evaluateAll(nodes=>nodes.map(n=>n.open)),[false,true],width);
  await page.goBack();await page.waitForURL('**#sql/course/practice');
  await page.locator('[data-sql-course="practice"]').waitFor();
  await page.goForward();await page.waitForURL('**#sql/progress');
  await page.locator('[data-sql-course="progress"]').waitFor();
  for(const [id,title] of [['kk','SQL ілгерілеуі'],['en','SQL progress']]){
   if(wide)await page.locator('#languages [data-lang="'+id+'"]').click();
   else await page.locator('#language-select').selectOption(id);
   assert.equal(await page.locator('#main h1').textContent(),title);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,width);
  }
  await page.locator('#nav a[href="#route"]').click();
  await page.locator('.overview-sql-note a').click();
  await page.waitForURL('**#'+sortLesson);
  const stored=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
  assert.equal(stored.levels['level-0'].resume,'lesson/start/2');
  assert.equal(stored.levels['level-1'].resume,sortLesson);
  await ctx.close();
 }
});
