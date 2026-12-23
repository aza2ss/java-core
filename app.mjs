import {createBrowserShell} from './src/app/bootstrap.mjs';
import {createLearnerStore,newLearnerState} from './src/app/state.mjs';
import {makeDatabaseCourse,sqlCreditGuide} from './src/components/database-course.mjs';
import {makeSqlReview,noteSqlCheckpointMiss,retainLegacySqlMisses} from './src/components/sql-review.mjs';
import {courseOverview,sqlPublishedCompletion} from './src/components/course-overview.mjs';
import {sqlCatalogue} from './content/level-1/catalogue.mjs';
import {availableLevel,levelRegistry} from './src/app/registry.mjs';
import {makeLevelControls} from './src/components/level-controls.mjs';
import {createCourseRouter,lessonUrl,trackId,trackPath,sqlNavigation,sqlReviewPath} from './src/app/router.mjs';
import {createJavaLab,highlight,runnerStatusLabel} from './src/components/java-lab.mjs';
import {escapeHtml as esc} from './src/components/html.mjs';
import * as runtime from './course-runtime.mjs';
import {createBackupPanel} from './src/components/backup-panel.mjs';
import {lessonEvidence} from './src/progress/lesson-evidence.mjs';
import {sampleModule,validModuleSample,MODULE_REVISION} from './src/assessments/module-sampling.mjs';
import {examLength, minOverall, minPerDomain, sampleExam, validExamSample, scoreExam, focusQuestions} from './src/assessments/attempt.mjs';
import {reviewAfter, reviewDue} from './src/assessments/schedule.mjs';
import {trackCredit,moduleCheckpoint,minCheckpoint} from './src/progress/mastery-state.mjs';
import {curriculum} from './content/level-0/curriculum.mjs';
import {glossary} from './content/level-0/glossary.mjs';
import {moduleAssessmentBank} from './content/level-0/module-assessment.mjs';
import {targetedPractice} from './content/level-0/targeted-practice.mjs';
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
const store=createLearnerStore(undefined,{registry:levelRegistry});
const state=store.forLevel('level-0')??newLearnerState();
const sqlFallback=newLearnerState();
let viewedLevel=store.activeLevelId;
function persist(){
 const saved=store.save();
 showStorageWarning();
 return saved;
}
const l=(ru,kk,en)=>state.lang==='kk'?kk:state.lang==='en'?(en??englishUI[ru]??ru):ru;
const txt=x=>esc(x?.[state.lang]??x?.ru??'');
const ui=(r,k,e)=>esc(l(r,k,e));
function showStorageWarning(){
 const storageProblem=store.problem;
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


const readDone=(m,n)=>progress(m).read?.includes(n)===true;
const ownerOf=t=>modules.find(m=>m.tasks.some(x=>x.id===t.id));
const ownerTrack=t=>curriculum.find(m=>m.taskIds.includes(t.id)||(targetedPractice[m.id]??[]).some(x=>x.id===t.id));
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
 const recent=state.resume??'', currentTrack=trackFrom(recent), bridge=transitionFrom(recent);
 if(bridge)return {path:recent,name:bridge.task?taskName(bridge.task):transitionTitle(bridge)};
 if(currentTrack&&!currentTrack.lesson){const [path,name]=nextInTrack(currentTrack.m);return {path,name};}
 if(recent==='final')return {path:recent,name:destinationLabel(null)};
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
const trackProgress=m=>state.progress[trackId(m)]??={passedTasks:[],quizPassed:false,read:[]};
const trackReads=(m,l,learner=state)=>(learner===state?trackProgress(m):learner.progress[trackId(m)])?.read?.includes(m.lessons.indexOf(l)+1)||
 (l.legacy&&learner.progress[l.legacy.split('/')[0]]?.read?.includes(Number(l.legacy.split('/')[1])))||false;
const trackTasks=m=>m.taskIds.map(id=>tasks().find(t=>t.id===id)).filter(Boolean);
const tasksForTrack=m=>[...trackTasks(m),...(targetedPractice[m.id]??[])];
const tasksForLesson=(m,l)=>tasksForTrack(m).filter(t=>t.id===l.practiceId||t.lessons?.includes(l.id));
const soloFor=m=>trackTasks(m).filter(t=>t.optional&&t.grade!=='X').sort((a,b)=>b.grade.localeCompare(a.grade))[0]??
 trackTasks(m).find(t=>t.soloOnly)??trackTasks(m).find(t=>t.grade!=='X');
const trackRequired=m=>trackTasks(m).filter(t=>!t.optional&&!t.soloOnly);
const destinationLabel=m=>m?txt(m.title):ui('Итоговая проверка','Қорытынды тексеру','Final assessment');
const transitionPath=(m,repeat=false,task)=>'transition/'+m.id+'/'+(nextModule(m)?.id??'final')+(repeat?'/repeat':'')+(task?'/'+task.id:'');
const transitionTitle=({m,next})=>txt(m.title)+' → '+destinationLabel(next);
const transitionTaskList=m=>{
 const required=trackRequired(m);
 if(required.length)return required;
 const solo=soloFor(m);
 return solo?.soloOnly?[solo]:[];
};
const transitionTaskDone=t=>taskDone(t)&&(!t.soloOnly||state.independentPassed.includes(t.id));
const router=createCourseRouter({curriculum,modules,workbook,transitionTasks:transitionTaskList});
const {trackFrom,lessonAt,transitionFrom,activeModule,nextModule}=router;
function continueTransition(next,skip=false){
 return [next?trackPath(next):'final',skip?ui('Пропустить','Өткізіп жіберу','Skip'):
  ui('Перейти к: ','Өту: ','Continue to: ')+destinationLabel(next)];
}
const transitionAction=m=>goLink(transitionPath(m),ui('Практика перед переходом →','Өту алдындағы практика →','Practise before moving on →'),'secondary');
const transitionUnread=m=>m.lessons.find(l=>!trackReads(m,l));
const transitionTaskPath=(bridge,t)=>transitionPath(bridge.m,bridge.repeat,t);
const trackQuestion=(m,lesson)=>{
 const q=lesson.check??lesson.predict;
 return {id:'check-'+lesson.id,topicId:m.id,question:q.prompt,options:q.options,answer:q.answer,why:q.why,
 code:lesson.check?.code??(lesson.check?'':lesson.code),input:q.input??(lesson.check?'':lesson.input??'')};
};
const trackBank=m=>moduleAssessmentBank[m.id]??[];
const trackAll=curriculum.flatMap(trackBank);
const archivedLessons=curriculum.flatMap(m=>m.lessons.filter(l=>l.check||l.predict).map(l=>trackQuestion(m,l)));
const allQuestions=()=>[...all,...archivedLessons,...trackAll];
const findQuestion=id=>questionLookup.get(id);
const questionLookup=new Map(allQuestions().map(q=>[q.id,q]));
const learnerTrackTask=(learner,t)=>creditForTask(learner,t,ownerOf(t)?.id);
const trackStats=m=>learnerTrackStats(m,state);
function learnerTrackStats(m,learner){
 const need=trackRequired(m),git=m.id==='workflow', gp=git?gitSimulationProgress(learner.gitSimulation):null;
 return {total:m.lessons.length,read:m.lessons.filter(l=>trackReads(m,l,learner)).length,required:git?gp.total:need.length,
  passed:git?gp.done:need.filter(t=>learnerTrackTask(learner,t)).length,
  standalone:git?gp.complete:learner.independentPassed?.includes(soloFor(m)?.id)===true,
  checkpoint:learner.progress[trackId(m)]?.quizPassed===true,gitRequired:git,gitReady:gp?.complete??false};
}
const trackPassed=m=>trackCredit(trackStats(m));
function moduleStatus(m,s=trackStats(m)){
 if(trackCredit(s))return 'passed';
 if(s.read===s.total&&s.passed===s.required)return 'reinforce';
 const activity=s.read||s.passed||s.standalone||s.checkpoint||state.quiz[trackId(m)]?.index>0||
  m.lessons.some(l=>state.openedLessons.includes(l.id)||state.drafts['study-'+l.id]||Object.hasOwn(state.lessonChecks,l.id))||
  tasksForTrack(m).some(t=>taskDone(t)||state.drafts[t.id]||state.drafts['independent-'+t.id])||
  (s.gitRequired&&state.gitSimulation?.actions?.length);
 return activity?'active':'new';
}
function moduleStatusText(status){
 return ({
  new:ui('Не начато','Басталмаған','Not started'),
  active:ui('В процессе','Орындалуда','In progress'),
  reinforce:ui('Требует закрепления','Бекіту қажет','Needs reinforcement'),
  passed:ui('Зачтено','Өтілді','Passed')
 })[status];
}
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
 const javaResume=resume(),sqlResume=database.resumeOverview();
 const java={
  level:'Level 0',kicker:'Java 21 / Level 0',title:ui('Основы Java','Java негіздері','Java Fundamentals'),
  summary:ui('Условия, циклы, методы, ООП и коллекции. В конце ты напишешь консольную библиотеку с нуля.',
   'Шарттар, циклдер, әдістер, ООП және коллекциялар. Соңында консольдік кітапхананы нөлден жазасың.',
   'Learn conditionals, loops, methods, OOP, and collections. Then build a command-line library from scratch.'),
  started:Boolean(state.resume),resume:javaResume,setup:setupPrompt(),program:'syllabus',sources:'sources',
  example:{label:'Main.java',html:highlight('class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, Java!");\n    }\n}'),output:'Hello, Java!'},
  modules:curriculum.map(m=>({status:'available',complete:trackPassed(m),
   lessons:m.lessons.map(l=>({read:trackReads(m,l)})),
   tasks:trackTasks(m).map(t=>({kind:'java',optional:t.optional,done:taskDone(t)}))})),
  outcomes:[ui('Читать, компилировать и отлаживать Java-код.','Java кодын оқу, компиляциялау және жөндеу.','Read, compile, and debug Java code.'),
   ui('Проектировать классы и выбирать коллекции под задачу.','Кластарды жобалау және есепке сай коллекция таңдау.','Design classes and choose collections for the problem.'),
   ui('Проверять поведение программы на обычных и граничных примерах.','Бағдарлама әрекетін қалыпты және шеткі мысалдарда тексеру.','Test program behavior with ordinary and boundary cases.')],
  method:ui('Теория, задачи в редакторе и проверка после каждого модуля. Неверные ответы возвращаются на повторение.','Әр модульде теория, редактордағы есептер және тексеру бар. Қате жауаптар қайталауда қайта шығады.','Read the lessons, solve exercises in the editor, and take a checkpoint. Missed questions come back for review.'),
 };
 const sql={started:Boolean(sqlState().resume),resume:sqlResume,finished:database.finished(),modules:sqlViews.map(view=>view.overviewMetrics())};
 return courseOverview({active:viewedLevel==='level-1'?'level-1':'level-0',ui,link:goLink,meter,java,sql});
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
const moduleTabs=new Map();
function moduleTabBar(m,selected,tabs){
 return '<div class="module-tabs" role="tablist" aria-label="'+ui('Разделы модуля','Модуль бөлімдері','Module sections')+'">'+
 tabs.map(([id,label])=>'<button type="button" role="tab" id="module-tab-'+id+'" aria-controls="module-panel-'+id+'" data-module-tab="'+id+'" aria-selected="'+(selected===id)+'" tabindex="'+(selected===id?'0':'-1')+'">'+label+'</button>').join('')+'</div>';
}
const evidenceFor=(m,lesson)=>lessonEvidence({
 opened:state.openedLessons.includes(lesson.id),
 read:trackReads(m,lesson),
 checked:state.lessonReinforced.includes(lesson.id)||(!!lesson.check&&state.lessonChecks[lesson.id+'-check']===lesson.check.answer),
 independent:tasksForLesson(m,lesson).some(t=>state.independentPassed.includes(t.id)&&taskDone(t))
});
const evidenceText=key=>({
 'new':ui('Не начато','Басталмаған','Not started'),
 'in-progress':ui('В процессе','Орындалуда','In progress'),
 'read':ui('Прочитано','Оқылды','Read'),
 'practised':ui('Закреплено','Бекітілді','Practised'),
 'mastered':ui('Освоено','Меңгерілді','Demonstrated')
})[key];
function nextInTrack(m){
 const s=trackStats(m), current=m.lessons.find(l=>!trackReads(m,l));
 if(current)return [trackPath(m,current),txt(current.title),'lessons'];
 const task=trackRequired(m).find(t=>!taskDone(t));
 if(task)return ['task/'+task.id,taskName(task),'practice'];
 if(m.id==='workflow'&&!s.gitReady)return [trackPath(m),ui('Симулятор Git','Git симуляторы','Git simulator'),'practice'];
 if(!s.checkpoint)return ['quiz/'+trackId(m),ui('Контроль знаний','Білімді тексеру','Checkpoint'),'checkpoint'];
 const solo=soloFor(m);
 if(solo&&!s.standalone)return ['independent/'+solo.id,taskName(solo),'practice'];
 return [transitionPath(m),transitionTitle({m,next:nextModule(m)}),'project'];
}
function compactLesson(m,lesson,index,current){
 const evidence=evidenceFor(m,lesson), active=lesson.id===current;
 return '<li><a class="module-lesson'+(active?' is-next':'')+'" href="#'+esc(trackPath(m,lesson))+'"><span class="lesson-index" aria-hidden="true">'+(['mastered','practised'].includes(evidence)?'✓':String(index+1).padStart(2,'0'))+'</span><span class="lesson-copy"><strong>'+txt(lesson.title)+'</strong><span>'+inline(lesson.goal)+'</span><small>'+(
 m.id==='workflow'?ui('Чтение и команды','Оқу және командалар','Reading and commands'):ui('Чтение и код','Оқу және код','Reading and code'))+'</small></span><span class="lesson-state" data-evidence="'+evidence+'">'+(active?ui('Продолжить →','Жалғастыру →','Continue →'):evidenceText(evidence))+'</span></a></li>';
}
const moduleSummary={
 intro:['Собери и запусти свою первую Java-программу.','Алғашқы Java бағдарламаңды құрып, іске қос.','Build and run your first Java program.'],
 variables:['Научись хранить данные, выбирать типы и читать ввод из консоли.','Деректерді сақтауды, тип таңдауды және консольден оқуды үйрен.','Store data, choose suitable types and read console input.'],
 operators:['Составляй вычисления и проверяй округление и переполнение.','Есептеулерді құрып, дөңгелектеу мен ауқымнан асуды тексер.','Build calculations and check rounding and overflow.'],
 conditions:['Пиши условия, обрабатывай границы и выбирай нужную ветку.','Шарт жазып, шеткі мәндерді тексер және керекті тармақты таңда.','Write conditions, test boundaries and choose the right branch.'],
 loops:['Повторяй действия, считай результаты и отлаживай границы цикла.','Әрекеттерді қайтала, нәтижені сана және цикл шектерін тексер.','Repeat actions, accumulate results and debug loop boundaries.'],
 functions:['Разделяй программу на методы с понятным входом и результатом.','Бағдарламаны кірісі мен нәтижесі айқын әдістерге бөл.','Decompose a program into methods with clear inputs and results.'],
 vectors:['Храни последовательность в массиве, обходи её и проверяй индексы.','Тізбекті массивте сақта, элементтерді арала және индекстерді тексер.','Store a sequence in an array, traverse it and check indices.'],
 strings:['Сравнивай, преобразовывай и собирай текст без ошибок на границах.','Мәтінді шекара қателерінсіз салыстыр, түрлендір және құрастыр.','Compare, transform and build text without boundary mistakes.'],
 objects:['Моделируй состояние объектов и понимай, когда ссылки общие.','Объект күйін модельде және сілтемелер қашан ортақ екенін түсін.','Model object state and recognize shared references.'],
 design:['Выбирай между наследованием, интерфейсом и композицией.','Мұрагерлік, интерфейс және композиция арасынан таңдау жаса.','Choose between inheritance, interfaces and composition.'],
 exceptions:['Распознавай ошибки и завершай работу с ресурсами безопасно.','Қателерді таны және ресурспен жұмысты қауіпсіз аяқта.','Recognize failures and close resources safely.'],
 containers:['Подбирай коллекции под задачу и проверяй обобщённые типы.','Есепке лайық коллекцияны таңда және жалпылама типтерді тексер.','Choose collections for the job and check generic types.'],
 extras:['Проверь ввод-вывод файлов, даты, тесты и простую отладку.','Файлды енгізу-шығару, күндер, тест пен жөндеуді тексер.','Work through file I/O, dates, tests and basic debugging.'],
 workflow:['Сохраняй изменения, читай историю и практикуй Git в симуляторе.','Өзгерістерді сақта, тарихты оқы және Git-ті симуляторда жаттықтыр.','Save changes, read history and practise Git in a simulator.']
};

function trackModule(m){
 const s=trackStats(m), solo=soloFor(m), need=trackRequired(m), practice=tasksForTrack(m), cp=trackBank(m);
 const next=nextInTrack(m), selected=moduleTabs.get(m.id)??'lessons', nextLesson=m.lessons.find(l=>!trackReads(m,l))?.id;
 const tabs=[['lessons',ui('Уроки','Сабақтар','Lessons')],['practice',ui('Практика','Практика','Practice')],
  ['checkpoint',ui('Контроль знаний','Білімді тексеру','Checkpoint')],['project',ui('Проект','Жоба','Project')]];
 const panel=(id,html)=>'<section class="module-panel" data-module-panel="'+id+'" id="module-panel-'+id+'" role="tabpanel" aria-labelledby="module-tab-'+id+'"'+(selected!==id?' hidden':'')+'>'+html+'</section>';
 const lessons='<ol class="module-lessons">'+m.lessons.map((l,i)=>compactLesson(m,l,i,nextLesson)).join('')+'</ol>';
 const graded=s.read===s.total&&s.required===s.passed;
 const mainAction=next[0]===trackPath(m)?'<button type="button" class="primary" data-open-module="practice">'+ui('К практике →','Практикаға →','Open practice →')+'</button>':
 goLink(next[0],ui('Продолжить →','Жалғастыру →','Continue →'));
 const extras=practice.filter(t=>!need.includes(t)&&t.id!==solo?.id);
 const status=moduleStatus(m,s);
 return '<section class="module-head"><div class="module-head-status"><p class="section-label">'+ui('Модуль','Модуль','Module')+' '+(curriculum.indexOf(m)+1)+' / '+curriculum.length+'</p>'+statusPill(status==='passed',moduleStatusText(status))+'</div><div class="module-head-row"><div><h1>'+txt(m.title)+'</h1><p>'+ui(...(moduleSummary[m.id]??['Java Core','Java Core','Java Core']))+'</p></div><div class="module-next">'+mainAction+'<small>'+next[1]+'</small></div></div>'+
 '<div class="module-meter">'+meter(s.read,s.total,ui('Прочитано','Оқылды','Read'))+'<span>'+s.read+' / '+s.total+' '+ui('уроков прочитано','сабақ оқылды','lessons read')+'</span></div></section>'+
 moduleTabBar(m,selected,tabs)+
 panel('lessons',lessons)+panel('practice',modulePractice(m,need,extras,solo,graded))+
 panel('checkpoint',moduleCheckpointPanel(m,s,cp,graded))+
 panel('project',card('<h2>Banking App · '+m.bankId+' / 14</h2><p>'+inline(m.banking)+'</p>'+goLink('banking/'+m.bankId,ui('Открыть этап проекта','Жоба кезеңін ашу','Open project stage'))))+
 (next[0]===transitionPath(m)?'':'<footer class="progress-actions module-transition-link">'+transitionAction(m)+'</footer>');
}

function modulePractice(m,need,extras,solo,graded){
 return (need.length?'<section class="card"><h2>'+ui('Обязательные задачи','Міндетті есептер','Required exercises')+'</h2>'+need.map(row).join('')+'</section>':'')+
 (m.id==='workflow'?renderGitSimulator(state.lang,state.gitSimulation):'')+
 (solo&&graded?card('<h2>'+ui('Самостоятельная работа','Өз бетіңмен жұмыс','Independent work')+'</h2><p>'+ui('Отдельный редактор без подсказок. Обычные черновики не копируются.','Көмексіз бөлек редактор. Қарапайым нобайлар көшірілмейді.','A separate editor with no hints. Practice drafts are not copied.')+'</p>'+goLink('independent/'+solo.id,taskName(solo),'secondary')):'')+
 (extras.length?'<details class="card"><summary>'+ui('Дополнительные задачи','Қосымша есептер','Optional exercises')+' · '+extras.length+'</summary>'+extras.map(row).join('')+'</details>':'');
}
const repeatPrompt=()=>ui('Вы уже прошли практику по этому модулю. Хотите пройти её ещё раз?',
 'Бұл модульдің практикасынан өтіп қойғансыз. Қайта өткіңіз келе ме?',
 'You’ve already completed this module’s practice. Would you like to do it again?');
const repeatLabel=()=>ui('Повторить','Қайталау','Repeat');
let gitPracticeReplay={actions:[]};
try{gitPracticeReplay=JSON.parse(sessionStorage.getItem('java-core-git-practice-replay')??'{"actions":[]}');}catch{}
function writeGitPracticeReplay(next){
 gitPracticeReplay=next;
 try{sessionStorage.setItem('java-core-git-practice-replay',JSON.stringify(next));}catch{}
}
const transitionGit=bridge=>bridge.repeat?gitPracticeReplay:state.gitSimulation;
function requirementItems(s){
 return [
  [ui('Теория','Теория','Readings'),s.read,s.total],
  ...(s.required?[[s.gitRequired?ui('Практикум Git','Git практикумы','Git lab'):ui('Обязательные задачи','Міндетті есептер','Required exercises'),s.passed,s.required]]:[]),
  ...(!s.gitRequired?[[ui('Самостоятельная работа','Өз бетімен жұмыс','Independent exercise'),Number(s.standalone),1]]:[]),
  [ui('Контроль знаний','Білімді тексеру','Checkpoint'),Number(s.checkpoint),1]
 ];
}
function requirementRows(s){
 return '<ul class="module-requirements">'+requirementItems(s).map(([name,count,total])=>
  '<li data-requirement="'+(count===total?'done':'pending')+'"><span aria-hidden="true">'+(count===total?'✓':'○')+'</span><span>'+name+'</span><strong>'+count+' / '+total+'</strong></li>').join('')+'</ul>';
}
const noCreditForward=next=>[next?trackPath(next):'final',
 ui('Перейти без зачёта: ','Модульді аяқтамай өту: ','Continue without module credit: ')+destinationLabel(next)];
function moduleHandoff(m,next){
 const s=trackStats(m),done=trackCredit(s),[path,name,kind]=nextInTrack(m);
 const title=done?ui('Модуль полностью завершён','Модуль толық аяқталды','Module complete'):
  ui('Обязательная практика выполнена','Міндетті практика аяқталды','Required practice complete');
 const tip=done?'':'<p>'+ui('Для зачёта модуля осталось выполнить отмеченные шаги. Продолжать учиться можно и без зачёта.',
  'Модульді аяқтау үшін қалған қадамдарды орында. Модульді аяқтамай да оқуды жалғастыра аласың.',
  'Finish the remaining steps to earn module credit. You can also move on without credit.')+'</p>';
 const cta=kind==='lessons'?ui('Дочитать: ','Оқуды жалғастыру: ','Read next: ')+name:
  kind==='checkpoint'?ui('Пройти контроль знаний','Білімді тексеруден өту','Take the checkpoint'):
  ui('К самостоятельной работе','Өз бетімен жұмысқа','Start the independent exercise');
 return '<section class="module-handoff" data-module-credit="'+(done?'earned':'remaining')+'"><h4>'+title+'</h4>'+tip+requirementRows(s)+
  '<div class="progress-actions">'+(done?goLink(...continueTransition(next)):goLink(path,cta)+goLink(...noCreditForward(next),'secondary'))+'</div></section>';
}
function bridgeConfirm(bridge){
 const repeat=goLink(transitionPath(bridge.m,true),repeatLabel());
 const skip=goLink(...continueTransition(bridge.next,true),'secondary');
 const actions='<div class="progress-actions">'+repeat+skip+'</div>',s=trackStats(bridge.m),done=trackCredit(s);
 const note=done?'':ui('Практика пройдена, но модуль ещё не зачтён. Пропуск не меняет зачёт.',
  'Практика аяқталды, бірақ модуль әлі толық аяқталған жоқ. Өткізіп жіберу нәтижені өзгертпейді.',
  'Practice is complete, but module credit hasn’t been earned. Skipping won’t award credit.');
 return card('<h2>'+ui('Практика пройдена','Практика аяқталды','Practice complete')+'</h2><p>'+repeatPrompt()+'</p>'+actions)+moduleHandoff(bridge.m,bridge.next)+
  '<dialog id="practice-repeat-dialog" class="practice-repeat-dialog" aria-labelledby="practice-repeat-title"'+(note?' aria-describedby="practice-repeat-note"':'')+'><h2 id="practice-repeat-title">'+repeatPrompt()+'</h2>'+(note?'<p id="practice-repeat-note">'+note+'</p>':'')+actions+
  (note?'<form method="dialog"><button type="submit" class="secondary view-module-requirements">'+ui('Что осталось для зачёта','Модульді аяқтауға не қалды?','See remaining requirements')+'</button></form>':'')+'</dialog>';
}
function bridgePage(bridge){
 const {m,next,repeat}=bridge, git=m.id==='workflow', list=transitionTaskList(m), first=list.find(t=>!transitionTaskDone(t));
 const blocked=list[0]?.soloOnly?transitionUnread(m):null;
 const complete=git?gitSimulationComplete(transitionGit(bridge)):list.length>0&&!first;
 const credit=trackPassed(m);
 const heading=pageIntro(ui('Практика перед переходом','Өту алдындағы практика','Practice before moving on'),transitionTitle(bridge),
  ui('Здесь только практика текущего модуля. Следующий модуль можно открыть в любой момент.',
  'Мұнда тек ағымдағы модульдің практикасы бар. Келесі модульді кез келген уақытта аша аласың.',
  'Only this module’s practice is shown here. You can open the next module at any time.'));
 const nav='<div class="progress-actions">'+goLink(trackPath(m),ui('← К модулю','← Модульге','← Back to module'),'secondary')+
  '<span data-bridge-forward>'+goLink(...(credit?continueTransition(next):noCreditForward(next)),credit||!git&&!list.length?'primary':'secondary')+'</span></div>';
 const body=git?renderGitSimulator(state.lang,transitionGit(bridge)):!list.length?
  card('<p>'+ui('В этом модуле нет отдельной практики.','Бұл модульде жеке практика жоқ.','This module has no separate practice.')+'</p>'):
  blocked?card('<h2>'+ui('Самостоятельная задача','Дербес есеп','Independent exercise')+'</h2><p>'+ui('Задача откроется после чтения уроков этого модуля.',
    'Есеп осы модульдің сабақтарын оқыған соң ашылады.','The exercise opens after you finish this module’s readings.')+'</p>'+
    goLink(trackPath(m,blocked),ui('К непрочитанному уроку','Оқылмаған сабаққа','Go to unread lesson'))):
  card('<h2>'+ui('Задачи этого модуля','Осы модульдің есептері','Exercises for this module')+'</h2>'+
   (repeat?'<p>'+ui('Это повторение. Зачёты и черновики сохранены.','Бұл қайталау. Нәтижелер мен нобайлар сақталды.',
    'This is a repeat. Your credit and drafts are kept.')+'</p>':'<p>'+ui('Зачтено: ','Аяқталды: ','Completed: ')+list.filter(transitionTaskDone).length+' / '+list.length+'</p>')+
   ((repeat?list[0]:first)?'<p>'+goLink(transitionTaskPath(bridge,repeat?list[0]:first),ui(repeat?'Начать с: ':'Решить: ',repeat?'Бастау: ':'Шешу: ',repeat?'Start with: ':'Solve: ')+taskName(repeat?list[0]:first))+'</p>':'')+
   list.map(t=>taskRow(t,transitionTaskPath(bridge,t))).join(''));
 return '<section class="module-transition" data-module-transition>'+heading+(complete&&!repeat?bridgeConfirm(bridge):nav+body)+'</section>';
}
function bindBridge(bridge){
 const dialog=main.querySelector('#practice-repeat-dialog')??$('#practice-repeat-dialog');
 if(dialog?.showModal&&!dialog.open){dialog.showModal();dialog.addEventListener('close',()=>(main.querySelector('.module-handoff a.primary')??main.querySelector('.module-transition a'))?.focus());}
 if(bridge.m.id!=='workflow')return;
 for(const a of main.querySelectorAll('a[href="#'+transitionPath(bridge.m,true)+'"]'))a.addEventListener('click',()=>writeGitPracticeReplay({actions:[]}));
 bindGitSimulator(main,state.lang,transitionGit(bridge),next=>{
  if(bridge.repeat)writeGitPracticeReplay(next);
  else{state.gitSimulation=next;persist();refreshRail(location.hash.slice(1));}
  if(!gitSimulationComplete(next))return;
  if(bridge.repeat){render();main.querySelector('[data-bridge-forward] a')?.focus();}
  else{
   // Finishing practice is not a request to repeat it immediately.
   const actions=main.querySelector('[data-bridge-forward]');
   if(actions){actions.closest('.progress-actions').insertAdjacentHTML('afterend',moduleHandoff(bridge.m,bridge.next));}
  }
 });
}
function moduleCheckpointPanel(m,s,cp,graded){
 const p=trackProgress(m);
 const msg=graded?ui('Пять новых вопросов, которых не было на уроках. Ответь правильно минимум на четыре с первого раза и исправь ошибки.','Сабақта болмаған бес жаңа сұрақ. Бірінші рет кемінде төрт дұрыс жауап беріп, қателерді түзет.','Five questions not shown in the lessons. Get at least four right on the first pass, then correct any mistakes.'):
 ui('Сначала прочитай уроки и реши обязательные задачи.','Алдымен сабақтарды оқып, міндетті есептерді шеш.','Finish the readings and required exercises first.');
 const historic=p.quizPassed&&p.checkpointRevision!==MODULE_REVISION?'<p class="quiet">'+ui('Прежний зачёт сохранён. Обновлённый тест можно пройти отдельно.','Бұрынғы нәтиже сақталды. Жаңартылған тестті бөлек тапсыра аласың.','Your previous credit is preserved. You can take the updated checkpoint separately.')+'</p>':'';
 return card('<h2>'+ui('Контроль знаний','Білімді тексеру','Checkpoint')+'</h2><p>'+msg+'</p>'+historic+
  (graded&&cp.length>=5?goLink('quiz/'+trackId(m),ui('Открыть тест','Тестті ашу','Open checkpoint')):''));
}
function bindModule(m){
 const buttons=[...main.querySelectorAll('[data-module-tab]')];
 const panels=[...main.querySelectorAll('[data-module-panel]')];
 function select(id,focus=false){
  moduleTabs.set(m.id,id);
  for(const b of buttons){
   const active=b.dataset.moduleTab===id;b.setAttribute('aria-selected',String(active));b.tabIndex=active?0:-1;
   if(active&&focus)b.focus();
  }
  for(const p of panels)p.hidden=p.dataset.modulePanel!==id;
 }
 for(const [i,b] of buttons.entries()){
  b.onclick=()=>select(b.dataset.moduleTab);
  b.onkeydown=e=>{
   const n=buttons.length, next=e.key==='ArrowRight'?(i+1)%n:e.key==='ArrowLeft'?(i+n-1)%n:e.key==='Home'?0:e.key==='End'?n-1:-1;
   if(next>=0){e.preventDefault();select(buttons[next].dataset.moduleTab,true);}
  };
 }
 for(const b of main.querySelectorAll('[data-open-module]'))b.onclick=()=>select(b.dataset.openModule,true);
}

function studyHelpers(){
 return {ui,l,txt,inline,pre,esc,
   answer:id=>state.lessonChecks[id],
   choose(id,answer){
    state.lessonChecks[id]=answer;
    const current=trackFrom(location.hash.slice(1));
    if(current?.lesson&&id===current.lesson.id+'-check'&&answer===current.lesson.check?.answer){
      if(!state.lessonReinforced.includes(current.lesson.id))state.lessonReinforced.push(current.lesson.id);
      setLessonRead(current.m,current.lesson);
    }
    persist();render();main.querySelector('[data-study-id="'+id+'"][data-study-answer="'+answer+'"]')?.focus();
   },
   draft:id=>state.drafts['study-'+id],
   save(id,code,input){state.drafts['study-'+id]={code,input};persist();},
   runStatus:status=>l(...runnerStatusLabel(status)),
   make(m,lesson){const relevant=tasksForLesson(m,lesson);
    if(relevant.length)return '<div class="progress-actions">'+relevant.map(task=>goLink(task.soloOnly&&!task.independent?'independent/'+task.id:'task/'+task.id,taskName(task),'secondary')).join('')+'</div>';
    return lesson.id==='bytecode'?'<p>'+ui('Опиши знакомое действие тремя точными шагами. Затем предложи один вход, на котором шаги двусмысленны, и уточни их. Например, опиши запуск своей программы после изменения исходника.','Таныс әрекетті үш нақты қадаммен сипатта. Содан кейін қадам екіұшты болатын бір кірісті тауып, нұсқауды нақтыла. Мысалы, бастапқы код өзгергеннен кейін бағдарламаны іске қосуды сипатта.','Describe a familiar action in three precise steps. Then suggest one input where the instructions are ambiguous and refine them. For example, describe running your program after editing its source.')+'</p>':'';
   }};
}
function trackReading(m,lesson){
 const index=m.lessons.indexOf(lesson), next=m.lessons[index+1], prev=m.lessons[index-1];
 const evidence=evidenceFor(m,lesson), marked=state.bookmarks.includes(lesson.id);
 const deep=lesson.legacy?'lesson/'+lesson.legacy:lesson.extension?'extension/'+lesson.extension:'';
 const context=deep?'<details class="plain-explanation lesson-reference"><summary>'+ui('Подробный разбор','Толық талдау','Detailed explanation')+'</summary><p>'+
  ui('Здесь больше примеров и разбор характерных ошибок.','Мұнда қосымша мысалдар мен жиі кездесетін қателер бар.','Find more examples and a walkthrough of common mistakes.')+'</p>'+goLink(deep,ui('Открыть разбор','Талдауды ашу','Open explanation'),'secondary')+'</details>':'';
 const read=trackReads(m,lesson);
 return '<article class="reading-page" data-curriculum-lesson="'+esc(lesson.id)+'"><div class="lesson-top"><a href="#'+esc(trackPath(m))+'">'+ui('← К модулю','← Модульге','← Back to module')+'</a><span>'+ui('Урок','Сабақ','Lesson')+' '+(index+1)+' / '+m.lessons.length+'</span><button id="bookmark-lesson" class="secondary" aria-pressed="'+marked+'">'+(marked?'★ ':'☆ ')+ui('В закладки','Бетбелгі','Bookmark')+'</button></div>'+
 '<header class="lesson-heading"><h1>'+txt(lesson.title)+'</h1>'+meter(index+1,m.lessons.length,ui('Место в модуле','Модульдегі орны','Position in module'))+
 '<div class="lesson-state-tools"><span class="lesson-state" data-evidence="'+evidence+'">'+evidenceText(evidence)+'</span>'+
 (read?'':'<button class="secondary" id="complete-study">'+ui('Отметить как прочитанное','Оқылды деп белгілеу','Mark as read')+'</button>')+
 '<a href="#'+esc(trackPath(m,lesson))+'" id="jump-study-run">'+ui('К примеру ↓','Мысалға ↓','Jump to example ↓')+'</a></div></header>'+
 (m.id==='intro'&&index<2?setupPrompt():'')+studyLesson(m,lesson,{...studyHelpers(),context})+
 (lesson.check&&!state.lessonReinforced.includes(lesson.id)&&state.lessonChecks[lesson.id+'-check']!==lesson.check.answer?
 '<p class="quiet lesson-not-yet">'+ui('Можно идти дальше. Самопроверка пока не зачтена.','Әрі қарай өтуге болады. Өзіндік тексеру әлі өтпеді.','You can continue. The self-check is not complete yet.')+'</p>':'')+
 '<nav class="lesson-dock" aria-label="'+ui('Навигация по урокам','Сабақтар навигациясы','Lesson navigation')+'">'+
  goLink(prev?trackPath(m,prev):trackPath(m),prev?ui('← Предыдущий','← Алдыңғы','← Previous'):ui('← К модулю','← Модульге','← Module'),'secondary')+
 '<span>'+(index+1)+' / '+m.lessons.length+'</span>'+goLink(next?trackPath(m,next):transitionPath(m),next?ui('Следующий →','Келесі →','Next lesson →'):ui('К практике →','Практикаға →','To practice →'))+'</nav></article>';
}
function setLessonRead(m,lesson){
 const p=trackProgress(m);p.read??=[];
 const index=m.lessons.indexOf(lesson)+1;if(!p.read.includes(index))p.read.push(index);
 if(lesson.legacy){const [id,n]=lesson.legacy.split('/'),old=modules.find(x=>x.id===id);
  if(old){const reads=progress(old).read??=[];if(!reads.includes(Number(n)))reads.push(Number(n));}}
}
function bindTrackReading(m,lesson){
 bindStudy(main,m,lesson,studyHelpers());
 $('#complete-study')?.addEventListener('click',()=>{setLessonRead(m,lesson);persist();render();main.querySelector?.('.lesson-heading h1')?.focus?.();});
 $('#bookmark-lesson')?.addEventListener('click',()=>{
  state.bookmarks=state.bookmarks.includes(lesson.id)?state.bookmarks.filter(id=>id!==lesson.id):[...state.bookmarks,lesson.id];
  persist();render();$('#bookmark-lesson')?.focus();
 });
 $('#jump-study-run')?.addEventListener('click',e=>{
  e.preventDefault();const node=main.querySelector('[data-study-example]');node?.scrollIntoView({block:'start'});node?.focus({preventScroll:true});
 });
}

function readiness(){
 return readinessView({ui,card,link:(path,name)=>goLink(path,name,'secondary'),level:level(),
  domain:id=>{const m=curriculum.find(x=>x.id===id);return m?{done:trackPassed(m),title:txt(m.title)}:null;}});
}

function legacySyllabusPage(){
 const n=resume(), current=activeModule(n.path)??modules.find(m=>!passed(m));
 const stage=levelRegistry.filter(level=>level.order>availableLevel().order);
 const labels={
  planned:ui('В плане','Жоспарда','Planned'),
  development:ui('В разработке','Әзірленуде','In development'),
  available:ui('Доступно','Қолжетімді','Available'),
  archived:ui('В архиве','Мұрағатта','Archived'),
 };
 return '<div data-syllabus>'+pageIntro('Level 0',ui('Программа курса','Курс бағдарламасы','Course syllabus'),ui('Открой модуль, чтобы увидеть уроки, задачи и проверку. Можно двигаться по порядку или вернуться к нужной теме.','Сабақтар, есептер мен тексеруді көру үшін модульді аш. Ретімен оқы немесе керек тақырыпқа қайта орал.','Expand a module to see its readings, exercises, and assessment. Follow the sequence or revisit a topic.'))+
 modules.map((m,j)=>'<details class="syllabus-module"'+(current?.id===m.id?' open':'')+'><summary><span class="module-number">'+String(j+1).padStart(2,'0')+'</span><span><strong>'+txt(m.title)+'</strong><small>'+((workbook[m.id]??[]).length)+' '+ui('уроков','сабақ','lessons')+' · '+m.tasks.length+' '+ui('задач','есеп','exercises')+'</small></span>'+statusPill(passed(m),passed(m)?ui('Зачтён','Өтілді','Passed'):ui('Открыть','Ашу','Expand'))+'</summary>'+stepList(m)+'<div class="syllabus-footer">'+goLink(m.id,ui('Обзор модуля','Модульге шолу','Module overview'),'secondary')+'</div></details>').join('')+
 '<section class="card future-levels"><h2>'+ui('После Level 0','Level 0 деңгейінен кейін','After Level 0')+'</h2>'+goLink('final',ui('Итоговая проверка','Қорытынды тексеру','Final assessment'),'secondary')+' '+goLink('extension',ui('Углубление Java Core','Java Core-ды тереңдету','Beyond the basics'),'secondary')+
 '<details><summary>'+ui('Следующие уровни','Келесі деңгейлер','Next levels')+'</summary><ol>'+stage.map(level=>'<li>'+txt(level.title)+' <small>'+labels[level.status]+'</small></li>').join('')+'</ol></details></section></div>';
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
const row=t=>taskRow(t,'task/'+t.id);
function taskRow(t,path){
 return '<a class="task-row" data-grade="'+esc(t.grade)+'" href="#'+esc(path)+'">'+badge('code',esc(t.grade))+'<span><strong>'+taskName(t)+'</strong>'+(t.optional?'<span class="optional-label">'+ui('Дополнительно','Қосымша')+'</span>':'')+'<small>'+inline(t.text)+'</small></span><span class="go">'+(taskDone(t)?ui('Зачтено','Өтілді','Passed'):ui('Открыть','Ашу','Open'))+' <span aria-hidden="true">›</span></span></a>';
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
function backupCounts(learner){
 const stats=curriculum.map(m=>learnerTrackStats(m,learner));
 return [stats.reduce((total,s)=>total+s.read,0),tasks().filter(t=>learnerTrackTask(learner,t)).length,
  stats.filter(trackCredit).length,Object.keys(learner.drafts??{}).length+Object.keys(learner.banking?.drafts??{}).length];
}
function restoreProgress(parsed){
 const restored=store.restorePortfolio(parsed);
 showStorageWarning();
 return restored;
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
  const status=moduleStatus(m,s);
  return '<details class="syllabus-module" data-progress-track="'+esc(m.id)+'"><summary class="progress-module-heading" data-module-status="'+status+'"><span><strong>'+txt(m.title)+'</strong></span>'+statusPill(status==='passed',moduleStatusText(status))+'</summary>'+
  '<div class="progress-list">'+breakdown.map(([label,n,total])=>'<div><strong>'+label+'</strong>'+meter(n,total,label)+'<span>'+n+'/'+total+'</span></div>').join('')+'</div>'+goLink(trackPath(m),ui('Открыть модуль','Модульді ашу','Open module'),'secondary')+'</details>';
 }).join('');
 return pageIntro('Level 0',ui('Мой прогресс','Менің ілгерілеуім','My progress'),policy())+
 '<div class="progress-stats">'+stat(sums[0],sums[1],ui('Уроки','Сабақтар','Readings'))+stat(sums[2],sums[3],ui('Обязательные задачи','Міндетті есептер','Required exercises'))+stat(major.filter(([m])=>trackPassed(m)).length,curriculum.length,ui('Зачтённые модули','Аяқталған модульдер','Passed modules'))+'</div>'+
 '<div class="card progress-actions">'+goLink('repeat',ui('Повторить ошибки','Қателерді қайталау','Review mistakes')+' · '+scheduledQuestions().length,'secondary')+
 goLink('readiness',ui('Готовность к Level 1','Level 1-ге дайындық','Readiness for Level 1'),'secondary')+goLink('final',ui('Итоговая проверка','Қорытынды тексеру','Final assessment'))+'</div>'+badges+database.progressSummary()+backup.render();
}

const railChoicesKey='java-core-rail-choices-v1';
const railChoices={};
try{
 const savedChoices=JSON.parse(globalThis.sessionStorage?.getItem(railChoicesKey)??'{}');
 for(const id of ['level-0','level-1'])if(typeof savedChoices?.[id]==='boolean')railChoices[id]=savedChoices[id];
}catch{}
function rememberRailChoice(id,open){
 railChoices[id]=open;
 try{globalThis.sessionStorage?.setItem(railChoicesKey,JSON.stringify(railChoices));}catch{}
}
const mobileContentsKey='java-core-mobile-contents-v1';
let mobileContentsOpen=false;
try{mobileContentsOpen=globalThis.sessionStorage?.getItem(mobileContentsKey)==='open';}catch{}
function rememberMobileContents(open){
 if(open===mobileContentsOpen)return;
 mobileContentsOpen=open;
 try{globalThis.sessionStorage?.setItem(mobileContentsKey,open?'open':'closed');}catch{}
}
let lastRailPath='';
function railGroup(id,title,links,active){
 return '<details class="rail-level-group" data-rail-level="'+id+'"'+((railChoices[id]??(id===active))?' open':'')+'><summary>'+title+'</summary>'+links+'</details>';
}
function railHtml(path){
 const legacy=path.startsWith('lesson/')||path==='legacy-syllabus'||modules.some(m=>m.id===path);
 const current=legacy?activeModule(path):null, t=tasks().find(x=>path==='task/'+x.id||path==='independent/'+x.id);
 const currentTrack=trackFrom(path)?.m??transitionFrom(path)?.m??(t?ownerTrack(t):curriculum.find(m=>path==='quiz/'+trackId(m)));
 const isSql=viewedLevel==='level-1',activeGroup=isSql?'level-1':'level-0';
 // On SQL, Java's adjacent navigation needs a read-only view of its progress.
 const learner=isSql?{...state}:state;
 const heading='<div class="rail-course"><img class="rail-mark" src="/logo-small.png" alt="" width="32" height="32"><div><strong>'+
  (isSql?'SQL / PostgreSQL':'Java Core')+'</strong><small>'+(isSql?'Level 1 · PostgreSQL 18':'Level 0 · Java 21')+'</small></div></div>';
 const links=(current||path==='legacy-syllabus')?modules.map((m,i)=>'<a class="rail-link'+(current?.id===m.id?' active':'')+'" href="#'+esc(m.id)+'"'+(current?.id===m.id?' aria-current="location"':'')+'><span>'+String(i+1).padStart(2,'0')+'</span>'+txt(m.title)+(passed(m)?' <small aria-label="'+ui('Зачтён','Өтілді','Passed')+'">✓</small>':'')+'</a>'+(current?.id===m.id?stepList(m,path):'')).join(''):
 curriculum.map((m,i)=>'<a class="rail-link'+(currentTrack?.id===m.id?' active':'')+'" href="#'+trackPath(m)+'"'+(currentTrack?.id===m.id?' aria-current="location"':'')+'><span>'+String(i+1).padStart(2,'0')+'</span>'+txt(m.title)+(trackCredit(learnerTrackStats(m,learner))?' <small>✓</small>':'')+'</a>'+
  (currentTrack?.id===m.id?'<ol class="rail-lessons">'+m.lessons.map(l=>'<li><a href="#'+esc(trackPath(m,l))+'"'+(path===trackPath(m,l)?' aria-current="page"':'')+'>'+(trackReads(m,l,learner)?'<span aria-hidden="true">✓ </span>':'')+txt(l.title)+'</a></li>').join('')+'</ol>':'')).join('');
 const nav='<nav class="rail-nav" aria-label="'+ui('Программа обучения','Оқу бағдарламасы','Course contents')+'">'+links+'<a class="rail-link'+(path==='final'||path==='quiz/final'?' active':'')+'" href="#final"><span aria-hidden="true">◈</span>'+ui('Итоговая проверка','Қорытынды тексеру','Final assessment')+'</a><a class="rail-link'+(path.startsWith('extension')?' active':'')+'" href="#extension"><span aria-hidden="true">+</span>'+ui('Углубление Java Core','Java Core-ды тереңдету','Beyond the basics')+'</a></nav>';
 const javaGroup=railGroup('level-0','Java Core',nav,activeGroup);
 const sqlGroup=railGroup('level-1','SQL / PostgreSQL',
  '<nav class="rail-nav sql-rail-list" aria-label="SQL / PostgreSQL">'+database.rail(path)+'</nav>',activeGroup);
 const reviewLink=isSql?sqlReviewPath:'repeat';
 const utility='<div class="rail-utility"><a href="#'+reviewLink+'"'+(path===reviewLink?' aria-current="page"':'')+'>'+
  ui('Повторение','Қайталау','Review')+' <small>'+(isSql?sqlReview.dueCount():scheduledQuestions().length)+'</small></a><a href="#banking/1">Banking App</a><a href="#bookmarks">'+ui('Закладки','Бетбелгілер','Bookmarks')+'</a><a href="#sources">'+ui('Источники','Дереккөздер','Sources')+'</a><a href="#settings">'+ui('Настройки','Баптаулар','Settings')+'</a></div>';
 const [done,total]=isSql?[database.doneCount(),sqlCatalogue.length]:[counts().done,curriculum.length];
 const prog='<div class="rail-progress"><small>'+done+' / '+total+' '+ui('модулей зачтено','модуль аяқталды','modules passed')+'</small>'+meter(done,total,ui('Прогресс курса','Курс барысы','Course progress'))+'</div>';
 const mobileProgress=done+'/'+total+' · '+(isSql?'SQL':'Java');
 const groups=isSql?sqlGroup+javaGroup:javaGroup+sqlGroup;
 return '<div class="rail-desktop">'+heading+prog+groups+utility+'</div><details class="mobile-contents"'+
  (mobileContentsOpen?' open':'')+'><summary>'+ui('Содержание курса','Курс мазмұны','Course contents')+' <small>'+mobileProgress+
  '</small></summary><div class="mobile-contents-body">'+groups+utility+'</div></details>';
}

function refreshRail(path){
 const side=$('#sidebar');const scroll=side.scrollTop??0;
 const same=lastRailPath===path;
 const previous=side.querySelector?.('.mobile-contents');
 const previousSummary=previous?.querySelector?.('summary');
 const restoreSummary=same&&previousSummary&&document.activeElement===previousSummary;
 const contentsScroll=same?previous?.querySelector?.('.mobile-contents-body')?.scrollTop??0:0;
 // A native toggle event can still be queued when a link causes a render.
 if(previous)rememberMobileContents(previous.open);
 const previousGroups=[...(side.querySelectorAll?.('[data-rail-level]')??[])];
 const focusedGroup=same?previousGroups.find(g=>g.querySelector?.('summary')===document.activeElement):null;
 lastRailPath=path;
 side.innerHTML=railHtml(path);side.scrollTop=scroll;
 const details=side.querySelector?.('.mobile-contents');
 details?.addEventListener('toggle',()=>{
  if(side.querySelector?.('.mobile-contents')===details)rememberMobileContents(details.open);
 });
 const contentsBody=details?.querySelector?.('.mobile-contents-body');
 if(contentsBody)contentsBody.scrollTop=contentsScroll;
 if(restoreSummary)details?.querySelector?.('summary')?.focus({preventScroll:true});
 const groups=[...(side.querySelectorAll?.('[data-rail-level]')??[])];
 if(focusedGroup)groups[previousGroups.indexOf(focusedGroup)]?.querySelector('summary')?.focus({preventScroll:true});
 for(const group of groups)group.querySelector('summary')?.addEventListener('click',event=>{
  if(event.defaultPrevented)return;
  // A summary click also covers native keyboard activation; mirrored toggles are not learner choices.
  const id=group.dataset.railLevel,open=!group.open;
  rememberRailChoice(id,open);
  for(const twin of groups)if(twin!==group&&twin.dataset.railLevel===id&&twin.open!==open)twin.open=open;
 });
}
const scheduledQuestions=()=>reviewDue(state.review).filter(id=>findQuestion(id));
const quizzes=id=>id==='final'?sampleExam(examQuestions,state.seenQuestions).map(findQuestion):
 id==='scheduled'?scheduledQuestions().map(findQuestion):
 id==='repeat'?allQuestions().filter(q=>state.queue[q.id]):id.startsWith('track-')?sampleModule(trackBank(curriculum.find(m=>trackId(m)===id)??{}),state.seenQuestions).map(findQuestion):
 modules.find(m=>m.id===id)?.questions??[];
function startQuiz(id){
 const q=quizzes(id);
 if(id==='final'||id.startsWith('track-'))Object.assign(state.seenQuestions,Object.fromEntries(q.map(item=>[item.id,Date.now()])));
 const order=Object.fromEntries(q.map(item=>{
  const opts=item.options.map((_,i)=>i);
  for(let i=opts.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[opts[i],opts[j]]=[opts[j],opts[i]];}
  return [item.id,opts];
 }));
 state.quiz[id]={initial:q.map(x=>x.id),list:q.map(x=>x.id),index:0,answers:{},stage:0,pick:null,done:false,order,...(id==='final'?{revision:FINAL_REVISION}:id.startsWith('track-')?{revision:MODULE_REVISION}:{})};
}
function quizPage(id){
 const savedAttempt=state.quiz[id];
 const trackQuiz=curriculum.find(m=>trackId(m)===id);
 const stable=id==='final'||id==='repeat'||id==='scheduled'||!!trackQuiz;
 const currentBank=stable?[]:quizzes(id);
 const mismatched=savedAttempt&&(!Array.isArray(savedAttempt.initial)||savedAttempt.initial.length!==currentBank.length||currentBank.some((q,i)=>savedAttempt.initial[i]!==q.id));
 const outdated=savedAttempt&&(id==='final'?(savedAttempt.revision!==FINAL_REVISION||!validExamSample(savedAttempt.initial,examQuestions)):trackQuiz?(savedAttempt.revision!==MODULE_REVISION||!validModuleSample(savedAttempt.initial,trackBank(trackQuiz))):(!stable&&!savedAttempt.done&&mismatched));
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
  const misses=track?z.initial.map(findQuestion).filter(item=>item&&z.firstAnswers?.[item.id]===false):[];
  const practiceReview=misses.length?'<details class="card"><summary>'+ui('Что повторить','Нені қайталау керек','What to revisit')+' · '+misses.length+'</summary>'+
   misses.map(item=>'<section class="reading-deep"><h3>'+inline(item.question)+'</h3>'+(item.code?pre(item.code):'')+'<p>'+inline(item.why)+'</p></section>').join('')+
   goLink(trackPath(track),ui('К материалу модуля','Модуль материалына','Back to module materials'),'secondary')+'</details>':'';
  const revisionNote=id==='final'&&currentTheoryPassed()?ui('Итоговая теория зачтена.','Қорытынды теория тапсырылды.','Final theory credit earned.'):'';
  return crumbs(m,ui('Результат','Нәтиже'))+pageIntro('Java Core',ui('Результат теста','Тест нәтижесі','Assessment result'),scoreNote||(unresolved?ui('Разбери ошибки и попробуй ещё раз.','Қателерді талдап, қайта көр.','Review your mistakes and try again.'):ui('На все вопросы даны правильные ответы.','Барлық сұраққа дұрыс жауап берілді.','All questions were answered correctly.')))+(revisionNote?'<p class="completion">'+revisionNote+'</p>':'')+
   '<div class="progress-stats quiz-stats">'+[ [first+'/'+z.initial.length,ui('С первой попытки','Бірінші әрекеттен','First attempt')],[corrected,ui('Исправлено при повторе','Қайталауда түзетілді','Corrected in review')],[unresolved,ui('Осталось повторить','Қайталау қажет','Still to review')]].map(([n,label])=>'<article class="card progress-stat"><h2>'+label+'</h2><strong>'+n+'</strong></article>').join('')+'</div>'+
   byTopic+practiceReview+'<div class="progress-actions"><button id="restart" class="secondary">'+(id==='repeat'||id==='scheduled'?ui('Повторить снова','Қайта қайталау'):ui('Пересдать тест','Тестті қайта тапсыру'))+'</button>'+goLink(back,ui('Вернуться','Қайту'),'secondary')+(unresolved&&id!=='repeat'?goLink('repeat',ui('Повторить ошибки','Қателерді қайталау','Review mistakes')):'')+'</div>';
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
     if(z.revision===MODULE_REVISION&&moduleCheckpoint(z.initial,z.firstAnswers,z.answers)){p.quizPassed=true;p.checkpointRevision=MODULE_REVISION;}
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


const targetedTasks=Object.values(targetedPractice).flat();
const tasks=()=>[...modules.flatMap(m=>m.tasks),finalTask,...finalPractice,...finalDrills,...extrasPractice,...extensionPractice,...targetedTasks];
function initialTaskCode(t){
 const track=ownerTrack(t);
 return t.assessment||t.independent&&(targetedTasks.includes(t)||curriculum.indexOf(track)>=5)?'':starter;
}

function nextAfterTask(t,bridge){
 if(bridge){
  const list=transitionTaskList(bridge.m);
  const next=bridge.repeat?list[list.findIndex(x=>x.id===t.id)+1]:list.find(x=>!transitionTaskDone(x));
  return next?[transitionTaskPath(bridge,next),ui('Следующая задача: ','Келесі есеп: ','Next exercise: ')+taskName(next)]:continueTransition(bridge.next);
 }
 const m=ownerTrack(t);
 if(m){
  if(t.independent&&trackPassed(m))return [transitionPath(m),ui('К практике перед переходом →','Өту алдындағы практикаға →','Practice before moving on →')];
  const next=trackRequired(m).find(x=>x.id!==t.id&&!taskDone(x));
  if(next)return ['task/'+next.id,ui('Следующая задача →','Келесі есеп →','Next exercise →')];
  return [trackPath(m),ui('К модулю →','Модульге →','Back to module →')];
 }
 if(t.assessment){const next=finalDrills.find(x=>x.id!==t.id&&!taskDone(x));if(next)return ['task/'+next.id,ui('Следующая задача →','Келесі есеп →','Next exercise →')];}
 if(t.id==='extension-streams-lab')return ['extension/streams',ui('К уроку →','Сабаққа →','Back to lesson →')];
 return ['final',ui('К итоговой проверке →','Қорытынды тексеруге →','Back to final assessment →')];
}
function labReturn(t,bridge){
 const m=ownerOf(t),parent=ownerTrack(t);
 return {
  path:bridge?transitionPath(bridge.m,bridge.repeat):parent?trackPath(parent):t.id==='extension-streams-lab'?'extension/streams':m?.id??'final',
  label:bridge?ui('← К практике перехода','← Өту практикасына','← Back to practice'):
   parent||m?ui('← К модулю','← Модульге','← Back to module'):ui('← Назад','← Артқа','← Back'),
  context:bridge?transitionTitle(bridge):''
 };
}
function labContinuation(t,bridge){
 const next=nextAfterTask(t,bridge);
 const handoff=bridge&&next[0]===continueTransition(bridge.next)[0]?moduleHandoff(bridge.m,bridge.next):'';
 return {next,handoff};
}
function awardTask(t){
 if(t.contract)state.contractPassed[t.id]=t.contractRevision??true;
 if(t.independent&&!state.independentPassed.includes(t.id))state.independentPassed.push(t.id);
 if(t.assessment)state.examTasks[t.id]=true;
 else if(t.id==='library')state.projectPassed=true;
 else{
  const m=ownerOf(t);
  if(m){const p=progress(m);if(!p.passedTasks.includes(t.id))p.passedTasks.push(t.id);}
  else if(!state.optionalPassed.includes(t.id))state.optionalPassed.push(t.id);
 }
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
function bookmarksPage(){
 const lists=curriculum.flatMap(m=>m.lessons.filter(lesson=>state.bookmarks.includes(lesson.id)).map(lesson=>[m,lesson]));
 return pageIntro('Java Core',ui('Закладки','Бетбелгілер','Bookmarks'),ui('Отмеченные уроки для быстрого возвращения.','Жылдам оралу үшін белгіленген сабақтар.','Saved lessons for quick access.'))+card(lists.length?
 '<ul class="course-steps">'+lists.map(([m,lesson])=>step(trackPath(m,lesson),txt(lesson.title),'read',trackReads(m,lesson))).join('')+'</ul>':
 '<p>'+ui('Закладок пока нет. Нажми ☆ в нужном уроке.','Бетбелгі жоқ. Қажетті сабақтағы ☆ түймесін бас.','No saved lessons yet. Choose ☆ on any lesson.')+'</p>');
}
function settingsPage(){
 return pageIntro('Java Core',ui('Настройки','Баптаулар','Settings'),'')+card('<h2>'+ui('Оформление','Көрініс','Appearance')+'</h2>'+
  '<label for="theme-mode">'+ui('Цветовая тема','Түс тақырыбы','Theme')+'</label> <select id="theme-mode"><option value="light"'+(state.theme==='light'?' selected':'')+'>'+ui('Светлая','Ашық','Light')+'</option><option value="dark"'+(state.theme==='dark'?' selected':'')+'>'+ui('Тёмная','Қараңғы','Dark')+'</option></select>')+
 card('<h2>'+ui('Справочные материалы','Анықтамалық материалдар','Reference materials')+'</h2>'+goLink('sources',ui('Источники и словарь','Дереккөздер мен сөздік','Sources and glossary'),'secondary'));
}
function render(){
 const current=router.resolve(location.hash);
 const {path,kind,track,bridge,reading,module:m}=current;
 const overviewHistory=kind==='route'&&path==='route'?window.history?.state?.overviewLevel:null;
 const previousOverview=['level-0','level-1'].includes(overviewHistory)?overviewHistory:null;
 const owner=kind==='sql'?'level-1':kind==='route'?current.overviewLevel:
  ['levels','settings','bookmarks','unknown'].includes(kind)?null:'level-0';
 if(owner&&owner!==store.activeLevelId)store.selectLevel(owner);
 viewedLevel=owner??previousOverview??store.activeLevelId;
 document.title=viewedLevel==='level-1'?'Java Core · SQL / PostgreSQL':'Java Core · Level 0';
 // The legacy Overview hash follows the active course on entry, but Back must recover that entry's original view.
 if(kind==='route'&&path==='route'&&!previousOverview&&window.history){
  window.history.replaceState({...window.history.state,overviewLevel:viewedLevel},'');
 }
 const recentBridge=transitionFrom(state.resume??'');
 if(recentBridge&&(track&&track.m===recentBridge.next||kind==='final'&&!recentBridge.next)){state.resume=path;persist();}
 showStorageWarning();shell.paint(current,viewedLevel==='level-1'?sqlNavigation:null);refreshRail(path);
 switch(kind){
 case 'transition': {
  state.resume=path;persist();
  if(!bridge.task||bridge.task.soloOnly&&transitionUnread(bridge.m)){main.innerHTML=bridgePage(bridge);bindBridge(bridge);return;}
  const task=bridge.task.soloOnly?{...bridge.task,independent:true}:bridge.task;
  main.innerHTML=lab.render(task,bridge);lab.bind(task,bridge);return;
 }
 case 'lesson':
  if(!state.openedLessons.includes(track.lesson.id))state.openedLessons.push(track.lesson.id);
  state.resume=path;persist();main.innerHTML=trackReading(track.m,track.lesson);bindTrackReading(track.m,track.lesson);return;
 case 'module':
  main.innerHTML=trackModule(track.m);bindModule(track.m);
  if(track.m.id==='workflow')bindGitSimulator(main,state.lang,state.gitSimulation,next=>{
   state.gitSimulation=next;persist();refreshRail(path);
   if(gitSimulationComplete(next))render();
  });
  return;
 case 'legacy-lesson':
  state.last=reading.m.id;state.resume=path;persist();main.innerHTML=readingPage(reading.m,reading.n);bindReading(reading.m,reading.n);return;
 case 'legacy-module':
  state.last=m.id;persist();main.innerHTML=modulePage(m);
  for(const t of m.gitPractice??[])$('#'+t.id)?.addEventListener('change',e=>{
   const p=progress(m),checks=new Set(p.gitChecks??[]);
   if(e.target.checked)checks.add(t.id);else checks.delete(t.id);
   p.gitChecks=[...checks];
   if(t.id===m.gitPractice[0].id)p.manual=e.target.checked;
   persist();render();$('#'+t.id)?.focus();
  });
  return;
 case 'route': main.innerHTML=route();return;
 case 'setup': main.innerHTML=setupGuide(state.lang);return;
 case 'syllabus': main.innerHTML=trackSyllabus();return;
 case 'levels': main.innerHTML=levelControls.roadmap();return;
 case 'sql':
  if(current.path===sqlReviewPath){sqlReview.open();return;}
  database.open(current);
  if(current.sql.view==='course-progress')backup.bind();
  return;
 case 'legacy-syllabus': main.innerHTML=legacySyllabusPage();return;
 case 'readiness': main.innerHTML=readiness();return;
 case 'bookmarks': main.innerHTML=bookmarksPage();return;
 case 'settings':
  main.innerHTML=settingsPage();
  $('#theme-mode')?.addEventListener('change',e=>{
   if(['light','dark'].includes(e.target.value)){state.theme=e.target.value;persist();shell.applyChrome();}
  });
  return;
 case 'banking':
  main.innerHTML=renderBankingProject(state.lang,current.stage,state.banking);
  bindBankingProject(main,state.lang,current.stage,state.banking,next=>{state.banking=next;persist();});return;
 case 'progress': main.innerHTML=progressPage();backup.bind();return;
 case 'practice': main.innerHTML=practicePage();bindPractice();return;
 case 'sources': main.innerHTML=sourcePage();return;
 case 'glossary': main.innerHTML=glossaryPage();return;
 case 'extension': {
  const lesson=extensionLessons.find(e=>e.id===current.slug);
  main.innerHTML=extensionPage(lesson);bindExtension(lesson);return;
 }
 case 'final': main.innerHTML=finalPage();return;
 case 'repeat':
  main.innerHTML=reviewPage();
  for(const [button,id] of [['start-repeat','repeat'],['start-scheduled','scheduled']])$('#'+button)?.addEventListener('click',()=>{startQuiz(id);persist();location.hash='quiz/'+id;});
  return;
 case 'quiz': {
  const {id}=current,target=curriculum.find(m=>trackId(m)===id);
  if(!target&&!['repeat','scheduled','final'].includes(id)&&!modules.some(x=>x.id===id)){main.innerHTML=trackSyllabus();return;}
  if(id==='final'&&!finalUnlocked()){main.innerHTML=finalPage();return;}
  if(target){const s=trackStats(target);if(s.read!==s.total||s.passed!==s.required){main.innerHTML=trackModule(target);bindModule(target);return;}}
  state.resume=path;persist();main.innerHTML=quizPage(id);bindQuiz(id);return;
 }
 case 'exercise': {
  let task=tasks().find(x=>x.id===current.id);
  if(!task){main.innerHTML=practicePage();bindPractice();return;}
  if(task.assessment&&!finalUnlocked()){main.innerHTML=finalPage();return;}
  if((current.independent||task.soloOnly)&&!targetedTasks.includes(task)){
   const owner=curriculum.find(m=>soloFor(m)?.id===task.id);
   if(!owner){main.innerHTML=practicePage();bindPractice();return;}
   const s=trackStats(owner);
   if(s.read!==s.total||s.passed!==s.required){main.innerHTML=trackModule(owner);bindModule(owner);return;}
   task={...task,independent:true};
  }
  state.resume=path;persist();main.innerHTML=lab.render(task);lab.bind(task);return;
 }
 default: main.innerHTML=trackSyllabus();
 }
}
const lab=createJavaLab({document,location,main,getState:()=>state,persist,ui,l,txt,inline,pre,goLink,
 navigation:{back:labReturn,after:labContinuation},taskDone,isRecheck,initialTaskCode,taskName,award:awardTask,onUpdate:refreshRail});
const backup=createBackupPanel({document,location,getSnapshot:()=>store.snapshot(),counts:backupCounts,
 levelName:id=>{const entry=levelRegistry.find(level=>level.id===id);return entry?'Level '+entry.order+' · '+l(entry.title.ru,entry.title.kk,entry.title.en):id;},
 restore:restoreProgress,refresh:render,ui,l});
const sqlState=()=>store.forLevel('level-1',{create:false})??sqlFallback;
const sqlReview=makeSqlReview({catalogue:sqlCatalogue,document,main,getState:sqlState,persist,render,ui,txt,inline,pageIntro,goLink});
const sqlViews=sqlCatalogue.map((entry,i)=>makeDatabaseCourse({...entry,next:sqlCatalogue[i+1],previous:sqlCatalogue[i-1],
 document,location,main,getState:sqlState,persist,render,refreshRail:()=>refreshRail(router.resolve(location.hash).path),ui,txt,inline,pageIntro,goLink,
 reviewPath:sqlReviewPath,scheduleMistake:noteSqlCheckpointMiss,retainLegacyMisses:retainLegacySqlMisses,
 publishedEnd:()=>database.finished()?card('<p class="completion" data-sql-published-complete>'+sqlPublishedCompletion(ui)+'</p>'+
  goLink(sqlNavigation.progress,sqlTitles().progress,'secondary')):''}));
function activeSqlView(path){
 const r=router.resolve(path);
 const moduleId=r.sql?.moduleId??sqlCatalogue[0].module.id;
 return sqlViews[sqlCatalogue.findIndex(entry=>entry.module.id===moduleId)]??sqlViews[0];
}
const sqlTitles=()=>{
 return {syllabus:ui('Программа SQL','SQL бағдарламасы','SQL syllabus'),
  practice:ui('Практика SQL','SQL практикасы','SQL practice'),
  progress:ui('Прогресс SQL','SQL ілгерілеуі','SQL progress')};
};
const database={
 open(route){
  const view=route.sql.view;
  if(!view.startsWith('course-')){activeSqlView(route.path).open(route);return;}
  const section=view.slice(7),titles=sqlTitles(),finished=this.finished();
  const descriptions={
   syllabus:ui('Все доступные модули в порядке курса.','Барлық қолжетімді модуль оқу ретімен берілген.','All available modules in teaching order.'),
   practice:ui('Задачи в редакторе, проектирование схем, командные сценарии Git и необязательные локальные практикумы. В симуляторе CRUD для зачёта нужны верный план и точный прогноз.',
    'Редактордағы есептер, сызба жобалау, Git командалық сценарийлері және міндетті емес жергілікті практикумдар. CRUD жаттықтырғышында есепті тапсыру үшін дұрыс жоспар мен дәл болжам қажет.',
    'Editor exercises, schema design, Git teamwork scenarios, and optional local workshops. In the CRUD simulation, both the plan and the prediction must be correct for credit.'),
   progress:policy()
  };
  const actions='<div class="progress-actions">'+(finished?
   section==='syllabus'?'':goLink(sqlNavigation.syllabus,titles.syllabus,'secondary'):
   section==='practice'?goLink(this.resumeModule().practicePath,ui('К практике текущего модуля','Ағымдағы модуль практикасына','Practice your current module')):
   goLink(this.resumePath(),ui('Продолжить SQL','SQL курсын жалғастыру','Continue SQL')))+
   '</div>';
  const summary=finished||section==='progress'?card('<p'+(finished?' class="completion" data-sql-published-complete':'')+'>'+
   (finished?sqlPublishedCompletion(ui):this.doneCount()+' / '+sqlCatalogue.length+' '+ui('модулей зачтено','модуль аяқталды','modules passed'))+'</p>'+actions):actions;
  main.innerHTML='<div data-sql-course="'+section+'">'+pageIntro('Level 1 · PostgreSQL + Git',titles[section],descriptions[section])+
   sqlCreditGuide(ui)+summary+sqlViews.map(item=>item.courseRow(section)).join('')+(section==='progress'?backup.render():'')+'</div>';
 },
 rail(path){
  const route=router.resolve(path),titles=sqlTitles();
  const current=route.kind==='sql'&&!route.sql.view.startsWith('course-')?activeSqlView(path):null;
  const shortcuts=Object.entries(sqlNavigation).map(([id,url])=>'<a href="#'+url+'"'+(path===url?' aria-current="page"':'')+'>'+titles[id]+'</a>').join('');
  return '<div class="sql-rail-module">'+shortcuts+'</div>'+sqlViews.map(view=>view.rail(view===current)).join('');
 },
 resumeModule(){
  const path=sqlState().resume;
  return sqlViews.find(view=>view.ownsResume(path)&&!view.done())??sqlViews.find(view=>!view.done());
 },
 resumePath(){
  if(this.finished())return sqlNavigation.progress;
  const learner=sqlState(),path=learner.resume;
  if(!path&&!sqlCatalogue.some(({module})=>learner.progress[module.id]))return sqlCatalogue[0].root;
  return this.resumeModule().resumeWork(path);
 },
 resumeOverview(){
  const path=this.resumePath();
  return {path:path===sqlCatalogue[0].root?sqlViews[0].resumeWork():path};
 },
 doneCount(){return sqlViews.filter(view=>view.done()).length;},
 finished(){return sqlCatalogue.length>0&&this.doneCount()===sqlCatalogue.length;},
 progressSummary(){return sqlViews.map(view=>view.courseRow('progress')).join('');},
};
function savedCoursePath(id){
 if(id==='level-1')return database.resumePath();
 const path=state.resume;
 return path&&!['route','unknown','levels','sql'].includes(router.resolve(path).kind)?path:resume().path;
}
// Only these implemented views can be activated, irrespective of future roadmap metadata.
const canOpenLevel=level=>['level-0','level-1'].includes(level.id)&&level.status==='available';
const levelControls=makeLevelControls({levels:levelRegistry,getActive:()=>viewedLevel??availableLevel().id,
 canOpen:canOpenLevel,completed:id=>id==='level-0'&&level(),sqlModuleCount:sqlCatalogue.length,resumePath:savedCoursePath,ui,txt,
 select(id){
  if(!levelRegistry.some(level=>level.id===id&&canOpenLevel(level)))return false;
  if(id!==viewedLevel||router.resolve(location.hash).kind==='levels')location.hash=savedCoursePath(id);
  return true;
 }});
const shell=createBrowserShell({document,window,main,render,getState:()=>state,persist,ui,l,isLabExpanded:lab.isExpanded,levelControls});
shell.mount();
