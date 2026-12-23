import {escapeHtml as esc} from './html.mjs';
import {revealAdvancedGitPractice} from '../../content/level-1/advanced-git.mjs';
import {startAdvancedGitSimulation,replayAdvancedGitSimulation,applyAdvancedGitSimulationAction,
 advancedGitSimulationNotices} from '../../content/level-1/advanced-git-simulator.mjs';

const tags=Object.entries;
const NOTE_LIMIT=2000;
const parts=x=>Array.isArray(x)?x.join(', '):typeof x==='string'||typeof x==='number'?String(x):'';

export function makeAdvancedGitPractice({main,getState,persist,ui,txt,inline,passed,award,after}){
 const notGraded=()=>ui('Свободный текст, прогноз и разбор не оцениваются.',
  'Еркін мәтін, болжам және талдау бағаланбайды.',
  'Free-form text, predictions and walkthroughs are not graded.');
 const mode=task=>task.lab?.scope==='goal'?ui(
  'Зачёт ставится за выполненное условие модели, не за команду или текст.',
  'Команда немесе мәтін емес, үлгі шартының орындалуы есептеледі.',
  'Credit is for meeting the model goal, not for a particular command or any text.'):
  task.lab?ui('Симуляция показывает только часть задания и не завершает его.',
   'Үлгі есептің бір бөлігін ғана көрсетеді, бүкіл есепті аяқтамайды.',
   'This simulation covers only part of the exercise and does not complete this exercise.'):
   ui('Самостоятельный разбор без автоматической оценки.',
    'Автоматты бағалаусыз өздік талдау.','Manual self-check with no automatic grade.');
 const reviewButton=()=>'<button type="button" class="secondary" data-advanced-git-reveal aria-expanded="false" aria-controls="advanced-git-response">'+
  esc(ui('Я попробовал. Сверить с разбором','Тапсырманы орындап көрдім. Талдаумен салыстыру','I tried it. Compare with the walkthrough'))+
  '</button><div data-advanced-git-response id="advanced-git-response" aria-live="polite"></div>';
 const entry=task=>getState().drafts[task.id]??{};
 function stored(task){
  const initial=startAdvancedGitSimulation(task.id);
  const raw=entry(task).code;
  if(!raw)return initial;
  try{
   const parsed=JSON.parse(raw);
   return replayAdvancedGitSimulation(task.id,parsed)?
    {version:initial.version,taskId:task.id,actions:parsed.actions}:null;
  }catch{return null;}
 }
 function list(title,values){
  return '<div><strong>'+esc(title)+'</strong><ul>'+
   (values.length?values.map(value=>'<li>'+esc(value)+'</li>').join(''):'<li>∅</li>')+'</ul></div>';
 }
 function showState(v){
  if(!v)return '';
  const lists=[
   [ui('Ветки','Тармақтар','Branch tips'),tags(v.refs).map(([k,x])=>k+' → '+x)],
   [ui('Родители коммитов','Коммит ата-аналары','Commit parents'),tags(v.commits).map(([k,x])=>k+' ← '+(x.parents.join(', ')||'∅'))],
   [ui('Индекс','Индекс','Index'),tags(v.index).map(([k,x])=>k+': '+x)],
   [ui('Рабочие файлы','Жұмыс файлдары','Working files'),tags(v.work).map(([k,x])=>k+': '+x)],
   [ui('Подготовленные изменения','Индекстегі өзгерістер','Staged changes'),v.diff.staged.map(x=>x.file)],
   [ui('Неподготовленные изменения','Индекске қосылмаған өзгерістер','Unstaged changes'),v.diff.unstaged.map(x=>x.file)],
   [ui('Конфликты','Қайшылықтар','Conflicts'),v.diff.unmerged],
  ];
  if(v.remoteMain)lists.push([ui('Серверная модель','Сервер үлгісі','Mock remote'),['main → '+v.remoteMain]]);
  if(v.stashes?.length)lists.push(['stash',v.stashes.map((item,i)=>'stash@{'+i+'}: '+item.id)]);
  return '<p><code>HEAD → '+esc(v.current)+'</code></p>'+lists.map(([title,values])=>list(title,values)).join('');
 }
 function render(task){
  const lab=task.lab;
  const caption=task.id==='git-advanced-t01'?'<p class="quiet">'+esc(ui(
    'В этой модели смена ветки возможна только с чистой рабочей копией и индексом. Реальный Git иногда переносит изменения, если это не перезапишет их.',
    'Бұл үлгіде тармаққа тек таза жұмыс көшірмесі мен индекс болғанда ауысуға болады. Нақты Git түзетулерді қайта жазбайтын жағдайда оларды кейде сақтап ауысады.',
    'In this simulator you switch only with a clean working tree and index. Real Git can sometimes keep local changes when switching would not overwrite them.'))+'</p>':'';
  return '<section class="card"><p>'+esc(mode(task))+'</p><p class="quiet">'+esc(notGraded())+'</p>'+
   (lab?'<section class="reading-deep" data-advanced-git-lab><h2>'+esc(ui('Локальный тренажёр','Жергілікті жаттықтырғыш','Local simulator'))+'</h2><p>'+
    esc(ui('Кнопки меняют только вымышленное состояние на этой странице. Git не запускается, файлы и сервер не меняются.',
     'Батырмалар осы беттегі ойдан шығарылған күйді ғана өзгертеді. Git іске қосылмайды, файлдар мен сервер өзгермейді.',
     'Buttons change only fictional state on this page. No Git is run; no files or server are touched.'))+'</p>'+caption+
    '<p>'+inline(lab.focus)+'</p><div data-advanced-git-actions class="progress-actions">'+lab.actions.map(a=>
     '<button type="button" class="secondary" data-advanced-git-action="'+esc(a.id)+'">'+txt(a.label)+' <code>'+esc(a.display)+'</code></button>').join('')+
    '</div><p class="progress-actions"><button type="button" class="secondary" data-advanced-git-reset>'+
     esc(ui('Начать заново','Қайта бастау','Restart simulation'))+'</button><button type="button" class="primary" data-advanced-git-check>'+
     esc(lab.scope==='goal'?ui('Проверить модель','Үлгіні тексеру','Check the model'):ui('Сверить локальный результат','Жергілікті нәтижені салыстыру','Compare the local outcome'))+
     '</button></p><div data-advanced-git-frame></div></section>':'')+
   '<label for="advanced-git-notes">'+esc(ui('Мои заметки (без оценки)','Жазбаларым (бағаланбайды)','My notes (not graded)'))+
   // The HTML parser discards one leading newline immediately inside a textarea.
   '</label><textarea id="advanced-git-notes" data-advanced-git-notes maxlength="'+NOTE_LIMIT+'" rows="4">\n'+
   esc((entry(task).input??'').slice(0,NOTE_LIMIT))+'</textarea>'+reviewButton()+'</section>';
 }
 function bind(task,handoff){
  const simulator=main.querySelector('[data-advanced-git-lab]'),frame=main.querySelector('[data-advanced-git-frame]');
  const reset=main.querySelector('[data-advanced-git-reset]'),check=main.querySelector('[data-advanced-git-check]');
  const note=main.querySelector('[data-advanced-git-notes]');
  const reveal=main.querySelector('[data-advanced-git-reveal]'),response=main.querySelector('[data-advanced-git-response]');
  let save=task.lab?stored(task):null;
  function store(){
   getState().drafts[task.id]={code:task.lab&&save?JSON.stringify(save):entry(task).code??'',
    input:(note?.value??entry(task).input??'').slice(0,NOTE_LIMIT)};
   persist();
  }
  note?.addEventListener('input',store);
  reveal?.addEventListener('click',()=>{
   if(reveal.getAttribute('aria-expanded')==='true'||!response)return;
   const r=revealAdvancedGitPractice(task.id,true);
   if(!r)return;
   response.innerHTML=(r.solution?'<pre><code>'+esc(parts(r.solution))+'</code></pre>':'')+
    (parts(r.answer)?'<pre><code>'+esc(parts(r.answer))+'</code></pre>':'')+
    (r.feedback?'<p>'+inline(r.feedback)+'</p>':'');
   reveal.setAttribute('aria-expanded','true');
  });
  if(!task.lab||!simulator||!frame||!reset||!check)return;
  function draw(result,notice,reviewed=false){
   const text=notice?txt(advancedGitSimulationNotices[notice]):result?txt(advancedGitSimulationNotices[result.notice]):txt(advancedGitSimulationNotices['invalid-save']);
   const credit=passed(task)?'<p class="quiet">'+esc(ui('Предыдущий зачёт сохранён.','Алдыңғы нәтиже сақталды.','Previous credit is saved.'))+'</p>':'';
   frame.innerHTML='<p role="status" aria-live="polite">'+text+'</p>'+showState(result)+
    (reviewed&&result?.complete?'<p>'+txt(task.lab.success)+'</p>':'')+credit+
    (reviewed&&result?.complete&&task.lab.scope==='goal'?after(task,handoff):'');
  }
  const view=()=>save?replayAdvancedGitSimulation(task.id,save):null;
  simulator.addEventListener('click',event=>{
   const button=event.target?.closest?.('[data-advanced-git-action]');
   if(!button||!save)return;
   const result=applyAdvancedGitSimulationAction(task.id,save,button.dataset.advancedGitAction);
   if(result.status==='applied'){save=result.save;store();}
   draw(result.view,result.reason);
  });
  reset.addEventListener('click',()=>{save=startAdvancedGitSimulation(task.id);store();draw(view());});
  check.addEventListener('click',()=>{
   const result=view();
   if(result?.complete&&task.lab.scope==='goal'){award(task);persist();}
   draw(result,result&&!result.complete&&result.status==='practice'?'not-ready':null,true);
  });
  draw(view());
 }
 function predictions(cards){
  return cards.map(card=>'<section class="reading-deep"><h2>'+esc(ui('Сделай прогноз','Болжам жаса','Make a prediction'))+
   '</h2><p>'+inline(card.prompt)+'</p><button type="button" class="secondary" data-advanced-git-prediction="'+esc(card.id)+
   '" aria-expanded="false" aria-controls="prediction-'+esc(card.id)+'">'+esc(ui('Сверить прогноз','Болжамды салыстыру','Compare prediction'))+
   '</button><div id="prediction-'+esc(card.id)+'" aria-live="polite"></div></section>').join('');
 }
 function bindPredictions(cards){
  for(const button of main.querySelectorAll('[data-advanced-git-prediction]'))button.addEventListener('click',()=>{
   const id=cards.find(card=>card.id===button.dataset.advancedGitPrediction)?.id;
   if(!id||button.getAttribute('aria-expanded')==='true')return;
   const target=main.querySelector('#prediction-'+id),r=revealAdvancedGitPractice(id,true);
   if(!target||!r)return;
   target.innerHTML='<p><code>'+esc(parts(r.answer))+'</code></p><p>'+inline(r.feedback)+'</p>';
   button.setAttribute('aria-expanded','true');
  });
 }
 return {render,bind,mode,predictions,bindPredictions};
}
