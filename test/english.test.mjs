import assert from 'node:assert/strict';
import test from 'node:test';
import {modules,projectIdeas} from '../course.mjs';
import {workbook} from '../workbook.mjs';
import {enCourse,enFinal} from '../english-course.mjs';
import {englishWorkbook} from '../english-workbook.mjs';
import {englishUI} from '../english-ui.mjs';
import {readFile} from 'node:fs/promises';
const str=x=>typeof x==='string'&&x.trim().length>0;
test('every lesson, exercise, hint and answer has a complete English equivalent',()=>{
 for(const m of modules){
  const e=enCourse[m.id];assert.ok(str(e.title)&&str(e.theory)&&str(e.plain),m.id);
  const sections=englishWorkbook[m.id];assert.equal(sections.length,workbook[m.id].length,m.id);assert.ok(sections.every(pair=>pair.length===2&&pair.every(str)));
  for(const t of m.tasks){const z=e.tasks[t.id];assert.ok(str(z.text),t.id);if(t.title)assert.ok(str(z.title),t.id);if(t.hint)assert.ok(str(z.hint),t.id);}
  for(const q of m.questions){const z=e.questions[q.id];assert.ok(str(z.question)&&str(z.why),q.id);assert.equal(z.options.length,q.options.length,q.id);assert.ok(z.options.every(str),q.id);}
  if(m.practice)assert.ok(str(e.practice));if(m.simpleInput)assert.ok(str(e.simpleInput));
 }
 assert.ok(str(enFinal.text)&&str(enFinal.hint));assert.equal(enFinal.projects.length,projectIdeas.length);assert.ok(enFinal.projects.every(str));
});
test('every Russian UI label in a translation call has an English string',async()=>{
 const body=await readFile(new URL('../app.mjs',import.meta.url),'utf8');
 const noTranslation=[...body.matchAll(/\b(?:ui|l)\('([^']*)','[^']*'\)/g)].map(m=>m[1]).filter(x=>!str(englishUI[x]));
 assert.deepEqual([...new Set(noTranslation)],[]);
});
