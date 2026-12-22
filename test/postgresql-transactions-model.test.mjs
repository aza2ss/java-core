import test from 'node:test';
import assert from 'node:assert/strict';
import {transactionTasks} from '../content/level-1/transactions-tasks.mjs';
import {simulateTransfer,transferSchedule} from '../content/level-1/transactions-model.mjs';

const base=['validate','begin','debit-guard','count','credit','count','insert','count'];
const complete=[...base,'commit'];
const initial={17:1000,42:200,80:37};
const exercise=(steps,example)=>simulateTransfer(steps,example);
const last=result=>result.frames.at(-1);
const committed=(r,a,b)=>{assert.equal(r.status,'committed');assert.equal(r.correct,true);assert.deepEqual(r.saved.balances,{17:a,42:b,80:37});};
test('capstone: both lock strategies, both history orders and both types of evidence are equivalent',()=>{
 for(const choice of transactionTasks.at(-1).solutions){
  const verify=choice.evidence==='count'?'count':'match';
  const moves=[choice.funds==='guard'?'debit-guard':'debit',verify,'credit',verify];
  const log=['insert',verify];
  const actions=choice.order==='first'?[...log,...moves]:[...moves,...log];
  for(const locks of choice.funds==='guard'?[[]]:[['pair','funds'],['low','high','funds']]){
   const plan=['validate','begin',...locks,...actions,'commit'];
   for(const [src,dst,amount,a,b] of [[17,42,300,700,500],[42,17,150,1150,50],[17,42,1,999,201],[42,17,200,1200,0],[17,42,1000,0,1200]]){
    const ref='№ '+amount;
    const r=exercise(plan,{src,dst,amount,ref,prior:'unrelated'});
    committed(r,a,b);
    assert.equal(r.saved.log.length,2);
    assert.deepEqual(r.saved.log.at(-1),{src,dst,amount,ref});
   }
  }
 }
});
test('invalid requests rejected before changes; missing or insufficient accounts require rollback if started',()=>{
 for(const data of [{amount:0},{amount:-1},{amount:1.5},{amount:''},{ref:''},{ref:'  '},{amount:NaN},{dst:17}]){
  const r=exercise(['validate'],data);
  assert.equal(r.status,'rejected');assert.equal(r.correct,true);assert.deepEqual(r.saved.balances,initial);
 }
 for(const data of [{amount:1001},{absent:[17]},{absent:[42]},{absent:[17,42]}]){
  const r=exercise(['validate','begin','pair','funds','rollback'],data);
  assert.equal(r.status,'rolled-back');assert.equal(r.correct,true);assert.equal(r.saved.log.length,0);
  for(const key of data.absent??[])assert.ok(!Object.hasOwn(r.saved.balances,key));
 }
 assert.equal(exercise(['validate','begin','debit-guard'],{amount:1001}).correct,false);
});
test('zero rows do not abort; a bad COMMIT can be demonstrated but is not a correct outcome',()=>{
 for(const step of ['credit-miss','credit-wrong']){
  const path=[...base.slice(0,4),step];
  const r=exercise([...path,'commit']);
  assert.equal(r.status,'committed');assert.equal(r.correct,false);
  assert.equal(r.saved.balances[17],700);
  assert.equal(r.frames.at(-2).rows,step==='credit-miss'?0:1);
  assert.equal(r.frames.at(-2).status,'open');
  assert.equal(r.frames.at(-2).other.balances[17],1000);
  assert.equal(r.saved.balances[80],step==='credit-miss'?37:337);
  assert.deepEqual(exercise([...path,'rollback']).saved.balances,initial);
  assert.equal(exercise([...path,'rollback']).correct,true);
 }
 const zero=exercise(['validate','begin','debit-guard'],{amount:1001});
 assert.equal(last(zero).rows,0);assert.equal(zero.status,'open');
 assert.equal(last(exercise(['validate','begin','debit-guard'],{amount:1000})).mine.balances[17],0);
});
test('a statement error is not a skipped insert; no duplicate debit, even on attempted replay',()=>{
 for(const [step,status] of [['insert','failed'],['insert-ignore','open']]){
  const plan=[...base.slice(0,6),step];
  const r=exercise(plan,{prior:'conflict'});
  assert.equal(r.status,status);
  assert.deepEqual(r.frames.at(-2).mine.balances,{17:700,42:500,80:37});
  if(status==='failed'){
   assert.equal(last(r).mine,null);
   assert.equal(exercise([...plan,'read'],{prior:'conflict'}).reason,'rollback-required');
  }else{
   assert.equal(last(r).rows,0);
   assert.equal(exercise([...plan,'commit'],{prior:'conflict'}).correct,false);
  }
  const undo=exercise([...plan,'rollback'],{prior:'conflict'});
  assert.deepEqual(undo.saved.balances,initial);
  assert.equal(undo.saved.log.length,1);assert.equal(undo.saved.log[0].amount,10);
  assert.equal(undo.correct,true);
 }
 const prior=exercise([...base.slice(0,7),'rollback'],{prior:'same'});
 assert.equal(prior.status,'rolled-back');assert.equal(prior.success,false);assert.equal(prior.duplicate,true);
});
test('failed mandatory operations end in rollback, with no blocked instruction executed',()=>{
 for(const [fail,index] of [['debit',3],['credit',5],['insert',7]]){
  const path=base.slice(0,index);
  const r=exercise([...path,'rollback'],{fail});
  assert.equal(r.frames.at(-2).status,'failed');assert.equal(r.correct,true);
  assert.deepEqual(r.saved.balances,initial);assert.deepEqual(r.saved.log,[]);
  assert.equal(exercise([...path,'success'],{fail}).success,false);
 }
});
test('rollback restores locks and markers at the right boundary; release is optional and never commits',()=>{
 for(const end of [[],['release-p']]){
  const steps=[...base,'save-p','note','save-q','to-p',...end];
  const r=exercise(steps);
  assert.deepEqual(last(r).markers,end.length?[]:['p']);
  assert.equal(last(r).mine.log[0].note,undefined);assert.equal(last(r).other.log.length,0);
  committed(exercise([...steps,'commit']),700,500);
  assert.deepEqual(exercise([...steps,'rollback']).saved.balances,initial);
 }
 const optional=exercise([...base,'save-p','note','to-p','commit'],{fail:'note'});
 committed(optional,700,500);
 const cleared=exercise([...base,'save-p','save-q','release-p']);
 assert.deepEqual(last(cleared).markers,[]);assert.equal(cleared.status,'open');
 const middle=[...base.slice(0,4),'save-p',...base.slice(4)];
 committed(exercise([...middle,'commit']),700,500);
 assert.equal(exercise([...middle,'to-p','commit']).correct,false);
 const unlocked=['validate','begin','save-p','pair','funds','to-p'];
 const rest=['debit',...complete.slice(3)];
 assert.equal(exercise([...unlocked,...rest]).correct,false);
 committed(exercise([...unlocked,'pair','funds',...rest]),700,500);
});
test('no credit for premature, incomplete or unsafe plans even if the total or one example matches',()=>{
 for(const steps of [
  ['begin',...complete.slice(2)],
  [...base.slice(0,4),'commit',...complete.slice(4)],
  [...base.slice(0,4),'insert','match','commit'],
  [...base.slice(0,6),'commit'],
  ['validate','begin','debit',...complete.slice(3)],
  ['validate','begin','debit-strict',...complete.slice(3)],
  [...base,'success','commit'],[...base,'debit-guard','count','commit'],
  [...base.slice(0,3),...complete.slice(4)],['validate','begin','rollback'],
 ])assert.equal(exercise(steps).correct,false,steps.join(' '));
});
test('lost response is unknown, not rejection or retry; an empty initial lookup proves neither outcome',()=>{
 for(const receipt of ['lost-commit','lost-rollback']){
  const r=exercise([...complete,'empty-lookup'],{receipt});
  assert.equal(r.status,'unknown');assert.equal(r.success,false);assert.equal(r.saved,null);
  assert.equal(last(r).other,null);
  const verified=exercise([...complete,'empty-lookup','reconcile'],{receipt});
  assert.equal(verified.success,receipt==='lost-commit');
  assert.equal(verified.saved.balances[17],receipt==='lost-commit'?700:1000);
  assert.equal(exercise([...complete,'begin'],{receipt}).correct,false);
 }
});
test('non-actions are unsupported, bounds enforced, no state leaks between simulations',()=>{
 for(const steps of [null,['__proto__'],['constructor'],[1],['raw input'],Array(65).fill('read')]){
  const r=exercise(steps);assert.equal(r.reason,'unsupported');assert.equal(r.correct,false);
 }
 const r=exercise(complete);r.saved.balances[17]=0;
 const fresh=exercise([]);assert.equal(fresh.status,'idle');assert.equal(fresh.saved.balances[17],1000);
 assert.equal(exercise(complete,{amount:Number.MAX_VALUE}).success,false);
 assert.equal(exercise(complete,{extra:'not a scenario'}).reason,'unsupported');
 assert.equal(exercise(['begin','commit','reconcile'],{receipt:'lost-rollback'}).correct,false);
});
test('B3, C1 and the deadlock example are separate deterministic schedules',()=>{
 const rc=transferSchedule('rc'),rr=transferSchedule('rr');
 assert.deepEqual(rc.map(s=>s.read),[[1000,200,0],[1000,200,0],[700,500,1]]);
 assert.deepEqual(rr.map(s=>s.read),[[1000,200,0],[1000,200,0],[1000,200,0]]);
 for(const branch of ['a-commits','a-rolls-back'])assert.equal(transferSchedule(branch)[0].status,'waiting');
 assert.deepEqual(transferSchedule('a-commits').at(-1).read,[300,900,'T700']);
 assert.deepEqual(transferSchedule('a-rolls-back').at(-1).read,[600,600,'T400']);
 assert.deepEqual(transferSchedule('cycle').map(s=>s.status),['open','open','waiting','cycle']);
 assert.equal(transferSchedule('unsupported'),null);
});
