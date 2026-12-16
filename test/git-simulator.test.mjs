import test from 'node:test';
import assert from 'node:assert/strict';
import {gitActivities, gitSimulationProgress, gitSimulationComplete, replayGit,
  renderGitSimulator, gitAction} from '../content/level-0/git-simulator.mjs';

const labs = [
  'init create status', 'add commit log', 'edit diff add cached commit',
  'build ignore stage-ignore commit', 'branch feature add commit main',
  'local add commit merge', 'both add commit log', 'remote push clone pull'
].map(row=>row.split(' '));
const stateAt = n => ({actions: labs.slice(0,n).flat()});
test('Only valid sequential repository work earns Git credit',()=>{
  assert.equal(gitActivities.length,8);
  for (let i=0;i<=8;i++) {
    assert.deepEqual(gitSimulationProgress(stateAt(i)),{done:i,total:8,complete:i===8});
    assert.equal(gitSimulationComplete(JSON.parse(JSON.stringify(stateAt(i)))),i===8);
  }
  for(const x of [null,{manual:true,done:8},{actions:['push']},{actions:['init','skip',...stateAt(8).actions]}])
    assert.equal(gitSimulationComplete(x),false);
  assert.deepEqual(gitAction(stateAt(1),'commit'),stateAt(1));
  assert.deepEqual(gitAction(stateAt(1),'add'),{actions:[...labs[0],'add']});
});
test('Worktree and staging differ; history and ignore rules persist',()=>{
  const a=replayGit({...stateAt(2),actions:[...stateAt(2).actions,'edit','diff']});
  assert.notEqual(a.work['README.md'],a.index['README.md']);
  assert.match(a.output,/\+.*Banking/);
  const b=replayGit(stateAt(4));
  assert.equal(b.work['Main.class'],'binary');
  assert.equal(b.index['Main.class'],undefined);
  assert.equal(b.commits.length,3);
  assert.equal(b.commits[2].files['.gitignore'],'*.class');
});
test('Different edits conflict; stage a deliberate combined change, then make a two-parent commit',()=>{
  const conflict=replayGit(stateAt(6));
  assert.match(conflict.work['README.md'],/<<<<<<< HEAD[\s\S]+>>>>>>> docs/);
  assert.deepEqual(gitAction(stateAt(6),'add'),stateAt(6));
  assert.deepEqual(gitAction(stateAt(6),'ours'),stateAt(6));
  const b=replayGit(stateAt(8));
  assert.deepEqual(b.commits.at(-1).parents,[5,4]);
  assert.equal(b.remoteHead,b.heads.main);
  assert.equal(b.cloneHead,b.remoteHead);
  assert.match(b.commits.at(-1).files['README.md'],/Java 21.*JDK/);
});
test('No executable commands or injected markup; localized simulator restores progress',()=>{
  for(const lang of ['ru','kk','en']){
    const html=renderGitSimulator(lang,stateAt(6));
    assert.match(html,/data-git-action="both"/);
    assert.doesNotMatch(html,/checkbox|<script|onclick/);
    assert.doesNotMatch(renderGitSimulator(lang,{actions:['<img src=x>']}),/<img/);
  }
});
