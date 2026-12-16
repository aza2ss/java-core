import * as runtime from './course-runtime.mjs';
import {backupText, parseBackup, MAX_BACKUP_BYTES} from './src/progress/backup.mjs';
import {examLength, minOverall, minPerDomain, sampleExam, validExamSample, scoreExam, focusQuestions} from './src/assessments/attempt.mjs';
import {reviewAfter, reviewDue} from './src/assessments/schedule.mjs';
import {trackCredit,moduleCheckpoint,minCheckpoint} from './src/progress/mastery-state.mjs';
import {curriculum} from './content/level-0/curriculum.mjs';
import {glossary} from './content/level-0/glossary.mjs';
import {studyLesson,bindStudy} from './src/components/study.mjs';
import {readinessView} from './src/components/readiness.mjs';
import {renderGitSimulator,bindGitSimulator,gitSimulationComplete,gitSimulationProgress} from './content/level-0/git-simulator.mjs';
import {renderBankingProject,bindBankingProject} from './content/level-0/banking-project.mjs';
import * as workbookData from './workbook.mjs';
import * as englishWorkbookData from './english-workbook.mjs';
import {englishUI} from './english-ui.mjs';
import {readingByModule} from './reading-runtime.mjs';
import {readingDepth} from './reading-depth-runtime.mjs';
import {setupGuide} from './setup-guide.mjs';
import {studyTools} from './content/level-0/study-tools.mjs';
import {extensionLessons} from './content/extension/lessons.mjs';
import {FINAL_REVISION, creditForTask, passesFinalLevel} from './mastery.mjs';
const {modules,finalTask,projectIdeas,examQuestions,questionBank,finalDrills,extrasPractice,extensionPractice}=runtime;
const finalPractice=runtime.finalPractice??[];
const {workbook}=workbookData,{englishWorkbook}=englishWorkbookData;
import {retryQuestions} from './learning.mjs';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const storageKey='java-core-v1';
const fresh=()=>({lang:'ru',progress:{},drafts:{},queue:{},firsts:{},quiz:{},finalQuiz:false,projectPassed:false,output:{},last:'start',resume:'',optionalPassed:[],contractPassed:{},examTasks:{},extension:{},review:{},lessonChecks:{},seenQuestions:{},banking:{drafts:{},passed:[]},gitSimulation:{actions:[]},independentPassed:[]});
let saved={}, storageProblem='';
try{
 saved=JSON.parse(localStorage.getItem(storageKey)||'{}');
 if(!saved||typeof saved!=='object'||Array.isArray(saved))throw new Error('invalid_state');
}catch{saved={};storageProblem='unreadable';}
let state={...fresh(),...saved};
function persist(next=state,force=false){
 if(storageProblem==='unreadable'&&!force){showStorageWarning();return false;}
 try{localStorage.setItem(storageKey,JSON.stringify(next));storageProblem='';showStorageWarning();return true;}
 catch{if(storageProblem!=='unreadable')storageProblem='unavailable';showStorageWarning();return false;}
}
const l=(ru,kk,en)=>state.lang==='kk'?kk:state.lang==='en'?(en??englishUI[ru]??ru):ru;
const learningModule=path=>modules.find(m=>m.id===path||path==='quiz/'+m.id||m.tasks.some(t=>path==='task/'+t.id));
const txt=x=>esc(x?.[state.lang]??x?.ru??'');
const ui=(r,k,e)=>esc(l(r,k,e));
function showStorageWarning(){
 const node=$('#storage-warning');if(!node)return;
 node.hidden=!storageProblem;
 node.textContent=storageProblem==='unreadable'?
  l('Сохранённые данные не читаются. Сайт не будет их перезаписывать. Импортируй копию через раздел «Прогресс».','Сақталған деректер оқылмайды. Сайт оларды қайта жазбайды. Көшірмені «Ілгерілеу» бөлімінен импортта.','Saved data cannot be read. The site will not overwrite it. Import a backup from Progress.'):
  storageProblem?l('Не удалось сохранить изменения в браузере. Не закрывай страницу: скачай резервную копию в разделе «Прогресс».','Өзгерістерді браузерге сақтау мүмкін болмады. Бетті жаппай, «Ілгерілеу» бөлімінен көшірме жүктеп ал.','Your browser did not save the changes. Before closing this page, download a backup from Progress.'):'';
}
const starter='import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        // ...\n    }\n}';
const main=$('#main');
const all=questionBank;
const progress=m=>state.progress[m.id]??={passedTasks:[],quizPassed:false,manual:false};
const gitDone=(m,t)=>progress(m).gitChecks?.includes(t.id)===true||
 (t.id===m.gitPractice?.[0]?.id&&progress(m).manual===true);
const requiredTasks=m=>m.tasks.filter(t=>!t.optional);
const passed=m=>progress(m).quizPassed===true&&requiredTasks(m).every(taskDone)&&
 (m.gitPractice??[]).every(t=>gitDone(m,t));
const currentTheoryPassed=()=>state.finalQuizRevision===FINAL_REVISION;
const level=()=>passesFinalLevel({allModulesPassed:finalUnlocked(),currentTheoryPassed:currentTheoryPassed(),projectPassed:taskDone(finalTask),examTasks:Object.fromEntries(finalDrills.map(t=>[t.id,taskDone(t)]))},finalDrills.map(t=>t.id));
const card=(s)=>'<section class="card">'+s+'</section>';
const pre=s=>'<pre><code>'+esc(s)+'</code></pre>';
const policy=()=>ui('Прогресс и код сохраняются только в этом браузере.','Ілгерілеу мен код тек осы браузерде сақталады.');


const lessonUrl=(m,n)=>'lesson/'+m.id+'/'+n;
const lessonAt=path=>{
 const hit=/^lesson\/([a-z-]+)\/([1-9]\d*)$/.exec(path);
 if(!hit)return null;
 const m=modules.find(x=>x.id===hit[1]), n=Number(hit[2]);
 return m&&n<=(workbook[m.id]?.length??0)?{m,n}:null;
};
const activeModule=path=>lessonAt(path)?.m??learningModule(path);
const readDone=(m,n)=>progress(m).read?.includes(n)===true;
const ownerOf=t=>modules.find(m=>m.tasks.some(x=>x.id===t.id));
const taskDone=t=>creditForTask(state,t,ownerOf(t)?.id);
const hasOlderCredit=t=>t.assessment?state.examTasks[t.id]===true:t.id==='library'?state.projectPassed===true:
 !!state.progress[ownerOf(t)?.id]?.passedTasks?.includes(t.id);
const isRecheck=t=>t.contract&&!taskDone(t)&&hasOlderCredit(t);
const moduleTasks=m=>[...m.tasks].sort((a,b)=>Number(a.optional)-Number(b.optional)||a.grade.localeCompare(b.grade));
const goLink=(path,label,kind='primary')=>'<a class="'+kind+'" href="#'+esc(path)+'">'+label+'</a>';
const statusPill=(done,label)=>'<span class="status-pill'+(done?' done':'')+'">'+(done?'✓ ':'')+label+'</span>';
const meter=(n,total,label)=>'<progress value="'+n+'" max="'+(total||1)+'" aria-label="'+label+'"></progress>';
const counts=()=>{
 const stats=curriculum.map(trackStats);
 return {read:stats.reduce((n,s)=>n+s.read,0),lessons:stats.reduce((n,s)=>n+s.total,0),
  done:curriculum.filter(trackPassed).length,tasks:stats.reduce((n,s)=>n+s.passed,0),required:stats.reduce((n,s)=>n+s.required,0)};
};

const nextIn=m=>{
 for(let n=1;n<=(workbook[m.id]?.length??0);n++)if(!readDone(m,n))return {path:lessonUrl(m,n),name:topic(m,n).title};
 if(m.gitPractice?.some(t=>!gitDone(m,t)))return {path:m.id,name:ui('Практика Git','Git практикасы','Git practice')};
 const t=moduleTasks(m).find(t=>!t.optional&&!taskDone(t));
 if(t)return {path:'task/'+t.id,name:taskName(t)};
 if(!progress(m).quizPassed)return {path:'quiz/'+m.id,name:ui('Проверка модуля','Модульді тексеру','Module assessment')};
 return null;
};
function resume(){
 const recent=state.resume??'', currentTrack=trackFrom(recent);
 if(currentTrack?.lesson&&!trackReads(currentTrack.m,currentTrack.lesson))return {path:recent,name:txt(currentTrack.lesson.title)};
 const opened=lessonAt(recent);
 if(opened&&!readDone(opened.m,opened.n))return {path:recent,name:topic(opened.m,opened.n).title};
 const old=activeModule(recent);
 const unfinished=old&&!passed(old)&&!recent.startsWith('task/')?nextIn(old):null;
 const t=recent.startsWith('task/')&&tasks().find(t=>recent==='task/'+t.id&&!taskDone(t)&&(!t.assessment||modules.every(passed)));
 if(t&&state.drafts[t.id]&&(!t.assessment||finalUnlocked()))return {path:recent,name:taskName(t)};
 if(recent.startsWith('quiz/')&&state.quiz[recent.slice(5)]?.index>0&&!state.quiz[recent.slice(5)].done&&(!old||!passed(old)))return {path:recent,name:ui('Незаконченный тест','Аяқталмаған тест','Unfinished assessment')};
 if(unfinished&&recent)return unfinished;
 return nextTrack();
}
function nextHint(){
 const n=resume();
 return '<div class="resume-head"><div><span class="section-label">'+ui('Следующий шаг','Келесі қадам','Your next step')+'</span><strong>'+n.name+'</strong></div>'+goLink(n.path,ui('Продолжить','Жалғастыру','Continue'))+'</div>';
}
function pageIntro(label,title,desc){
 return '<div class="page-intro"><span class="section-label">'+label+'</span><h1>'+title+'</h1>'+(desc?'<p>'+desc+'</p>':'')+'</div>';
}
const trackPath=(m,l)=>'track/'+m.id+(l?'/'+l.id:'');
const trackId=m=>'track-'+m.id;
const trackProgress=m=>state.progress[trackId(m)]??={passedTasks:[],quizPassed:false,read:[]};
const trackFrom=path=>{
 const match=/^track\/([a-z-]+)(?:\/([a-z0-9-]+))?$/.exec(path);
 if(!match)return null;
 const m=curriculum.find(x=>x.id===match[1]);if(!m)return null;
 return {m,lesson:m.lessons.find(l=>l.id===match[2])};
};
const trackReads=(m,l)=>trackProgress(m).read?.includes(m.lessons.indexOf(l)+1)||
 (l.legacy&&state.progress[l.legacy.split('/')[0]]?.read?.includes(Number(l.legacy.split('/')[1])))||false;
const trackTasks=m=>m.taskIds.map(id=>tasks().find(t=>t.id===id)).filter(Boolean);
const soloFor=m=>trackTasks(m).filter(t=>t.optional&&t.grade!=='X').sort((a,b)=>b.grade.localeCompare(a.grade))[0]??
 trackTasks(m).find(t=>t.soloOnly)??trackTasks(m).find(t=>t.grade!=='X');
