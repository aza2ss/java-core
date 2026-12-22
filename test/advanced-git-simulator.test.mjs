import test from 'node:test';
import assert from 'node:assert/strict';
import {advancedGit} from '../content/level-1/advanced-git.mjs';
import {
 advancedGitSimulations,advancedGitSimulationNotices,startAdvancedGitSimulation,
 replayAdvancedGitSimulation,applyAdvancedGitSimulationAction,
} from '../content/level-1/advanced-git-simulator.mjs';

const task=n=>'git-advanced-t0'+n;
const start=n=>startAdvancedGitSimulation(task(n));
const play=(n,ids,save=start(n))=>{
 for(const id of ids){
  const next=applyAdvancedGitSimulationAction(task(n),save,id);
  assert.equal(next.status,'applied',id+': '+next.reason);
  save=next.save;
 }
 return {save,view:replayAdvancedGitSimulation(task(n),save)};
};

test('five finite authored simulations map to M19 tasks; prompts and clickable actions are localized',()=>{
 assert.deepEqual(advancedGitSimulations.map(s=>s.taskId),[1,2,3,6,8].map(task));
 for(const lab of advancedGitSimulations){
  assert.ok(advancedGit.tasks.find(x=>x.id===lab.taskId));
  assert.equal(lab.mode,'in-memory');
  assert.equal(lab.scope,lab.taskId===task(8)?'partial':'goal');
  assert.equal(new Set(lab.actions.map(x=>x.id)).size,lab.actions.length);
  assert.equal(replayAdvancedGitSimulation(lab.taskId,startAdvancedGitSimulation(lab.taskId)).complete,false);
  for(const v of [lab.focus,lab.success,...lab.actions.map(x=>x.label)])
   assert.ok(['ru','kk','en'].every(lang=>typeof v[lang]==='string'&&v[lang].trim()));
 }
 for(const text of Object.values(advancedGitSimulationNotices))
  assert.ok(['ru','kk','en'].every(lang=>text[lang].trim()));
 assert.equal(startAdvancedGitSimulation(task(9)),null);
});

test('T01 accepts independent branches in either order and different creation forms; diff sees stage versus work',()=>{
 const fees=['create-fees','switch-fees','edit-fee','stage-fee','commit-fee'];
 const alerts=['create-switch-alerts','edit-alert','stage-alert','commit-alert'];
 for(const script of [[...fees,...alerts],[...alerts,...fees]]){
  const {view}=play(1,script);
  assert.equal(view.complete,true);
  assert.deepEqual(view.refs,{main:'A',fees:'B',alerts:'C'});
  assert.deepEqual(view.commits.B,{parents:['A'],files:{'fees.txt':'fee=3','alerts.txt':'alert=off'}});
  assert.deepEqual(view.commits.C,{parents:['A'],files:{'fees.txt':'fee=2','alerts.txt':'alert=on'}});
 }
 const edit=play(1,fees.slice(0,3));
 assert.deepEqual(edit.view.diff.unstaged,[{file:'fees.txt',before:'fee=2',after:'fee=3'}]);
 assert.deepEqual(edit.view.diff.staged,[]);
 const staged=play(1,['stage-fee'],edit.save);
 assert.deepEqual(staged.view.diff.staged,edit.view.diff.unstaged);
 assert.deepEqual(staged.view.diff.unstaged,[]);
 const dependence=play(1,[...fees,'create-switch-alerts-from-head','edit-alert','stage-alert','commit-alert']).view;
 assert.deepEqual(dependence.commits.C.parents,['B']);
 assert.equal(dependence.complete,false);
});

test('T02 fast-forwards only from ancestry, declines diverged --ff-only without a state change, then adds a merge commit',()=>{
 const before=play(2,['integrate-fees-ff-only']);
 assert.equal(before.view.refs.main,'B');
 assert.deepEqual(Object.keys(before.view.commits),['A','B','C']);
 const refused=applyAdvancedGitSimulationAction(task(2),before.save,'integrate-alerts-ff-only');
 assert.equal(refused.status,'refused');
 assert.equal(refused.reason,'not-fast-forward');
 assert.deepEqual(refused.save,before.save);
 assert.deepEqual(refused.view,before.view);
 for(const first of ['integrate-fees-ff-only','integrate-fees-ff']){
  const {view}=play(2,[first,'integrate-alerts-ff']);
  assert.deepEqual(view.commits.M,{parents:['B','C'],files:{'fees.txt':'fee=3','alerts.txt':'alert=on'}});
  assert.equal(view.complete,true);
 }
 const reverse=play(2,['integrate-alerts-ff','integrate-fees-ff']).view;
 assert.deepEqual(reverse.commits.M.parents,['C','B']);
 assert.equal(reverse.complete,false);
});

