import test from 'node:test';
import assert from 'node:assert/strict';
import {postgresqlGrouping as course} from '../content/level-1/grouping.mjs';
import {publicGroupingRows as data, groupingTaskIds, groupingTables} from '../content/level-1/grouping-data.mjs';

const {lessons, tasks, checkpoint, sources} = course;
const languages = ['ru','kk','en'];
function translated(...blocks) {
  for (const block of blocks) for (const language of languages) {
    assert.equal(typeof block?.[language], 'string', language);
    assert.ok(block[language].trim() && !block[language].includes(' | '), block[language]);
  }
}

test('Grouping: seven linked trilingual lessons, seven examples and one optional native activity', () => {
  assert.equal(course.id, 'postgresql-grouping');
  assert.equal(course.levelId, 'level-1');
  assert.equal(lessons.length, 7);
  translated(course.title, course.goal);
  assert.equal(sources.length, 9);
  for (const source of sources) {
    translated(source.title, source.relevance);
    assert.equal(new URL(source.url).protocol, 'https:');
  }
  assert.deepEqual(lessons.flatMap(l => l.taskIds), groupingTaskIds);
  assert.equal(new Set(lessons.map(l => l.id)).size, lessons.length);
  for (const l of lessons) {
    translated(l.title, l.goal, l.theory, l.plain, l.mistake, l.example.title, l.example.description);
    for (const lang of languages) {
      assert.ok(l.theory[lang].split('\n\n').length >= 2);
      assert.notEqual(l.theory[lang], l.plain[lang]);
      assert.doesNotMatch(l.theory[lang], /https?:/);
    }
    assert.ok(l.sourceIds.length && l.sourceIds.every(id => sources.some(s => s.id === id)));
    assert.match(l.example.code, /^SELECT\b[\s\S]*;$/);
    assert.equal(l.example.language, 'sql');
    assert.ok(l.example.rows.every(r => r.length === l.example.columns.length));
  }
  assert.equal(lessons[4].example.engine, 'native');
  assert.equal(lessons[4].manualTask.id, 'pg-group-status');
  translated(lessons[4].manualTask.prompt, lessons[4].manualTask.hint);
  assert.ok(!course.workshop && !tasks.some(t => t.id === 'pg-group-status'));
});

test('Grouping: nine editor tasks, one broken starter, two independent reports and no model answers', () => {
  assert.deepEqual(tasks.map(t => t.id), ['balances','pairs','active','bank','none','city','repair','product','month'].map(s => 'pg-group-'+s));
  assert.deepEqual(tasks.filter(t => t.order === 'exact').map(t => t.id), ['pg-group-product','pg-group-month']);
  assert.deepEqual(tasks.filter(t => t.independent).map(t => t.id), ['pg-group-product','pg-group-month']);
  assert.deepEqual(tasks.filter(t => t.starter).map(t => t.id), ['pg-group-repair']);
  assert.match(tasks[6].starter, /SUM\(o\.amount\)[\s\S]+JOIN order_items/);
  translated(tasks[6].discussion);
  for (const task of [...tasks, lessons[4].manualTask]) {
    translated(task.prompt, task.title, ...(task.hints ?? []));
    assert.ok(task.relations.length && task.relations.every(r => groupingTables.some(f => f.name === r)));
    assert.ok(task.expectedRows.every(row => row.length === task.columns.length));
    assert.ok(!('sql' in task) && !('solution' in task));
    if (task.independent) assert.deepEqual(task.hints, []);
    for (const lang of languages) {
      for (const column of task.columns) assert.ok(task.prompt[lang].includes(column), task.id+' '+column);
    }
  }
  assert.doesNotMatch(tasks[2].prompt.en, /total total/);
});

test('Grouping: four predictions and eleven explained checks keep the original option identities', () => {
  const quick = lessons.flatMap(l => l.question ? [l.question] : []);
  const questions = [...quick, ...checkpoint];
  assert.deepEqual(quick.map(q => q.id), [1,2,3,4].map(i => 'pg-group-q'+i));
  assert.deepEqual(checkpoint.map(q => q.id), Array.from({length:11}, (_,i) => 'pg-group-c'+(i+1)));
  assert.deepEqual(questions.map(q => q.answer), [1,2,0,1, 2,0,1,2,0,1,2,0,1,2,0]);
  for (const q of questions) {
    translated(q.prompt, q.why, ...q.options, ...q.feedback);
    assert.equal(q.options.length, 3);
    assert.equal(q.feedback.length, 3);
    for (const lang of languages) {
      assert.equal(new Set(q.options.map(o => o[lang])).size, 3);
      assert.equal(new Set(q.feedback.map(o => o[lang])).size, 3);
    }
  }
  for (const lang of languages) assert.match(checkpoint[3].why[lang], /paid/);
});

