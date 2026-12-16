import {modules,finalTask,projectIdeas} from './course.mjs';
import {workbook} from './workbook.mjs';
import {englishUI} from './english-ui.mjs';
import {englishWorkbook} from './english-workbook.mjs';
import {enCourse,enFinal} from './english-course.mjs';
function addEnglish(target,value){if(target&&typeof value==='string'&&value.trim())target.en=value;}
for(const m of modules){
 const en=enCourse[m.id];
 for(const k of ['title','theory','plain','practice','simpleInput'])addEnglish(m[k],en[k]);
 for(const [i,x] of (m.sections??[]).entries()){addEnglish(x.title,en.sections?.[i]?.title);addEnglish(x.text,en.sections?.[i]?.text);}
 for(const t of m.tasks){const v=en.tasks[t.id];addEnglish(t.title,v.title);addEnglish(t.text,v.text);addEnglish(t.hint,v.hint);}
 for(const q of m.questions){const v=en.questions[q.id];addEnglish(q.question,v.question);addEnglish(q.why,v.why);q.options.forEach((o,i)=>addEnglish(o,v.options[i]));}
}
addEnglish(finalTask.text,enFinal.text);addEnglish(finalTask.hint,enFinal.hint);
projectIdeas.forEach((item,i)=>addEnglish(item.requirements,enFinal.projects[i]));
import {retryQuestions,completeModule,finishLevel} from './learning.mjs';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let saved={};try{saved=JSON.parse(localStorage.getItem('java-core-v1')||'{}')||{}}catch{}
const state={lang:'ru',progress:{},drafts:{},queue:{},firsts:{},quiz:{},finalQuiz:false,projectPassed:false,output:{},last:'start',...saved};
const persist=()=>{try{localStorage.setItem('java-core-v1',JSON.stringify(state));}catch{}};
const l=(ru,kk)=>state.lang==='kk'?kk:state.lang==='en'?(englishUI[ru]??ru):ru;
const learningModule=path=>modules.find(m=>m.id===path||path==='quiz/'+m.id||m.tasks.some(t=>path==='task/'+t.id));
const txt=x=>esc(x?.[state.lang]??x?.ru??'');
const ui=(r,k)=>esc(l(r,k));
const starter='import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        // ...\n    }\n}';
const main=$('#main');
const all=modules.flatMap(m=>m.questions);
const progress=m=>state.progress[m.id]??={passedTasks:[],quizPassed:false,manual:false};
const passed=m=>completeModule(progress(m),m.tasks.filter(t=>!t.optional).map(t=>t.id))&&(m.id!=='git'||progress(m).manual);
const level=()=>finishLevel({modules:Object.fromEntries(modules.map(m=>[m.id,passed(m)])),finalQuiz:state.finalQuiz,projectPassed:state.projectPassed},modules.map(m=>m.id));
const tabs=()=>[['route',l('Маршрут','Бағыт')],['practice',l('Практика','Практика')],['repeat',l('Повторение','Қайталау')],['sources',l('Источники','Дереккөздер')]];
const card=(s)=>'<section class="card">'+s+'</section>';
const table=()=>{const current=learningModule(location.hash.slice(1));return modules.map(m=>'<a href="#'+m.id+'"'+(current?.id===m.id?' class="active" aria-current="page"':'')+'>'+(passed(m)?'✓ ': '')+txt(m.title)+'</a>').join('');};
const pre=s=>'<pre><code>'+esc(s)+'</code></pre>';
const policy=()=>ui('Прогресс и код сохраняются только в этом браузере.','Ілгерілеу мен код тек осы браузерде сақталады.');
function route(){
const stage=[l('Базы данных и командная работа','Дерекқор және командалық жұмыс'),l('Первый backend на Spring','Spring арқылы алғашқы backend'),l('Продвинутый backend','Күрделі backend'),l('Подготовка к собеседованию','Сұхбатқа дайындық')];
return '<section class="hero"><div class="tag">JAVA 21 / LEVEL 0</div><h1>'+ui('Java с первой строки','Java алғашқы жолдан')+'</h1><p>'+ui('Теория, код своими руками и короткая проверка после каждого модуля.','Теория, өз қолыңмен жазылған код және әр модульден кейінгі қысқа тексеру.')+'</p><a class="primary" href="#'+esc((modules.find(m=>m.id===state.last&&!passed(m))??modules.find(m=>!passed(m)))?.id??'final')+'">'+ui('Продолжить','Жалғастыру')+'</a></section>'+card('<h2>Level 0 • '+ui('Основы','Негіздер')+'</h2><p>'+modules.filter(passed).length+' / '+modules.length+' '+ui('модулей','модуль')+'</p><nav>'+table()+'</nav><p><a href="#final">'+ui('Итоговая проверка','Қорытынды тексеру')+'</a></p><p class="quiet">'+policy()+'</p>')+card('<details><summary>'+ui('Следующие уровни · 1–4','Келесі деңгейлер · 1–4')+'</summary><ol>'+stage.map(s=>'<li>'+esc(s)+' · '+ui('Ещё не опубликован','Әлі жарияланған жоқ')+'</li>').join('')+'</ol></details>');
}
function taskCard(t){
return card('<span class="tag">'+esc(t.grade)+(t.optional?' · '+ui('Дополнительно','Қосымша'):'')+'</span><p>'+txt(t.text)+'</p><details><summary>'+ui('Пример ввода и вывода','Кіріс пен шығыс үлгісі')+'</summary><div class="pract"><div>'+ui('Ввод','Кіріс')+pre(t.sample[0]||'—')+'</div><div>'+ui('Вывод','Шығыс')+pre(t.sample[1])+'</div></div></details><details><summary>'+ui('Подсказки','Көмек')+'</summary><p>'+(t.hint?txt(t.hint):ui('Определи, что программа должна считать и вывести.','Нені оқу және шығаруды анықта.'))+'</p><details><summary>'+ui('Ещё подсказка','Тағы бір көмек')+'</summary><p>'+ui('Попробуй крайний случай из условия. Выводи только то, что требуется форматом.','Шарттағы шеткі жағдайды тексер. Тек пішім сұраған нәтижені шығар.')+'</p></details></details><p><a class="primary" href="#task/'+esc(t.id)+'">'+ui('Решать','Шешу')+'</a></p>');
}
function inline(x){return txt(x).replace(/`([^`]+)`/g,'<code>$1</code>');}
function row(t){
const passedAlready=modules.some(m=>progress(m).passedTasks.includes(t.id))||(t.id==='library'&&state.projectPassed);
const name=t.title?txt(t.title):t.id==='library'?ui('Библиотека','Кітапхана'):t.grade==='A'?ui('Разминка','Жаттығу'):t.grade==='B'?ui('Основная задача','Негізгі тапсырма'):ui('Задача со звёздочкой','Күрделі тапсырма');
return '<a class="task-row" href="#task/'+esc(t.id)+'"><span class="grade '+esc(t.grade)+'">'+esc(t.grade)+'</span><span><strong>'+name+'</strong>'+(t.optional?'<span class="optional-label">'+ui('Дополнительно','Қосымша')+'</span>':'')+'<p>'+txt(t.text)+'</p></span><span class="go">'+(passedAlready?ui('Пройдено ✓','Өтілді ✓'):ui('Решать →','Шешу →'))+'</span></a>';
}
function modulePage(m){
 const i=modules.indexOf(m),p=progress(m);
 const topics=workbook[m.id]??[];
 const sorted=[...m.tasks].sort((a,b)=>a.grade.localeCompare(b.grade));
 const next=modules[i+1];
 const book=m.id==='start'?'https://metanit.com/java/tutorial/2.9.php':m.id==='flow'?'https://metanit.com/java/tutorial/2.6.php':m.id==='methods'?'https://metanit.com/java/tutorial/2.7.php':m.id==='arrays'?'https://metanit.com/java/tutorial/2.4.php':m.id==='oop'?'https://metanit.com/java/tutorial/3.1.php':m.id==='collections'?'https://metanit.com/java/tutorial/5.1.php':'https://git-scm.com/book/en/v2/Git-Basics-Recording-Changes-to-the-Repository';
 const desk='<div class="lesson-head"><div class="tag">JAVA CORE / '+ui('МОДУЛЬ','МОДУЛЬ')+' '+String(i+1).padStart(2,'0')+'</div><h1>'+txt(m.title)+'</h1><p>'+topics.length+' '+ui('раздела теории','теория бөлімі')+' · '+sorted.length+' '+ui('задач на Java','Java тапсырмасы')+'</p></div><div class="lesson-jumps"><a href="#theory" data-jump="theory">'+ui('Теория','Теория')+'</a><a href="#lab" data-jump="lab">'+ui('Практика','Практика')+'</a><a href="#checkpoint" data-jump="checkpoint">'+ui('Проверка','Тексеру')+'</a></div>';
 const theory='<section id="theory" tabindex="-1" class="card lesson-theory"><span class="unit-label">'+ui('Конспект модуля','Модуль конспектісі')+'</span><p>'+inline(m.theory)+'</p>'+topics.map(([ru,kk,r,k,code],j)=>{const en=englishWorkbook[m.id]?.[j];return '<details class="theory-unit" '+(j===0?'open':'')+'><summary>'+String(j+1).padStart(2,'0')+' · '+txt({ru,kk,en:en?.[0]})+'</summary><p>'+inline({ru:r,kk:k,en:en?.[1]})+'</p><p class="skill-note">'+(m.id==='git'?ui('Команды терминала','Терминал командалары'):ui('Фрагмент Java · не отдельная программа','Java үзіндісі · жеке бағдарлама емес'))+'</p>'+pre(code)+'</details>';}).join('')+'<details><summary>'+ui('Простыми словами','Қарапайым тілмен')+'</summary><p>'+inline(m.plain)+'</p>'+pre(m.simpleExample)+(m.simpleInput?'<p>'+txt(m.simpleInput)+'</p>':'')+'</details><p class="skill-note"><a href="'+book+'" rel="noopener noreferrer" target="_blank">'+ui('Читать по теме','Тақырып бойынша оқу')+'</a> · <a href="#sources">'+ui('Все источники','Барлық дереккөздер')+'</a></p></section>';
 const practice='<section id="lab" tabindex="-1" class="card lab"><span class="unit-label">'+ui('Тренажёр','Жаттықтырғыш')+'</span><h2>'+ui('Закрепи тему кодом','Тақырыпты кодпен бекіт')+'</h2>'+(m.practice?'<p>'+txt(m.practice)+'</p><label><input id="git" type="checkbox" '+(p.manual?'checked':'')+'> '+ui('Я проверил свой коммит','Коммитімді тексердім')+'</label>':sorted.map(row).join(''))+'</section>';
 const check='<section id="checkpoint" tabindex="-1" class="card"><span class="unit-label">'+ui('Самопроверка','Өзіндік тексеру')+'</span><h2>'+ui('Проверка модуля','Модуль тексеруі')+'</h2><p>'+ui('Для зачёта: основные задачи A и B и тест. Дополнительные задачи не обязательны.','Өту үшін негізгі A және B есептері мен тест керек. Қосымша есептер міндетті емес.')+'</p><div class="lesson-actions"><a class="primary" href="#quiz/'+m.id+'">'+ui('Начать тест','Тестті бастау')+'</a>'+(passed(m)?'<span class="pill">'+ui('Пройден','Өтілді')+'</span>':'')+'<a href="#'+(next?next.id:'final')+'">'+(next?ui('Следующий урок','Келесі сабақ'):ui('Итог курса','Курс қорытындысы'))+' →</a></div></section>';
 return desk+theory+practice+check;
}

const quizzes = id => id==='final'?modules.flatMap(m=>[m.questions[0],m.questions[Math.floor(m.questions.length/2)],m.questions.at(-1)]):id==='repeat'?all.filter(q=>state.queue[q.id]):modules.find(m=>m.id===id)?.questions??[];
function startQuiz(id){
const q=quizzes(id);
state.quiz[id]={initial:q.map(x=>x.id),list:q.map(x=>x.id),index:0,answers:{},stage:0,pick:null,done:false};
}
function quizPage(id){
if(!state.quiz[id])startQuiz(id);
const z=state.quiz[id],q=all.find(x=>x.id===z.list[z.index]);
if(z.done||!q){
const unresolved=z.initial.filter(key=>z.answers[key]!==true).length;
return card('<h1>'+ui('Результат','Нәтиже')+'</h1><p>'+ui('С первой попытки:','Бірінші әрекет:')+' '+(z.first??0)+' / '+z.initial.length+'</p><p>'+ui('Осталось повторить:','Қайталау керек:')+' '+unresolved+'</p><div class="tools"><button id="restart" class="secondary">'+(id==='repeat'?ui('Повторить снова','Қайта қайталау'):ui('Пересдать тест','Тестті қайта тапсыру'))+'</button><a href="#'+(id==='repeat'?'route':esc(id))+'">'+ui('Вернуться','Қайту')+'</a></div>');
}
return card('<span class="tag">'+(z.stage?ui('Повтор ошибок','Қателерді қайталау'):ui('Тест','Тест'))+' · '+(z.index+1)+' / '+z.list.length+'</span><h1>'+txt(q.question)+'</h1><div class="choices">'+q.options.map((o,i)=>'<button data-answer="'+i+'" '+(z.pick!==null?'disabled class="'+(i===q.answer?'correct':i===z.pick?'incorrect':'')+'"':'')+'>'+txt(o)+'</button>').join('')+'</div>'+(z.pick!==null?'<p role="status"><strong>'+(z.pick===q.answer?ui('Верно.','Дұрыс.'):ui('Правильный ответ: ','Дұрыс жауап: ')+txt(q.options[q.answer])+'.')+'</strong> '+txt(q.why)+'</p><button id="next" class="primary">'+ui('Далее','Келесі')+'</button>':''));
}
function bindQuiz(id){
const z=state.quiz[id];
$('#restart')?.addEventListener('click',()=>{startQuiz(id);persist();render();});
for(const b of main.querySelectorAll('[data-answer]'))b.addEventListener('click',()=>{const q=all.find(x=>x.id===z.list[z.index]);if(!q||z.pick!==null)return;z.pick=Number(b.dataset.answer);z.answers[q.id]=z.pick===q.answer;if(z.answers[q.id])delete state.queue[q.id];else state.queue[q.id]=true;persist();render();$('#next')?.focus();});
$('#next')?.addEventListener('click',()=>{z.index++;z.pick=null;if(z.index>=z.list.length){if(!z.stage){z.first=z.initial.filter(i=>z.answers[i]).length;const missed=retryQuestions(all.filter(q=>z.initial.includes(q.id)),z.answers);if(missed.length){z.stage=1;z.index=0;z.list=z.initial.filter(i=>missed.some(q=>q.id===i));}else z.done=true;}else z.done=true;if(z.done&&z.initial.length&&z.initial.every(i=>z.answers[i])){if(id==='final')state.finalQuiz=true;else if(id!=='repeat')progress(modules.find(m=>m.id===id)).quizPassed=true;}}persist();render();main.querySelector('[data-answer],#restart')?.focus();});
}
function finalPage(){
const n=modules.filter(passed).length;
return card('<h1>'+ui('Итоговая проверка Level 0','Level 0 қорытынды тексеруі')+'</h1><p>'+ui('Для зачёта: завершить все модули, пройти общий тест и сдать проект «Библиотека».','Өту үшін барлық модульді аяқтап, жалпы тест пен «Кітапхана» жобасын тапсыру керек.')+'</p><p>'+n+'/'+modules.length+' '+ui('модулей','модуль')+' · '+ui('Тест','Тест')+' '+(state.finalQuiz?'✓':'○')+' · '+ui('Проект','Жоба')+' '+(state.projectPassed?'✓':'○')+'</p>'+(level()?'<span class="pill">'+ui('Level 0 пройден · Level 1 ещё не опубликован','Level 0 аяқталды · Level 1 әлі жарияланған жоқ')+'</span>':n===modules.length?'<a class="primary" href="#quiz/final">'+ui('Общий тест','Жалпы тест')+'</a>':'<p class="quiet">'+ui('Общий тест откроется после всех модулей.','Жалпы тест барлық модульден кейін ашылады.')+'</p>'))+
taskCard(finalTask)+card('<h2>'+ui('Следующие учебные проекты','Келесі оқу жобалары')+'</h2>'+projectIdeas.map(x=>'<h3>'+esc(x.name)+'</h3><p>'+txt(x.requirements)+'</p>').join(''));
}


const statusText={
 ok:['Выполнено','Орындалды'], passed:['Тесты пройдены','Тесттер өтті'], incorrect:['Неверный результат','Нәтиже қате'], compile_error:['Ошибка компиляции','Компиляция қатесі'], runtime_error:['Ошибка выполнения','Орындалу қатесі'], timeout:['Превышено время','Уақыт шегі асты'], output_limit:['Слишком много вывода','Шығыс тым көп'], unavailable:['Среда Java 21 недоступна. Проверь Docker и образ в README.','Java 21 ортасы қолжетімсіз. README арқылы Docker мен бейнені тексер.'], busy:['Сейчас идёт другая проверка','Қазір басқа тексеру жүріп жатыр'], invalid:['Проверь код и ввод','Код пен кірісті тексер'], failed:['Не удалось связаться с сервером','Сервермен байланыс орнамады']};
const tasks=()=>[...modules.flatMap(m=>m.tasks),finalTask];
function taskPage(t){
 const input=state.drafts[t.id]?.input??t.sample[0];
 const back=t.id==='library'?'final':(modules.find(m=>m.tasks.some(x=>x.id===t.id))?.id??'practice');
 const title=t.title?txt(t.title):t.id==='library'?ui('Библиотека','Кітапхана'):t.grade==='A'?ui('Разминка','Жаттығу'):ui('Основная задача','Негізгі тапсырма');
 return '<section class="lesson-head"><div class="tag">JAVA LAB / '+esc(t.grade)+'</div><h1>'+title+'</h1></section><div class="lab-workspace">'+
 '<section class="card lab-brief"><p>'+inline(t.text)+'</p><details open><summary>'+ui('Пример ввода и вывода','Кіріс пен шығыс үлгісі')+'</summary><p>'+ui('Ввод','Кіріс')+'</p>'+pre(t.sample[0]||'—')+'<p>'+ui('Вывод','Шығыс')+'</p>'+pre(t.sample[1])+'</details>'+
 '<details><summary>'+ui('Подсказки','Көмек')+'</summary><p>'+(t.hint?inline(t.hint):ui('Определи, что программа должна считать и вывести.','Нені оқу және шығаруды анықта.'))+'</p><details><summary>'+ui('Ещё подсказка','Тағы бір көмек')+'</summary><p>'+ui('Попробуй крайний случай из условия. Выводи только то, что требуется форматом.','Шарттағы шеткі жағдайды тексер. Тек пішім сұраған нәтижені шығар.')+'</p></details></details><p><a href="#'+esc(back)+'">'+ui('К уроку','Сабаққа қайту')+'</a></p></section>'+
 '<section class="card lab-editor"><div class="editorbar"><h2>'+ui('Редактор Java','Java редакторы')+'</h2><div class="tools"><button class="secondary" id="run">'+ui('Запустить','Орындау')+'</button><button class="primary" id="check">'+ui('Проверить','Тексеру')+'</button></div></div><p class="quiet">Main.java · Java 21 · '+policy()+'</p><div class="editbox"><pre class="editor-layer" aria-hidden="true"></pre><textarea aria-label="'+ui('Код Java','Java коды')+'" class="editor" id="code" spellcheck="false" wrap="off">'+esc(state.drafts[t.id]?.code??starter)+'</textarea></div>'+
 '<label for="stdin">'+ui('Входные данные (stdin)','Кіріс деректері (stdin)')+'</label><textarea class="stdin" id="stdin">'+esc(input)+'</textarea><h3>'+ui('Вывод','Шығыс')+'</h3><pre class="out" id="out" role="status" aria-live="polite"></pre><p class="quiet">'+ui('Проверка сравнивает вывод. Требования к методам и классам проверь отдельно по условию; стиль не влияет на зачёт.','Тексеру шығыс нәтижесін салыстырады. Әдістер мен кластарға қойылған талаптарды шарт бойынша бөлек тексер; стиль бағаға әсер етпейді.')+'</p></section></div>';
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
el.textContent=l(...status)+(o.count?' · '+o.count:'')+(o.stdout?'\n'+o.stdout:'')+(o.stderr?'\n'+o.stderr:'')+(o.hidden?'\n'+l('Не прошёл скрытый тест. Проверь граничные случаи.','Жасырын тест өтпеді. Шеткі жағдайларды тексер.'):'')+(o.sample?'\n'+l('Ожидалось:','Күтілген:')+' '+o.sample.expected+'\n'+l('Получилось:','Алынған:')+' '+o.sample.actual:'')+(o.tip==='long_line'?'\n'+l('Совет по стилю: отдельно вынеси длинное выражение или инструкцию на несколько строк, если так легче читать. На зачёт это не влияет.','Стиль кеңесі: ұзақ өрнекті не нұсқауды бірнеше жолға бөліп жазсаң, оқу оңайырақ болуы мүмкін. Бұл бағалауға әсер етпейді.'):'');
}
function bindTask(t){
 const code=$('#code'),stdin=$('#stdin'),layer=$('.editor-layer');
 const sync=()=>{layer.scrollTop=code.scrollTop;layer.scrollLeft=code.scrollLeft};
 const paint=()=>{layer.innerHTML=highlight(code.value);sync()};
 const save=()=>{state.drafts[t.id]={code:code.value,input:stdin.value};persist();};
 code.addEventListener('input',()=>{paint();save();showRun(t)});code.addEventListener('scroll',sync);stdin.addEventListener('input',()=>{save();showRun(t)});paint();showRun(t);
 for(const action of ['run','check'])$('#'+action).addEventListener('click',async()=>{
  const here=location.hash;save();const snapshot={...state.drafts[t.id]};$('#run').disabled=$('#check').disabled=true;$('#out').textContent=l('Выполняется…','Орындалып жатыр…');
  try{const r=await fetch('/api/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...snapshot,task:t.id})});const o=await r.json();o.snapshot=snapshot;state.output[t.id]=o;if(o.status==='passed'&&action==='check'){if(snapshot.code.split(/\r?\n/).some(line=>line.length>120))o.tip='long_line';if(t.id==='library')state.projectPassed=true;else{const m=modules.find(m=>m.tasks.some(x=>x.id===t.id));const p=progress(m);if(!p.passedTasks.includes(t.id))p.passedTasks.push(t.id);}}}
  catch{state.output[t.id]={status:'failed',snapshot};}
  persist();if(location.hash===here&&$('#run')){$('#run').disabled=$('#check').disabled=false;showRun(t);}
 });
}


const sources=[
['freeCodeCamp — Java Programming for Beginners','https://www.freecodecamp.org/news/learn-java-programming/',l=>l('Практическое руководство по Java, уроки по основам и ООП','Java практикасы: негіздер және ООП')],
['O’Reilly — Head First Java, 3rd Edition','https://www.oreilly.com/library/view/head-first-java/9781492091646/copyright-page01.html',l=>l('Книга с пошаговыми упражнениями по Java и ООП','Java және ООП бойынша қадамдық жаттығулар кітабы')],
['Stepik — Легкий старт в Java. Вводный курс для чайников','https://stepik.org/course/90684/promo',l=>l('Ориентир по постепенному усложнению заданий; задачи в тренажёре написаны отдельно','Тапсырманы біртіндеп күрделендіруге бағдар; жаттықтырғыш есептері дербес жазылған')],
['Metanit — Руководство по Java','https://metanit.com/java/tutorial/',l=>l('Справочник для типов, методов, ООП и коллекций','Типтер, әдістер, ООП және коллекциялар анықтамалығы')],
['JavaGuru — структура курсов','https://www.youtube.com/watch?v=0sqWWd43XDM',l=>l('Русскоязычный маршрут по Java Core; дополнительное видео','Java Core бойынша орысша бағыт; қосымша бейне')],
['JavaGuru — Java Core','https://javaguru.by/freecourses',l=>l('Авторская подборка уроков по классам, ООП и коллекциям','Кластар, ООП және коллекциялар бойынша авторлық сабақтар')],
['dev.java — Java Language Basics','https://dev.java/learn/language-basics/',l=>l('Основные типы, операторы, условия и циклы','Негізгі типтер, операторлар, шарттар және циклдер')],
['dev.java — Learn Java','https://dev.java/learn/',l=>l('Классы, интерфейсы, обобщения и коллекции','Кластар, интерфейстер, жалпылау және коллекциялар')],
['Oracle — Java SE 21 API','https://docs.oracle.com/en/java/javase/21/docs/api/index.html',l=>l('Контракты Scanner, String и коллекций','Scanner, String және коллекция келісімшарттары')],
['Oracle — JLS 21','https://docs.oracle.com/javase/specs/jls/se21/html/index.html',l=>l('Типы, выражения, классы и исключения','Типтер, өрнектер, кластар және ерекше жағдайлар')],
['University of Helsinki — Java Programming','https://java-programming.mooc.fi/',l=>l('Дополнительная практика; сверяй версию Java','Қосымша практика; Java нұсқасын тексер')],
['Microsoft Developer — Java for Beginners','https://www.youtube.com/watch?v=LQbfmH8gTZo',l=>l('Необязательное вводное видео на английском','Ағылшын тіліндегі қосымша кіріспе бейне')],
['Git — Pro Git','https://git-scm.com/book/en/v2',l=>l('Книга: рабочая папка, индекс и коммиты','Кітап: жұмыс қалтасы, индекс және коммиттер')]
];
function sourcePage(){return card('<h1>'+ui('Источники','Дереккөздер')+'</h1><p>'+ui('Тексты курса самостоятельные. Ссылки помогут уточнить термин или почитать подробнее.','Курс мәтіндері дербес. Сілтемелер терминді нақтылап, тереңірек оқуға көмектеседі.')+'</p><ul>'+sources.map(([title,url,n])=>'<li><a href="'+url+'" target="_blank" rel="noopener noreferrer">'+esc(title)+'</a> · '+esc(n(l))+'</li>').join('')+'</ul>');}
function practicePage(){return card('<h1>'+ui('Практикум Java','Java практикумы')+'</h1><p>'+ui('A: базовый навык. B: сценарий из нескольких шагов. C: задача с граничными случаями.','A: негізгі дағды. B: бірнеше қадамды сценарий. C: шеткі жағдайлары бар есеп.')+'</p>')+modules.filter(m=>m.tasks.length).map(m=>'<section class="card lab"><h2>'+txt(m.title)+'</h2>'+[...m.tasks].sort((a,b)=>a.grade.localeCompare(b.grade)).map(row).join('')+'</section>').join('')+'<section class="card lab">'+row(finalTask)+'</section>';}
function render(){
 $('#nav').setAttribute('aria-label',l('Разделы','Бөлімдер'));
const path=location.hash.slice(1)||'route';
document.documentElement.lang=state.lang;
$('.skip').textContent=l('К содержанию','Мазмұнға');
$('#nav').innerHTML=tabs().map(([id,label])=>'<a href="#'+id+'" '+(path===id?'aria-current="page" class="active"':'')+'>'+esc(label)+'</a>').join('');
$('#languages').innerHTML=['ru','kk','en'].map(a=>'<button data-lang="'+a+'" aria-pressed="'+(state.lang===a)+'">'+a.toUpperCase()+'</button>').join('');
for(const b of $('#languages').querySelectorAll('[data-lang]'))b.onclick=()=>{state.lang=b.dataset.lang;persist();render();$('#languages [data-lang="'+state.lang+'"]')?.focus();};
const rail='<nav aria-label="'+ui('Уроки','Сабақтар')+'">'+table()+'<a href="#final"'+(path==='final'?' class="active" aria-current="page"':'')+'>'+ui('Итог','Қорытынды')+'</a></nav>';$('#sidebar').innerHTML=matchMedia('(max-width:800px)').matches?'<details class="mobile-contents"><summary>'+ui('Содержание','Мазмұны')+'</summary>'+rail+'</details>':'<h2>'+ui('Уроки Level 0','Level 0 сабақтары')+'</h2>'+rail;
const m=modules.find(x=>x.id===path);
if(m){state.last=m.id;persist();main.innerHTML=modulePage(m);for(const a of main.querySelectorAll('[data-jump]'))a.onclick=e=>{e.preventDefault();const el=document.getElementById(a.dataset.jump);el?.focus({preventScroll:true});el?.scrollIntoView({block:'start'});};$('#git')?.addEventListener('change',e=>{progress(m).manual=e.target.checked;persist();render();$('#git')?.focus();});return;}
if(path==='route')main.innerHTML=route();
else if(path==='practice')main.innerHTML=practicePage();
else if(path==='sources')main.innerHTML=sourcePage();
else if(path==='final')main.innerHTML=finalPage();
else if(path==='repeat'){main.innerHTML=card('<h1>'+ui('Повтор ошибок','Қателерді қайталау')+'</h1><p class="quiet">'+ui('Это отдельная тренировка. Чтобы изменить результат модуля или финала, пересдай соответствующий тест.','Бұл жеке жаттығу. Модуль не қорытынды нәтижесін өзгерту үшін тиісті тестті қайта тапсыр.')+'</p><p>'+Object.keys(state.queue).length+' '+ui('в очереди','кезекте')+'</p>'+(Object.keys(state.queue).length?'<button id="start-repeat" class="primary">'+ui('Повторить','Қайталау')+'</button>':''));$('#start-repeat')?.addEventListener('click',()=>{startQuiz('repeat');persist();location.hash='quiz/repeat';});}
else if(path.startsWith('quiz/')){const id=path.split('/')[1];if(!['repeat','final'].includes(id)&&!modules.some(x=>x.id===id)||id==='final'&&!modules.every(passed)){main.innerHTML=finalPage();return;}main.innerHTML=quizPage(id);bindQuiz(id);}
else if(path.startsWith('task/')){const t=tasks().find(x=>x.id===path.split('/')[1]);if(!t){main.innerHTML=practicePage();return;}main.innerHTML=taskPage(t);bindTask(t);}
else main.innerHTML=route();
}
main.tabIndex=-1;
$('.skip').onclick=e=>{e.preventDefault();main.focus();};
window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0)});render();

