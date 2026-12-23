import {escapeHtml as esc} from './html.mjs';
import {checkSchemaChoices as checkFiniteChoices} from './schema-practice.mjs';

const NOTE_LIMIT=2000;
const canonical=(task,choices)=>Object.fromEntries(task.fields.map(f=>[f.id,
 f.options.some(o=>o.id===choices?.[f.id])?choices[f.id]:'']));
function restored(task,draft){
 let choices;
 try{choices=JSON.parse(draft?.code??'null');}catch{/* invalid saved choices start empty */}
 return {choices:canonical(task,choices),note:typeof draft?.input==='string'?draft.input.slice(0,NOTE_LIMIT):''};
}

export function makeTeamworkPractice({main,getState,persist,ui,txt,inline,passed,award,after}){
 function render(task){
  const {choices,note}=restored(task,getState().drafts[task.id]);
  return '<section class="card"><h2>'+ui('Решения команды','Команданың шешімдері','Team decisions')+'</h2><p>'+
   ui('Выбери действия для каждой роли. Варианты проверяются здесь, без запуска Git и без отправки данных в GitHub.',
    'Әр рөл үшін әрекетті таңда. Жауаптар осы жерде тексеріледі: Git іске қосылмайды, деректер GitHub-қа жіберілмейді.',
    'Choose each role’s actions. The site checks these choices without running Git or sending anything to GitHub.')+'</p>'+
   '<form data-teamwork-form>'+task.fields.map(f=>'<p><label for="tw-choice-'+esc(f.id)+'">'+txt(f.label)+'</label><br>'+
    '<select id="tw-choice-'+esc(f.id)+'" data-teamwork-field="'+esc(f.id)+'"><option value="">'+ui('Выбери…','Таңда…','Choose…')+'</option>'+
    f.options.map(o=>'<option value="'+esc(o.id)+'"'+(choices[f.id]===o.id?' selected':'')+'>'+txt(o.label)+'</option>').join('')+
    '</select></p>').join('')+
   '<button class="primary" type="submit">'+ui('Проверить решения','Шешімдерді тексеру','Check decisions')+'</button></form>'+
   '<div data-teamwork-result aria-live="polite" aria-atomic="true"></div></section>'+
   '<section class="card"><h2><label for="tw-note">'+ui('Черновик для самопроверки','Өзіндік тексеруге арналған нобай','Draft for self-check')+'</label></h2>'+
   '<p class="quiet" id="tw-note-help">'+ui('По желанию запиши название ветки, сообщение коммита, текст PR или ответ ревьюеру. Черновик остаётся в этом браузере до экспорта прогресса. Он не оценивается и не запускается.',
    'Қаласаң, тармақ атын, коммит хабарламасын, PR мәтінін не тексерушіге жауабыңды жаз. Ілгерілеуді экспорттағанша нобай осы браузерде сақталады. Ол бағаланбайды және орындалмайды.',
    'Optionally draft a branch name, commit message, PR text or reviewer reply. Your draft stays in this browser unless exported with progress. It is not graded or executed.')+'</p>'+
   // Preserve a draft that starts with a newline when the HTML is parsed.
   '<textarea id="tw-note" data-teamwork-notes aria-describedby="tw-note-help" maxlength="'+NOTE_LIMIT+'" rows="5">\n'+esc(note)+'</textarea></section>';
 }
 function bind(task,handoff){
  const form=main.querySelector('[data-teamwork-form]');
  const result=main.querySelector('[data-teamwork-result]');
  const note=main.querySelector('[data-teamwork-notes]');
  if(!form||!result||!note)return;
  const fields=[...form.querySelectorAll('[data-teamwork-field]')];
  const select=()=>canonical(task,Object.fromEntries(fields.map(f=>[f.dataset.teamworkField,f.value])));
  function save(choices){
   const code=JSON.stringify(choices);
   getState().drafts[task.id]={code,input:note.value.slice(0,NOTE_LIMIT)};
   return code;
  }
  const earlier=()=>ui('Предыдущий зачёт сохранён.','Алдыңғы нәтиже сақталды.','Previous credit is saved.');
  // Feedback only for the current attempted choices; a saved draft alone does not earn credit.
  function show(choices){
   const output=getState().output?.[task.id];
   if(output?.code!==JSON.stringify(choices)){
    result.innerHTML=passed(task)?'<p class="quiet">'+earlier()+'</p>':'';
    return;
   }
   const {status,misses}=checkFiniteChoices(task,choices);
   const success=status==='passed';
   const title=success?ui('Сценарий зачтён','Сценарий тапсырылды','Scenario passed'):
    status==='incomplete'?ui('Ответь во всех пунктах','Барлық тармаққа жауап бер','Answer every decision'):
     ui('Пересмотри эти решения','Осы шешімдерді қайта қара','Revisit these decisions');
   const evidence=task.fields.filter(f=>success||misses.includes(f.id)).map(f=>'<li><strong>'+txt(f.label)+'</strong>'+
    (status==='incomplete'?'':': '+inline(f.explain))+'</li>').join('');
   result.innerHTML='<div class="grader-card'+(success?' success':'')+'" data-teamwork-status="'+status+'"><h3>'+title+'</h3><ul>'+evidence+'</ul>'+
    (!success&&passed(task)?'<p>'+earlier()+'</p>':'')+(success?after(task,handoff):'')+'</div>';
  }
  form.addEventListener('change',()=>{const choices=select();save(choices);persist();show(choices);});
  note.addEventListener('input',()=>{
   const draft=getState().drafts[task.id];
   // Writing a note does not fill in decisions or re-evaluate them.
   getState().drafts[task.id]={code:draft?.code??JSON.stringify(restored(task,draft).choices),input:note.value.slice(0,NOTE_LIMIT)};
   persist();
  });
  form.addEventListener('submit',event=>{
   event.preventDefault();
   const choices=select(),code=save(choices);
   const result=checkFiniteChoices(task,choices);
   (getState().output??={})[task.id]={...result,code};
   if(result.status==='passed')award(task);
   persist();show(choices);
  });
  show(restored(task,getState().drafts[task.id]).choices);
 }
 return {render,bind};
}
