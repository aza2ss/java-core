import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {modules} from '../course-runtime.mjs';
import {curriculum} from '../content/level-0/curriculum.mjs';
import {workbook} from '../workbook.mjs';
import {parseBackup} from '../src/progress/backup.mjs';

async function boundary(path){
 let loaded;
 try{loaded=await import(path);}catch(error){if(error.code!=='ERR_MODULE_NOT_FOUND')throw error;}
 assert.ok(loaded,'boundary is not implemented: '+path);
 return loaded;
}
test('the old key stays byte-identical, scoped writes require the v2 key, and an unreadable profile is not replaced',async()=>{
 const {createLearnerStore,STORAGE_KEY,LEGACY_STORAGE_KEY}=await boundary('../src/app/state.mjs');
 assert.equal(LEGACY_STORAGE_KEY,'java-core-v1');assert.equal(STORAGE_KEY,'java-core-v2');
 const records={[LEGACY_STORAGE_KEY]:'not JSON'};let writes=0;
 const storage=()=>({getItem:key=>records[key]??null,setItem:(key,v)=>{assert.equal(key,STORAGE_KEY);writes++;records[key]=v;}});
 const corrupt=createLearnerStore(storage);
 assert.equal(corrupt.problem,'unreadable');assert.equal(corrupt.save(),false);
 assert.equal(records[LEGACY_STORAGE_KEY],'not JSON');assert.equal(writes,0);
 const original=JSON.stringify({lang:'kk',historicalMetadata:true,progress:{flow:{passedTasks:['flow-a']}}});
 records[LEGACY_STORAGE_KEY]=original;
 const loaded=createLearnerStore(storage);
 assert.equal(loaded.state.lang,'kk');assert.equal(loaded.state.theme,'light');
 assert.equal(loaded.save(),true);
 assert.equal(JSON.parse(records[STORAGE_KEY]).levels['level-0'].historicalMetadata,true);
 assert.equal(records[LEGACY_STORAGE_KEY],original);
});
test('a previously exported v1 backup replaces existing learner state only after successful storage',async()=>{
 const {createLearnerStore}=await boundary('../src/app/state.mjs');
 const backup=parseBackup(readFileSync(new URL('./fixtures/backup-export-2128f87.json',import.meta.url),'utf8'));
 const original=JSON.stringify({drafts:{'start-a':{code:'// latest',input:''}}});
 const records={'java-core-v1':original};let blocked=false;
 const store=createLearnerStore(()=>({getItem:key=>records[key]??null,setItem:(key,v)=>{if(blocked)throw new Error('quota');records[key]=v;}}));
 blocked=true;
 const before=records['java-core-v2'];
 assert.equal(store.replace(backup),false);
 assert.equal(records['java-core-v2'],before);
 assert.equal(store.problem,'unavailable');
 assert.equal(store.state.drafts['start-a'].code,'// latest');
 assert.equal(records['java-core-v1'],original);
 blocked=false;
 assert.equal(store.replace(backup),true);
 assert.deepEqual(store.state.progress.flow.passedTasks,['flow-a']);
 assert.match(store.state.drafts['flow-a'].code,/Сақталған нобай/);
 assert.deepEqual(store.state.quiz.start.initial,['start-0']);
 assert.equal(store.problem,'');
});
const transitionTasks=m=>m.id==='variables'?[{id:'start-b'}]:[];
test('the pure hash router preserves scroll entry keys, existing deep links, and source-scoped transitions',async()=>{
 const {createCourseRouter}=await boundary('../src/app/router.mjs');
 const lookup=createCourseRouter({curriculum,modules,workbook,transitionTasks});
 const cases=[
  ['', 'route','home','route'],['#track/variables','module','course','syllabus'],
  ['#track/variables/assignment','lesson','reading','syllabus'],['#lesson/start/1','legacy-lesson','reading','syllabus'],
  ['#start','legacy-module','course','syllabus'],
  ['#transition/variables/operators','transition','course','practice'],
  ['#transition/variables/operators/repeat/start-b','transition','lab','practice'],
  ['#task/start-b','exercise','lab','practice'],['#quiz/final','quiz','course','progress'],
  ['#banking/50','banking','course','banking/50'],['#extension/streams','extension','course','syllabus'],
  ['#progress','progress','course','progress'],['#setup','setup','setup','setup'],['#levels','levels','course','levels'],
  ['#level-1','unknown','course','level-1']
 ];
 for(const [hash,kind,view,nav] of cases){
  const route=lookup.resolve(hash);
  assert.deepEqual([route.kind,route.view,route.nav],[kind,view,nav],hash);
 }
 assert.equal(lookup.resolve('#banking/50').stage,14);
 assert.equal(lookup.resolve('#transition/variables/operators/repeat/start-b').bridge.task.id,'start-b');
 assert.equal(lookup.resolve('#transition/variables/operators/flow-b').kind,'unknown');
 assert.equal(lookup.resolve('#transition/variables/loops').kind,'unknown');
 assert.equal(lookup.resolve('#track/variables/retired').kind,'module');
});
test('bootstrap owns hashchange without taking a dependency on course content or progress format',async()=>{
 const {createBrowserShell}=await boundary('../src/app/bootstrap.mjs');
 const handlers={}, calls=[], noOp=()=>{};
 const heading={classList:{add(c){calls.push(c);}},focus(){calls.push('focused');}};
 const main={querySelector:()=>heading,focus:noOp}, skip={};
 const doc={querySelector:s=>s==='#main'?main:s==='.skip'?skip:null};
 const win={addEventListener:(key,fn)=>{handlers[key]=fn;},scrollTo:(x,y)=>calls.push([x,y])};
 const shell=createBrowserShell({document:doc,window:win,main,render:()=>calls.push('render')});
 shell.mount();
 assert.deepEqual(calls,['render']);
 handlers.hashchange();
 assert.deepEqual(calls,['render','render',[0,0],'route-heading','focused']);
 assert.equal(heading.tabIndex,-1);
});
test('rendering Java source markup escapes characters but retains the actual language token classes',async()=>{
 const {highlight}=await boundary('../src/components/java-lab.mjs');
 const result=highlight('class Main { String s = "<&>"; // echo }');
 assert.match(result,/<span class="kw">class<\/span>/);
 assert.match(result,/&quot;&lt;&amp;&gt;&quot;/);
 assert.match(result,/<span class="comment">\/\/ echo \}<\/span>/);
});

test('catalogue aliases reach the actual Level 0 hash router; roadmap levels do not',async()=>{
 const {createCourseRouter}=await boundary('../src/app/router.mjs');
 const {contentRegistry}=await boundary('../src/content/registry.mjs');
 const lookup=createCourseRouter({curriculum,modules,workbook,transitionTasks});
 for(const path of Object.keys(contentRegistry.legacyRoutes)){
  assert.notEqual(lookup.resolve('#'+path).kind,'unknown',path);
 }
 for(const id of ['level-1','level-2','level-3','level-4']){
  assert.equal(lookup.resolve('#'+id).kind,'unknown');
 }
});