const trackRequired=m=>trackTasks(m).filter(t=>!t.optional&&!t.soloOnly);
const trackQuestion=(m,lesson)=>{
 const q=lesson.check??lesson.predict;
 return {id:'check-'+lesson.id,topicId:m.id,question:q.prompt,options:q.options,answer:q.answer,why:q.why,
 code:lesson.check?.code??(lesson.check?'':lesson.code),input:q.input??(lesson.check?'':lesson.input??'')};
};
const trackBank=m=>m.lessons.filter(l=>l.check||l.predict).map(l=>trackQuestion(m,l));
const trackAll=curriculum.flatMap(trackBank);
const allQuestions=()=>[...all,...trackAll];
const findQuestion=id=>questionLookup.get(id);
const questionLookup=new Map(allQuestions().map(q=>[q.id,q]));
const trackStats=m=>{
 const need=trackRequired(m),git=m.id==='workflow', gp=git?gitSimulationProgress(state.gitSimulation):null;
 return {total:m.lessons.length, read:m.lessons.filter(l=>trackReads(m,l)).length,required:git?gp.total:need.length,
 passed:git?gp.done:need.filter(taskDone).length,
 standalone:git?gitSimulationComplete(state.gitSimulation):state.independentPassed.includes(soloFor(m)?.id),
 checkpoint:trackProgress(m).quizPassed===true, gitRequired:git,gitReady:gp?.complete??false};
};
const trackPassed=m=>trackCredit(trackStats(m));
const currentModulesPassed=()=>curriculum.every(trackPassed);
const finalUnlocked=()=>currentModulesPassed();
const trackStatusName=()=>ui('Углублённый Level 0','Тереңдетілген Level 0','Level 0 study path');
const nextTrack=()=>{
 for(const m of curriculum){
  const lesson=m.lessons.find(l=>!trackReads(m,l));
  if(lesson)return {path:trackPath(m,lesson),name:txt(lesson.title)};
  if(m.id==='workflow'&&!gitSimulationComplete(state.gitSimulation))return {path:trackPath(m),name:txt(m.title)};
  const task=trackRequired(m).find(t=>!taskDone(t));
  if(task)return {path:'task/'+task.id,name:taskName(task)};
  if(!trackProgress(m).quizPassed)return {path:'quiz/'+trackId(m),name:txt(m.title)};
  const solo=soloFor(m);
  if(solo&&!state.independentPassed.includes(solo.id))return {path:'independent/'+solo.id,name:taskName(solo)};
 }
 return {path:'final',name:ui('Итоговая проверка','Қорытынды тексеру','Final assessment')};
};
function crumbs(m,label=''){
 return '<nav class="crumbs" aria-label="'+ui('Путь к странице','Бетке апаратын жол','Breadcrumb')+'"><a href="#syllabus">'+ui('Программа','Бағдарлама','Syllabus')+'</a>'+(m?'<span aria-hidden="true">›</span><a href="#'+esc(m.id)+'">'+txt(m.title)+'</a>':'')+(label?'<span aria-hidden="true">›</span><span>'+label+'</span>':'')+'</nav>';
}
const setupPrompt=()=>'<div class="setup-prompt"><span>'+ui('Впервые пишешь на Java?','Java тілінде алғаш рет жазып көресің бе?','New to Java?')+'</span><a href="#setup">'+ui('Как установить JDK и запустить первый проект','JDK орнату және алғашқы жобаны іске қосу','Set up the JDK and run your first project')+' <span aria-hidden="true">→</span></a></div>';
function route(){
 const c=counts(), n=resume();
 const needed=[ui('Читать, компилировать и отлаживать Java-код.','Java кодын оқу, компиляциялау және жөндеу.','Read, compile, and debug Java code.'),ui('Проектировать классы и выбирать коллекции под задачу.','Кластарды жобалау және есепке сай коллекция таңдау.','Design classes and choose collections for the problem.'),ui('Проверять поведение программы на обычных и граничных примерах.','Бағдарлама әрекетін қалыпты және шеткі мысалдарда тексеру.','Test program behavior with ordinary and boundary cases.')];
 return '<section class="course-hero" data-course-overview><div><p class="course-kicker">Java 21 / Level 0</p><h1>'+ui('Основы Java','Java негіздері','Java Fundamentals')+'</h1><p>'+ui('Условия, циклы, методы, ООП и коллекции. В конце ты напишешь консольную библиотеку с нуля.','Шарттар, циклдер, әдістер, ООП және коллекциялар. Соңында консольдік кітапхананы нөлден жазасың.','Learn conditionals, loops, methods, OOP, and collections. Then build a command-line library from scratch.')+'</p><div class="hero-actions">'+goLink(n.path,ui('Продолжить','Жалғастыру','Continue'))+'<span>'+n.name+'</span></div></div>'+
 '<div class="hero-code" aria-hidden="true"><div><span></span><b>Main.java</b></div><pre><code>'+highlight('class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, Java!");\n    }\n}')+'</code></pre><footer><b>›</b> Hello, Java!</footer></div></section>'+
 setupPrompt()+'<section class="course-summary"><div><strong>'+ui('Прогресс Level 0','Level 0 барысы','Level 0 progress')+'</strong>'+meter(c.done,curriculum.length,ui('Прогресс курса','Курс барысы','Course progress'))+'<small>'+c.done+' / '+curriculum.length+' '+ui('модулей зачтено','модуль аяқталды','modules passed')+'</small></div><dl class="course-facts"><div><dt>'+ui('Уроков','Сабақ','Lessons')+'</dt><dd>'+c.lessons+'</dd></div><div><dt>'+ui('Задач','Есеп','Exercises')+'</dt><dd>'+tasks().length+'</dd></div><div><dt>'+ui('Языка','Тіл','Languages')+'</dt><dd>3</dd></div></dl></section>'+
 '<div class="course-overview-grid overview-details"><section><h2>'+ui('Чему ты научишься','Не үйренесің','What you’ll learn')+'</h2><ul class="outcomes">'+needed.map(s=>'<li><span aria-hidden="true">✓</span>'+s+'</li>').join('')+'</ul></section><section><h2>'+ui('Как устроен курс','Курс қалай құрылған','How it works')+'</h2><p>'+ui('Теория, задачи в редакторе и проверка после каждого модуля. Неверные ответы возвращаются на повторение.','Әр модульде теория, редактордағы есептер және тексеру бар. Қате жауаптар қайталауда қайта шығады.','Read the lessons, solve exercises in the editor, and take a checkpoint. Missed questions come back for review.')+'</p><a href="#syllabus">'+ui('Посмотреть программу','Бағдарламаны көру','View syllabus')+'</a></section></div>';
}

function topic(m,n){
 const i=n-1,w=workbook[m.id]?.[i]??[], e=englishWorkbook[m.id]?.[i]??[];
 const d=workbookData.workbookDepth?.[m.id]?.[i]??[], g=englishWorkbookData.englishWorkbookDepth?.[m.id]?.[i]??[];
 return {title:txt({ru:w[0],kk:w[1],en:e[0]}),theory:{ru:w[2],kk:w[3],en:e[1]},code:w[4],detail:{ru:d[0],kk:d[1],en:g[0]},trap:{ru:d[2],kk:d[3],en:g[1]},plain:d[4]?{ru:d[4],kk:d[5],en:g[2]}:m.plain, example:d[6]??m.simpleExample};
}
const badge=(kind,text)=>'<span class="step-icon '+kind+'" aria-hidden="true">'+text+'</span>';
function step(path,label,type,done,active=false){
 return '<li><a class="course-step'+(active?' current':'')+'" href="#'+esc(path)+'"'+(active?' aria-current="page"':'')+'>'+badge(type,type==='read'?'▤':type==='code'?'{ }':type==='quiz'?'✓':'•')+'<span>'+label+'</span>'+(done?'<span class="done-mark"><span aria-hidden="true">✓</span><span class="sr-only">'+ui('Готово','Аяқталды','Done')+'</span></span>':'')+'</a></li>';
}
function stepList(m,path=''){
 const readings=(workbook[m.id]??[]).map((_,j)=>step(lessonUrl(m,j+1),topic(m,j+1).title,'read',readDone(m,j+1),path===lessonUrl(m,j+1))).join('');
 const taskStep=t=>step('task/'+t.id,esc(t.grade)+' · '+taskName(t),'code',taskDone(t),path==='task/'+t.id);
 const drills=moduleTasks(m).filter(t=>!t.optional).map(taskStep).join('');
 const extras=moduleTasks(m).filter(t=>t.optional), expanded=extras.some(t=>path==='task/'+t.id);
 return '<ol class="course-steps">'+readings+drills+(m.gitPractice?.length?step(m.id,ui('Практика Git','Git практикасы','Git practice'),'code',m.gitPractice.every(t=>gitDone(m,t))):'')+
 step('quiz/'+m.id,ui('Проверка модуля','Модульді тексеру','Module assessment'),'quiz',progress(m).quizPassed,path==='quiz/'+m.id)+'</ol>'+
 (extras.length?'<details class="extra-steps"'+(expanded?' open':'')+'><summary>'+ui('Дополнительные задачи','Қосымша есептер','Optional exercises')+' · '+extras.length+'</summary><ol class="course-steps">'+extras.map(taskStep).join('')+'</ol></details>':'');
}

function trackSyllabus(){
 return pageIntro('Java 21 / Level 0',trackStatusName(),ui('14 модулей от первого запуска до самостоятельного проекта. Уровень 1 остаётся про базы данных.','Алғашқы іске қосудан дербес жобаға дейінгі 14 модуль. Level 1 дерекқорға арналған.','Follow 14 modules from first run to an independent project. Level 1 still covers databases.'))+
 '<div data-syllabus>'+curriculum.map((m,i)=>{
 const status=trackStats(m);
 return '<details class="syllabus-module"><summary><span class="module-number">'+String(i+1).padStart(2,'0')+'</span><span><strong>'+txt(m.title)+'</strong><small>'+status.read+'/'+status.total+' '+ui('уроков','сабақ','lessons')+' · '+(m.activityIds.length+m.taskIds.length+m.gitIds.length)+' '+ui('активностей','әрекет','activities')+'</small></span>'+statusPill(trackPassed(m),trackPassed(m)?ui('Зачтён','Өтілді','Passed'):ui('Открыть','Ашу','Expand'))+'</summary>'+
  '<ol class="course-steps">'+m.lessons.map(l=>step(trackPath(m,l),txt(l.title),'read',trackReads(m,l))).join('')+'</ol>'+
  '<div class="syllabus-footer">'+goLink(trackPath(m),ui('Обзор модуля','Модульге шолу','Module overview'),'secondary')+'</div></details>';
 }).join('')+'<div class="card progress-actions">'+goLink('readiness',ui('Готовность к Level 1','Level 1-ге дайындық','Readiness for Level 1'))+goLink('banking/1',ui('Банковский проект','Банк жобасы','Banking project'),'secondary')+goLink('extension',extensionTitle(),'secondary')+goLink('legacy-syllabus',ui('Предыдущая версия курса и будущие уровни','Курстың алдыңғы нұсқасы және келесі деңгейлер','Previous course version and future levels'),'secondary')+'</div></div>';
}
function trackModule(m){
 const s=trackStats(m), solo=soloFor(m), need=trackRequired(m), practice=trackTasks(m), cp=trackBank(m);
 const lessons='<ol class="course-steps">'+m.lessons.map(l=>step(trackPath(m,l),txt(l.title),'read',trackReads(m,l))).join('')+'</ol>';
 const extras=practice.filter(t=>!need.includes(t)&&t.id!==solo?.id);
 const units=[
  [ui('Уроки','Сабақтар','Readings'),s.read,s.total],
  [s.required===0?ui('Практика отдельно','Бөлек практика','Independent-only practice'):ui('Практика','Практика','Practice'),s.required===0?Number(s.standalone):s.passed,s.required||1],
  [ui('Самостоятельно','Өз бетімен','Independent'),Number(s.standalone),1],
  [ui('Контроль знаний','Білімді тексеру','Checkpoint'),Number(s.checkpoint),1]];
 const stats='<div class="progress-list">'+units.map(([label,n,total])=>'<div><strong>'+label+'</strong>'+meter(n,total,label)+'<span>'+n+' / '+total+'</span></div>').join('')+'</div>';
 const gate=ui('Сначала прочитай уроки и реши обязательные задачи.','Алдымен сабақтарды оқып, міндетті есептерді шеш.','Finish the readings and required exercises first.');
 return pageIntro('Level 0',txt(m.title),inline(m.banking))+card(lessons)+card(stats+
  '<div class="progress-actions">'+(cp.length&&s.read===s.total&&s.required===s.passed?goLink('quiz/'+trackId(m),ui('Контрольный тест · 80%','Бақылау тесті · 80%','Checkpoint · 80%')):'<span class="quiet">'+gate+'</span>')+
  (solo&&s.read===s.total&&s.passed===s.required?goLink('independent/'+solo.id,ui('Решить без подсказок','Көмексіз шешу','Solve without hints'),'secondary'):'')+
  goLink('banking/'+m.bankId,ui('Шаг банковского проекта','Банк жобасының қадамы','Banking project stage'),'secondary')+'</div>')+
  (need.length?'<section class="card"><h2>'+ui('Обязательные задачи','Міндетті есептер','Required exercises')+'</h2>'+need.map(row).join('')+'</section>':'')+
  (extras.length?'<details class="card"><summary>'+ui('Дополнительные задачи','Қосымша есептер','Optional exercises')+'</summary>'+extras.map(row).join('')+'</details>':'')+
  (m.id==='workflow'?renderGitSimulator(state.lang,state.gitSimulation):'');
}

