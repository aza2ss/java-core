import {test} from 'node:test';
import assert from 'node:assert/strict';
import {examQuestions} from '../content/level-0/exam-bank.mjs';
import {moduleQuestions, finalQuestions, retiredFinalQuestions} from '../assessments-upgrade.mjs';
import {modules} from '../course.mjs';

test('exam pool retains original answers and excludes lesson and retired IDs', () => {
  const byId = new Map(examQuestions.map(item => [item.id, item]));
  assert.equal(byId.size, 112);
  assert.equal(examQuestions.length, byId.size);
  for (const q of finalQuestions) {
    assert.deepEqual(byId.get(q.id), {...q, topicId: q.id.split('-')[1]});
  }
  const other = [...retiredFinalQuestions, ...Object.values(moduleQuestions).flat(),
    ...modules.flatMap(m => m.questions)];
  for (const q of other) assert.ok(!byId.has(q.id), q.id);
});

test('each exam domain can supply four disjoint sets covering practical skills', () => {
  for (const {id} of modules) {
    const pool = examQuestions.filter(q => q.topicId === id);
    assert.equal(pool.length, 16, id);
    for (const kind of ['diagnose', 'repair', 'boundary', 'design']) {
      assert.ok(pool.filter(q => q.kind === kind).length >= 2, id + ' ' + kind);
    }
    assert.equal(new Set(pool.map(q => q.answer)).size, 4, id);
    assert.ok(pool.every(q => q.id.startsWith('exam-' + id + '-')));
  }
});

test('every exam question is unique, complete and has four distinct choices in each language', () => {
  for (const lang of ['ru','kk','en']) {
    const seen = new Set();
    for (const q of examQuestions) {
      const key = q.question[lang] + '\n' + q.code;
      assert.ok(!seen.has(key), q.id + ' ' + lang);
      seen.add(key);
      assert.equal(q.options.length, 4, q.id);
      assert.equal(new Set(q.options.map(o => o[lang].trim())).size, 4, q.id);
      assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4, q.id);
      assert.ok(q.why[lang].length > 25, q.id);
      for (const value of [q.question,q.why,...q.options]) {
        assert.ok(value[lang]?.trim() && !/[~�]/.test(value[lang]), q.id);
      }
    }
  }
});
