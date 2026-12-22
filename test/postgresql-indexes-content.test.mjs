import assert from 'node:assert/strict';
import test from 'node:test';
import {postgresqlIndexes as m} from '../content/level-1/indexes.mjs';
import {paymentPreview,departures,plans} from '../content/level-1/indexes-data.mjs';
import {checkSchemaChoices} from '../src/components/schema-practice.mjs';

const langs=['ru','kk','en'];
const local=x=>langs.forEach(l=>assert.ok(typeof x?.[l]==='string'&&x[l].trim(),l));
test('M18 contains eight lessons, eight model exercises and explained stable questions',()=>{
 const {lessons,tasks,checkpoint,sources}=m;
 assert.equal(m.id,'postgresql-indexes');
 assert.equal(m.levelId,'level-1');
 const quick=lessons.flatMap(l=>l.question?[l.question]:[]);
 assert.deepEqual([lessons.length,quick.length,tasks.length,checkpoint.length],[8,4,8,12]);
 assert.deepEqual(tasks.map(t=>t.stage),['A','A','A','B','B','B','C','capstone']);
 const all=[m,...lessons,...tasks,...quick,...checkpoint,...sources];
 assert.equal(new Set(all.map(x=>x.id)).size,all.length);
 all.forEach(x=>assert.match(x.id,/^[a-z0-9]+(?:-[a-z0-9]+)*$/));
 [m.title,m.goal].forEach(local);
 sources.forEach(s=>{[s.title,s.relevance].forEach(local);assert.ok(new URL(s.url).protocol==='https:');});
 for(const l of lessons){
  [l.title,l.goal,l.theory,l.plain,l.mistake,l.example.description].forEach(local);
  assert.ok(l.taskIds.every(id=>tasks.some(t=>t.id===id)));
  assert.ok(l.sourceIds.length&&l.sourceIds.every(id=>sources.some(s=>s.id===id)));
  langs.forEach(lang=>assert.notEqual(l.theory[lang],l.plain[lang]));
 }
 assert.equal(new Set(lessons.flatMap(l=>l.taskIds)).size,tasks.length);
 assert.deepEqual(checkpoint.map(q=>q.answer),[1,0,2,1,0,2,1,0,2,1,2,0]);
 for(const q of [...quick,...checkpoint]){
  [q.prompt,q.why,...q.options,...q.feedback].forEach(local);
  assert.equal(q.options.length,q.feedback.length);
  assert.ok(Number.isInteger(q.answer)&&q.options[q.answer]);
  langs.forEach(lang=>assert.equal(new Set(q.options.map(o=>o[lang])).size,q.options.length));
 }
 assert.equal(m.workshop,undefined,'native self-check must not replace or gate structured tasks');
 assert.ok(lessons.some(l=>l.example.engine==='native'));
 assert.match(lessons.find(l=>l.example.engine==='native').example.code,/CREATE INDEX payments_account_idx ON pg_temp\.payments_lab/);
 assert.match(lessons.find(l=>l.example.engine==='native').example.description.en,/optional|not required/i);
 assert.match(lessons[3].theory.en,/zero/i);
 assert.match(lessons[4].plain.en,/skip scan/);
 assert.match(lessons[7].theory.en,/runs the query/);
});

test('Q shows exactly the two selected columns for all payments on account 42',()=>{
 const q=m.lessons.find(l=>l.id==='idx-lookup').example;
 assert.match(q.code,/SELECT payment_id, amount_kzt FROM payments WHERE account_id = 42/);
 assert.deepEqual(q.columns,['payment_id','amount_kzt']);
 assert.equal(q.rows.length,10);
 assert.deepEqual(q.rows,paymentPreview.rows.map(([paymentId,,,amount])=>[paymentId,amount]));
 assert.equal(paymentPreview.columns.length,5);
});

test('direct index tasks state the distribution and key constraints in each language',()=>{
 const byId=id=>m.tasks.find(t=>t.id===id);
 const count=byId('pg-index-count'),broad=byId('pg-index-broad-scan');
 for(const task of [count,broad]){
  assert.doesNotMatch(task.diagram,/per account/);
  for(const [lang,pattern] of Object.entries({ru:/10 платежей/,kk:/10 төлем/,en:/10 payments/})){
   assert.match(task.prompt[lang],pattern);
  }
 }
 for(const lang of langs){
  assert.match(count.prompt[lang],/receipt_no.*NULL/);
  assert.match(byId('pg-index-airport').prompt[lang],/flight_id.*PRIMARY KEY/);
 }
});

test('the practice SQL verifies the generated data before measuring the same SELECT twice',()=>{
 const demo=m.lessons.find(l=>l.example.engine==='native').example;
 const [before,after]=demo.code.split('CREATE INDEX payments_account_idx');
 assert.match(before,/COUNT\(\*\) AS payment_count,\s+COUNT\(DISTINCT account_id\) AS account_count\s+FROM pg_temp\.payments_lab;[\s\S]*EXPLAIN/);
 const plan=/EXPLAIN \(ANALYZE\) SELECT payment_id, amount_kzt\s+FROM pg_temp\.payments_lab WHERE account_id = 42;/;
 assert.match(before,plan);assert.match(after,plan);
 for(const lang of langs)assert.match(demo.description[lang],/EXPLAIN.*CREATE INDEX.*ROLLBACK/);
});

