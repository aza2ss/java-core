import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
import {test} from 'node:test';
import {newLearnerState} from '../src/app/state.mjs';

const key='java-core-mobile-contents-v1';
const tocSelector='#sidebar .mobile-contents';
const paths={
 task:'#sql/sorting/task/pg-sort-ids',
 lesson:'#sql/sorting/lesson/stable-pages',
 sources:'#sql/sorting/sources'
};
const javaDraft={code:'// prior Java draft',input:'Ada'};
const javaProgress={read:[1],passedTasks:[],quizPassed:false,manual:false};
const {lang,theme,sidebarCollapsed,...blank}=newLearnerState();
const seed=JSON.stringify({version:2,activeLevelId:'level-0',preferences:{lang,theme,sidebarCollapsed},levels:{
 'level-0':{...blank,resume:'lesson/start/2',progress:{start:javaProgress},drafts:{'start-b':javaDraft}}
}});

const makeNode=()=>({
 innerHTML:'',textContent:'',value:'',checked:false,dataset:{},events:{},classList:{add(){},toggle(){}},
 focus(){},setAttribute(){},querySelector(){return null;},querySelectorAll(){return [];},
 addEventListener(name,fn){this.events[name]=fn;}
});
test('SQL mobile contents remembers deliberate toggles across routes without changing Java records',async()=>{
 const nodes=new Map(), records={'java-core-v2':seed}, view={};
 let toc, sessionWritable=true;
 const get=k=>nodes.get(k)??nodes.set(k,makeNode()).get(k), rail=get('#sidebar');
 Object.defineProperty(rail,'innerHTML',{get:()=>rail.html,set:html=>{
  rail.html=html;
  const open=/<details class="mobile-contents" open>/.test(html);
  const summary={focus(){document.activeElement=this;}};
  toc={...makeNode(),open,querySelector:s=>s==='summary'?summary:null};
 }});
 rail.querySelector=s=>s==='.mobile-contents'?toc:null;
 globalThis.document={documentElement:get('html'),body:get('body'),querySelector:get};
 globalThis.window={addEventListener:(name,fn)=>view[name]=fn,scrollTo(){}};
 globalThis.location={hash:paths.task};
 globalThis.localStorage={getItem:k=>records[k]??null,setItem:(k,v)=>records[k]=v};
 const tab={};
 globalThis.sessionStorage={getItem:k=>tab[k]??null,setItem:(k,v)=>{
  if(!sessionWritable)throw Error('storage disabled');
  tab[k]=v;
 }};
 await import('../app.mjs?sql-mobile-toc');
 assert.equal(toc.open,false);
 assert.match(rail.html,/data-rail-level="level-0"/);
 assert.match(rail.html,/data-rail-level="level-1" open/);
 assert.match(rail.html,/href="#sql\/sorting\/sources"/);
 const go=path=>{location.hash=path;view.hashchange();};
 const toggle=value=>{toc.open=value;toc.events.toggle();};
 toggle(true);
 assert.equal(tab[key],'open');
 const oldToc=toc;
 go(paths.lesson);
 assert.equal(toc.open,true);
 toc.querySelector('summary').focus();
 go(paths.lesson);
 assert.equal(document.activeElement,toc.querySelector('summary'));
 // A delayed event from an earlier DOM node must not undo this choice.
 toc.open=false;
 go(paths.sources);
 oldToc.events.toggle();
 assert.equal(tab[key],'closed');
 go(paths.sources);
 assert.equal(toc.open,false);
 sessionWritable=false;
 toggle(true);
 go(paths.lesson);
 assert.equal(toc.open,true);
 assert.deepEqual(JSON.parse(records['java-core-v2']).levels['level-0'].drafts['start-b'],javaDraft);
 assert.deepEqual(JSON.parse(records['java-core-v2']).levels['level-0'].progress.start,javaProgress);
 assert.equal(Object.hasOwn(records,key),false);
});

