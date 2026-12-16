import test from 'node:test';
import assert from 'node:assert/strict';
import {targetedPractice} from '../content/level-0/targeted-practice.mjs';
import {solutionReviews} from '../content/level-0/solution-reviews.mjs';
import {targetedCases} from '../server/cases/targeted-practice.mjs';
import {targetedContracts} from '../server/contracts/targeted-practice.mjs';
import {curriculum} from '../content/level-0/curriculum.mjs';
import {modules} from '../course-runtime.mjs';
import {cases} from '../cases.mjs';
import {gradeSubmission} from '../server/grade.mjs';

const tasks=Object.values(targetedPractice).flat();
const langs=['ru','kk','en'];
const local=v=>langs.every(l=>typeof v?.[l]==='string'&&v[l].trim())&&!/[а-яё]/iu.test(v.en);
test('Targeted labs map to stable lessons and deliberately distinguish behavioral contracts from stdout-only tasks',()=>{
 const idList=tasks.map(t=>t.id).sort();
 assert.equal(idList.length,13);
 assert.equal(new Set(idList).size,idList.length);
 assert.deepEqual(idList,Object.keys(targetedCases).sort());
 for(const [track,list] of Object.entries(targetedPractice)){
  const module=curriculum.find(m=>m.id===track);
  assert.ok(module);
  for(const item of list){
   assert.ok(item.optional&&item.independent&&item.soloOnly);
   assert.deepEqual(item.hints,[]);
   assert.ok(item.lessons.every(id=>module.lessons.some(l=>l.id===id)),item.id);
   assert.ok(local(item.title)&&local(item.text),item.id);
   assert.ok(targetedCases[item.id].length>=3);
   assert.deepEqual(targetedCases[item.id][0].slice(0,2),item.sample);
   assert.equal(item.contract,targetedContracts[item.id]?.id);
   assert.equal(item.contractRevision,targetedContracts[item.id]?.revision);
  }
 }
 assert.equal(Object.keys(targetedContracts).length,9);
});
test('Post-pass explanations are localized; flow-b is the actual published even-sum challenge',()=>{
 const flow=modules.flatMap(m=>m.tasks).find(t=>t.id==='flow-b');
 assert.match(flow.text.en,/even integers from 1 through N/);
 assert.match(flow.text.en,/1000/);
 assert.equal(solutionReviews['flow-b'].approaches.length,3);
 for(const id of ['flow-b',...tasks.map(t=>t.id)]){
  const r=solutionReviews[id];
  assert.ok(local(r.edge));
  for(const a of r.approaches) assert.ok(local(a.title)&&local(a.why)&&a.code);
 }
});
test('Canonical and alternate solutions pass the real isolated Java 21 grading path',
 {skip:process.env.CHECK_JAVA_CONTRACTS!=='1',timeout:250_000},async()=>{
  for(const t of tasks){
   for(const a of solutionReviews[t.id].approaches){
    const checked=await gradeSubmission(a.code,targetedCases[t.id],targetedContracts[t.id]);
    assert.equal(checked.status,'passed',JSON.stringify({id:t.id,title:a.title.en,checked}));
    assert.equal(checked.contractRevision,t.contractRevision);
   }
  }
  const suite=[...cases['flow-b'],['0','0'],['1','0'],['2','2'],['7','12'],['999','249500'],['1000','250500']];
  for(const {code,title} of solutionReviews['flow-b'].approaches){
   const program='import java.util.Scanner; public class Main { public static void main(String[] args) { int n = new Scanner(System.in).nextInt();\n'+code+'\n} }';
   const checked=await gradeSubmission(program,suite);
   assert.equal(checked.status,'passed',JSON.stringify({id:'flow-b',title:title.en,checked}));
  }
});
