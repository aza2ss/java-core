import test from 'node:test';
import assert from 'node:assert/strict';
import { modules, extrasPractice } from '../course-runtime.mjs';
import { workbook } from '../workbook.mjs';
import { extensionLessons } from '../content/extension/lessons.mjs';
import { curriculum } from '../content/level-0/curriculum.mjs';

const titles = [5,6,5,5,6,6,6,5,8,8,5,9,6,6];
const activities = [6,10,10,12,15,12,12,10,15,12,8,18,8,8];
const lessons = curriculum.flatMap(m => m.lessons);
function localized(value, where) {
  for (const lang of ['ru','kk','en']) assert.ok(value?.[lang]?.trim(),where+': '+lang);
  assert.doesNotMatch(value.en, /[А-Яа-яЁё]/u, where);
}
test('all fourteen tracks preserve the historical Java catalogue and reading aliases', () => {
  assert.deepEqual(curriculum.map(m => m.lessons.length),titles);
  assert.deepEqual(curriculum.flatMap(m => m.taskIds).sort(),[...modules.flatMap(m=>m.tasks),...extrasPractice].map(t=>t.id).sort());
  assert.deepEqual(lessons.flatMap(l=>l.legacy?[l.legacy]:[]).sort(),
    Object.entries(workbook).flatMap(([id, entries])=>entries.map((_,i)=>id+'/'+(i+1))).sort());
  assert.deepEqual(lessons.flatMap(l=>l.extension?[l.extension]:[]).sort(),extensionLessons.map(l=>l.id).sort());
  assert.equal(new Set(lessons.map(l=>l.id)).size,86);
  assert.equal(new Set(lessons.map(l=>l.code)).size,86);
  assert.equal(curriculum.find(m=>m.taskIds.includes('graded-start-time')).id,'operators');
  assert.equal(curriculum.find(m=>m.taskIds.includes('graded-start-packing')).id,'operators');
});
test('count assessed predictions, Java challenges and Git activities separately', () => {
  assert.deepEqual(curriculum.map(m=>m.activityIds.length+m.taskIds.length+m.gitIds.length),activities);
  assert.equal(new Set(curriculum.flatMap(m=>m.activityIds)).size,84);
  assert.equal(new Set(curriculum.flatMap(m=>m.gitIds)).size,8);
  for (const m of curriculum) {
    for(const key of ['title','banking']) localized(m[key],m.id);
    assert.ok(m.sources.length);
    const ids=new Set(m.lessons.flatMap(l=>[l.id,...(l.check?[l.id+'-check']:[])]));
    for(const id of m.activityIds) assert.ok(ids.has(id),id);
    for (const l of m.lessons) {
      for(const key of ['title','goal','theory','plain','investigate','modify']) localized(l[key],l.id+' '+key);
      if(m.id!=='workflow') assert.match(l.code,/public static void main\(String\[\] args\)/,l.id);
      for(const q of [l.predict,l.check].filter(Boolean)) {
        localized(q.prompt,l.id);
        localized(q.why,l.id);
        q.options.forEach(o=>localized(o,l.id));
        for(const lang of ['ru','kk','en']) assert.equal(new Set(q.options.map(o=>o[lang])).size,q.options.length,l.id);
        assert.ok(q.options[q.answer],l.id);
      }
      assert.equal(l.predict.options[l.predict.answer].en,l.output,l.id);
    }
  }
});

test('every lesson checkpoint is a transfer question, not its own output prediction', () => {
  for (const l of lessons) {
    assert.ok(l.check,l.id);
    assert.notDeepEqual(l.check.prompt,l.predict.prompt,l.id);
    assert.ok(l.check.why.en.length>20,l.id);
  }
  for(const lang of ['ru','kk','en']) assert.equal(new Set(lessons.map(l=>l.check.prompt[lang])).size,86);
});
test('illustrated references and practice are available at the right point',()=>{
  for(const [i,m] of curriculum.entries()) for(const [j,l] of m.lessons.entries()) {
    if(i||j) localized(l.prerequisite,l.id);
    if(l.practiceId) assert.ok(m.taskIds.includes(l.practiceId),l.id);
    if(l.table){
      l.table.headers.forEach(h=>localized(h,l.id));
      for(const row of l.table.rows){
        assert.equal(row.length,l.table.headers.length,l.id);
        row.forEach(cell=>localized(cell,l.id));
      }
    }
  }
  const ids=lessons.filter(l=>l.table).map(l=>l.id);
  for(const id of ['entry','literals','for-loop','collection-cost']) assert.ok(ids.includes(id));
  assert.equal(lessons.find(l=>l.id==='tokens').practiceId,'start-b');
  assert.equal(lessons.find(l=>l.id==='remainder').practiceId,'graded-start-time');
});
