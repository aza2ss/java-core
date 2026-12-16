import test from 'node:test';
import assert from 'node:assert/strict';
import {bankingStages, renderBankingProject, checkBankExamples, bankDraft} from '../content/level-0/banking-project.mjs';

test('Banking curriculum has 13 progressive Java labs and a Git hand-off in each language',()=>{
  assert.equal(bankingStages.length,14);
  for(const [i,item] of bankingStages.entries()){
    assert.equal(item.id,'bank-'+(i+1));
    if(i<13)assert.ok(item.examples.length>=(i===0?1:2));
    for(const lang of ['ru','kk','en']){
      const html=renderBankingProject(lang,i+1);
      assert.match(html,/id="banking-project"/);
      assert.ok(html.includes(item.title[lang]));
      assert.ok(item.brief[lang].length>50);
      assert.doesNotMatch(html,/undefined|\[object Object\]/);
      assert.match(html,i===13?/#track\/workflow/:/id="bank-source"/);
      if(lang==='en')assert.doesNotMatch(html,/[а-яёқң]/i);
      if(i<13)assert.match(html,new RegExp('#banking/'+(i+2)+'"'));
    }
  }
});
test('Carry forward only prior drafts; never overwrite an intentionally empty file',()=>{
  const state={drafts:{'bank-1':'</textarea><script>X</script>','bank-3':''}};
  assert.equal(bankDraft(2,state),state.drafts['bank-1']);
  assert.equal(bankDraft(3,state),'');
  assert.equal(bankDraft(4,state),'');
  assert.doesNotMatch(renderBankingProject('ru',2,state),/<script>/);
  assert.match(renderBankingProject('kk',-4),/bank-source/);
});
test('Formative examples run sequentially, normalize line endings, stop on an incorrect output or runner error',async()=>{
  const stage=bankingStages[3];
  let count=0;
  const check=await checkBankExamples(stage,'code',async (code,input)=>{
    assert.equal(code,'code');assert.equal(input,stage.examples[count].input);
    return {status:'ok',stdout:stage.examples[count++].output+'\r\n'};
  });
  assert.equal(check.status,'passed');
  assert.equal(count,stage.examples.length);
  assert.equal((await checkBankExamples(stage,'code',async()=>({status:'ok',stdout:'0 wrong'}))).status,'mismatch');
  assert.equal((await checkBankExamples(stage,'code',async()=>({status:'busy'}))).status,'busy');
  assert.notEqual((await checkBankExamples(bankingStages[13],'code',async()=>({status:'ok'}))).status,'passed');
});