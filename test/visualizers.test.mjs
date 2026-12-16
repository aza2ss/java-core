import {test} from 'node:test';
import assert from 'node:assert/strict';
import {curriculum} from '../content/level-0/curriculum.mjs';
import {visualizer,bindVisualizer,visualizerScenes} from '../src/components/visualizers.mjs';
import {runJava} from '../runner.mjs';

const esc=s=>String(s??'').replace(/[&<>"]/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[x]));
const helpers=lang=>({
 ui:(ru,kk,en)=>esc({ru,kk,en}[lang]),txt:t=>esc(t[lang]),esc,
 inline:t=>esc(t[lang]),pre:s=>'<pre>'+esc(s)+'</pre>'
});
const keys=['variables/assignment','loops/for-loop','vectors/array-index','objects/object-alias'];
test('only the four verified real lesson IDs have visualizers, in all three languages',()=>{
 assert.deepEqual(Object.keys(visualizerScenes),keys);
 for(const key of keys){
  const [track,id]=key.split('/');
  assert.ok(curriculum.find(m=>m.id===track)?.lessons.some(l=>l.id===id),key);
  const variants=['ru','kk','en'].map(lang=>visualizer(track,id,helpers(lang)));
  assert.equal(new Set(variants).size,3);
  for(const html of variants){
   assert.match(html,/role="status"/);
   assert.match(html,/aria-current="step"/);
   assert.ok(['previous','next','reset'].every(a=>html.includes('data-visual-action="'+a+'"')));
   assert.match(html,/1 \/ \d+/);
  }
 }
 assert.match(visualizer('loops','for-loop',helpers('en')),/i &lt;= 4/);
 assert.match(visualizer('variables','assignment',helpers('kk')),/Келесі қадам/);
 assert.equal(visualizer('loops','while-loop',helpers('ru')),'');
 assert.equal(visualizer('__proto__','constructor',helpers('ru')),'');
});

test('primitive, loop, array and alias states reflect the actual Java effects',()=>{
 const [assignment,loop,array,alias]=keys.map(k=>visualizerScenes[k].steps);
 assert.deepEqual(assignment.map(x=>[x.values.freeSeats,x.values.snapshot]),[[8,null],[8,8],[6,8]]);
 assert.deepEqual(loop.filter(x=>x.phase==='test').map(x=>[x.i,x.condition,x.sum]),[
  [1,true,0],[2,true,1],[3,true,3],[4,true,6],[5,false,10]
 ]);
 assert.deepEqual(loop.filter(x=>x.phase==='body').map(x=>x.sum),[1,3,6,10]);
 assert.equal(loop.at(-1).i,null);
 assert.equal(loop.at(-1).output,'10');
 assert.deepEqual(array.map(x=>[x.index,x.values]),[
  [null,[0,0,0]],[0,[4,0,0]],[2,[4,0,5]],[1,[4,0,5]],[2,[4,0,5]],[null,[4,0,5]]
 ]);
 assert.equal(array.at(-1).output,'3:0:5');
 assert.deepEqual(alias.map(x=>[x.a,x.b,x.row]),[[1,null,0],[1,1,0],[1,1,8],[1,1,8]]);
 assert.equal(alias.at(-1).output,'8 true');
});

function fakeWidget(key){
 const code={},model={},status={};
 const buttons=['previous','next','reset'].map(visualAction=>({
  dataset:{visualAction},attrs:{},setAttribute(k,v){this.attrs[k]=v}
 }));
 const root={dataset:{lessonVisualizer:key,visualStep:'0'},matches:()=>true,
  querySelector(sel){return {'[data-visual-code]':code,'[data-visual-model]':model,'[data-visual-status]':status}[sel]},
  querySelectorAll(){return buttons}
 };
 return {root,code,model,status,previous:buttons[0],next:buttons[1],reset:buttons[2]};
}
test('controls clamp, preserve the active step when rebound, and reset newly rendered widgets',()=>{
 const a=fakeWidget(keys[0]);
 assert.equal(bindVisualizer(a.root,helpers('en')),1);
 assert.equal(a.previous.attrs['aria-disabled'],'true');
 a.previous.onclick();
 assert.equal(a.root.dataset.visualStep,'0');
 a.next.onclick();
 assert.equal(a.root.dataset.visualStep,'1');
 bindVisualizer(a.root,helpers('kk'));
 assert.equal(a.root.dataset.visualStep,'1');
 a.next.onclick();
 assert.equal(a.root.dataset.visualStep,'2');
 assert.match(a.status.innerHTML,/3 \/ 3/);
 assert.match(a.model.innerHTML,/snapshot/);
 assert.equal(a.next.attrs['aria-disabled'],'true');
 a.next.onclick();
 assert.equal(a.root.dataset.visualStep,'2');
 a.previous.onclick();
 assert.equal(a.root.dataset.visualStep,'1');
 a.reset.onclick();
 assert.equal(a.root.dataset.visualStep,'0');
 const rerender=fakeWidget(keys[0]);
 bindVisualizer(rerender.root,helpers('ru'));
 assert.match(rerender.status.innerHTML,/1 \/ 3/);
 assert.equal(bindVisualizer({querySelectorAll:()=>[]},helpers('en')),0);
 assert.equal(bindVisualizer(fakeWidget('unknown').root,helpers('en')),0);
});

test('Java 21 snippets produce the final states shown by the visualizers',{
 skip:process.env.CHECK_VISUALIZER_JAVA!=='1',timeout:90000
},async()=>{
 for(const key of keys){
  const scene=visualizerScenes[key];
  const r=await runJava(scene.java,'');
  assert.equal(r.status,'ok',key+': '+r.stderr);
  assert.equal(r.stdout.trimEnd(),scene.expected,key);
 }
});
