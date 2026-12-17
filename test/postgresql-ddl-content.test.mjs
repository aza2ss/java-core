import assert from 'node:assert/strict';
import test from 'node:test';
import {sqlCatalogue} from '../content/level-1/catalogue.mjs';
import {postgresqlDdl as course} from '../content/level-1/ddl.mjs';
import {checkSchemaChoices,makeSchemaPractice} from '../src/components/schema-practice.mjs';
import {escapeHtml} from '../src/components/html.mjs';
import {makeDatabaseCourse,renderSqlChoices} from '../src/components/database-course.mjs';

const langs=['ru','kk','en'];
const {lessons,tasks,checkpoint,sources}=course;
const quick=lessons.flatMap(l=>l.question?[l.question]:[]);
function localized(value){
 for(const lang of langs){
  assert.ok(value?.[lang]?.trim(),JSON.stringify(value));
  assert.doesNotMatch(value[lang],/\s\|\s|\bundefined\b|=\s*NULL\b|https?:\/\//);
 }
}

test('DDL 13: eight linked lessons, bounded practice and trilingual sources',()=>{
 assert.equal(course.id,'postgresql-ddl');
 assert.equal(course.levelId,'level-1');
 assert.equal(lessons.length,8);
 assert.deepEqual(lessons.map((l,i)=>l.question?i+1:null).filter(Boolean),[2,3,5,7]);
 assert.equal(checkpoint.length,10);
 assert.deepEqual(tasks.map(t=>t.stage),['A','A','B','debug','B','C','capstone']);
 const all=[course,...lessons,...tasks,...quick,...checkpoint,...sources];
 const otherIds=new Set(sqlCatalogue.filter(e=>e.module.id!==course.id).flatMap(({module:m})=>
  [m,...m.lessons,...m.lessons.map(l=>l.question).filter(Boolean),...m.tasks,...m.checkpoint,...m.sources].map(x=>x.id)));
 assert.equal(new Set(all.map(x=>x.id)).size,all.length);
 for(const {id} of all){
  assert.match(id,/^[a-z0-9]+(-[a-z0-9]+)*$/);
  assert.ok(!otherIds.has(id),id);
 }
 [course.title,course.goal].forEach(localized);
 for(const s of sources){
  [s.title,s.relevance].forEach(localized);
  assert.equal(new URL(s.url).protocol,'https:');
  assert.ok(lessons.some(l=>l.sourceIds.includes(s.id)),s.id);
 }
 assert.deepEqual(new Set(lessons.flatMap(l=>l.taskIds)),new Set(tasks.map(t=>t.id)));
 for(const l of lessons){
  [l.title,l.goal,l.theory,l.plain,l.mistake,l.example.description].forEach(localized);
  assert.ok(l.example.diagram===true&&l.example.code&&!l.example.engine);
  assert.doesNotMatch(l.example.code,/\b(?:DROP|DELETE FROM|TRUNCATE)\b/i);
  assert.ok(l.sourceIds.some(id=>sources.some(s=>s.id===id&&s.url.startsWith('https://www.postgresql.org/docs/18/'))));
  assert.ok(l.sourceIds.every(id=>sources.some(s=>s.id===id)));
  for(const lang of langs){
   assert.ok(l.plain[lang].split('\n\n').length>=2,l.id+' '+lang);
   assert.ok(l.theory[lang].length>120);
  }
 }
 for(const lang of langs){
  const prose=lessons.map(l=>l.theory[lang]).join(' ');
  for(const topic of ['CREATE DATABASE','CREATE TABLE','ALTER TABLE','DROP TABLE','PRIMARY KEY','FOREIGN KEY','NOT NULL',
    'UNIQUE','DEFAULT','CHECK','GENERATED ALWAYS AS IDENTITY','ON DELETE','ON UPDATE','CASCADE'])assert.ok(prose.includes(topic),topic);
  assert.match(lessons[4].theory[lang],/numeric\(12,2\)/);
  assert.match(lessons[4].theory[lang],/btrim/);
  assert.match(lessons[7].theory[lang],/CASCADE/);
 }
 assert.match(lessons[5].example.code,/CREATE TABLE demo13_customers[\s\S]+CREATE TABLE demo13_accounts[\s\S]+REFERENCES demo13_customers\(id\)/);
});

test('DDL 13: canonical answer indices and individual explanations survive reordered displays',()=>{
 assert.deepEqual(checkpoint.map(q=>q.answer),[1,2,0,1,2,0,1,2,0,1]);
 assert.deepEqual(quick.map(q=>q.answer),[1,0,1,2]);
 for(const q of [...quick,...checkpoint]){
  [q.prompt,q.why,...q.options,...q.feedback].forEach(localized);
  assert.equal(q.options.length,q.feedback.length);
  assert.equal(q.options.length,3);
  for(const lang of langs){
   const txt=v=>v[lang];
   assert.equal(new Set(q.options.map(txt)).size,3);
   assert.equal(new Set(q.feedback.map(txt)).size,3);
   const settings={ui:(...labels)=>labels[langs.indexOf(lang)],txt,inline:txt,key:'data-sql-answer',savedOrder:[2,0,1]};
   const fresh=renderSqlChoices(q,null,settings);
   assert.doesNotMatch(fresh,/quiz-feedback|class="correct"/);
   assert.deepEqual([...fresh.matchAll(/data-sql-answer="(\d)"/g)].map(m=>Number(m[1])),[2,0,1]);
   for(const pick of [0,1,2]){
    const html=renderSqlChoices(q,pick,settings);
    assert.ok(html.includes(txt(q.why)));
    assert.ok(html.includes('data-sql-answer="'+q.answer+'" disabled class="correct"'));
    if(pick!==q.answer)assert.ok(html.includes(txt(q.feedback[pick])));
   }
  }
 }
});

// Independent marking contract. These are finite learner choices, not SQL parsers or DB checks.
const allowed=[
 {code:['required'],note:['free']},
 {generator:['always'],key:['primary']},
 {email:['optional-unique'],pair:['primary','unique']},
 {default:['zero'],missing:['forbidden'],amount:['minimum','reversed']},
 {link:['required'],remove:['restrict'],rename:['cascade']},
 {old:['nulls'],next:['defaulted'],tighten:['blocked']},
 {code:['primary','unique'],blank:['trim'],id:['always-key'],parent:['required'],remove:['restrict'],
  rename:['cascade'],number:['minimum','positive'],scope:['book']},
];
test('DDL 13: exhaustively score every declared combination, including equivalent designs',()=>{
 for(const [i,task] of tasks.entries()){
  [task.title,task.prompt].forEach(localized);
  assert.equal(task.kind,'schema');
  assert.equal(task.independent,i===6);
  assert.ok(task.diagram&&!task.starter&&!task.expectedRows&&!task.hints&&!task.engine);
  assert.ok(task.fields.length<=8&&task.solutions.length<=8);
  const rules=allowed[i];
  assert.deepEqual(task.fields.map(f=>f.id),Object.keys(rules));
  assert.equal(checkSchemaChoices(task,{}).status,'incomplete');
  for(const f of task.fields){
   [f.label,f.explain,...f.options.map(o=>o.label)].forEach(localized);
   const options=f.options.map(o=>o.id);
   assert.equal(new Set(options).size,options.length);
   assert.ok(options.length<=8&&options.length>rules[f.id].length);
   assert.ok(rules[f.id].every(id=>options.includes(id)));
   assert.ok(options.every(id=>/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)));
   for(const lang of langs)assert.equal(new Set(f.options.map(o=>o.label[lang])).size,options.length);
   const bogus={...task.solutions[0],[f.id]:'not an authored choice'};
   assert.deepEqual(checkSchemaChoices(task,bogus),{status:'incomplete',misses:[f.id]});
  }
  const choices={};
  let accepted=0;
  function walk(n){
   const field=task.fields[n];
   if(field){
    for(const option of field.options){choices[field.id]=option.id;walk(n+1);}
    return;
   }
   const misses=Object.keys(rules).filter(k=>!rules[k].includes(choices[k]));
   if(!misses.length)accepted++;
   assert.deepEqual(checkSchemaChoices(task,choices),{status:misses.length?'incorrect':'passed',misses});
  }
  walk(0);
  assert.equal(accepted,task.solutions.length,task.id);
 }
});

