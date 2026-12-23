import test from 'node:test';
import assert from 'node:assert/strict';
import {teamwork as m} from '../content/level-1/teamwork.mjs';
import {transferCases,ledger,reportExamples,reviewExample,hotfixExample,graphs} from '../content/level-1/teamwork-data.mjs';
import {checkSchemaChoices} from '../src/components/schema-practice.mjs';

const langs=['ru','kk','en'];
test('the shared-branch resolution covers push and review, and the hotfix has a reporting rule',()=>{
 const result=m.tasks.find(t=>t.id==='tw-header-conflict').fields.find(f=>f.id==='result');
 const later=result.options.find(o=>o.id==='later');
 const hotfix=m.tasks.find(t=>t.id==='tw-hotfix');
 for(const lang of langs){
  assert.match(later.label[lang],/push.*feature\/report-header/);
  assert.match(result.explain[lang],/PR/);
  assert.match(hotfix.prompt[lang],/completed/);
  assert.match(hotfix.prompt[lang],/2026-05.*2026-06.*2026-07/);
 }
});
const local=x=>langs.forEach(l=>assert.ok(x?.[l]?.trim(),l));
test('M20 preserves syllabus, authored IDs, source links and explained tri-locale checks',()=>{
 assert.equal(m.id,'teamwork');
 assert.equal(m.levelId,'level-1');
 const qs=m.lessons.flatMap(l=>l.question?[l.question]:[]);
 assert.deepEqual([m.lessons.length,qs.length,m.tasks.length,m.checkpoint.length],[9,4,7,12]);
 const nodes=[m,...m.lessons,...m.tasks,...qs,...m.checkpoint,...m.sources];
 assert.equal(new Set(nodes.map(x=>x.id)).size,nodes.length);
 assert.ok(nodes.every(x=>/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(x.id)));
 for(const l of m.lessons){
  [l.title,l.goal,l.theory,l.plain,l.mistake,l.example.description].forEach(local);
  langs.forEach(k=>assert.notEqual(l.theory[k],l.plain[k]));
  assert.ok(l.sourceIds.length&&l.sourceIds.every(id=>m.sources.some(s=>s.id===id)));
  assert.ok(l.taskIds.every(id=>m.tasks.some(t=>t.id===id)));
 }
 assert.deepEqual(new Set(m.lessons.flatMap(l=>l.taskIds)),new Set(m.tasks.map(t=>t.id)));
 assert.ok(m.sources.every(s=>s.url.startsWith('https://')&&m.lessons.some(l=>l.sourceIds.includes(s.id))));
 assert.deepEqual(m.checkpoint.map(q=>q.answer),[1,2,0,1,2,0,2,1,0,2,1,0]);
 for(const q of [...qs,...m.checkpoint]){
  [q.prompt,q.why,...q.options,...q.feedback].forEach(local);
  assert.equal(q.feedback.length,q.options.length);
  assert.ok(Number.isInteger(q.answer)&&q.options[q.answer]);
  for(const lang of langs)assert.equal(new Set(q.options.map(o=>o[lang])).size,q.options.length);
 }
 assert.match(m.lessons[1].plain.en,/2020/);
 assert.match(m.lessons[4].theory.en,/default branch/);
 assert.match(m.lessons[5].theory.en,/depends on repository rules/);
 assert.match(m.lessons[8].plain.en,/release\/2\.0/);
});

test('All seven scenarios use finite choices; independent checks reject wrong state, policy and shared-history rewrites',()=>{
 assert.deepEqual(m.tasks.map(t=>t.stage),['A','A','B','B','B','debug','capstone']);
 for(const t of m.tasks){
  assert.equal(t.kind,'teamwork-scenario');
  assert.ok(t.diagram&&!t.starter&&!t.expectedRows&&t.fields.length<=8&&t.solutions.length<=8);
  [t.title,t.prompt].forEach(local);
  assert.equal(checkSchemaChoices(t,{}).status,'incomplete');
  for(const f of t.fields){
   [f.label,f.explain].forEach(local);
   assert.ok(f.options.length>=2&&f.options.length<=8);
   f.options.forEach(o=>local(o.label));
   const unsupported=f.options.find(o=>t.solutions.every(s=>s[f.id]!==o.id));
   assert.ok(unsupported,t.id+' / '+f.id);
   assert.equal(checkSchemaChoices(t,{...t.solutions[0],[f.id]:unsupported.id}).status,'incorrect');
   assert.equal(checkSchemaChoices(t,{...t.solutions[0],[f.id]:'user-script'}).status,'incomplete');
  }
  for(const s of t.solutions){
   assert.deepEqual(Object.keys(s).sort(),t.fields.map(f=>f.id).sort());
   assert.equal(checkSchemaChoices(t,s).status,'passed');
  }
 }
 const correct=m.tasks[6].solutions[0];
 assert.equal(checkSchemaChoices(m.tasks[6],{...correct,upcoming:'active-release-and-early-develop'}).status,'passed');
 assert.equal(checkSchemaChoices(m.tasks[6],{...correct,upcoming:'develop-only'}).status,'incorrect');
 assert.equal(checkSchemaChoices(m.tasks[6],{...correct,tag:'before-review'}).status,'incorrect');
 assert.equal(checkSchemaChoices(m.tasks[6],{...correct,review:'self'}).status,'incorrect');
 assert.equal(checkSchemaChoices(m.tasks[6],{...correct,base:'develop'}).status,'incorrect');
 assert.ok(m.tasks[6].independent);
});

test('Synthetic balance, report, ancestry and review evidence are coherent',()=>{
 for(const c of transferCases){
  const [left,right]=c.start;
  const balance=c.amount>left?c.start:[left-c.amount,right+c.amount];
  assert.deepEqual(balance,c.expected);
  assert.equal(balance[0]+balance[1],130);
 }
 const results=reportExamples.map(({month})=>ledger.filter(([,date,status])=>date.startsWith(month)&&status==='completed').reduce((a,r)=>a+r[3],0));
 assert.deepEqual(results,[40,7,0]);
 assert.ok(ledger.every(r=>r[0].startsWith('t')));
 assert.deepEqual(reportExamples.map(x=>x.total),results);
 assert.deepEqual(graphs.squash.S,['B']);
 assert.deepEqual(graphs.merge.M,['B','D']);
 const ancestors=(graph,head)=>[...new Set([head,...(graph[head]??[]).flatMap(parent=>ancestors(graph,parent))])];
 assert.deepEqual(new Set(ancestors(graphs.squash,'S')),new Set(['S','A','B']));
 assert.deepEqual(new Set(ancestors(graphs.merge,'M')),new Set(['M','A','B','C','D']));
 assert.equal(reviewExample.head,'feature/account-transfer');
 assert.equal(reviewExample.revisions[0].approval,false);
 assert.deepEqual(reviewExample.revisions.map(r=>r.id),['T1','T2','T3']);
 assert.equal(reviewExample.revisions[2].checks,'pending');
 assert.equal(reviewExample.revisions[2].approval,false);
 assert.equal(hotfixExample.start,'main@1.9.0');
 assert.deepEqual(hotfixExample.targets,['main','release/2.0']);
 assert.equal(hotfixExample.noRelease,'develop');
 assert.equal(hotfixExample.tagAt,'main@1.9.1');
});
