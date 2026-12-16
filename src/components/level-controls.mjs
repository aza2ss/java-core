import {escapeHtml as esc} from './html.mjs';

export function makeLevelControls({levels,getActive,canOpen,select,completed,sqlModuleCount=1,resumePath,ui,txt}){
 const label=level=>'Level '+esc(level.order);
 const status=level=>level.id==='level-1'&&level.status==='available'?(sqlModuleCount===1?
  ui('Пилот · 1 модуль','Пилот · 1 модуль','Pilot · 1 module'):
  ui('Пилот · '+sqlModuleCount+' модуля','Пилот · '+sqlModuleCount+' модуль','Pilot · '+sqlModuleCount+' modules')):({
  available:ui('Доступен','Қолжетімді','Available'),
  development:ui('В разработке','Әзірленуде','In development'),
  planned:ui('Запланировано','Жоспарда','Planned'),
  archived:ui('В архиве','Мұрағатта','Archived')
 })[level.status];
 const notOpen=level=>label(level)+' · '+status(level)+'. '+ui('Уроки пока недоступны.','Сабақтар әзірге қолжетімсіз.','Lessons aren’t available yet.');
 function renderPicker(){
  const active=levels.find(level=>level.id===getActive());
  const choices=levels.map(level=>'<li><button type="button" data-select-level="'+esc(level.id)+'"'+
   (level===active?' aria-current="true"':'')+(canOpen(level)?'':' aria-disabled="true"')+'>'+
   '<span><strong>'+label(level)+'</strong> · '+txt(level.title)+'</span><small>'+status(level)+'</small></button></li>').join('');
  return '<details id="course-level-picker" class="course-level-picker"><summary aria-label="'+ui('Уровни курса','Курс деңгейлері','Course levels')+
   ': '+label(active)+'">'+label(active)+'</summary><div class="course-level-options"><ul>'+choices+'</ul>'+
   '<p class="level-selection-feedback" data-level-selection-feedback role="status"></p>'+
   '<a class="level-roadmap-link" href="#levels">'+ui('Дорожная карта','Жол картасы','Course roadmap')+' →</a></div></details>';
 }
 function bindPicker(container){
  const disclosure=container.querySelector?.('#course-level-picker');if(!disclosure)return;
  const message=()=>disclosure.querySelector('[data-level-selection-feedback]');
  function dismiss(){disclosure.open=false;disclosure.querySelector('summary')?.focus();}
  disclosure.addEventListener('keydown',event=>{
   if(event.key==='Escape'&&disclosure.open){event.preventDefault();dismiss();}
  });
  for(const button of disclosure.querySelectorAll('[data-select-level]'))button.addEventListener('click',()=>{
   const level=levels.find(item=>item.id===button.dataset.selectLevel);
   if(!level)return;
   if(!canOpen(level)){const notice=message();if(notice)notice.textContent=notOpen(level);return;}
   if(select(level.id)){dismiss();return;}
   const notice=message();
   if(notice)notice.textContent=ui('Не удалось переключиться. Текущий уровень не изменён.','Ауысу мүмкін болмады. Қазіргі деңгей өзгерген жоқ.','Could not switch levels. Your current level did not change.');
  });
  disclosure.addEventListener('toggle',()=>{if(!disclosure.open&&message())message().textContent='';});
 }
 function roadmap(){
  const heading=ui('Дорожная карта курса','Курс жол картасы','Course roadmap');
  const detail=ui('Только открытые уровни можно изучать. Статус публикации не означает, что уровень уже зачтён.',
   'Тек ашылған деңгейлерде оқуға болады. Жариялау күйі деңгейді аяқтағаныңды білдірмейді.',
   'Only available levels can be studied. Publication status is separate from your course credit.');
  return '<section data-level-roadmap><div class="page-intro"><span class="section-label">Java Backend Developer</span><h1>'+heading+'</h1><p>'+detail+
   '</p></div><ol class="platform-levels">'+levels.map(level=>{
    const open=canOpen(level),current=level.id===getActive();
    const credit=open&&level.id==='level-0'?'<small class="level-credit">'+(completed(level.id)?ui('Прогресс: зачтён','Ілгерілеу: аяқталды','Progress: passed'):
     ui('Прогресс: зачёт ещё не получен','Ілгерілеу: деңгей әлі аяқталған жоқ','Progress: not yet passed'))+'</small>':'';
    const action=open?'<a class="'+(current?'primary':'secondary')+'" href="#'+esc(resumePath(level.id))+'">'+
     (current?ui('Продолжить ','Жалғастыру: ','Continue '):ui('Открыть ','Ашу: ','Open '))+label(level)+'</a>':'';
    return '<li class="card platform-level-card" data-level-id="'+esc(level.id)+'" data-publication="'+esc(level.status)+'"><div>'+
     '<p class="section-label">'+label(level)+'</p><h2>'+txt(level.title)+'</h2><p>'+txt(level.description)+'</p>'+credit+
     '</div><div class="platform-level-action"><span class="status-pill">'+status(level)+'</span>'+action+'</div></li>';
   }).join('')+'</ol></section>';
 }
 return {renderPicker,bindPicker,roadmap};
}
