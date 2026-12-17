import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {sqlCatalogue} from '../content/level-1/catalogue.mjs';
import {postgresqlDesign as course} from '../content/level-1/design.mjs';
import {createCourseRouter} from '../src/app/router.mjs';
import {newLearnerState} from '../src/app/state.mjs';
import {escapeHtml} from '../src/components/html.mjs';
import {makeDatabaseCourse} from '../src/components/database-course.mjs';
import {checkContentRegistry} from '../src/content/registry.mjs';
import {createSqlRequest} from '../server/sql/api.mjs';

const root='sql/design',marker='pg-design-v1';
test('15 preview: stable catalogue, scoped practice routes, and no Booking route',()=>{
 const entry=sqlCatalogue.find(e=>e.module===course);
 assert.ok(entry);
 assert.deepEqual([entry.root,entry.order,entry.marker],[root,15,marker]);
 assert.equal(sqlCatalogue[sqlCatalogue.indexOf(entry)-1].root,'sql/normalization');
 assert.deepEqual(checkContentRegistry(),[]);
 const router=createCourseRouter({modules:[],curriculum:[]});
 assert.equal(router.resolve('#sql/normalization/practice/transition').sql?.moduleId,'postgresql-normalization');
 assert.equal(router.resolve('#'+root).sql.moduleId,course.id);
 const id=course.tasks.at(-1).id;
 assert.deepEqual(router.resolve('#'+root+'/task/'+id+'/transition').sql,{view:'task',moduleId:course.id,viaTransition:true,id});
 assert.equal(router.resolve('#sql/booking-capstone').kind,'unknown');
});

test('15 preview: only learner content is served; no schema or studio task enters the SQL API runner',async()=>{
 const source=readFileSync(new URL('../server.mjs',import.meta.url),'utf8');
 for(const suffix of ['','-data','-lessons','-tasks','-checkpoint','-studio'])
  assert.ok(source.includes("'content/level-1/design"+suffix+".mjs'"));
 assert.doesNotMatch(source,/['"]server\/sql\/design-|booking-capstone|PRIVATE-HANDOFF/);
 let called=0;
 const request=createSqlRequest(async()=>{called++;return {status:'unavailable'};});
 for(const {id} of [...course.tasks,...course.studio.projects])for(const mode of ['check','run'])
  assert.deepEqual(await request({task:id,mode,query:'SELECT id FROM clients'}),{status:'invalid'});
 assert.equal(called,0);
});

test('15 preview: comparison appears only after self-confirmation for that project, in every locale, without credit',()=>{
 assert.equal(course.workshop,undefined);
 assert.equal(course.studio.graded,false);
 assert.equal(course.studio.optional,true);
 const last=course.lessons.at(-1);
 assert.equal(course.studio.lessonId,last.id);
 for(const [i,lang] of ['ru','kk','en'].entries()){
  const state=newLearnerState(),txt=v=>escapeHtml(v[lang]),ui=(...values)=>values[i];
  const buttons=new Map(),replies=new Map();
  for(const p of course.studio.projects){
   const attrs={};
   buttons.set(p.id,{dataset:{sqlDesignReveal:p.id},events:{},setAttribute:(k,v)=>{attrs[k]=v;},
    addEventListener(event,handler){this.events[event]=handler;},getAttribute:k=>attrs[k]});
   replies.set(p.id,{innerHTML:''});
  }
  const main={innerHTML:'',
   querySelectorAll:s=>s==='[data-sql-design-reveal]'?[...buttons.values()]:[],
   querySelector:s=>replies.get(s.replace('#design-self-check-',''))??null
  };
  let saves=0;
  const view=makeDatabaseCourse({module:course,root,order:15,marker,document:{querySelector:()=>null},main,
   location:{hash:'#'+root},getState:()=>state,persist:()=>{saves++;},render:()=>{},refreshRail:()=>{},ui,txt,inline:txt,
   pageIntro:(...values)=>values.join(' '),goLink:(url,label)=>'<a href="#'+url+'">'+label+'</a>'
  });
  const open=(section,id)=>{view.open({path:[root,section,id].filter(Boolean).join('/'),sql:{view:section,id}});return main.innerHTML;};
  const practice=open('practice');
  assert.match(practice,/data-sql-design-studio-link/);
  assert.doesNotMatch(practice,/<textarea|data-sql-workshop|id="sql-(run|check|code)"/);
  assert.equal(course.tasks.length,7);
  for(const task of course.tasks)assert.ok(practice.includes('href="#'+root+'/task/'+task.id+'"'));
  assert.doesNotMatch(open('lesson',course.lessons[0].id),/data-sql-design-studio/);
  const html=open('lesson',last.id);
  assert.match(html,/data-sql-design-studio/);
  assert.equal((html.match(/data-sql-design-reveal=/g)||[]).length,5);
  const snapshot=structuredClone(state),before=saves;
  for(const p of course.studio.projects){
   assert.ok(html.includes(txt(p.brief)));
   assert.ok(!html.includes(txt(p.selfCheck)));
   assert.equal(replies.get(p.id).innerHTML,'');
   assert.ok(html.includes('aria-controls="design-self-check-'+p.id+'"'));
  }
  const target=course.studio.projects[1];
  buttons.get(target.id).events.click();
  assert.ok(replies.get(target.id).innerHTML.includes(txt(target.selfCheck)));
  assert.equal(buttons.get(target.id).getAttribute('aria-expanded'),'true');
  for(const p of course.studio.projects.filter(p=>p!==target))assert.equal(replies.get(p.id).innerHTML,'');
  assert.deepEqual(state,snapshot);
  assert.equal(saves,before);
  assert.equal(view.done(),false);
 }
});
