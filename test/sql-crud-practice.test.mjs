import assert from 'node:assert/strict';
import test from 'node:test';
import {makeCrudPractice} from '../src/components/crud-practice.mjs';
import {renderSqlSimulation} from '../src/components/sql-simulation-view.mjs';
import {postgresqlCrud as course} from '../content/level-1/crud.mjs';
import {previewCrud,compareCrud} from '../content/level-1/crud-simulator.mjs';
import {columns} from '../content/level-1/crud-model.mjs';
import {escapeHtml as esc} from '../src/components/html.mjs';

const ui=(ru,kk,en)=>en,txt=value=>esc(value.en);
function harness(task){
 const state={drafts:{}},events={preview:[],compare:[]};
 let credit=false,saves=0,focused=0;
 const node=()=>({events:{},innerHTML:'',disabled:false,addEventListener(k,fn){this.events[k]=fn;}});
 const inputs=task.fields.map(f=>({...node(),dataset:{crudField:f.id},value:''}));
 const form=node(),out=node(),preview=node(),prediction=node(),compare=node();
 prediction.before=el=>{assert.equal(el,out);out.position='before-prediction';};
 form.after=el=>{assert.equal(el,out);out.position='after-form';};
 form.querySelectorAll=()=>inputs;
 out.querySelector=()=>({focus:()=>focused++});
 const main={querySelector:s=>({
  '[data-crud-form]':form,'[data-crud-result]':out,'[data-crud-preview]':preview,
  '[data-crud-prediction]':prediction,'[data-crud-compare]':compare
 })[s]};
 const practice=makeCrudPractice({main,ui,txt,inline:txt,getState:()=>state,
  persist:()=>saves++,columns,labels:course.labels,passed:()=>credit,award:()=>{credit=true;},
  after:()=>'<p>Next exercise</p>',view:renderSqlSimulation,model:{
   preview:(id,plan)=>{events.preview.push(plan);return previewCrud(id,plan);},
   compare:(id,full)=>{events.compare.push(full);return compareCrud(id,full);}
  }
 });
 return {state,events,form,out,prediction,compare,report:()=>({credit,saves,focused}),
  render:()=>practice.render(task),bind:()=>practice.bind(task),preview:()=>preview.events.click(),
  submit:()=>form.events.submit({preventDefault(){}}),
  fill:(values)=>{for(const [id,value] of Object.entries(values)){
   const input=inputs.find(x=>x.dataset.crudField===id);
   input.value=value;input.events.change();
  }},
  input:id=>inputs.find(x=>x.dataset.crudField===id)
 };
}

test('CRUD preview only receives the plan; compare waits for a complete prediction and exact recognized match',()=>{
 const task=course.tasks[0],h=harness(task),good=task.solutions[0];
 const plan=Object.fromEntries(task.fields.filter(f=>f.phase==='plan').map(f=>[f.id,good[f.id]]));
 const prediction=Object.fromEntries(task.fields.filter(f=>f.phase==='prediction').map(f=>[f.id,good[f.id]]));
 assert.doesNotMatch(h.render(),/<textarea|data-sql-run|Corrrect|Next exercise/);
 h.bind();h.submit();assert.equal(h.events.compare.length,0);
 h.fill(plan);h.preview();
 assert.deepEqual(h.events.preview,[plan]);
 assert.match(h.out.innerHTML,/Preview only/);
 assert.doesNotMatch(h.out.innerHTML,/Passed\.|<summary>After|Next exercise/);
 assert.equal(h.report().credit,false);
 h.submit();assert.equal(h.events.compare.length,0);
 h.fill(prediction);h.submit();
 assert.equal(h.events.compare.length,1);
 assert.deepEqual(h.events.compare[0],good);
 assert.match(h.out.innerHTML,/<summary>After|Next exercise/);
 assert.equal(h.report().credit,true);
});

test('Editing the plan drops predictions/After; an incorrect prediction never overwrites prior credit',()=>{
 const task=course.tasks[0],h=harness(task),good=task.solutions[0];
 const fields=task.fields.filter(f=>f.phase==='prediction'),f=fields[0],p=task.fields.find(f=>f.phase==='plan');
 const plan=Object.fromEntries(task.fields.filter(x=>x.phase==='plan').map(x=>[x.id,good[x.id]]));
 const prediction=Object.fromEntries(fields.map(f=>[f.id,good[f.id]]));
 const wrong=f.options.find(o=>o.id!==good[f.id]).id;
 h.bind();h.fill(plan);h.preview();h.fill({...prediction,[f.id]:wrong});h.submit();
 assert.equal(h.report().credit,false);
 assert.match(h.out.innerHTML,/prediction differs/);
 assert.equal(h.out.position,'after-form');
 h.fill(prediction);
 assert.equal(h.out.position,'before-prediction');
 assert.match(h.out.innerHTML,/Preview only/);
 h.submit();
 assert.equal(h.report().credit,true);
 h.fill({[f.id]:wrong});h.submit();
 assert.equal(h.out.position,'after-form');
 assert.match(h.out.innerHTML,/prediction differs/);
 assert.match(h.out.innerHTML,/Previous credit is saved/);
 assert.equal(h.report().credit,true);
 h.fill({[p.id]:p.options.find(x=>x.id!==good[p.id]).id});
 assert.equal(h.prediction.disabled,true);
 assert.equal(h.compare.disabled,true);
 assert.equal(h.input(f.id).value,'');
 assert.doesNotMatch(h.out.innerHTML,/<summary>After|Next exercise/);
 assert.match(h.out.innerHTML,/Previous credit is saved/);
 h.preview();assert.match(h.out.innerHTML,/Review the plan/);
 h.submit();assert.equal(h.events.compare.length,3);
 assert.equal(h.report().credit,true);
});