test('DDL 13: schema renderer shows only finite choices before submission, not counterexamples or a runner',()=>{
 for(const lang of langs){
  const txt=v=>v[lang];
  const practice=makeSchemaPractice({ui:(...labels)=>labels[langs.indexOf(lang)],txt,inline:txt,getState:()=>({drafts:{}})});
  for(const task of tasks){
   const rendered=practice.render(task);
   assert.doesNotMatch(rendered,/<textarea|<input|data-sql-run|data-sql-editor/);
   assert.equal(rendered.match(/<select /g).length,task.fields.length);
   for(const f of task.fields)assert.ok(!rendered.includes(txt(f.explain)));
  }
 }
});

test('DDL 13: concrete boundary cases, not just a preferred notation',()=>{
 const result=(i,overrides)=>checkSchemaChoices(tasks[i],{...tasks[i].solutions[0],...overrides}).status;
 assert.equal(result(2,{pair:'primary'}),'passed');
 assert.equal(result(2,{pair:'unique'}),'passed');
 assert.equal(result(3,{amount:'reversed'}),'passed');
 assert.equal(result(3,{amount:'positive'}),'incorrect');
 assert.equal(result(3,{missing:'allowed'}),'incorrect');
 assert.equal(result(4,{remove:'deferred'}),'incorrect');
 assert.equal(result(5,{old:'defaulted'}),'incorrect');
 assert.equal(result(5,{tighten:'recreate'}),'incorrect');
 assert.equal(result(6,{code:'unique',number:'positive'}),'passed');
 for(const [key,value] of Object.entries({code:'free',blank:'nonempty',id:'manual-key',parent:'optional',remove:'deferred',
  rename:'restrict',number:'zero',scope:'global'}))assert.equal(result(6,{[key]:value}),'incorrect',key);
 assert.match(tasks[3].prompt.en,/finite/i);
 assert.match(tasks[6].prompt.en,/spaces/);
 assert.match(tasks[6].prompt.en,/defer/);
 assert.match(tasks[6].fields.find(f=>f.id==='id').explain.en,/77/);
 assert.match(tasks[6].fields.find(f=>f.id==='number').explain.en,/NULL/);
});

