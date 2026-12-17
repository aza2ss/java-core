import {portfolioBackupText,parsePortfolioBackup,MAX_BACKUP_BYTES} from '../progress/backup.mjs';
import {newLearnerState} from '../app/state.mjs';
import {sqlNavigation} from '../app/router.mjs';
import {escapeHtml as esc} from './html.mjs';

export function createBackupPanel({document,location,getSnapshot,counts,levelName,restore,refresh,ui,l}){
 const $=selector=>document.querySelector(selector);
let pendingBackup=null, backupMessage='', backupSelection=0;
function backupComparison(proposed){
 const snapshot=getSnapshot();
 const draftsLabel=ui('Черновики','Нобайлар','Drafts');
 const courseLabels=[ui('Прочитанные уроки','Оқылған сабақтар','Lessons read'),ui('Решённые Java-задачи','Шешілген Java есептері','Java exercises passed'),
  ui('Зачтённые модули','Аяқталған модульдер','Modules passed'),draftsLabel];
 const dormantLabels=[ui('Записи прогресса','Ілгерілеу жазбалары','Progress records'),ui('Попытки тестов','Сынақ әрекеттері','Assessment attempts'),draftsLabel];
 const dormantCounts=scope=>['progress','quiz','drafts'].map(field=>Object.keys(scope?.[field]??{}).length);
 const intro=proposed.version===1?'<p>'+ui('Копия v1 относится только к Level 0. Другие уровни не изменятся.',
  'v1 көшірмесі тек Level 0-ге арналған. Басқа деңгейлер өзгермейді.','A v1 backup applies only to Level 0. Other levels won’t change.')+'</p>':'';
 const tables=Object.entries(proposed.levels).map(([id,scope])=>{
  const summary=value=>id==='level-0'?counts({...newLearnerState(),...value}):dormantCounts(value);
  const old=summary(snapshot.levels[id]),next=summary(scope),labels=id==='level-0'?courseLabels:dormantLabels;
  return '<table class="backup-compare" data-backup-comparison data-backup-level="'+esc(id)+'"><caption>'+esc(levelName(id))+'</caption><thead><tr><th scope="col">'+ui('Данные','Деректер','Data')+
   '</th><th scope="col">'+ui('Сейчас в браузере','Браузерде қазір','Currently in browser')+'</th><th scope="col">'+ui('В выбранной копии','Таңдалған көшірмеде','In selected backup')+'</th></tr></thead><tbody>'+
   labels.map((label,i)=>'<tr><th scope="row">'+label+'</th><td>'+old[i]+'</td><td>'+next[i]+'</td></tr>').join('')+'</tbody></table>';
 }).join('');
 return intro+(tables||'<p>'+ui('Копия содержит только общие настройки.','Көшірмеде тек ортақ баптаулар бар.','This backup contains only shared preferences.')+'</p>');
}
function backupPanel(){
 const label=ui('Резервная копия','Резервтік көшірме','Progress backup');
 const details=pendingBackup?backupComparison(pendingBackup)+
  '<p>'+ui('Импорт заменит историю и черновики только у указанных уровней и применит настройки из файла. Остальные уровни не изменятся. Если есть свежие изменения, сначала скачай текущую копию.',
   'Импорт тек көрсетілген деңгейлердің тарихы мен нобайларын ауыстырып, файлдағы баптауларды қолданады. Қалған деңгейлер өзгермейді. Соңғы өзгерістерді сақтау үшін ағымдағы көшірмені жүктеп ал.',
   'Import replaces history and drafts only for the listed levels and applies preferences from the file. Other levels stay unchanged. Download your current copy first to keep recent changes.')+'</p>'+
  '<label class="backup-confirm"><input type="checkbox" id="backup-confirm"> '+ui('Понимаю, что текущие данные будут заменены.','Ағымдағы деректер ауыстырылатынын түсіндім.','I understand that my current data will be replaced.')+
  '</label><button id="restore-backup" class="primary" disabled>'+ui('Заменить данными из копии','Көшірмедегі дерекпен ауыстыру','Replace with backup')+'</button>':'';
 return '<section class="card" data-progress-backup><h2>'+label+'</h2><p>'+ui('Файл включает прогресс, незаконченные тесты и код черновиков. Сайт никуда его не отправляет. Не делись копией, если в черновиках есть личные данные.','Файлға ілгерілеу, аяқталмаған тесттер мен нобай коды кіреді. Сайт оны ешқайда жібермейді. Нобайларда жеке дерек болса, көшірмені таратпа.','The file includes progress, unfinished quizzes and draft code. The site does not upload it. Do not share it if your drafts contain personal information.')+'</p>'+
 '<button id="save-backup" class="secondary">'+ui('Скачать текущую копию JSON','Ағымдағы JSON көшірмесін жүктеу','Download current JSON backup')+'</button><p><label for="backup-file">'+ui('Выбрать копию для проверки','Тексерілетін көшірмені таңдау','Choose a backup to validate')+'</label> <input id="backup-file" type="file" accept=".json,application/json"></p><p role="status" id="backup-status">'+esc(backupMessage)+'</p>'+details+'</section>';
}
function bindBackup(){
 const invalid=()=>l('Не удалось прочитать копию. Прогресс не изменён.','Көшірме оқылмады. Ілгерілеу өзгерген жоқ.','Could not read that backup. Progress was not changed.');
 $('#save-backup')?.addEventListener('click',()=>{
  try{
   const href=URL.createObjectURL(new Blob([portfolioBackupText(getSnapshot())],{type:'application/json'}));
   const link=document.createElement('a');link.href=href;link.download='java-core-progress-'+new Date().toISOString().slice(0,10)+'.json';
   link.click();setTimeout(()=>URL.revokeObjectURL(href),1000);
  }catch{$('#backup-status').textContent=invalid();}
 });
 $('#backup-file')?.addEventListener('change',async e=>{
  const file=e.currentTarget.files?.[0],ticket=++backupSelection;
  pendingBackup=null;backupMessage='';
  let parsed=null,message='';
  if(file){try{if(file.size>MAX_BACKUP_BYTES)throw new Error('large_backup');parsed=parsePortfolioBackup(await file.text());}catch{message=invalid();}}
  if(ticket!==backupSelection)return;
  pendingBackup=parsed;backupMessage=message;
  if(location.hash==='#progress'||location.hash==='#'+sqlNavigation.progress)refresh();
 });
 $('#backup-confirm')?.addEventListener('change',e=>{const restore=$('#restore-backup');if(restore)restore.disabled=!e.target.checked;});
 $('#restore-backup')?.addEventListener('click',()=>{
  if(!pendingBackup||!$('#backup-confirm')?.checked)return;
  if(!restore(pendingBackup)){
   $('#backup-status').textContent=l('Не удалось восстановить данные в браузере. Текущая сессия не изменена.','Деректі браузерде қалпына келтіру мүмкін болмады. Ағымдағы сессия өзгермеді.','Could not store the backup. Your current session was not changed.');
   return;
  }
  pendingBackup=null;
  backupMessage=l('Копия восстановлена.','Көшірме қалпына келді.','Backup restored.');
  refresh();$('#backup-status')?.focus?.();
 });
}
 return {render:backupPanel,bind:bindBackup};
}
