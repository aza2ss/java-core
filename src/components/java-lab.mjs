import {escapeHtml as esc} from './html.mjs';
const statusText={
 outdated_runner:['Перезапусти локальный сервер: версия проверяющего модуля устарела.','Жергілікті серверді қайта қос: тексеру модулінің нұсқасы ескірген.','Restart the local server: its grader version is out of date.'],
 contract_error:['Не пройдена проверка структуры','Құрылым тексеруден өтпеді','Structure check failed'],
 ok:['Выполнено','Орындалды'], passed:['Тесты пройдены','Тесттер өтті'], incorrect:['Неверный результат','Нәтиже қате'], compile_error:['Ошибка компиляции','Компиляция қатесі'], runtime_error:['Ошибка выполнения','Орындалу қатесі'], timeout:['Превышено время','Уақыт шегі асты'], output_limit:['Слишком много вывода','Шығыс тым көп'], unavailable:['Среда Java 21 недоступна. Проверь Docker и образ в README.','Java 21 ортасы қолжетімсіз. README арқылы Docker мен бейнені тексер.'], busy:['Сейчас идёт другая проверка','Қазір басқа тексеру жүріп жатыр'], invalid:['Проверь код и ввод','Код пен кірісті тексер'], failed:['Не удалось связаться с сервером','Сервермен байланыс орнамады']};

const workspaceKey=t=>t.independent?'independent-'+t.id:t.id;

export const runnerStatusLabel=status=>statusText[status]??statusText.failed;
export function highlight(s){
 const rx=/(\/\/[^\n]*|"(?:[^"\\]|\\.)*"|\b(?:public|class|static|void|int|double|boolean|new|import|if|else|for|while|return|try|catch|private|abstract|interface|extends|implements|throw|final)\b|\b\d+(?:\.\d+)?\b)/g;
 let out='',off=0;
 for(const m of s.matchAll(rx)){const x=m[0];out+=esc(s.slice(off,m.index))+'<span class="'+(x.startsWith('//')?'comment':x.startsWith('"')?'str':/^\d/.test(x)?'number':'kw')+'">'+esc(x)+'</span>';off=m.index+x.length;}
 return out+esc(s.slice(off))+'\n';
}

