import assert from 'node:assert/strict';
import test from 'node:test';
import {workbook} from '../workbook.mjs';

const nodes = new Map();
const stub = key => nodes.get(key) ?? nodes.set(key, {
  innerHTML: '', textContent: '', lang: '', value: '',
  classList: {toggle(){}}, dataset: {},
  setAttribute(){}, removeAttribute(){}, addEventListener(){}, querySelectorAll(){return [];}, focus(){}
}).get(key);
const events = {};
let saved = {'java-core-v1': JSON.stringify({lang:'en',quiz:{start:{initial:['start-0'],list:['start-0'],index:0,answers:{},stage:0,pick:null,done:false}},drafts:{'start-a':{code:'// keep my draft',input:''}},last:'start'})};
globalThis.document = {documentElement: stub('html'), body:stub('body'),querySelector:stub};
globalThis.location = {hash:'#route'};
globalThis.window = {addEventListener:(k,f)=>events[k]=f,scrollTo(){}};
globalThis.matchMedia = () => ({matches:false,addEventListener(){}});
globalThis.localStorage = {getItem:k=>saved[k],setItem:(k,v)=>saved[k]=v};
await import('../app.mjs');
const go = hash => {location.hash=hash; events.hashchange(); return stub('#main').innerHTML;};

test('course home resumes an exact reading step and offers the syllabus',()=>{
  const home=go('#route');
  assert.match(home,/href="#lesson\/start\/1"/);
  assert.match(home,/href="#syllabus"/);
  assert.match(home,/data-course-overview/);
});
test('syllabus links to reading, practice and assessment',()=>{
  const page=go('#syllabus');
  assert.match(page,/data-syllabus/);
  assert.match(page,/href="#lesson\/start\/1"/);
  assert.match(page,/href="#task\/start-a"/);
  assert.match(page,/href="#quiz\/start"/);
});
test('deep links render a single lesson section and a collapsed explanation',()=>{
  const page=go('#lesson/start/2');
  assert.match(page,/data-lesson="start\/2"/);
  assert.match(page,/<details class="plain-explanation">/);
  assert.match(page,/href="#lesson\/start\/1"/);
  assert.equal((page.match(/data-lesson-body/g)??[]).length,1);
  assert.ok(workbook.start.length>=2);
});
test('legacy routes, Java drafts and final assessment guard remain intact',()=>{
  assert.match(go('#start'),/href="#lesson\/start\/1"/);
  assert.match(go('#task/start-a'),/\/\/ keep my draft/);
  assert.match(go('#quiz/final'),/data-final-locked/);
});
test('continue returns to an explicitly opened unfinished reading',()=>{
  go('#lesson/start/2');
  const page=go('#route');
  assert.match(page,/class="primary" href="#lesson\/start\/2"/);
});

test('a stale unfinished assessment is saved but cannot complete the new bank',()=>{
  const page=go('#quiz/start');
  const cache=JSON.parse(saved['java-core-v1']);
  assert.ok(cache.quiz.start.initial.length>=7);
  assert.deepEqual(cache.quizArchive.start.initial,['start-0']);
  assert.match(page,/data-answer=/);
  assert.equal(cache.drafts['start-a'].code,'// keep my draft');
});
