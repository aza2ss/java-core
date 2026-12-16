import test from 'node:test';
import assert from 'node:assert/strict';
import {postgresqlIntro as p} from '../content/level-1/postgresql-intro.mjs';
import {databaseIntro} from '../content/level-1/database-intro.mjs';

function located(text,where){
 for(const lang of ['ru','kk','en'])assert.ok(text?.[lang]?.trim(),where+' '+lang);
 assert.doesNotMatch(text.en,/[А-Яа-яЁё]/u,where);
}
test('Module 02 has seven complete lessons and reuses Module 01 synthetic fixture',()=>{
 assert.equal(p.id,'postgresql-intro');
 assert.equal(p.levelId,'level-1');
 located(p.title,'module title');located(p.goal,'module goal');
 assert.equal(p.fixture,databaseIntro.fixture);
 assert.deepEqual(p.tasks,[]);
 assert.deepEqual(p.lessons.map(l=>l.id),['postgresql-components','install-postgresql-windows',
  'connect-local','choose-a-client','database-and-schema','create-clients-table','verify-your-database']);
 for(const lesson of p.lessons){
  for(const k of ['title','goal','theory','plain','mistake'])located(lesson[k],lesson.id+'.'+k);
  located(lesson.example.description,lesson.id+'.example');
  assert.ok(lesson.theory.en.split('\n\n').length>=2,lesson.id);
  assert.notDeepEqual(lesson.theory,lesson.plain);
  assert.ok(lesson.sourceIds.length&&lesson.sourceIds.every(id=>p.sources.some(s=>s.id===id)),lesson.id);
  assert.deepEqual(lesson.taskIds,[]);
 }
 assert.ok(p.lessons.filter(x=>x.question).length>=4);
 for(const l of ['connect-local','database-and-schema','verify-your-database'])assert.ok(p.lessons.find(x=>x.id===l).question,l);
});

test('resources refer to PostgreSQL 18, verified client documentation and Morgunov',()=>{
 const urls=p.sources.map(s=>s.url);
 for(const url of ['https://www.postgresql.org/download/windows/',
  'https://www.postgresql.org/docs/18/tutorial-createdb.html',
  'https://www.postgresql.org/docs/18/tutorial-accessdb.html',
  'https://edu.postgrespro.ru/sql_primer.pdf'])assert.ok(urls.includes(url),url);
 for(const s of p.sources){
  located(s.title,s.id+'.title');located(s.relevance,s.id+'.relevance');
  assert.equal(new URL(s.url).protocol,'https:');
 }
 const notes=p.lessons.map(l=>l.theory.en).join(' ');
 for(const s of ['PostgreSQL 18','psql','pgAdmin','DBeaver','localhost','5432','banking_db','public.clients'])assert.ok(notes.includes(s),s);
});

test('workshop separates connect/create/reconnect/seed/verify and shows local self-check',()=>{
 const w=p.workshop,ids=w.steps.map(s=>s.id);
 assert.equal(new Set(ids).size,ids.length);
 for(const s of w.steps){
  located(s.title,s.id+'.title');located(s.text,s.id+'.text');
  if(s.code)assert.ok(['sql','terminal','psql'].includes(s.language),s.id);
 }
 for(const id of ['connect','create-db','reconnect','create-table','seed','verify'])assert.ok(ids.includes(id),id);
 assert.ok(ids.indexOf('create-db')<ids.indexOf('reconnect')&&ids.indexOf('reconnect')<ids.indexOf('create-table'));
 assert.match(w.steps.find(s=>s.id==='create-db').code,/^CREATE DATABASE banking_db;$/);
 assert.match(w.steps.find(s=>s.id==='create-table').code,/CREATE TABLE public\.clients/);
 assert.doesNotMatch(w.steps.map(s=>s.code??'').join('\n'),/\b(DROP|TRUNCATE|ALTER ROLE)\b/i);
 assert.equal(w.verificationQuery,w.steps.find(s=>s.id==='verify').code);
 assert.match(w.verificationQuery,/^SELECT\s+id, name, city/i);
 assert.deepEqual(w.columns,['id','name','city']);assert.deepEqual(w.expectedRows,databaseIntro.fixture.rows);
 located(w.selfCheck,'workshop self-check');
 assert.match(w.selfCheck.en,/self.check|not automatically graded/i);
});

test('eight independent checkpoint questions explain every answer and never reuse practice IDs',()=>{
 const local=p.lessons.flatMap(l=>l.question?[l.question]:[]);
 assert.equal(p.checkpoint.length,8);
 const bank=[...local,...p.checkpoint];
 assert.equal(new Set(bank.map(q=>q.id)).size,bank.length);
 assert.equal(new Set(bank.map(q=>q.prompt.en)).size,bank.length);
 for(const q of bank){
  located(q.prompt,q.id+'.prompt');located(q.why,q.id+'.why');
  assert.equal(q.options.length,4);
  assert.equal(q.feedback.length,q.options.length);
  assert.ok(Number.isInteger(q.answer)&&q.options[q.answer],q.id);
  assert.deepEqual(q.why,q.feedback[q.answer]);
  q.options.forEach(s=>located(s,q.id+'.option'));
  q.feedback.forEach(s=>located(s,q.id+'.feedback'));
  assert.equal(new Set(q.feedback.map(s=>s.en)).size,4,q.id);
 }
});
