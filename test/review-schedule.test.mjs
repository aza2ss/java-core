import test from 'node:test';
import assert from 'node:assert/strict';
import {DAY,reviewAfter,reviewDue} from '../src/assessments/schedule.mjs';
test('incorrect answers are due tomorrow and review grows after each scheduled success',()=>{
 let r=reviewAfter(null,false,0,'oop');
 assert.equal(r.dueAt,DAY);
 for(const gap of [3,7,14,30]) {
  const now=r.dueAt;
  assert.deepEqual(reviewDue({x:r},now-1),[]);
  assert.deepEqual(reviewDue({x:r},now),['x']);
  r=reviewAfter(r,true,now,'oop');
  assert.equal(r.dueAt-now,DAY*gap);
 }
 assert.equal(reviewAfter(r,true,r.dueAt,'oop'),null);
});