test('T03 distinguishes conflict resolution, staging and merge completion; only both edits pass',()=>{
 const initial=replayAdvancedGitSimulation(task(3),start(3));
 assert.equal(initial.conflict,'policy.txt');
 assert.equal(initial.mergeHead,'C');
 assert.equal(initial.index['policy.txt'],undefined);
 assert.deepEqual(initial.diff,{staged:[],unstaged:[],unmerged:['policy.txt']});
 const premature=applyAdvancedGitSimulationAction(task(3),start(3),'finish-merge');
 assert.equal(premature.status,'refused');
 assert.equal(premature.reason,'unresolved-conflict');
 for(const finish of ['finish-merge','finish-merge-by-commit']){
  const {view}=play(3,['choose-ours','resolve-both','stage-policy',finish]);
  assert.equal(view.complete,true);
  assert.deepEqual(view.commits.M,{parents:['B','C'],files:{'policy.txt':'currency=EUR,limit=4'}});
  assert.equal(view.mergeHead,null);
 }
 assert.equal(play(3,['choose-theirs','stage-policy','finish-merge']).view.complete,false);
 const unstaged=play(3,['choose-theirs','stage-policy','resolve-both','finish-merge']).view;
 assert.equal(unstaged.commits.M.files['policy.txt'],'currency=EUR,limit=2');
 assert.equal(unstaged.work['policy.txt'],'currency=EUR,limit=4');
 assert.equal(unstaged.complete,false);
 assert.equal(unstaged.status,'retry');
 assert.equal(unstaged.notice,'goal-not-met');
});

test('T06 restores the older draft with staging and preserves both saved entries; T08 reverts only the published mistake locally',()=>{
 const saved=play(6,['save-split','later-draft']);
 assert.deepEqual(saved.view.stashes.map(x=>x.id),['other','split']);
 assert.deepEqual(saved.view.index,{'fees.txt':'fee=1','alerts.txt':'alert=off'});
 const restored=play(6,['apply-split-with-index'],saved.save).view;
 assert.equal(restored.complete,true);
 assert.deepEqual(restored.index,{'fees.txt':'fee=2','alerts.txt':'alert=off'});
 assert.deepEqual(restored.work,{'fees.txt':'fee=2','alerts.txt':'alert=on'});
 assert.deepEqual(restored.stashes.map(x=>x.id),['other','split']);
 assert.equal(play(6,['apply-split-files-only'],saved.save).view.complete,false);
 assert.equal(play(6,['apply-other-with-index'],saved.save).view.complete,false);
 const reverted=play(8,['revert-b']).view;
 assert.equal(reverted.complete,true);
 assert.equal(reverted.refs.main,'R');
 assert.equal(reverted.remoteMain,'C');
 assert.deepEqual(reverted.commits.R,{parents:['C'],files:{'fees.txt':'fee=2','alerts.txt':'alert=on'}});
 assert.equal(play(8,['revert-c']).view.complete,false);
});

test('saved ID-only histories survive JSON reload, reject unrelated commands and cannot claim credit themselves',()=>{
 const {save,view}=play(2,['integrate-fees-ff-only','integrate-alerts-ff']);
 assert.deepEqual(replayAdvancedGitSimulation(task(2),JSON.parse(JSON.stringify(save))),view);
 assert.equal(replayAdvancedGitSimulation(task(3),save),null);
 assert.equal(replayAdvancedGitSimulation(task(2),{...save,version:2}),null);
 assert.equal(replayAdvancedGitSimulation(task(2),{...save,actions:['constructor']}),null);
 assert.equal(replayAdvancedGitSimulation(task(2),{...save,actions:['integrate-fees-ff-only','__proto__']}),null);
 assert.equal(replayAdvancedGitSimulation(task(2),{...save,actions:Array(25).fill('integrate-fees-ff-only')}),null);
 assert.equal(replayAdvancedGitSimulation(task(2),{...start(2),complete:true}).complete,false);
 const initial=start(2);
 for(const id of ['git merge --ff-only fees','merge arbitrary branch','inspect-local-file','revert-b','__proto__',{}]){
  const outcome=applyAdvancedGitSimulationAction(task(2),initial,id);
  assert.equal(outcome.status,'invalid');
  assert.deepEqual(outcome.save,initial);
  assert.equal(outcome.view.complete,false);
 }
 assert.equal(applyAdvancedGitSimulationAction(task(2),save,'integrate-fees-ff-only').status,'complete');
 assert.equal(start(2).actions.length,0);
 assert.deepEqual(replayAdvancedGitSimulation(task(2),start(2)).refs,{main:'A',fees:'B',alerts:'C'});
 assert.throws(()=>view.refs.main='A',TypeError);
});
