import {test} from 'node:test';
import assert from 'node:assert/strict';
import {taskHints} from '../content/level-0/task-hints.mjs';
import {modules,finalTask,finalPractice,finalDrills,extrasPractice} from '../course-runtime.mjs';

test('audited hints teach the correct first action and concrete next step',()=>{
 const target=[
 ['start-a',/println/i,/scanner|nextInt/i],
 ['flow-a',/% 2|% 2 == 0/i,/accumulat|sum|сумм|қосынды/i],
 ['collections-a',/parseInt/i,/HashSet|HashMap/i]
 ];
 for(const [id,needed,forbidden] of target){
  const hints=taskHints[id];
  assert.equal(hints.length,2,id);
  for(const lang of ['ru','kk','en']){
   const both=hints.map(h=>h[lang]).join(' ');
   assert.match(both,needed,id+' '+lang);
   assert.doesNotMatch(both,forbidden,id+' '+lang);
  }
 }
});

test('the assembled catalogue grants two localized task-specific stages to all ordinary Java tasks',()=>{
 const rows=[...modules.flatMap(m=>m.tasks),finalTask,...finalPractice,...finalDrills,...extrasPractice];
 const normal=rows.filter(t=>!t.assessment&&!t.independent);
 const used=new Set();
 const allFirst=Object.fromEntries(['ru','kk','en'].map(lang=>[lang,new Set()]));
 for(const t of normal){
  if(taskHints[t.id]){
   assert.deepEqual(t.hints,taskHints[t.id],t.id+' overridden');
   used.add(t.id);
  }
  assert.ok(t.hints?.length>=2,t.id);
  for(const lang of ['ru','kk','en']){
   const [direction,step]=t.hints.map(x=>x[lang]);
   assert.ok(direction?.length>12 && step?.length>18,t.id+': '+lang);
   assert.notEqual(direction,step,t.id);
   assert.ok(!allFirst[lang].has(direction),t.id+' shares hint');
   allFirst[lang].add(direction);
  }
 }
 assert.deepEqual([...used].sort(),Object.keys(taskHints).sort());
 for(const t of rows.filter(t=>t.assessment||t.independent)){
  assert.equal(taskHints[t.id],undefined,t.id);
  assert.equal(t.hints?.length||0,0,t.id);
  assert.ok(!t.hint,t.id);
 }
});

test('shared workbook Java comments do not mix display languages',async()=>{
 const {workbook}=await import('../workbook.mjs');
 for(const [module,rows] of Object.entries(workbook)){
  for(const [i,row] of rows.entries()){
   const code=row[4];
   if(typeof code!=='string')continue;
   assert.doesNotMatch(code,/\/\/[^\n]*[\u0400-\u04ff]/u,module+'/'+(i+1));
  }
 }
});

test('the shared glossary has unique trilingual terms and primary-source links',async()=>{
 const {glossary}=await import('../content/level-0/glossary.mjs');
 assert.ok(glossary.length>=16);
 assert.equal(new Set(glossary.map(x=>x.id)).size,glossary.length);
 for(const {id,term,definition,source} of glossary){
  for(const lang of ['ru','kk','en']){
   assert.ok(term[lang]?.trim(),id+' '+lang);
   assert.ok(definition[lang]?.length>25,id+' '+lang);
  }
  assert.doesNotMatch(definition.en,/[\u0400-\u04ff]/u,id);
  assert.match(source.url,/^https:\/\/(?:docs\.oracle\.com|dev\.java)\//u);
  assert.ok(source.title);
 }
});