test('Simulation answers derive from synthetic rows; a private boundary witness defeats omitted or strict filters',()=>{
 const rows=[];
 for(let i=1;i<=100000;i++){
  const account=(i-1)%10000+1,k=Math.floor((i-1)/10000),day=Math.floor(k/2)+1;
  rows.push([i,account,'2026-06-0'+day,100*(k+1)+(account%10),k<2?null:'R'+i]);
 }
 assert.equal(new Set(rows.map(r=>r[1])).size,10000);
 assert.equal(rows.filter(r=>r[4]===null).length,20000);
 const lookup=rows.filter(r=>r[1]===42);
 assert.deepEqual(lookup,paymentPreview.rows);
 assert.equal(rows.filter(r=>r[1]<=9900).length,99000);
 assert.equal(lookup.filter(r=>r[3]>=702).length,4);
 assert.match(plans.C,/rows=4\.00 loops=1/);
 assert.match(plans.C,/Rows Removed by Filter: 6/);
 const latest=(lines,keep)=>lines.filter(r=>r[1]===42&&keep(r[2])).sort((a,b)=>b[2].localeCompare(a[2])||b[0]-a[0]).slice(0,3).map(r=>r[0]);
 const inclusive=d=>d>='2026-06-04';
 assert.deepEqual(latest(lookup,inclusive),[90042,80042,70042]);
 const hidden=rows.map(row=>{
  const [id,account,date,...tail]=row;
  if(id===42)return [id,10001,date,...tail];
  if([60042,80042,90042].includes(id))return [id,account,'2026-06-03',...tail];
  if(id===10042)return [id,account,'2026-06-05',...tail];
  return row;
 });
 assert.deepEqual(latest(hidden,inclusive),[10042,70042]);
 assert.deepEqual(latest(hidden,()=>true),[10042,70042,90042]);
 assert.deepEqual(latest(hidden,d=>d>'2026-06-04'),[10042]);
 assert.equal(hidden.filter(r=>r[1]<=9900).length,98999);
 assert.equal(hidden.filter(r=>r[1]===42).length,9);
 const board=lines=>lines.filter(([,o,d])=>o==='ALA'&&d>='2026-10-07'&&d<='2026-10-09')
  .sort((a,b)=>a[2].localeCompare(b[2])||a[0]-b[0]).slice(0,3).map(r=>r[0]);
 assert.deepEqual(board(departures.rows),[202,203,205]);
 assert.deepEqual(board([[500,'ALA','2026-10-09','G6'],[502,'ALA','2026-10-08','G1'],[504,'ALA','2026-10-07','G3'],
  [505,'ALA','2026-10-10','G5'],[490,'CIT','2026-10-07','G7']]),[504,502,500]);
 assert.deepEqual(board([[980,'ALA','2026-10-09','X1'],[930,'ALA','2026-10-10','X2'],[950,'ALA','2026-10-06','X3']]),[980]);
 assert.deepEqual(board([[320,'ALA','2026-10-08','Y1'],[340,'ALA','2026-10-08','Y2'],[310,'ALA','2026-10-08','Y3'],
  [330,'ALA','2026-10-08','Y4'],[300,'CIT','2026-10-08','Y5']]),[310,320,330]);
 assert.deepEqual(board([[300,'CIT','2026-10-08','Y5']]),[]);
});

test('Grader handles only complete authored alternatives; no editor query or native plan is a gate',()=>{
 for(const t of m.tasks){
  assert.equal(t.kind,'schema');
  assert.ok(t.diagram&&!t.starter&&!t.expectedRows);
  assert.ok(t.fields.length<=8&&t.solutions.length<=8);
  [t.title,t.prompt].forEach(local);
  assert.equal(checkSchemaChoices(t,{}).status,'incomplete');
  for(const field of t.fields){
   [field.label,field.explain].forEach(local);
   assert.ok(field.options.length>=2&&field.options.length<=8);
   field.options.forEach(o=>local(o.label));
   assert.equal(checkSchemaChoices(t,{...t.solutions[0],[field.id]:'unlisted'}).status,'incomplete');
   const bad=field.options.find(o=>t.solutions.every(s=>s[field.id]!==o.id));
   assert.ok(bad);
   assert.equal(checkSchemaChoices(t,{...t.solutions[0],[field.id]:bad.id}).status,'incorrect');
  }
  for(const s of t.solutions){
   assert.deepEqual(Object.keys(s).sort(),t.fields.map(f=>f.id).sort());
   assert.equal(checkSchemaChoices(t,s).status,'passed');
  }
 }
 for(const ix of [5,7]){
  assert.deepEqual(new Set(m.tasks[ix].solutions.map(s=>s.direction)),new Set(['asc','desc']));
  assert.equal(checkSchemaChoices(m.tasks[ix],{...m.tasks[ix].solutions[0],direction:'mixed'}).status,'incorrect');
 }
 assert.equal(m.tasks[7].independent,true);
});