function studyHelpers(){
 return {ui,l,txt,inline,pre,esc,
   answer:id=>state.lessonChecks[id],
   choose(id,answer){state.lessonChecks[id]=answer;persist();render();main.querySelector('[data-study-id="'+id+'"][data-study-answer="'+answer+'"]')?.focus();},
   draft:id=>state.drafts['study-'+id],
   save(id,code,input){state.drafts['study-'+id]={code,input};persist();},
   runStatus:status=>l(...(statusText[status]??statusText.failed)),
   make(m,lesson){const task=lesson.practiceId?tasks().find(t=>t.id===lesson.practiceId):null;
    if(task)return goLink(task.soloOnly?'independent/'+task.id:'task/'+task.id,taskName(task),'secondary');
    return lesson.id==='bytecode'?'<p>'+ui('Опиши знакомое действие тремя точными шагами. Затем предложи один вход, на котором шаги двусмысленны, и уточни их. Например, опиши запуск своей программы после изменения исходника.','Таныс әрекетті үш нақты қадаммен сипатта. Содан кейін қадам екіұшты болатын бір кірісті тауып, нұсқауды нақтыла. Мысалы, бастапқы код өзгергеннен кейін бағдарламаны іске қосуды сипатта.','Describe a familiar action in three precise steps. Then suggest one input where the instructions are ambiguous and refine them. For example, describe running your program after editing its source.')+'</p>':'';
   }};
}
function trackReading(m,lesson){
 const index=m.lessons.indexOf(lesson), next=m.lessons[index+1];
 const deep=lesson.legacy?goLink('lesson/'+lesson.legacy,ui('Подробный разбор','Толық талдау','Detailed explanation'),'secondary'):
  lesson.extension?goLink('extension/'+lesson.extension,ui('Дополнительный разбор','Қосымша талдау','Extra explanation'),'secondary'):'';
 return '<article class="reading-page" data-curriculum-lesson="'+esc(lesson.id)+'">'+crumbs(null,txt(m.title))+
 pageIntro(ui('Урок','Сабақ','Lesson')+' '+(index+1)+' / '+m.lessons.length,txt(lesson.title),'')+
 (m.id==='intro'&&index<2?setupPrompt():'')+studyLesson(m,lesson,studyHelpers())+
 '<footer class="lesson-footer">'+goLink(index?trackPath(m,m.lessons[index-1]):trackPath(m),ui('Назад','Артқа','Back'),'secondary')+deep+
 '<a id="complete-study" class="primary" href="#'+esc(next?trackPath(m,next):trackPath(m))+'">'+ui('Завершить и продолжить','Аяқтау және жалғастыру','Mark complete and continue')+'</a></footer></article>';
}
function bindTrackReading(m,lesson){
 bindStudy(main,m,lesson,studyHelpers());
 $('#complete-study')?.addEventListener('click',()=>{
  const p=trackProgress(m);p.read??=[];
  const index=m.lessons.indexOf(lesson)+1;
  if(!p.read.includes(index))p.read.push(index);
  if(lesson.legacy){
   const [id,n]=lesson.legacy.split('/'),old=modules.find(x=>x.id===id);
   if(old){const reads=progress(old).read??=[];if(!reads.includes(Number(n)))reads.push(Number(n));}
  }
  persist();
 });
}
function readiness(){
 return readinessView({ui,card,link:(path,name)=>goLink(path,name,'secondary'),level:level(),
  domain:id=>{const m=curriculum.find(x=>x.id===id);return m?{done:trackPassed(m),title:txt(m.title)}:null;}});
}

function legacySyllabusPage(){
 const n=resume(), current=activeModule(n.path)??modules.find(m=>!passed(m));
 const stage=[ui('Базы данных и командная работа','Дерекқор және командалық жұмыс','Databases and teamwork'),ui('Первый backend на Spring','Spring арқылы алғашқы backend','Your first Spring backend'),ui('Продвинутый backend','Күрделі backend','Advanced backend'),ui('Подготовка к собеседованию','Сұхбатқа дайындық','Interview preparation')];
 return '<div data-syllabus>'+pageIntro('Level 0',ui('Программа курса','Курс бағдарламасы','Course syllabus'),ui('Открой модуль, чтобы увидеть уроки, задачи и проверку. Можно двигаться по порядку или вернуться к нужной теме.','Сабақтар, есептер мен тексеруді көру үшін модульді аш. Ретімен оқы немесе керек тақырыпқа қайта орал.','Expand a module to see its readings, exercises, and assessment. Follow the sequence or revisit a topic.'))+
 modules.map((m,j)=>'<details class="syllabus-module"'+(current?.id===m.id?' open':'')+'><summary><span class="module-number">'+String(j+1).padStart(2,'0')+'</span><span><strong>'+txt(m.title)+'</strong><small>'+((workbook[m.id]??[]).length)+' '+ui('уроков','сабақ','lessons')+' · '+m.tasks.length+' '+ui('задач','есеп','exercises')+'</small></span>'+statusPill(passed(m),passed(m)?ui('Зачтён','Өтілді','Passed'):ui('Открыть','Ашу','Expand'))+'</summary>'+stepList(m)+'<div class="syllabus-footer">'+goLink(m.id,ui('Обзор модуля','Модульге шолу','Module overview'),'secondary')+'</div></details>').join('')+
 '<section class="card future-levels"><h2>'+ui('После Level 0','Level 0 деңгейінен кейін','After Level 0')+'</h2>'+goLink('final',ui('Итоговая проверка','Қорытынды тексеру','Final assessment'),'secondary')+' '+goLink('extension',ui('Углубление Java Core','Java Core-ды тереңдету','Beyond the basics'),'secondary')+
 '<details><summary>'+ui('Следующие уровни','Келесі деңгейлер','Next levels')+'</summary><ol>'+stage.map(s=>'<li>'+s+' <small>'+ui('В плане','Жоспарда','Planned')+'</small></li>').join('')+'</ol></details></section></div>';
}
const legacyTaskTitles={
 'start-a':['Первая строка','Алғашқы жол','First line'],
 'start-b':['Приветствие по имени','Есіммен амандасу','Greet by name'],
 'flow-a':['Чётность числа','Санның жұптығы','Even or odd'],
 'flow-b':['Сумма чётных','Жұп сандар қосындысы','Sum even numbers'],
 'methods-a':['Сложение отдельным методом','Жеке әдіспен қосу','Add using a method'],
 'methods-b':['Наибольшее из трёх','Үш санның ең үлкені','Largest of three'],
 'arrays-a':['Длина слова','Сөз ұзындығы','Word length'],
 'arrays-b':['Сумма массива','Массив қосындысы','Array sum'],
 'oop-a':['Счётчик вызовов','Шақыру санауышы','An incrementing counter'],
 'oop-b':['Пополнение счёта','Шотты толықтыру','Account deposits'],
 'collections-a':['Разбор целого числа','Бүтін санды оқу','Parse an integer'],
 'collections-b':['Уникальные слова','Бірегей сөздер','Unique words']
};
function taskName(t){
 const known=legacyTaskTitles[t.id];
 return t.title?txt(t.title):known?ui(...known):t.id===finalTask.id?ui('Библиотека','Кітапхана','Library project'):t.grade==='A'?ui('Разминка','Жаттығу','Warm-up'):t.grade==='B'?ui('Основная задача','Негізгі тапсырма','Core exercise'):ui('Задача со звёздочкой','Күрделі тапсырма','Challenge exercise');
}
function modulePage(m){
 const index=modules.indexOf(m), next=nextIn(m);
 const mainBits='<section class="card module-outline"><h2>'+ui('Содержание модуля','Модуль мазмұны','Module contents')+'</h2>'+stepList(m)+'</section>';
 const git=m.gitPractice?.length?'<section class="card"><h2>'+ui('Практика Git','Git практикасы','Git practice')+'</h2><p>'+ui('Работай в отдельном учебном репозитории. Команды вводи в своём терминале; сайт их не запускает.','Бөлек оқу репозиторийінде жұмыс істе. Командаларды өз терминалыңа енгіз; сайт оларды орындамайды.','Use a separate practice repository. Run the commands in your own terminal; the site does not run Git.')+'</p>'+
 m.gitPractice.map(t=>'<div class="git-workshop"><h3>'+esc(t.grade)+' · '+txt(t.title)+'</h3><p>'+inline(t.text)+'</p><details><summary>'+ui('Как проверить','Қалай тексеруге болады','How to check')+'</summary><p>'+inline(t.check)+'</p></details><label class="check-row"><input id="'+esc(t.id)+'" type="checkbox" '+(gitDone(m,t)?'checked':'')+'> '+ui('Я сам проверил результат','Нәтижені өзім тексердім','I verified my result')+'</label></div>').join('')+'</section>':'';
 return crumbs(m)+pageIntro(ui('Модуль','Модуль','Module')+' '+(index+1),txt(m.title),inline(m.theory))+'<div class="course-overview-grid module-grid"><div>'+mainBits+git+'</div><aside class="card module-side"><h2>'+ui('Зачёт модуля','Модульді аяқтау','Module completion')+'</h2><p>'+ui('Реши обязательные задачи и пройди тест. Дополнительная практика не влияет на зачёт.','Міндетті есептерді шешіп, тесттен өт. Қосымша практика нәтижеге әсер етпейді.','Pass the required exercises and assessment. Optional practice does not affect completion.')+'</p>'+(next?goLink(next.path,ui('Следующий шаг','Келесі қадам','Next step')):statusPill(true,ui('Модуль зачтён','Модуль аяқталды','Module passed')))+'</aside></div>';
}