/** A mounted lab manages editor chrome and requests, not course credit or routing. */
export function createJavaLab({document,location,main,getState,persist,ui,l,txt,inline,pre,goLink,navigation,taskDone,isRecheck,initialTaskCode,taskName,award,onUpdate}){
const $=s=>document.querySelector(s);
let reviewData,reviewRequest;
function taskPage(t,bridge=null){
 const key=workspaceKey(t),input=getState().drafts[key]?.input??t.sample[0];
 const {path:back,label:backLabel,context}=navigation.back(t,bridge);
 const format=t.assessment||t.independent?ui('Самостоятельная работа','Дербес жұмыс','Independent work'):'Java Lab · '+esc(t.grade);
 const hints=t.assessment||t.independent?'':t.hints?.length?'<details class="lab-hints" id="task-hints"><summary>'+ui('Подсказка','Көмек','Hint')+'</summary><p>'+inline(t.hints[0])+'</p>'+
 t.hints.slice(1).map((h,i)=>'<details><summary>'+ui('Шаг','Қадам','Step')+' '+(i+2)+'</summary><p>'+inline(h)+'</p></details>').join('')+'</details>':'';
 const recheck=isRecheck(t)?'<p class="completion" data-contract-recheck>'+ui('Прежний результат и черновик сохранены. Требуется текущая проверка структуры.','Алдыңғы нәтиже мен нобай сақталған. Құрылымды қайта тексеру қажет.','Your old result and draft are kept. Run the current structure check again.')+'</p>':'';
 const action=(id,klass,txt)=>'<button type="button" class="'+klass+'" id="'+id+'">'+txt+'</button>';
 const buttons=(list,type)=>'<div role="tablist" aria-label="'+(type==='mobile'?ui('Вкладки задачи','Есеп бөлімдері','Exercise panels'):ui('Ввод и результат','Кіріс пен нәтиже','Input and output'))+'" class="lab-tablist lab-tablist-'+type+'">'+list.map(([id,label],i)=>'<button type="button" role="tab" data-lab-'+type+'="'+id+'" id="lab-tab-'+type+'-'+id+'" aria-controls="lab-'+type+'-'+id+'" aria-selected="'+(i===0)+'" tabindex="'+(i===0?'0':'-1')+'">'+label+'</button>').join('')+'</div>';
 const mobile=[['brief',ui('Условие','Шарт','Problem')],['code',ui('Код','Код','Code')],['result',ui('Результат','Нәтиже','Result')]];
 const io=[['input',ui('Ввод','Кіріс','Input')],['result',ui('Вывод','Шығыс','Output')],['checks',ui('Проверки','Тексерулер','Checks')]];
 const outName=ui('Вывод Java','Java шығысы','Java output');
 return '<div'+(t.assessment?' data-assessment-task':t.independent?' data-independent-task':'')+'><div class="lab-title"><a href="#'+esc(back)+'">'+backLabel+'</a><p class="section-label">'+(context?context+' · ':'')+format+'</p><h1>'+taskName(t)+'</h1></div>'+recheck+buttons(mobile,'mobile')+
 '<div class="lab-workspace" data-lab-mode="brief"><section class="card lab-brief" id="lab-mobile-brief" aria-labelledby="lab-tab-mobile-brief"><h2>'+ui('Условие','Шарт','Problem')+'</h2><p>'+inline(t.text)+'</p><details open><summary>'+ui('Пример ввода и вывода','Кіріс пен шығыс үлгісі','Sample input and output')+'</summary><p>'+ui('Ввод','Кіріс')+'</p>'+pre(t.sample[0]||'—')+'<p>'+ui('Вывод','Шығыс')+'</p>'+pre(t.sample[1]||'—')+'</details>'+hints+'</section>'+
 '<section class="card lab-editor" id="lab-mobile-code" aria-labelledby="lab-tab-mobile-code">'+
 '<div class="editorbar"><strong>Main.java</strong><span>Java 21</span>'+action('lab-expand','secondary',ui('Развернуть','Үлкейту','Expand'))+'</div>'+
 '<div class="numbered-editor" data-code-area><pre class="line-gutter" aria-hidden="true"></pre><div class="editbox"><pre class="editor-layer" aria-hidden="true"></pre><textarea aria-label="'+ui('Код Java','Java коды','Java code')+'" class="editor" id="code" spellcheck="false" maxlength="7000" wrap="off">'+esc(getState().drafts[key]?.code??initialTaskCode(t))+'</textarea></div></div>'+
 '<div class="lab-keybar"><div class="lab-tools"><button id="reset-code" class="secondary" type="button" aria-label="'+ui('Сбросить код','Кодты қалпына келтіру','Reset code')+'">↺</button>'+action('run','secondary',ui('Запустить','Орындау','Run'))+action('check','primary',ui('Проверить','Тексеру','Check'))+'</div>'+
 '<div hidden id="reset-confirm" class="reset-confirm"><p>'+ui('Заменить текущий черновик исходным состоянием?','Ағымдағы нобайды бастапқы күйге қайтару керек пе?','Replace this draft with its starting state?')+'</p>'+action('reset-cancel','secondary',ui('Отмена','Бас тарту','Cancel'))+action('reset-accept','primary',ui('Сбросить','Қалпына келтіру','Reset'))+'</div></div>'+
 '<section id="lab-mobile-result" class="lab-io" aria-labelledby="lab-tab-mobile-result">'+buttons(io,'console')+
 '<div id="lab-console-input" data-console-panel="input"><label for="stdin">'+ui('Входные данные (stdin)','Кіріс деректері (stdin)','Input (stdin)')+'</label><textarea class="stdin" id="stdin" maxlength="3000">'+esc(input)+'</textarea></div>'+
 '<div id="lab-console-result" data-console-panel="result" hidden><h3>'+outName+'</h3><pre id="out" class="out" role="status" aria-live="polite"></pre></div>'+
 '<div id="lab-console-checks" data-console-panel="checks" hidden><section id="grade-feedback" role="status"></section><div id="task-review"></div></div></section></section></div></div>';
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
const o=getState().output[workspaceKey(t)];const el=$('#out');if(!el)return;
if(!o){el.textContent=l('Пока ничего не запущено.','Әлі ештеңе орындалған жоқ.');return;}
const status=statusText[o.status]??statusText.failed; const category=graderCategory(o.diagnostic);
const draft=getState().drafts[workspaceKey(t)];
if(o.snapshot&&draft&&(draft.code!==o.snapshot.code||draft.input!==o.snapshot.input)){el.textContent=l('Код или ввод изменились. Запусти проверку заново. Прошлый зачёт сохранён.','Код не кіріс өзгерді. Қайта тексер. Алдыңғы нәтиже сақталды.');return;}
el.textContent=l(...status)+(o.count?' · '+o.count:'')+(o.stdout?'\n'+o.stdout:'')+(o.stderr?'\n'+o.stderr:'')+(o.status==='contract_error'?'\n'+l('Проверь объявленный в условии метод или класс и его поведение на разных входах.','Шартта көрсетілген әдісті не класты және оның әртүрлі кірістегі әрекетін тексер.','Check the required method or class signature and its behavior on multiple inputs.'):o.hidden?'\n'+(category||l('Не прошёл скрытый тест. Проверь граничные случаи.','Жасырын тест өтпеді. Шеткі жағдайларды тексер.')):'')+(o.sample?'\n'+l('Ожидалось:','Күтілген:')+' '+o.sample.expected+'\n'+l('Получилось:','Алынған:')+' '+o.sample.actual:'')+(o.tip==='long_line'?'\n'+l('Совет по стилю: отдельно вынеси длинное выражение или инструкцию на несколько строк, если так легче читать. На зачёт это не влияет.','Стиль кеңесі: ұзақ өрнекті не нұсқауды бірнеше жолға бөліп жазсаң, оқу оңайырақ болуы мүмкін. Бұл бағалауға әсер етпейді.'):'');
}

function renderReview(t,node){
 if(!taskDone(t)){node.innerHTML='';return;}
 const data=reviewData?.[t.id];
 if(!data){node.innerHTML='';return;}
 node.innerHTML='<details class="solution-review"><summary>'+ui('Посмотреть разбор','Талдауды көру','View solution walkthrough')+'</summary>'+
  data.approaches.map(a=>'<section><h3>'+txt(a.title)+'</h3><p>'+inline(a.why)+'</p>'+(a.code?pre(a.code):'')+(a.cost?'<p class="quiet">'+inline(a.cost)+'</p>':'')+'</section>').join('')+
  '<p>'+inline(data.edge)+'</p></details>';
}
function showGrade(t,hooks){
 const o=getState().output[workspaceKey(t)],node=$('#grade-feedback'),explain=$('#task-review');if(!node||!explain)return;
 const passed=taskDone(t), draft=getState().drafts[workspaceKey(t)];
 const stale=o?.snapshot&&draft&&(o.snapshot.code!==draft.code||o.snapshot.input!==draft.input);
 if(stale&&!passed||!o&&!passed){node.innerHTML='<p class="quiet">'+ui('Проверок пока нет для этого кода.','Бұл код әлі тексерілген жоқ.','There are no checks for this code yet.')+'</p>';return;}
 const title=passed&&(stale||!o||o.status==='ok'||o.status==='passed')?ui('Задача решена','Есеп шешілді','Exercise passed'):
  ui(...(statusText[o?.status]??statusText.failed));
 const success=passed&&(stale||!o||o.status==='ok'||o.status==='passed'), {next,handoff}=navigation.after(t,hooks.bridge);
 const comparison=o?.sample&&!stale?'<div class="pract sample-compare"><div>'+ui('Ожидалось','Күтілді','Expected')+pre(o.sample.expected)+'</div><div>'+ui('Получилось','Шықты','Actual')+pre(o.sample.actual)+'</div></div>':'';
 const category=(!stale&&o?.hidden)?graderCategory(o.diagnostic):'';
 const detail=success?(o?.status==='passed'&&o.count&&!stale?ui('Проверок пройдено: '+o.count,'Өткен тексерулер: '+o.count,'Checks passed: '+o.count):ui('Зачёт сохранён.','Нәтиже сақталды.','Credit saved.')):
  o?.status==='contract_error'?ui('Сверь сигнатуры и поведение из условия.','Шарттағы сигнатуралар мен әрекетті салыстыр.','Compare your signatures and behavior with the instructions.'):
  o?.status==='outdated_runner'?ui('Открой актуальную версию локального сервера.','Жергілікті сервердің ағымдағы нұсқасын аш.','Open the current version of the local server.'):
  category;
 node.innerHTML='<div class="grader-card'+(success?' success':'')+'"><h3>'+title+'</h3>'+(detail?'<p>'+detail+'</p>':'')+comparison+
  (success&&handoff?handoff:'<div class="progress-actions">'+(success?goLink(next[0],next[1]):'<button class="secondary" id="back-to-code" type="button">'+ui('Вернуться к коду','Кодқа оралу','Back to code')+'</button>'+($('#task-hints')?'<button class="secondary" id="open-hint" type="button">'+ui('Подсказка','Көмек','Hint')+'</button>':''))+'</div>')+'</div>';
 $('#back-to-code')?.addEventListener('click',()=>{hooks.mobile('code');$('#code')?.focus();});
 $('#open-hint')?.addEventListener('click',()=>{hooks.mobile('brief');const h=$('#task-hints');h.open=true;h.querySelector('summary')?.focus();});
 if(passed&&reviewData)renderReview(t,explain);
 if(passed&&!reviewData){
  reviewRequest??=import('../../content/level-0/solution-reviews.mjs').then(m=>{reviewData=m.solutionReviews;}).catch(()=>{reviewRequest=null;});
  reviewRequest.then(()=>{if(location.hash.endsWith('/'+t.id)&&$('#task-review')===explain)renderReview(t,explain);});
 }
}


let labExpanded='';
function labTabs(group,select){
 const list=[...main.querySelectorAll('[data-lab-'+group+']')];
 const value=b=>b.getAttribute('data-lab-'+group);
 function activate(id,focus=false){
  for(const b of list){
   const active=value(b)===id;
   b.setAttribute('aria-selected',String(active));b.tabIndex=active?0:-1;
   if(active&&focus)b.focus();
  }
  select(id);
 }
 for(const [i,b] of list.entries()){
  b.onclick=()=>activate(value(b));
  b.onkeydown=e=>{
   const next=e.key==='ArrowRight'?(i+1)%list.length:e.key==='ArrowLeft'?(i+list.length-1)%list.length:e.key==='Home'?0:e.key==='End'?list.length-1:-1;
   if(next>=0){e.preventDefault();activate(value(list[next]),true);}
  };
 }
 return activate;
}
function bindTask(t,bridge=null){
 const code=$('#code'),stdin=$('#stdin'),layer=$('.editor-layer'),gutter=$('.line-gutter'),workspace=$('.lab-workspace');
 const mode=labTabs('mobile',id=>{workspace.dataset.labMode=id;if(id==='code')consoleTab('input');else if(id==='result'&&$('.lab-tablist-console')?.querySelector?.('[aria-selected="true"]')?.getAttribute('data-lab-console')==='input')consoleTab('result');});
 const consoleTab=labTabs('console',id=>{for(const p of main.querySelectorAll('[data-console-panel]'))p.hidden=p.dataset.consolePanel!==id;});
 const hooks={mobile:mode,bridge};
 const sync=()=>{layer.scrollTop=code.scrollTop;layer.scrollLeft=code.scrollLeft;if(gutter)gutter.scrollTop=code.scrollTop;};
 const paint=()=>{layer.innerHTML=highlight(code.value);if(gutter)gutter.textContent=Array.from({length:code.value.split('\n').length},(_,i)=>i+1).join('\n')+'\n';sync();};
 const key=workspaceKey(t);
 const save=()=>{getState().drafts[key]={code:code.value,input:stdin.value};persist();};
 const update=()=>{showRun(t);showGrade(t,hooks);};
 const flip=on=>{
  labExpanded=on?location.hash:'';
  document.body.dataset.labExpanded=on?'true':'false';
  const b=$('#lab-expand');
  b?.setAttribute('aria-pressed',String(on));
  if(b)b.textContent=on?l('Свернуть','Кішірейту','Collapse'):l('Развернуть','Үлкейту','Expand');
  if(on){mode('code');code.focus();}else b?.focus();
 };
 if(labExpanded===location.hash)document.body.dataset.labExpanded='true';
 $('#lab-expand')?.addEventListener('click',()=>flip(labExpanded!==location.hash));
 $('#reset-code')?.addEventListener('click',()=>{$('#reset-confirm').hidden=false;$('#reset-cancel')?.focus();});
 $('#reset-cancel')?.addEventListener('click',()=>{$('#reset-confirm').hidden=true;$('#reset-code')?.focus();});
 $('#reset-accept')?.addEventListener('click',()=>{code.value=initialTaskCode(t);save();paint();update();$('#reset-confirm').hidden=true;code.focus();});
 workspace?.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&labExpanded===location.hash){flip(false);e.preventDefault();}
  else if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();$('#'+(e.shiftKey?'check':'run'))?.click?.();}
 });
 code.addEventListener('input',()=>{paint();save();update();});code.addEventListener('scroll',sync);
 stdin.addEventListener('input',()=>{save();update();});paint();update();
 if(taskDone(t)&&getState().output[key]?.status==='passed'){mode('result');consoleTab('checks');}
 else if(getState().drafts[key])mode('code');
 for(const action of ['run','check'])$('#'+action).addEventListener('click',async()=>{
  const here=location.hash;save();const snapshot={...getState().drafts[key]};
  mode('result');consoleTab('result');
  $('#run').disabled=$('#check').disabled=true;$('#out').setAttribute('aria-busy','true');$('#out').textContent=action==='check'?
   l('Компиляция и независимые проверки…','Компиляция және тәуелсіз тексерулер…','Compiling and running independent checks…'):
   l('Компиляция и запуск…','Компиляция және іске қосу…','Compiling and running…');
  try{
   const r=await fetch('/api/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...snapshot,task:t.id})});
   const o=await r.json();if(action==='check'&&o.status==='passed'&&t.contractRevision&&o.contractRevision!==t.contractRevision)o.status='outdated_runner';
   o.snapshot=snapshot;getState().output[key]=o;
   if(o.status==='passed'&&action==='check'){
    if(snapshot.code.split(/\r?\n/).some(line=>line.length>120))o.tip='long_line';
    award(t);
   }
  }catch{getState().output[key]={status:'failed',snapshot};}
  persist();
  if(location.hash===here&&$('#run')){
   $('#run').disabled=$('#check').disabled=false;$('#out').setAttribute('aria-busy','false');
   if(action==='check'){mode('result');consoleTab('checks');}
   update();
   if(taskDone(t)){$('[data-contract-recheck]')?.remove?.();onUpdate(here.slice(1));}
  }
 });
}
return {render:taskPage,bind:bindTask,isExpanded:()=>labExpanded===location.hash};
}
