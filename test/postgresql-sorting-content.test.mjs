import test from 'node:test';
import assert from 'node:assert/strict';
import {postgresqlSorting as p} from '../content/level-1/sorting.mjs';
import {databaseIntro} from '../content/level-1/database-intro.mjs';

const lessons=['order-by-results','ascending-descending','multiple-sort-keys','stable-order',
 'nulls-placement','limit-offset','stable-pages'];
const ids=['pg-sort-ids','pg-sort-desc','pg-sort-keys','pg-sort-ties','pg-sort-nulls','pg-sort-limit','pg-sort-second-page'];
const lesson=id=>p.lessons.find(x=>x.id===id);
function l(x,at){
 for(const lang of ['ru','kk','en'])assert.ok(typeof x?.[lang]==='string'&&x[lang].trim(),at+' '+lang);
 assert.doesNotMatch(x.en,/[А-Яа-яЁё]/u,at);
}
test('seven original trilingual lessons separate output order from filtering or stored order',()=>{
 assert.equal(p.id,'postgresql-sorting');assert.equal(p.levelId,'level-1');
 l(p.title,'title');l(p.goal,'goal');
 assert.deepEqual(p.lessons.map(x=>x.id),lessons);
 assert.deepEqual(p.lessons.flatMap(x=>x.taskIds),ids);
 for(const x of p.lessons){
  for(const k of ['title','goal','theory','plain','mistake'])l(x[k],x.id+' '+k);
  assert.ok(x.theory.en.includes('\n\n'));
  l(x.example.title,x.id+' example');l(x.example.description,x.id+' description');
  assert.equal(x.example.language,'sql');
  assert.match(x.example.code,/SELECT[\s\S]+FROM clients[\s\S]+ORDER BY/i);
  assert.doesNotMatch(x.example.code,/\b(?:WHERE|JOIN|GROUP BY|UPDATE|INSERT|DELETE)\b/);
  assert.ok(x.sourceIds.length&&x.sourceIds.every(id=>p.sources.some(s=>s.id===id)),x.id);
 }
});
test('dedicated fixture and all seven positional contracts retain alias, NULL, tie and page cases',()=>{
 const tuples=[[104,'Miras','Almaty'],[101,'Aida','Almaty'],[108,'Dana','Astana'],[103,'Dana','Astana'],
  [106,'Aida',null],[102,'Aida',null],[107,'Miras','Shymkent'],[105,'Aida','Astana']];
 assert.equal(p.fixture.table,'clients');assert.deepEqual(p.fixture.columns,databaseIntro.fixture.columns);
 assert.deepEqual(p.fixture.rows,tuples);assert.notEqual(p.fixture.rows,databaseIntro.fixture.rows);
 assert.deepEqual(p.tasks.map(t=>t.id),ids);
 assert.deepEqual(p.tasks.map(t=>t.columns),[['id','name'],['client_id','name'],['city','name','id'],
  ['id','name'],['id','city'],['id','name'],['id','name','city']]);
 const [a,b,c,d,e,f,g]=p.tasks.map(t=>t.expectedRows);
 assert.deepEqual(a.map(r=>r[0]),[101,102,103,104,105,106,107,108]);
 assert.deepEqual(b.map(r=>r[0]),[108,107,106,105,104,103,102,101]);
 assert.deepEqual(c.map(r=>r[2]),[104,101,103,108,105,107,102,106]);
 assert.deepEqual(d.map(r=>r[0]),[106,105,102,101,108,103,107,104]);
 assert.deepEqual(e.map(r=>r[0]),[102,106,101,104,103,105,108,107]);
 assert.deepEqual(e.slice(0,2),[[102,null],[106,null]]);
 assert.deepEqual(f,[[102,'Aida'],[103,'Dana']]);
 assert.deepEqual(g,[[103,'Dana','Astana'],[108,'Dana','Astana']]);
 for(const t of p.tasks){
  l(t.title,t.id);l(t.prompt,t.id);assert.equal(t.order,'exact');
  if(t.independent){assert.equal(t.id,ids.at(-1));assert.equal(t.starter,'');assert.equal(t.hints.length,0);}
  else{assert.match(t.starter,/SELECT[\s\S]+FROM clients[\s\S]+ORDER BY[\s\S]*\.\.\./);
   assert.equal(t.hints.length,2);t.hints.forEach(h=>l(h,t.id));}
 }
});
test('precision and scope: complete order, directions, null defaults and snapshot caveat',()=>{
 for(const part of ['queries-order.html','queries-limit.html','tutorial-select.html','transaction-iso.html'])
  assert.ok(p.sources.some(s=>s.url==='https://www.postgresql.org/docs/18/'+part),part);
 for(const s of p.sources){l(s.title,s.id);l(s.relevance,s.id);}
 assert.match(lesson('ascending-descending').theory.en,/ASC.*default/);
 assert.match(lesson('multiple-sort-keys').theory.en,/only when.*tie/i);
 assert.match(lesson('stable-order').theory.en,/unique id/i);
 assert.match(lesson('nulls-placement').theory.en,/ASC.*NULLS LAST.*DESC.*NULLS FIRST/);
 assert.match(lesson('limit-offset').theory.en,/OFFSET.*skip/);
 assert.match(lesson('stable-pages').theory.en,/fixed snapshot/i);
 assert.match(lesson('stable-pages').theory.en,/\binsert\w*/i);
 assert.match(lesson('stable-pages').theory.en,/\bdelet\w*/i);
});
test('independent scenarios and quick checks contain meaningful target-specific feedback',()=>{
 const quick=p.lessons.flatMap(x=>x.question?[x.question]:[]),all=[...quick,...p.checkpoint];
 assert.ok(quick.length>=4);assert.equal(p.checkpoint.length,9);
 assert.equal(new Set(all.map(q=>q.id)).size,all.length);
 assert.equal(new Set(all.map(q=>q.prompt.en)).size,all.length);
 for(const q of all){
  assert.equal(q.feedback.length,4,q.id);assert.equal(q.options.length,4,q.id);
  assert.deepEqual(q.why,q.feedback[q.answer],q.id);
  assert.equal(new Set(q.feedback.map(x=>x.en)).size,4,q.id);
  for(const x of [q.prompt,q.why,...q.options,...q.feedback])l(x,q.id);
 }
});
