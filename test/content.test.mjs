import test from 'node:test';
import assert from 'node:assert/strict';
import {modules,finalTask} from '../course.mjs';
import {cases} from '../cases.mjs';
test('every lesson and quiz field has Russian and Kazakh versions',()=>{
 const bi=x=>{assert.ok(x.ru?.trim());assert.ok(x.kk?.trim());};
 const ids=new Set();
 for(const m of modules){
  for(const k of ['title','theory','plain'])bi(m[k]);
  assert.ok(m.simpleExample);assert.ok(m.questions.length>=4);
  for(const q of m.questions){assert.ok(!ids.has(q.id));ids.add(q.id);bi(q.question);bi(q.why);assert.equal(q.options.length,4);q.options.forEach(bi);assert.ok(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<4);}
  for(const t of m.tasks)bi(t.text);
 }
 bi(finalTask.text);
});
test('each coding exercise sample matches the first case and answer keys stay server-side',()=>{
 for(const t of [...modules.flatMap(m=>m.tasks),finalTask]){
  assert.ok(Object.hasOwn(cases,t.id));assert.deepEqual(cases[t.id][0],t.sample);assert.equal(t.cases,undefined);
 }
});
test('regression suite covers max in all positions, signed parity and duplicate checkout',()=>{
 const data=id=>new Map(cases[id]);
 assert.equal(data('methods-b').get('9 2 1'),'9');
 assert.equal(data('methods-b').get('1 2 9'),'9');
 assert.equal(data('flow-a').get('-4'),'EVEN');
 assert.equal(data('flow-a').get('3'),'ODD');
 assert.equal(data('library').get('5\nADD a\nBORROW a\nADD a\nRETURN a\nCOUNT\n'),'OK\nOK\nERROR\nOK\n1');
});
