import assert from 'node:assert/strict';
import test from 'node:test';
import {readFile} from 'node:fs/promises';
import {sqlCatalogue} from '../content/level-1/catalogue.mjs';
import {createCourseRouter} from '../src/app/router.mjs';
import {newLearnerState} from '../src/app/state.mjs';
import {makeDatabaseCourse} from '../src/components/database-course.mjs';
import {escapeHtml} from '../src/components/html.mjs';
import {checkContentRegistry,contentRegistry} from '../src/content/registry.mjs';
import {createSqlRequest} from '../server/sql/api.mjs';
import {portfolioBackupText,parsePortfolioBackup} from '../src/progress/backup.mjs';


const route='sql/advanced-git';
const current=()=>{const entry=sqlCatalogue.find(x=>x.module.id==='advanced-git');assert.ok(entry,'M19 catalogue required');return entry;};
const router=createCourseRouter({modules:[],curriculum:[]});
const node=()=>({events:{},innerHTML:'',value:'',hidden:true,attributes:{},addEventListener(event,fn){this.events[event]=fn;},
 setAttribute(key,val){this.attributes[key]=val;}, getAttribute(key){return this.attributes[key]??null;}, focus(){}});
function page(entry,lang, {state=newLearnerState(),next,previous}={}){
 const i=['ru','kk','en'].indexOf(lang),ui=(...v)=>v[i],txt=v=>escapeHtml(v?.[lang]??'');
 const lab=node(),frame=node(),note=node(),reset=node(),check=node(),reveal=node(),response=node();
 const main={innerHTML:'',querySelector:s=>({
  '[data-advanced-git-lab]':lab,'[data-advanced-git-frame]':frame,'[data-advanced-git-notes]':note,
  '[data-advanced-git-reset]':reset,'[data-advanced-git-check]':check,'[data-advanced-git-reveal]':reveal,
  '[data-advanced-git-response]':response,
 })[s]??null,querySelectorAll:()=>[]};
 const view=makeDatabaseCourse({...entry,next,previous,document:main,main,location:{hash:'#'+entry.root},
  getState:()=>state,persist:()=>{},render:()=>{},refreshRail:()=>{},ui,txt,inline:txt,
  pageIntro:(...v)=>v.join(' '),goLink:(path,label)=>'<a href="#'+path+'">'+label+'</a>'});
 const open=(path='')=>{view.open(router.resolve('#'+entry.root+path));return main.innerHTML;};
 function act(id){const control={dataset:{advancedGitAction:id}};lab.events.click({target:{closest:()=>control}});}
 return {view,open,state,ui,lab,frame,note,reset,check,reveal,response,act};
}

test('M19 is Level 1 Git, with initial M18 practice handoff and no SQL runner work',async()=>{
 const e=current(),p=sqlCatalogue[e.order-2];
 assert.deepEqual([e.root,e.order,p.root],[route,19,'sql/indexes']);
 assert.deepEqual(checkContentRegistry(),[]);
 assert.equal(e.module.lessons.length,11);
 assert.equal(e.module.checkpoint.length,12);
 assert.deepEqual(e.module.tasks.filter(t=>!t.optional).map(t=>t.id),[1,2,3,6].map(n=>'git-advanced-t0'+n));
 assert.ok(contentRegistry.tasks.filter(t=>t.moduleId==='advanced-git').every(t=>t.kind!=='sql'&&t.kind!=='java'));
 const API=createSqlRequest(async()=>assert.fail('No Git practice reaches the SQL runner'));
 for(const t of e.module.tasks)assert.deepEqual(await API({task:t.id,mode:'check',query:'SELECT id FROM clients'}),{status:'invalid'});
 const h=page(p,'en',{next:e});
 assert.match(h.open(),/data-sql-next[^>]*href="#sql\/indexes\/practice\/transition"/);
 assert.match(h.open('/practice/transition'),/href="#sql\/advanced-git"/);
 const server=await readFile(new URL('../server.mjs',import.meta.url),'utf8');
 for(const path of ['content/level-1/advanced-git-course.mjs','src/components/advanced-git-practice.mjs'])assert.ok(server.includes("'"+path+"'"));
});

test('M19 local simulation has explicit clean-only switching and equivalent fast-forward reasoning',()=>{
 const e=current(),id='git-advanced-t02';
 for(const lang of ['ru','kk','en']){
  const h=page(e,lang),t1=h.open('/task/git-advanced-t01');
  assert.ok(t1.includes(h.ui('только с чистой','таза жұмыс','only with a clean')));
  assert.doesNotMatch(t1,/id="sql-(?:code|run|check)"/);
  const html=h.open('/task/'+id);
  assert.ok(html.includes(h.ui('без коммита слияния','біріктіру коммитінсіз','without a merge commit')));
  for(const action of ['integrate-fees-ff','integrate-alerts-ff-only','integrate-alerts-ff'])h.act(action);
  assert.equal(h.state.progress['advanced-git'],undefined);
  assert.deepEqual(JSON.parse(h.state.drafts[id].code).actions,['integrate-fees-ff','integrate-alerts-ff']);
  const resumed=page(e,lang,{state:structuredClone(h.state)});
  resumed.open('/task/'+id);
  assert.equal(resumed.state.progress['advanced-git'],undefined);
  resumed.check.events.click();
  assert.deepEqual(resumed.state.progress['advanced-git'].passedTasks,[id]);
  resumed.reset.events.click();
  assert.deepEqual(resumed.state.progress['advanced-git'].passedTasks,[id]);
  assert.deepEqual(JSON.parse(resumed.state.drafts[id].code).actions,[]);
  assert.equal(resumed.view.done(),false);
 }
});

