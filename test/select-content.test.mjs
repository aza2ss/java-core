import test from 'node:test';
import assert from 'node:assert/strict';
import {postgresqlSelect as p} from '../content/level-1/select.mjs';
import {databaseIntro} from '../content/level-1/database-intro.mjs';

const ids=['pg-select-client-names','pg-select-name-city','pg-select-aliases','pg-select-distinct-cities',
 'pg-select-calculated','pg-select-distinct-pairs'];
const lesson=id=>p.lessons.find(l=>l.id===id);
function text(v,where){
 for(const lang of ['ru','kk','en'])assert.ok(v?.[lang]?.trim(),where+' '+lang);
 assert.doesNotMatch(v.en,/[А-Яа-яЁё]/u,where);
}
test('Module 04 delivers seven trilingual lessons with linked graded practice',()=>{
 assert.equal(p.levelId,'level-1');assert.equal(p.id,'postgresql-select');
 assert.equal(p.fixture,databaseIntro.fixture);
 text(p.title,'module title');text(p.goal,'module goal');
 assert.deepEqual(p.lessons.map(l=>l.id),['select-and-from','pick-columns','select-star','column-aliases',
  'distinct-tuples','calculated-columns','sql-comments']);
 const linked=new Set();
 for(const l of p.lessons){
  for(const key of ['title','goal','theory','plain','mistake'])text(l[key],l.id);
  text(l.example.title,l.id);text(l.example.description,l.id);
  assert.ok(l.example.code&&l.example.language==='sql');
  assert.ok(l.sourceIds.length&&l.sourceIds.every(id=>p.sources.some(s=>s.id===id)),l.id);
  l.taskIds.forEach(id=>linked.add(id));
 }
 assert.deepEqual([...linked],ids);
});
test('selection and grading keep exact column order, aliases, current public duplicates and NULLs',()=>{
 assert.deepEqual(p.tasks.map(t=>t.id),ids);
 assert.deepEqual(p.tasks.map(t=>t.columns),[
  ['name'],['city','name'],['customer_id','customer_name'],['city'],['next_id'],['name','city']
 ]);
 assert.deepEqual(p.tasks.map(t=>t.expectedRows),[
  [['Aida'],['Aida'],['Dana'],['Miras']],
  [['Almaty','Aida'],[null,'Aida'],['Astana','Dana'],['Almaty','Miras']],
  [[101,'Aida'],[102,'Aida'],[103,'Dana'],[104,'Miras']],
  [['Almaty'],[null],['Astana']],
  [[1101],[1102],[1103],[1104]],
  [['Aida','Almaty'],['Aida',null],['Dana','Astana'],['Miras','Almaty']]
 ]);
 for(const t of p.tasks){
  assert.equal(t.order,'any');
  text(t.title,t.id);text(t.prompt,t.id);
  assert.equal(t.independent,t.id===ids.at(-1));
  if(t.independent){assert.equal(t.starter,'');assert.ok(!t.hints?.length);}
  else{
   assert.match(t.starter,/SELECT[\s\S]*FROM clients;/);
   assert.ok(t.starter.includes('...'));
   assert.equal(t.hints.length,2);t.hints.forEach(h=>text(h,t.id));
  }
 }
});
test('sources and explanation distinguish row order, tuple equality, alias and integer arithmetic',()=>{
 for(const url of ['https://www.postgresql.org/docs/18/sql-select.html','https://www.postgresql.org/docs/18/tutorial-select.html',
  'https://www.postgresql.org/docs/18/queries-select-lists.html','https://www.postgresql.org/docs/18/sql-syntax-lexical.html',
  'https://edu.postgrespro.ru/sql_primer.pdf'])assert.ok(p.sources.some(s=>s.url===url),url);
 for(const s of p.sources){text(s.title,s.id);text(s.relevance,s.id);}
 assert.match(lesson('distinct-tuples').theory.en,/entire.*tuple|whole.*tuple/i);
 assert.match(lesson('distinct-tuples').theory.en,/NULL/);
 assert.match(lesson('pick-columns').theory.en,/row order/i);
 assert.match(lesson('column-aliases').theory.en,/does not rename/);
 assert.match(lesson('calculated-columns').theory.en,/integer division.*toward zero/i);
 assert.match(lesson('sql-comments').theory.en,/--/);assert.match(lesson('sql-comments').theory.en,/\/\*/);
});
test('independent checkpoint and local practice feedback do not repeat worksheet answers',()=>{
 const local=p.lessons.flatMap(l=>l.question?[l.question]:[]);
 assert.ok(local.length>=4);
 assert.ok(p.checkpoint.length>=8&&p.checkpoint.length<=10);
 const all=[...local,...p.checkpoint];
 assert.equal(new Set(all.map(q=>q.id)).size,all.length);
 assert.equal(new Set(all.map(q=>q.prompt.en)).size,all.length);
 for(const q of all){
  text(q.prompt,q.id);text(q.why,q.id);
  assert.equal(q.options.length,4,q.id);assert.equal(q.feedback.length,4,q.id);
  assert.deepEqual(q.why,q.feedback[q.answer],q.id);
  for(const item of [...q.options,...q.feedback])text(item,q.id);
  assert.equal(new Set(q.feedback.map(f=>f.en)).size,4,q.id);
 }
});
