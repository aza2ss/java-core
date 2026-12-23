import assert from 'node:assert/strict';
import test from 'node:test';
import {readFile} from 'node:fs/promises';
import {sqlCatalogue} from '../content/level-1/catalogue.mjs';
import {teamwork} from '../content/level-1/teamwork.mjs';
import {startAdvancedGitSimulation,applyAdvancedGitSimulationAction,replayAdvancedGitSimulation} from '../content/level-1/advanced-git-simulator.mjs';
import {reviewExample} from '../content/level-1/teamwork-data.mjs';
import {makeDatabaseCourse} from '../src/components/database-course.mjs';
import {createCourseRouter} from '../src/app/router.mjs';
import {newLearnerState} from '../src/app/state.mjs';
import {escapeHtml} from '../src/components/html.mjs';
import {checkContentRegistry,contentRegistry} from '../src/content/registry.mjs';
import {parsePortfolioBackup,portfolioBackupText} from '../src/progress/backup.mjs';
import {createSqlRequest} from '../server/sql/api.mjs';

const locales=['ru','kk','en'];
const task=id=>teamwork.tasks.find(t=>t.id===id);
const entry=()=>{const m=sqlCatalogue.find(e=>e.module.id==='teamwork');assert.ok(m,'M20 catalogue required');return m;};
const node=()=>({innerHTML:'',events:{},value:'',addEventListener(name,fn){this.events[name]=fn;},focus(){}});
const makePage=(selected,lang,state=newLearnerState())=>{
 const ui=(...v)=>v[locales.indexOf(lang)],txt=v=>escapeHtml(typeof v==='string'?v:v?.[lang]??'');
 const router=createCourseRouter({modules:[],curriculum:[],transitionTasks:()=>[]});
 let fields=[];
 const form={...node(),querySelectorAll:()=>fields};
 const note=node(),result=node(),location={hash:''};
 const main={innerHTML:'',querySelector:s=>({'[data-teamwork-form]':form,'[data-teamwork-notes]':note,'[data-teamwork-result]':result})[s]??null};
 const view=makeDatabaseCourse({...selected,next:sqlCatalogue[selected.order],previous:sqlCatalogue[selected.order-2],
  main,document:main,location,getState:()=>state,persist:()=>{},render:()=>{},refreshRail:()=>{},ui,txt,inline:txt,
  pageIntro:(...v)=>v.join(' '),goLink:(p,label)=>'<a href="#'+p+'">'+label+'</a>'});
 const open=(suffix='')=>{
  location.hash='#'+selected.root+suffix;
  const route=router.resolve(location.hash);
  const current=selected.module.tasks.find(t=>t.id===route.sql?.id);
  fields=(current?.fields??[]).map(f=>({dataset:{teamworkField:f.id},value:''}));
  view.open(route);return main.innerHTML;
 };
 const choose=choice=>{for(const f of fields)f.value=choice[f.dataset.teamworkField]??'';form.events.change();};
 const check=()=>form.events.submit({preventDefault(){}});
 return {open,ui,state,view,note,result,choose,check};
};

