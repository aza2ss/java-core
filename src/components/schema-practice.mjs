function canonicalChoices(task,input){
 const source=input&&typeof input==='object'&&!Array.isArray(input)?input:{};
 return Object.fromEntries(task.fields.map(field=>[field.id,
  Object.hasOwn(source,field.id)&&field.options.some(o=>o.id===source[field.id])?source[field.id]:'']));
}

export function checkSchemaChoices(task,input){
 const selected=canonicalChoices(task,input);
 const missing=task.fields.filter(field=>!selected[field.id]).map(field=>field.id);
 if(missing.length)return {status:'incomplete',misses:missing};
 const mismatch=task.solutions.map(solution=>task.fields.filter(field=>solution[field.id]!==selected[field.id]).map(f=>f.id));
 const closest=mismatch.reduce((best,next)=>next.length<best.length?next:best);
 return {status:closest.length?'incorrect':'passed',misses:closest};
}

export function makeSchemaPractice({main,getState,persist,ui,txt,inline,passed,award,after,comparison,indexes=false}){
 const withDraft=task=>{
  try{return canonicalChoices(task,JSON.parse(getState().drafts[task.id]?.code??'null'));}
  catch{return canonicalChoices(task,null);}
 };
 function render(task){
  const selected=withDraft(task);
  const transaction=task.simulation==='transactions';
  return '<section class="card"><h2>'+(transaction?ui('Составь прогноз','Болжам жаса','Make a prediction'):
   indexes?ui('Разбери запрос и план','Сұрау мен жоспарды талда','Read the query and plan'):
   ui('Собери схему','Сызбаны құрастыр','Build the schema'))+'</h2><p>'+
   (transaction?ui('Заполни все поля. Проверяются ответы, а не выполнение SQL.',
    'Барлық өрісті толтыр. SQL орындалмайды, тек жауаптар тексеріледі.',
    'Complete every field. The answers are checked; no SQL is run.'):
    indexes?ui('Заполни все поля по условиям задачи. Проверяются варианты ответа, а не выполнение SQL.',
     'Барлық өрісті есеп шарты бойынша толтыр. SQL орындалмайды, жауап нұсқалары тексеріледі.',
     'Complete every field using the exercise. The answer choices are checked; no SQL is run.'):
    ui('Выбери правила для таблиц. Это проверка модели: SQL не вводится и не отправляется.',
     'Кестелердің ережелерін таңда. Бұл модельді тексеру: SQL енгізілмейді және жіберілмейді.',
     'Choose the table rules. This checks the model: no SQL is entered or sent.'))+'</p>'+
   '<form data-schema-form>'+task.fields.map(f=>'<p><label for="schema-'+f.id+'">'+txt(f.label)+'</label><br>'+
    '<select id="schema-'+f.id+'" data-schema-field="'+f.id+'"><option value="">'+ui('Выбери…','Таңда…','Choose…')+'</option>'+
    f.options.map(o=>'<option value="'+o.id+'"'+(selected[f.id]===o.id?' selected':'')+'>'+txt(o.label)+'</option>').join('')+
    '</select></p>').join('')+
   '<button class="primary" type="submit">'+(transaction?ui('Проверить прогноз','Болжамды тексеру','Check prediction'):
    indexes?ui('Проверить решение','Шешімді тексеру','Check reasoning'):
    ui('Проверить схему','Сызбаны тексеру','Check schema'))+'</button></form>'+
   '<div data-schema-result aria-live="polite"></div>'+(transaction&&comparison?'<section class="reading-deep" data-schema-comparison hidden></section>':'')+'</section>';
 }
 function bind(task,handoff){
  const form=main.querySelector('[data-schema-form]');
  const result=main.querySelector('[data-schema-result]');
  if(!form||!result)return;
  const supplement=comparison&&task.simulation==='transactions'?main.querySelector('[data-schema-comparison]'):null;
  const fields=[...form.querySelectorAll('[data-schema-field]')];
  const selection=()=>canonicalChoices(task,Object.fromEntries(fields.map(input=>[input.dataset.schemaField,input.value])));
  function show(selected){
   if(supplement){supplement.hidden=true;supplement.innerHTML='';}
   const output=getState().output[task.id];
   const current=output?.code===JSON.stringify(selected)?checkSchemaChoices(task,selected):null;
   if(!current){
    result.innerHTML=passed(task)?'<p class="quiet">'+ui('Предыдущий зачёт сохранён.','Алдыңғы нәтиже сақталды.','Previous credit is saved.')+'</p>':'';
    return;
   }
   const success=current.status==='passed';
   const title=success?(task.simulation==='transactions'?
    ui('Прогноз зачтён','Болжам қабылданды','Prediction passed'):
    indexes?ui('Решение зачтено','Шешім қабылданды','Exercise passed'):
    ui('Схема зачтена','Сызба қабылданды','Schema passed')):
    current.status==='incomplete'?ui('Заполни все поля','Барлық өрісті толтыр','Complete every field'):
     indexes?ui('Не все ответы подходят','Жауаптардың бәрі сәйкес келмейді','Some answers do not fit'):
     ui('Не все правила сходятся','Кей ереже сәйкес келмейді','Some rules do not fit');
   const selectedFields=success?task.fields:task.fields.filter(f=>current.misses.includes(f.id));
   const hints=selectedFields.map(f=>'<li><strong>'+txt(f.label)+'</strong>'+
    (current.status==='incomplete'?'':': '+inline(f.explain))+'</li>').join('');
   result.innerHTML='<div class="grader-card'+(success?' success':'')+'"><h3>'+title+'</h3><ul>'+hints+'</ul>'+
    (!success&&passed(task)?'<p>'+ui('Предыдущий зачёт сохранён.','Алдыңғы нәтиже сақталды.','Previous credit is saved.')+'</p>':'')+
    (success?after(task,handoff):'')+'</div>';
   if(supplement&&current.status!=='incomplete'){
    supplement.innerHTML='<div data-schema-comparison-body></div>';
    supplement.hidden=!comparison(supplement.querySelector('[data-schema-comparison-body]'),task.id,current.status);
   }
  }
  function save(selected){
   const code=JSON.stringify(selected);
   getState().drafts[task.id]={code,input:''};
   return code;
  }
  form.addEventListener('change',()=>{const data=selection();save(data);persist();show(data);});
  form.addEventListener('submit',event=>{
   event.preventDefault();
   const selected=selection(),code=save(selected);
   const output=checkSchemaChoices(task,selected);
   getState().output[task.id]={...output,code};
   if(output.status==='passed')award(task);
   persist();
   show(selected);
  });
  show(withDraft(task));
 }
 return {render,bind};
}
