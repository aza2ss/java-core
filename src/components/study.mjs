import {visualizer,bindVisualizer} from './visualizers.mjs';
const s=(ru,kk,en)=>({ru,kk,en});
const examples={
 loops:{code:['int sum = 0;','for (int i = 1; i <= 3; i++) {','    sum += i;','}'],steps:[[0,s('sum = 0','sum = 0','sum = 0')],[1,s('i = 1 → true','i = 1 → true','i = 1 → true')],[2,s('sum = 1','sum = 1','sum = 1')],[1,s('i = 2 → true','i = 2 → true','i = 2 → true')],[2,s('sum = 3','sum = 3','sum = 3')],[1,s('i = 3 → true','i = 3 → true','i = 3 → true')],[2,s('sum = 6','sum = 6','sum = 6')],[1,s('i = 4 → false, выход','i = 4 → false, аяқталды','i = 4 → false, exit')]]},
 vectors:{code:['int[] a = {7, 3};','int[] b = a;','b[0] = 9;','System.out.println(a[0]);'],steps:[[0,s('a → [7, 3]','a → [7, 3]','a → [7, 3]')],[1,s('a и b → один массив','a мен b → бір массив','a and b → the same array')],[2,s('a и b → [9, 3]','a мен b → [9, 3]','a and b → [9, 3]')],[3,s('Вывод: 9','Шығыс: 9','Printed: 9')]]},
 functions:{code:['static int twice(int x) {','    return x * 2;','}','int result = twice(4);'],steps:[[3,s('Вызываем twice с 4','twice әдісін 4 мәнімен шақырамыз','Call twice with 4')],[0,s('Параметр x = 4','x параметрі = 4','Parameter x = 4')],[1,s('Возвращаем 8','8 қайтарылады','Return 8')],[3,s('result = 8','result = 8','result = 8')]]},
 objects:{code:['Box a = new Box();','Box b = a;','b.count = 5;','System.out.println(a.count);'],steps:[[0,s('Объект A: count = 0','A объектісі: count = 0','Object A: count = 0')],[1,s('Скопирована ссылка на A','A сілтемесі көшірілді','Reference to A copied')],[2,s('Объект A: count = 5','A объектісі: count = 5','Object A: count = 5')],[3,s('Вывод: 5','Шығыс: 5','Printed: 5')]]},
 containers:{code:['Map<String, Integer> counts = new HashMap<>();','counts.put("a", counts.getOrDefault("a", 0) + 1);','counts.put("a", counts.getOrDefault("a", 0) + 1);','System.out.println(counts.get("a"));'],steps:[[0,s('Пустая карта','Бос карта','Empty map')],[1,s('a → 1','a → 1','a → 1')],[2,s('a → 2','a → 2','a → 2')],[3,s('Вывод: 2','Шығыс: 2','Printed: 2')]]}
};

