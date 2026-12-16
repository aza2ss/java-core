import test from 'node:test';
import assert from 'node:assert/strict';
import { retryQuestions, completeModule, finishLevel, compareOutput } from '../learning.mjs';
test('incorrect questions return once in order, still incorrect stay queued',()=>{
const questions=[{id:'a'},{id:'b'},{id:'c'}];
assert.deepEqual(retryQuestions(questions,{a:true,b:false,c:false}).map(q=>q.id),['b','c']);
assert.deepEqual(retryQuestions(questions,{a:true,b:true,c:false}).map(q=>q.id),['c']);
});
test('module needs passed quiz plus all required tasks',()=>{
assert.equal(completeModule({quizPassed:true,passedTasks:['a']},['a','b']),false);
assert.equal(completeModule({quizPassed:false,passedTasks:['a','b']},['a','b']),false);
assert.equal(completeModule({quizPassed:true,passedTasks:['a','b']},['a','b']),true);
});
test('level requires all modules, final quiz and project',()=>{
assert.equal(finishLevel({modules:{one:true,two:false},finalQuiz:true,projectPassed:true},['one','two']),false);
assert.equal(finishLevel({modules:{one:true,two:true},finalQuiz:true,projectPassed:false},['one','two']),false);
assert.equal(finishLevel({modules:{one:true,two:true},finalQuiz:true,projectPassed:true},['one','two']),true);
});
test('comparison ignores CRLF convention and one trailing line break, not other spaces',()=>{
assert.equal(compareOutput('a\r\nb\r\n','a\nb'),true);
assert.equal(compareOutput(' a','a'),false);
assert.equal(compareOutput('a\n\n','a'),false);
});