test('the conflict lab starts before the learner in the prompt chose C',()=>{
 for(const lang of ['ru','kk','en']){
  const h=page(current(),lang),html=h.open('/task/git-advanced-t03');
  assert.match(h.frame.innerHTML,/(&lt;){7} main/);
  assert.ok(html.includes(h.ui('до выбора версии C','C нұсқасын таңдағанға дейінгі','before the learner chose C')));
 }
});

test('independent Git practice provides file states before revealing the walkthrough',()=>{
 for(const lang of ['ru','kk','en']){
  const h=page(current(),lang),html=h.open('/task/git-advanced-t09');
  assert.ok(html.includes(h.ui('Исходные данные','Бастапқы деректер','Starting data')));
  for(const value of ['C: policy.txt','theme=light','allowZero=true','stash=[]','D: [limit=7,alert=off]',
   'E: [limit=5,alert=on]','X: theme=dark','Y: allowZero=false','work: notes.txt=review']){
   assert.ok(html.includes(value),lang+' '+value);
  }
  assert.doesNotMatch(html,/git stash push|git cherry-pick Y|M\(D,E\)|data-advanced-git-check/);
  assert.equal(h.response.innerHTML,'');
  h.reveal.events.click();
  assert.match(h.response.innerHTML,/git stash push/);
  assert.match(h.response.innerHTML,/M\(D,E\)/);
 }
});

test('M19 partial revert and independent written task are honest and do not gate completion',()=>{
 const e=current();const h=page(e,'en');
 const t8=h.open('/task/git-advanced-t08');
 assert.match(t8,/does not complete this exercise/);
 h.act('revert-b');h.check.events.click();
 assert.equal(h.state.progress['advanced-git'],undefined);
 const t9=h.open('/task/git-advanced-t09');
 assert.match(t9,/data-advanced-git-notes/);
 assert.doesNotMatch(t9,/data-advanced-git-action|data-advanced-git-check/);
 assert.equal(h.response.innerHTML,'');
 h.reveal.events.click();
 assert.doesNotMatch(h.response.innerHTML,/<script|<textarea/);
 assert.equal(h.state.progress['advanced-git'],undefined);
 h.state.progress['advanced-git']={readLessonIds:e.module.lessons.map(l=>l.id),quizPassed:true,
  passedTasks:e.module.tasks.filter(t=>!t.optional).map(t=>t.id)};
 assert.equal(h.view.done(),true);
});

test('M19 v2 backup roundtrip keeps action IDs, note, earlier SQL progress and Level 0',()=>{
 const e=current(),id='git-advanced-t02',h=page(e,'en');
 h.state.progress['postgresql-indexes']={passedTasks:['pg-index-latest'],readLessonIds:['idx-explain']};
 h.open('/task/'+id);
 h.note.value='I expect a fast-forward, then a merge.';
 h.note.events.input();
 h.act('not-a-defined-action');
 assert.deepEqual(JSON.parse(h.state.drafts[id].code).actions,[]);
 h.act('integrate-fees-ff');
 h.act('integrate-alerts-ff');
 h.check.events.click();
 const {lang,theme,sidebarCollapsed,...sql}=h.state;
 const java={resume:'lesson/start/1',drafts:{'start-a':{code:'Keep Java',input:''}}};
 const snapshot={preferences:{lang,theme,sidebarCollapsed},activeLevelId:'level-1',levels:{'level-0':java,'level-1':sql}};
 const restored=parsePortfolioBackup(portfolioBackupText(snapshot)).levels;
 assert.deepEqual(restored['level-0'],java);
 assert.deepEqual(restored['level-1'].drafts[id],sql.drafts[id]);
 assert.deepEqual(restored['level-1'].progress['postgresql-indexes'],sql.progress['postgresql-indexes']);
 assert.deepEqual(restored['level-1'].progress['advanced-git'].passedTasks,[id]);
 const recovered=page(e,'en',{state:restored['level-1']});recovered.open('/task/'+id);
 assert.match(recovered.frame.innerHTML,/main → M/);
 recovered.note.value=sql.drafts[id].input;
 recovered.reset.events.click();
 assert.deepEqual(restored['level-1'].progress['advanced-git'].passedTasks,[id]);
 assert.equal(restored['level-1'].drafts[id].input,sql.drafts[id].input);
});
