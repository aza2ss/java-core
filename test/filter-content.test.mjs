import test from 'node:test';
import assert from 'node:assert/strict';
import {postgresqlFilter as p} from '../content/level-1/filter.mjs';
import {databaseIntro} from '../content/level-1/database-intro.mjs';
const taskIds=['pg-filter-after-id','pg-filter-conditions','pg-filter-in','pg-filter-between',
 'pg-filter-pattern','pg-filter-missing-city','pg-filter-independent'];
const lessonIds=['where-comparisons','and-or-not','in-membership','between-inclusive','like-and-ilike','is-null','unknown-in-where'];
const lesson=id=>p.lessons.find(l=>l.id===id);
function l(v,at){
 for(const lang of ['ru','kk','en'])assert.ok(typeof v?.[lang]==='string'&&v[lang].trim(),at+' '+lang);
 assert.doesNotMatch(v.en,/[А-Яа-яЁё]/u,at);
}

test('seven original RU/KK/EN filter lessons use the shared synthetic clients fixture',()=>{
 assert.equal(p.id,'postgresql-filter');assert.equal(p.levelId,'level-1');
 assert.equal(p.fixture,databaseIntro.fixture);
 l(p.title,'title');l(p.goal,'goal');
 assert.deepEqual(p.lessons.map(x=>x.id),lessonIds);
 assert.deepEqual(p.lessons.flatMap(x=>x.taskIds),taskIds);
 for(const x of p.lessons){
  for(const k of ['title','goal','theory','plain','mistake'])l(x[k],x.id+' '+k);
  assert.ok(x.theory.en.includes('\n\n'));
  l(x.example.title,x.id+' example');l(x.example.description,x.id+' description');
  assert.equal(x.example.language,'sql');
  assert.match(x.example.code,/SELECT[\s\S]+FROM clients[\s\S]+WHERE/i);
  assert.doesNotMatch(x.example.code,/\b(?:JOIN|ORDER BY|GROUP BY|UPDATE|INSERT|DELETE)\b/);
  assert.ok(x.sourceIds.length&&x.sourceIds.every(id=>p.sources.some(s=>s.id===id)),x.id);
 }
});

test('task contracts preserve all matches and nullable values; independent problem starts blank',()=>{
 assert.deepEqual(p.tasks.map(t=>t.id),taskIds);
 assert.deepEqual(p.tasks.map(t=>t.columns),[['id','name'],['id','name'],['id','name'],['id'],
  ['id','name'],['id','city'],['id','name']]);
 assert.deepEqual(p.tasks.map(t=>t.expectedRows),[
  [[103,'Dana'],[104,'Miras']],[[103,'Dana'],[104,'Miras']],
  [[101,'Aida'],[102,'Aida'],[104,'Miras']],[[102],[103]],
  [[101,'Aida'],[102,'Aida']],[[102,null]],[[103,'Dana']]
 ]);
 for(const t of p.tasks){
  l(t.title,t.id);l(t.prompt,t.id);
  assert.equal(t.order,'any');
  assert.equal(t.independent,t.id===taskIds.at(-1));
  if(t.independent){
   assert.equal(t.starter,'');assert.ok(!t.hints?.length);
   assert.doesNotMatch(t.prompt.en,/WHERE|ILIKE|SELECT|IS NOT NULL/i);
   for(const token of ['Alm','Aida','Dana','104'])assert.ok(t.prompt.en.includes(token));
  }else{
   assert.match(t.starter,/SELECT[\s\S]+FROM clients[\s\S]+WHERE[\s\S]*\.\.\./);
   assert.equal(t.hints.length,2);t.hints.forEach(h=>l(h,t.id));
  }
 }
});

test('theory distinguishes inclusivity, SQL logical order, pattern scope and UNKNOWN',()=>{
 assert.match(lesson('and-or-not').theory.en,/NOT.*AND.*OR/);
 assert.match(lesson('between-inclusive').theory.en,/includes both endpoints/i);
 assert.match(lesson('like-and-ilike').theory.en,/%.*zero or more.*_.*exactly one/);
 assert.match(lesson('like-and-ilike').theory.en,/entire string/i);
 assert.match(lesson('is-null').theory.en,/IS NULL.*IS NOT NULL/);
 assert.match(lesson('unknown-in-where').theory.en,/UNKNOWN.*not FALSE/);
 assert.match(lesson('unknown-in-where').theory.en,/NOT UNKNOWN.*UNKNOWN/);
 assert.match(lesson('unknown-in-where').theory.en,/WHERE.*only TRUE/);
 assert.ok(p.sources.some(s=>s.url==='https://edu.postgrespro.ru/sql_primer.pdf'));
 for(const part of ['functions-comparison.html','functions-logical.html','functions-matching.html','functions-comparisons.html'])
  assert.ok(p.sources.some(s=>s.url==='https://www.postgresql.org/docs/18/'+part),part);
 for(const s of p.sources){l(s.title,s.id);l(s.relevance,s.id);}
});

test('checkpoint and quick checks are independent and all four choices have individual explanations',()=>{
 const quick=p.lessons.flatMap(x=>x.question?[x.question]:[]),questions=[...quick,...p.checkpoint];
 assert.ok(quick.length>=4);assert.ok(p.checkpoint.length>=8&&p.checkpoint.length<=10);
 assert.equal(new Set(questions.map(q=>q.id)).size,questions.length);
 assert.equal(new Set(questions.map(q=>q.prompt.en)).size,questions.length);
 for(const q of questions){
  l(q.prompt,q.id);l(q.why,q.id);
  assert.equal(q.options.length,4,q.id);assert.equal(q.feedback.length,4,q.id);
  assert.deepEqual(q.why,q.feedback[q.answer],q.id);
  for(const item of [...q.options,...q.feedback])l(item,q.id);
  assert.equal(new Set(q.feedback.map(f=>f.en)).size,4,q.id);
 }
});
