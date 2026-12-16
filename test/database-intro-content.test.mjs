import test from 'node:test';
import assert from 'node:assert/strict';
import {databaseIntro} from '../content/level-1/database-intro.mjs';

const languages=['ru','kk','en'];
function localized(value,label){
 for(const locale of languages)assert.ok(typeof value?.[locale]==='string'&&value[locale].trim(),label+' / '+locale);
 assert.doesNotMatch(value.en,/[А-Яа-яЁё]/u,label);
}
const {lessons,tasks,checkpoint,sources,fixture}=databaseIntro;
const taskIds=['db-list-clients','db-find-aida','db-missing-city'];
test('database introduction has seven ordered trilingual lessons and scoped task links',()=>{
 assert.equal(databaseIntro.levelId,'level-1');
 assert.equal(databaseIntro.id,'database-intro');
 localized(databaseIntro.title,'module title');
 localized(databaseIntro.goal,'module goal');
 assert.equal(lessons.length,7);
 assert.equal(new Set(lessons.map(l=>l.id)).size,7);
 const seen=new Set();
 for(const lesson of lessons){
  for(const field of ['title','goal','theory','plain','mistake'])localized(lesson[field],lesson.id+'.'+field);
  assert.ok(lesson.example,lesson.id);
  localized(lesson.example.description,lesson.id+'.example');
  assert.ok(lesson.example.title,lesson.id); if(lesson.example.code!==undefined)assert.ok(lesson.example.code.trim(),lesson.id);
  assert.ok(lesson.sourceIds.length,lesson.id);
  assert.ok(lesson.sourceIds.every(id=>sources.some(s=>s.id===id)),lesson.id);
  for(const id of lesson.taskIds){assert.ok(taskIds.includes(id));seen.add(id);}
 }
 assert.deepEqual([...seen],taskIds);
 assert.ok(lessons.every(l=>l.theory.en!==l.plain.en));
 assert.match(lessons.at(-1).theory.en,/IS NULL/);
 assert.match(lessons.at(-1).theory.en,/without ORDER BY/i);
});
test('real database primer references are visible with a clear purpose',()=>{
 assert.deepEqual(sources.map(s=>s.url),[
  'https://www.postgresql.org/docs/18/tutorial.html',
  'https://edu.postgrespro.ru/sql_primer.pdf',
  'https://cs50.harvard.edu/sql/'
 ]);
 for(const source of sources){
  localized(source.title,source.id+'.title');
  localized(source.relevance,source.id+'.relevance');
 }
 assert.match(sources[2].relevance.en,/SQLite/);
});
test('SQL practice retains duplicate names, true NULLs and row multiplicity',()=>{
 assert.deepEqual(tasks.map(t=>t.id),taskIds);
 assert.equal(fixture.table,'clients');
 assert.deepEqual(fixture.columns,[{name:'id',type:'integer',nullable:false},
  {name:'name',type:'text',nullable:false},{name:'city',type:'text',nullable:true}]);
 assert.deepEqual(fixture.rows,[[101,'Aida','Almaty'],[102,'Aida',null],[103,'Dana','Astana'],[104,'Miras','Almaty']]);
 assert.deepEqual(tasks.map(t=>t.columns),[['id','name'],['id','name'],['id','city']]);
 assert.deepEqual(tasks.map(t=>t.expectedRows),[
  [[101,'Aida'],[102,'Aida'],[103,'Dana'],[104,'Miras']],
  [[101,'Aida'],[102,'Aida']],
  [[102,null]]
 ]);
 for(const t of tasks){
  localized(t.title,t.id+'.title');localized(t.prompt,t.id+'.prompt');
  assert.equal(t.order,'any');
 }
 assert.deepEqual(tasks.map(t=>t.independent),[false,false,true]);
 assert.ok(tasks.slice(0,2).every(t=>t.starter.includes('SELECT')&&t.starter.includes('...')));
 assert.equal(tasks.at(-1).starter,'');
});
test('checkpoint is independent of runnable samples and explains each answer',()=>{
 assert.ok(checkpoint.length>=7);
 assert.equal(new Set(checkpoint.map(q=>q.id)).size,checkpoint.length);
 const examples=new Set(lessons.map(l=>l.example.code));
 for(const q of checkpoint){
  localized(q.prompt,q.id+'.prompt');
  localized(q.why,q.id+'.why');
  assert.ok(q.options.length>=3&&q.feedback.length===q.options.length,q.id);
  assert.ok(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.options.length,q.id);
  assert.ok(!q.code||!examples.has(q.code),q.id);
  assert.equal(new Set(q.options.map(x=>x.en)).size,q.options.length,q.id);
  assert.equal(new Set(q.feedback.map(x=>x.en)).size,q.options.length,q.id);
  q.options.forEach(o=>localized(o,q.id+'.option'));
  q.feedback.forEach(f=>localized(f,q.id+'.feedback'));
 }
});
