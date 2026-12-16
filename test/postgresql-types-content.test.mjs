import test from 'node:test';
import assert from 'node:assert/strict';
import {postgresqlTypes as p} from '../content/level-1/postgresql-types.mjs';

const lesson=id=>p.lessons.find(l=>l.id===id);
function localized(v,at){
 for(const lang of ['ru','kk','en'])assert.ok(v?.[lang]?.trim(),at+' '+lang);
 assert.doesNotMatch(v.en,/[А-Яа-яЁё]/u,at);
}
test('Module 03 has a stable trilingual contract and no online write tasks',()=>{
 assert.equal(p.id,'postgresql-types');
 assert.equal(p.levelId,'level-1');
 assert.deepEqual(p.tasks,[]);
 assert.deepEqual(p.lessons.map(l=>l.id),['integer-types','exact-and-approximate','text-types',
  'boolean-and-null','date-and-time','uuid-identifiers','java-type-mapping']);
 localized(p.title,'title');localized(p.goal,'goal');
 for(const l of p.lessons){
  for(const k of ['title','goal','theory','plain','mistake'])localized(l[k],l.id+'.'+k);
  localized(l.example.description,l.id+' example');
  assert.ok(l.theory.en.includes('\n\n'),l.id);
  assert.notDeepEqual(l.theory,l.plain,l.id);
  assert.ok(l.sourceIds.length&&l.sourceIds.every(id=>p.sources.some(s=>s.id===id)),l.id);
  assert.deepEqual(l.taskIds,[],l.id);
 }
 for(const s of p.sources){
  assert.equal(new URL(s.url).protocol,'https:');
  localized(s.title,s.id+' title');localized(s.relevance,s.id+' relevance');
 }
 assert.ok(p.sources.some(s=>s.url==='https://jdbc.postgresql.org/documentation/query/#using-java-8-date-and-time-classes'));
 for(const topic of ['numeric','character','boolean','datetime','uuid'])
  assert.ok(p.sources.some(s=>s.url==='https://www.postgresql.org/docs/18/datatype-'+topic+'.html'));
});

test('first appearance examples cover the key semantics without unsupported performance or JDBC claims',()=>{
 for(const s of ['−32768','32767','−2147483648','2147483647','−9223372036854775808','9223372036854775807'])
  assert.ok(lesson('integer-types').theory.en.includes(s),s);
 const amounts=lesson('exact-and-approximate');
 for(const s of ['real','double precision','decimal','BigDecimal','numeric(p,s)','round'])assert.ok(amounts.theory.en.includes(s),s);
 assert.deepEqual(amounts.example.rows,[[true,false]]);
 assert.match(lesson('text-types').theory.en,/space.pad/);
 assert.match(lesson('boolean-and-null').theory.en,/IS NULL/);
 assert.match(lesson('date-and-time').theory.en,/does not retain.*IANA/);
 const java=lesson('java-type-mapping').theory.en;
 for(const s of ['LocalDate','LocalTime','LocalDateTime','OffsetDateTime','Instant','ZonedDateTime','wasNull()','Boolean','getLong','Integer, Long, or Boolean'])assert.ok(java.includes(s),s);
 assert.match(java,/does not support.*Instant.*ZonedDateTime/);
});

test('the optional local workshop declares and verifies reproducible types without affecting Module 02',()=>{
 const w=p.workshop;
 assert.deepEqual(w.steps.map(s=>s.id),['prepare','create-table','seed','verify']);
 for(const s of w.steps){localized(s.title,s.id);localized(s.text,s.id);}
 localized(w.selfCheck,'self-check');
 assert.match(w.selfCheck.en,/self-check/);
 assert.match(w.steps[0].code,/SET (TIME ZONE|TIMEZONE).*UTC/);
 assert.match(w.steps[1].code,/^CREATE TABLE public\.client_profiles_demo/);
 assert.match(w.steps[2].code,/^INSERT INTO public\.client_profiles_demo/);
 assert.doesNotMatch(w.steps.map(s=>s.code).join('\n'),/\b(DROP|TRUNCATE|CREATE DATABASE)\b/i);
 assert.equal(w.verificationQuery,w.steps[3].code);
 assert.match(w.verificationQuery,/ORDER BY branch_no;/);
 assert.deepEqual(w.columns,p.fixture.columns.map(c=>c.name));
 assert.deepEqual(w.expectedRows,p.fixture.rows);
 assert.equal(w.expectedRows.length,3);
 const value=(row,name)=>row[w.columns.indexOf(name)];
 assert.deepEqual(w.expectedRows.map(row=>value(row,'opted_in')),[true,false,null]);
 assert.deepEqual(w.expectedRows.map(row=>value(row,'monthly_fee')),['12.50','0.00','19.95']);
 assert.equal(value(w.expectedRows[0],'opened_at'),'2024-03-01 04:30:00+00');
 assert.equal(value(w.expectedRows[1],'opened_at'),value(w.expectedRows[0],'opened_at'));
});

test('eight to ten independent checkpoint questions explain all choices; quick checks use separate keys',()=>{
 const quick=p.lessons.flatMap(l=>l.question?[l.question]:[]),questions=[...quick,...p.checkpoint];
 assert.ok(quick.length>=4);
 assert.ok(p.checkpoint.length>=8&&p.checkpoint.length<=10);
 assert.equal(new Set(questions.map(q=>q.id)).size,questions.length);
 assert.equal(new Set(questions.map(q=>q.prompt.en)).size,questions.length);
 for(const q of questions){
  localized(q.prompt,q.id);localized(q.why,q.id);
  assert.equal(q.options.length,4,q.id);assert.equal(q.feedback.length,4,q.id);
  assert.deepEqual(q.why,q.feedback[q.answer],q.id);
  assert.equal(new Set(q.feedback.map(f=>f.en)).size,4,q.id);
  for(const x of [...q.options,...q.feedback])localized(x,q.id);
 }
});
