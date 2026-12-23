import {escapeHtml as esc} from './html.mjs';
import {sqlReadLessonIds} from '../progress/sql-read-marks.mjs';
import {makeSchemaPractice} from './schema-practice.mjs';
import {makeCrudPractice} from './crud-practice.mjs';
import {makeAdvancedGitPractice} from './advanced-git-practice.mjs';
import {makeTeamworkPractice} from './teamwork-practice.mjs';
import {renderSqlSimulation} from './sql-simulation-view.mjs';
import {makeTransactionExamples} from './transaction-examples.mjs';
import {simulateTransfer,transferSchedule,transactionStates} from '../../content/level-1/transactions-model.mjs';
import {previewCrud,compareCrud} from '../../content/level-1/crud-simulator.mjs';
import {columns as crudColumns} from '../../content/level-1/crud-model.mjs';
import {bindJoinPrediction,renderJoinPrediction} from './join-prediction.mjs';

// IDs are the original option indices, never positions on screen. Keep the
// permutation in the existing backup-compatible attempt.order field.
export function shuffleOptions(question){
 const ids=[...question.options.keys()],word=new Uint32Array(1),range=2**32;
 for(let i=ids.length-1;i>0;i--){
  const size=i+1,usable=range-range%size;
  do{globalThis.crypto.getRandomValues(word);}while(word[0]>=usable);
  const j=word[0]%size;
  [ids[i],ids[j]]=[ids[j],ids[i]];
 }
 return ids;
}
function visibleOptions(question,saved){
 const size=question.options.length;
 // Legacy attempts had no permutation; leave their original visible order
 // and any in-progress selection intact. Bad saved arrays cannot hide options.
 return Array.isArray(saved)&&saved.length===size&&new Set(saved).size===size&&
  saved.every(id=>Number.isInteger(id)&&id>=0&&id<size)?saved:[...question.options.keys()];
}
export function renderSqlChoices(question,picked,{ui,txt,inline,key,savedOrder,lessonMode=false}){
 const tr=value=>'<p>'+inline(value).replace(/\n\s*\n/g,'</p><p>')+'</p>';
 const correct=picked===question.answer;
 const note=picked==null?'':'<div class="quiz-feedback" role="status"><strong>'+
  (correct?ui('Верно.','Дұрыс.','Correct.'):ui('Правильный ответ: ','Дұрыс жауап: ','Correct answer: ')+txt(question.options[question.answer]))+'</strong>'+
  (!correct&&question.feedback?.[picked]?tr(question.feedback[picked]):'')+tr(question.why)+'</div>';
 return tr(question.prompt)+(question.code?'<pre><code>'+esc(question.code)+'</code></pre>':'')+
  '<div class="choices">'+visibleOptions(question,savedOrder).map(i=>'<button type="button" '+key+'="'+i+'"'+
   (picked!=null&&!lessonMode?' disabled':'')+
   (picked!=null&&i===question.answer?' class="correct"':picked===i?' class="incorrect"':'')+
   (lessonMode?' aria-pressed="'+(picked===i)+'"':'')+'>'+inline(question.options[i])+'</button>').join('')+'</div>'+note;
}
export function sqlCreditGuide(ui,design=false,crud=false,transactions=false,indexes=false,git=false,teamwork=false){
 const title=ui('Что идёт в зачёт','Модульге не есептеледі','What counts toward completion');
 if(teamwork)return '<section class="card" data-sql-credit-guide><h2>'+title+'</h2><p>'+ui(
  'Отметь уроки, зачти семь командных сценариев и пройди контроль: минимум 75% с первого раза и исправление ошибок. Текстовые черновики необязательны. Git не запускается, GitHub не подключается.',
  'Сабақтарды белгіле, жеті командалық сценарийді тапсыр және бақылаудан өт: бірінші рет кемінде 75% жинап, қателерді түзет. Мәтін нобайлары міндетті емес. Git іске қосылмайды, GitHub қосылмайды.',
  'Mark lessons read, pass seven teamwork scenarios and complete the checkpoint: at least 75% on the first pass and all errors corrected. Written drafts are optional. Git is not run and GitHub is not connected.')+'</p></section>';
 if(git)return '<section class="card" data-sql-credit-guide><h2>'+title+'</h2><p>'+ui(
  'Отметь уроки, зачти четыре задания в модели и пройди контроль: минимум 75% с первого раза и исправление ошибок. Заметки, разборы и частичный пример revert не обязательны. Git на сайте не запускается.',
  'Сабақтарды белгіле, үлгідегі төрт есепті тапсыр және бақылаудан өт: бірінші рет кемінде 75% жинап, қателерді түзет. Жазбалар, талдау және revert мысалы міндетті емес. Сайт Git іске қоспайды.',
  'Mark lessons read, pass four model exercises, and pass the checkpoint: at least 75% first time and all mistakes corrected. Notes, walkthroughs, and the partial revert example are optional. The site never runs Git.')+'</p></section>';
 if(transactions)return '<section class="card" data-sql-credit-guide><h2>'+title+'</h2><p>'+ui(
   'Отметь уроки, реши задачи на прогноз и пройди контроль: минимум 75% с первого раза и исправление ошибок. Сценарии после попытки необязательны и не влияют на зачёт. SQL здесь не выполняется.',
   'Сабақтарды белгіле, болжам есептерін шеш және бақылаудан өт: бірінші әрекетте кемінде 75% жинап, қателерді түзет. Әрекеттен кейінгі мысалдар міндетті емес және модуль нәтижесіне әсер етпейді. Мұнда SQL орындалмайды.',
   'Mark lessons read, pass the prediction exercises and complete the checkpoint: at least 75% on the first pass and all errors corrected. Optional timelines after an attempt do not count for credit. No SQL is run here.')+'</p></section>';
 if(indexes)return '<section class="card" data-sql-credit-guide><h2>'+title+'</h2><p>'+ui(
  'Отметь уроки, зачти восемь задач по индексам и планам и пройди контроль: минимум 75% с первого раза и исправление ошибок. Сайт не запускает SQL. Локальная проверка в PostgreSQL необязательна и не влияет на зачёт.',
  'Сабақтарды белгіле, индекстер мен жоспарлар туралы сегіз есепті тапсыр және бақылаудан өт: бірінші әрекетте кемінде 75% жинап, қателерді түзет. Сайт SQL орындамайды. PostgreSQL-дегі жергілікті тексеру міндетті емес және модуль нәтижесіне әсер етпейді.',
  'Mark lessons read, pass the eight index-and-plan exercises, and pass the checkpoint: at least 75% on the first pass and all errors corrected. The site does not run SQL. The local PostgreSQL demo is optional and not graded.')+'</p></section>';
 if(crud)return '<section class="card" data-sql-credit-guide><h2>'+title+'</h2><p>'+ui(
  'Отметь уроки, сравни планы и прогнозы в десяти задачах и пройди контроль: не менее 75% с первого раза и исправление ошибок. Предпросмотр и примеры без зачёта. Сайт не выполняет SQL и не требует PostgreSQL для этого модуля.',
  'Сабақтарды белгіле, он есептегі жоспар мен болжамды үлгімен салыстыр және бақылаудан өт: бірінші рет кемінде 75% жинап, қателерді түзет. Алдын ала қарау мен мысалдар есептелмейді. Бұл модуль SQL орындамайды, PostgreSQL орнату қажет емес.',
  'Mark lessons read, pass all ten plan-and-prediction exercises, and pass the checkpoint: at least 75% on the first pass and all errors corrected. Previews and examples do not earn credit. This module neither runs SQL nor requires PostgreSQL.')+'</p></section>';
 if(design)return '<section class="card" data-sql-credit-guide><h2>'+title+'</h2><p>'+ui(
  'Отметь уроки или верно ответь на вопросы в них, зачти задачи по проектированию схем и пройди контроль: минимум 75% с первого раза и исправление всех ошибок. Задачи проверяются в браузере. Устанавливать PostgreSQL и запускать запросы для этого модуля не нужно.',
  'Сабақтарды белгіле немесе сабақ сұрақтарына дұрыс жауап бер, сызба жобалау есептерін тапсыр және бақылаудан өт: бірінші ретте кемінде 75% жинап, барлық қатені түзет. Есептер браузерде тексеріледі. Бұл модуль үшін PostgreSQL орнату және сұраныс орындау қажет емес.',
  'Mark lessons read or answer their questions correctly, pass the schema design exercises, and pass the checkpoint: at least 75% first time and all mistakes corrected. Designs are checked in the browser. This module needs no PostgreSQL installation or queries.')+'</p></section>';
 return '<section class="card" data-sql-credit-guide><h2>'+title+'</h2><p>'+
  ui('Прочитанный урок: отметь прочтение или ответь верно на вопрос в уроке. Проверяемая задача в редакторе: нажми «Проверить» и получи зачёт. Контроль знаний: набери минимум 75% с первого прохода и исправь ошибки.',
   'Оқылған сабақ: оқылды деп белгіле немесе сабақ сұрағына дұрыс жауап бер. Редактордағы тексерілетін есеп: «Тексеру» батырмасын басып, есепті тапсыр. Білімді тексеру: алғашқы айналымда кемінде 75% жинап, қателерді түзет.',
   'Lesson marked as read: mark it read or answer its question correctly. Graded editor exercise: choose Check and pass the checks. Checkpoint: get at least 75% right on the first pass and correct any mistakes.')+'</p><p class="quiet">'+
  ui('Необязательный локальный практикум: сверяй результат сам. Сайт его не оценивает; устанавливать PostgreSQL у себя для зачёта не нужно.',
   'Міндетті емес жергілікті практикум: нәтижені өзің салыстыр. Сайт оны бағаламайды; модульді аяқтау үшін өз компьютеріңе PostgreSQL орнатудың қажеті жоқ.',
   'Optional local workshop: compare the result yourself. The site does not grade it, and you do not need to install your own PostgreSQL server to pass.')+'</p></section>';
}

const requiredFirst=count=>Math.ceil(count*.75);
const attemptPassed=attempt=>attempt.done===true&&attempt.initial.length>0&&
 Number.isInteger(attempt.first)&&attempt.first>=requiredFirst(attempt.initial.length)&&
 attempt.initial.every(id=>attempt.answers?.[id]===true);

