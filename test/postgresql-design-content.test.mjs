import test from 'node:test';
import assert from 'node:assert/strict';
import {postgresqlDesign as course} from '../content/level-1/design.mjs';
import {checkSchemaChoices} from '../src/components/schema-practice.mjs';
import {renderSqlChoices} from '../src/components/database-course.mjs';

const langs=['ru','kk','en'];
const {lessons,tasks,checkpoint,sources,studio}=course;
const quick=lessons.flatMap(l=>l.question?[l.question]:[]);
function localized(...texts){
 for(const t of texts)for(const lang of langs){
  assert.equal(typeof t?.[lang],'string',lang);
  assert.ok(t[lang].trim());
  assert.doesNotMatch(t[lang],/undefined|¦|\s\|\s|\uFFFD|\bTODO\b/);
 }
}
const find=id=>tasks.find(t=>t.id==='pg-design-'+id);

test('15 / a single translated teaching path; no orphan exercise, source or duplicate ID',()=>{
 assert.equal(course.id,'postgresql-design');
 assert.equal(course.levelId,'level-1');
 assert.equal(course.workshop,undefined); // An SQL workshop would replace all schema tasks.
 assert.deepEqual([lessons.length,quick.length,tasks.length,checkpoint.length],[8,4,7,12]);
 assert.deepEqual(tasks.map(t=>t.stage),['A','A','B','B','B','debug','capstone']);
 assert.equal(tasks.filter(t=>t.independent).length,1);
 const ids=[...lessons,...quick,...tasks,...checkpoint,...sources,...studio.projects].map(x=>x.id);
 assert.equal(new Set(ids).size,ids.length);
 for(const id of ids)assert.match(id,/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
 localized(course.title,course.goal);
 for(const l of lessons){
  localized(l.title,l.goal,l.theory,l.plain,l.mistake,l.example.description);
  assert.equal(l.example.diagram,true);
  assert.ok(l.example.code.trim());
  assert.ok(l.sourceIds.length && l.sourceIds.every(id=>sources.some(s=>s.id===id)));
  for(const lang of langs)assert.notEqual(l.theory[lang],l.plain[lang]);
 }
 assert.deepEqual(new Set(lessons.flatMap(l=>l.taskIds)),new Set(tasks.map(t=>t.id)));
 assert.deepEqual(new Set(lessons.flatMap(l=>l.sourceIds)),new Set(sources.map(s=>s.id)));
 for(const s of sources){
  localized(s.title,s.relevance);
  assert.equal(new URL(s.url).protocol,'https:');
 }
 assert.equal(new Set(sources.map(s=>s.url)).size,sources.length);
 assert.ok(sources.some(s=>s.url==='https://www.postgresql.org/docs/18/ddl-constraints.html'));
});

test('15 / authored keys and local feedback stay attached to the same option when shuffled',()=>{
 assert.deepEqual(quick.map(q=>q.answer),[1,0,1,0]);
 assert.deepEqual(checkpoint.map(q=>q.answer),[1,2,0,1,0,2,1,2,0,1,2,0]);
 for(const q of [...quick,...checkpoint]){
  localized(q.prompt,q.why,...q.options,...q.feedback);
  assert.equal(q.feedback.length,q.options.length);
  assert.ok(q.options[q.answer]);
  for(const lang of langs){
   assert.equal(new Set(q.options.map(o=>o[lang])).size,q.options.length);
   const savedOrder=Array.from(q.options.keys()).reverse();
   const txt=x=>x[lang],ui=(...terms)=>terms[langs.indexOf(lang)];
   for(const i of savedOrder){
    const html=renderSqlChoices(q,i,{ui,txt,inline:txt,key:'data-choice',savedOrder});
    assert.ok(html.includes(q.why[lang]));
    if(i!==q.answer)assert.ok(html.includes(q.feedback[i][lang]));
    assert.ok(html.includes('data-choice="'+q.answer+'" disabled class="correct"'));
   }
  }
 }
 const t11=checkpoint[10].why;
 assert.doesNotMatch([t11.en,t11.kk,t11.ru].join(' '),/first two|алғашқы екі|первые два/i);
 assert.match(t11.en,/groups.*owner.*date/i);
});

function* cartesian(fields,selection={}){
 if(!fields.length){yield selection;return;}
 const [f,...rest]=fields;
 for(const o of f.options)yield* cartesian(rest,{...selection,[f.id]:o.id});
}
test('15 / enumerate the full finite choice space, including valid equivalent designs',()=>{
 const expected={
  'facts':a=>a.name==='customer'&&a.time==='request'&&a.state==='request'&&a.count==='derived',
  'boundaries':a=>a.same==='no'&&a.free==='yes'&&a.other==='yes'&&a.unknown==='no',
  'topics':a=>a['per-request']==='many'&&a['per-topic']==='many'&&a.endpoints==='both'&&
   ['triple','unique'].includes(a.identity)&&a.empty==='none',
  'keys':a=>a.natural==='pair'&&a.surrogate==='id'&&a.guard==='required-pair',
  'domains':a=>['digits','integer'].includes(a.number)&&a.parents==='required'&&a.instant==='required'&&
   a.offsets==='same'&&['checked','enum'].includes(a.state)&&a.explicit==='reject',
  'repair':a=>a.scope==='branch'&&a.owner==='mandatory'&&a.state==='mandatory'&&a.assignment==='pair',
  'report':a=>a.totals==='one-zero'&&a.group==='id'&&a.include==='all'&&
   ['requests','deduplicate','precount'].includes(a.method)
 };
 assert.deepEqual(tasks.map(t=>t.id),Object.keys(expected).map(s=>'pg-design-'+s));
 for(const [suffix,accept] of Object.entries(expected)){
  const task=find(suffix);
  assert.equal(task.kind,'schema');
  assert.ok(task.diagram.trim());
  assert.equal(task.starter,undefined);
  localized(task.title,task.prompt);
  assert.ok(task.fields.length>0&&task.fields.length<=8&&task.solutions.length>0&&task.solutions.length<=8);
  assert.equal(new Set(task.fields.map(f=>f.id)).size,task.fields.length);
  for(const f of task.fields){
   localized(f.label,f.explain,...f.options.map(o=>o.label));
   assert.match(f.id,/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
   assert.ok(f.options.length>=2&&f.options.length<=8);
   assert.equal(new Set(f.options.map(o=>o.id)).size,f.options.length);
   for(const o of f.options)assert.match(o.id,/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
   for(const lang of langs)assert.equal(new Set(f.options.map(o=>o.label[lang])).size,f.options.length);
   for(const value of [undefined,'arbitrary input']){
    const result=checkSchemaChoices(task,{...task.solutions[0],[f.id]:value});
    assert.deepEqual(result,{status:'incomplete',misses:[f.id]});
   }
  }
  let passed=0;
  for(const answer of cartesian(task.fields)){
   const valid=accept(answer);
   assert.equal(checkSchemaChoices(task,answer).status,valid?'passed':'incorrect',suffix+JSON.stringify(answer));
   if(valid)passed++;
  }
  assert.equal(passed,task.solutions.length);
  assert.equal(passed,({topics:2,domains:4,report:3})[suffix]??1);
 }
});

test('15 / boundaries, missing parents, explicit NULL and request counts use counterexamples',()=>{
 const branches=['A','B'],customers=['C1','C2'];
 const fresh=([b,no,c,time])=>branches.includes(b)&&customers.includes(c)&&time!=null&&
  /^[0-9]{3}$/.test(no)&&!(b==='A'&&no==='007');
 const at='2026-03-15T10:00:00+05:00';
 const samples=[['A','007','C2'],['A','008','C1'],['B','007','C2'],['B','008','C9']];
 assert.deepEqual(samples.map(row=>fresh([...row,at])),[false,true,true,false]);
 for(const bad of [['X','008','C1',at],[null,'008','C1',at],['B','008',null,at],['B','008','C1',null],['B','7X7','C1',at]])
  assert.equal(fresh(bad),false);
 assert.equal(Date.parse(at),Date.parse('2026-03-15T05:00:00Z'));
 const requests=[['C1','A','007','OPEN',2],['C1','A','008','CLOSED',0]];
 const byCustomer=rows=>customers.map(c=>new Set(rows.filter(([id,,,s])=>id===c&&s==='OPEN')
  .map(([,b,n])=>b+'/'+n)).size);
 const joined=requests.flatMap(row=>Array(Math.max(row[4],1)).fill(row));
 assert.equal(joined.filter(r=>r[3]==='OPEN').length,2);
 assert.deepEqual(byCustomer(requests),[1,0]);
 assert.deepEqual(byCustomer(joined),[1,0]);
 assert.deepEqual(byCustomer([...joined,['C1','B','007','OPEN',1]]),[2,0]);
 assert.match(lessons[2].theory.en,/000.*999.*1,?000/);
 assert.match(lessons[4].theory.en,/MATCH SIMPLE/);
 assert.match(lessons[6].theory.en,/DEFAULT/);
});

test('15 / five independent, optional briefs are separate from post-attempt self-checks',()=>{
 assert.equal(studio.lessonId,lessons.at(-1).id);
 assert.equal(studio.optional,true);
 assert.equal(studio.graded,false);
 assert.equal(studio.projects.length,5);
 localized(studio.title,studio.instructions);
 for(const p of studio.projects){
  localized(p.title,p.brief,p.selfCheck);
  for(const lang of langs){
   assert.ok(!lessons.at(-1).example.description[lang].includes(p.brief[lang]));
   assert.ok(!JSON.stringify(lessons).includes(p.selfCheck[lang]));
   assert.doesNotMatch(p.brief[lang],/PRIMARY KEY|FOREIGN KEY|UNIQUE|CREATE TABLE|REFERENCES|JDBC/i);
  }
 }
 const [library,shop,,equipment,bank]=studio.projects;
 assert.match(library.selfCheck.kk,/екі рет кітап беру туралы жазба/);
 assert.equal(((2+1)*1230/100).toFixed(2),'36.90');
 assert.match(shop.selfCheck.en,/36\.90.*before rounding.*unit price.*version.*line total.*order total/i);
 assert.match(equipment.brief.en,/equipment|projector/i);
 assert.doesNotMatch(JSON.stringify(equipment),/room|utili[sz]ation|room_id|cancel|partial index|reschedul|перенос|отмен|загрузк|бөлме|көшіру|жүктеме/i);
 assert.match(bank.brief.en,/history only/i);
});
