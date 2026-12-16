import test from 'node:test';
import assert from 'node:assert/strict';
import {modules as legacy} from '../course.mjs';
import {finalTask, finalQuestions, modules, questionBank} from '../course-runtime.mjs';
const locales = ['ru', 'kk', 'en'];
const localized = value => locales.every(k => typeof value?.[k] === 'string' && value[k].trim());
test('classroom maintains module identities, localized choices and previous saved IDs', () => {
  assert.deepEqual(modules.map(m => m.id), legacy.map(m => m.id));
  for (const [i, module] of modules.entries()) {
    assert.ok(localized(module.title));
    for (const task of legacy[i].tasks) assert.ok(module.tasks.some(t => t.id === task.id), task.id);
    for (const item of legacy[i].questions) assert.ok(questionBank.some(q => q.id === item.id), item.id);
  }
  assert.ok(localized(finalTask.text));
  assert.equal(new Set(questionBank.map(q => q.id)).size, questionBank.length);
  assert.ok(questionBank.length > 20);
  assert.ok(finalQuestions.length > 0);
  for (const question of questionBank) {
    assert.ok(localized(question.question) && localized(question.why), question.id);
    assert.ok(question.options.every(localized), question.id);
    assert.ok(Number.isInteger(question.answer) && question.answer >= 0 && question.answer < question.options.length, question.id);
  }
});

test('new labs are localized, have aligned server fixtures, and keep the legacy project', async () => {
  const { upgradeCases } = await import('../practice-upgrade-cases.mjs');
  const { finalPractice } = await import('../course-runtime.mjs');
  const workshops = [...modules.flatMap(m => m.tasks.filter(t => t.id.includes('-workshop-'))), ...finalPractice];
  assert.ok(workshops.length >= 13);
  assert.equal(finalTask.id, 'library');
  assert.equal(new Set(workshops.map(t => t.id)).size, workshops.length);
  for (const t of workshops) {
    assert.ok(localized(t.title) && localized(t.text) && localized(t.hint), t.id);
    assert.deepEqual(upgradeCases[t.id][0], t.sample, t.id);
    assert.ok(upgradeCases[t.id].length > 1, t.id);
    assert.equal(t.cases, undefined);
  }
  assert.ok(localized(modules.find(m => m.id === 'git').gitWorkshop.check));
});

test('all workbook lessons include trilingual reading, a worked trace and active practice', async () => {
  const { workbook } = await import('../workbook.mjs');
  const { readingByModule } = await import('../reading-runtime.mjs');
  assert.deepEqual(Object.keys(readingByModule).sort(), Object.keys(workbook).sort());
  let sections = 0;
  for (const [id, entries] of Object.entries(readingByModule)) {
    assert.equal(entries.length, workbook[id].length, id);
    sections += entries.length;
    for (const [i, entry] of entries.entries()) {
      for (const field of ['explain', 'walkthrough', 'tryIt']) assert.ok(localized(entry[field]), id+' '+i+' '+field);
      for (const lang of locales) assert.ok([entry.explain, entry.walkthrough, entry.tryIt].map(x=>x[lang]).join(' ').split(/\s+/).length >= 65, id+' '+i+' '+lang);
    }
  }
  assert.equal(sections, 21);
});

test('new module and final checkpoints are distinct from each other and previous attempts', () => {
  const legacyIds = new Set(legacy.flatMap(m => m.questions.map(q => q.id)));
  const checkpointIds = new Set(modules.flatMap(m => m.questions.map(q => q.id)));
  assert.ok(modules.every(m => m.questions.length >= 7));
  for (const id of checkpointIds) assert.ok(!legacyIds.has(id), id);
  assert.ok(finalQuestions.length >= 12);
  for (const q of finalQuestions) {
    assert.ok(!checkpointIds.has(q.id) && !legacyIds.has(q.id), q.id);
    assert.ok(questionBank.some(x => x.id === q.id), q.id);
  }
});
