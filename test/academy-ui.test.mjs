import assert from 'node:assert/strict';
import test from 'node:test';
import {readLevel0Record} from '../scripts/ui-profile-fixture.mjs';
import {workbook} from '../workbook.mjs';
import {readingDepth} from '../reading-depth-runtime.mjs';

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
  assert.match(home,/href="#track\/intro\/bytecode"/);
  assert.match(home,/href="#syllabus"/);
  assert.match(home,/data-course-overview/);
});
test('syllabus links to reading, practice and assessment',()=>{
  const page=go('#syllabus');
  assert.match(page,/data-syllabus/);
  assert.match(page,/href="#track\/intro\/bytecode"/);
  const overview=go('#track/intro');
  assert.match(overview,/href="#task\/start-a"/);
  const legacy=go('#legacy-syllabus');
  assert.match(legacy,/href="#quiz\/start"/);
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
  const cache=readLevel0Record(saved['java-core-v2']);
  assert.ok(cache.quiz.start.initial.length>=7);
  assert.deepEqual(cache.quizArchive.start.initial,['start-0']);
  assert.match(page,/data-answer=/);
  assert.equal(cache.drafts['start-a'].code,'// keep my draft');
});

test('reading pages keep learners in the lesson and move sources to their own page',()=>{
  for(const [id,sections] of Object.entries(workbook)){
    for(let n=1;n<=sections.length;n++){
      const page=go('#lesson/'+id+'/'+n);
      assert.doesNotMatch(page,/class="reading-ref"|href="https?:\/\//,id+'/'+n);
      assert.match(page,/id="finish-reading"/);
    }
  }
  const page=go('#sources');
  for(const id of Object.keys(workbook))assert.ok(page.includes('data-source-module="'+id+'"'),id);
  assert.match(page,/Scanner API/);
  assert.match(page,/Oracle: java launcher/);
  assert.match(page,/Pro Git: Recording Changes/);
});

test('new prose and examples render in the lesson before the exercise',()=>{
  const previous=readingDepth.start;
  readingDepth.start=[[
    {
      title:{ru:'Запуск по имени',kk:'Аты бойынша іске қосу',en:'Launch by class name'},
      text:{ru:'Первый абзац.\n\nВторой абзац.',kk:'Бірінші абзац.\n\nЕкінші абзац.',en:'First paragraph.\n\nSecond paragraph.'},
      code:'System.out.println(2 < 3);'
    },
    {
      title:{ru:'Проверка версии',kk:'Нұсқаны тексеру',en:'Checking the version'},
      text:{ru:'Проверь версию.',kk:'Нұсқаны тексер.',en:'Check the version.'},
      code:'java -version'
    }
  ],...(previous??[]).slice(1)];
  try{
    const page=go('#lesson/start/1');
    const block=page.indexOf('data-lesson-depth');
    assert.ok(block>page.indexOf('data-lesson-body')&&block<page.indexOf('Try it'));
    assert.match(page,/<h2>Launch by class name<\/h2><p>First paragraph\.<\/p><p>Second paragraph\.<\/p>/);
    assert.match(page,/<div>Java snippet<\/div><pre><code>System\.out\.println\(2 &lt; 3\);/);
    assert.match(page,/<div>Terminal<\/div><pre><code>java -version/);
  }finally{
    if(previous)readingDepth.start=previous;
    else delete readingDepth.start;
  }
});

test('beginners can find JDK installation and a runnable illustrated project',()=>{
  assert.match(go('#route'),/href="#setup"/);
  assert.match(go('#lesson/start/1'),/href="#setup"/);
  const guide=go('#setup');
  assert.match(guide, /data-setup-guide/);
  assert.match(guide, /Java Development Kit/);
  assert.match(guide, /adoptium\.net\/temurin\/releases/);
  assert.match(guide, /jetbrains\.com\/idea\/download/);
  assert.match(guide, /java -version/);
  assert.match(guide, /javac -version/);
  assert.match(guide, /href="\/examples\/hello-java\/Main\.java"[^>]*download/);
  assert.match(guide, /Hello, Java!/);
  assert.equal((guide.match(/<figure /g)??[]).length,3);
  assert.match(guide, /href="#lesson\/start\/1"/);
  assert.equal(readLevel0Record(saved['java-core-v2']).drafts['start-a'].code,'// keep my draft');
});