// Recompute the displayed outputs from the public tables only, in integer tiyn.
const sum = (rows, index) => rows.reduce((n,row) => n+Math.round(row[index]*100), 0)/100;
const balance = rows => rows.some(a => a[2] !== null) ? sum(rows,2) : null;
const grouped = (rows, index) => Array.from(Map.groupBy(rows, row => row[index]));
const {customers,accounts,orders,order_items:items} = data;
const paid = orders.filter(o => o[4] === 'paid');
const owner = id => customers.find(c => c[0] === id);
const paidItems = items.filter(i => paid.some(o => o[0] === i[0]));
const byMonth = grouped(paid, 3).map(([date,rows]) => [date,rows.length,sum(rows,5)]);
const bag = rows => rows.map(row => JSON.stringify(row)).sort();
function check(entry, expected) {
  const actual = entry.rows ?? entry.expectedRows;
  if (entry.order === 'exact') assert.deepEqual(actual, expected, entry.id);
  else assert.deepEqual(bag(actual), bag(expected), entry.id);
}

test('Grouping: public keys, dates, totals and all ten activity outputs reconcile', () => {
  for (const f of groupingTables) {
    const indices = f.pk.map(key => f.columns.indexOf(key));
    assert.ok(indices.length && indices.every(i => i >= 0));
    assert.equal(new Set(f.rows.map(r => JSON.stringify(indices.map(i => r[i])))).size, f.rows.length);
    assert.deepEqual(f.rows, data[f.name]);
  }
  for (const [id,client,date,month,,amount] of orders) {
    assert.ok(owner(client));
    assert.equal(date.slice(0,7)+'-01', month);
    assert.equal(sum(items.filter(i => i[0] === id), 2), amount);
  }
  assert.ok(items.every(([id,p]) => orders.some(o => o[0] === id) && data.products.some(x => x[0] === p)));
  assert.equal(sum(paid,5), 4200);
  check(tasks[0], grouped(accounts,1).map(([id,rows]) => [id,rows.length,rows.filter(a => a[2] !== null).length]));
  check(tasks[1], grouped(orders,3).flatMap(([month,rows]) => grouped(rows,4).map(([status,set]) => [month,status,set.length])));
  check(tasks[2], grouped(paid,1).filter(([,r]) => r.length >= 2).map(([id,r]) => [id,r.length,sum(r,5)]));
  check(tasks[3], grouped(accounts,1).filter(([,r]) => r.length >= 2).map(([id,r]) => [id,owner(id)[1],r.length,balance(r)]));
  check(tasks[4], customers.filter(([id]) => !orders.some(o => o[1] === id)).map(([id,name]) => [id,name]));
  check(lessons[4].manualTask, grouped(orders,1).map(([id,r]) => [id,r.length,r.filter(o => paid.includes(o)).length]));
  check(tasks[5], grouped(paid.map(o => [owner(o[1])[2],o[5]]),0).map(([city,r]) => [city,sum(r,1)]));
  check(tasks[6], grouped(paid,1).map(([id,r]) => [id,sum(r,5)]));
  check(tasks[7], grouped(paidItems,1).map(([id,r]) => [id,sum(r,2)]).filter(([,v]) => v > 900)
    .sort((a,b) => b[1]-a[1] || a[0]-b[0]));
  check(tasks[8], byMonth.toSorted((a,b) => a[0].localeCompare(b[0])));
});

test('Grouping: all example outputs illustrate their own question, including missing rows and repeated amounts', () => {
  const examples = lessons.map(l => l.example);
  check(examples[0], grouped(customers,2).map(([city,r]) => [city,r.length,city === null ? 0 : r.length]));
  check(examples[1], grouped(orders.filter(o => o[1] === 102),4).map(([status,r]) => [102,status,r.length]));
  check(examples[2], grouped(paid,1).map(([id,r]) => [id,sum(r,5)]).filter(([,v]) => v >= 1000));
  check(examples[3], [102,103,104].map(id => {
    const rows = accounts.filter(a => a[1] === id);
    return [id,Math.max(1,rows.length),rows.length,balance(rows)];
  }));
  check(examples[4], lessons[4].manualTask.expectedRows.filter(([id]) => [102,105].includes(id)));
  const lines = items.filter(([id]) => id === 201);
  check(examples[5], [[201,lines.length,lines.length*orders.find(o => o[0] === 201)[5],sum(lines,2)]]);
  assert.equal(examples[6].order, 'exact');
  check(examples[6], byMonth.map(([date,,v]) => [date,v]).sort((a,b) => b[1]-a[1] || a[0].localeCompare(b[0])));
});