export function makeDatabaseCourse({module,root='sql',order=1,marker,next,previous,document,location,main,getState,persist,render,refreshRail,ui,txt,inline,pageIntro,goLink,publishedEnd=()=>'',scheduleMistake,retainLegacyMisses,reviewPath}){
 const $=s=>document.querySelector(s);
 const dbId=module.id,workshop=module.workshop,notesKey=dbId+'-workshop';
 const design=module.tasks.some(task=>task.kind==='schema');
 const crud=dbId==='postgresql-crud'&&module.simulation==='crud';
 const transactions=dbId==='postgresql-transactions';
 const indexes=dbId==='postgresql-indexes';
 const git=dbId==='advanced-git',teamwork=dbId==='teamwork';
 const requiredTasks=git?module.tasks.filter(t=>!t.optional):module.tasks;
 const studio=dbId==='postgresql-design'&&module.studio?.optional===true&&module.studio.graded===false?module.studio:null;
 const grouping=module.id==='postgresql-grouping';
 const subqueries=module.id==='postgresql-subqueries';
 const joins=Array.isArray(module.joinTables);
 const aggregates=Array.isArray(module.aggregateTables);
 const creditGuide=()=>sqlCreditGuide(ui,design,crud,transactions,indexes,git,teamwork);
 const page=(section,id)=>root+(section?'/'+section:'')+(id?'/'+id:'');
 const lessonPath=id=>page('lesson',id),taskPath=(id,handoff=false)=>page('task',id)+(handoff?'/transition':'');
 const practicePath=(handoff=false)=>page('practice')+(handoff?'/transition':'');
 const fixtureColumns=(module.fixture?.columns??[]).map(column=>typeof column==='string'?column:column.name);
 const taskBy=id=>module.tasks.find(t=>t.id===id);
 const lessonBy=id=>module.lessons.find(t=>t.id===id);
 const answers=()=>getState().lessonChecks;
 const saved=()=>getState().progress[dbId];
 function progress(){
  const p=getState().progress[dbId]??={passedTasks:[],quizPassed:false};
  p.passedTasks??=[];
  return p;
 }
 const read=lesson=>sqlReadLessonIds(dbId,saved()).includes(lesson.id);
 const passed=task=>saved()?.passedTasks?.includes(task.id)===true;
 const done=()=>module.lessons.every(read)&&requiredTasks.every(passed)&&saved()?.quizPassed===true;
 const card=html=>'<section class="card">'+html+'</section>';
 const tr=(value)=>'<p>'+inline(value).replace(/\n\s*\n/g,'</p><p>')+'</p>';
 const head=(title,desc='')=>pageIntro(git||teamwork?'Level 1 · Git':'Level 1 · PostgreSQL 18',title,desc);
 const moduleNumber=n=>String(n).padStart(2,'0');
 const number=moduleNumber(order);
 const roundName=()=>ui('Модуль '+number,number+' модуль','Module '+number);
 const checkpointName=()=>ui('Контроль знаний','Білімді тексеру','Checkpoint');
 const practiceName=()=>workshop?ui('Локальный практикум','Жергілікті практикум','Local workshop'):
  transactions?ui('Прогнозы транзакций','Транзакция болжамдары','Transaction predictions'):
  crud?ui('Практика CRUD','CRUD тәжірибесі','CRUD practice'):
  teamwork?ui('Командные сценарии','Командалық сценарийлер','Teamwork scenarios'):
  git?ui('Практика Git','Git тәжірибесі','Git practice'):
  indexes?ui('Индексы и планы запросов','Индекстер мен сұрау жоспарлары','Indexes and query plans'):
  design?ui('Проектирование схем','Сызба жобалау','Schema design'):ui('Задачи в редакторе','Редактордағы есептер','Editor exercises');
 const sourceName=()=>ui('Источники','Дереккөздер','Sources');
 const dataName=()=>ui('Учебные данные','Оқу деректері','Training data');
 const doneName=()=>ui('Зачтено','Өтілді','Passed');
 const homeName=()=>ui('К модулю','Модульге','Back to module');
 const visibleDuring=hash=>location.hash===hash;
 function link(path,label,secondary=false){return goLink(path,label,secondary?'secondary':'primary');}
 function relativeLesson(target,direction,label){
  return '<a class="'+(direction==='prev'?'secondary':'primary')+'" href="#'+esc(lessonPath(target.id))+'" rel="'+direction+'" aria-label="'+label+': '+txt(target.title)+'">'+label+'</a>';
 }
 function tabRow(active){
  const tabs=[['module',root,roundName()],['practice',page('practice'),practiceName()],
    ['checkpoint',page('checkpoint'),checkpointName()],['sources',page('sources'),sourceName()]];
  return '<nav class="sql-module-tabs" aria-label="'+(git||teamwork?ui('Разделы модуля Git','Git модулінің бөлімдері','Git module sections'):ui('Разделы SQL-модуля','SQL модулінің бөлімдері','SQL module sections'))+'">'+
   tabs.map(([view,path,title])=>'<a href="#'+path+'"'+(active===view?' aria-current="page"':'')+'>'+title+'</a>').join('')+'</nav>';
 }
 function checkInfo(includeCredit=true){
  const counts=[module.lessons.filter(read).length,requiredTasks.filter(passed).length];
  const readLabel=ui('Прочитано уроков: ','Оқылған сабақ: ','Lessons read: ');
  const grade=requiredTasks.length?
   (teamwork?ui('Зачтено сценариев: ','Тапсырылған сценарийлер: ','Scenarios passed: '):
    git?ui('Зачтено в тренажёре: ','Жаттықтырғышта тапсырылды: ','Simulations passed: '):
    transactions?ui('Зачтено прогнозов: ','Тапсырылған болжамдар: ','Predictions passed: '):
    crud?ui('Зачтено задач CRUD: ','Тапсырылған CRUD есептері: ','CRUD exercises passed: '):
    indexes?ui('Зачтено задач по индексам и планам: ','Индекс пен жоспар туралы тапсырылған есеп: ','Index and plan exercises passed: '):
    design?ui('Зачтено задач по схемам: ','Тапсырылған сызба есебі: ','Schema exercises passed: '):
    ui('Зачтено задач в редакторе: ','Редакторда тапсырылған есеп: ','Editor exercises passed: '))+counts[1]+'/'+requiredTasks.length:
   ui('Нет задач с автопроверкой','Автотексерілетін есеп жоқ','No automatically graded exercises');
  const local=workshop?ui('Локальный практикум: ','Жергілікті практикум: ','Local workshop: ')+
   (saved()?.manual?ui('самопроверка отмечена','өзіндік тексеру белгіленді','self-check recorded'):ui('самопроверка не отмечена','өзіндік тексеру белгіленбеді','self-check not recorded'))+
   ' ('+ui('не влияет на зачёт','модуль нәтижесіне әсер етпейді','does not affect credit')+')':'';
  return '<p class="quiet">'+readLabel+counts[0]+'/'+module.lessons.length+' · '+grade+
   (includeCredit?' · '+checkpointName()+': '+(saved()?.quizPassed?doneName():ui('Не зачтён','Аяқталмаған','Not passed')):'')+
   (local?'<br>'+local:'')+'</p>';
 }
 const nextDestination=()=>ui('Открыть модуль '+moduleNumber(next.order),moduleNumber(next.order)+' модульді ашу',
  'Open Module '+moduleNumber(next.order));
 function advanceControl(incomplete){
  if(!module.tasks.length&&!(workshop&&saved()?.manual)){
   const optional=workshop?link(practicePath(),ui('Локальный практикум (необязательно)','Жергілікті практикум (міндетті емес)','Local workshop (optional)'),true):'';
   return optional+'<a data-sql-next class="'+(incomplete?'secondary':'primary')+'" href="#'+next.root+'">'+nextDestination()+'</a>';
  }
  const repeat=requiredTasks.length>0?requiredTasks.every(passed):Boolean(workshop&&saved()?.manual);
  const trigger='<a data-sql-next'+(repeat?' aria-haspopup="dialog"':'')+' class="'+(incomplete?'secondary':'primary')+
   '" href="#'+practicePath(true)+'">'+nextDestination()+'</a>';
  if(!repeat)return trigger;
  const label=workshop?ui('Самопроверка отмечена','Өзіндік тексеру белгіленді','Self-check recorded'):
   ui('Практика пройдена','Практика аяқталды','Practice complete');
  const prompt=workshop?ui('Ты уже отметил самопроверку в необязательном локальном практикуме. Хочешь повторить?',
   'Міндетті емес жергілікті практикумда өзіндік тексеруді белгілеп қойғансың. Қайталағың келе ме?',
   'You already recorded a self-check in the optional local workshop. Would you like to repeat it?'):
   ui('Ты уже прошёл практику этого модуля. Хочешь повторить?',
   'Осы модульдің практикасын өтіп қойғансың. Қайталағың келе ме?',
   'You already completed this module’s practice. Would you like to repeat it?');
  return trigger+'<dialog class="practice-repeat-dialog" data-sql-repeat-dialog aria-labelledby="sql-repeat-title" aria-describedby="sql-repeat-prompt">'+
   '<h2 id="sql-repeat-title">'+label+'</h2><p id="sql-repeat-prompt">'+prompt+'</p><div class="progress-actions">'+
   '<a data-sql-repeat class="primary" href="#'+practicePath(true)+'">'+ui('Повторить','Қайталау','Repeat')+'</a>'+
   '<a data-sql-skip class="secondary" href="#'+next.root+'">'+ui('Пропустить','Өткізу','Skip')+'</a></div></dialog>';
 }
 function bindAdvance(container){
  const trigger=container.querySelector('[data-sql-next][aria-haspopup="dialog"]');
  const dialog=container.querySelector('dialog[data-sql-repeat-dialog]');
  if(!trigger||!dialog?.showModal)return;
  trigger.onclick=event=>{
   if(event.button>0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
   event.preventDefault();
   if(!dialog.open)dialog.showModal();
   dialog.querySelector('[data-sql-repeat]')?.focus();
  };
  dialog.onclose=()=>{if(trigger.isConnected)trigger.focus({preventScroll:true});};
 }
 function handoffNotice(){
  const label=ui('Практика перед переходом','Өту алдындағы практика','Practice before moving on');
  return '<section class="card" data-sql-transition-practice><h2>'+label+' · '+txt(module.title)+'</h2><p>'+
   (workshop?ui('Этот локальный практикум необязателен и не влияет на зачёт. Можно сразу перейти дальше.',
    'Бұл жергілікті практикум міндетті емес және модуль нәтижесіне әсер етпейді. Бірден келесі модульге өте аласың.',
    'This local workshop is optional and does not affect credit. You can move on now.'):
    ui('Здесь задачи предыдущего модуля. Уже зачтённые задачи останутся зачтёнными.',
    'Мұнда алдыңғы модульдің есептері берілген. Тапсырылған есептердің нәтижесі сақталады.',
    'These are exercises for the previous module. Any credit you already earned stays saved.'))+'</p><div class="progress-actions">'+
   link(next.root,nextDestination())+link(root,homeName(),true)+'</div></section>';
 }
 function nextModule(){
  if(!next)return publishedEnd();
  const todo=[];
  const readRemaining=module.lessons.filter(l=>!read(l)).length,taskRemaining=requiredTasks.filter(t=>!passed(t)).length;
  if(readRemaining)todo.push(ui('Уроки: осталось ','Қалған сабақтар: ','Lessons left: ')+readRemaining);
  if(taskRemaining)todo.push(ui('Практика: осталось ','Қалған есептер: ','Exercises left: ')+taskRemaining);
  if(!saved()?.quizPassed)todo.push(ui('Контроль знаний ещё не зачтён','Білім тексеруі әлі аяқталмады','Checkpoint not yet passed'));
   const follow=module.lessons.find(l=>!read(l));
  const task=requiredTasks.find(t=>!passed(t));
  const pick=follow?[lessonPath(follow.id),ui('К непрочитанному уроку','Оқылмаған сабаққа','Go to unread lesson')]:
   task?[taskPath(task.id),ui('К оставшейся задаче','Қалған есепке','Go to remaining exercise')]:[page('checkpoint'),checkpointName()];
  return '<section class="card sql-next-module" data-sql-next-module><h2>'+txt(next.module.title)+'</h2>'+
   (todo.length?'<p>'+ui('До зачёта текущего модуля:','Ағымдағы модульді аяқтау үшін:','To pass this module:')+'</p><ul>'+todo.map(text=>'<li>'+text+'</li>').join('')+'</ul>':
    '<p class="completion">'+ui('Текущий модуль зачтён.','Ағымдағы модуль аяқталды.','This module is passed.')+'</p>')+
   '<div class="progress-actions">'+(todo.length?link(...pick):'')+advanceControl(todo.length>0)+'</div></section>';
 }
 function overview(){
  const nextLesson=module.lessons.find(l=>!read(l));
  const nextTask=requiredTasks.find(t=>!passed(t));
  const action=nextLesson?[lessonPath(nextLesson.id),ui('Продолжить уроки','Сабақтарды жалғастыру','Continue lessons')]:
   nextTask?[taskPath(nextTask.id),practiceName()]:[page('checkpoint'),checkpointName()];
  const prevNumber=previous?moduleNumber(previous.order):null;
  return '<div data-sql-module="'+esc(dbId)+'">'+head(txt(module.title),txt(module.goal))+tabRow('module')+
   card('<h2>'+roundName()+'</h2>'+checkInfo()+(done()?'<p class="completion" data-sql-module-credit="passed">'+ui('Модуль зачтён.','Модуль аяқталды.','Module passed.')+'</p>':link(...action))+
    (previous?'<p>'+link(previous.root,ui('← К модулю '+prevNumber,'← '+prevNumber+' модульге','← Module '+prevNumber),true)+'</p>':''))+
   creditGuide()+card('<h2>'+ui('Уроки','Сабақтар','Lessons')+'</h2><ol class="sql-lesson-list">'+module.lessons.map(lesson=>
    '<li><a href="#'+lessonPath(lesson.id)+'"><strong>'+txt(lesson.title)+'</strong></a><small>'+txt(lesson.goal)+(read(lesson)?' · ✓':'')+'</small></li>').join('')+'</ol>')+nextModule()+'</div>';
 }
 function table(columns,rows,title){
  if(!Array.isArray(columns)||!columns.length||!Array.isArray(rows))return '';
  const cells=value=>value===null?'<code class="sql-null">NULL</code>':module.fixture.name==='operations'&&typeof value==='string'&&
   (value.trim()!==value||!value)?'<code>'+esc(JSON.stringify(value))+'</code>':esc(value);
  const scrollHint=columns.length>6?'<p class="quiet">'+ui('Если столбцы не помещаются, прокрути таблицу горизонтально.','Бағандар сыймаса, кестені көлденең айналдыр.','If the columns do not all fit, scroll the table horizontally.')+'</p>':'';
  return scrollHint+'<div class="sql-table-wrap" tabindex="0" role="region" aria-label="'+title+'"><table class="sql-table"><caption>'+title+'</caption>'+
   '<thead><tr>'+columns.map(x=>'<th scope="col">'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+
   rows.map(row=>'<tr>'+row.map(x=>'<td>'+cells(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'+
   (rows.length?'':'<p class="quiet">'+ui('Нет строк.','Жолдар жоқ.','No rows.')+'</p>');
 }
 function joinTables(relations){
  return '<details class="plain-explanation" data-sql-join-fixtures><summary>'+ui('Учебные таблицы','Оқу кестелері','Training tables')+
   '</summary>'+module.joinTables.filter(fixture=>!relations||relations.includes(fixture.name)).map(fixture=>
    table(grouping?fixture.columns.map(name=>name+' · '+fixture.types[name]):fixture.columns,fixture.rows,fixture.name)).join('')+'</details>';
 }
 function aggregateData(relation){
  const tables=module.aggregateTables.filter(f=>!relation||f.name===relation);
  return '<details class="plain-explanation" data-sql-aggregate-fixtures><summary>'+
   ui('Учебные данные','Оқу деректері','Training data')+(relation?' · '+esc(relation):'')+'</summary>'+
   tables.map(f=>tr(f.description)+table(f.columns.map(name=>name+' · '+f.types[name]),f.rows,f.name)).join('')+'</details>';
 }
 function example(sample){
  if(!sample)return '';
  return '<section class="reading-deep"'+(sample.engine==='native'?' data-sql-native-example':sample.diagram?' data-sql-schema-diagram':'')+'><h2>'+ (sample.title?txt(sample.title):ui('Разобранный пример','Талданған мысал','Worked example'))+'</h2>'+
   (sample.engine==='native'?'<p class="quiet">'+ui('Необязательно · в своём PostgreSQL','Міндетті емес · өз PostgreSQL ортаңда','Optional · in your own PostgreSQL')+'</p>':'')+
   tr(sample.description)+(aggregates?aggregateData(sample.relation):'')+(typeof sample.diagram==='string'?'<pre data-sql-join-drawing><code>'+esc(sample.diagram)+'</code></pre>':'')+
   (sample.code?'<pre><code>'+esc(sample.code)+'</code></pre>':'')+
   table(sample.columns,sample.rows,ui('Результат примера','Мысал нәтижесі','Example result'))+'</section>';
 }
 function groupingSelfCheck(task){
  return '<section class="reading-deep" data-sql-grouping-manual><h2>'+txt(task.title)+'</h2><p class="quiet">'+
   ui('Необязательная самопроверка. Не влияет на зачёт.','Міндетті емес өзіндік тексеру. Қорытындыға әсер етпейді.','Optional self-check. Not graded.')+
   '</p>'+tr(task.prompt)+joinTables(task.relations)+
   '<details class="plain-explanation"><summary>'+ui('Подсказка','Көмек','Hint')+'</summary>'+tr(task.hint)+'</details>'+
   '<details class="plain-explanation"><summary>'+ui('Сверить результат','Нәтижені салыстыру','Compare results')+'</summary>'+
   table(task.columns,task.expectedRows,ui('Ожидаемые данные','Күтілетін деректер','Expected rows'))+'</details></section>';
 }
 function subquerySelfCheck(task){
  const comparison=task.comparison;
  const compare=comparison?.graded===false?'<details class="plain-explanation" data-sql-subquery-comparison><summary>'+
   ui('Сверить UNION ALL (без зачёта)','UNION ALL нәтижесін салыстыру (есепке алынбайды)','Compare UNION ALL (not graded)')+'</summary>'+
   table(comparison.columns,comparison.rows,ui('Повторы сохранены','Қайталанған жолдар сақталған','Duplicates retained'))+'</details>':'';
  return compare+(task.nativeSeed?'<details class="plain-explanation" data-sql-subquery-native><summary>'+
   ui('Самопроверка в PostgreSQL 18 (необязательно)','PostgreSQL 18 жүйесінде өзіңді тексеру (міндетті емес)','Check locally in PostgreSQL 18 (optional)')+
   '</summary>'+tr(module.nativeInstructions)+'<pre><code>'+esc(task.nativeSeed)+'</code></pre></details>':'');
 }
 function subqueryEditorScope(){
  return '<details class="plain-explanation" data-sql-subquery-editor-scope><summary>'+
   ui('Границы редактора','Редактор шекарасы','Editor scope')+'</summary><p>'+ui(
    'Здесь доступны учебные скалярные и связанные подзапросы, IN, NOT IN, EXISTS, NOT EXISTS, COUNT, AVG и один нерекурсивный CTE с одним использованием или UNION из двух SELECT. UNION ALL сохраняет повторы и доступен только по кнопке «Запустить», без зачёта. Другие формы можно попробовать в своём PostgreSQL 18.',
    'Мұнда оқу мысалдарындағы скаляр және байланысқан ішкі сұраулар, IN, NOT IN, EXISTS, NOT EXISTS, COUNT, AVG және бір рет қолданылатын бір рекурсивті емес CTE немесе екі SELECT-тен тұратын UNION бар. UNION ALL қайталауларды сақтайды, тек «Орындау» арқылы іске қосылады және есепке алынбайды. Басқа пішімдерді өз PostgreSQL 18 ортаңда байқап көр.',
    'This editor supports the taught scalar and correlated subqueries, IN, NOT IN, EXISTS, NOT EXISTS, COUNT, AVG, and either one nonrecursive CTE referenced once or a two-SELECT UNION. UNION ALL preserves duplicates and is available through Run only, with no credit. Try other forms in your own PostgreSQL 18.')+
   '</p></details>';
 }
 function choices(question,picked,lessonMode=false,savedOrder){
  return renderSqlChoices(question,picked,{ui,txt,inline,key:lessonMode?'data-sql-lesson-answer':'data-sql-answer',lessonMode,savedOrder});
 }
 const designSelfCheckId=projectId=>'design-self-check-'+projectId;
 function designStudioPanel(lesson){
  if(studio?.lessonId!==lesson.id)return '';
  const prompt=ui('Я составил схему. Сверить','Сұлбаны құрдым. Салыстыру','I have a design. Compare it');
  return '<section class="reading-deep" data-sql-design-studio><h2>'+txt(studio.title)+'</h2>'+tr(studio.instructions)+
   studio.projects.map(project=>{
    const id=esc(project.id),target=designSelfCheckId(id);
    return '<details class="plain-explanation"><summary>'+txt(project.title)+'</summary>'+tr(project.brief)+
     '<button type="button" class="secondary" data-sql-design-reveal="'+id+'" aria-expanded="false" aria-controls="'+target+'">'+prompt+'</button>'+
     '<div id="'+target+'" aria-live="polite"></div></details>';
   }).join('')+'</section>';
 }
 function bindDesignStudio(lesson){
  if(studio?.lessonId!==lesson.id)return;
  for(const button of main.querySelectorAll('[data-sql-design-reveal]')){
   button.addEventListener('click',()=>{
    const project=studio.projects.find(p=>p.id===button.dataset.sqlDesignReveal);
    if(!project||button.getAttribute('aria-expanded')==='true')return;
    const output=main.querySelector('#'+designSelfCheckId(project.id));
    if(!output)return;
    output.innerHTML='<h3>'+ui('Сценарий для сравнения','Салыстыру мысалы','Scenario to compare')+'</h3>'+tr(project.selfCheck);
    button.setAttribute('aria-expanded','true');
   });
  }
 }
 function designStudioLink(){
  if(!studio)return '';
  return card('<section data-sql-design-studio-link><h2>'+txt(studio.title)+'</h2><p>'+ui(
   'Выбери проект после задач. Самопроверка не влияет на зачёт.',
   'Есептерден кейін бір жобаны таңда. Өзіндік тексеру модуль нәтижесіне әсер етпейді.',
   'Choose a project after the exercises. The self-check does not affect credit.')+'</p>'+
   link(lessonPath(studio.lessonId),ui('К самостоятельным проектам','Өздік жобаларға','Go to independent projects'),true)+'</section>');
 }
 function crudLessonExample(sample){
  return '<section class="reading-deep" data-crud-lesson-example><h2>'+
   ui('Сначала предскажи результат','Алдымен нәтижені болжа','Predict the result first')+'</h2>'+tr(sample.description)+
   (typeof sample.diagram==='string'?'<pre><code>'+esc(sample.diagram)+'</code></pre>':'')+
   '<p class="quiet">'+ui('Фрагмент для чтения, не для запуска на сайте. Эта самопроверка не засчитывается.',
    'Үзінді оқуға арналған, сайтта орындалмайды. Бұл өзіндік тексеру есепке алынбайды.',
    'A reading example, not a query to run on the site. This self-check is not graded.')+'</p>'+
   '<button type="button" class="secondary" data-crud-lesson-reveal aria-expanded="false" aria-controls="crud-lesson-reply">'+
   ui('Я сделал прогноз. Сверить','Болжам жасадым. Салыстыру','I made a prediction. Compare it')+
   '</button><div id="crud-lesson-reply" aria-live="polite"></div></section>';
 }
 function bindCrudLesson(lesson){
  if(!crud||!lesson.example?.revealAfterPrediction)return;
  const button=main.querySelector('[data-crud-lesson-reveal]'),reply=main.querySelector('#crud-lesson-reply');
  if(!button||!reply)return;
  button.addEventListener('click',()=>{
   if(button.getAttribute('aria-expanded')==='true')return;
   const sample=lesson.example;
   reply.innerHTML=(sample.code?'<pre><code>'+esc(sample.code)+'</code></pre>':'')+
    table(sample.columns,sample.rows,ui('Результат примера','Мысал нәтижесі','Example result'))+
    (sample.explanation?tr(sample.explanation):'');
   button.setAttribute('aria-expanded','true');
  });
 }
 const gitPredictions=lesson=>git?module.predictions.filter(p=>lesson.predictionIds.includes(p.id)):[];
 function lessonPage(lesson){
  const i=module.lessons.indexOf(lesson),before=module.lessons[i-1],after=module.lessons[i+1];
  const q=lesson.question;
  const related=(lesson.taskIds??[]).map(taskBy).filter(Boolean);
  const repeatCheck=q?'<section class="reading-deep"><h2>'+ui('Проверь себя','Өзіңді тексер','Check your understanding')+'</h2>'+choices(q,answers()[q.id],true)+'</section>':'';
  return '<article data-sql-lesson="'+esc(lesson.id)+'">'+head(txt(lesson.title),txt(lesson.goal))+
   card('<h2>'+ui('Теория','Теория','Reference')+'</h2>'+tr(lesson.theory)+
    '<details class="plain-explanation"><summary>'+ui('Простыми словами','Қарапайым тілмен','In plain language')+'</summary>'+tr(lesson.plain)+'</details>'+
    (lesson.pairPrediction?renderJoinPrediction(ui):'')+((crud&&lesson.example?.revealAfterPrediction)?crudLessonExample(lesson.example):example(lesson.example))+(grouping&&lesson.manualTask?groupingSelfCheck(lesson.manualTask):'')+(lesson.mistake?'<section class="reading-deep"><h2>'+ui('Типичная ошибка','Жиі кездесетін қате','Common mistake')+'</h2>'+tr(lesson.mistake)+'</section>':'')+
    designStudioPanel(lesson)+(git?gitPractice.predictions(gitPredictions(lesson)):'')+repeatCheck+(related.length?'<div class="progress-actions">'+related.map(t=>link(taskPath(t.id),txt(t.title),true)).join('')+'</div>':'')+
    (read(lesson)?'<p class="quiet">'+ui('Урок прочитан.','Сабақ оқылды.','Marked as read.')+'</p>':
     '<button type="button" id="sql-mark-read" class="secondary">'+ui('Отметить прочитанным','Оқылды деп белгілеу','Mark as read')+'</button>')+
    '<p>'+link(page('sources'),sourceName(),true)+'</p>')+
    '<nav class="lesson-dock" aria-label="'+ui('Навигация по урокам','Сабақтар навигациясы','Lesson navigation')+'">'+
    (before?relativeLesson(before,'prev',ui('← Предыдущий','← Алдыңғы','← Previous')):link(root,homeName(),true))+
    '<span>'+(i+1)+' / '+module.lessons.length+'</span>'+
    (after?relativeLesson(after,'next',ui('Следующий →','Келесі →','Next →')):link(page('practice'),practiceName()))+'</nav></article>';
 }
 function markRead(lesson){
  const p=progress(),ids=sqlReadLessonIds(dbId,p);
  if(!ids.includes(lesson.id))p.readLessonIds=[...ids,lesson.id];
 }
 function bindLesson(lesson){
  if(lesson.pairPrediction)bindJoinPrediction(main,{ui,table});
  bindDesignStudio(lesson);
  bindCrudLesson(lesson);
  if(git)gitPractice.bindPredictions(gitPredictions(lesson));
  $('#sql-mark-read')?.addEventListener('click',()=>{markRead(lesson);persist();render();main.querySelector('h1')?.focus();});
  for(const b of main.querySelectorAll('[data-sql-lesson-answer]'))b.addEventListener('click',()=>{
   const q=lesson.question,pick=Number(b.dataset.sqlLessonAnswer);
   answers()[q.id]=pick;if(pick===q.answer)markRead(lesson);
   persist();render();main.querySelector('[data-sql-lesson-answer="'+pick+'"]')?.focus();
  });
 }

 function workshopPage(handoff=false){
  const notes=getState().drafts[notesKey]?.code??'';
  return head(practiceName(),ui('Выполни эти шаги в своей отдельной учебной PostgreSQL. Установка и выполнение не нужны для зачёта.',
   'Осы қадамдарды өзіңнің бөлек оқу PostgreSQL ортаңда орында. Модульді аяқтау үшін орнату мен орындау міндетті емес.',
   'Follow these steps in your own separate practice PostgreSQL instance. Installing or running it is not required to pass.'))+tabRow('practice')+(handoff?handoffNotice():'')+creditGuide()+
   card('<h2>'+ui('Где выполнять','Қайда орындау керек','Where to run this')+'</h2><p>'+ui(
    'Команды выполняй только в отдельной учебной базе на своём компьютере. Этот сайт не подключается к твоему PostgreSQL и не отправляет команды из практикума.',
    'Командаларды тек өз компьютеріңдегі бөлек оқу дерекқорында орында. Бұл сайт сенің PostgreSQL серверіңе қосылмайды және командаларды жібермейді.',
    'Run these commands only in a separate training database on your own computer. This site does not connect to your PostgreSQL or send the workshop commands.')+'</p>')+
   workshop.steps.map((step,i)=>card('<h2>'+(i+1)+'. '+txt(step.title)+'</h2>'+tr(step.text)+
    (step.code?'<pre><code>'+esc(step.code)+'</code></pre>':'')+
    (step.language==='sql'?'<small class="quiet">'+ui('SQL · выполнить в своём клиенте','SQL · өз клиентіңде орында','SQL · run in your own client')+'</small>':
     step.language==='psql'?'<small class="quiet">'+ui('Только psql','Тек psql','psql only')+'</small>':'')
   )).join('')+
   card('<h2>'+ui('Сверь результат','Нәтижені салыстыр','Compare the result')+'</h2>'+
    (workshop.selfCheck?tr(workshop.selfCheck):'')+
    (workshop.steps.some(step=>step.code===workshop.verificationQuery)?'':'<pre><code>'+esc(workshop.verificationQuery)+'</code></pre>')+
    table(workshop.columns,workshop.expectedRows,ui('Ожидаемые учебные строки','Күтілетін оқу жолдары','Expected training rows'))+
    '<label class="check-row"><input type="checkbox" id="sql-workshop-confirm" '+(saved()?.manual?'checked':'')+'>'+
    ui('Я сверил результат в своём клиенте','Нәтижені өз клиентімде салыстырдым','I compared the result in my client')+'</label>'+
    '<p class="quiet">'+ui('Это отметка самопроверки, не автоматическая оценка.','Бұл автоматты баға емес, өзіңді тексеру белгісі.','This is a self-check, not an automatic grade.')+'</p>')+
   card('<h2>'+ui('Черновик','Нобай','Draft')+'</h2>'+
    '<p>'+ui('Запиши выводы или свой SQL. Сюда не нужно вводить пароли. Текст не выполняется; он сохраняется в браузере и резервной копии.',
     'Қорытындыңды не SQL кодыңды жаз. Құпиясөз енгізбе. Мәтін орындалмайды; ол браузерде және резервтік көшірмеде сақталады.',
     'Write notes or your SQL. Do not enter passwords. Text is not executed and is saved in your browser and backups.')+'</p>'+
    '<textarea id="sql-workshop-notes" class="sql-editor" maxlength="2000" rows="5" aria-label="'+
     ui('Черновик практикума','Практикум нобайы','Workshop draft')+'">'+esc(notes)+'</textarea>')+
   '<p>'+link(page('checkpoint'),checkpointName())+'</p>'+(handoff?'':nextModule());
 }
 function bindWorkshop(){
  const notes=$('#sql-workshop-notes');
  notes?.addEventListener('input',()=>{getState().drafts[notesKey]={code:notes.value,input:''};persist();});
  const confirm=$('#sql-workshop-confirm');
  confirm?.addEventListener('change',()=>{
   progress().manual=confirm.checked;
   persist();
   const advance=main.querySelector('[data-sql-next-module]');
   if(advance){advance.outerHTML=nextModule();bindAdvance(main);}
  });
 }

 function stageLabel(task){
  if(!task.stage)return '';
  const labels={
   A:ui('A · по образцу','A · үлгі бойынша','A · guided'),
   B:ui('B · применение','B · қолдану','B · apply'),
   C:ui('C · перенос навыка','C · дағдыны қолдану','C · transfer'),
   debug:ui('Отладка','Жөндеу','Debug'),
   capstone:ui('Самостоятельная задача','Дербес есеп','Independent exercise')
  };
  return '<p class="section-label" data-sql-practice-stage="'+esc(task.stage)+'">'+(labels[task.stage]??'')+'</p>';
 }
 function ddlLocalPractice(){
  const example=module.localPractice;
  if(module.id!=='postgresql-ddl'||example?.graded!==false)return '';
  return card('<details class="plain-explanation" data-sql-ddl-local><summary>'+txt(example.title)+'</summary><p class="quiet">'+
   ui('Сайт не выполняет этот SQL и не ставит зачёт. Для модуля установка PostgreSQL не нужна.',
    'Сайт бұл SQL-ді орындамайды және оны есепке алмайды. Модуль үшін PostgreSQL орнату қажет емес.',
    'The site does not run or grade this SQL. You do not need to install PostgreSQL to pass the module.')+
   '</p>'+tr(example.instructions)+'<pre><code>'+esc(example.code)+'</code></pre>'+tr(example.explanation)+
   table(example.columns,example.rows,ui('Ожидаемые учебные строки','Күтілетін оқу жолдары','Expected practice rows'))+'</details>');
 }
 function indexLocalLink(){
  if(!indexes)return '';
  const lesson=module.lessons.find(lesson=>lesson.example?.engine==='native');
  return lesson?card('<h2>'+ui('Необязательная проверка в PostgreSQL','PostgreSQL-дегі қосымша тексеру','Optional PostgreSQL demo')+'</h2><p>'+
   ui('Иллюстрации в заданиях не являются замерами. Чтобы сравнить планы на своём сервере, открой пример для отдельной учебной базы.',
    'Есептердегі иллюстрациялар нақты өлшем емес. Жоспарларды өз серверіңде салыстыру үшін бөлек оқу дерекқорына арналған мысалды аш.',
    'The exercise illustrations are not measurements. To compare plans on your own server, open the example for a dedicated practice database.')+'</p>'+
   link(lessonPath(lesson.id),ui('Открыть необязательный пример','Қосымша мысалды ашу','Open the optional example'),true)):'';
 }
 function practicePage(handoff=false){
  if(workshop)return workshopPage(handoff);
  if(teamwork)return '<div data-teamwork-practice>'+head(practiceName(),txt(module.practiceNotice))+tabRow('practice')+
   (handoff?handoffNotice():'')+creditGuide()+module.tasks.map(task=>card(stageLabel(task)+'<h2>'+txt(task.title)+'</h2>'+tr(task.prompt)+
    (passed(task)?'<p class="quiet">'+doneName()+'</p>':'')+
    link(taskPath(task.id,handoff),ui('Открыть сценарий','Сценарийді ашу','Open scenario')))).join('')+(handoff?'':nextModule())+'</div>';
  if(git)return head(practiceName(),txt(module.practiceNotice))+tabRow('practice')+(handoff?handoffNotice():'')+
   creditGuide()+module.tasks.map(task=>card(stageLabel(task)+'<h2>'+txt(task.title)+'</h2>'+tr(task.prompt)+
    '<p class="quiet">'+esc(gitPractice.mode(task))+'</p>'+(passed(task)?'<p class="quiet">'+doneName()+'</p>':'')+
    link(taskPath(task.id,handoff),ui('Открыть упражнение','Жаттығуды ашу','Open exercise')))).join('')+(handoff?'':nextModule());
  if(design)return head(practiceName(),transactions?ui(
   'Предскажи, что увидят два сеанса, сохранится ли история и нужно ли откатить весь блок. Дополнительные шкалы после попытки не оцениваются.',
   'Екі сеанс не көретінін, тарих сақталатынын және бүкіл блокты кері қайтару қажет пе екенін болжа. Әрекеттен кейінгі қосымша шкалалар бағаланбайды.',
   'Predict what two sessions see, whether history survives, and when to roll the block back. Optional timelines after an attempt are not graded.'):crud?ui(
   'Составь план изменения, проверь, какие записи он выберет, предскажи итог и сравни с учебной моделью.',
   'Өзгеріс жоспарын құр, оған қандай жазбалар түсетінін тексер, нәтижені болжап, оқу үлгісімен салыстыр.',
   'Plan a change, preview the selected records, and compare your prediction with the simulation.'):indexes?ui(
   'Выбери ключ индекса, прочитай учебный план и предскажи результат запроса на известных данных. Оценивается ответ, а не скорость работы PostgreSQL.',
   'Индекс кілтін таңда, оқу жоспарын оқы және белгілі деректердегі сұрау нәтижесін болжа. PostgreSQL жылдамдығы емес, жауап бағаланады.',
   'Choose an index key, read an illustrative plan, and predict the query result on known data. The answers are graded, not PostgreSQL speed.'):ui('Разбирай учебные схемы, исправляй ошибки и выбирай ограничения. Задания зачётные; SQL не выполняется.',
   'Оқу сызбаларын талда, қатені түзет және шектеулерді таңда. Есептер модульге саналады; SQL орындалмайды.',
   'Trace training diagrams, fix broken designs, and choose constraints. These exercises count toward completion; they do not execute SQL.'))+
   tabRow('practice')+(handoff?handoffNotice():'')+creditGuide()+module.tasks.map(task=>
    card(stageLabel(task)+'<h2>'+txt(task.title)+'</h2>'+tr(task.prompt)+(passed(task)?'<p class="quiet">'+doneName()+'</p>':'')+
     link(taskPath(task.id,handoff),ui('Открыть задачу','Есепті ашу','Open exercise')))).join('')+ddlLocalPractice()+designStudioLink()+indexLocalLink()+(handoff?'':nextModule());
  if(joins||aggregates)return head(practiceName(),subqueries?txt(module.practiceNotice):grouping?ui(
   'Отбирай строки через WHERE, формируй группы и проверяй итоги через HAVING. Только в двух заданиях на отчёт важен порядок строк.',
   'Жолдарды WHERE арқылы іріктеп, топтар құрастыр, қорытындыны HAVING арқылы тексер. Жол реті тек екі есепте маңызды.',
   'Filter rows with WHERE, form groups, then filter summaries with HAVING. Row order matters only in the two report exercises.'):aggregates?ui(
   'Составь по одному итогу на задачу. Сверь имена и порядок столбцов. Суммы указаны в тенге.',
   'Әр есепке бір қорытынды жол шығар. Баған атаулары мен ретін тексер. Сомалар теңгемен берілген.',
   'Return one summary row per task. Check column names and order. Amounts are in tenge.'):ui('Соединяй учебные таблицы по ключам. Автопроверка учитывает имена и порядок столбцов и число одинаковых строк, но не их порядок.',
   'Оқу кестелерін кілтпен біріктір. Автотексеру баған атаулары мен ретін, бірдей жолдардың санын тексереді, жол ретін тексермейді.',
   'Join the training tables on keys. Checks use column names and order and the multiplicity of identical rows, but not row order.'))+
   tabRow('practice')+(handoff?handoffNotice():'')+creditGuide()+card(aggregates?aggregateData():joinTables())+module.tasks.map(task=>
    card(stageLabel(task)+'<h2>'+txt(task.title)+'</h2>'+tr(task.prompt)+(passed(task)?'<p class="quiet">'+doneName()+'</p>':'')+
     link(taskPath(task.id,handoff),task.independent?ui('Решать самостоятельно','Өз бетімен шешу','Solve independently'):
      ui('Открыть редактор','Редакторды ашу','Open editor')))).join('')+(handoff?'':nextModule());
  const relation=esc(module.fixture.name??'clients');
  return head(practiceName(),ui('Работай с учебной таблицей '+relation+'. Данные синтетические; запросы их не меняют.',
   'Оқу '+relation+' кестесімен жұмыс істе. Деректер жасанды, сұраныс оларды өзгертпейді.',
   'Use the synthetic '+relation+' table. Your queries do not change it.'))+tabRow('practice')+(handoff?handoffNotice():'')+creditGuide()+
   card(table(fixtureColumns,module.fixture.rows,dataName())+(module.fixture.name==='operations'?'<p class="quiet">'+ui(
    'Кавычки помогают увидеть пустую строку и крайние пробелы; они не входят в само значение.',
    'Тырнақша бос жол мен шеткі бос орынды көруге көмектеседі; ол мәннің бөлігі емес.',
    'Quotation marks make empty strings and edge spaces visible; they are not part of the value.')+'</p>':''))+
   module.tasks.map(task=>card(stageLabel(task)+'<h2>'+txt(task.title)+'</h2>'+tr(task.prompt)+
    (passed(task)?'<p class="quiet">'+doneName()+'</p>':'')+link(taskPath(task.id,handoff),task.independent?
     ui('Решать самостоятельно','Өз бетімен шешу','Solve independently'):ui('Открыть редактор','Редакторды ашу','Open editor')))).join('')+(handoff?'':nextModule());
 }
 function taskPage(task,handoff=false){
  if(teamwork)return '<section data-sql-task="'+esc(task.id)+'" data-teamwork-task>'+head(txt(task.title),practiceName())+
   tabRow('practice')+(handoff?handoffNotice():'')+card(stageLabel(task)+tr(task.prompt)+'<pre><code>'+esc(task.diagram)+'</code></pre>'+
   '<p>'+link(practicePath(handoff),practiceName(),true)+'</p>')+teamworkPractice.render(task)+'</section>';
  if(git)return '<section data-sql-task="'+esc(task.id)+'">'+head(txt(task.title),practiceName())+
   tabRow('practice')+(handoff?handoffNotice():'')+card(tr(task.prompt)+'<pre><code>'+esc(task.diagram)+'</code></pre>'+
   (task.fixtures?'<h2>'+ui('Исходные данные','Бастапқы деректер','Starting data')+'</h2><pre><code>'+
    esc(task.fixtures.replaceAll('; ','\n'))+'</code></pre>':'')+
   (task.hints.length?'<details class="plain-explanation"><summary>'+ui('Подсказка','Көмек','Hint')+'</summary>'+task.hints.map(tr).join('')+'</details>':'')+
   '<p>'+link(practicePath(handoff),practiceName(),true)+'</p>')+gitPractice.render(task)+'</section>';
  if(task.kind==='schema')return '<section data-sql-task="'+esc(task.id)+'">'+head(txt(task.title),practiceName())+
   '<p>'+link(practicePath(handoff),ui('← К задачам','← Есептерге','← Back to exercises'),true)+'</p>'+(handoff?handoffNotice():'')+
   card(stageLabel(task)+'<h2>'+ui('Условие','Шарт','Problem')+'</h2>'+tr(task.prompt)+'<pre><code>'+esc(task.diagram)+'</code></pre>')+
   (crud&&task.simulation==='crud'?crudPractice.render(task):schemaPractice.render(task))+'</section>';
  const s=getState(),draft=s.drafts[task.id]?.code??task.starter??'';
  return '<section data-sql-task="'+esc(task.id)+'">'+head(txt(task.title),task.independent?
   ui('Самостоятельная задача · без шаблона и подсказок','Дербес есеп · үлгі мен көмексіз','Independent exercise · no template or hints'):practiceName())+
   '<p>'+link(practicePath(handoff),ui('← К задачам','← Есептерге','← Back to exercises'),true)+'</p>'+(handoff?handoffNotice():'')+
   '<div class="sql-workspace">'+card(stageLabel(task)+'<h2>'+ui('Условие','Шарт','Problem')+'</h2>'+tr(task.prompt)+
    (grouping||subqueries?'<p>'+ui('Столбцы по порядку: ','Бағандардың реті: ','Columns in order: ')+
     '<strong>'+esc(task.columns.join(', '))+'</strong></p>'+joinTables(task.relations):aggregates?'<p>'+ui('Столбцы по порядку: ','Бағандардың реті: ','Columns in order: ')+
     '<strong>'+esc(task.columns.join(', '))+'</strong></p>'+aggregateData(task.relation):joins?joinTables(task.relations):table(fixtureColumns,module.fixture.rows,dataName()))+
    (task.expectedRows?.length?'<details class="plain-explanation"><summary>'+ui('Ожидаемый результат на учебных данных','Оқу деректеріндегі күтілетін нәтиже','Expected result on training data')+
     '</summary>'+table(task.columns,task.expectedRows,ui('Пример результата','Нәтиже үлгісі','Example result'))+'</details>':'')+
    (subqueries?subquerySelfCheck(task):'')+
    '<p class="quiet">'+(subqueries?ui(
     'Проверка учитывает имена и порядок столбцов. Отсортируй строки по первому выходному столбцу по возрастанию.',
     'Тексеріс баған атаулары мен ретін ескереді. Жолдарды нәтижедегі бірінші баған бойынша өсу ретімен сұрыпта.',
     'Checks use column names and order. Sort rows ascending by the first output column.'):aggregates?ui('Нужна одна строка даже при пустой выборке. Проверка сравнивает результаты на пяти наборах данных.',
     'Ешбір жол іріктелмесе де, бір қорытынды жол керек. Нәтиже бес деректер жиынында тексеріледі.',
     'Return one row even with empty input. Checks compare results across five datasets.'):task.order==='exact'&&grouping?ui(
     'Сверь имена столбцов и порядок строк. Если в условии указано, как разрешить равенство, задай дополнительный ключ ORDER BY.',
     'Баған атаулары мен жол ретін тексер. Шартта тең мәндердің реті айтылса, ORDER BY үшін қосымша кілт бер.',
     'Match the column names and row order. Add a tie-breaking ORDER BY key when the exercise specifies one.'):task.order==='exact'?ui('Важен порядок строк и столбцов. Для LIMIT и OFFSET здесь доступны целые числа от 0 до 32.',
     'Жолдар мен бағандардың реті маңызды. Мұндағы LIMIT пен OFFSET үшін 0–32 аралығындағы бүтін сандарды пайдалан.',
     'Row and column order matter. This editor accepts integers from 0 to 32 for LIMIT and OFFSET.'):
     ui('Порядок строк в этих заданиях не важен, но столбцы должны совпасть с условием.',
     'Бұл есептерде жол реті маңызды емес, бірақ бағандар шартқа сай болуы керек.',
     'Row order does not matter in these exercises. Keep the columns in the requested order.'))+'</p>')+
   card('<p class="section-label">PostgreSQL 18 · SQL</p>'+
    (!task.independent?(task.hints??[]).map((hint,i)=>'<details class="plain-explanation"><summary>'+
      ui('Подсказка ','Көмек ','Hint ')+(i+1)+'</summary>'+tr(hint)+'</details>').join(''):'')+
    (subqueries?subqueryEditorScope():grouping?'<details class="plain-explanation"><summary>'+ui('Границы редактора','Редактор шекарасы','Editor scope')+'</summary><p>'+ui(
     'Один SELECT с GROUP BY, HAVING, WHERE или ORDER BY; доступны COUNT, SUM, AVG, MIN и MAX, простой JOIN или LEFT JOIN по ключам. Для дат используй готовый month_start. FILTER и CASE можно изучить в необязательном примере для PostgreSQL, но редактор их не выполняет.',
     'Бір SELECT ішінде GROUP BY, HAVING, WHERE не ORDER BY қолдан. COUNT, SUM, AVG, MIN, MAX және кілттер бойынша JOIN немесе LEFT JOIN бар. Ай үшін дайын month_start өрісін ал. FILTER және CASE қосымша PostgreSQL мысалында бар, бірақ редакторда орындалмайды.',
     'Use one SELECT with GROUP BY, HAVING, WHERE or ORDER BY. COUNT, SUM, AVG, MIN and MAX and key-based INNER or LEFT JOIN are supported. Use the supplied month_start for months. FILTER and CASE are for the optional native example, not this editor.')+
     '</p></details>':aggregates?'<details class="plain-explanation"><summary>'+ui('Границы редактора','Редактор шекарасы','Editor scope')+'</summary><p>'+ui(
     'Один SELECT к одной учебной таблице, до шести агрегатов: COUNT, SUM, AVG, MIN, MAX. Доступны DISTINCT, алиасы и ROUND над агрегатом с точностью от 0 до 2. В WHERE сравнивай поле с числом или текстом, используй IS NULL, IS NOT NULL, AND, OR и скобки. Другие формы SQL здесь не выполняются.',
     'Бір оқу кестесіне бір SELECT, алты агрегатқа дейін: COUNT, SUM, AVG, MIN, MAX. DISTINCT, алиастар және агрегатқа ROUND (0–2 таңба) қолдануға болады. WHERE ішінде өрісті санмен не мәтінмен салыстыр, IS NULL, IS NOT NULL, AND, OR мен жақшаларды қолдан. SQL-дің өзге нұсқалары мұнда орындалмайды.',
     'One SELECT on one training table with up to six aggregates: COUNT, SUM, AVG, MIN, MAX. Use DISTINCT, aliases or ROUND on an aggregate with 0–2 decimal places. WHERE supports column-to-literal comparisons, IS NULL, IS NOT NULL, AND, OR and parentheses. Other SQL forms do not run here.')+
     '</p></details>':joins?'<details class="plain-explanation"><summary>'+ui('Границы JOIN-редактора','JOIN редакторының шекарасы','JOIN editor scope')+
     '</summary><p>'+ui(
      'Редактор принимает один SELECT с явными столбцами, до трёх экземпляров таблиц и два соединения. Для JOIN нужен ON с равенством между таблицами; в ON доступны условия через AND, в WHERE также OR и IS NULL. CROSS работает только с channels и slots. Подзапросы, USING, NATURAL и DISTINCT вместе с ORDER BY здесь недоступны.',
      'Редактор айқын бағандары бар бір SELECT, үш кесте данасына және екі біріктіруге дейін қабылдайды. JOIN үшін кестеаралық теңдігі бар ON қажет; ON ішінде AND, WHERE-де OR және IS NULL да бар. CROSS тек channels және slots үшін. Ішкі сұраныс, USING, NATURAL және DISTINCT пен ORDER BY бірге қолжетімсіз.',
      'Use one SELECT with explicit columns, up to three table instances, and at most two joins. ON needs an equality linking tables; use AND in ON, and OR or IS NULL in WHERE. CROSS is only for channels and slots. Subqueries, USING, NATURAL, and combining DISTINCT with ORDER BY are not supported here.')+
     '</p></details>':module.fixture.name==='operations'?'<details class="plain-explanation"><summary>'+ui('Границы редактора','Редактор шекарасы','Editor scope')+'</summary><p>'+ui(
     'Здесь работает один SELECT к operations: выражения из уроков, CAST с ограниченным набором типов, простые сравнения в WHERE с AND/OR и ORDER BY id. SUBSTRING принимает три аргумента, единица начала с 1; DATE_TRUNC поддерживает day и month. Текущие часы, интервалы и часовые пояса в редакторе не исполняются.',
     'Мұнда operations кестесіне бір SELECT орындалады: сабақтағы өрнектер, шектеулі түрлермен CAST, WHERE-дегі AND/OR арқылы жай салыстырулар және ORDER BY id. SUBSTRING үш аргумент алады, бастау орны 1-ден; DATE_TRUNC day және month қабылдайды. Ағымдағы уақыт, интервал және белдеу редакторда орындалмайды.',
     'Use one SELECT on operations: the lesson expressions, CAST with a limited type list, simple WHERE comparisons with AND/OR, and ORDER BY id. SUBSTRING takes three arguments with a one-based start; DATE_TRUNC accepts day and month. The live clock, intervals and time zones do not run in this editor.')+'</p></details>':'')+
    '<label for="sql-code">'+ui('Твой запрос','Сұранысың','Your query')+'</label>'+
    '<textarea class="sql-editor" maxlength="'+(subqueries?1800:2000)+'" rows="9" id="sql-code" spellcheck="false" autocomplete="off" autocapitalize="none">'+esc(draft)+'</textarea>'+
    '<div class="progress-actions"><button type="button" class="secondary" id="sql-run">'+ui('Запустить','Орындау','Run')+'</button>'+
    '<button type="button" class="primary" id="sql-check">'+ui('Проверить','Тексеру','Check')+'</button></div>'+
    '<section id="sql-result" aria-live="polite"></section>')+'</div></section>';
 }
 function resultHtml(task,result,handoff=false){
  const s=getState(),draft=s.drafts[task.id]?.code??task.starter??'';
  if(!result||result.code!==draft)return '<p class="quiet">'+(passed(task)?ui('Предыдущий зачёт сохранён.','Алдыңғы нәтиже сақталды.','Previous credit is saved.')+
   ' '+ui('Этот запрос ещё не проверен.','Бұл сұраныс әлі тексерілген жоқ.','This query has not been checked.'):
   ui('Здесь будет результат.','Нәтиже осында шығады.','Results will appear here.'))+'</p>';
  if(result.status==='ok')return table(result.columns,result.rows,ui('Результат запроса','Сұраныс нәтижесі','Query result'));
  if(result.status==='passed'){
   const next=module.tasks.find(t=>t.id!==task.id&&!passed(t));
   return '<div class="grader-card success"><h3>'+doneName()+'</h3>'+
    '<p>'+ui('Проверок пройдено: ','Сәтті тексерулер: ','Checks passed: ')+esc(result.count??1)+'</p>'+(grouping&&task.discussion?'<div data-sql-grouping-discussion>'+tr(task.discussion)+'</div>':'')+
    link(next?taskPath(next.id,handoff):handoff?practicePath(true):page('checkpoint'),next?ui('Следующая задача','Келесі есеп','Next exercise'):
     handoff?practiceName():checkpointName())+'</div>'+(next||handoff?'':nextModule());
  }
  const reasons={
   ...(subqueries?{ungraded_union_all:ui(
    'UNION ALL здесь нужен для опыта с повторами. Нажми «Запустить», чтобы увидеть их. Для зачёта отправь вариант с одним вхождением каждого номера.',
    'UNION ALL мұнда қайталауларды көру үшін керек. Нәтижені «Орындау» арқылы көр. Есепті тапсыру үшін әр нөмір бір рет шығатын нұсқаны жібер.',
    'UNION ALL is for observing duplicates. Use Run to see them. For credit, submit the version that returns each ID once.')}:{}),
   unsupported_clause:ui('Конструкция доступна в PostgreSQL, но не поддерживается редактором этой задачи. Запрос не выполнен; корректность всего запроса не проверена.',
    'Бұл құрылым PostgreSQL-де бар, бірақ осы есептің редакторы оны қолдамайды. Сұраныс орындалған жоқ; толық сұраныстың дұрыстығы тексерілмеді.',
    'PostgreSQL supports this clause, but this exercise’s editor does not. The query was not run, so its overall validity was not checked.'),
   unclosed_quote:ui('Не закрыта кавычка. Проверь начало и конец строки или имени в кавычках.',
    'Тырнақша жабылмаған. Мәтіннің немесе тырнақшадағы атаудың басы мен соңын тексер.',
    'A quotation mark is not closed. Check the start and end of the string or quoted name.'),
   unclosed_comment:ui('Не закрыт комментарий. После /* нужен закрывающий */.',
    'Түсініктеме жабылмаған. /* белгісінен кейін жабатын */ белгісі керек.',
    'A comment is not closed. Close /* with */.')
  };
  if(Object.hasOwn(reasons,result.reason))return '<p class="quiet">'+reasons[result.reason]+'</p>';
  const messages={
   incorrect:subqueries?ui(
    'Сверь имена столбцов и их порядок, сортировку по первому столбцу, повторы и обработку NULL. Скрытые данные не показываются.',
    'Баған атаулары мен ретін, бірінші баған бойынша сұрыптауды, қайталауларды және NULL өңделуін тексер. Жасырын деректер көрсетілмейді.',
    'Check column names and order, ascending order by the first column, duplicates and NULL handling. Hidden data is not displayed.'):grouping?ui('Проверь ключи групп, фильтры WHERE и HAVING, повторы после JOIN и порядок из условия.',
    'Топтау кілттерін, WHERE мен HAVING сүзгілерін, JOIN кейінгі қайталануды және шарттағы ретті тексер.',
    'Check grouping keys, WHERE and HAVING filters, repeated rows after JOIN and the requested order.'):aggregates?ui('Сверь имена и порядок столбцов, фильтр, повторы, NULL и округление. На других данных результат может отличаться.',
    'Баған атаулары мен ретін, сүзгіні, қайталануды, NULL мен дөңгелектеуді тексер. Өзге деректерде нәтиже басқа болуы мүмкін.',
    'Check column aliases and order, filters, duplicates, NULL and rounding. Other datasets may reveal a difference.'):joins?ui('Результат не совпал. Проверь пары ключей, сторону с NULL, расположение фильтра и повторы строк. Скрытые данные не показываются.',
    'Нәтиже сәйкес келмеді. Кілт жұптарын, NULL жағын, сүзгінің орнын және жол қайталануын тексер. Жасырын дерек көрсетілмейді.',
    'The result differs. Check key pairs, the NULL-padded side, filter placement and repeated rows. Hidden data is not displayed.'):
    task.order==='exact'?ui('Результат не совпал. Проверь ORDER BY, порядок строк и столбцов и, если нужна страница, LIMIT и OFFSET. Скрытые данные не показываются.',
    'Нәтиже сәйкес келмеді. ORDER BY бөлігін, жолдар мен бағандардың ретін, ал бет керек болса, LIMIT пен OFFSET мәндерін тексер. Жасырын деректер көрсетілмейді.',
    'The result differs. Check ORDER BY, row and column order, and LIMIT and OFFSET if a page is requested. Hidden data is not displayed.'):
    module.id==='postgresql-functions'?ui(
     'Результат не совпал. Проверь имена и порядок столбцов, правила для пропусков и, если в условии указан тип, тип результата. Скрытые данные не показываются.',
     'Нәтиже сәйкес келмеді. Баған атаулары мен ретін, жоқ мәндер ережесін және шартта түр көрсетілсе, нәтиже түрін тексер. Жасырын деректер көрсетілмейді.',
     'The result differs. Check the column names and order, the rules for missing values, and the result type if the task names one. Hidden data is not displayed.'):
    ui('Результат не совпал. Сверь порядок столбцов и условия отбора. Скрытые данные не показываются.',
    'Нәтиже сәйкес келмеді. Бағандардың ретін және іріктеу шартын тексер. Жасырын деректер көрсетілмейді.',
    'The result differs. Check the selected columns and filter conditions. Hidden data is not displayed.'),
   invalid:subqueries?ui(
    'Редактор не поддерживает эту форму запроса. Это не оценка SQL в PostgreSQL. Сверь границы редактора или попробуй необязательную локальную самопроверку.',
    'Редактор бұл сұрау пішімін қолдамайды. Бұл PostgreSQL-дегі SQL-дің дұрыстығын бағалау емес. Редактор шекарасын қара немесе жергілікті қосымша тексеруді қолдан.',
    'This editor does not support that query form. It has not evaluated your SQL in PostgreSQL. Check the editor scope or try the optional local self-check.'):grouping?ui('Используй один учебный SELECT. Сверь поля, агрегаты и поддерживаемые условия в границах редактора.',
    'Бір оқу SELECT қолдан. Өрістерді, агрегаттарды және қолдау көрсетілетін шарттарды редактор шекарасынан қара.',
    'Use one supported SELECT. Check the fields, aggregates and predicates against the editor scope.'):aggregates?ui('Нужен один SELECT с агрегатами по одной таблице. Проверь типы полей и границы редактора.',
    'Бір кесте бойынша агрегаттары бар бір SELECT керек. Өріс түрлері мен редактор шекарасын тексер.',
    'Use one aggregate SELECT on one table. Check field types and the editor scope.'):joins?ui('Используй один учебный SELECT. Для ON свяжи две таблицы по ключам; сверь границы JOIN-редактора.',
    'Бір оқу SELECT қолдан. ON ішінде екі кестені кілтпен байланыстыр; JOIN редакторының шекарасын тексер.',
    'Use one supported SELECT. In ON, link two table instances by their keys; check JOIN editor scope.'):
    module.id==='postgresql-functions'?ui('Используй один учебный SELECT к operations. Сверь типы аргументов и открывающийся список «Границы редактора».',
    'operations үшін бір оқу SELECT жаз. Аргумент түрлері мен «Редактор шекарасы» бөлімін тексер.',
    'Use one supported SELECT on operations. Check argument types and the Editor scope panel.'):
    module.id==='postgresql-sorting'?ui('Напиши один SELECT к clients. Для LIMIT и OFFSET укажи целые числа от 0 до 32.',
    'clients кестесіне бір SELECT жаз. LIMIT пен OFFSET үшін 0–32 аралығындағы бүтін сандарды көрсет.',
    'Enter one SELECT against clients. Use integers from 0 to 32 for LIMIT and OFFSET.'):
    module.id==='postgresql-filter'?ui('Напиши один SELECT к clients. В WHERE сравнивай подходящие типы: id с числами, name и city с текстом.',
    'clients кестесіне бір SELECT жаз. WHERE ішінде сәйкес түрлерді салыстыр: id — санмен, name мен city — мәтінмен.',
    'Enter one SELECT against clients. Match types in WHERE: id with numbers, name and city with text.'):
    module.id==='postgresql-select'?ui('Введи один SELECT к clients. Сверь поля и вычисления: делить на ноль нельзя, результат должен помещаться в integer.',
    'clients кестесіне бір SELECT жаз. Өрістер мен есептеуді тексер: нөлге бөлуге болмайды, нәтиже integer түрінің ауқымына сыюы керек.',
    'Enter one SELECT against clients. Check the fields and arithmetic: no division by zero, and the result must fit an integer.'):
    ui('Введи один SELECT для clients. Редактор принимает только формы запросов, разобранные в этом модуле.',
    'clients үшін бір SELECT жаз. Редактор осы модульде талданған сұраныс пішіндерін ғана қабылдайды.',
    'Enter one SELECT for clients. This editor supports only the forms taught in this module.'),
   syntax_error:subqueries?ui(
    'Редактор не разобрал запрос. Проверь скобки, псевдонимы и порядок частей. Если форма выходит за границы редактора, проверь её в своём PostgreSQL.',
    'Редактор сұрауды талдай алмады. Жақшаларды, бүркеншік атауларды және бөліктер ретін тексер. Пішім редактор шекарасынан асса, өз PostgreSQL ортаңда тексер.',
    'The editor could not parse the query. Check parentheses, aliases and clause order. If the form is outside the editor scope, try it in your own PostgreSQL.'):grouping?ui('Сверь порядок SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY и имена выходных столбцов.',
    'SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY ретін және нәтиже бағандарының атауларын тексер.',
    'Check the clause order: SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY. Also check output aliases.'):aggregates?ui('Сверь скобки, алиасы, FROM и WHERE. Редактор поддерживает часть SQL из уроков.',
    'Жақшаларды, алиастарды, FROM және WHERE бөліктерін тексер. Редактор сабақтағы SQL пішіндерінің бір бөлігін қолдайды.',
    'Check parentheses, aliases, FROM and WHERE. The editor supports a subset of the SQL in these lessons.'):joins?ui('Сверь алиасы и порядок SELECT, FROM, JOIN … ON и WHERE. Некоторые корректные в PostgreSQL формы в тренажёре не выполняются.',
    'Алиастарды және SELECT, FROM, JOIN … ON, WHERE ретін салыстыр. PostgreSQL-дегі кейбір жарамды пішіндер жаттықтырғышта орындалмайды.',
    'Check aliases and the order of SELECT, FROM, JOIN … ON and WHERE. Some forms valid in PostgreSQL do not run in this editor.'):
    module.id==='postgresql-functions'?ui('Сверь список выражений, скобки, псевдонимы и FROM operations с примером урока.',
    'Өрнектер тізімін, жақшаларды, бүркеншік атаулар мен FROM operations бөлігін сабақ мысалымен салыстыр.',
    'Compare the expression list, parentheses, aliases, and FROM operations with the lesson example.'):
    module.id==='postgresql-sorting'?ui('Проверь FROM clients, ключи ORDER BY без имени таблицы и место LIMIT и OFFSET.',
    'FROM clients бөлігін, кесте атауы жазылмаған ORDER BY кілттерін және LIMIT пен OFFSET орнын тексер.',
    'Check FROM clients, unqualified ORDER BY keys, and the position of LIMIT and OFFSET.'):
    module.id==='postgresql-filter'?ui('Проверь FROM clients, условие после WHERE, кавычки и скобки.',
    'FROM clients бөлігін, WHERE-ден кейінгі шартты, тырнақша мен жақшаны тексер.',
    'Check FROM clients, the predicate after WHERE, quotation marks, and parentheses.'):
    module.id==='postgresql-select'?ui('Проверь список после SELECT, запятые и FROM clients по примеру.',
    'SELECT соңындағы тізімді, үтірлерді және FROM clients бөлігін мысалмен тексер.',
    'Compare the SELECT list, commas and FROM clients with the example.'):
    ui('Не удалось выполнить запрос. Сверь SELECT, FROM и условие по примеру.', 'Сұраныс орындалмады. SELECT, FROM және шартты мысалмен салыстыр.',
    'Could not run the query. Compare SELECT, FROM, and the condition with the example.'),
   timeout:ui('Проверка заняла слишком много времени. Повтори запрос.', 'Тексеру тым ұзаққа созылды. Сұранысты қайтала.', 'The check took too long. Try again.'),
   busy:ui('Идёт другая SQL-проверка. Повтори через несколько секунд.', 'Басқа SQL тексеруі жүріп жатыр. Бірнеше секундтан кейін қайтала.', 'A SQL check is already running. Try again in a few seconds.'),
   unavailable:ui('PostgreSQL 18 недоступен. Запусти Docker и выполни node scripts/pull-postgres.mjs в папке проекта. Теория и тест продолжат работать.',
    'PostgreSQL 18 қолжетімсіз. Docker-ді іске қосып, жоба бумасында node scripts/pull-postgres.mjs пәрменін орында. Теория мен тест жұмыс істейді.',
    'PostgreSQL 18 is unavailable. Start Docker and run node scripts/pull-postgres.mjs in the project folder. Lessons and quizzes still work.'),
   failed:ui('Нет ответа от локального сервера.', 'Жергілікті сервер жауап бермеді.', 'No response from the local server.')
  };
  const before=result.status==='syntax_error'?ui('Редактор не распознал форму запроса. Корректность в PostgreSQL не проверялась. ',
   'Редактор сұраныс пішінін танымады. PostgreSQL-де дұрыстығы тексерілген жоқ. ',
   'The editor did not recognize this query form. Validity in PostgreSQL was not checked. '):
   result.status==='invalid'?ui('Редактор не принял запрос. Возможна ошибка или ограничение этой задачи. ',
    'Редактор сұранысты қабылдамады. Қате болуы мүмкін немесе бұл есептің шектеуі болуы мүмкін. ',
    'The editor rejected the query. It may be an error or a limit of this exercise. '):'';
  return '<p class="quiet">'+before+(Object.hasOwn(messages,result.status)?messages[result.status]:messages.failed)+'</p>';
 }
 function bindTask(task,handoff=false){
  const code=$('#sql-code'),result=$('#sql-result'),run=$('#sql-run'),check=$('#sql-check');
  if(!code||!result||!run||!check)return;
  const show=()=>{result.innerHTML=resultHtml(task,getState().output[task.id],handoff);bindAdvance(result);};
  const save=()=>{getState().drafts[task.id]={code:code.value,input:''};persist();};
  let busy=false;
  code.addEventListener('input',()=>{save();if(!busy)show();});
  code.addEventListener('keydown',event=>{
   if((event.ctrlKey||event.metaKey)&&event.key==='Enter'){event.preventDefault();(event.shiftKey?check:run).click();}
  });
  show();
  for(const [mode,button] of [['run',run],['check',check]])button.addEventListener('click',async()=>{
   if(busy)return;
   const query=code.value,origin=location.hash,s=getState(),portfolioMarker=s.progress;
   save();
   if(!query.trim()){result.innerHTML=resultHtml(task,{status:'invalid',code:query},handoff);return;}
   busy=true;run.disabled=check.disabled=true;
   result.textContent=ui('PostgreSQL выполняет запрос…','PostgreSQL сұранысты орындап жатыр…','PostgreSQL is running the query…');
   let reply;
   try{
    const response=await fetch('/api/sql/'+mode,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query,task:task.id})});
    reply=await response.json();
   }catch{reply={status:'failed'};}
   // A confirmed backup restore replaces this scope. A late response must not re-credit that restored record.
   if(getState().progress===portfolioMarker){
    s.output[task.id]={...reply,code:query};
    if(mode==='check'&&reply.status==='passed'){
     const p=progress();if(!p.passedTasks.includes(task.id))p.passedTasks.push(task.id);refreshRail();
    }
    persist();
   }
   busy=false;
   if(visibleDuring(origin)&&$('#sql-code')===code){run.disabled=check.disabled=false;show();}
  });
 }

 function questionBy(id){return module.checkpoint.find(q=>q.id===id);}
 function resetQuiz(){
  retainLegacyMisses?.(getState(),module);
  const initial=module.checkpoint.map(q=>q.id);
  const order=Object.fromEntries(module.checkpoint.map(q=>[q.id,shuffleOptions(q)]));
  const z={initial,list:[...initial],index:0,pick:null,answers:{},order,stage:0,done:false,revision:marker};
  getState().quiz[dbId]=z;persist();
  return z;
 }
 function quizAttempt(){
  const z=getState().quiz[dbId],ids=module.checkpoint.map(q=>q.id);
  return z?.revision===marker&&z.initial?.length===ids.length&&ids.every((id,i)=>z.initial[i]===id)&&
   Array.isArray(z.list)&&z.list.every(questionBy)?z:resetQuiz();
 }
 function quizPage(){
  const z=quizAttempt(),q=questionBy(z.list[z.index]);
  const top=head(checkpointName(),ui('Ответь правильно минимум на 75% с первой попытки, затем исправь ошибки.',
   'Алғашқы әрекетте кемінде 75%-ына дұрыс жауап бер, содан кейін қателерді түзет.',
   'Get at least 75% right on the first pass, then correct your mistakes.'))+tabRow('checkpoint');
  const reviewLink=reviewPath?link(reviewPath,ui('К повторению SQL','SQL тақырыптарын қайталауға','Go to SQL review'),true):'';
  if(z.done||!q){
   const passedNow=attemptPassed(z),credit=saved()?.quizPassed===true;
   const result=passedNow?doneName():ui('Эта попытка не зачтена','Бұл әрекет есепке алынбады','This attempt did not pass');
   const earlier=!passedNow&&credit?'<p>'+ui('Ранее полученный зачёт по контролю знаний сохранён.',
    'Білімді тексерудің бұрынғы нәтижесі сақталды.','Your earlier checkpoint credit is still valid.')+'</p>':'';
   const score=(z.first??0)+' / '+z.initial.length;
   const threshold=!passedNow?' · '+ui('Нужно минимум ','Кемінде ','Minimum required: ')+requiredFirst(z.initial.length):'';
   return top+card('<div data-sql-attempt-result="'+(passedNow?'passed':'failed')+'"><h2>'+result+'</h2>'+
    '<p>'+ui('С первого прохода: ','Алғашқы айналым: ','First pass: ')+score+threshold+'</p>'+earlier+'</div>'+
    checkInfo(false)+'<div class="progress-actions"><button class="secondary" type="button" id="sql-restart-quiz">'+
    ui('Новая попытка','Жаңа әрекет','Try again')+'</button>'+link(root,homeName())+reviewLink+'</div>')+nextModule();
  }
  return top+'<section class="card quiz-card" data-sql-checkpoint><p class="section-label">'+
   (z.stage?ui('Повтор ошибок','Қателерді қайталау','Retry missed questions'):checkpointName())+' · '+(z.index+1)+' / '+z.list.length+
   '</p>'+choices(q,z.pick,false,z.order?.[q.id])+(z.pick==null?'':'<button class="primary" type="button" id="sql-next-answer">'+ui('Далее','Келесі','Next')+'</button>')+'</section>';
 }
 function bindQuiz(){
  $('#sql-restart-quiz')?.addEventListener('click',()=>{resetQuiz();render();main.querySelector('[data-sql-answer]')?.focus();});
  const z=getState().quiz[dbId],q=questionBy(z?.list[z.index]);
  if(!z||!q)return;
  for(const b of main.querySelectorAll('[data-sql-answer]'))b.addEventListener('click',()=>{
   if(z.pick!=null)return;
   const pick=Number(b.dataset.sqlAnswer);
   z.pick=pick;z.answers[q.id]=pick===q.answer;
   if(z.answers[q.id])delete getState().queue[q.id];else{
    getState().queue[q.id]=true;
    scheduleMistake?.(getState(),q.id,dbId);
   }
   persist();render();$('#sql-next-answer')?.focus();
  });
  $('#sql-next-answer')?.addEventListener('click',()=>{
   if(z.pick==null)return;
   z.index++;z.pick=null;
   if(z.index>=z.list.length){
    if(!z.stage){
     z.firstAnswers={...z.answers};
     z.first=z.initial.filter(id=>z.firstAnswers[id]).length;
    }
    const missed=z.initial.filter(id=>!z.answers[id]);
    if(missed.length){z.stage=1;z.index=0;z.list=missed;}
    else{
     z.done=true;
     if(attemptPassed(z)){
      const p=progress();
      p.checkpointPercent=Math.round(z.first/z.initial.length*100);
      p.quizPassed=true;p.checkpointRevision=marker;
     }
    }
   }
   persist();render();main.querySelector('[data-sql-answer],#sql-restart-quiz')?.focus();
  });
 }
 function sources(){
  return head(sourceName(),ui('По этим материалам сверена теория. Примеры и задания составлены для нашего учебного проекта.',
   'Теория осы дереккөздермен тексерілді. Мысалдар мен есептер осы оқу жобасына арнайы жасалды.',
   'These references were used to verify the theory. The examples and exercises were written for this course.'))+tabRow('sources')+
   '<div class="sources-list">'+module.sources.map(source=>
    card('<h2><a href="'+esc(source.url)+'" target="_blank" rel="noopener noreferrer">'+txt(source.title)+'</a></h2>'+tr(source.relevance))).join('')+'</div>';
 }
 function resumeWork(path){
  const lesson=module.lessons.find(l=>!read(l)&&lessonPath(l.id)===path);
  const task=module.tasks.find(t=>(git&&t.optional||!passed(t))&&taskPath(t.id)===path);
  if(lesson)return lessonPath(lesson.id);
  if(task)return taskPath(task.id);
  if(path===page('checkpoint')&&!saved()?.quizPassed)return path;
  const nextLesson=module.lessons.find(l=>!read(l));
  const nextTask=requiredTasks.find(t=>!passed(t));
  return nextLesson?lessonPath(nextLesson.id):nextTask?taskPath(nextTask.id):page('checkpoint');
 }
 function courseRow(section){
  const practice=section==='practice';
  const title=number+' · '+txt(module.title);
  return card('<h2>'+(practice?title:'<a href="#'+root+'">'+title+'</a>')+'</h2>'+
   (done()?'<p class="completion">'+doneName()+'</p>':'')+checkInfo()+
   (practice?link(page('practice'),practiceName(),true):''));
 }
 const schemaOptions={main,getState,persist,ui,txt,inline,passed,
  award(task){
   const draft=progress();
   if(!draft.passedTasks.includes(task.id)){draft.passedTasks.push(task.id);refreshRail();}
  },
  after(task,handoff){
   const remaining=requiredTasks.find(other=>other.id!==task.id&&!passed(other));
   const path=remaining?taskPath(remaining.id,handoff):handoff?practicePath(true):page('checkpoint');
   const label=remaining?ui('Следующая задача','Келесі есеп','Next exercise'):handoff?practiceName():checkpointName();
   return link(path,label);
  }
 };
 const gitPractice=git?makeAdvancedGitPractice(schemaOptions):null;
 const teamworkPractice=teamwork?makeTeamworkPractice(schemaOptions):null;
 const transactionExamples=transactions?makeTransactionExamples({
  ui,model:{simulate:simulateTransfer,schedule:transferSchedule},view:renderSqlSimulation,stateLabels:transactionStates
 }):null;
 const schemaPractice=makeSchemaPractice({...schemaOptions,comparison:transactionExamples?.show,indexes});
 const crudPractice=crud?makeCrudPractice({...schemaOptions,
  model:{preview:previewCrud,compare:compareCrud},view:renderSqlSimulation,columns:crudColumns,labels:module.labels
 }):null;
 function open(route){
  const view=route.sql.view,id=route.sql.id;
  const lesson=view==='lesson'?lessonBy(id):undefined,task=view==='task'?taskBy(id):undefined;
  const s=getState();
  if(ownsResume(route.path)&&s.resume!==route.path){s.resume=route.path;persist();}
  const handoff=Boolean(route.sql.viaTransition&&next&&(module.tasks.length||workshop));
  if(lesson){main.innerHTML=lessonPage(lesson);bindLesson(lesson);return;}
  if(task){
   main.innerHTML=taskPage(task,handoff);
   if(teamwork)teamworkPractice.bind(task,handoff);
   else if(git)gitPractice.bind(task,handoff);
   else if(crud&&task.simulation==='crud')crudPractice.bind(task,handoff);
   else if(task.kind==='schema')schemaPractice.bind(task,handoff);
   else bindTask(task,handoff);
   return;
  }
  if(view==='practice'){main.innerHTML=practicePage(handoff);bindAdvance(main);if(workshop)bindWorkshop();return;}
  if(view==='sources'){main.innerHTML=sources();return;}
  if(view==='checkpoint'){main.innerHTML=quizPage();bindAdvance(main);bindQuiz();return;}
  main.innerHTML=overview();bindAdvance(main);
 }
 function rail(expanded){
  const at=(path,here=location.hash==='#'+path?'page':null)=>'<a href="#'+path+'"'+(here?' aria-current="'+here+'"':'')+'>';
  return '<section class="sql-rail-module">'+at(root)+'<strong>'+number+' · '+txt(module.title)+'</strong></a>'+
   (expanded?'<ol class="rail-lessons">'+module.lessons.map(lesson=>'<li>'+at(lessonPath(lesson.id))+
    (read(lesson)?'<span aria-hidden="true">✓ </span>':'')+txt(lesson.title)+'</a></li>').join('')+'</ol>'+
   at(page('practice'),location.hash==='#'+practicePath(true)||location.hash.startsWith('#'+root+'/task/')?'location':undefined)+practiceName()+'</a>'+at(page('checkpoint'))+checkpointName()+'</a>'+at(page('sources'))+sourceName()+'</a>':'')+'</section>';
 }
 function ownsResume(path){
  return path===root||module.lessons.some(l=>lessonPath(l.id)===path)||module.tasks.some(t=>taskPath(t.id)===path)||
   ['practice','checkpoint','sources'].some(v=>page(v)===path);
 }
 function overviewMetrics(){
  return {status:'available',complete:done(),lessons:module.lessons.map(lesson=>({read:read(lesson)})),
   tasks:module.tasks.map(task=>({kind:task.kind??'sql',optional:task.optional,done:passed(task)}))};
 }
 return {open,rail,ownsResume,done,resumeWork,overviewMetrics,courseRow,practicePath:page('practice')};
}
