import test from 'node:test';
import assert from 'node:assert/strict';
import {postgresqlTransactions as course} from '../content/level-1/transactions.mjs';
import {checkSchemaChoices,makeSchemaPractice} from '../src/components/schema-practice.mjs';
import {makeDatabaseCourse,renderSqlChoices} from '../src/components/database-course.mjs';

const languages=['ru','kk','en'];
const localized=v=>languages.every(key=>typeof v?.[key]==='string'&&v[key].trim());
const {lessons,tasks,sources,checkpoint}=course;
const quick=lessons.flatMap(l=>l.question?[l.question]:[]);
test('the boundary task supplies the debit amount, guard, and output on a direct visit',()=>{
 const query=tasks.find(t=>t.id==='pg-tx-threshold').diagram;
 assert.match(query,/UPDATE accounts\s+SET balance = balance - 300\s+WHERE id = 17 AND balance >= 300\s+RETURNING balance/);
});

test('M17 links nine original lessons, guided examples, tasks and primary sources without installing a route',()=>{
 assert.equal(course.id,'postgresql-transactions');
 assert.equal(course.levelId,'level-1');
 assert.equal(lessons.length,9);
 assert.equal(quick.length,4);
 assert.equal(checkpoint.length,12);
 assert.deepEqual(tasks.map(t=>t.stage),['A','A','A','B','B','B','C','capstone']);
 const all=[...lessons,...tasks,...quick,...checkpoint,...sources];
 assert.equal(new Set(all.map(i=>i.id)).size,all.length);
 assert.ok(all.every(i=>/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(i.id)));
 assert.ok(localized(course.title)&&localized(course.goal));
 for(const l of lessons){
  assert.ok([l.title,l.goal,l.theory,l.plain,l.example.description,l.mistake].every(localized),l.id);
  assert.ok(l.example.diagram&&l.example.code);
  assert.ok(l.sourceIds.length&&l.sourceIds.every(id=>sources.some(s=>s.id===id)));
  assert.ok(l.taskIds.every(id=>tasks.some(t=>t.id===id)));
  for(const lang of languages)assert.ok(l.theory[lang].length>150&&l.plain[lang].length>45,l.id+' '+lang);
 }
 assert.deepEqual(new Set(lessons.flatMap(l=>l.taskIds)),new Set(tasks.map(t=>t.id)));
 for(const s of sources){
  assert.ok(localized(s.title)&&localized(s.relevance)&&lessons.some(l=>l.sourceIds.includes(s.id)));
  assert.match(s.url,/^https:\/\/(?:www\.postgresql\.org\/docs\/18\/|edu\.postgrespro\.ru\/sql_primer\.pdf)/);
 }
 assert.doesNotMatch(JSON.stringify(course),/agent_notes|Instructor verification|Teacher-only|Key: |undefined|pg_temp\./);
 for(const lang of languages){
  const content=lessons.flatMap(l=>[l.theory[lang],l.mistake[lang],l.example.description[lang],l.example.code]).join(' ');
  for(const term of ['BEGIN','COMMIT','ROLLBACK','UPDATE 0','UPDATE 1','RETURNING','ON CONFLICT','SAVEPOINT','FOR UPDATE','Read Committed','Repeatable Read','Serializable','40001','40P01'])
   assert.ok(content.includes(term),lang+' '+term);
 }
});

test('answers, feedback and identities survive a reversed UI permutation; no premature solution',()=>{
 for(const q of [...quick,...checkpoint]){
  assert.ok([q.prompt,q.why,...q.options,...q.feedback].every(localized),q.id);
  assert.equal(q.options.length,q.feedback.length);
  assert.ok(q.options[q.answer]);
  for(const lang of languages){
   const ui=(...args)=>args[languages.indexOf(lang)],txt=t=>t[lang],inline=txt;
   const order=q.options.map((_,i)=>i).reverse();
   const render=picked=>renderSqlChoices(q,picked,{ui,txt,inline,key:'data-choice',savedOrder:order});
   assert.equal(new Set(q.options.map(txt)).size,q.options.length);
   assert.doesNotMatch(render(null),/quiz-feedback|class="correct"/);
   for(const i of order){
    const html=render(i);
    assert.ok(html.includes(txt(q.why)));
    assert.ok(html.includes('data-choice="'+q.answer+'" disabled class="correct"'));
    if(i!==q.answer)assert.ok(html.includes(txt(q.feedback[i])),q.id);
   }
  }
 }
 assert.match(checkpoint[0].prompt.en,/autocommit/i);
 assert.match(checkpoint[2].options[1].en,/no rows/i);
 assert.match(checkpoint[8].prompt.en,/same transaction/i);
});