function inline(x){return txt(x).replace(/`([^`]+)`/g,'<code>$1</code>');}
function row(t){
 return '<a class="task-row" data-grade="'+esc(t.grade)+'" href="#task/'+esc(t.id)+'">'+badge('code',esc(t.grade))+'<span><strong>'+taskName(t)+'</strong>'+(t.optional?'<span class="optional-label">'+ui('Дополнительно','Қосымша')+'</span>':'')+'<small>'+inline(t.text)+'</small></span><span class="go">'+(taskDone(t)?ui('Зачтено','Өтілді','Passed'):ui('Открыть','Ашу','Open'))+' <span aria-hidden="true">›</span></span></a>';
}

function studyPanel(s){
 if(!s)return '';
 const cell=x=>typeof x==='string'?'<code>'+esc(x)+'</code>':inline(x);
 const title=ui('Пошаговый разбор','Қадамдық талдау','Step-by-step trace');
 return '<section class="reading-deep study-panel" data-study-tools><h2>'+title+'</h2><p>'+inline(s.why)+'</p>'+
 '<div class="trace-scroll" tabindex="0" role="region" aria-label="'+title+'"><table><thead><tr>'+s.trace.columns.map(c=>'<th scope="col">'+cell(c)+'</th>').join('')+'</tr></thead><tbody>'+
 s.trace.rows.map(r=>'<tr>'+r.map((c,i)=>i===0?'<th scope="row">'+cell(c)+'</th>':'<td>'+cell(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'+
 '<h3>'+ui('Что запомнить','Есте сақтайтын тұстар','What to remember')+'</h3><ul>'+s.recap.map(c=>'<li>'+inline(c)+'</li>').join('')+'</ul></section>';
}

function readingPage(m,n){
 const p=topic(m,n), total=workbook[m.id].length, further=m.tasks.find(t=>!t.optional), next=n<total?lessonUrl(m,n+1):further?'task/'+further.id:m.practice?m.id:'quiz/'+m.id;
 const rich=readingByModule[m.id]?.[n-1];
 const paragraphs=x=>inline(x).replace(/(?:\\n){2,}/g,'\n\n').split(/\n\s*\n/).map(s=>s.trim()).filter(Boolean).map(s=>'<p>'+s+'</p>').join('');
 const section=(name,x,cls='')=>x?'<section class="reading-deep '+cls+'"><h2>'+name+'</h2>'+paragraphs(x)+'</section>':'';
 const example=code=>{
  if(!code)return '';
  const commands=m.id==='git'||/^(?:java|javac|where\.exe|git)(?=\s)/.test(code.trim());
  const form=commands?ui('Терминал','Терминал','Terminal'):ui('Фрагмент Java','Java үзіндісі','Java snippet');
  return '<div class="example"><div>'+form+'</div>'+pre(code)+'</div>';
 };
 const core=(readingDepth[m.id]?.[n-1]??[]).map(part=>'<section class="reading-deep" data-lesson-depth><h2>'+txt(part.title)+'</h2>'+paragraphs(part.text)+example(part.code)+'</section>').join('');
 const explain='<details class="plain-explanation"><summary>'+ui('Простыми словами','Қарапайым тілмен','In plain language')+'</summary><p>'+inline(p.plain)+'</p>'+(p.example?pre(p.example):'')+'</details>';
 return '<article class="reading-page" data-lesson="'+esc(m.id)+'/'+n+'">'+crumbs(m,ui('Урок','Сабақ','Reading')+' '+n)+pageIntro(ui('Урок','Сабақ','Reading')+' '+n+' / '+total,p.title,'')+
 (m.id==='start'&&n===1?setupPrompt():'')+'<section class="card reading-body" data-lesson-body><p class="lesson-lead">'+inline(p.theory)+'</p>'+(p.detail.ru?'<p>'+inline(p.detail)+'</p>':'')+section(ui('Как это работает','Бұл қалай жұмыс істейді?','How it works'),rich?.explain)+example(p.code)+
 section(ui('Разбор отдельного примера','Бөлек мысалды талдау','A separate worked example'),rich?.walkthrough)+(rich?.code?'<div class="example"><div>'+ui('Полная программа · Main.java','Толық бағдарлама · Main.java','Complete program · Main.java')+'</div>'+pre(rich.code)+'</div>':'')+explain+
 core+studyPanel(studyTools[m.id]?.[n-1])+section(ui('Попробуй сам','Өзің жасап көр','Try it'),rich?.tryIt,'try')+(p.trap.ru?'<aside class="mistake"><strong>'+ui('Частая ошибка','Жиі кездесетін қате','Common mistake')+'</strong><p>'+inline(p.trap)+'</p></aside>':'')+'</section>'+
 '<footer class="lesson-footer">'+goLink(n>1?lessonUrl(m,n-1):m.id,n>1?ui('← Предыдущий урок','← Алдыңғы сабақ','← Previous lesson'):ui('← Обзор модуля','← Модульге шолу','← Module overview'),'secondary')+'<a class="primary" id="finish-reading" href="#'+esc(next)+'">'+(readDone(m,n)?ui('Дальше','Келесі','Continue'):ui('Завершить и продолжить','Аяқтау және жалғастыру','Mark complete and continue'))+' <span aria-hidden="true">→</span></a></footer></article>';
}

function bindReading(m,n){
 const btn=$('#finish-reading');
 if(!btn)return;
 btn.addEventListener('click',()=>{
  const p=progress(m);p.read??=[];
  if(!p.read.includes(n))p.read.push(n);
  persist();
 });
}
let pendingBackup=null, backupMessage='';
function backupPanel(){
 const label=ui('Резервная копия','Резервтік көшірме','Progress backup');
 const details=pendingBackup?'<p>'+ui('Проверенная копия: модулей с данными','Тексерілген көшірме: дерегі бар модульдер','Valid backup: modules with data')+' '+Object.keys(pendingBackup.progress??{}).length+' · '+ui('черновиков','нобайлар','drafts')+' '+Object.keys(pendingBackup.drafts??{}).length+'</p><p>'+ui('Импорт заменит текущий прогресс и черновики. Сначала можешь скачать текущую копию.','Импорт ағымдағы ілгерілеу мен нобайларды ауыстырады. Алдымен осы нұсқаның көшірмесін жүктей аласың.','Import replaces current progress and drafts. You can download the current backup first.')+'</p><button id="restore-backup" class="primary">'+ui('Заменить данными из копии','Көшірмедегі дерекпен ауыстыру','Replace with backup')+'</button>':'';
 return '<section class="card" data-progress-backup><h2>'+label+'</h2><p>'+ui('Файл включает прогресс, незаконченные тесты и код черновиков. Сайт никуда его не отправляет. Не делись копией, если в черновиках есть личные данные.','Файлға ілгерілеу, аяқталмаған тесттер мен нобай коды кіреді. Сайт оны ешқайда жібермейді. Нобайларда жеке дерек болса, көшірмені таратпа.','The file includes progress, unfinished quizzes and draft code. The site does not upload it. Do not share it if your drafts contain personal information.')+'</p>'+
 '<button id="save-backup" class="secondary">'+ui('Скачать JSON','JSON жүктеп алу','Download JSON')+'</button><p><label for="backup-file">'+ui('Выбрать копию для проверки','Тексерілетін көшірмені таңдау','Choose a backup to validate')+'</label> <input id="backup-file" type="file" accept=".json,application/json"></p><p role="status" id="backup-status">'+esc(backupMessage)+'</p>'+details+'</section>';
}
function bindBackup(){
 const invalid=()=>l('Не удалось прочитать копию. Прогресс не изменён.','Көшірме оқылмады. Ілгерілеу өзгерген жоқ.','Could not read that backup. Progress was not changed.');
 $('#save-backup')?.addEventListener('click',()=>{
  try{
   const href=URL.createObjectURL(new Blob([backupText(state)],{type:'application/json'}));
   const link=document.createElement('a');link.href=href;link.download='java-core-progress-'+new Date().toISOString().slice(0,10)+'.json';
   link.click();setTimeout(()=>URL.revokeObjectURL(href),1000);
  }catch{$('#backup-status').textContent=invalid();}
 });
 $('#backup-file')?.addEventListener('change',async e=>{
  const file=e.currentTarget.files?.[0];
  pendingBackup=null;backupMessage='';
  if(file){try{if(file.size>MAX_BACKUP_BYTES)throw new Error('large_backup');pendingBackup=parseBackup(await file.text());}catch{backupMessage=invalid();}}
  if(location.hash==='#progress')render();
 });
 $('#restore-backup')?.addEventListener('click',()=>{
  if(!pendingBackup)return;
  const next={...fresh(),...pendingBackup};
  if(!persist(next,true)){
   $('#backup-status').textContent=l('Не удалось восстановить данные в браузере. Текущая сессия не изменена.','Деректі браузерде қалпына келтіру мүмкін болмады. Ағымдағы сессия өзгермеді.','Could not store the backup. Your current session was not changed.');
   return;
  }
  state=next;pendingBackup=null;
  backupMessage=l('Копия восстановлена.','Көшірме қалпына келді.','Backup restored.');
  render();$('#backup-status')?.focus?.();
 });
}
function progressPage(){
 const stat=(n,total,label)=>'<article class="card progress-stat"><h2>'+label+'</h2><strong>'+n+'<span>/'+total+'</span></strong>'+meter(n,total,label)+'</article>';
 const major=curriculum.map(m=>[m,trackStats(m)]);
 const sums=major.reduce((a,[,s])=>[a[0]+s.read,a[1]+s.total,a[2]+s.passed,a[3]+s.required],[0,0,0,0]);
 const badges=major.map(([m,s])=>{
  const breakdown=[
   [ui('Теория','Теория','Readings'),s.read,s.total],
   [s.required===0?ui('Практика отдельно','Бөлек практика','Independent-only practice'):ui('Практика','Практика','Practice'),s.required===0?Number(s.standalone):s.passed,s.required||1],
   [ui('Самостоятельно','Өз бетімен','Independent'),Number(s.standalone),1],
   [ui('Контроль знаний','Білімді тексеру','Checkpoint'),trackProgress(m).checkpointPercent??0,100]];
  return '<details class="syllabus-module"><summary><span><strong>'+txt(m.title)+'</strong></span>'+statusPill(trackPassed(m),trackPassed(m)?ui('Зачтён','Өтілді','Passed'):ui('В процессе','Орындалуда','In progress'))+'</summary>'+
  '<div class="progress-list">'+breakdown.map(([label,n,total])=>'<div><strong>'+label+'</strong>'+meter(n,total,label)+'<span>'+n+'/'+total+'</span></div>').join('')+'</div>'+goLink(trackPath(m),ui('Открыть модуль','Модульді ашу','Open module'),'secondary')+'</details>';
 }).join('');
 return pageIntro('Level 0',ui('Мой прогресс','Менің ілгерілеуім','My progress'),policy())+
 '<div class="progress-stats">'+stat(sums[0],sums[1],ui('Уроки','Сабақтар','Readings'))+stat(sums[2],sums[3],ui('Обязательные задачи','Міндетті есептер','Required exercises'))+stat(major.filter(([m])=>trackPassed(m)).length,curriculum.length,ui('Зачтённые модули','Аяқталған модульдер','Passed modules'))+'</div>'+
 '<div class="card progress-actions">'+goLink('repeat',ui('Повторить ошибки','Қателерді қайталау','Review mistakes')+' · '+scheduledQuestions().length,'secondary')+
 goLink('readiness',ui('Готовность к Level 1','Level 1-ге дайындық','Readiness for Level 1'),'secondary')+goLink('final',ui('Итоговая проверка','Қорытынды тексеру','Final assessment'))+'</div>'+badges+backupPanel();
}

function railHtml(path){
 const current=activeModule(path), currentTrack=trackFrom(path)?.m, p=counts();
 const heading='<div class="rail-course"><img class="rail-mark" src="/logo-small.png" alt="" width="32" height="32"><div><strong>Java Core</strong><small>Level 0 · Java 21</small></div></div>';
 const links=(current||path==='legacy-syllabus')?modules.map((m,i)=>'<a class="rail-link'+(current?.id===m.id?' active':'')+'" href="#'+esc(m.id)+'"'+(current?.id===m.id?' aria-current="location"':'')+'><span>'+String(i+1).padStart(2,'0')+'</span>'+txt(m.title)+(passed(m)?' <small aria-label="'+ui('Зачтён','Өтілді','Passed')+'">✓</small>':'')+'</a>'+(current?.id===m.id?stepList(m,path):'')).join(''):
 curriculum.map((m,i)=>'<a class="rail-link'+(currentTrack?.id===m.id?' active':'')+'" href="#'+trackPath(m)+'"'+(currentTrack?.id===m.id?' aria-current="location"':'')+'><span>'+String(i+1).padStart(2,'0')+'</span>'+txt(m.title)+(trackPassed(m)?' <small>✓</small>':'')+'</a>').join('');
 const nav='<nav class="rail-nav" aria-label="'+ui('Программа обучения','Оқу бағдарламасы','Course contents')+'">'+links+'<a class="rail-link'+(path==='final'||path==='quiz/final'?' active':'')+'" href="#final"><span aria-hidden="true">◈</span>'+ui('Итоговая проверка','Қорытынды тексеру','Final assessment')+'</a><a class="rail-link'+(path.startsWith('extension')?' active':'')+'" href="#extension"><span aria-hidden="true">+</span>'+ui('Углубление Java Core','Java Core-ды тереңдету','Beyond the basics')+'</a></nav>';
 const prog='<div class="rail-progress"><small>'+p.done+' / '+curriculum.length+' '+ui('модулей зачтено','модуль аяқталды','modules passed')+'</small>'+meter(p.done,curriculum.length,ui('Прогресс курса','Курс барысы','Course progress'))+'</div>';
 return '<div class="rail-desktop">'+heading+prog+nav+'</div><details class="mobile-contents"><summary>'+ui('Содержание курса','Курс мазмұны','Course contents')+' <small>'+p.done+'/'+curriculum.length+'</small></summary>'+nav+'</details>';
}

const scheduledQuestions=()=>reviewDue(state.review).filter(id=>findQuestion(id));
const quizzes=id=>id==='final'?sampleExam(examQuestions,state.seenQuestions).map(findQuestion):
 id==='scheduled'?scheduledQuestions().map(findQuestion):
 id==='repeat'?allQuestions().filter(q=>state.queue[q.id]):id.startsWith('track-')?trackBank(curriculum.find(m=>trackId(m)===id)??{lessons:[]}):
 modules.find(m=>m.id===id)?.questions??[];
function startQuiz(id){
 const q=quizzes(id);
 if(id==='final')Object.assign(state.seenQuestions,Object.fromEntries(q.map(item=>[item.id,Date.now()])));
 const order=Object.fromEntries(q.map(item=>{
  const opts=item.options.map((_,i)=>i);
  for(let i=opts.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[opts[i],opts[j]]=[opts[j],opts[i]];}
  return [item.id,opts];
 }));
 state.quiz[id]={initial:q.map(x=>x.id),list:q.map(x=>x.id),index:0,answers:{},stage:0,pick:null,done:false,order,...(id==='final'?{revision:FINAL_REVISION}:{})};
}
function quizPage(id){
 const savedAttempt=state.quiz[id];
 const stable=id==='final'||id==='repeat'||id==='scheduled';
 const currentBank=stable?[]:quizzes(id);
 const mismatched=savedAttempt&&(!Array.isArray(savedAttempt.initial)||savedAttempt.initial.length!==currentBank.length||currentBank.some((q,i)=>savedAttempt.initial[i]!==q.id));
 const outdated=savedAttempt&&(id==='final'?(savedAttempt.revision!==FINAL_REVISION||!validExamSample(savedAttempt.initial,examQuestions)):(!stable&&!savedAttempt.done&&mismatched));
 if(outdated){
  state.quizArchive??={};
  state.quizArchive[id]=savedAttempt;
  startQuiz(id);
  persist();
 }else if(!savedAttempt){startQuiz(id);persist();}
 const z=state.quiz[id],q=findQuestion(z.list[z.index]),m=modules.find(x=>x.id===id),track=curriculum.find(x=>trackId(x)===id);
 if(!z.initial.length)return pageIntro('Java Core',ui('Нет вопросов для повтора','Қайталау сұрақтары жоқ','Nothing to review'),ui('Вопросы появятся после ошибок в тестах.','Тесттегі қателерден кейін сұрақтар осында шығады.','Missed questions will appear here.'))+goLink('progress',ui('Мой прогресс','Менің ілгерілеуім','My progress'),'secondary');
 const back=id==='repeat'||id==='scheduled'?'repeat':id==='final'?'final':track?trackPath(track):id;
 if(z.done||!q){
  const unresolved=z.initial.filter(key=>z.answers[key]!==true).length;
  const first=z.first??0, corrected=Math.max(0,z.initial.length-unresolved-first);
  const below=id==='final'&&first<minOverall;
  const weak=id==='final'?z.weakTopics??[]:[];
  const scoreNote=below?ui('Первичный результат ниже 75%. Разбери ошибки и начни новую попытку.','Бірінші нәтиже 75%-дан төмен. Қателерді қарап, жаңа әрекет баста.','First-pass score is below 75%. Review the mistakes and start a new attempt.'):
   track&&first<minCheckpoint(z.initial.length)?ui('Первая попытка ниже 80%. Исправь ошибки и повтори контроль.','Бірінші нәтиже 80%-дан төмен. Қателерді түзеп, бақылауды қайтала.','First-pass score is below 80%. Correct mistakes and retake the checkpoint.'):weak.length?ui('В одной или нескольких темах меньше 50% с первого раза. Попрактикуйся и начни новую попытку.','Бір не бірнеше тақырыпта бірінші нәтиже 50%-дан төмен. Жаттығып, жаңа әрекет баста.','At least one topic is below 50% on the first pass. Practise and start a new attempt.'):'';
  const byTopic=id==='final'&&z.firstTopics?'<section class="card"><h2>'+ui('С первого раза по темам','Әр тақырыптың бірінші нәтижесі','First-pass results by topic')+'</h2><div class="progress-list">'+modules.map(m=>{
   const a=z.firstTopics[m.id];return a?'<div><a href="#'+esc(m.id)+'">'+txt(m.title)+'</a><span>'+a.right+'/'+a.total+'</span>'+statusPill(a.right>=minPerDomain,a.right>=minPerDomain?ui('Достаточно','Жеткілікті','Meets minimum'):ui('Повтори тему','Тақырыпты қайтала','Needs review'))+'</div>':'';
  }).join('')+'</div></section>':'';
  const revisionNote=id==='final'&&currentTheoryPassed()?ui('Итоговая теория зачтена.','Қорытынды теория тапсырылды.','Final theory credit earned.'):'';
  return crumbs(m,ui('Результат','Нәтиже'))+pageIntro('Java Core',ui('Результат теста','Тест нәтижесі','Assessment result'),scoreNote||(unresolved?ui('Разбери ошибки и попробуй ещё раз.','Қателерді талдап, қайта көр.','Review your mistakes and try again.'):ui('На все вопросы даны правильные ответы.','Барлық сұраққа дұрыс жауап берілді.','All questions were answered correctly.')))+(revisionNote?'<p class="completion">'+revisionNote+'</p>':'')+
   '<div class="progress-stats quiz-stats">'+[ [first+'/'+z.initial.length,ui('С первой попытки','Бірінші әрекеттен','First attempt')],[corrected,ui('Исправлено при повторе','Қайталауда түзетілді','Corrected in review')],[unresolved,ui('Осталось повторить','Қайталау қажет','Still to review')]].map(([n,label])=>'<article class="card progress-stat"><h2>'+label+'</h2><strong>'+n+'</strong></article>').join('')+'</div>'+
   byTopic+'<div class="progress-actions"><button id="restart" class="secondary">'+(id==='repeat'||id==='scheduled'?ui('Повторить снова','Қайта қайталау'):ui('Пересдать тест','Тестті қайта тапсыру'))+'</button>'+goLink(back,ui('Вернуться','Қайту'),'secondary')+(unresolved&&id!=='repeat'?goLink('repeat',ui('Повторить ошибки','Қателерді қайталау','Review mistakes')):'')+'</div>';
 }
 const options=z.order?.[q.id]??q.options.map((_,i)=>i);
 const header=z.stage===2?ui('Новые вопросы по слабым темам','Әлсіз тақырыптар бойынша жаңа сұрақтар','Fresh questions on weak topics'):
  id==='scheduled'?ui('Повторение по графику','Кесте бойынша қайталау','Scheduled review'):z.stage||id==='repeat'?ui('Повтор ошибок','Қателерді қайталау'):id==='final'?ui('Итоговый тест','Қорытынды тест','Final assessment'):ui('Проверка модуля','Модульді тексеру','Module assessment');
 return crumbs(m,header)+'<section class="card quiz-card"><div class="quiz-header"><span>'+header+'</span><span>'+(z.index+1)+' / '+z.list.length+'</span></div>'+meter(z.index+(z.pick===null?0:1),z.list.length,header)+'<h1>'+inline(q.question)+'</h1>'+(q.code?'<div class="example"><div>'+((m?.id==='git'||/^(vcs-|exam-git-)/.test(q.id)||/^(?:git|javac|java) /.test(q.code))?ui('Терминал','Терминал','Terminal'):'Java')+'</div>'+pre(q.code)+'</div>':'')+(q.input?'<div class="example"><div>'+ui('Ввод','Кіріс')+'</div>'+pre(q.input)+'</div>':'')+'<div class="choices">'+options.map((i,j)=>'<button data-answer="'+i+'" '+(z.pick!==null?'disabled class="'+(i===q.answer?'correct':i===z.pick?'incorrect':'')+'"':'')+'><span class="option-letter">'+String.fromCharCode(65+j)+'</span><span>'+inline(q.options[i])+'</span></button>').join('')+'</div>'+
 (z.pick!==null?'<div class="quiz-feedback" role="status"><strong>'+(z.pick===q.answer?ui('Верно.','Дұрыс.'):ui('Правильный ответ: ','Дұрыс жауап: ')+inline(q.options[q.answer])+'.')+'</strong><p>'+inline(q.why)+'</p></div><button id="next" class="primary">'+ui('Далее','Келесі')+'</button>':'')+'</section>';
}
function bindQuiz(id){
 const z=state.quiz[id];
 if(!z)return;
 $('#restart')?.addEventListener('click',()=>{startQuiz(id);persist();render();});
 for(const b of main.querySelectorAll('[data-answer]'))b.addEventListener('click',()=>{
  const q=findQuestion(z.list[z.index]);if(!q||z.pick!==null)return;
  z.pick=Number(b.dataset.answer);z.answers[q.id]=z.pick===q.answer;
  if(z.answers[q.id])delete state.queue[q.id];else state.queue[q.id]=true;
  const spaced=reviewAfter(state.review[q.id],z.answers[q.id],Date.now(),q.topicId??modules.find(m=>m.id===id)?.id);
  if(spaced)state.review[q.id]=spaced;
  else if(state.review[q.id])delete state.review[q.id];
  persist();render();$('#next')?.focus();
 });
 function followup(){
  if(id!=='final'||!z.weakTopics?.length)return false;
  z.focusList=focusQuestions(z.weakTopics,examQuestions,z.initial,state.seenQuestions);
  if(!z.focusList.length)return false;
  for(const q of z.focusList)state.seenQuestions[q]=Date.now();
  z.stage=2;z.index=0;z.list=z.focusList;return true;
 }
 $('#next')?.addEventListener('click',()=>{
  z.index++;z.pick=null;
  if(z.index>=z.list.length){
   if(!z.stage){
    z.firstAnswers={...z.answers};
    z.first=z.initial.filter(i=>z.firstAnswers[i]===true).length;
    if(id==='final'){
     const g=scoreExam(z.initial,z.firstAnswers,z.answers,examQuestions);
     z.firstTopics=g.totals;z.weakTopics=g.weakTopics;
    }
    const missed=retryQuestions(z.initial.map(findQuestion).filter(Boolean),z.answers);
    if(missed.length&&id!=='scheduled'){z.stage=1;z.index=0;z.list=z.initial.filter(i=>missed.some(q=>q.id===i));}
    else z.done=!followup();
   }else if(z.stage===1)z.done=!followup();
   else z.done=true;
   if(z.done&&id.startsWith('track-')&&z.initial.length){
    const track=curriculum.find(m=>trackId(m)===id);
    trackProgress(track).checkpointPercent=Math.round(z.first/z.initial.length*100);
   }
   if(z.done&&z.initial.length&&z.initial.every(i=>z.answers[i]===true)){
    if(id==='final'){
     if(z.revision===FINAL_REVISION&&scoreExam(z.initial,z.firstAnswers,z.answers,examQuestions).passed){state.finalQuiz=true;state.finalQuizRevision=FINAL_REVISION;}
    }else if(id.startsWith('track-')){
     const track=curriculum.find(m=>trackId(m)===id),p=trackProgress(track);
     if(moduleCheckpoint(z.initial,z.firstAnswers,z.answers))p.quizPassed=true;
    }else if(id!=='repeat'&&id!=='scheduled')progress(modules.find(m=>m.id===id)).quizPassed=true;
   }
  }
  persist();render();main.querySelector('[data-answer],#restart')?.focus();
 });
}


function finalPage(){
 const n=curriculum.filter(trackPassed).length, locked=!finalUnlocked();
 const checklist=(done,title,detail,cta='')=>'<article class="card assessment-item"><span class="assessment-mark'+(done?' done':'')+'" aria-hidden="true">'+(done?'✓':'○')+'</span><div><h2>'+title+'</h2><p>'+detail+'</p>'+cta+'</div></article>';
 const result=level()?'<p class="completion" role="status">'+ui('Level 0 зачтён. Можно переходить к базам данных.','Level 0 аяқталды. Дерекқор тақырыбына өтуге болады.','Level 0 is complete. You’re ready to study databases.')+'</p>':'';
 const unlock=ui('Откроется после зачёта всех модулей.','Барлық модуль аяқталғаннан кейін ашылады.','Unlocks after you pass every module.');
 const theory=ui('Новый набор из '+examLength+' вопросов на каждую попытку. С первого раза нужны минимум '+minOverall+' правильных ответов в сумме и '+minPerDomain+' из 4 по каждой теме. Затем исправь все ошибки.',
 'Әр әрекетте '+examLength+' сұрақ іріктеледі. Бірінші айналымда кемінде '+minOverall+' дұрыс жауап және әр тақырыптан 4 сұрақтың '+minPerDomain+'-і дұрыс болуы керек. Кейін барлық қатені түзет.',
 'Each attempt draws '+examLength+' questions. On the first pass, get at least '+minOverall+' overall and '+minPerDomain+' out of four in each topic. Then correct every miss.');
 const examDone=finalDrills.filter(taskDone).length;
 return '<div'+(locked?' data-final-locked':'')+'>'+pageIntro('Level 0',ui('Итоговая проверка','Қорытынды тексеру','Final assessment'),ui('Заверши модули, сдай теорию и три самостоятельные задачи, собери «Библиотеку».','Модульдерді аяқта, теория мен үш дербес есепті тапсыр және «Кітапхана» жобасын жаса.','Pass the modules, theory, and three independent coding problems, then build the Library project.'))+result+
 checklist(!locked,ui('1. Пройти модули','1. Модульдерді аяқтау','1. Pass the modules'),n+' / '+curriculum.length+' '+ui('модулей зачтено','модуль аяқталды','modules passed'),goLink('syllabus',ui('Программа','Бағдарлама','Syllabus'),'secondary'))+
 checklist(currentTheoryPassed(),ui('2. Сдать теорию','2. Теорияны тапсыру','2. Pass the theory'),locked?unlock:theory,locked?'':goLink('quiz/final',currentTheoryPassed()?ui('Открыть результат','Нәтижені ашу','Open assessment'):ui('Начать тест','Тестті бастау','Start assessment')))+
 (!currentTheoryPassed()&&state.finalQuiz?'<p class="quiet">'+ui('Старый результат сохранён. Для зачёта пройди обновлённый тест.','Ескі нәтиже сақталды. Зачёт алу үшін жаңартылған тесттен өт.','Your old result is saved. Pass the updated assessment for current credit.')+'</p>':'')+
 checklist(examDone===finalDrills.length,ui('3. Решить задачи без подсказок','3. Есептерді көмексіз шешу','3. Solve the coding problems without hints'),locked?unlock:examDone+' / '+finalDrills.length+' '+ui('решено','шешілді','passed'),locked?'':finalDrills.map(row).join(''))+
 checklist(taskDone(finalTask),ui('4. Собрать «Библиотеку»','4. «Кітапхана» жобасын жасау','4. Build the Library project'),inline(finalTask.text),goLink('task/'+finalTask.id,ui('Открыть проект','Жобаны ашу','Open project'),locked?'secondary':'primary'))+
 '<section class="card">'+finalPractice.map(row).join('')+'<details><summary>'+ui('Дополнительные проекты','Қосымша жобалар','Optional projects')+'</summary>'+projectIdeas.map(x=>'<h3>'+esc(x.name)+'</h3><p>'+inline(x.requirements)+'</p>').join('')+'</details></section></div>';
}


const statusText={
 outdated_runner:['Перезапусти локальный сервер: версия проверяющего модуля устарела.','Жергілікті серверді қайта қос: тексеру модулінің нұсқасы ескірген.','Restart the local server: its grader version is out of date.'],
 contract_error:['Не пройдена проверка структуры','Құрылым тексеруден өтпеді','Structure check failed'],
 ok:['Выполнено','Орындалды'], passed:['Тесты пройдены','Тесттер өтті'], incorrect:['Неверный результат','Нәтиже қате'], compile_error:['Ошибка компиляции','Компиляция қатесі'], runtime_error:['Ошибка выполнения','Орындалу қатесі'], timeout:['Превышено время','Уақыт шегі асты'], output_limit:['Слишком много вывода','Шығыс тым көп'], unavailable:['Среда Java 21 недоступна. Проверь Docker и образ в README.','Java 21 ортасы қолжетімсіз. README арқылы Docker мен бейнені тексер.'], busy:['Сейчас идёт другая проверка','Қазір басқа тексеру жүріп жатыр'], invalid:['Проверь код и ввод','Код пен кірісті тексер'], failed:['Не удалось связаться с сервером','Сервермен байланыс орнамады']};
const tasks=()=>[...modules.flatMap(m=>m.tasks),finalTask,...finalPractice,...finalDrills,...extrasPractice,...extensionPractice];
const workspaceKey=t=>t.independent?'independent-'+t.id:t.id;
function taskPage(t){
 const input=state.drafts[workspaceKey(t)]?.input??t.sample[0], m=ownerOf(t), parent=curriculum.find(x=>x.taskIds.includes(t.id)), back=parent?trackPath(parent):t.id==='extension-streams-lab'?'extension/streams':m?.id??'final';
 const title=taskName(t);
 const hints=t.assessment||t.independent?'':'<details><summary>'+ui('Подсказки','Көмек')+'</summary><p>'+((t.hints?.length?inline(t.hints[0]):t.hint?inline(t.hint):ui('Определи, что программа должна считать и вывести.','Нені оқу және шығаруды анықта.')))+'</p><details><summary>'+ui('Ещё подсказка','Тағы бір көмек')+'</summary><p>'+(t.hints?.[1]?inline(t.hints[1]):ui('Попробуй крайний случай из условия. Выводи только то, что требуется форматом.','Шарттағы шеткі жағдайды тексер. Тек пішім сұраған нәтижені шығар.'))+'</p>'+(t.hints?.[2]?'<details><summary>'+ui('Проверка границ','Шекаралық жағдайларды тексеру','Boundary checks')+'</summary><p>'+inline(t.hints[2])+'</p></details>':'')+'</details></details>';
 const mode=t.contract?ui('Проверяются вывод и указанный в условии контракт метода или класса. Стиль не влияет на зачёт.','Шығыс пен шарттағы әдіс не класс келісімі тексеріледі. Стиль бағалауға әсер етпейді.','The checker tests output and the method or class contract in the instructions. Style does not affect credit.'):
 ui('Автопроверка проверяет вывод; остальные требования к структуре сверь с условием. Стиль не влияет на зачёт.','Автотексеру шығысты тексереді; құрылымның қалған талаптарын шартпен салыстыр. Стиль бағалауға әсер етпейді.','The checker tests output. Compare other design requirements with the instructions yourself. Style does not affect credit.');
 const recheck=isRecheck(t)?'<p class="completion" data-contract-recheck>'+ui('Прежний результат и черновик сохранены. Теперь проверяется и заявленная структура. Запусти проверку заново.','Алдыңғы нәтиже мен нобай сақталды. Енді шарттағы құрылым да тексеріледі. Қайта тексер.','Your old result and draft are saved. The grader now also tests the required structure. Run the check again.')+'</p>':'';
 return '<div'+(t.assessment?' data-assessment-task':t.independent?' data-independent-task':'')+'>'+crumbs(m,'Java Lab')+pageIntro(t.assessment?ui('Итоговая практика','Қорытынды практика','Final coding'):'Java Lab · '+esc(t.grade),title,'')+recheck+'<div class="lab-workspace">'+
 '<section class="card lab-brief"><h2>'+ui('Условие','Шарт','Problem')+'</h2><p>'+inline(t.text)+'</p><details open><summary>'+ui('Пример ввода и вывода','Кіріс пен шығыс үлгісі')+'</summary><p>'+ui('Ввод','Кіріс')+'</p>'+pre(t.sample[0]||'—')+'<p>'+ui('Вывод','Шығыс')+'</p>'+pre(t.sample[1])+'</details>'+
 hints+'<p><a href="#'+esc(back)+'">'+(parent||m?ui('К модулю','Модульге','Back to module'):t.id==='extension-streams-lab'?ui('К уроку Stream API','Stream API сабағына','Back to the Streams lesson'):ui('К итоговой проверке','Қорытынды тексеруге','Back to final assessment'))+'</a></p></section>'+
 '<section class="card lab-editor"><div class="editorbar"><h2>'+ui('Редактор Java','Java редакторы')+'</h2><div class="tools"><button class="secondary" id="run">'+ui('Запустить','Орындау')+'</button><button class="primary" id="check">'+ui('Проверить','Тексеру')+'</button></div></div><p class="quiet">Main.java · Java 21 · '+policy()+'</p><div class="editbox"><pre class="editor-layer" aria-hidden="true"></pre><textarea aria-label="'+ui('Код Java','Java коды')+'" class="editor" id="code" spellcheck="false" wrap="off">'+esc(state.drafts[workspaceKey(t)]?.code??starter)+'</textarea></div>'+
 '<label for="stdin">'+ui('Входные данные (stdin)','Кіріс деректері (stdin)')+'</label><textarea class="stdin" id="stdin">'+esc(input)+'</textarea><h3>'+ui('Вывод','Шығыс')+'</h3><pre class="out" id="out" role="status" aria-live="polite"></pre><p class="quiet">'+mode+'</p></section></div></div>';
}

function highlight(s){
 const rx=/(\/\/[^\n]*|"(?:[^"\\]|\\.)*"|\b(?:public|class|static|void|int|double|boolean|new|import|if|else|for|while|return|try|catch|private|abstract|interface|extends|implements|throw|final)\b|\b\d+(?:\.\d+)?\b)/g;
 let out='',off=0;
 for(const m of s.matchAll(rx)){const x=m[0];out+=esc(s.slice(off,m.index))+'<span class="'+(x.startsWith('//')?'comment':x.startsWith('"')?'str':/^\d/.test(x)?'number':'kw')+'">'+esc(x)+'</span>';off=m.index+x.length;}
 return out+esc(s.slice(off))+'\n';
}
function graderCategory(code){
 const map={
  zero:l('Проверь, что алгоритм корректно обрабатывает ноль.','Алгоритмнің нөлді дұрыс өңдейтінін тексер.','Check how your algorithm handles zero.'),
  negative:l('Проверь отрицательные значения и знаки.','Теріс мәндер мен таңбаларды тексер.','Check negative values and signs.'),
  boundary:l('Проверь границу диапазона и соседние значения.','Аралық шегін және көрші мәндерді тексер.','Check the boundary and the values next to it.'),
  duplicate:l('Проверь повторяющиеся значения и команды.','Қайталанатын мәндер мен командаларды тексер.','Check repeated values and operations.'),
  state:l('Проверь независимость объектов и состояние после неуспешной операции.','Объектілердің тәуелсіздігін және сәтсіз әрекеттен кейінгі күйін тексер.','Check independent objects and state after a rejected operation.'),
  empty:l('Проверь пустые данные и последовательность нулевой длины.','Бос дерек пен ұзындығы нөл тізбекті тексер.','Check empty input or a sequence of length zero.'),
  format:l('Проверь точный формат, пробелы, регистр и переносы строк.','Нақты пішімді, бос орындарды, регистр мен жолдардың бөлінуін тексер.','Check format, spacing, case, and line breaks.'),
  behavior:l('Проверь все описанные правила, включая отказ без побочных эффектов.','Сипатталған барлық ережені, соның ішінде күйді өзгертпей бас тартуды тексер.','Check all stated rules, including rejection without side effects.'),
 };
 return Object.hasOwn(map,code)?map[code]:'';
}
function showRun(t){
const o=state.output[workspaceKey(t)];const el=$('#out');if(!el)return;
if(!o){el.textContent=l('Пока ничего не запущено.','Әлі ештеңе орындалған жоқ.');return;}
const status=statusText[o.status]??statusText.failed; const category=graderCategory(o.diagnostic);
const draft=state.drafts[workspaceKey(t)];
if(o.snapshot&&draft&&(draft.code!==o.snapshot.code||draft.input!==o.snapshot.input)){el.textContent=l('Код или ввод изменились. Запусти проверку заново. Прошлый зачёт сохранён.','Код не кіріс өзгерді. Қайта тексер. Алдыңғы нәтиже сақталды.');return;}
el.textContent=l(...status)+(o.count?' · '+o.count:'')+(o.stdout?'\n'+o.stdout:'')+(o.stderr?'\n'+o.stderr:'')+(o.status==='contract_error'?'\n'+l('Проверь объявленный в условии метод или класс и его поведение на разных входах.','Шартта көрсетілген әдісті не класты және оның әртүрлі кірістегі әрекетін тексер.','Check the required method or class signature and its behavior on multiple inputs.'):o.hidden?'\n'+(category||l('Не прошёл скрытый тест. Проверь граничные случаи.','Жасырын тест өтпеді. Шеткі жағдайларды тексер.')):'')+(o.sample?'\n'+l('Ожидалось:','Күтілген:')+' '+o.sample.expected+'\n'+l('Получилось:','Алынған:')+' '+o.sample.actual:'')+(o.tip==='long_line'?'\n'+l('Совет по стилю: отдельно вынеси длинное выражение или инструкцию на несколько строк, если так легче читать. На зачёт это не влияет.','Стиль кеңесі: ұзақ өрнекті не нұсқауды бірнеше жолға бөліп жазсаң, оқу оңайырақ болуы мүмкін. Бұл бағалауға әсер етпейді.'):'');
}
function bindTask(t){
 const code=$('#code'),stdin=$('#stdin'),layer=$('.editor-layer');
 const sync=()=>{layer.scrollTop=code.scrollTop;layer.scrollLeft=code.scrollLeft};
 const paint=()=>{layer.innerHTML=highlight(code.value);sync()};
 const key=workspaceKey(t);
 const save=()=>{state.drafts[key]={code:code.value,input:stdin.value};persist();};
 code.addEventListener('input',()=>{paint();save();showRun(t)});code.addEventListener('scroll',sync);stdin.addEventListener('input',()=>{save();showRun(t)});paint();showRun(t);
 for(const action of ['run','check'])$('#'+action).addEventListener('click',async()=>{
  const here=location.hash;save();const snapshot={...state.drafts[key]};$('#run').disabled=$('#check').disabled=true;$('#out').setAttribute('aria-busy','true');$('#out').textContent=action==='check'?
  l('Компиляция и независимые проверки…','Компиляция және тәуелсіз тексерулер…','Compiling and running independent checks…'):
  l('Компиляция и запуск…','Компиляция және іске қосу…','Compiling and running…');
  try{const r=await fetch('/api/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...snapshot,task:t.id})});const o=await r.json();if(action==='check'&&o.status==='passed'&&t.contractRevision&&o.contractRevision!==t.contractRevision)o.status='outdated_runner';o.snapshot=snapshot;state.output[key]=o;if(o.status==='passed'&&action==='check'){if(snapshot.code.split(/\r?\n/).some(line=>line.length>120))o.tip='long_line';if(t.contract)state.contractPassed[t.id]=t.contractRevision??true;if(t.independent&&!state.independentPassed.includes(t.id))state.independentPassed.push(t.id);if(t.assessment)state.examTasks[t.id]=true;else if(t.id==='library')state.projectPassed=true;else{const m=ownerOf(t);if(m){const p=progress(m);if(!p.passedTasks.includes(t.id))p.passedTasks.push(t.id);}else if([...finalPractice,...extrasPractice,...extensionPractice].some(p=>p.id===t.id)&&!state.optionalPassed.includes(t.id))state.optionalPassed.push(t.id);}}}
  catch{state.output[key]={status:'failed',snapshot};}
  persist();if(location.hash===here&&$('#run')){$('#run').disabled=$('#check').disabled=false;$('#out').setAttribute('aria-busy','false');showRun(t);if(taskDone(t)){$('[data-contract-recheck]')?.remove?.();$('#sidebar').innerHTML=railHtml(here.slice(1));}}
 });
}




const sources=[
['freeCodeCamp — Java Programming for Beginners','https://www.freecodecamp.org/news/learn-java-programming/',l=>l('Практическое руководство по Java, уроки по основам и ООП','Java практикасы: негіздер және ООП')],
['freeCodeCamp — Java OOP (3:28:38)','https://www.youtube.com/watch?v=A74TOX803D0&t=12518s',l=>l('Дополнительное видео об ООП; синтаксис сверяй по Java 21','ООП туралы қосымша бейне; синтаксисті Java 21 бойынша тексер','An OOP video chapter; use Java 21 docs for language details'),'Video · EN'],
['O’Reilly — Head First Java, 3rd Edition','https://www.oreilly.com/library/view/head-first-java/9781492091646/',l=>l('Книга с пошаговыми упражнениями по Java и ООП','Java және ООП бойынша қадамдық жаттығулар кітабы')],
['Stepik — Легкий старт в Java. Вводный курс для чайников','https://stepik.org/course/90684/promo',l=>l('Ориентир по постепенному усложнению заданий; задачи в тренажёре написаны отдельно','Тапсырманы біртіндеп күрделендіруге бағдар; жаттықтырғыш есептері дербес жазылған')],
['Metanit — Руководство по Java','https://metanit.com/java/tutorial/',l=>l('Справочник для типов, методов, ООП и коллекций','Типтер, әдістер, ООП және коллекциялар анықтамалығы')],
['JavaGuru — структура курсов','https://www.youtube.com/watch?v=0sqWWd43XDM',l=>l('Русскоязычный маршрут по Java Core; дополнительное видео','Java Core бойынша орысша бағыт; қосымша бейне')],
['JavaGuru — Java Core','https://javaguru.by/freecourses',l=>l('Авторская подборка уроков по классам, ООП и коллекциям','Кластар, ООП және коллекциялар бойынша авторлық сабақтар')],
['dev.java — Java Language Basics','https://dev.java/learn/language-basics/',l=>l('Основные типы, операторы, условия и циклы','Негізгі типтер, операторлар, шарттар және циклдер')],
['dev.java — Learn Java','https://dev.java/learn/',l=>l('Классы, интерфейсы, обобщения и коллекции','Кластар, интерфейстер, жалпылау және коллекциялар')],
['Oracle — Java SE 21 API','https://docs.oracle.com/en/java/javase/21/docs/api/index.html',l=>l('Контракты Scanner, String и коллекций','Scanner, String және коллекция келісімшарттары')],
['Oracle — JLS 21','https://docs.oracle.com/javase/specs/jls/se21/html/index.html',l=>l('Типы, выражения, классы и исключения','Типтер, өрнектер, кластар және ерекше жағдайлар')],
['University of Helsinki — Java Programming','https://java-programming.mooc.fi/',l=>l('Дополнительная практика; сверяй версию Java','Қосымша практика; Java нұсқасын тексер')],
['University of Helsinki — Working with objects','https://java-programming.mooc.fi/part-4/',l=>l('Связь ООП и коллекций; курс на более ранней версии Java','ООП пен коллекция байланысы; Java тілі бұрынғы нұсқада','Objects in collections; uses an older Java version'),'Course · EN'],
['MIT OpenCourseWare — Testing','https://ocw.mit.edu/ans7870/6/6.005/s16/classes/03-testing/',l=>l('Как выбирать граничные случаи и проверять поведение','Шеткі жағдайларды таңдау және бағдарламаның әрекетін тексеру','How to choose boundary cases and test behavior'),'Course · EN'],
['Microsoft Developer — Java for Beginners','https://www.youtube.com/watch?v=LQbfmH8gTZo',l=>l('Необязательное вводное видео на английском','Ағылшын тіліндегі қосымша кіріспе бейне')],
['Git — Pro Git','https://git-scm.com/book/en/v2',l=>l('Книга: рабочая папка, индекс и коммиты','Кітап: жұмыс қалтасы, индекс және коммиттер')]
];


const refTitles={
 'javac.html':'Oracle: javac',
 'java.html':'Oracle: java launcher',
 'Scanner.html':'Oracle: Scanner API',
 'String.html':'Oracle: String API',
 'Map.html':'Oracle: Map API',
 'LinkedHashSet.html':'Oracle: LinkedHashSet API',
 'jls-4.html':'JLS 4: Types, Values, and Variables',
 'jls-8.html':'JLS 8: Classes',
 'jls-9.html':'JLS 9: Interfaces',
 'jls-10.html':'JLS 10: Arrays',
 'jls-11.html':'JLS 11: Exceptions',
 'jls-14.html':'JLS 14: Blocks and Statements',
 'jls-15.html':'JLS 15: Expressions',
 'Git-Basics-Recording-Changes-to-the-Repository':'Pro Git: Recording Changes'
};
const JLS='https://docs.oracle.com/javase/specs/jls/se21/html/';
const javaAPI='https://docs.oracle.com/en/java/javase/21/docs/api/java.base/';
const exactRefs={
 'Dev.java · Getting started':'https://dev.java/learn/getting-started/',
 'JDK 21 · java & javac':'https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html',
 'Java 21 · Scanner':javaAPI+'java/util/Scanner.html',
 'Java 21 · Math':javaAPI+'java/lang/Math.html',
 'Java 21 · Arrays':javaAPI+'java/util/Arrays.html',
 'Java 21 · String, StringBuilder, Pattern':javaAPI+'java/lang/String.html',
 'Java 21 · Object':javaAPI+'java/lang/Object.html',
 'Java 21 · Integer, AutoCloseable':javaAPI+'java/lang/Integer.html',
 'Java 21 · LocalDate, Files, Stream, Optional':'https://dev.java/learn/',
 'Java 21 · java.util':javaAPI+'java/util/package-summary.html',
 'Pro Git · 1–3':'https://git-scm.com/book/ru/v2',
 'Git · Reference':'https://git-scm.com/docs',
};
function courseSource(label){
 if(Object.hasOwn(exactRefs,label))return exactRefs[label];
 const chapter=label.match(/^JLS 21 §(\d+)/)?.[1];
 if(chapter)return JLS+'jls-'+chapter+'.html';
 const part=label.match(/^Helsinki MOOC · (\d+)/)?.[1];
 return part?'https://java-programming.mooc.fi/part-'+part+'/':'https://dev.java/learn/';
}
function overviewSourceRows(){
 return curriculum.map(m=>'<section class="source-card"><h3>'+txt(m.title)+'</h3><ul>'+m.sources.map(label=>
 '<li><a href="'+esc(courseSource(label))+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a></li>').join('')+'</ul></section>').join('');
}
function glossaryPage(){
 return pageIntro('Java Core',ui('Словарь терминов','Терминдер сөздігі','Glossary'),ui('Единые термины на трёх языках.','Үш тілдегі ортақ терминдер.','Consistent terminology across the three course languages.'))+
 '<div class="sources-list" data-glossary>'+glossary.map(g=>'<section class="card source-card" id="term-'+esc(g.id)+'"><h2>'+txt(g.term)+'</h2><p>'+inline(g.definition)+'</p><small>'+esc(Object.values(g.term).join(' · '))+'</small><p><a href="'+esc(g.source.url)+'" target="_blank" rel="noopener noreferrer">'+esc(g.source.title)+'</a></p></section>').join('')+'</div>';
}
function sourcePage(){
 const perModule=modules.map(m=>{
  const refs=[...(workbookData.workbookReferences?.[m.id]??[])];
  if(m.id==='start')refs.unshift('https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html');
  const items=[...new Set(refs)].map(url=>{
   const parsed=new URL(url), label=refTitles[parsed.pathname.split('/').at(-1)]??parsed.hostname;
   return '<li><a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a></li>';
  }).join('');
  return '<section class="source-card" data-source-module="'+esc(m.id)+'"><h3>'+txt(m.title)+'</h3><ul>'+items+'</ul></section>';
 }).join('');
 return pageIntro('Java Core',ui('Источники курса','Курс дереккөздері','Course sources'),ui('По этим материалам сверены уроки. Теория, примеры и задания написаны специально для этого курса.','Сабақтар осы материалдар бойынша тексерілді. Теория, мысалдар және тапсырмалар осы курс үшін арнайы жазылды.','These references were used to verify the lessons. The theory, examples, and exercises were written for this course.'))+
 '<div class="card progress-actions">'+goLink('glossary',ui('Словарь терминов','Терминдер сөздігі','Glossary'),'secondary')+'<a href="https://static.teachcomputing.org/pedagogy/QR11-PRIMM.pdf" target="_blank" rel="noopener noreferrer">'+ui('Методика PRIMM','PRIMM әдістемесі','PRIMM teaching method')+'</a></div>'+
 '<section class="card"><h2>'+ui('Справочники по модулям','Модульдер бойынша анықтамалықтар','References by module')+'</h2><div class="sources-list">'+overviewSourceRows()+'</div>'+
 '<details><summary>'+ui('Источники предыдущих уроков','Алдыңғы сабақ дереккөздері','References for previous lessons')+'</summary><div class="sources-list">'+perModule+'</div></details></section>'+
 '<section class="card"><h2>'+ui('Источники по углублению','Тереңдету дереккөздері','Beyond the basics references')+'</h2><div class="sources-list">'+extensionLessons.map(e=>'<section class="source-card"><h3>'+txt(e.title)+'</h3><ul>'+e.sources.map(ref=>'<li><a href="'+esc(ref.url)+'" target="_blank" rel="noopener noreferrer">'+esc(ref.title)+'</a></li>').join('')+'</ul></section>').join('')+'</div></section>'+
 '<section><h2>'+ui('Курсы, книги и видео','Курстар, кітаптар және бейнелер','Courses, books, and videos')+'</h2><div class="sources-list">'+sources.map(([title,url,desc,kind])=>'<article class="card source-card"><span class="section-label">'+esc(kind??'Java')+'</span><h3><a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(title)+' <span aria-hidden="true">↗</span></a></h3><p>'+esc(desc(l))+'</p></article>').join('')+'</div></section>';
}

function practicePage(){
 const select='<label for="practice-filter">'+ui('Уровень задачи','Есеп деңгейі','Exercise level')+'</label> <select id="practice-filter"><option value="">'+ui('Все уровни','Барлық деңгей','All levels')+'</option><option value="A">A</option><option value="B">B</option><option value="C">C</option><option value="D">D</option><option value="X">X · '+ui('Дополнительный вызов','Қосымша күрделі есеп','Extra challenge')+'</option></select>';
 return pageIntro('Java Lab',ui('Задачи и проекты','Есептер мен жобалар','Exercises and projects'),ui('A и B закрепляют базу, C проверяет правила и границы, D собирает их в мини-проект. X — необязательная задача повышенной сложности.','A және B негізді бекітеді, C ережелер мен шектерді тексереді, D оларды шағын жобаға біріктіреді. X — міндетті емес күрделі есеп.','A and B practice the basics, C tests rules and boundaries, and D brings them together in a mini-project. X is an optional challenge.'))+
 '<div class="card filter-bar">'+select+'</div>'+modules.filter(m=>m.tasks.length).map(m=>'<section class="card exercise-group"><h2>'+txt(m.title)+'</h2>'+moduleTasks(m).map(row).join('')+'</section>').join('')+'<section class="card exercise-group"><h2>'+ui('Итоговый проект','Қорытынды жоба','Final project')+'</h2>'+[finalTask,...finalPractice].map(row).join('')+'</section>';
}
function bindPractice(){
 const select=$('#practice-filter');if(!select)return;
 select.addEventListener('change',()=>{
  for(const group of main.querySelectorAll('.exercise-group')){
   let show=false;
   for(const r of group.querySelectorAll('[data-grade]')){r.hidden=!!select.value&&select.value!==r.dataset.grade;if(!r.hidden)show=true;}
   group.hidden=!show;
  }
 });
}


const extensionTitle=()=>ui('Углубление Java Core','Java Core-ды тереңдету','Beyond the basics');
function extensionPage(lesson){
 if(!lesson)return pageIntro('Java 21',extensionTitle(),ui('Необязательная ветка после основ. Она не заменяет уровень про базы данных.','Негіздерден кейінгі қосымша бағыт. Дерекқор деңгейін алмастырмайды.','An optional follow-on after Level 0. It does not replace the database level.'))+
 card('<ol class="course-steps">'+extensionLessons.map(e=>step('extension/'+e.id,txt(e.title),'read',state.extension[e.id]?.done===true)).join('')+'</ol>');
 const i=extensionLessons.indexOf(lesson), q=lesson.question, answer=state.extension[lesson.id], next=extensionLessons[i+1];
 return '<article class="reading-page" data-extension-lesson="'+esc(lesson.id)+'">'+crumbs(null,extensionTitle())+pageIntro(extensionTitle()+' · '+(i+1)+' / '+extensionLessons.length,txt(lesson.title),inline(lesson.goal))+
 '<section class="card reading-body">'+lesson.sections.map(s=>'<section class="reading-deep"><h2>'+txt(s.title)+'</h2><p>'+inline(s.text)+'</p></section>').join('')+
 '<div class="example"><div>'+ui('Пример Java 21','Java 21 мысалы','Java 21 example')+'</div>'+pre(lesson.code)+'</div><details class="plain-explanation"><summary>'+ui('Ожидаемый вывод','Күтілетін шығыс','Expected output')+'</summary>'+pre(lesson.exampleOutput)+'</details>'+
 '<section class="reading-deep"><h2>'+ui('Попробуй сам','Өзің жасап көр','Try it')+'</h2><p>'+inline(lesson.practice)+'</p></section>'+
 '<section class="reading-deep"><h2>'+ui('Проверь себя','Өзіңді тексер','Check your understanding')+'</h2><p>'+inline(q.prompt)+'</p><div class="choices">'+q.options.map((o,k)=>'<button data-extension-answer="'+k+'"'+(answer?.pick===k?' aria-pressed="true" class="'+(k===q.answer?'correct':'incorrect')+'"':' aria-pressed="false"')+'>'+inline(o)+'</button>').join('')+'</div>'+
 (answer?'<div class="quiz-feedback" role="status"><strong>'+(answer.pick===q.answer?ui('Верно.','Дұрыс.','Correct.'):ui('Правильный ответ: ','Дұрыс жауап: ','Correct answer: ')+inline(q.options[q.answer]))+'</strong><p>'+inline(q.why)+'</p></div>':'')+'</section></section>'+
 '<footer class="lesson-footer">'+goLink('extension',extensionTitle(),'secondary')+ (lesson.id==='streams'?goLink('task/extension-streams-lab',ui('Решить задачу циклом и Stream API','Есепті циклмен және Stream API арқылы шешу','Solve with loops and streams')):'')+(next?goLink('extension/'+next.id,ui('Следующий урок','Келесі сабақ','Next lesson')):'')+'</footer></article>';
}
function bindExtension(lesson){
 if(!lesson)return;
 for(const button of main.querySelectorAll('[data-extension-answer]'))button.addEventListener('click',()=>{
  const pick=Number(button.dataset.extensionAnswer);
  state.extension[lesson.id]={pick,done:pick===lesson.question.answer||state.extension[lesson.id]?.done===true};
  persist();render();main.querySelector('[data-extension-answer="'+pick+'"]')?.focus();
 });
}
function reviewPage(){
 const queued=allQuestions().filter(q=>state.queue[q.id]).length, due=scheduledQuestions().length;
 const topics=Object.fromEntries([...modules,...curriculum].map(m=>[m.id,m.title]));
 const upcoming=Object.entries(state.review).filter(([id])=>findQuestion(id)).sort((a,b)=>a[1].dueAt-b[1].dueAt).slice(0,20);
 const date=n=>new Intl.DateTimeFormat(state.lang==='en'?'en-US':state.lang==='kk'?'kk-KZ':'ru-RU',{dateStyle:'medium'}).format(new Date(n));
 return pageIntro('Level 0',ui('Повторение','Қайталау','Review'),ui('Исправляй ошибки сразу и возвращайся к ним по графику 1, 3, 7, 14 и 30 дней.','Қателерді бірден түзеп, 1, 3, 7, 14 және 30 күннен кейін қайтала.','Review mistakes right away, then revisit them after 1, 3, 7, 14 and 30 days.'))+
 card('<p>'+ui('Ошибок для немедленного разбора','Бірден талдайтын қателер','Mistakes to review now')+': '+queued+' · '+ui('По графику сегодня','Бүгін кесте бойынша','Due by today')+': '+due+'</p><div class="progress-actions">'+
 (queued?'<button id="start-repeat" class="secondary">'+ui('Разобрать ошибки','Қателерді талдау','Review mistakes')+'</button>':'')+
 (due?'<button id="start-scheduled" class="primary">'+ui('Начать повтор по графику','Кесте бойынша қайталауды бастау','Start scheduled review')+'</button>':'')+'</div>')+
 (upcoming.length?card('<h2>'+ui('График по темам','Тақырып бойынша кесте','Review schedule by topic')+'</h2><ul>'+upcoming.map(([id,item])=>'<li>'+txt(topics[item.topicId]??findQuestion(id).question)+' · '+esc(date(item.dueAt))+'</li>').join('')+'</ul>'):'');
}
function render(){
 const path=location.hash.slice(1)||'route',r=lessonAt(path),m=modules.find(x=>x.id===path),track=trackFrom(path);
 document.documentElement.lang=state.lang;showStorageWarning();
 document.body.dataset.view=path==='route'?'home':path==='setup'?'setup':(path.startsWith('task/')||path.startsWith('independent/'))?'lab':r||track?.lesson?'reading':'course';
 $('#nav').setAttribute('aria-label',l('Разделы','Бөлімдер'));
 $('.skip').textContent=l('К содержанию','Мазмұнға');
 const nav=[['route',ui('Обзор','Шолу','Overview')],['syllabus',ui('Программа','Бағдарлама','Syllabus')],['practice',ui('Практика','Практика')],['progress',ui('Прогресс','Ілгерілеу','Progress')],['sources',ui('Источники','Дереккөздер')]];
 const navPath=(track||path==='legacy-syllabus'||activeModule(path)&&!path.startsWith('task/')||path==='extension'||path.startsWith('extension/'))?'syllabus':path.startsWith('task/')?'practice':path==='repeat'||path==='final'||path.startsWith('quiz/')?'progress':path;
 $('#nav').innerHTML=nav.map(([id,label])=>'<a href="#'+id+'" '+(navPath===id?'aria-current="page" class="active"':'')+'>'+label+'</a>').join('');
 $('#languages').innerHTML=[['ru','Русский'],['kk','Қазақша'],['en','English']].map(([a,label])=>'<button data-lang="'+a+'" lang="'+a+'" aria-label="'+label+'" aria-pressed="'+(state.lang===a)+'">'+a.toUpperCase()+'</button>').join('');
 for(const b of $('#languages').querySelectorAll('[data-lang]'))b.onclick=()=>{state.lang=b.dataset.lang;persist();const y=window.scrollY;render();$('#languages [data-lang="'+state.lang+'"]')?.focus({preventScroll:true});window.scrollTo(0,y);};
 $('#sidebar').innerHTML=railHtml(path);
 if(track){
  const {m,lesson}=track;
  if(lesson){state.resume=path;persist();main.innerHTML=trackReading(m,lesson);bindTrackReading(m,lesson);}
  else{
   main.innerHTML=trackModule(m);
   if(m.id==='workflow')bindGitSimulator(main,state.lang,state.gitSimulation,next=>{
    state.gitSimulation=next;persist();$('#sidebar').innerHTML=railHtml(path);
    if(gitSimulationComplete(next))render();
   });
  }
  return;
 }
 if(r){state.last=r.m.id;state.resume=path;persist();main.innerHTML=readingPage(r.m,r.n);bindReading(r.m,r.n);return;}
 if(m){
  state.last=m.id;persist();main.innerHTML=modulePage(m);
  for(const t of m.gitPractice??[])$('#'+t.id)?.addEventListener('change',e=>{
   const p=progress(m), checks=new Set(p.gitChecks??[]);
   if(e.target.checked)checks.add(t.id);else checks.delete(t.id);
   p.gitChecks=[...checks];
   if(t.id===m.gitPractice[0].id)p.manual=e.target.checked;
   persist();render();$('#'+t.id)?.focus();
  });
  return;
 }
 if(path==='route')main.innerHTML=route();
 else if(path==='setup')main.innerHTML=setupGuide(state.lang);
 else if(path==='syllabus')main.innerHTML=trackSyllabus();
 else if(path==='legacy-syllabus')main.innerHTML=legacySyllabusPage();
 else if(path==='readiness')main.innerHTML=readiness();
 else if(path==='banking-project'||/^banking\/\d+$/.test(path)){
  const stage=Math.max(1,Math.min(14,Number(path.split('/')[1])||1));
  main.innerHTML=renderBankingProject(state.lang,stage,state.banking);
  bindBankingProject(main,state.lang,stage,state.banking,next=>{state.banking=next;persist();});
 }
 else if(path==='progress'){main.innerHTML=progressPage();bindBackup();}
 else if(path==='practice'){main.innerHTML=practicePage();bindPractice();}
 else if(path==='sources')main.innerHTML=sourcePage();
 else if(path==='glossary')main.innerHTML=glossaryPage();
 else if(path==='extension'||path.startsWith('extension/')){
  const slug=path.slice('extension/'.length), lesson=extensionLessons.find(e=>e.id===slug);
  main.innerHTML=extensionPage(lesson);bindExtension(lesson);
 }
 else if(path==='final')main.innerHTML=finalPage();
 else if(path==='repeat'){
  main.innerHTML=reviewPage();
  for(const [button,id] of [['start-repeat','repeat'],['start-scheduled','scheduled']])$('#'+button)?.addEventListener('click',()=>{startQuiz(id);persist();location.hash='quiz/'+id;});
 }

else if(path.startsWith('quiz/')){
  const id=path.split('/')[1],target=curriculum.find(m=>trackId(m)===id);
  if(!target&&!['repeat','scheduled','final'].includes(id)&&!modules.some(x=>x.id===id)){main.innerHTML=trackSyllabus();return;}
  if(id==='final'&&!finalUnlocked()){main.innerHTML=finalPage();return;}
  if(target){const s=trackStats(target);if(s.read!==s.total||s.passed!==s.required){main.innerHTML=trackModule(target);return;}}
  state.resume=path;persist();main.innerHTML=quizPage(id);bindQuiz(id);
 }
 else if(path.startsWith('task/')||path.startsWith('independent/')){
  let task=tasks().find(x=>x.id===path.split('/')[1]);
  if(!task){main.innerHTML=practicePage();bindPractice();return;}
  if(task.assessment&&!finalUnlocked()){main.innerHTML=finalPage();return;}
  if(path.startsWith('independent/')||task.soloOnly){
    const owner=curriculum.find(m=>soloFor(m)?.id===task.id);
    if(!owner){main.innerHTML=practicePage();bindPractice();return;}
    const s=trackStats(owner);
    if(s.read!==s.total||s.passed!==s.required){main.innerHTML=trackModule(owner);return;}
    task={...task,independent:true};
  }
  state.resume=path;persist();main.innerHTML=taskPage(task);bindTask(task);
 }
 else main.innerHTML=trackSyllabus();
}
main.tabIndex=-1;
$('.skip').onclick=e=>{e.preventDefault();main.focus();};
window.addEventListener('hashchange',()=>{
 render();
 window.scrollTo(0,0);
 const heading=main.querySelector?.('h1');
 if(heading){heading.tabIndex=-1;heading.classList.add('route-heading');heading.focus({preventScroll:true});}
 else main.focus({preventScroll:true});
});
render();
