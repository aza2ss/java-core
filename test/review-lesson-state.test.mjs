import test from 'node:test';
import assert from 'node:assert/strict';
import {lessonEvidence} from '../src/progress/lesson-evidence.mjs';

test('visiting is not reading; old reading flags do not imply skill mastery',()=>{
 assert.equal(lessonEvidence({}),'new');
 assert.equal(lessonEvidence({opened:true}),'in-progress');
 assert.equal(lessonEvidence({read:true}),'read');
 assert.equal(lessonEvidence({checked:true}),'practised');
 assert.equal(lessonEvidence({checked:true,independent:true}),'mastered');
 assert.equal(lessonEvidence({read:true,independent:true}),'read');
});
