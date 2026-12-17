import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
import test from 'node:test';
import {sqlCatalogue} from '../content/level-1/catalogue.mjs';
import {newLearnerState,createLearnerStore} from '../src/app/state.mjs';
import {makeDatabaseCourse} from '../src/components/database-course.mjs';
import {parsePortfolioBackup,portfolioBackupText} from '../src/progress/backup.mjs';

const [intro]=sqlCatalogue, m=intro.module, scope='level-1', key='java-core-v2',v1Key='java-core-v1';
const first=m.lessons[0].id,second=m.lessons[1].id,last=m.lessons.at(-1).id;
const markRecord={read:[1,7,7,0,99,-1,2.5,'retired-sql-lesson','2',null],readLessonIds:['prior-extra-id',last,last],
 passedTasks:m.tasks.map(t=>t.id),quizPassed:true,checkpointPercent:88,checkpointRevision:intro.marker,manual:true};
const q=m.checkpoint[0].id;
const {lang,theme,sidebarCollapsed,...space}=newLearnerState();
const legacyV1=' { "lang": "ru", "drafts": {} } ';
const makeSeed=()=>({version:2,activeLevelId:scope,preferences:{lang,theme,sidebarCollapsed},levels:{
 'level-0':{...structuredClone(space),progress:{start:{read:[2],passedTasks:['start-a'],quizPassed:true}},resume:'lesson/start/2'},
 [scope]:{...structuredClone(space),progress:{[m.id]:structuredClone(markRecord)},resume:'sql/lesson/'+last,
  drafts:{'db-list-clients':{code:'SELECT id FROM clients;',input:''}},lessonChecks:{'prior-sql-lesson':1},
  queue:{[q]:true},review:{[q]:{step:1,dueAt:1924992000000,topicId:m.id}},
  quiz:{[m.id]:{initial:[q],list:[q],index:0,pick:null,done:false,answers:{},stage:0,revision:intro.marker}}},
 'level-next':{progress:{start:{read:[4]}},runtime:{unknown:'opaque'}}
}});
const storeFor=records=>createLearnerStore({getItem:k=>records[k]??null,setItem:(k,v)=>{records[k]=v;}});
const creditIds=['prior-extra-id',last,first,'retired-sql-lesson','2'];

test('loads mixed V2 using historical positions while leaving all other learner fields and V1 intact',()=>{
 const seed=makeSeed(),records={[key]:JSON.stringify(seed),[v1Key]:legacyV1};
 const expected=structuredClone(seed);
 expected.levels[scope].progress[m.id].readLessonIds=creditIds;
 const store=storeFor(records);
 assert.deepEqual(store.snapshot(),expected);
 assert.equal(records[key],JSON.stringify(seed),'read-only open must not rewrite browser storage');
 assert.ok(store.save());
 assert.deepEqual(storeFor(records).snapshot(),expected);
 assert.equal(records[v1Key],legacyV1);
 assert.deepEqual(JSON.parse(records[key]).levels['level-0'],seed.levels['level-0']);
});

test('historic numeric reads follow stable lesson identities after reordering and cannot credit still-unread lessons',()=>{
 const sql=makeSeed().levels[scope],reordered={...m,lessons:[m.lessons[1],m.lessons[0],...m.lessons.slice(2)]};
 const node={innerHTML:'',querySelectorAll:()=>[],querySelector:()=>null};
 const location={hash:''};
 const studio=makeDatabaseCourse({...intro,module:reordered,document:{querySelector:()=>null},
  main:node,location,getState:()=>sql,persist(){},render(){},refreshRail(){},ui:(ru)=>ru,
  txt:x=>x?.ru??'',inline:x=>x?.ru??'',pageIntro:title=>title,goLink:(path,label)=>'<a href="#'+path+'">'+label+'</a>'});
 const open=id=>studio.open({path:'sql/lesson/'+id,sql:{view:'lesson',id}});
 open(first);assert.doesNotMatch(node.innerHTML,/id="sql-mark-read"/);
 open(last);assert.doesNotMatch(node.innerHTML,/id="sql-mark-read"/);
 open(second);assert.match(node.innerHTML,/id="sql-mark-read"/);
 assert.deepEqual(studio.overviewMetrics().lessons.map((l,i)=>l.read?reordered.lessons[i].id:null).filter(Boolean),[first,last]);
 assert.equal(studio.done(),false);
 assert.equal(studio.resumeWork('sql/lesson/'+second),'sql/lesson/'+second);
});

test('imports legacy V2, exports and restores stable marks without falsifying credit or losing unrelated state',()=>{
 const original=makeSeed(),old=structuredClone(original);
 delete old.levels[scope].progress[m.id].readLessonIds;
 old.levels[scope].progress[m.id].read=[7,1,8,0,2.5,null,'unpublished-sql-id'];
 const text=JSON.stringify({format:'java-core-progress',...old});
 const imported=storeFor({[v1Key]:legacyV1});
 assert.ok(imported.restorePortfolio(parsePortfolioBackup(text)));
 const marks=imported.forLevel(scope).progress[m.id];
 assert.deepEqual(marks.readLessonIds,[last,first,'unpublished-sql-id']);
 assert.deepEqual(marks.read,[7,1,8,0]);
 assert.equal(marks.quizPassed,true);
 const downloaded=portfolioBackupText(imported.snapshot());
 const again=storeFor({[v1Key]:legacyV1});
 assert.ok(again.restorePortfolio(parsePortfolioBackup(downloaded)));
 assert.deepEqual(again.snapshot(),imported.snapshot());
 assert.deepEqual(again.snapshot().levels['level-0'],original.levels['level-0']);
 assert.deepEqual(again.snapshot().levels['level-next'],original.levels['level-next']);
});

