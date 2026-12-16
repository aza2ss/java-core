import assert from 'node:assert/strict';
import test from 'node:test';
import {readLevel0Record} from '../scripts/ui-profile-fixture.mjs';
import {readFileSync} from 'node:fs';
import {curriculum} from '../content/level-0/curriculum.mjs';
const nodes=new Map(), moves={};
const stub=key=>nodes.get(key)??nodes.set(key,{
 innerHTML:'',textContent:'',value:'',checked:false,dataset:{},events:{},classList:{toggle(){},add(){}},
 setAttribute(){},focus(){},remove(){},showModal(){this.open=true;},querySelector(){return null;},querySelectorAll(){return [];},
 addEventListener(name,fn){this.events[name]=fn;}
}).get(key);
let legacy,written,failWrite=false;
globalThis.document={documentElement:stub('html'),body:stub('body'),querySelector:stub};
globalThis.localStorage={getItem:key=>key==='java-core-v1'?legacy:written,setItem:(key,value)=>{assert.equal(key,'java-core-v2');if(failWrite)throw new Error('quota');written=value;}};
globalThis.location={hash:'#progress'};
globalThis.window={addEventListener:(key,fn)=>{moves[key]=fn;},scrollTo(){}};
globalThis.fetch=async()=>({json:async()=>({status:'passed',count:5})});
const page=()=>stub('#main').innerHTML;
const go=hash=>{location.hash=hash;moves.hashchange();return page();};
const fresh=async(data,tag)=>{legacy=JSON.stringify(data);written=undefined;await import('../app.mjs?foundation-'+tag);};
const content=(id,status)=>new RegExp('data-progress-track="'+id+'"[\\s\\S]*?<summary[^>]*data-module-status="'+status+'"');

test('a fresh profile shows all 14 modules as not started; a visit only starts the source module',async()=>{
 await fresh({lang:'ru'},'new');
 assert.equal((go('#progress').match(/data-module-status="new"/g)??[]).length,14);
 assert.match(go('#track/variables/assignment'),/data-curriculum-lesson/);
 assert.match(go('#progress'),content('variables','active'));
 assert.match(page(),content('operators','new'));
});

test('all four statuses are derived from fact without relabelling an incomplete module as passed',async()=>{
 const v=curriculum.find(m=>m.id==='variables');
 const readings=v.lessons.map((_,i)=>i+1);
 await fresh({lang:'ru',openedLessons:['bytecode'], progress:{
  'track-variables':{read:readings,passedTasks:[],quizPassed:false},start:{passedTasks:['start-b','graded-start-time','graded-start-packing']},
  'track-operators':{read:curriculum.find(m=>m.id==='operators').lessons.map((_,i)=>i+1),passedTasks:[],quizPassed:true}
 },independentPassed:['graded-start-label-duration']},'facts');
 const p=go('#progress');
 assert.match(p,content('intro','active'));
 assert.match(p,content('variables','reinforce'));
 assert.match(p,content('operators','passed'));
 assert.match(p,content('conditions','new'));
});

test('the last bridge exercise recommends remaining requirements, without removing free forward navigation or the historic Repeat and Skip',async()=>{
 await fresh({lang:'ru'},'after-check');
 const route='#transition/variables/operators';
 go(route+'/start-b');
 stub('#code').value='class Main {}';
 await stub('#check').events.click();
 const feedback=stub('#grade-feedback').innerHTML;
 assert.match(feedback,/Обязательная практика выполнена/);
 assert.match(feedback,/Теория[\s\S]*Самостоятельная работа[\s\S]*Контроль знаний/);
 assert.match(feedback,/class="primary" href="#track\/variables\/assignment"/);
 assert.match(feedback,/class="secondary" href="#track\/operators">Перейти без зачёта:/);
 assert.match(go(route),/<dialog id="practice-repeat-dialog"/);
 assert.match(page(),/href="#track\/operators">Пропустить</);
 assert.doesNotMatch(go(route+'/repeat'),/<dialog/);
 assert.equal(readLevel0Record(written).progress['track-variables'].quizPassed,false);
});

test('backup preview compares current and incoming data and only deliberate confirmation replaces it',async()=>{
 await fresh({lang:'ru',drafts:{'start-a':{code:'// newer draft',input:''}},progress:{
  'track-variables':{read:[1],quizPassed:false,passedTasks:[]}
 }},'backups');
 go('#progress');
 const before=written;
 const source=readFileSync(new URL('./fixtures/backup-export-2128f87.json',import.meta.url),'utf8');
 await stub('#backup-file').events.change({currentTarget:{files:[{size:source.length,text:async()=>source}]}});
 assert.equal(written,before);
 assert.match(page(),/data-backup-comparison/);
 assert.match(page(),/Сейчас в браузере/);
 assert.match(page(),/В выбранной копии/);
 assert.match(page(),/id="restore-backup"[^>]*disabled/);
 stub('#backup-confirm').checked=false;
 stub('#restore-backup').events.click();
 assert.equal(written,before);
 stub('#backup-confirm').checked=true;
 failWrite=true;
 stub('#restore-backup').events.click();
 assert.equal(written,before);
 failWrite=false;
 stub('#restore-backup').events.click();
 const restored=readLevel0Record(written);
 assert.match(restored.drafts['flow-a'].code,/Сақталған нобай/);
 assert.deepEqual(restored.progress.flow.passedTasks,['flow-a']);
 assert.equal(restored.progress.flow.quizPassed,true);
 assert.deepEqual(restored.quiz.start.initial,['start-0']);
 assert.equal(restored.contractPassed['graded-exam-credit'],2);
 assert.match(restored.banking.drafts['bank-2'],/сақталған жоба/);
 assert.match(go('#task/flow-a'),/Сақталған нобай/);
});
