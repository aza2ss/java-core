import assert from 'node:assert/strict';
import test from 'node:test';
import {domains,scoreExam,sampleExam,validExamSample,focusQuestions} from '../src/assessments/attempt.mjs';
const bank=domains.flatMap(topicId=>Array.from({length:16},(_,i)=>({id:topicId+'-'+i,topicId,kind:['predict','repair','diagnose','design'][i%4]})));
const allTrue=ids=>Object.fromEntries(ids.map(id=>[id,true]));
test('samples four per topic, with no IDs repeated on the next attempt when enough unseen exist',()=>{
 const a=sampleExam(bank,{},()=>0.15);
 const seen=Object.fromEntries(a.map(id=>[id,123]));
 const b=sampleExam(bank,seen,()=>0.15);
 assert.equal(a.length,28);
 assert.ok(validExamSample(a,bank));
 assert.ok(b.every(id=>!a.includes(id)));
 assert.equal(validExamSample(a.with(0,a[1]),bank),false);
});
test('first pass topic floor and overall floor are independent; correction cannot rescue a first pass gap',()=>{
 const ids=sampleExam(bank,{},()=>0);
 const first=allTrue(ids), topicIds=ids.filter(id=>id.startsWith('oop-'));
 topicIds.slice(0,3).forEach(id=>{first[id]=false;});
 const result=scoreExam(ids,first,allTrue(ids),bank);
 assert.equal(result.first,25);
 assert.deepEqual(result.weakTopics,['oop']);
 assert.equal(result.passed,false);
 first[topicIds[0]]=true;
 assert.equal(scoreExam(ids,first,allTrue(ids),bank).passed,true);
 assert.equal(scoreExam(ids,first,{...allTrue(ids),[topicIds[0]]:false},bank).passed,false);
 const fresh=focusQuestions(['oop'],bank,ids,{},()=>0);
 assert.equal(fresh.length,2);
 assert.ok(fresh.every(id=>id.startsWith('oop-')&&!ids.includes(id)));
});
