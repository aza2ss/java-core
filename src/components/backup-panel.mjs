import {backupText,parseBackup,MAX_BACKUP_BYTES} from '../progress/backup.mjs';
import {newLearnerState} from '../app/state.mjs';
import {escapeHtml as esc} from './html.mjs';

export function createBackupPanel({document,location,getState,counts,restore,refresh,ui,l}){
 const $=selector=>document.querySelector(selector);
let pendingBackup=null, backupMessage='', backupSelection=0;
function backupComparison(proposed){
 const old=counts(getState()), next=counts({...newLearnerState(),...proposed});
 const labels=[ui('Прочитанные уроки','Оқылған сабақтар','Lessons read'),ui('Решённые Java-задачи','Шешілген Java есептері','Java exercises passed'),
  ui('Зачтённые модули','Аяқталған модульдер','Modules passed'),ui('Черновики','Нобайлар','Drafts')];
 return '<table class="backup-compare" data-backup-comparison><thead><tr><th scope="col">'+ui('Данные','Деректер','Data')+
  '</th><th scope="col">'+ui('Сейчас в браузере','Браузерде қазір','Currently in browser')+'</th><th scope="col">'+ui('В выбранной копии','Таңдалған көшірмеде','In selected backup')+'</th></tr></thead><tbody>'+
  labels.map((label,i)=>'<tr><th scope="row">'+label+'</th><td>'+old[i]+'</td><td>'+next[i]+'</td></tr>').join('')+'</tbody></table>';
}
function backupPanel(){
 const label=ui('Резервная копия','Резервтік көшірме','Progress backup');
 const details=pendingBackup?backupComparison(pendingBackup)+
  '<p>'+ui('Импорт заменит весь текущий прогресс, историю тестов и черновики, даже если числа в таблице совпадают. Сначала скачай текущую копию, если не хочешь потерять недавние изменения.',
   'Кестедегі сандар бірдей болса да, импорт ағымдағы ілгерілеуді, тест тарихын және нобайларды түгел ауыстырады. Соңғы өзгерістерді сақтағың келсе, алдымен ағымдағы көшірмені жүктеп ал.',
   'Import replaces all current progress, quiz history and drafts, even if the totals match. Download your current copy first if you want to keep recent changes.')+'</p>'+
  '<label class="backup-confirm"><input type="checkbox" id="backup-confirm"> '+ui('Понимаю, что текущие данные будут заменены.','Ағымдағы деректер ауыстырылатынын түсіндім.','I understand that my current data will be replaced.')+
  '</label><button id="restore-backup" class="primary" disabled>'+ui('Заменить данными из копии','Көшірмедегі дерекпен ауыстыру','Replace with backup')+'</button>':'';
 return '<section class="card" data-progress-backup><h2>'+label+'</h2><p>'+ui('Файл включает прогресс, незаконченные тесты и код черновиков. Сайт никуда его не отправляет. Не делись копией, если в черновиках есть личные данные.','Файлға ілгерілеу, аяқталмаған тесттер мен нобай коды кіреді. Сайт оны ешқайда жібермейді. Нобайларда жеке дерек болса, көшірмені таратпа.','The file includes progress, unfinished quizzes and draft code. The site does not upload it. Do not share it if your drafts contain personal information.')+'</p>'+
 '<button id="save-backup" class="secondary">'+ui('Скачать текущую копию JSON','Ағымдағы JSON көшірмесін жүктеу','Download current JSON backup')+'</button><p><label for="backup-file">'+ui('Выбрать копию для проверки','Тексерілетін көшірмені таңдау','Choose a backup to validate')+'</label> <input id="backup-file" type="file" accept=".json,application/json"></p><p role="status" id="backup-status">'+esc(backupMessage)+'</p>'+details+'</section>';
}
function bindBackup(){
 const invalid=()=>l('Не удалось прочитать копию. Прогресс не изменён.','Көшірме оқылмады. Ілгерілеу өзгерген жоқ.','Could not read that backup. Progress was not changed.');
 $('#save-backup')?.addEventListener('click',()=>{
  try{
   const href=URL.createObjectURL(new Blob([backupText(getState())],{type:'application/json'}));
   const link=document.createElement('a');link.href=href;link.download='java-core-progress-'+new Date().toISOString().slice(0,10)+'.json';
   link.click();setTimeout(()=>URL.revokeObjectURL(href),1000);
  }catch{$('#backup-status').textContent=invalid();}
 });
 $('#backup-file')?.addEventListener('change',async e=>{
  const file=e.currentTarget.files?.[0],ticket=++backupSelection;
  pendingBackup=null;backupMessage='';
  let parsed=null,message='';
  if(file){try{if(file.size>MAX_BACKUP_BYTES)throw new Error('large_backup');parsed=parseBackup(await file.text());}catch{message=invalid();}}
  if(ticket!==backupSelection)return;
  pendingBackup=parsed;backupMessage=message;
  if(location.hash==='#progress')refresh();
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
