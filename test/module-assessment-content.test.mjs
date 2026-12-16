import test from 'node:test';
import assert from 'node:assert/strict';
import {curriculum} from '../content/level-0/curriculum.mjs';
import {moduleAssessmentBank} from '../content/level-0/module-assessment.mjs';
import {examQuestions} from '../content/level-0/exam-bank.mjs';

const norm = text => text.replace(/\s+/g,'').toLowerCase();
test('a rotating multilingual module bank is separate from every lesson and the final', () => {
  assert.deepEqual(Object.keys(moduleAssessmentBank).sort(),curriculum.map(m=>m.id).sort());
  const ids = new Set(examQuestions.map(q=>q.id));
  const lessonQs=curriculum.flatMap(m=>m.lessons.flatMap(l=>[l.predict,l.check].filter(Boolean)));
  const stems = new Set([...examQuestions.map(q=>q.question.en),...lessonQs.map(q=>q.prompt.en)].map(norm));
  const code = new Set([...examQuestions.map(q=>q.code),...curriculum.flatMap(m=>m.lessons.map(l=>l.code))].filter(Boolean).map(norm));
  for (const m of curriculum) {
    const bank=moduleAssessmentBank[m.id];
    assert.ok(bank.length>=6,m.id);
    assert.ok(new Set(bank.map(q=>q.skillId)).size>=5,m.id);
    assert.ok(new Set(bank.map(q=>q.kind)).size>=3,m.id);
    assert.equal(new Set(bank.map(q=>q.answer)).size,4,m.id);
    for(const q of bank) {
      assert.equal(q.topicId,m.id);
      assert.match(q.id,new RegExp('^module-'+m.id+'-'));
      assert.ok(!ids.has(q.id),q.id);
      ids.add(q.id);
      assert.ok(!stems.has(norm(q.question.en)),q.id);
      stems.add(norm(q.question.en));
      if(q.code) {
        assert.ok(!code.has(norm(q.code)),q.id);
        code.add(norm(q.code));
      }
      assert.equal(q.options.length,4,q.id);
      assert.ok(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<4,q.id);
      for(const lang of ['ru','kk','en']) {
        assert.ok(q.question[lang]?.trim(),q.id+' '+lang);
        assert.ok(q.why[lang]?.trim().length>=25,q.id+' '+lang);
        assert.equal(new Set(q.options.map(o=>o[lang].trim())).size,4,q.id);
        assert.ok(q.options.every(o=>o[lang]?.trim()),q.id+' '+lang);
      }
      assert.doesNotMatch(q.question.en+q.why.en,/[А-Яа-яЁё�]/u,q.id);
    }
  }
});
