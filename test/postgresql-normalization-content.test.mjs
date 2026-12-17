import assert from 'node:assert/strict';
import test from 'node:test';
import {postgresqlNormalization as course} from '../content/level-1/normalization.mjs';
import {checkSchemaChoices} from '../src/components/schema-practice.mjs';

const {lessons,tasks,checkpoint,sources}=course;
const local=value=>{
 for(const lang of ['ru','kk','en'])assert.ok(typeof value?.[lang]==='string'&&value[lang].trim(),lang);
};
const unique=items=>{
 assert.equal(new Set(items.map(item=>item.id)).size,items.length);
 for(const item of items)assert.match(item.id,/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
};

test('Normalization content has a closed, localized graph and stable checkpoint identities',()=>{
 assert.equal(course.id,'postgresql-normalization');
 assert.equal(course.levelId,'level-1');
 const quick=lessons.flatMap(l=>l.question?[l.question]:[]);
 assert.deepEqual([lessons.length,quick.length,tasks.length,checkpoint.length],[8,4,7,10]);
 unique([course,...lessons,...quick,...tasks,...checkpoint,...sources]);
 [course.title,course.goal].forEach(local);
 for(const s of sources){
  [s.title,s.relevance].forEach(local);
  assert.ok(s.url.startsWith('https://'));
  assert.ok(lessons.some(l=>l.sourceIds.includes(s.id)));
 }
 for(const l of lessons){
  [l.title,l.goal,l.theory,l.plain,l.mistake,l.example.description].forEach(local);
  for(const lang of ['ru','kk','en'])assert.notEqual(l.theory[lang],l.plain[lang]);
  assert.ok(l.example.code||l.example.rows?.length);
  assert.ok(l.sourceIds.length&&l.sourceIds.every(id=>sources.some(s=>s.id===id)));
  assert.ok(l.taskIds.every(id=>tasks.some(t=>t.id===id)));
 }
 assert.deepEqual(new Set(lessons.flatMap(l=>l.taskIds)),new Set(tasks.map(t=>t.id)));
 assert.deepEqual(checkpoint.map(q=>q.answer),[1,2,0,1,2,0,2,1,2,0]);
 for(const q of [...quick,...checkpoint]){
  [q.prompt,q.why,...q.options,...q.feedback].forEach(local);
  assert.equal(q.feedback.length,q.options.length);
  assert.ok(Number.isInteger(q.answer)&&q.options[q.answer]);
  assert.ok(q.options.length>=3);
  for(const lang of ['ru','kk','en'])assert.equal(new Set(q.options.map(o=>o[lang])).size,q.options.length);
 }
 assert.match(lessons[4].theory.en,/any candidate key/);
 assert.match(lessons[5].theory.en,/prime attribute/);
 assert.match(lessons[6].theory.en,/lossless/i);
 assert.doesNotMatch(checkpoint[6].why.kk,/ең шағын|ең аз өріс/);
 assert.match(checkpoint[9].prompt.ru,/24 часа/);
});

test('The three supplied lines stay intact; projections reconstruct four exact rows, not eight name matches',()=>{
 const base=[[1,'Aida','111','Laptop',1],[1,'Aida','111','Mouse',2],[2,'Aida','111','Monitor',1]];
 assert.deepEqual(course.fixture.rows,base);
 const r=lessons[2].example.rows;
 assert.deepEqual(r.slice(0,3).map(([o,,name,phone,,label,n])=>[o,name,phone,label,n]),base);
 assert.deepEqual(r[3],[3,11,'Aida','222',22,'Mouse',4]);
 const project=(...ix)=>[...new Set(r.map(row=>JSON.stringify(ix.map(i=>row[i]))))].map(s=>JSON.parse(s));
 const c=project(1,2,3),o=project(0,1),p=project(4,5),items=project(0,4,6);
 assert.deepEqual([c,o,p,items].map(x=>x.length),[2,3,3,4]);
 const rebuilt=[];
 for(const [order,product,n] of items)for(const [oid,cid] of o)
  for(const [id,name,phone] of c)for(const [pid,label] of p)
   if(oid===order&&cid===id&&product===pid)rebuilt.push([order,id,name,phone,product,label,n]);
 assert.deepEqual(rebuilt,r);
 assert.deepEqual(lessons[6].example.rows,rebuilt);
 assert.equal(rebuilt.reduce((sum,row)=>sum+row[6],0),8);
 const wrong=[];
 for(const [order,name,product,label,n] of project(0,2,4,5,6))
  for(const [id,customer,phone] of c)if(name===customer)wrong.push([order,id,name,phone,product,label,n]);
 assert.equal(wrong.length,8);
 assert.equal(wrong.filter(row=>!r.some(original=>JSON.stringify(row)===JSON.stringify(original))).length,4);
 assert.ok(wrong.some(([order,id,,phone,product])=>order===1&&id===11&&phone==='222'&&product===21));
});

test('Only complete compatible schema answers pass. Reversed keys and both line orders are valid.',()=>{
 const grade=(index,answer)=>checkSchemaChoices(tasks[index],answer).status;
 for(const t of tasks){
  assert.equal(t.kind,'schema');
  assert.ok(t.diagram&&!t.starter&&!t.expectedRows&&!t.query);
  [t.title,t.prompt].forEach(local);
  assert.ok(t.fields.length>0&&t.fields.length<=8&&t.solutions.length>0&&t.solutions.length<=8);
  unique(t.fields);
  assert.equal(checkSchemaChoices(t,{}).status,'incomplete');
  for(const field of t.fields){
   [field.label,field.explain].forEach(local);
   assert.ok(field.options.length>=2&&field.options.length<=8);
   unique(field.options);
   field.options.forEach(o=>local(o.label));
   const answer={...t.solutions[0],[field.id]:'not-an-option'};
   assert.equal(checkSchemaChoices(t,answer).status,'incomplete');
  }
  for(const s of t.solutions){
   assert.deepEqual(Object.keys(s).sort(),t.fields.map(f=>f.id).sort());
   assert.equal(checkSchemaChoices(t,s).status,'passed');
  }
 }
 assert.equal(grade(0,{catalog:'insert',phone:'update',laptop:'delete'}),'passed');
 for(const [first,second] of [['laptop','monitor'],['monitor','laptop']])
  assert.equal(grade(1,{first,second}),'passed');
 assert.equal(grade(1,{first:'laptop',second:'laptop'}),'incorrect');
 assert.equal(grade(2,{customer:'order',product:'product',quantity:'pair'}),'passed');
 assert.equal(grade(3,{order:'orders',id:'both',name:'customers',phone:'customers',fk:'forward'}),'passed');
 assert.equal(grade(4,{rows:'eight',repair:'id'}),'passed');
 assert.equal(grade(4,{rows:'four',repair:'distinct'}),'incorrect');
 assert.equal(grade(5,{pair:'yes',combined:'yes',single:'no',separate:'no'}),'passed');
 assert.equal(grade(5,{pair:'yes',combined:'yes',single:'yes',separate:'no'}),'incorrect');
 const inventory=tasks[6].diagram.split('\n').slice(1).map(line=>line.trim().split(/\s+/));
 const quantities=new Map(inventory.map(([w,,p,,n])=>[w+':'+p,Number(n)]));
 assert.equal(quantities.size,3);
 assert.equal([...quantities.values()].reduce((sum,n)=>sum+n,0),11);
 assert.equal(quantities.get('5:22'),8);
 assert.equal(quantities.get('6:22'),1);
 const answer={w:'ws',warehouse:'w',p:'ps',product:'p',units:'s',key:'wp',refs:'both',result:'three-eleven'};
 for(const key of ['wp','pw','id-wp','id-pw'])assert.equal(grade(6,{...answer,key}),'passed');
 for(const diff of [{key:'id'},{key:'separate'},{refs:'crossed'},{refs:'w'},{units:'w'},
  {warehouse:'ws'},{product:'ps'},{result:'three-ten'}])assert.equal(grade(6,{...answer,...diff}),'incorrect');
 assert.ok(tasks[6].independent&&!tasks[6].hints);
});
