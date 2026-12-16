import test from 'node:test';
import assert from 'node:assert/strict';
import { backupText, parseBackup, MAX_BACKUP_BYTES } from '../src/progress/backup.mjs';

const base={
 lang:'kk',last:'flow',resume:'lesson/flow/3',
 progress:{flow:{passedTasks:['flow-a'],quizPassed:true,read:[1,3]}},
 drafts:{'flow-a':{code:'// Тапсырма\nclass Main {}',input:'-2'}},
 contractPassed:{'methods-a':true,'graded-exam-credit':2},examTasks:{'graded-exam-credit':2},
 quiz:{start:{initial:['read-literal'],list:['read-literal'],answers:{'read-literal':true},order:{'read-literal':[2,1,0,3]},index:0,pick:0,stage:0,done:false}},
 output:{'flow-a':{stdout:'should not export'}}, review:{'read-literal':{step:0,dueAt:2500000000000}}
};
test('backup roundtrip preserves unicode drafts, progress, older attempt and contract revisions',()=>{
 const result=parseBackup(backupText(base,new Date('2026-12-16T10:00:00Z')));
 assert.equal(result.lang,'kk');
 assert.deepEqual(result.drafts,base.drafts);
 assert.deepEqual(result.progress,base.progress);
 assert.deepEqual(result.contractPassed,base.contractPassed);
 assert.deepEqual(result.quiz,base.quiz);
 assert.deepEqual(result.review,base.review);
 assert.equal(result.output,undefined);
});
test('rejects corrupt schema and oversized or unsafe prototype-bearing records',()=>{
 const wrap=state=>JSON.stringify({format:'java-core-progress',version:1,state});
 for(const invalid of [
   '{bad', wrap({...base,lang:'fr'}), JSON.stringify({format:'wrong',version:1,state:base}),
   JSON.stringify({format:'java-core-progress',version:5,state:base}),
   wrap({...base,drafts:{'flow-a':{code:{},input:''}}}),
   wrap({...base,progress:{start:{passedTasks:['ok',42]}}}),
   wrap({...base,quiz:{start:{initial:['a'],list:['b'],index:0,pick:null,stage:0,done:false}}}),
   wrap({...base,resume:'https://bad.invalid/#route'}),
   '{"format":"java-core-progress","version":1,"state":{"drafts":{"__proto__":{"code":"bad","input":""}}}}',
   ' '.repeat(MAX_BACKUP_BYTES+1),
 ]) assert.throws(()=>parseBackup(invalid));
 assert.equal(Object.prototype.code,undefined);
});