test('unknown future SQL IDs survive export and import but unsupported old positions do not migrate',()=>{
 const seed=makeSeed(),progress=seed.levels[scope].progress;
 progress['postgresql-future']={read:[1,2],readLessonIds:['next-topic','retired-topic']};
 progress['postgresql-sorting']={read:[0,8,99]};
 progress['postgresql-intro']={read:'broken',quizPassed:true};
 const store=storeFor({[key]:JSON.stringify(seed)}),loaded=store.snapshot().levels[scope].progress;
 assert.deepEqual(loaded['postgresql-future'],progress['postgresql-future']);
 assert.equal(loaded['postgresql-sorting'].readLessonIds,undefined);
 assert.deepEqual(loaded['postgresql-intro'],{read:'broken',quizPassed:true});
 const exported=parsePortfolioBackup(portfolioBackupText(store.snapshot())).levels[scope].progress;
 assert.deepEqual(exported['postgresql-future'],progress['postgresql-future']);
 assert.deepEqual(exported['postgresql-intro'],{quizPassed:true});
});

test('Edge: legacy identity, SQL backup preview, stable new marks and isolated Java remain usable at 320/390/1440',{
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
 for(const width of [320,390,1440]){
  const seed=makeSeed(),ctx=await browser.newContext({viewport:{width,height:850},acceptDownloads:true});
  // Use a real prior Java profile with established indexes, as the Java Overview itself has independent state.
  const {curriculum}=await import('../content/level-0/curriculum.mjs');
  for(const mod of curriculum)seed.levels['level-0'].progress['track-'+mod.id]={passedTasks:[],quizPassed:false,read:[]};
  await ctx.addInitScript(([key,seed,v1,value])=>{
   if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(seed));
   if(!localStorage.getItem(v1))localStorage.setItem(v1,value);
  },[key,seed,v1Key,legacyV1]);
  const page=await ctx.newPage();
  const read=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const base=address+'/#';
  await page.goto(base+'sql/progress');
  await page.locator('[data-sql-course="progress"]').waitFor({timeout:6000});
  const old=makeSeed(),before=old.levels[scope];
  before.progress[m.id].read=[1,7,7,0,99,-1];
  delete before.progress[m.id].readLessonIds;
  await page.locator('#backup-file').setInputFiles({name:'legacy-v2.json',mimeType:'application/json',
   buffer:Buffer.from(JSON.stringify({format:'java-core-progress',version:2,preferences:old.preferences,levels:{[scope]:before}}))});
  await page.locator('[data-backup-level="level-1"]').waitFor({timeout:5000});
  assert.equal((await read()).levels[scope].resume,seed.levels[scope].resume);
  await page.locator('#backup-confirm').check();await page.locator('#restore-backup').click();
  await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).levels['level-1'].progress['database-intro'].readLessonIds?.length===2,key);
  for(const id of [first,last,second]){
   await page.goto(base+'sql/lesson/'+id);await page.locator('[data-sql-lesson="'+id+'"]').waitFor();
   assert.equal(await page.locator('#sql-mark-read').count(),Number(id===second),id);
   if(id===second)await page.locator('#sql-mark-read').click();
  }
  await page.reload();await page.locator('[data-sql-lesson="'+second+'"]').waitFor();
  assert.equal(await page.locator('#sql-mark-read').count(),0);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,width);
  const saved=await read();
  assert.deepEqual(saved.levels[scope].progress[m.id].readLessonIds,[first,last,second]);
  assert.deepEqual(saved.levels[scope].progress[m.id].read,[1,7,7,0,99]);
  assert.equal(saved.levels[scope].progress[m.id].quizPassed,true);
  for(const fld of ['drafts','quiz','lessonChecks','review','queue'])assert.deepEqual(saved.levels[scope][fld],before[fld]);
  assert.deepEqual(saved.levels['level-0'],seed.levels['level-0']);
  assert.equal(await page.evaluate(k=>localStorage.getItem(k),v1Key),legacyV1);
  await page.goto(base+'sql/progress');await page.locator('[data-sql-course="progress"]').waitFor();
  const download=page.waitForEvent('download');
  await page.locator('#save-backup').click();
  const stream=await (await download).createReadStream(),parts=[];
  for await(const bytes of stream)parts.push(bytes);
  const backup=parsePortfolioBackup(Buffer.concat(parts).toString());
  assert.deepEqual(backup.levels[scope].progress[m.id].readLessonIds,[first,last,second]);
  await ctx.close();
 }
});
