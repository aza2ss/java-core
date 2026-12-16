import assert from 'node:assert/strict';
import test from 'node:test';
import { modules } from '../course.mjs';
import { moduleQuestions, finalQuestions, retiredFinalQuestions } from '../assessments-upgrade.mjs';
import { retryQuestions } from '../learning.mjs';

test('every new assessment is complete, trilingual and isolated from earlier saves', () => {
  const ids = new Set(modules.flatMap(m => m.questions.map(q => q.id)));
  const stems = new Set();
  for (const {id} of [...modules, {id: 'final'}]) {
    const bank = id === 'final' ? finalQuestions : moduleQuestions[id];
    assert.ok(bank.length >= (id === 'final' ? 14 : 7), id);
    assert.equal(new Set(bank.map(q => q.answer)).size, 4, id);
    for (const q of bank) {
      assert.ok(!ids.has(q.id), q.id);
      ids.add(q.id);
      assert.equal(q.options.length, 4);
      assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4, q.id);
      assert.ok(!stems.has(q.question.ru + q.code), q.id);
      stems.add(q.question.ru + q.code);
      for (const lang of ['ru','kk','en']) {
        assert.equal(new Set(q.options.map(x => x[lang])).size, 4, q.id);
        for (const field of [q.question, q.why, ...q.options]) assert.ok(field[lang]?.trim(), q.id);
        assert.ok(q.why[lang].length > 25, q.id);
      }
    }
    const answers = Object.fromEntries(bank.map((q, i) => [q.id, i !== 1]));
    assert.deepEqual(retryQuestions(bank, answers), [bank[1]]);
  }
});
test('the final covers every module with independent scenarios', () => {
  for (const {id} of modules) {
    assert.ok(finalQuestions.filter(q => q.id.startsWith('exam-' + id + '-')).length >= 2);
  }
});
test('final samples four questions per module and prioritizes application over prediction', () => {
  assert.equal(finalQuestions.length, 28);
  for (const {id} of modules) {
    assert.equal(finalQuestions.filter(q => q.id.startsWith('exam-' + id + '-')).length, 4, id);
  }
  const predictive = q => q.question.en === 'What does the code print?' ||
    ['exam-methods-net', 'exam-methods-rate'].includes(q.id);
  assert.ok(finalQuestions.filter(predictive).length <= finalQuestions.length / 3);
  for (const kind of ['diagnose', 'repair', 'boundary', 'design']) {
    assert.ok(finalQuestions.filter(q => q.kind === kind).length >= 3, kind);
  }
});
test('retired IDs preserve answers for saved attempts but are not opened in new finals', () => {
  assert.deepEqual(retiredFinalQuestions.map(q => [q.id, q.options[q.answer].en]), [
    ['exam-flow-bus', '3'],
    ['exam-oop-policy', '14'],
  ]);
  const active = new Set(finalQuestions.map(q => q.id));
  assert.ok(retiredFinalQuestions.every(q => !active.has(q.id)));
});
