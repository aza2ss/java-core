import {escapeHtml as esc} from './html.mjs';

// Do not accept SQL or arbitrary text. The course injects the authored model and
// result view. Only stable option identifiers can be saved or sent to the model.
function canonical(fields,values){
 const input=values&&typeof values==='object'&&!Array.isArray(values)?values:{};
 return Object.fromEntries(fields.map(f=>[f.id,Object.hasOwn(input,f.id)&&f.options.some(o=>o.id===input[f.id])?input[f.id]:'']));
}
const selectedPlan=(task,choices)=>canonical(task.fields.filter(f=>f.phase==='plan'),choices);
const complete=choices=>Object.values(choices).every(Boolean);

export function makeCrudPractice({main,getState,persist,ui,txt,inline,model,view,labels,columns,passed,award,after}){
 const credit=task=>passed(task)?'<p class="quiet">'+ui('Предыдущий зачёт сохранён.',
  'Алдыңғы нәтиже сақталды.','Previous credit is saved.')+'</p>':'';
 const hint=task=>task.hint&&!task.independent?'<details class="plain-explanation"><summary>'+txt(labels.hint)+
  '</summary><p>'+inline(task.hint)+'</p></details>':'';

 function render(task){
  let raw;
  try{raw=JSON.parse(getState().drafts[task.id]?.code??'null');}catch{raw=null;}
  const selected=canonical(task.fields,raw);
  const fields=phase=>task.fields.filter(f=>f.phase===phase).map(f=>
   '<p><label for="crud-'+esc(f.id)+'">'+txt(f.label)+'</label><br><select id="crud-'+esc(f.id)+
   '" data-crud-field="'+esc(f.id)+'"><option value="">'+ui('Выбери…','Таңда…','Choose…')+'</option>'+
   f.options.map(o=>'<option value="'+esc(o.id)+'"'+(selected[f.id]===o.id?' selected':'')+'>'+txt(o.label)+'</option>').join('')+
   '</select></p>').join('');
  return '<section class="card"><h2>'+ui('Модель CRUD','CRUD үлгісі','CRUD simulation')+'</h2><p>'+
   ui('Данные вымышлены. Составь план и посмотри, какие строки он выберет. Затем предскажи последствия и сравни их с моделью. Ни один шаг не выполняет SQL.',
    'Деректер ойдан құрастырылған. Жоспар құрып, қандай жолдар іріктелетінін қара. Содан соң нәтижені болжап, үлгімен салыстыр. Ешбір қадам SQL орындамайды.',
    'The records are fictional. Make a plan and preview the selected rows. Predict the effects, then compare with the model. No step runs SQL.')+
   '</p>'+(!task.hintAfterAttempt?hint(task):'')+
   '<form data-crud-form><fieldset><legend>'+txt(labels.plan)+'</legend>'+fields('plan')+
   '<button type="button" class="secondary" data-crud-preview>'+txt(labels.preview)+'</button></fieldset>'+
   '<fieldset data-crud-prediction disabled><legend>'+ui('Прогноз','Болжам','Prediction')+'</legend>'+
   fields('prediction')+'<button type="submit" class="primary" data-crud-compare disabled>'+txt(labels.compare)+
   '</button></fieldset></form><div data-crud-result>'+credit(task)+'</div></section>';
 }

 function bind(task,handoff){
  const form=main.querySelector('[data-crud-form]'),resultNode=main.querySelector('[data-crud-result]');
  const preview=main.querySelector('[data-crud-preview]'),compare=main.querySelector('[data-crud-compare]');
  const prediction=main.querySelector('[data-crud-prediction]');
  if(!form||!resultNode||!preview||!compare||!prediction)return;
  const inputs=[...form.querySelectorAll('[data-crud-field]')];
  const byId=new Map(task.fields.map(f=>[f.id,f]));
  let previewed=null,previewKey=null;
  const selection=()=>canonical(task.fields,Object.fromEntries(inputs.map(input=>[input.dataset.crudField,input.value])));
  const planKey=choices=>JSON.stringify(selectedPlan(task,choices));
  const save=choices=>{
   getState().drafts[task.id]={code:JSON.stringify(choices),input:''};
   persist();
  };
  function refreshControls(choices){
   const ready=previewed?.status==='ready'&&previewKey===planKey(choices);
   prediction.disabled=!ready;
   compare.disabled=!ready||!complete(choices);
   return ready;
  }
  function draw(phase,result){
   // A correction after comparison restores the preview in reading order.
   if(phase==='preview'&&result&&resultNode.parentNode!==form)prediction.before(resultNode);
   const details=result?.misses?.length?'<ul>'+result.misses.map(id=>{
    const f=byId.get(id);
    return f?'<li><strong>'+txt(f.label)+'</strong>'+
     (result.status==='incomplete'?'':': '+inline(f.explain))+'</li>':'';
   }).join('')+'</ul>':'';
   const passedNow=phase==='compare'&&result?.status==='passed';
   resultNode.innerHTML=(result?view({kind:'crud',phase,result,columns,relations:task.relations},{ui}):'')+
    details+(result&&task.hintAfterAttempt&&!passedNow?hint(task):'')+
    (passedNow?after(task,handoff):credit(task));
  }
  for(const input of inputs)input.addEventListener('change',()=>{
   const planChanged=byId.get(input.dataset.crudField)?.phase==='plan';
   if(planChanged){
    previewed=null;
    previewKey=null;
    for(const other of inputs)if(byId.get(other.dataset.crudField)?.phase==='prediction')other.value='';
   }
   const choices=selection();
   refreshControls(choices);
   save(choices);
   draw('preview',previewed);
  });
  preview.addEventListener('click',()=>{
   const choices=selection(),plan=selectedPlan(task,choices);
   previewKey=JSON.stringify(plan);
   previewed=model.preview(task.id,plan);
   refreshControls(choices);
   draw('preview',previewed);
   resultNode.querySelector('[data-simulation-status]')?.focus();
  });
  form.addEventListener('submit',event=>{
   event.preventDefault();
   const choices=selection();
   if(!refreshControls(choices)||!complete(choices))return;
   const result=model.compare(task.id,choices);
   if(result.status==='passed')award(task);
   save(choices);
   form.after(resultNode);
   draw('compare',result);
   resultNode.querySelector('[data-simulation-status]')?.focus();
  });
  refreshControls(selection());
 }
 return {render,bind};
}