test('DDL 13: existing course renderer reads module, lessons, tasks and references without an editor',()=>{
 for(const [i,lang] of langs.entries()){
  const state={progress:{},drafts:{},lessonChecks:{},quiz:{}};
  const main={querySelector:()=>null,querySelectorAll:()=>[]};
  const txt=v=>escapeHtml(v[lang]),root='sql/ddl';
  // Content contract only: not a browser, registered route, user profile or live database.
  const view=makeDatabaseCourse({module:course,root,order:13,document:main,main,location:{hash:''},
   ui:(...labels)=>labels[i],txt,inline:txt,getState:()=>state,persist:()=>{},
   pageIntro:(title,subtitle)=>title+' '+subtitle,goLink:(to,label)=>'<a href="#'+to+'">'+label+'</a>'});
  function render(section,id){
   const path=[root,section,id].filter(Boolean).join('/');
   view.open({path,sql:{view:section,id}});
   assert.equal(state.resume,path);
   assert.doesNotMatch(main.innerHTML,/undefined|<textarea|id="sql-(run|check|code)"|data-sql-native-example/);
   return main.innerHTML;
  }
  assert.match(render(),/data-sql-module="postgresql-ddl"/);
  assert.match(render('practice'),/data-sql-practice-stage="capstone"/);
  for(const l of lessons){
   const html=render('lesson',l.id);
   assert.ok(html.includes(txt(l.title))&&html.includes(txt(l.example.description)));
   assert.match(html,/<details class="plain-explanation">[\s\S]*?<\/details>[\s\S]*data-sql-schema-diagram/);
  }
  for(const t of tasks){
   const html=render('task',t.id);
   assert.ok(html.includes(txt(t.title))&&html.includes('data-schema-form'));
   for(const f of t.fields)assert.ok(!html.includes(txt(f.explain)));
  }
  const sourcesPage=render('sources');
  for(const source of sources)assert.ok(sourcesPage.includes(source.url));
  assert.deepEqual(state.progress,{});
 }
});

// Optional instructor illustrations. These fictional values stay in this test;
// no database, server, user text, or commands are involved.
test('DDL 13: synthetic examples distinguish boundary, missing value and over-constrained rules',()=>{
 for(const choice of tasks[3].solutions){
  const accepts=n=>n===null?choice.missing!=='forbidden':
   choice.amount==='minimum'?n>=0:choice.amount==='reversed'?0<=n:n>0;
  const omitted=choice.default==='zero'?0:undefined;
  assert.deepEqual([omitted,0,0.01,null,-0.01].map(accepts),[true,true,true,false,false]);
 }
 for(const choice of tasks[6].solutions){
  const books=new Set(['A','B']),copies=[];
  const addBook=code=>code!==null&&(!books.has(code)||choice.code==='free')&&
   (choice.blank!=='trim'||code.replace(/^ +| +$/g,'').length>0);
  assert.deepEqual(['A',null,'','   ','C'].map(addBook),[false,false,false,false,true]);
  const addCopy=([code,no,id])=>{
   if(id!==undefined&&choice.id==='always-key')return false;
   if(!books.has(code)&&choice.parent==='required')return false;
   if(no===null||!(choice.number==='minimum'?no>=1:no>0))return false;
   if(copies.some(([book,num])=>num===no&&(choice.scope==='global'||code===book)))return false;
   copies.push([code,no]);return true;
  };
  assert.deepEqual([['A',1],['A',2],['B',1],['A',1],['X',1],[null,1],['A',null],['A',0],['B',-1],['B',2,77]].map(addCopy),
   [true,true,true,false,false,false,false,false,false,false]);
  const blocksBook=code=>choice.remove==='restrict'&&copies.some(([book])=>book===code);
  assert.equal(blocksBook('A'),true);
  const afterRename=copies.map(([book,no])=>[book==='A'&&choice.rename==='cascade'?'C':book,no]);
  assert.deepEqual(afterRename,[['C',1],['C',2],['B',1]]);
 }
});
