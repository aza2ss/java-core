import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {postgresqlCrud as course} from '../content/level-1/crud.mjs';
import {previewCrud,compareCrud} from '../content/level-1/crud-simulator.mjs';
import {snapshot,runScenario,readStatement} from '../content/level-1/crud-model.mjs';
import {checkSchemaChoices} from '../src/components/schema-practice.mjs';
import {renderSqlChoices} from '../src/components/database-course.mjs';
import {contentRegistry} from '../src/content/registry.mjs';

const locales=['ru','kk','en'];
const ids=['register','batch','city','activation','close-debug','preset-delete','skip','upsert','lifecycle','archive'].map(s=>'m16-'+s);
const task=i=>course.tasks[i];
const answers=i=>task(i).solutions[0];
const run=(i,seed=snapshot(i===9?'G':'F'))=>runScenario(ids[i],seed);
const last=run=>run.steps.at(-1);
function local(value){
 for(const lang of locales)assert.ok(typeof value?.[lang]==='string'&&value[lang].trim(),JSON.stringify(value));
}

test('M16 content is standalone, localized and internally linked',()=>{
 assert.equal(course.id,'postgresql-crud');assert.equal(course.levelId,'level-1');
 assert.deepEqual(course.tasks.map(t=>t.id),ids);
 assert.deepEqual(course.tasks.map(t=>t.stage),['A','A','A','B','B','B','B','B','C','capstone']);
 assert.equal(course.lessons.length,10);assert.equal(course.checkpoint.length,12);
 const seen=new Set([...contentRegistry.lessons,...contentRegistry.tasks,...contentRegistry.questions]
  .filter(t=>t.moduleId!==course.id).map(t=>t.id));
 for(const node of [...course.lessons,...course.tasks,...course.checkpoint,...course.lessons.flatMap(l=>l.question?[l.question]:[])]){
  assert.match(node.id,/^m16-[a-z0-9-]+$/);assert.ok(!seen.has(node.id),node.id);seen.add(node.id);
 }
 local(course.title);local(course.goal);
 for(const source of course.sources){local(source.title);local(source.relevance);assert.match(source.url,/^https:\/\//);}
 const covered=new Set();
 for(const lesson of course.lessons){
  for(const v of [lesson.title,lesson.goal,lesson.theory,lesson.plain,lesson.mistake,lesson.example.description])local(v);
  assert.equal(lesson.example.language,'sql');assert.ok(lesson.example.code.includes('pg_temp.m16_'));
  assert.ok(!lesson.example.engine);assert.ok(lesson.example.rows.every(row=>row.length===lesson.example.columns.length));
  assert.ok(lesson.sourceIds.length&&lesson.sourceIds.every(id=>course.sources.some(s=>s.id===id)));
  for(const id of lesson.taskIds){assert.ok(ids.includes(id));covered.add(id);}
 }
 assert.deepEqual(covered,new Set(ids));
 for(const lang of locales){
  const theory=course.lessons.map(l=>l.theory[lang]).join(' ');
  for(const term of ['CRUD','INSERT','SELECT','UPDATE','DELETE','RETURNING','TRUNCATE','DROP TABLE','ON CONFLICT','UPSERT','EXCLUDED.title','pg_temp'])assert.ok(theory.includes(term),term);
 }
 assert.deepEqual(course.lessons[9].example.rows.map(r=>r[0]),[43,42,41]);
});

test('4 quick checks and 12 new questions: stable shuffled identity, localized corrective feedback and explicit non-null title',()=>{
 const quick=course.lessons.flatMap(l=>l.question?[l.question]:[]);
 assert.equal(quick.length,4);
 assert.deepEqual(quick.map(q=>q.options[q.answer].en),['2','pending','0','∅']);
 assert.deepEqual(course.checkpoint.map(q=>q.answer),[1,0,2,1,2,0,1,2,0,1,2,0]);
 for(const q of [...quick,...course.checkpoint]){
  local(q.prompt);local(q.why);assert.equal(q.options.length,q.feedback.length);
  q.options.forEach(local);q.feedback.forEach(local);
  for(const lang of locales){
   const txt=v=>v[lang],ui=(...v)=>v[locales.indexOf(lang)],wrong=(q.answer+1)%q.options.length;
   const lessonMode=quick.includes(q);
   const html=renderSqlChoices(q,wrong,{txt,inline:txt,ui,lessonMode,key:'data-id',savedOrder:[...q.options.keys()].reverse()});
   assert.ok(html.includes(txt(q.feedback[wrong]))&&html.includes(txt(q.why)));
   assert.ok(html.includes('data-id="'+q.answer+'"'+(lessonMode?'':' disabled')+' class="correct"'));
  }
 }
 for(const lang of locales){
  const stem=course.checkpoint[9].prompt[lang];
  assert.ok(stem.includes('title')&&stem.includes("(63,'day')")&&stem.includes('DO NOTHING'));
  assert.ok(course.checkpoint[1].prompt[lang].includes('Atyrau'));
  assert.ok(course.checkpoint[4].prompt[lang].includes('account_id = 910'));
  assert.ok(course.checkpoint[6].prompt[lang].includes("state = 'active' AND balance = 0"));
 }
});

test('all ten plans use finite controls only; partial, invalid and wrong choices never earn credit',()=>{
 for(const t of course.tasks){
  assert.equal(t.kind,'schema');assert.equal(t.simulation,'crud');
  assert.ok(t.diagram&&!t.starter&&t.fields.length<=8&&t.solutions.length<=8);
  local(t.title);local(t.prompt);local(t.hint);
  assert.equal(compareCrud(t.id,{}).status,'incomplete');
  for(const f of t.fields){
   local(f.label);local(f.explain);assert.ok(f.options.length>=2&&f.options.length<=8);f.options.forEach(o=>local(o.label));
   assert.equal(new Set(f.options.map(o=>o.id)).size,f.options.length);
   const bad=f.options.find(o=>!t.solutions.some(s=>s[f.id]===o.id));assert.ok(bad,t.id+' '+f.id);
   const input={...t.solutions[0],[f.id]:bad.id};
   assert.equal(checkSchemaChoices(t,input).status,'incorrect');
   const result=compareCrud(t.id,input);
   assert.equal(result.status,'incorrect');assert.ok(result.misses.includes(f.id));
   if(f.phase==='plan')assert.ok(!result.steps&&!result.after,'unsafe plan cannot be applied');
   assert.equal(compareCrud(t.id,{...input,[f.id]:'arbitrary text'}).status,'incomplete');
  }
  for(const solution of t.solutions){
   assert.equal(checkSchemaChoices(t,solution).status,'passed');
   assert.equal(previewCrud(t.id,solution).status,'ready');
   const result=compareCrud(t.id,solution);
   assert.equal(result.status,'passed');assert.ok(result.steps.length);
   for(const step of result.steps){
    assert.equal(step.count,step.rows.length);
    assert.ok(step.rows.every(row=>row.length===step.columns.length));
   }
  }
 }
 assert.equal(compareCrud('not-a-task',{}).status,'invalid');
 assert.equal(previewCrud('not-a-task',null).status,'invalid');
 assert.equal(compareCrud(ids[0],Object.create(answers(0))).status,'incomplete');
});

test('preview is read-only, shows overreach, and refuses a plan missing an essential guard even if F happens to match',()=>{
 const invalid=previewCrud(ids[4],{...answers(4),guard:'eligible'});
 assert.equal(invalid.status,'revise');assert.deepEqual(invalid.preview.targets,[501,504]);assert.ok(!invalid.after);
 assert.equal(previewCrud(ids[4],{...answers(4),guard:'key-only'}).status,'revise');
 const valid=previewCrud(ids[4],{guard:'full'});
 assert.equal(valid.status,'ready');assert.deepEqual(valid.preview.targets,[501]);assert.ok(!valid.steps);
 assert.deepEqual(previewCrud(ids[7],answers(7)).preview.conflicts,[[11,'week']]);
});

test('A1–A3 respect value order, duplicate and missing parent failures, stale state and equivalent batch plans',()=>{
 const seed=snapshot('F'),original=structuredClone(seed);
 assert.deepEqual(last(run(0,seed)).rows,[[15,'Mira','Oral']]);assert.deepEqual(seed,original);
 const duplicate=snapshot('F');duplicate.clients.push([15,'Ali','Aktau']);
 assert.equal(run(0,duplicate).error,'duplicate-key');
 const alt=task(1).solutions.map(s=>last(compareCrud(ids[1],s)).rows);
 assert.equal(alt.length,2);assert.deepEqual(alt[0],[[507,12,'pending',0],[508,11,'pending',0]]);
 assert.deepEqual(alt[1],alt[0].toReversed());
 const missing=snapshot('F');missing.clients.pop();missing.accounts=missing.accounts.filter(r=>r[1]!==12);
 missing.presets=missing.presets.filter(r=>r[0]!==12);
 const failed=run(1,missing);assert.equal(failed.error,'unknown-client');assert.deepEqual(failed.after,missing);assert.equal(failed.steps.length,0);
 const more=snapshot('F');more.clients.push([14,'Aida','Taraz']);
 assert.deepEqual(last(run(2,more)).rows,[[12,'Shymkent']]);
 more.clients[1][2]='Oral';assert.equal(last(run(2,more)).count,0);assert.deepEqual(run(2,more).after,more);
});

test('B1 activation has separate repeat count and retained active state, with owner & pending guards',()=>{
 const a=run(3);assert.deepEqual(a.steps.map(s=>s.rows),[[[503,'active']],[]]);
 assert.deepEqual(a.steps.map(s=>s.count),[1,0]);assert.equal(a.after.accounts[2][2],'active');
 for(const row of [[503,11,'pending',0],[503,12,'closed',0]]){
  const f=snapshot('F');f.accounts[2]=row;assert.deepEqual(run(3,f).steps.map(s=>s.count),[0,0]);
 }
 const f=snapshot('F');f.accounts.push([509,12,'pending',0]);assert.deepEqual(run(3,f).after.accounts.at(-1),[509,12,'pending',0]);
});

test('B2/B3 require identity, owner, state, balance and pinned guards; DELETE returns only the removed row',()=>{
 const f=snapshot('F');f.accounts.push([509,11,'active',0]);
 const close=run(4,f);assert.deepEqual(last(close).rows,[[501,11,'closed']]);assert.deepEqual(close.after.ops,f.ops);
 assert.deepEqual(close.after.accounts.slice(1),f.accounts.slice(1));
 for(const row of [[501,12,'active',0],[501,11,'closed',0],[501,11,'active',1]]){
  const x=snapshot('F');x.accounts[0]=row;if(row[3])x.ops.push([45,501,'2026-04-04',1]);
  assert.deepEqual(run(4,x).after,x);assert.equal(last(run(4,x)).count,0);
 }
 const x=snapshot('F');x.presets.push([12,'year','Year',false]);
 assert.deepEqual(last(run(5,x)).rows,[[12,'month','Spring']]);assert.deepEqual(run(5,x).after.presets,x.presets.filter((_,i)=>i!==2));
 x.presets[2][3]=true;assert.equal(last(run(5,x)).count,0);
 x.presets.splice(2,1);assert.equal(last(run(5,x)).count,0);
});

test('B4 skips conflicts; B5 counts two processed rows even if already Review and preserves either existing pin',()=>{
 const f=snapshot('F');assert.deepEqual(last(run(6,f)).rows,[[12,'week','Digest',false]]);
 f.presets.push([12,'week','Saved',true]);assert.equal(last(run(6,f)).count,0);
 f.presets=f.presets.filter(r=>r[1]!=='week');assert.equal(last(run(6,f)).count,2);
 const x=snapshot('F');x.presets[0][2]='Review';
 assert.deepEqual(last(run(7,x)).rows,[[11,'week','Review',true],[12,'week','Review',false]]);
 x.presets[0][0]=12;assert.deepEqual(last(run(7,x)).rows,[[11,'week','Review',false],[12,'week','Review',true]]);
});

test('C1 links five writes then proves a closed account exists separately from an empty history',()=>{
 const route=run(8);assert.deepEqual(route.steps.map(s=>s.count),[1,1,1,1,1,0,1]);
 assert.deepEqual(route.steps.map(s=>s.rows),[[[21,'Kokshetau']],[[21,'Aktobe']],[[701,21,'pending',0]],[[701,'active']],[[701,'closed']],[],[[701,21,'closed',0]]]);
 const state=route.after;state.accounts.push([702,21,'active',50]);state.ops.push([53,702,'2026-05-02',50]);
 assert.deepEqual(readStatement(state,21,701),[]);
 state.ops.push([51,701,'2026-05-01',1],[52,701,'2026-05-01',-1]);
 assert.deepEqual(readStatement(state,21,701),[[52,'2026-05-01',-1],[51,'2026-05-01',1]]);
 assert.deepEqual(readStatement(state,12,701),[]);
 assert.equal(compareCrud(ids[8],{...answers(8),history:'active'}).status,'incorrect');
 assert.equal(compareCrud(ids[8],{...answers(8),history:'owner-only'}).status,'incorrect');
});

test('C2 keeps every operation, rejects wrong owner, handles closed and nonzero, orders ties independently of storage',()=>{
 const g=snapshot('G');g.ops.reverse();const c=run(9,g);
 assert.deepEqual(c.steps[0].rows,[[801,31,'closed',0]]);assert.deepEqual(c.after.accounts.slice(1),g.accounts.slice(1));
 assert.deepEqual(c.after.ops,g.ops);assert.deepEqual(last(c).rows,[[93,'2026-05-03',-400],[92,'2026-05-03',-200],[91,'2026-05-01',600]]);
 g.accounts[0][2]='closed';assert.equal(run(9,g).steps[0].count,0);assert.deepEqual(last(run(9,g)).rows,last(c).rows);
 g.accounts[0]=[801,32,'active',0];assert.deepEqual(run(9,g).steps.map(s=>s.count),[0,0]);
 g.accounts[0]=[801,31,'active',1];g.ops.push([96,801,'2026-05-04',1]);
 assert.equal(run(9,g).steps[0].count,0);assert.equal(last(run(9,g)).rows[0][0],96);
});

test('browser content imports only local CRUD data and has no SQL executor, host, network, storage or dynamic code',async()=>{
 for(const suffix of ['','-data','-model','-tasks','-lessons','-checkpoint','-simulator']){
  const src=await readFile(new URL('../content/level-1/crud'+suffix+'.mjs',import.meta.url),'utf8');
  assert.doesNotMatch(src,/\b(?:fetch|WebSocket|XMLHttpRequest|eval|Function|localStorage|sessionStorage|process|document|window|globalThis)\s*[.(\[]|node:|\bimport\s*\(/);
  for(const [,path] of src.matchAll(/from ['"]([^'"]+)['"];/g))assert.match(path,/^\.\/crud(?:-[a-z]+)?\.mjs$/);
 }
});
