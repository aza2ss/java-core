import assert from 'node:assert/strict';
import test from 'node:test';
import {makeTransactionExamples} from '../src/components/transaction-examples.mjs';
import {renderSqlSimulation} from '../src/components/sql-simulation-view.mjs';
import {simulateTransfer,transferSchedule} from '../content/level-1/transactions-model.mjs';
import {escapeHtml as esc} from '../src/components/html.mjs';

const ui=(ru,kk,en)=>en,txt=o=>esc(o.en);
function harness(locale=ui){
 const calls={transfers:[],schedules:[]};
 let focused=false;
 const panels=new Map();
 const root={innerHTML:'',events:{},addEventListener(k,fn){this.events[k]=fn;},
  querySelector(selector){return panels.get(selector)??null;}};
 const examples=makeTransactionExamples({ui:locale,txt,model:{
  simulate:(plan,fixture)=>{const r=simulateTransfer(plan,fixture);calls.transfers.push(r);return r;},
  schedule:id=>{calls.schedules.push(id);return transferSchedule(id);}
 },view:renderSqlSimulation});
 function open(id,status){
  root.innerHTML='';
  panels.clear();
  root.events={};
  for(let index=0;index<3;index++)panels.set('[data-transaction-case="'+index+'"]',{innerHTML:'',
   querySelector:()=>({focus(){focused=true;}})});
  examples.show(root,id,status);
 }
 const html=i=>panels.get('[data-transaction-case="'+i+'"]').innerHTML;
 return {open,root,html,calls,focused:()=>focused};
}

test('reference timelines are withheld until there is a complete answer; they do not act as the grader',()=>{
 const h=harness();
 h.open('pg-tx-duplicate','incomplete');
 assert.equal(h.root.innerHTML,'');
 assert.deepEqual(h.calls,{transfers:[],schedules:[]});
 h.open('pg-tx-duplicate','incorrect');
 assert.match(h.root.innerHTML,/Not graded/);
 assert.match(h.html(0),/SQL error: rollback required/);
 assert.equal(h.calls.transfers[0].frames.at(-2).status,'failed');
 assert.equal(h.calls.transfers[0].saved.log[0].amount,10);
 h.open('pg-tx-zero-credit','passed');
 assert.match(h.html(0),/Rows: 0.*No required row. The block is open; roll back/s);
 assert.doesNotMatch(h.html(0),/SQL error: rollback required/);
 assert.equal(h.calls.transfers[1].frames.at(-2).status,'open');
 assert.equal(h.calls.transfers[1].saved.balances[17],1000);
});

test('a duplicate rollback counts the existing history entry in the total',()=>{
 for(const [i,label] of ['Всего записей в истории','Тарихтағы жазбалар саны','Total history entries'].entries()){
  const h=harness((...words)=>words[i]);
  h.open('pg-tx-duplicate','passed');
  assert.equal(h.calls.transfers[0].saved.log.length,1);
  assert.ok(h.html(0).split('ROLLBACK').at(-1).includes(label+': 1'));
 }
});

test('optional savepoint/rollback, snapshots, and wait branches stay separate',()=>{
 const h=harness();
 h.open('pg-tx-note','passed');
 assert.match(h.html(0),/ROLLBACK TO p[\s\S]*COMMIT/);
 assert.equal(h.calls.transfers[0].saved.log[0].note,undefined);
 assert.equal(h.calls.transfers[1].saved.log.length,0);
 h.open('pg-tx-snapshots','passed');
 assert.deepEqual(h.calls.schedules,['rc','rr']);
 assert.match(h.html(0),/\(700, 500, 1\)/);
 assert.doesNotMatch(h.html(1),/\(700, 500, 1\)/);
 h.open('pg-tx-waiting','incorrect');
 assert.deepEqual(h.calls.schedules.slice(2),['a-commits','a-rolls-back']);
 assert.match(h.html(0),/T700/);
 assert.match(h.html(1),/T400/);
});

test('observer switches view and focus without rerunning or changing the authored snapshot',()=>{
 const h=harness();h.open('pg-tx-zero-credit','passed');
 assert.match(h.html(0),/17: 700 · 42: 200/);
 const previous=h.calls.transfers.length;
 const control={dataset:{simulationObserver:'other'},closest:s=>s==='[data-simulation-observer]'?control:
  {dataset:{transactionCase:'0'}}};
 h.root.events.click({target:control});
 assert.equal(h.calls.transfers.length,previous);
 assert.doesNotMatch(h.html(0),/17: 700 · 42: 200/);
 assert.ok(h.focused());
});

test('C2 reveals only the confirmed reconciled synthetic transfer, after a complete attempt in all locales',()=>{
 for(const [i,word] of ['Сверенная запись','Салыстырылған жазба','Matched history entry'].entries()){
  const h=harness((...values)=>values[i]);
  h.open('pg-tx-design','incomplete');
  assert.equal(h.root.innerHTML,'');
  assert.equal(h.calls.transfers.length,0);
  h.open('pg-tx-design','incorrect'); // comparison itself does not grant credit
  assert.doesNotMatch(h.html(0),/data-simulation-reconciled-transfer/);
  assert.doesNotMatch(h.html(1),/data-simulation-reconciled-transfer/);
  const lost=h.html(2);
  const marker=lost.match(/<p data-simulation-reconciled-transfer>([^<]*(?:<code>[^<]*<\/code>[^<]*)?)<\/p>/g);
  assert.equal(marker?.length,1);
  assert.ok(marker[0].includes(word));
  assert.match(marker[0],/\bT2\b[\s\S]*\b42 → 17\b[\s\S]*\b150\b/);
 }
});
