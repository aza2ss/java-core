import test from 'node:test';
import assert from 'node:assert/strict';
import {postgresqlSubqueries as course} from '../content/level-1/subqueries.mjs';

const languages = ['ru', 'kk', 'en'];
const localized = value => languages.every(lang => typeof value?.[lang] === 'string' && value[lang].trim());
const lessons = course.lessons;
const tasks = course.tasks;
const predictions = lessons.flatMap(lesson => lesson.question ? [lesson.question] : []);

test('12: stable content IDs and complete source, lesson and task links', () => {
  assert.equal(course.id, 'postgresql-subqueries');
  assert.equal(course.levelId, 'level-1');
  assert.ok([course.title, course.goal, course.practiceNotice].every(localized));
  assert.deepEqual([lessons.length, predictions.length, tasks.length, course.checkpoint.length], [8, 4, 7, 12]);
  const items = [...lessons, ...tasks, ...predictions, ...course.checkpoint, ...course.sources];
  assert.ok(items.every(item => /^[a-z][a-z0-9-]*$/.test(item.id)));
  assert.equal(new Set(items.map(item => item.id)).size, items.length);
  assert.deepEqual(new Set(lessons.flatMap(l => l.taskIds)), new Set(tasks.map(t => t.id)));
  assert.deepEqual(new Set(lessons.flatMap(l => l.sourceIds)), new Set(course.sources.map(s => s.id)));
  for (const source of course.sources) {
    assert.ok([source.title, source.relevance].every(localized));
    assert.equal(new URL(source.url).protocol, 'https:');
  }
  for (const lesson of lessons) {
    assert.ok([lesson.title, lesson.goal, lesson.theory, lesson.plain, lesson.mistake, lesson.example.description].every(localized), lesson.id);
    assert.ok(lesson.sourceIds.some(id => id.startsWith('pg18-')));
    for (const lang of languages) {
      assert.notEqual(lesson.plain[lang], lesson.theory[lang]);
      assert.ok(lesson.theory[lang].includes('\n\n'), lesson.id);
      assert.doesNotMatch(lesson.theory[lang], /ROW_NUMBER|DENSE_RANK|WITH RECURSIVE/);
    }
  }
});

test('12: optional examples are single, self-contained read-only statements with worked results', () => {
  const expected = [
    [[50000, null]], [[102], [103], [105], [108]], [[1, 110000], [2, 40000], [4, 70000]],
    [[2], [5]], [[1], [2], [4], [5]], [[null, true]], [[1, 3], [2, 2], [4, 2]], [[1], [1], [2], [4]],
  ];
  lessons.forEach(({id, example}, i) => {
    assert.equal(example.language, 'sql');
    assert.equal(example.engine, 'native');
    assert.match(example.code, /^WITH [^;]+;$/s, id);
    assert.doesNotMatch(example.code, /\b(CREATE|DROP|UPDATE|DELETE|INSERT|ALTER|TRUNCATE)\b/i);
    assert.deepEqual(example.rows, expected[i], id);
    assert.ok(example.rows.every(row => row.length === example.columns.length));
  });
  assert.match(lessons[6].example.code, /,\s*counts AS \(/);
  assert.match(lessons[7].example.code, /UNION ALL/);
});

test('12: public account and notification rows distinguish accounts, people and occurrences', () => {
  const data = Object.fromEntries(course.joinTables.map(t => [t.name, t.rows]));
  const {customers, accounts, sent} = data;
  assert.deepEqual(course.joinTables.map(t => t.columns), [['id','name'], ['id','customer_id','balance'], ['customer_id']]);
  assert.deepEqual([customers.length, accounts.length, sent.length], [5, 8, 4]);
  const average = accounts.reduce((sum, a) => sum + a[2], 0) / accounts.length;
  assert.equal(average, 30000);
  const above = accounts.filter(a => a[2] > average);
  const notified = new Set(sent.flat().filter(id => id !== null));
  assert.equal(sent.flat().filter(id => id === null).length, 1);
  const n = (items, owner) => items.filter(row => row[1] === owner).length;
  const qualified = customers.filter(([id]) => n(above, id));
  const all = [...accounts.filter(a => a[2] >= 40000).map(a => a[1]), ...sent.flat().filter(id => id !== null)].sort((a,b) => a-b);
  const report = above.map(([id, , balance]) => [id, balance]);
  assert.deepEqual(tasks.map(t => t.expectedRows), [
    report, qualified, customers.map(([id]) => [id, n(accounts,id)]),
    customers.filter(([id]) => !notified.has(id)).map(([id]) => [id]),
    report, [...new Set(all)].map(id => [id]),
    qualified.filter(([id]) => !notified.has(id)).map(([id,name]) => [id,name,n(above,id)]),
  ]);
  assert.deepEqual(tasks[5].comparison.rows, all.map(id => [id]));
  assert.equal(tasks[5].comparison.graded, false);
  assert.deepEqual(tasks.map(t => t.columns), [
    ['id','balance'], ['id','name'], ['id','n'], ['id'], ['id','balance'], ['customer_id'], ['id','name','n'],
  ]);
  assert.deepEqual(tasks.map(t => t.label), ['A1','A2','B1','B2','B3','B4','C1']);
  assert.match(tasks[0].starter, /___/);
  assert.match(tasks[3].starter, /NOT IN \(SELECT customer_id FROM sent\)/);
  assert.ok(tasks.filter(t => !t.starter).length >= 5);
  assert.equal(tasks[6].independent, true);
  assert.deepEqual(tasks[6].hints, []);
  for (const task of tasks) {
    assert.equal(task.order, 'exact');
    assert.ok([task.title, task.prompt, ...task.hints].every(localized));
    assert.ok(task.relations.every(name => Object.hasOwn(data, name)));
    assert.ok(task.expectedRows.every(row => row.length === task.columns.length));
    for (const field of ['solution','privateRows','hidden','referenceQuery']) assert.equal(Object.hasOwn(task, field), false);
  }
});

test('12: all quiz choices have aligned feedback; context and SQL are available again on retry', () => {
  const exam = course.checkpoint;
  assert.deepEqual(exam.map(q => q.answer), [2,1,0,2,0,1,2,1,0,2,1,0]);
  assert.deepEqual(predictions.map(q => q.options[q.answer].en), ['NULL','4','TRUE','No']);
  for (const q of [...exam, ...predictions]) {
    assert.equal(q.feedback.length, q.options.length);
    assert.ok([q.prompt, q.why, ...q.feedback, ...q.options].every(localized), q.id);
    assert.ok(q.options[q.answer]);
    for (const lang of languages) {
      assert.equal(new Set(q.feedback.map(f => f[lang])).size, q.feedback.length);
      assert.equal(new Set(q.options.map(o => o[lang])).size, q.options.length);
    }
  }
  for (const i of [1,2,3,4,5,6,7,8]) assert.ok(exam[i].code?.length > 0, exam[i].id);
  assert.match(exam[2].code, /30000/);
  for (const i of [4,6,7]) assert.match(exam[i].code, /NULL/);
  assert.match(exam[4].why.kk, /төрт жол/);
  assert.match(exam[7].why.en, /UNKNOWN/);
  assert.equal(exam[11].options[exam[11].answer].ru, 'balance > (SELECT AVG(balance) FROM accounts)');
});