test('M20 diagrams preserve unique #41–#43 snapshots and show fetch updating only the tracking ref',()=>{
 const a=task('tw-customers'),b=task('tw-accounts'),c=task('tw-transfers');
 assert.match(a.diagram,/main@P0/);
 assert.match(a.diagram,/origin\/main@P1/);
 assert.match(b.diagram,/main@P1/);
 assert.match(b.diagram,/origin\/main@S41/);
 assert.doesNotMatch(b.diagram,/^main has #41 after fetch$/m);
 assert.equal(reviewExample.base,'main@S42');
 assert.match(c.diagram,/main@S42/);
 const review=teamwork.lessons.find(l=>l.id==='tw-lesson-review');
 assert.ok(review?.example);
 assert.ok((review.example.code??review.example.diagram).includes('main@S42'));
 for(const lang of locales)assert.match(c.fields.find(f=>f.id==='maintainer').explain[lang],/S42/);
});

test('M20 makes the #45 update boundary and vertical lesson orientation explicit in RU/KK/EN',()=>{
 const d=task('tw-readme-review');
 assert.match(d.diagram,/D1.+✓/);
 assert.match(d.diagram,/D2.+…/);
 for(const [i,lang] of locales.entries()){
  assert.match(d.prompt[lang],[/до отправки D2.*После отправки D2/s,/D2-ні жібермей.*D2 жіберілгеннен кейін/s,/before pushing D2.*After pushing D2/s][i]);
  const model=teamwork.lessons.find(l=>l.id==='tw-lesson-model').example.description[lang];
  assert.match(model,[/Сверху.*ниже/,/Жоғарыда.*төменде/,/top.*below/][i]);
 }
});

test('M20 has a teamwork-only route and the completed M19 handoff is unchanged',async()=>{
 const m=entry();const previous=sqlCatalogue[m.order-2];
 assert.deepEqual([m.order,m.root,previous.root],[20,'sql/teamwork','sql/advanced-git']);
 assert.deepEqual(checkContentRegistry(),[]);
 assert.equal(contentRegistry.tasks.filter(t=>t.moduleId==='teamwork'&&t.kind==='teamwork-scenario').length,7);
 const css=await readFile(new URL('../studio.css',import.meta.url),'utf8');
 assert.match(css,/\[data-teamwork-form\] select\{width:min\(100%,34rem\);min-height:44px/);
 assert.match(css,/\[data-teamwork-notes\]\{display:block;width:min\(100%,46rem\)/);
 const API=createSqlRequest(async()=>assert.fail('M20 never reaches SQL runner'));
 for(const t of m.module.tasks)assert.deepEqual(await API({task:t.id,mode:'check',query:'SELECT id FROM clients'}),{status:'invalid'});
 for(const lang of locales){
  const h=makePage(previous,lang);
  assert.match(h.open(),/data-sql-next[^>]*href="#sql\/advanced-git\/practice\/transition"/);
  assert.match(h.open('/practice/transition'),/href="#sql\/teamwork"/);
  h.state.progress['advanced-git']={passedTasks:previous.module.tasks.filter(t=>!t.optional).map(t=>t.id)};
  const done=h.open();
  assert.match(done,/data-sql-repeat[^>]*href="#sql\/advanced-git\/practice\/transition"/);
  assert.match(done,/data-sql-skip[^>]*href="#sql\/teamwork"/);
  const lesson=makePage(m,lang);
  const list=lesson.open('/practice');
  assert.match(list,/data-teamwork-practice/);
  assert.doesNotMatch(list,/Собери схему|Сызбаны құрастыр|Build the schema|Open editor/);
  assert.equal(m.module.tasks.filter(t=>list.includes('#sql/teamwork/task/'+t.id)).length,7);
 }
});

test('All M20 finite options grade locally only on explicit Check; draft notes never count',()=>{
 const m=entry();const fetch=globalThis.fetch;
 globalThis.fetch=()=>assert.fail('Teamwork must not access network');
 try{
  for(const lang of locales){
   const h=makePage(m,lang);
   for(const t of m.module.tasks){
    const html=h.open('/task/'+t.id);
    assert.match(html,/data-teamwork-form/);
    assert.match(html,/data-teamwork-notes/);
    assert.doesNotMatch(html,/data-schema-|id="sql-(?:code|run|check)"|<form[^>]+action=/);
    assert.equal(h.result.innerHTML,'');
    h.note.value='local draft only <sample>';h.note.events.input();
    assert.ok(!h.state.progress.teamwork?.passedTasks.includes(t.id));
    h.check();assert.match(h.result.innerHTML,/data-teamwork-status="incomplete"/);
    const invalid=t.fields[0].options.find(o=>t.solutions.every(s=>s[t.fields[0].id]!==o.id));
    h.choose({...t.solutions[0],[t.fields[0].id]:invalid.id});h.check();
    assert.match(h.result.innerHTML,/data-teamwork-status="incorrect"/);
    assert.ok(!h.state.progress.teamwork?.passedTasks.includes(t.id));
    for(const solution of t.solutions){
     h.choose(solution);h.check();
     assert.match(h.result.innerHTML,/data-teamwork-status="passed"/);
    }
    h.choose({});
    assert.equal(h.state.progress.teamwork.passedTasks.filter(id=>id===t.id).length,1);
    h.choose(t.solutions[0]);
    assert.equal(h.state.drafts[t.id].input,'local draft only <sample>');
   }
   assert.equal(h.view.done(),false);
   h.state.progress.teamwork.readLessonIds=m.module.lessons.map(l=>l.id);
   h.state.progress.teamwork.quizPassed=true;
   assert.equal(h.view.done(),true);
  }
 }finally{globalThis.fetch=fetch;}
});

test('M20 localized resume and v2 backup retain Level 0 and M19 action history byte for byte',()=>{
 const m=entry(),id='tw-accounts',t=task(id),h=makePage(m,'ru');
 const java={resume:'lesson/start/1',drafts:{'start-a':{code:'Keep Java',input:''}}};
 const git=sqlCatalogue.find(e=>e.module.id==='advanced-git').module;
 const simulated=applyAdvancedGitSimulationAction('git-advanced-t01',startAdvancedGitSimulation('git-advanced-t01'),'create-alerts');
 assert.equal(simulated.status,'applied');
 const prior={code:JSON.stringify(simulated.save),input:'M19 draft'};
 h.state.progress['advanced-git']={passedTasks:['git-advanced-t01'],readLessonIds:[git.lessons[0].id]};
 h.state.drafts['git-advanced-t01']=prior;
 h.open('/task/'+id);h.choose(t.solutions[0]);h.check();
 h.note.value='local <team> note';h.note.events.input();
 const {lang,theme,sidebarCollapsed,...level1}=h.state;
 const restored=parsePortfolioBackup(portfolioBackupText({preferences:{lang,theme,sidebarCollapsed},activeLevelId:'level-1',
  levels:{'level-0':java,'level-1':level1}})).levels;
 assert.deepEqual(restored['level-0'],java);
 assert.deepEqual(restored['level-1'].progress['advanced-git'],level1.progress['advanced-git']);
 assert.deepEqual(restored['level-1'].drafts['git-advanced-t01'],prior);
 const reopened=replayAdvancedGitSimulation('git-advanced-t01',JSON.parse(restored['level-1'].drafts['git-advanced-t01'].code));
 assert.deepEqual(reopened,simulated.view);
 assert.equal(reopened.refs.alerts,'A');
 assert.deepEqual(restored['level-1'].progress.teamwork.passedTasks,[id]);
 assert.equal(restored['level-1'].resume,'sql/teamwork/task/'+id);
 assert.deepEqual(JSON.parse(restored['level-1'].drafts[id].code),t.solutions[0]);
 for(const lang of locales){
  const r=makePage(m,lang,structuredClone(restored['level-1'])),html=r.open('/task/'+id);
  assert.match(html,/local &lt;team&gt; note/);
  assert.equal((html.match(/ selected>/g)??[]).length,t.fields.length);
 }
});
