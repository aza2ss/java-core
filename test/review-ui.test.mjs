import assert from 'node:assert/strict';
import test from 'node:test';
import {readLevel0Record} from '../scripts/ui-profile-fixture.mjs';
import {curriculum} from '../content/level-0/curriculum.mjs';
import {moduleAssessmentBank} from '../content/level-0/module-assessment.mjs';
const cache={}, nodes=new Map(), callbacks={};
const stub=key=>{
 if(!nodes.has(key))nodes.set(key,{
  innerHTML:'',textContent:'',dataset:{},events:{}, classList:{toggle(){},add(){}}, value:'',
  setAttribute(){}, focus(){}, remove(){}, addEventListener(k,f){this.events[k]=f;},querySelector(){return null;},
  querySelectorAll(selector){
   if(key==='#main'&&selector==='[data-study-id]')return [...this.innerHTML.matchAll(/data-study-id="([^"]+)" data-study-answer="(\d+)"/g)].map(([,id,answer])=>{
    const b=stub('check-'+id+'-'+answer);b.dataset={studyId:id,studyAnswer:answer};return b;
   });
   if(key==='#main'&&selector==='[data-answer]')return [...this.innerHTML.matchAll(/data-answer="(\d+)"/g)].map(([,answer])=>{
    const b=stub('quiz-'+answer);b.dataset.answer=answer;return b;
   });
   return [];
  }
 });
 return nodes.get(key);
};
globalThis.document={documentElement:stub('html'),body:stub('body'),querySelector:stub};
globalThis.localStorage={getItem:k=>cache[k],setItem:(k,v)=>{cache[k]=v;}};
globalThis.location={hash:'#track/variables/assignment'};
globalThis.window={addEventListener:(k,f)=>{callbacks[k]=f;},scrollTo(){}};
await import('../app.mjs?review-ui-tz');
const m=curriculum.find(m=>m.id==='variables'), state=()=>readLevel0Record(cache['java-core-v2']);
const page=()=>stub('#main').innerHTML;
function go(hash){location.hash=hash;callbacks.hashchange();return page();}
test('lesson navigation alone does not mark reading or practice; passing the actual check does',()=>{
 assert.ok(state().openedLessons.includes('assignment'));
 assert.ok(!state().progress['track-variables'].read.includes(1));
 assert.match(page(),/data-evidence="in-progress"/);
 go('#track/variables/whole');
 assert.ok(!state().progress['track-variables'].read.includes(1));
 go('#track/variables/assignment');
 const q=m.lessons[0].check;
 stub('check-assignment-check-'+q.answer).onclick();
 assert.ok(state().lessonReinforced.includes('assignment'));
 assert.ok(state().progress['track-variables'].read.includes(1));
 assert.match(page(),/data-evidence="practised"/);
 stub('check-assignment-check-'+((q.answer+1)%q.options.length)).onclick();
 assert.match(page(),/data-evidence="practised"/);
});
test('module has four distinct views and lesson bookmarks persist',()=>{
 const content=go('#track/variables');
 for(const id of ['lessons','practice','checkpoint','project'])assert.match(content,new RegExp('data-module-tab="'+id+'"'));
 assert.match(content,/class="module-head"/);
 assert.match(content,/class="module-meter"/);
 go('#track/variables/assignment');stub('#bookmark-lesson').events.click();
 assert.match(go('#bookmarks'),/href="#track\/variables\/assignment"/);
});