test('all eight exercises work with the bounded schema grader; blank attempts do not score',()=>{
 for(const t of tasks){
  assert.ok(t.kind==='schema'&&t.starter===undefined&&t.diagram&&localized(t.prompt)&&localized(t.title));
  assert.ok(t.fields.length>1&&t.fields.length<=8&&t.solutions.length&&t.solutions.length<=8);
  assert.equal(checkSchemaChoices(t,{}).status,'incomplete');
  for(const s of t.solutions){
   assert.equal(checkSchemaChoices(t,s).status,'passed',t.id);
   assert.deepEqual(Object.keys(s).sort(),t.fields.map(f=>f.id).sort());
  }
  for(const f of t.fields){
   assert.ok(localized(f.label)&&localized(f.explain)&&f.options.every(o=>localized(o.label)));
   assert.ok(f.options.length>=2&&f.options.length<=8);
   assert.equal(new Set(f.options.map(o=>o.id)).size,f.options.length);
   const bad=f.options.find(o=>!t.solutions.some(s=>s[f.id]===o.id));
   assert.ok(bad,t.id+' '+f.id);
   assert.equal(checkSchemaChoices(t,{...t.solutions[0],[f.id]:bad.id}).status,'incorrect');
   assert.equal(checkSchemaChoices(t,{...t.solutions[0],[f.id]:'free input'}).status,'incomplete');
  }
  for(const lang of languages){
   const {render}=makeSchemaPractice({getState:()=>({drafts:{}}),txt:t=>t[lang],ui:(...a)=>a[languages.indexOf(lang)]});
   const html=render(t);
   assert.equal(html.match(/<select /g).length,t.fields.length);
   assert.doesNotMatch(html,/ selected|<textarea|undefined/);
  }
 }
 assert.ok(tasks.at(-1).independent);
 assert.ok(tasks.at(-1).solutions.length>=4);
 assert.equal(tasks[4].solutions.length,2);
});

test('existing course renderer: each localized deep lesson, exercise, quiz and sources view works offline',()=>{
 const root='sql/transactions';
 for(const lang of languages){
  const state={progress:{},drafts:{},output:{},quiz:{},lessonChecks:{},queue:{}};
  const main={querySelector:()=>null,querySelectorAll:()=>[]};
  const location={hash:''};
  const txt=t=>t[lang];
  const instance=makeDatabaseCourse({
   module:course,root,order:17,marker:'pg-transactions-v1',document:main,main,location,
   ui:(...args)=>args[languages.indexOf(lang)],txt,inline:txt,pageIntro:(...args)=>args.join(' '),
   getState:()=>state,persist(){},render(){},goLink:(path,text)=>'<a href="#'+path+'">'+text+'</a>',
  });
  function view(name,id){
   const path=[root,name,id].filter(Boolean).join('/');
   location.hash='#'+path;
   instance.open({path,sql:{view:name,id}});
   assert.doesNotMatch(main.innerHTML,/undefined|<textarea|id="sql-run"|id="sql-check"/);
   assert.equal(state.resume,path);
   return main.innerHTML;
  }
  assert.equal(view('').includes(txt(course.title)),true);
  for(const lesson of lessons){
   const html=view('lesson',lesson.id);
   assert.ok(html.includes(txt(lesson.title))&&html.includes(txt(lesson.plain)));
   assert.ok(html.indexOf('<details class="plain-explanation">')>html.indexOf(txt(lesson.theory).split('\n')[0]));
   assert.ok(html.includes('data-sql-schema-diagram'));
  }
  assert.equal(view('practice').match(/data-sql-practice-stage=/g).length,tasks.length);
  for(const task of tasks){
   const html=view('task',task.id);
   assert.ok(html.includes(txt(task.prompt))&&html.includes('data-schema-form'));
  }
  assert.ok(view('checkpoint').includes(txt(checkpoint[0].prompt)));
  assert.equal(state.quiz[course.id].initial.length,12);
  const refs=view('sources');
  assert.ok(sources.every(source=>refs.includes(source.url)));
  assert.equal(instance.done(),false);
  assert.deepEqual(state.progress,{});
 }
});