test('Chromium: SQL deep routes are reachable at 320/390px and desktop navigation is intact', {
 skip:process.env.CHECK_SQL_MOBILE!=='1',timeout:90000
},async t=>{
 const {chromium}=createRequire(import.meta.url)(process.env.SQL_MOBILE_PLAYWRIGHT||'playwright');
 const proc=spawn(process.execPath,['server.mjs'],{cwd:new URL('../',import.meta.url),env:{...process.env,PORT:'0'},stdio:['ignore','pipe','pipe']});
 t.after(()=>proc.kill());
 const base=await new Promise((resolve,reject)=>{
  let data='';
  proc.stdout.on('data',chunk=>{
   data+=chunk;const url=data.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
   if(url)resolve(url);
  });
  proc.once('error',reject);
  proc.once('exit',code=>reject(Error('preview exited '+code)));
 });
 const browser=await chromium.launch({headless:true,executablePath:process.env.SQL_MOBILE_CHROMIUM||undefined,chromiumSandbox:true});
 t.after(()=>browser.close());
 const contexts=[],metrics=[];
 for(const width of [320,390,1440]){
  const context=await browser.newContext({viewport:{width,height:850}});
  contexts.push(context);
  await context.addInitScript(data=>{if(!localStorage.getItem('java-core-v2'))localStorage.setItem('java-core-v2',data);},seed);
  const page=await context.newPage();
  await page.goto(base+paths.task);
  await page.locator('#sql-code').waitFor();
  const measure=()=>page.evaluate((selector)=>{
   const toc=document.querySelector(selector),body=toc.querySelector('.mobile-contents-body');
   const top=s=>Math.round(document.querySelector(s).getBoundingClientRect().top+scrollY);
   return {width:innerWidth,mainY:top('#main'),editorY:top('#sql-code'),overflow:document.documentElement.scrollWidth>innerWidth,
    open:toc.open,bodyHeight:Math.round(body.getBoundingClientRect().height),
    firstGroup:body.querySelector('[data-rail-level]').dataset.railLevel,
    desktop:getComputedStyle(document.querySelector('.rail-desktop')).display!=='none'};
  },tocSelector);
  const collapsed=await measure();
  let opened;
  if(width<800){
   const summary=page.locator(tocSelector+' > summary');
   await summary.press('Enter');
   await page.waitForFunction(k=>sessionStorage.getItem(k)==='open',key);
   opened=await measure();
   await summary.press('Space');
   await page.waitForFunction(k=>sessionStorage.getItem(k)==='closed',key);
  }
  metrics.push({collapsed,opened});
 }
 t.diagnostic(JSON.stringify(metrics));
 for(const {collapsed:m,opened} of metrics){
  assert.equal(m.overflow,false,m.width);
  assert.equal(m.open,false,m.width);
  assert.equal(m.desktop,m.width===1440,m.width);
  assert.ok(m.mainY<300,m.width+' content starts at '+m.mainY);
  if(opened){
   assert.equal(opened.open,true,m.width);
   assert.equal(opened.overflow,false,m.width);
   assert.equal(opened.firstGroup,'level-1',m.width);
   assert.ok(opened.bodyHeight>0&&opened.bodyHeight<=352,m.width+' open TOC body height '+opened.bodyHeight);
   assert.ok(opened.mainY>m.mainY&&opened.mainY-m.mainY<=370,m.width+' main displacement');
   assert.ok(opened.editorY>m.editorY&&opened.editorY-m.editorY<=370,m.width+' editor displacement');
  }
 }
 const page=contexts[1].pages()[0];
 const toc=page.locator(tocSelector),summary=toc.locator('summary').first();
 await summary.focus();
 await page.keyboard.press('Enter');
 await page.waitForFunction(key=>sessionStorage.getItem(key)==='open',key);
 assert.equal(await summary.evaluate(node=>document.activeElement===node),true);
 const source=toc.locator('a[href="#sql/sorting/sources"]');
 await source.focus();
 await page.keyboard.press('Enter');
 await page.waitForURL('**'+paths.sources);
 await page.locator('#main .sources-list').waitFor();
 assert.equal(await toc.evaluate(x=>x.open),true);
 await page.reload();
 assert.equal(await toc.evaluate(x=>x.open),true);
 await page.goBack();
 await page.locator('#sql-code').waitFor();
 assert.equal(await toc.evaluate(x=>x.open),true);
 await summary.focus();
 await page.keyboard.press('Space');
 await page.waitForFunction(key=>sessionStorage.getItem(key)==='closed',key);
 assert.equal(await summary.evaluate(node=>document.activeElement===node),true);
 await page.reload();
 assert.equal(await toc.evaluate(x=>x.open),false);
 await page.goto(base+paths.lesson);
 assert.equal(await toc.evaluate(x=>x.open),false);
 await page.goto(base+'#route/sql');
 assert.equal(await page.locator('.course-hero').count(),1);
 assert.equal(await page.locator('.overview-sql-note').count(),1);
 const old=await page.evaluate(()=>JSON.parse(localStorage.getItem('java-core-v2')).levels['level-0']);
 assert.deepEqual(old.drafts['start-b'],javaDraft);
 assert.deepEqual(old.progress.start,javaProgress);
 const desktop=contexts[2].pages()[0];
 assert.equal(await desktop.locator('.rail-desktop [data-rail-level="level-0"]').count(),1);
 assert.equal(await desktop.locator('.rail-desktop [data-rail-level="level-1"][open]').count(),1);
 await desktop.locator('.rail-desktop a[href="#sql/sorting/lesson/stable-pages"]').click();
 await desktop.waitForURL('**'+paths.lesson);
 // Long account and history options must fit the card, even while the prediction is disabled.
 const {postgresqlCrud}=await import('../content/level-1/crud.mjs');
 for(const context of contexts){
  const page=context.pages()[0],width=page.viewportSize().width;
  for(const task of postgresqlCrud.tasks){
   await page.goto(base+'/#sql/crud/task/'+task.id);
   const form=page.locator('[data-sql-task="'+task.id+'"] [data-crud-form]');
   await form.waitFor();
   const bounds=await form.evaluate(node=>{
    const box=node.getBoundingClientRect();
    const fields=[...node.querySelectorAll('select')].map(el=>el.getBoundingClientRect());
    return {width:document.documentElement.scrollWidth,count:fields.length,
     inside:fields.every(r=>r.left>=box.left-1&&r.right<=box.right+1&&r.height>=44)};
   });
   assert.equal(bounds.width,width,task.id+' at '+width+'px');
   assert.equal(bounds.count,task.fields.length);
   assert.ok(bounds.inside,task.id+' controls at '+width+'px');
   if(task.id==='m16-batch'){
    const plan=task.fields.filter(f=>f.phase==='plan');
    for(const f of plan)await form.locator('[data-crud-field="'+f.id+'"]').selectOption(task.solutions[0][f.id]);
    await form.locator('[data-crud-preview]').press('Enter');
    const status=page.locator('[data-simulation-status]');
    await status.waitFor();
    assert.ok(await status.evaluate(el=>el===document.activeElement&&
     Boolean(el.compareDocumentPosition(document.querySelector('[data-crud-prediction]'))&Node.DOCUMENT_POSITION_FOLLOWING)),
    'Preview must precede the prediction in keyboard order');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
   }
  }
 }
 const narrow=contexts[0].pages()[0];
 await narrow.goto(base+'/#sql/transactions/task/pg-tx-design');
 const receipt=narrow.locator('[data-schema-field="receipt"]');
 const shortHeight=await receipt.evaluate(el=>el.offsetHeight);
 await receipt.selectOption('reconcile');
 await narrow.reload();
 assert.equal(await receipt.inputValue(),'reconcile');
 assert.match(await receipt.locator('option:checked').innerText(),/ref/);
 if(await narrow.evaluate(()=>CSS.supports('appearance','base-select'))){
  assert.ok(await receipt.evaluate(el=>el.offsetHeight)>shortHeight,'Long restored answers must wrap at 320px');
 }
 assert.equal(await narrow.evaluate(()=>document.documentElement.scrollWidth),320);
 await receipt.press('Tab');
 assert.equal(await narrow.evaluate(()=>document.activeElement.dataset.schemaField),'proof');
 for(const lang of ['ru','kk','en']){
  await narrow.locator('#language-select').selectOption(lang);
  for(const id of ['git-advanced-t01','git-advanced-t03','git-advanced-t06']){
   await narrow.goto(base+'/#sql/advanced-git/task/'+id);
   const group=narrow.locator('[data-sql-task="'+id+'"] [data-advanced-git-actions]');
   await group.waitFor();
   const fits=await group.evaluate(node=>{
    const box=node.getBoundingClientRect(),actions=[...node.querySelectorAll('button')];
    return actions.length>0&&document.documentElement.scrollWidth<=innerWidth&&actions.every(button=>{
     const r=button.getBoundingClientRect();
     return r.left>=box.left-1&&r.right<=box.right+1&&r.height>=44&&button.scrollWidth<=button.clientWidth+1;
    });
   });
   assert.ok(fits,id+' actions must fit at 320px in '+lang);
  }
  await narrow.goto(base+'/#sql/teamwork/task/tw-hotfix');
  const delivery=narrow.locator('[data-teamwork-field="delivery"]');
  await delivery.selectOption('');
  const emptyHeight=await delivery.evaluate(el=>el.offsetHeight);
  await delivery.selectOption('expected');
  await narrow.reload();
  assert.equal(await delivery.inputValue(),'expected');
  if(await narrow.evaluate(()=>CSS.supports('appearance','base-select'))){
   assert.ok(await delivery.evaluate(el=>el.offsetHeight)>emptyHeight,'Hotfix decisions must wrap in '+lang);
  }
  assert.equal(await narrow.evaluate(()=>document.documentElement.scrollWidth),320);
 }
 const draftText='\n<example> — тексеру\nreview';
 for(const [path,selector] of [['advanced-git/task/git-advanced-t01','[data-advanced-git-notes]'],
  ['teamwork/task/tw-hotfix','[data-teamwork-notes]']]){
  await narrow.goto(base+'/#sql/'+path);
  const note=narrow.locator(selector);
  await note.fill(draftText);
  await narrow.reload();
  assert.equal(await note.inputValue(),draftText,path+' restored draft');
  const language=narrow.locator('#language-select');
  const nextLanguage=(await language.inputValue())==='kk'?'ru':'kk';
  await language.selectOption(nextLanguage);
  assert.equal(await narrow.locator('html').getAttribute('lang'),nextLanguage);
  assert.equal(await note.inputValue(),draftText,path+' translated draft');
  assert.equal(await narrow.locator('example').count(),0);
 }
 for(const context of contexts)await context.close();
});
