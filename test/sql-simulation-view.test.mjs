import test from 'node:test';
import assert from 'node:assert/strict';
import {renderSqlSimulation as view} from '../src/components/sql-simulation-view.mjs';

// Model-shaped classroom fixtures only. These tests run before module registration.
const columns={clients:['id','name'],accounts:['private']};
const before={clients:[[11,'Aida']],accounts:[['HIDDEN']]};
const after={clients:[[11,'Aida'],[15,'Mira']]};
const preview={targets:[15],proposed:[[15,'Mira']],conflicts:[],owners:[11],solution:'HIDDEN'};
const steps=[{command:'INSERT',columns:['id','name'],rows:[[15,'Mira']],count:1,order:'any'}];
const crud=(phase,result)=>({kind:'crud',phase,columns,relations:['clients'],result});
const ledger=(a,b,n=0)=>({balances:{17:a,42:b},log:Array(n).fill({ref:'HIDDEN'})});
const frame=(action,status,mine,other,rows=null)=>({action,status,mine,other,rows});
const tx=(status,frames,props={})=>({kind:'transactions',phase:'compare',result:{status,frames,...props}});
const en={ui:(ru,kk,en)=>en,label:(type,id)=>type+':'+id};

test('preview is not a grade; ignores after, grader internals, unrelated relations and stale steps',()=>{
 const input=crud('preview',{status:'ready',before,preview,after,steps,misses:['HIDDEN']});
 const original=structuredClone(input);
 const html=view(input,en);
 assert.deepEqual(input,original);
 assert.match(html,/Before/);assert.match(html,/Aida/);assert.match(html,/Mira/);
 assert.match(html,/Candidates/);assert.doesNotMatch(html,/HIDDEN|INSERT|After|Passed/);
 assert.match(html,/role="status"[^>]*aria-live="polite"[^>]*tabindex="-1"/);
 assert.match(html,/class="sql-table-wrap"[^>]*tabindex="0"[^>]*role="region"/);
 assert.match(html,/<caption>/);assert.match(html,/<th scope="col">/);
 assert.doesNotMatch(html,/style=|autofocus|<textarea|<script/i);
});
test('show actual results only after a complete plan and prediction; no automatic credit',()=>{
 for(const status of ['passed','incorrect']){
  const html=view(crud('compare',{status,before,preview,steps,after}),en);
  assert.match(html,/After/);assert.match(html,/INSERT/);assert.match(html,/Rows: 1/);
  assert.equal(html.includes('Passed'),status==='passed');
 }
 assert.doesNotMatch(view(crud('compare',{status:'incorrect',before,preview}),en),/After|Passed/);
 assert.doesNotMatch(view(crud('compare',{status:'incomplete',before,preview,after,steps}),en),/Mira|Aida|INSERT/);
 assert.equal(view(crud('plan',{status:'passed',before,preview,after,steps}),en),'');
});
test('selected session alone is visible and the observer is keyboard operable',()=>{
 const input=tx('open',[frame('debit-guard','open',ledger(700,200),ledger(1000,200),1)]);
 const mine=view(input,en),other=view({...input,observer:'other'},en);
 assert.match(mine,/700/);assert.doesNotMatch(mine,/1000/);
 assert.match(other,/1000/);assert.doesNotMatch(other,/700/);
 assert.match(mine,/<button type="button"[^>]*data-simulation-observer="mine" aria-pressed="true"/);
 assert.match(other,/data-simulation-observer="other" aria-pressed="true"/);
 assert.match(mine,/<ol>/);assert.match(mine,/action:debit-guard/);
 assert.equal(view({...input,phase:'plan'},en),'');
});
test('zero required rows, SQL failure, wrong commit and missing acknowledgement remain distinct',()=>{
 const initial=ledger(1000,200),partial=ledger(700,200);
 const zero=frame('credit-miss','open',partial,initial,0);
 const failed=frame('insert','failed',null,initial);
 assert.match(view(tx('open',[zero]),en),/No required row/);
 assert.doesNotMatch(view(tx('open',[zero]),en),/SQL error/);
 assert.match(view(tx('failed',[failed]),en),/SQL error/);
 const bad=view(tx('committed',[zero,frame('commit','committed',partial,partial)],{correct:false}),en);
 assert.match(bad,/incomplete transfer/);
 const unknown=view(tx('unknown',[frame('commit','unknown',null,null)],{saved:ledger(999,201,1)}),en);
 assert.match(unknown,/unknown/i);assert.doesNotMatch(unknown,/999|201|HIDDEN|Passed/);
 assert.match(view(tx('open',[frame('read','open',initial,initial,0)]),en),/Rows: 0/);
 assert.doesNotMatch(view(tx('open',[frame('read','open',initial,initial,0)]),en),/No required row/);
});
test('text only: escape all rendered values and translated labels; ignore hidden keys',()=>{
 const attack='"><img src=x onerror="x">&';
 const hostile={ui:()=>attack,label:()=>attack};
 const fixture=crud('compare',{status:'incorrect',before,preview:{targets:[[attack,1]]},after,
  steps:[{command:'SELECT',columns:[attack],rows:[[attack]],count:1}],solutions:'HIDDEN'});
 const outputs=[view(fixture,hostile),view(tx('open',[frame('read','open',ledger(1,2,1),null)]),hostile)];
 for(const html of outputs){
  assert.match(html,/&lt;img/);assert.doesNotMatch(html,/<img|HIDDEN|undefined/);
 }
});
test('scripted session timeline is withheld until comparison and supports all three languages',()=>{
 const result=[{actor:'B',step:'first-read',status:'open',read:[1000,200,0]}];
 const input={kind:'transactions',result,phase:'compare'};
 assert.match(view(input,en),/1000/);
 assert.equal(view({...input,phase:'preview'},en),'');
 assert.match(view(input,{ui:ru=>ru}),/Симуляция/);
 assert.match(view(input,{ui:(ru,kk)=>kk}),/Модельдеу/);
 assert.equal(view({kind:'other',result,phase:'compare'},en),'');
});

test('reconciliation evidence is suppressed when the original request is uncertain, rolled back, or mismatched',()=>{
 const request={ref:'T2',src:42,dst:17,amount:150};
 const snapshot=(st,log,correct=true,action='reconcile')=>{
  const data={balances:{17:1150,42:50},log};
  return {...tx(st,[frame(action,st,data,data)],{correct}),reconcileRequest:request};
 };
 assert.match(view(snapshot('committed',[request]),en),/data-simulation-reconciled-transfer/);
 for(const [status,log,correct,action] of [
  ['unknown',[request],true],['rolled-back',[],true],['committed',[request],false],
  ['committed',[{...request,amount:149}],true],['committed',[{...request,ref:'T0'}],true],
  ['committed',[{...request,src:17,dst:42}],true],['committed',[request],true,'commit'],
 ]){
  assert.doesNotMatch(view(snapshot(status,log,correct,action),en),/data-simulation-reconciled-transfer|<code>T2<\/code>/);
 }
});
