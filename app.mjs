import * as runtime from './course-runtime.mjs';
import * as workbookData from './workbook.mjs';
import * as englishWorkbookData from './english-workbook.mjs';
import {englishUI} from './english-ui.mjs';
import {readingByModule} from './reading-runtime.mjs';
import {readingDepth} from './reading-depth-runtime.mjs';
import {setupGuide} from './setup-guide.mjs';
import {studyTools} from './content/level-0/study-tools.mjs';
import {extensionLessons} from './content/extension/lessons.mjs';
import {FINAL_REVISION, minimumFirstAnswers, passesFinalTheory, creditForTask, passesFinalLevel} from './mastery.mjs';
const {modules,finalTask,projectIdeas,finalQuestions,questionBank,finalDrills}=runtime;
const finalPractice=runtime.finalPractice??[];
const {workbook}=workbookData,{englishWorkbook}=englishWorkbookData;
import {retryQuestions} from './learning.mjs';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let saved={};try{saved=JSON.parse(localStorage.getItem('java-core-v1')||'{}')||{}}catch{}
const state={lang:'ru',progress:{},drafts:{},queue:{},firsts:{},quiz:{},finalQuiz:false,projectPassed:false,output:{},last:'start',resume:'',optionalPassed:[],contractPassed:{},examTasks:{},extension:{},...saved};
const persist=()=>{try{localStorage.setItem('java-core-v1',JSON.stringify(state));}catch{}};
const l=(ru,kk,en)=>state.lang==='kk'?kk:state.lang==='en'?(en??englishUI[ru]??ru):ru;
const learningModule=path=>modules.find(m=>m.id===path||path==='quiz/'+m.id||m.tasks.some(t=>path==='task/'+t.id));
const txt=x=>esc(x?.[state.lang]??x?.ru??'');
const ui=(r,k,e)=>esc(l(r,k,e));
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
const level=()=>passesFinalLevel({allModulesPassed:modules.every(passed),currentTheoryPassed:currentTheoryPassed(),projectPassed:state.projectPassed,examTasks:state.examTasks},finalDrills.map(t=>t.id));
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
const isRecheck=t=>t.contract&&state.contractPassed[t.id]!==true&&progress(ownerOf(t)).passedTasks.includes(t.id);
const moduleTasks=m=>[...m.tasks].sort((a,b)=>Number(a.optional)-Number(b.optional)||a.grade.localeCompare(b.grade));
const goLink=(path,label,kind='primary')=>'<a class="'+kind+'" href="#'+esc(path)+'">'+label+'</a>';
const statusPill=(done,label)=>'<span class="status-pill'+(done?' done':'')+'">'+(done?'✓ ':'')+label+'</span>';
const meter=(n,total,label)=>'<progress value="'+n+'" max="'+(total||1)+'" aria-label="'+label+'"></progress>';
const counts=()=>{
 const read=modules.reduce((s,m)=>s+(progress(m).read?.length??0),0);
 const lessons=modules.reduce((s,m)=>s+(workbook[m.id]?.length??0),0);
 const needed=modules.flatMap(requiredTasks);
 return {read,lessons,done:modules.filter(passed).length,tasks:needed.filter(taskDone).length,required:needed.length};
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
 const recent=state.resume??'';
 const opened=lessonAt(recent);
 if(opened&&!readDone(opened.m,opened.n))return {path:recent,name:topic(opened.m,opened.n).title};
 const old=activeModule(recent)||modules.find(m=>m.id===state.last);
 const unfinished=old&&!passed(old)&&!recent.startsWith('task/')?nextIn(old):null;
 const t=recent.startsWith('task/')&&tasks().find(t=>recent==='task/'+t.id&&!taskDone(t)&&(!t.assessment||modules.every(passed)));
 if(t&&state.drafts[t.id])return {path:recent,name:taskName(t)};
 if(recent.startsWith('quiz/')&&state.quiz[recent.slice(5)]?.index>0&&!state.quiz[recent.slice(5)].done&&(!old||!passed(old)))return {path:recent,name:ui('Незаконченный тест','Аяқталмаған тест','Unfinished assessment')};
 if(unfinished)return unfinished;
 const next=modules.find(m=>!passed(m));
 return next?nextIn(next)??{path:next.id,name:txt(next.title)}:{path:'final',name:ui('Итоговая проверка','Қорытынды тексеру','Final assessment')};
}
function nextHint(){
 const n=resume();
 return '<div class="resume-head"><div><span class="section-label">'+ui('Следующий шаг','Келесі қадам','Your next step')+'</span><strong>'+n.name+'</strong></div>'+goLink(n.path,ui('Продолжить','Жалғастыру','Continue'))+'</div>';
}
function pageIntro(label,title,desc){
 return '<div class="page-intro"><span class="section-label">'+label+'</span><h1>'+title+'</h1>'+(desc?'<p>'+desc+'</p>':'')+'</div>';
}
function crumbs(m,label=''){
 return '<nav class="crumbs" aria-label="'+ui('Путь к странице','Бетке апаратын жол','Breadcrumb')+'"><a href="#syllabus">'+ui('Программа','Бағдарлама','Syllabus')+'</a>'+(m?'<span aria-hidden="true">›</span><a href="#'+esc(m.id)+'">'+txt(m.title)+'</a>':'')+(label?'<span aria-hidden="true">›</span><span>'+label+'</span>':'')+'</nav>';
}
const setupPrompt=()=>'<div class="setup-prompt"><span>'+ui('Впервые пишешь на Java?','Java тілінде алғаш рет жазып көресің бе?','New to Java?')+'</span><a href="#setup">'+ui('Как установить JDK и запустить первый проект','JDK орнату және алғашқы жобаны іске қосу','Set up the JDK and run your first project')+' <span aria-hidden="true">→</span></a></div>';
function route(){
 const c=counts(), n=resume();
 const needed=[ui('Читать, компилировать и отлаживать Java-код.','Java кодын оқу, компиляциялау және жөндеу.','Read, compile, and debug Java code.'),ui('Проектировать классы и выбирать коллекции под задачу.','Кластарды жобалау және есепке сай коллекция таңдау.','Design classes and choose collections for the problem.'),ui('Проверять поведение программы на обычных и граничных примерах.','Бағдарлама әрекетін қалыпты және шеткі мысалдарда тексеру.','Test program behavior with ordinary and boundary cases.')];
 return '<section class="course-hero" data-course-overview><div><p class="course-kicker">Java 21 / Level 0</p><h1>'+ui('Основы Java','Java негіздері','Java Fundamentals')+'</h1><p>'+ui('Условия, циклы, методы, ООП и коллекции. В конце ты напишешь консольную библиотеку с нуля.','Шарттар, циклдер, әдістер, ООП және коллекциялар. Соңында консольдік кітапхананы нөлден жазасың.','Learn conditionals, loops, methods, OOP, and collections. Then build a command-line library from scratch.')+'</p><div class="hero-actions">'+goLink(n.path,ui('Продолжить','Жалғастыру','Continue'))+'<span>'+n.name+'</span></div></div>'+
 '<div class="hero-code" aria-hidden="true"><div><span></span><b>Main.java</b></div><pre><code>'+highlight('class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, Java!");\n    }\n}')+'</code></pre><footer><b>›</b> Hello, Java!</footer></div></section>'+
 setupPrompt()+'<section class="course-summary"><div><strong>'+ui('Прогресс Level 0','Level 0 барысы','Level 0 progress')+'</strong>'+meter(c.done,modules.length,ui('Прогресс курса','Курс барысы','Course progress'))+'<small>'+c.done+' / '+modules.length+' '+ui('модулей зачтено','модуль аяқталды','modules passed')+'</small></div><dl class="course-facts"><div><dt>'+ui('Уроков','Сабақ','Lessons')+'</dt><dd>'+c.lessons+'</dd></div><div><dt>'+ui('Задач','Есеп','Exercises')+'</dt><dd>'+tasks().length+'</dd></div><div><dt>'+ui('Языка','Тіл','Languages')+'</dt><dd>3</dd></div></dl></section>'+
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

function syllabusPage(){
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
function progressPage(){
 const c=counts();
 const stat=(n,total,label)=>'<article class="card progress-stat"><h2>'+label+'</h2><strong>'+n+'<span>/'+total+'</span></strong>'+meter(n,total,label)+'</article>';
 return pageIntro('Level 0',ui('Мой прогресс','Менің ілгерілеуім','My progress'),policy())+
 '<div class="progress-stats">'+stat(c.read,c.lessons,ui('Уроки','Сабақтар','Readings'))+stat(c.tasks,c.required,ui('Обязательные задачи','Міндетті есептер','Required exercises'))+stat(c.done,modules.length,ui('Зачтённые модули','Аяқталған модульдер','Passed modules'))+'</div>'+
 '<section class="card"><h2>'+ui('Результаты по модулям','Модуль нәтижелері','Module results')+'</h2><div class="progress-list">'+modules.map(m=>'<div><a href="#'+esc(m.id)+'">'+txt(m.title)+'</a><span>'+ (progress(m).quizPassed?ui('Тест зачтён','Тест аяқталды','Assessment passed'):ui('Тест не зачтён','Тест аяқталмады','Assessment not passed'))+'</span>'+statusPill(passed(m),passed(m)?ui('Зачтён','Өтілді','Passed'):ui('В процессе','Орындалуда','In progress'))+'</div>').join('')+'</div></section>'+
 '<div class="card progress-actions">'+goLink('repeat',ui('Повторить ошибки','Қателерді қайталау','Review mistakes'),'secondary')+goLink('final',ui('Итоговая проверка','Қорытынды тексеру','Final assessment'))+'</div>';
}
function railHtml(path){
 const current=activeModule(path), p=counts();
 const heading='<div class="rail-course"><img class="rail-mark" src="/java-core-logo.png" alt="" width="32" height="32"><div><strong>Java Core</strong><small>Level 0 · Java 21</small></div></div>';
 const links=modules.map((m,i)=>'<a class="rail-link'+(current?.id===m.id?' active':'')+'" href="#'+esc(m.id)+'"'+(current?.id===m.id?' aria-current="location"':'')+'><span>'+String(i+1).padStart(2,'0')+'</span>'+txt(m.title)+(passed(m)?' <small aria-label="'+ui('Зачтён','Өтілді','Passed')+'">✓</small>':'')+'</a>'+(current?.id===m.id?stepList(m,path):'')).join('');
 const nav='<nav class="rail-nav" aria-label="'+ui('Программа обучения','Оқу бағдарламасы','Course contents')+'">'+links+'<a class="rail-link'+(path==='final'||path==='quiz/final'?' active':'')+'" href="#final"><span aria-hidden="true">◈</span>'+ui('Итоговая проверка','Қорытынды тексеру','Final assessment')+'</a><a class="rail-link'+(path.startsWith('extension')?' active':'')+'" href="#extension"><span aria-hidden="true">+</span>'+ui('Углубление Java Core','Java Core-ды тереңдету','Beyond the basics')+'</a></nav>';
 const prog='<div class="rail-progress"><small>'+p.done+' / '+modules.length+' '+ui('модулей зачтено','модуль аяқталды','modules passed')+'</small>'+meter(p.done,modules.length,ui('Прогресс курса','Курс барысы','Course progress'))+'</div>';
 return '<div class="rail-desktop">'+heading+prog+nav+'</div><details class="mobile-contents"><summary>'+ui('Содержание курса','Курс мазмұны','Course contents')+' <small>'+p.done+'/'+modules.length+'</small></summary>'+nav+'</details>';
}

const quizzes=id=>id==='final'?finalQuestions:id==='repeat'?all.filter(q=>state.queue[q.id]):modules.find(m=>m.id===id)?.questions??[];
function startQuiz(id){
 const q=quizzes(id);
 const order=Object.fromEntries(q.map(item=>{
  const opts=item.options.map((_,i)=>i);
  for(let i=opts.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[opts[i],opts[j]]=[opts[j],opts[i]];}
  return [item.id,opts];
 }));
 state.quiz[id]={initial:q.map(x=>x.id),list:q.map(x=>x.id),index:0,answers:{},stage:0,pick:null,done:false,order,...(id==='final'?{revision:FINAL_REVISION}:{})};
}
function quizPage(id){
 const savedAttempt=state.quiz[id];
 const currentBank=quizzes(id);
 const mismatched=savedAttempt&&(!Array.isArray(savedAttempt.initial)||savedAttempt.initial.length!==currentBank.length||currentBank.some((q,i)=>savedAttempt.initial[i]!==q.id));
 const outdated=savedAttempt&&(id==='final'?(savedAttempt.revision!==FINAL_REVISION||mismatched):(id!=='repeat'&&!savedAttempt.done&&mismatched));
 if(outdated){
  state.quizArchive??={};
  state.quizArchive[id]=savedAttempt;
  startQuiz(id);
  persist();
 }else if(!savedAttempt){startQuiz(id);persist();}
 const z=state.quiz[id],q=all.find(x=>x.id===z.list[z.index]),m=modules.find(x=>x.id===id);
 if(!z.initial.length)return pageIntro('Java Core',ui('Нет вопросов для повтора','Қайталау сұрақтары жоқ','Nothing to review'),ui('Вопросы появятся после ошибок в тестах.','Тесттегі қателерден кейін сұрақтар осында шығады.','Missed questions will appear here.'))+goLink('progress',ui('Мой прогресс','Менің ілгерілеуім','My progress'),'secondary');
 const back=id==='repeat'?'repeat':id==='final'?'final':id;
 if(z.done||!q){
  const unresolved=z.initial.filter(key=>z.answers[key]!==true).length;
  const first=z.first??0, corrected=Math.max(0,z.initial.length-unresolved-first);
  const below=id==='final'&&first<minimumFirstAnswers(z.initial.length);
  const scoreNote=below?ui('Первичный результат ниже 75%. Разбери ошибки и начни новую попытку.','Бірінші нәтиже 75%-дан төмен. Қателерді қарап, жаңа әрекет баста.','First-pass score is below 75%. Review the mistakes and start a new attempt.'):'';
  const revisionNote=id==='final'&&currentTheoryPassed()?ui('Итоговая теория зачтена.','Қорытынды теория тапсырылды.','Final theory credit earned.'):'';
  return crumbs(m,ui('Результат','Нәтиже'))+pageIntro('Java Core',ui('Результат теста','Тест нәтижесі','Assessment result'),scoreNote||(unresolved?ui('Разбери ошибки и попробуй ещё раз.','Қателерді талдап, қайта көр.','Review your mistakes and try again.'):ui('На все вопросы даны правильные ответы.','Барлық сұраққа дұрыс жауап берілді.','All questions were answered correctly.')))+(revisionNote?'<p class="completion">'+revisionNote+'</p>':'')+
   '<div class="progress-stats quiz-stats">'+[ [first+'/'+z.initial.length,ui('С первой попытки','Бірінші әрекеттен','First attempt')],[corrected,ui('Исправлено при повторе','Қайталауда түзетілді','Corrected in review')],[unresolved,ui('Осталось повторить','Қайталау қажет','Still to review')]].map(([n,label])=>'<article class="card progress-stat"><h2>'+label+'</h2><strong>'+n+'</strong></article>').join('')+'</div>'+
   '<div class="progress-actions"><button id="restart" class="secondary">'+(id==='repeat'?ui('Повторить снова','Қайта қайталау'):ui('Пересдать тест','Тестті қайта тапсыру'))+'</button>'+goLink(back,ui('Вернуться','Қайту'),'secondary')+(unresolved&&id!=='repeat'?goLink('repeat',ui('Повторить ошибки','Қателерді қайталау','Review mistakes')):'')+'</div>';
 }
 const options=z.order?.[q.id]??q.options.map((_,i)=>i);
 const header=z.stage||id==='repeat'?ui('Повтор ошибок','Қателерді қайталау'):id==='final'?ui('Итоговый тест','Қорытынды тест','Final assessment'):ui('Проверка модуля','Модульді тексеру','Module assessment');
 return crumbs(m,header)+'<section class="card quiz-card"><div class="quiz-header"><span>'+header+'</span><span>'+(z.index+1)+' / '+z.list.length+'</span></div>'+meter(z.index+(z.pick===null?0:1),z.list.length,header)+'<h1>'+inline(q.question)+'</h1>'+(q.code?'<div class="example"><div>'+((m?.id==='git'||/^(vcs-|exam-git-)/.test(q.id)||/^(?:git|javac|java) /.test(q.code))?ui('Терминал','Терминал','Terminal'):'Java')+'</div>'+pre(q.code)+'</div>':'')+'<div class="choices">'+options.map((i,j)=>'<button data-answer="'+i+'" '+(z.pick!==null?'disabled class="'+(i===q.answer?'correct':i===z.pick?'incorrect':'')+'"':'')+'><span class="option-letter">'+String.fromCharCode(65+j)+'</span><span>'+inline(q.options[i])+'</span></button>').join('')+'</div>'+
 (z.pick!==null?'<div class="quiz-feedback" role="status"><strong>'+(z.pick===q.answer?ui('Верно.','Дұрыс.'):ui('Правильный ответ: ','Дұрыс жауап: ')+inline(q.options[q.answer])+'.')+'</strong><p>'+inline(q.why)+'</p></div><button id="next" class="primary">'+ui('Далее','Келесі')+'</button>':'')+'</section>';
}
function bindQuiz(id){
const z=state.quiz[id];
$('#restart')?.addEventListener('click',()=>{startQuiz(id);persist();render();});
for(const b of main.querySelectorAll('[data-answer]'))b.addEventListener('click',()=>{const q=all.find(x=>x.id===z.list[z.index]);if(!q||z.pick!==null)return;z.pick=Number(b.dataset.answer);z.answers[q.id]=z.pick===q.answer;if(z.answers[q.id])delete state.queue[q.id];else state.queue[q.id]=true;persist();render();$('#next')?.focus();});
$('#next')?.addEventListener('click',()=>{z.index++;z.pick=null;if(z.index>=z.list.length){if(!z.stage){z.first=z.initial.filter(i=>z.answers[i]).length;const missed=retryQuestions(all.filter(q=>z.initial.includes(q.id)),z.answers);if(missed.length){z.stage=1;z.index=0;z.list=z.initial.filter(i=>missed.some(q=>q.id===i));}else z.done=true;}else z.done=true;if(z.done&&z.initial.length&&z.initial.every(i=>z.answers[i])){if(id==='final'){if(z.revision===FINAL_REVISION&&passesFinalTheory(z)){state.finalQuiz=true;state.finalQuizRevision=FINAL_REVISION;}}else if(id!=='repeat')progress(modules.find(m=>m.id===id)).quizPassed=true;}}persist();render();main.querySelector('[data-answer],#restart')?.focus();});
}


function finalPage(){
 const n=modules.filter(passed).length, locked=n<modules.length;
 const checklist=(done,title,detail,cta='')=>'<article class="card assessment-item"><span class="assessment-mark'+(done?' done':'')+'" aria-hidden="true">'+(done?'✓':'○')+'</span><div><h2>'+title+'</h2><p>'+detail+'</p>'+cta+'</div></article>';
 const result=level()?'<p class="completion" role="status">'+ui('Level 0 зачтён. Можно переходить к базам данных.','Level 0 аяқталды. Дерекқор тақырыбына өтуге болады.','Level 0 is complete. You’re ready to study databases.')+'</p>':'';
 const unlock=ui('Откроется после зачёта всех модулей.','Барлық модуль аяқталғаннан кейін ашылады.','Unlocks after you pass every module.');
 const theory=ui('Из '+finalQuestions.length+' вопросов нужно ответить правильно минимум на '+minimumFirstAnswers(finalQuestions.length)+' с первого раза, затем исправить все ошибки.',
 finalQuestions.length+' сұрақтың кемінде '+minimumFirstAnswers(finalQuestions.length)+' сұрағына бірінші ретте дұрыс жауап беріп, кейін барлық қатені түзет.',
 'Answer at least '+minimumFirstAnswers(finalQuestions.length)+' of '+finalQuestions.length+' correctly on the first pass, then correct every missed answer.');
 const examDone=finalDrills.filter(taskDone).length;
 return '<div'+(locked?' data-final-locked':'')+'>'+pageIntro('Level 0',ui('Итоговая проверка','Қорытынды тексеру','Final assessment'),ui('Заверши модули, сдай теорию и три самостоятельные задачи, собери «Библиотеку».','Модульдерді аяқта, теория мен үш дербес есепті тапсыр және «Кітапхана» жобасын жаса.','Pass the modules, theory, and three independent coding problems, then build the Library project.'))+result+
 checklist(!locked,ui('1. Пройти модули','1. Модульдерді аяқтау','1. Pass the modules'),n+' / '+modules.length+' '+ui('модулей зачтено','модуль аяқталды','modules passed'),goLink('syllabus',ui('Программа','Бағдарлама','Syllabus'),'secondary'))+
 checklist(currentTheoryPassed(),ui('2. Сдать теорию','2. Теорияны тапсыру','2. Pass the theory'),locked?unlock:theory,locked?'':goLink('quiz/final',currentTheoryPassed()?ui('Открыть результат','Нәтижені ашу','Open assessment'):ui('Начать тест','Тестті бастау','Start assessment')))+
 (!currentTheoryPassed()&&state.finalQuiz?'<p class="quiet">'+ui('Старый результат сохранён. Для зачёта пройди обновлённый тест.','Ескі нәтиже сақталды. Зачёт алу үшін жаңартылған тесттен өт.','Your old result is saved. Pass the updated assessment for current credit.')+'</p>':'')+
 checklist(examDone===finalDrills.length,ui('3. Решить задачи без подсказок','3. Есептерді көмексіз шешу','3. Solve the coding problems without hints'),locked?unlock:examDone+' / '+finalDrills.length+' '+ui('решено','шешілді','passed'),locked?'':finalDrills.map(row).join(''))+
 checklist(state.projectPassed,ui('4. Собрать «Библиотеку»','4. «Кітапхана» жобасын жасау','4. Build the Library project'),inline(finalTask.text),goLink('task/'+finalTask.id,ui('Открыть проект','Жобаны ашу','Open project'),locked?'secondary':'primary'))+
 '<section class="card">'+finalPractice.map(row).join('')+'<details><summary>'+ui('Дополнительные проекты','Қосымша жобалар','Optional projects')+'</summary>'+projectIdeas.map(x=>'<h3>'+esc(x.name)+'</h3><p>'+inline(x.requirements)+'</p>').join('')+'</details></section></div>';
}


const statusText={
 contract_error:['Не пройдена проверка структуры','Құрылым тексеруден өтпеді','Structure check failed'],
 ok:['Выполнено','Орындалды'], passed:['Тесты пройдены','Тесттер өтті'], incorrect:['Неверный результат','Нәтиже қате'], compile_error:['Ошибка компиляции','Компиляция қатесі'], runtime_error:['Ошибка выполнения','Орындалу қатесі'], timeout:['Превышено время','Уақыт шегі асты'], output_limit:['Слишком много вывода','Шығыс тым көп'], unavailable:['Среда Java 21 недоступна. Проверь Docker и образ в README.','Java 21 ортасы қолжетімсіз. README арқылы Docker мен бейнені тексер.'], busy:['Сейчас идёт другая проверка','Қазір басқа тексеру жүріп жатыр'], invalid:['Проверь код и ввод','Код пен кірісті тексер'], failed:['Не удалось связаться с сервером','Сервермен байланыс орнамады']};
const tasks=()=>[...modules.flatMap(m=>m.tasks),finalTask,...finalPractice,...finalDrills];
function taskPage(t){
 const input=state.drafts[t.id]?.input??t.sample[0], m=ownerOf(t), back=m?.id??'final';
 const title=taskName(t);
 const hints=t.assessment?'':'<details><summary>'+ui('Подсказки','Көмек')+'</summary><p>'+((t.hints?.length?inline(t.hints[0]):t.hint?inline(t.hint):ui('Определи, что программа должна считать и вывести.','Нені оқу және шығаруды анықта.')))+'</p><details><summary>'+ui('Ещё подсказка','Тағы бір көмек')+'</summary><p>'+(t.hints?.[1]?inline(t.hints[1]):ui('Попробуй крайний случай из условия. Выводи только то, что требуется форматом.','Шарттағы шеткі жағдайды тексер. Тек пішім сұраған нәтижені шығар.'))+'</p>'+(t.hints?.[2]?'<details><summary>'+ui('Проверка границ','Шекаралық жағдайларды тексеру','Boundary checks')+'</summary><p>'+inline(t.hints[2])+'</p></details>':'')+'</details></details>';
 const mode=t.contract?ui('Проверяются вывод и указанный в условии контракт метода или класса. Стиль не влияет на зачёт.','Шығыс пен шарттағы әдіс не класс келісімі тексеріледі. Стиль бағалауға әсер етпейді.','The checker tests output and the method or class contract in the instructions. Style does not affect credit.'):
 ui('Автопроверка проверяет вывод; остальные требования к структуре сверь с условием. Стиль не влияет на зачёт.','Автотексеру шығысты тексереді; құрылымның қалған талаптарын шартпен салыстыр. Стиль бағалауға әсер етпейді.','The checker tests output. Compare other design requirements with the instructions yourself. Style does not affect credit.');
 const recheck=isRecheck(t)?'<p class="completion" data-contract-recheck>'+ui('Прежний результат и черновик сохранены. Теперь проверяется и заявленная структура. Запусти проверку заново.','Алдыңғы нәтиже мен нобай сақталды. Енді шарттағы құрылым да тексеріледі. Қайта тексер.','Your old result and draft are saved. The grader now also tests the required structure. Run the check again.')+'</p>':'';
 return '<div'+(t.assessment?' data-assessment-task':'')+'>'+crumbs(m,'Java Lab')+pageIntro(t.assessment?ui('Итоговая практика','Қорытынды практика','Final coding'):'Java Lab · '+esc(t.grade),title,'')+recheck+'<div class="lab-workspace">'+
 '<section class="card lab-brief"><h2>'+ui('Условие','Шарт','Problem')+'</h2><p>'+inline(t.text)+'</p><details open><summary>'+ui('Пример ввода и вывода','Кіріс пен шығыс үлгісі')+'</summary><p>'+ui('Ввод','Кіріс')+'</p>'+pre(t.sample[0]||'—')+'<p>'+ui('Вывод','Шығыс')+'</p>'+pre(t.sample[1])+'</details>'+
 hints+'<p><a href="#'+esc(back)+'">'+(m?ui('К модулю','Модульге','Back to module'):ui('К итоговой проверке','Қорытынды тексеруге','Back to final assessment'))+'</a></p></section>'+
 '<section class="card lab-editor"><div class="editorbar"><h2>'+ui('Редактор Java','Java редакторы')+'</h2><div class="tools"><button class="secondary" id="run">'+ui('Запустить','Орындау')+'</button><button class="primary" id="check">'+ui('Проверить','Тексеру')+'</button></div></div><p class="quiet">Main.java · Java 21 · '+policy()+'</p><div class="editbox"><pre class="editor-layer" aria-hidden="true"></pre><textarea aria-label="'+ui('Код Java','Java коды')+'" class="editor" id="code" spellcheck="false" wrap="off">'+esc(state.drafts[t.id]?.code??starter)+'</textarea></div>'+
 '<label for="stdin">'+ui('Входные данные (stdin)','Кіріс деректері (stdin)')+'</label><textarea class="stdin" id="stdin">'+esc(input)+'</textarea><h3>'+ui('Вывод','Шығыс')+'</h3><pre class="out" id="out" role="status" aria-live="polite"></pre><p class="quiet">'+mode+'</p></section></div></div>';
}

function highlight(s){
 const rx=/(\/\/[^\n]*|"(?:[^"\\]|\\.)*"|\b(?:public|class|static|void|int|double|boolean|new|import|if|else|for|while|return|try|catch|private|abstract|interface|extends|implements|throw|final)\b|\b\d+(?:\.\d+)?\b)/g;
 let out='',off=0;
 for(const m of s.matchAll(rx)){const x=m[0];out+=esc(s.slice(off,m.index))+'<span class="'+(x.startsWith('//')?'comment':x.startsWith('"')?'str':/^\d/.test(x)?'number':'kw')+'">'+esc(x)+'</span>';off=m.index+x.length;}
 return out+esc(s.slice(off))+'\n';
}
function showRun(t){
const o=state.output[t.id];const el=$('#out');if(!el)return;
if(!o){el.textContent=l('Пока ничего не запущено.','Әлі ештеңе орындалған жоқ.');return;}
const status=statusText[o.status]??statusText.failed;
const draft=state.drafts[t.id];
if(o.snapshot&&draft&&(draft.code!==o.snapshot.code||draft.input!==o.snapshot.input)){el.textContent=l('Код или ввод изменились. Запусти проверку заново. Прошлый зачёт сохранён.','Код не кіріс өзгерді. Қайта тексер. Алдыңғы нәтиже сақталды.');return;}
el.textContent=l(...status)+(o.count?' · '+o.count:'')+(o.stdout?'\n'+o.stdout:'')+(o.stderr?'\n'+o.stderr:'')+(o.status==='contract_error'?'\n'+l('Проверь объявленный в условии метод или класс и его поведение на разных входах.','Шартта көрсетілген әдісті не класты және оның әртүрлі кірістегі әрекетін тексер.','Check the required method or class signature and its behavior on multiple inputs.'):o.hidden?'\n'+l('Не прошёл скрытый тест. Проверь граничные случаи.','Жасырын тест өтпеді. Шеткі жағдайларды тексер.'):'')+(o.sample?'\n'+l('Ожидалось:','Күтілген:')+' '+o.sample.expected+'\n'+l('Получилось:','Алынған:')+' '+o.sample.actual:'')+(o.tip==='long_line'?'\n'+l('Совет по стилю: отдельно вынеси длинное выражение или инструкцию на несколько строк, если так легче читать. На зачёт это не влияет.','Стиль кеңесі: ұзақ өрнекті не нұсқауды бірнеше жолға бөліп жазсаң, оқу оңайырақ болуы мүмкін. Бұл бағалауға әсер етпейді.'):'');
}
function bindTask(t){
 const code=$('#code'),stdin=$('#stdin'),layer=$('.editor-layer');
 const sync=()=>{layer.scrollTop=code.scrollTop;layer.scrollLeft=code.scrollLeft};
 const paint=()=>{layer.innerHTML=highlight(code.value);sync()};
 const save=()=>{state.drafts[t.id]={code:code.value,input:stdin.value};persist();};
 code.addEventListener('input',()=>{paint();save();showRun(t)});code.addEventListener('scroll',sync);stdin.addEventListener('input',()=>{save();showRun(t)});paint();showRun(t);
 for(const action of ['run','check'])$('#'+action).addEventListener('click',async()=>{
  const here=location.hash;save();const snapshot={...state.drafts[t.id]};$('#run').disabled=$('#check').disabled=true;$('#out').textContent=l('Выполняется…','Орындалып жатыр…');
  try{const r=await fetch('/api/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...snapshot,task:t.id})});const o=await r.json();o.snapshot=snapshot;state.output[t.id]=o;if(o.status==='passed'&&action==='check'){if(snapshot.code.split(/\r?\n/).some(line=>line.length>120))o.tip='long_line';if(t.contract)state.contractPassed[t.id]=true;if(t.assessment)state.examTasks[t.id]=true;else if(t.id==='library')state.projectPassed=true;else{const m=ownerOf(t);if(m){const p=progress(m);if(!p.passedTasks.includes(t.id))p.passedTasks.push(t.id);}else if(finalPractice.some(p=>p.id===t.id)&&!state.optionalPassed.includes(t.id))state.optionalPassed.push(t.id);}}}
  catch{state.output[t.id]={status:'failed',snapshot};}
  persist();if(location.hash===here&&$('#run')){$('#run').disabled=$('#check').disabled=false;showRun(t);if(taskDone(t)){$('[data-contract-recheck]')?.remove?.();$('#sidebar').innerHTML=railHtml(here.slice(1));}}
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
 '<section class="card"><h2>'+ui('Справочники по модулям','Модульдер бойынша анықтамалықтар','References by module')+'</h2><div class="sources-list">'+perModule+'</div></section>'+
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
 '<footer class="lesson-footer">'+goLink('extension',extensionTitle(),'secondary')+(next?goLink('extension/'+next.id,ui('Следующий урок','Келесі сабақ','Next lesson')):'')+'</footer></article>';
}
function bindExtension(lesson){
 if(!lesson)return;
 for(const button of main.querySelectorAll('[data-extension-answer]'))button.addEventListener('click',()=>{
  const pick=Number(button.dataset.extensionAnswer);
  state.extension[lesson.id]={pick,done:pick===lesson.question.answer||state.extension[lesson.id]?.done===true};
  persist();render();main.querySelector('[data-extension-answer="'+pick+'"]')?.focus();
 });
}
function render(){
 const path=location.hash.slice(1)||'route', r=lessonAt(path), m=modules.find(x=>x.id===path);
 document.documentElement.lang=state.lang;
 document.body.dataset.view=path==='route'?'home':path==='setup'?'setup':path.startsWith('task/')?'lab':r?'reading':'course';
 $('#nav').setAttribute('aria-label',l('Разделы','Бөлімдер'));
 $('.skip').textContent=l('К содержанию','Мазмұнға');
 const nav=[['route',ui('Обзор','Шолу','Overview')],['syllabus',ui('Программа','Бағдарлама','Syllabus')],['practice',ui('Практика','Практика')],['progress',ui('Прогресс','Ілгерілеу','Progress')],['sources',ui('Источники','Дереккөздер')]];
 const navPath=(activeModule(path)&&!path.startsWith('task/')||path==='extension'||path.startsWith('extension/'))?'syllabus':path.startsWith('task/')?'practice':path==='repeat'||path==='final'||path.startsWith('quiz/')?'progress':path;
 $('#nav').innerHTML=nav.map(([id,label])=>'<a href="#'+id+'" '+(navPath===id?'aria-current="page" class="active"':'')+'>'+label+'</a>').join('');
 $('#languages').innerHTML=[['ru','Русский'],['kk','Қазақша'],['en','English']].map(([a,label])=>'<button data-lang="'+a+'" lang="'+a+'" aria-label="'+label+'" aria-pressed="'+(state.lang===a)+'">'+a.toUpperCase()+'</button>').join('');
 for(const b of $('#languages').querySelectorAll('[data-lang]'))b.onclick=()=>{state.lang=b.dataset.lang;persist();const y=window.scrollY;render();$('#languages [data-lang="'+state.lang+'"]')?.focus({preventScroll:true});window.scrollTo(0,y);};
 $('#sidebar').innerHTML=railHtml(path);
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
 else if(path==='syllabus')main.innerHTML=syllabusPage();
 else if(path==='progress')main.innerHTML=progressPage();
 else if(path==='practice'){main.innerHTML=practicePage();bindPractice();}
 else if(path==='sources')main.innerHTML=sourcePage();
 else if(path==='extension'||path.startsWith('extension/')){
  const slug=path.slice('extension/'.length), lesson=extensionLessons.find(e=>e.id===slug);
  main.innerHTML=extensionPage(lesson);bindExtension(lesson);
 }
 else if(path==='final')main.innerHTML=finalPage();
 else if(path==='repeat'){const queued=questionBank.filter(q=>state.queue[q.id]).length;main.innerHTML=pageIntro('Level 0',ui('Повтор ошибок','Қателерді қайталау'),ui('Это тренировка, она не меняет зачёт. Для нового результата пересдай тест модуля или финала.','Бұл жаттығу нәтижені өзгертпейді. Жаңа нәтиже алу үшін модуль немесе қорытынды тестін қайта тапсыр.','This is a review session, not a graded attempt. To update a grade, retake that assessment.'))+card('<strong>'+queued+' '+ui('в очереди','кезекте')+'</strong><div class="progress-actions">'+(queued?'<button id="start-repeat" class="primary">'+ui('Повторить','Қайталау')+'</button>':goLink('syllabus',ui('К программе','Бағдарламаға','Back to syllabus'),'secondary'))+'</div>');$('#start-repeat')?.addEventListener('click',()=>{startQuiz('repeat');persist();location.hash='quiz/repeat';});}
 else if(path.startsWith('quiz/')){const id=path.split('/')[1];if(!['repeat','final'].includes(id)&&!modules.some(x=>x.id===id)){main.innerHTML=syllabusPage();return;}if(id==='final'&&!modules.every(passed)){main.innerHTML=finalPage();return;}state.resume=path;persist();main.innerHTML=quizPage(id);bindQuiz(id);}
 else if(path.startsWith('task/')){const t=tasks().find(x=>x.id===path.split('/')[1]);if(!t){main.innerHTML=practicePage();bindPractice();return;}if(t.assessment&&!modules.every(passed)){main.innerHTML=finalPage();return;}state.resume=path;persist();main.innerHTML=taskPage(t);bindTask(t);}
 else main.innerHTML=syllabusPage();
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