function lessonTable(table,h){
 if(!table)return '';
 const cell=x=>typeof x==='string'?h.esc(x):h.inline(x);
 return '<div class="trace-scroll" tabindex="0" role="region" aria-label="'+h.ui('Справочная таблица','Анықтамалық кесте','Reference table')+'"><table><thead><tr>'+
 table.headers.map(x=>'<th scope="col">'+cell(x)+'</th>').join('')+'</tr></thead><tbody>'+
 table.rows.map(row=>'<tr>'+row.map((x,i)=>i===0?'<th scope="row">'+cell(x)+'</th>':'<td>'+cell(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}
function tracePanel(track,h){
 const trace=examples[track];
 if(!trace)return '';
 const {ui,esc}=h;
 return '<details class="plain-explanation"><summary>'+ui('Интерактивная трассировка на другом примере','Басқа мысалдың интерактивті трассировкасы','Interactive trace on a separate example')+'</summary>'+
  '<div data-walk-trace="'+esc(track)+'"><pre><code></code></pre><p role="status"></p><div class="progress-actions">'+
  ['back','next','reset'].map((key,i)=>'<button class="secondary" data-trace-action="'+key+'">'+[ui('Назад','Артқа','Back'),ui('Следующий шаг','Келесі қадам','Next step'),ui('Сначала','Басынан','Reset')][i]+'</button>').join('')+'</div></div></details>';
}
function bindTrace(root,track,h){
 const node=root.querySelector('[data-walk-trace]');if(!node)return;
 const {esc,txt}=h,data=examples[track];let i=0;
 const draw=()=>{
  const [line,caption]=data.steps[i];
  node.querySelector('code').innerHTML=data.code.map((code,j)=>'<span'+(j===line?' class="walk-active" aria-current="step"':'')+'>'+esc(code)+'</span>').join('\n');
  node.querySelector('p').innerHTML=(i+1)+' / '+data.steps.length+' · '+txt(caption);
  node.querySelector('[data-trace-action="back"]').disabled=i===0;
  node.querySelector('[data-trace-action="next"]').disabled=i===data.steps.length-1;
 };
 for(const b of node.querySelectorAll('[data-trace-action]'))b.onclick=()=>{i=b.dataset.traceAction==='reset'?0:b.dataset.traceAction==='next'?Math.min(i+1,data.steps.length-1):Math.max(i-1,0);draw();};
 draw();
}

export function studyLesson(track,lesson,h){
 const {ui,txt,inline,pre,esc}=h, reading=track.id==='workflow';
 const problem=(text,name,data)=>'<section class="reading-deep"><h2>'+name+'</h2>'+text+(data?'<p class="quiz-feedback" role="status">'+(data.correct?ui('Верно.','Дұрыс.','Correct. '):ui('Проверь объяснение. ','Түсініктемені тексер. ','Review the explanation. '))+inline(data.why)+'</p>':'')+'</section>';
 function ask(question,id){
  if(!question)return '';
  return '<p>'+inline(question.prompt)+'</p><div class="choices">'+question.options.map((o,i)=>'<button data-study-id="'+esc(id)+'" data-study-answer="'+i+'" aria-pressed="'+(h.answer(id)===i)+'">'+inline(o)+'</button>').join('')+'</div>';
 }
 const feedback=(q,id)=>h.answer(id)===undefined?null:{correct:h.answer(id)===q.answer,why:q.why};
 const work=h.draft(lesson.id), make=h.make(track,lesson);
 const extra=(lesson.depth??[]).map(part=>'<section class="reading-deep"><h2>'+txt(part.title)+'</h2><p>'+inline(part.text)+'</p>'+(part.code?pre(part.code):'')+'</section>').join('');
 const sample=lesson.sample&&!reading?'<details class="plain-explanation"><summary>'+ui('Другой пример','Басқа мысал','Another example')+'</summary>'+pre(lesson.sample.code)+'<p>'+ui('Ввод','Кіріс','Input')+'</p>'+pre(lesson.sample.input)+'<p>'+ui('Ожидаемый результат','Күтілетін нәтиже','Expected result')+'</p>'+pre(lesson.sample.output)+'<button type="button" class="secondary" data-run-sample>'+ui('Запустить этот пример','Осы мысалды іске қосу','Run this example')+'</button><pre role="status" data-sample-output></pre></details>':'';
 const figure=visualizer(track.id,lesson.id,h);
 return '<section class="card reading-body" data-lesson-body><p class="lesson-lead">'+inline(lesson.theory)+'</p><p><strong>'+ui('Цель','Мақсат','Goal')+'</strong> · '+inline(lesson.goal)+'</p>'+extra+lessonTable(lesson.table,h)+
  '<details class="plain-explanation"><summary>'+ui('Простыми словами','Қарапайым тілмен','In plain language')+'</summary><p>'+inline(lesson.plain)+'</p></details>'+
  '<section class="reading-deep"><h2>'+ui('Код для разбора','Талдайтын код','Code to investigate')+'</h2>'+pre(lesson.code)+(lesson.input?'<h3>'+ui('Фиксированный ввод','Бекітілген кіріс','Given input')+'</h3>'+pre(lesson.input):'')+'</section>'+
  problem(ask(lesson.predict,lesson.id),ui('1. Предскажи','1. Болжап көр','1. Predict'),feedback(lesson.predict,lesson.id))+
  '<section class="reading-deep" data-study-example tabindex="-1"><h2>'+ui('2. Запусти','2. Іске қос','2. Run')+'</h2>'+
   (reading?'<p>'+ui('Безопасно отработай эти команды в симуляторе модуля. Сайт не выполняет команды Git на компьютере.','Командаларды модуль симуляторында қауіпсіз орында. Сайт компьютерде Git командаларын орындамайды.','Try the commands safely in the module’s simulator. The site does not run Git commands on your computer.')+'</p>':
    '<label for="study-code">Main.java</label><textarea class="editor" id="study-code" spellcheck="false" maxlength="7000">'+esc(work?.code??lesson.code)+'</textarea>'+
    '<label for="study-input">'+ui('Ввод (stdin)','Кіріс (stdin)','Input (stdin)')+'</label><textarea class="stdin" id="study-input" maxlength="3000">'+esc(work?.input??lesson.input??'')+'</textarea>'+
    '<div class="progress-actions"><button id="study-run" class="primary">'+ui('Запустить Java 21','Java 21 іске қосу','Run Java 21')+'</button><button id="study-reset" class="secondary">'+ui('Вернуть код примера','Үлгі кодын қайтару','Restore example code')+'</button></div><pre id="study-output" role="status">'+esc(work?.stdout??'')+'</pre>')+
    '<details><summary>'+ui('Ожидаемый результат','Күтілетін нәтиже','Expected result')+'</summary>'+pre(lesson.output)+'</details></section>'+
  '<section class="reading-deep"><h2>'+ui('3. Исследуй','3. Зертте','3. Investigate')+'</h2><p>'+inline(lesson.investigate)+'</p>'+(figure||tracePanel(track.id,h))+'</section>'+sample+(h.context??'')+
  '<section class="reading-deep"><h2>'+ui('4. Измени','4. Өзгерт','4. Modify')+'</h2><p>'+inline(lesson.modify)+'</p></section>'+
  (lesson.check?problem(ask(lesson.check,lesson.id+'-check'),ui('Проверь себя','Өзіңді тексер','Check your understanding'),feedback(lesson.check,lesson.id+'-check')):'')+
  (make?'<section class="reading-deep"><h2>'+ui('5. Создай сам','5. Өзің жаса','5. Make')+'</h2>'+make+'</section>':'')+'</section>';
}
export function bindStudy(root,track,lesson,h){
 const interactive=bindVisualizer(root,h);
 if(!interactive)bindTrace(root,track.id,h);
 const sample=root.querySelector('[data-run-sample]');
 if(sample&&lesson.sample)sample.onclick=async()=>{
  const out=root.querySelector('[data-sample-output]');
  sample.disabled=true;out.textContent=h.l('Выполняется…','Орындалып жатыр…','Running…');
  try{
   const {code,input}=lesson.sample;
   const response=await fetch('/api/run',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code,input,task:lesson.id})});
   const result=await response.json();
   out.textContent=(result.status==='ok'?'':h.runStatus(result.status)+'\n')+(result.stdout??'')+(result.stderr??'');
  }catch{out.textContent=h.runStatus('failed');}finally{sample.disabled=false;}
 };
 for(const b of root.querySelectorAll('[data-study-id]'))b.onclick=()=>h.choose(b.dataset.studyId,Number(b.dataset.studyAnswer));
 const code=root.querySelector('#study-code'),input=root.querySelector('#study-input'),btn=root.querySelector('#study-run');
 if(!btn)return;
 const out=root.querySelector('#study-output');
 const save=()=>h.save(lesson.id,code.value,input.value);
 code.oninput=save;input.oninput=save;
 root.querySelector('#study-reset').onclick=()=>{code.value=lesson.code;input.value=lesson.input??'';out.textContent='';save();};
 btn.onclick=async()=>{
  save();btn.disabled=true;
  const old=out.textContent;
  out.textContent=h.l('Выполняется…','Орындалып жатыр…','Running…');
  try{
   const response=await fetch('/api/run',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:code.value,input:input.value,task:lesson.id})});
   const answer=await response.json();
   out.textContent=(answer.status==='ok'?'':h.runStatus(answer.status)+'\n')+(answer.stdout??'')+(answer.stderr??'');
   if(!out.textContent)out.textContent=h.l('Программа ничего не вывела.','Бағдарлама ештеңе шығармады.','The program produced no output.');
  }catch{out.textContent=h.runStatus('failed')||old;}finally{btn.disabled=false;}
 };
}
