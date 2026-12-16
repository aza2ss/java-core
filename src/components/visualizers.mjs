// Pedagogical snapshots of the existing lesson snippets, not a Java interpreter.
const tr=(ru,kk,en)=>({ru,kk,en});
const lines=program=>program.split('\n');
const wrap=(code,tail='',members='')=>
 'public class Main {\n'+members+'\npublic static void main(String[] args) {\n'+code+'\n'+tail+'\n}\n}';

const primitiveCode='int freeSeats = 8;\nint snapshot = freeSeats;\nfreeSeats = 6;';
const primitive={
 kind:'primitive',title:tr('Значения переменных','Айнымалы мәндері','Variable values'),code:lines(primitiveCode),
 java:wrap(primitiveCode,'System.out.println(freeSeats + " " + snapshot);'),expected:'6 8',
 steps:[
  {line:0,active:'freeSeats',values:{freeSeats:8,snapshot:null},caption:tr(
   'freeSeats получает значение 8. Переменная snapshot ещё не объявлена.',
   'freeSeats мәні 8. snapshot айнымалысы әлі жарияланған жоқ.',
   'freeSeats gets 8. The snapshot variable is not declared yet.')},
  {line:1,active:'snapshot',values:{freeSeats:8,snapshot:8},caption:tr(
   'Число 8 копируется в snapshot. Теперь у двух независимых переменных одинаковое значение.',
   '8 саны snapshot айнымалысына көшіріледі. Екі тәуелсіз айнымалының мәні қазір бірдей.',
   'The number 8 is copied into snapshot. Two independent variables now hold equal values.')},
  {line:2,active:'freeSeats',values:{freeSeats:6,snapshot:8},caption:tr(
   'Присваивание меняет только freeSeats. snapshot по-прежнему хранит 8.',
   'Меншіктеу тек freeSeats мәнін өзгертеді. snapshot мәні 8 болып қалады.',
   'The assignment changes only freeSeats. snapshot still holds 8.')}
 ]
};

const loopCode='int sum = 0;\nfor (int i = 1; i <= 4; i++) {\n    sum += i;\n}\nSystem.out.println(sum);';
const loop={
 kind:'loop',title:tr('Счётчик и накопитель','Санауыш және жинақтауыш','Counter and accumulator'),code:lines(loopCode),
 java:wrap(loopCode),expected:'10',
 steps:[{line:0,phase:'setup',i:null,sum:0,condition:null,completed:0,caption:tr(
  'Накопитель sum равен 0. Счётчик i ещё не объявлен.',
  'sum жинақтауышы 0-ге тең. i санауышы әлі жарияланған жоқ.',
  'The accumulator sum starts at 0. The counter i is not declared yet.')}]
};
let sum=0;
for(let i=1;i<=4;i++){
 loop.steps.push({line:1,phase:'test',i,sum,condition:true,completed:i-1,caption:i===1?tr(
  'Цикл задаёт i = 1. Условие 1 <= 4 истинно; тело ещё не выполнялось.',
  'Цикл i = 1 мәнін береді. 1 <= 4 шарты ақиқат, цикл денесі әлі орындалмады.',
  'The loop sets i = 1. The test 1 <= 4 passes; the body has not run yet.'
 ):tr(
  `После прошлой итерации i++ дал ${i}. Условие ${i} <= 4 истинно; sum пока равен ${sum}.`,
  `Алдыңғы айналымнан кейін i++ нәтижесі ${i}. ${i} <= 4 шарты ақиқат, sum әзірше ${sum}.`,
  `After the last body, i++ produced ${i}. The test ${i} <= 4 passes; sum is still ${sum}.`
 )});
 const before=sum;
 sum+=i;
 loop.steps.push({line:2,phase:'body',i,sum,condition:true,completed:i,caption:tr(
  `Тело прибавляет ${i}: sum = ${before} + ${i} = ${sum}. Дальше выполнится i++.`,
  `Цикл денесі ${i} мәнін қосады: sum = ${before} + ${i} = ${sum}. Келесі орындалатын амал — i++.`,
  `The body adds ${i}: sum = ${before} + ${i} = ${sum}. The i++ update comes next.`
 )});
}
loop.steps.push(
 {line:1,phase:'test',i:5,sum,condition:false,completed:4,caption:tr(
  'При i = 5 условие 5 <= 4 ложно. Тело больше не выполняется, прибавления 5 нет.',
  'i = 5 болса, 5 <= 4 шарты жалған. Цикл денесі қайта орындалмайды, 5 қосылмайды.',
  'At i = 5, the test 5 <= 4 fails. The body does not run again, so 5 is never added.'
 )},
 {line:4,phase:'done',i:null,sum,condition:null,completed:4,output:'10',caption:tr(
  'Цикл завершён. i за его пределами недоступна. Печатается 10.',
  'Цикл аяқталды. Оның сыртында i қолжетімсіз. Нәтижеде 10 шығады.',
  'The loop is finished. i is out of scope. The program prints 10.'
 )}
);

const arrayCode='int[] grades = new int[3];\ngrades[0] = 4;\ngrades[2] = 5;\nSystem.out.println(grades.length + ":" + grades[1] + ":" + grades[grades.length - 1]);';
const array={
 kind:'array',title:tr('Индекс и содержимое ячейки','Индекс және ұяшық мәні','Index and cell value'),code:lines(arrayCode),
 java:wrap(arrayCode),expected:'3:0:5',
 steps:[
  {line:0,index:null,values:[0,0,0],caption:tr(
   'Созданы три ячейки типа int. Их индексы 0, 1 и 2; все значения сначала 0.',
   'Үш int ұяшығы жасалды. Индекстері 0, 1 және 2, бастапқы мәндерінің бәрі 0.',
   'Three int slots are created. Their indexes are 0, 1 and 2 and each starts at 0.')},
  {line:1,index:0,values:[4,0,0],caption:tr(
   'Индекс 0 указывает на первую ячейку. Записываем в неё 4.',
   '0 индексі бірінші ұяшықты көрсетеді. Оған 4 жазамыз.',
   'Index 0 selects the first slot. Store 4 there.')},
  {line:2,index:2,values:[4,0,5],caption:tr(
   'Индекс 2 указывает на последнюю ячейку. Записываем 5; соседние значения не меняются.',
   '2 индексі соңғы ұяшықты көрсетеді. Оған 5 жазамыз, көрші мәндер өзгермейді.',
   'Index 2 selects the last slot. Store 5; adjacent values do not change.')},
  {line:3,index:1,values:[4,0,5],caption:tr(
   'В выражении для вывода читается grades[1]. В этой ячейке остался 0.',
   'Шығару өрнегінде grades[1] оқылады. Бұл ұяшықта 0 қалды.',
   'The print expression reads grades[1]. That slot still contains 0.')},
  {line:3,index:2,values:[4,0,5],caption:tr(
   'grades.length − 1 даёт 2. Чтение grades[2] возвращает 5, не меняя массив.',
   'grades.length − 1 нәтижесі 2. grades[2] оқылғанда 5 шығады, массив өзгермейді.',
   'grades.length − 1 is 2. Reading grades[2] gives 5 without modifying the array.')},
  {line:3,index:null,values:[4,0,5],output:'3:0:5',caption:tr(
   'Вывод: длина 3, средняя ячейка 0 и последняя 5. Индекса 3 у этого массива нет.',
   'Нәтиже: ұзындық 3, ортаңғы ұяшық 0, соңғысы 5. Бұл массивте 3 индексі жоқ.',
   'The output shows length 3, middle value 0, and last value 5. There is no index 3.')}
 ]
};

const aliasCode='Ticket a = new Ticket();\nTicket b = a;\nb.row = 8;\nSystem.out.println(a.row + " " + (a == b));';
const alias={
 kind:'alias',title:tr('Две ссылки, один объект','Екі сілтеме, бір нысан','Two references, one object'),code:lines(aliasCode),
 java:wrap(aliasCode,'','static class Ticket { int row; }'),expected:'8 true',
 steps:[
  {line:0,active:'a',a:1,b:null,row:0,caption:tr(
   'new создаёт один Ticket. a ссылается на него, поле row начинается с 0.',
   'new бір Ticket жасайды. a соны көрсетеді, row өрісінің бастапқы мәні 0.',
   'new creates one Ticket. a references it and its row field starts at 0.')},
  {line:1,active:'b',a:1,b:1,row:0,caption:tr(
   'В b копируется значение ссылки. Объект не скопирован: обе переменные указывают на Ticket #1.',
   'b айнымалысына сілтеме мәні көшіріледі. Нысан көшірілмейді: екі айнымалы да Ticket #1 нысанын көрсетеді.',
   'b receives a copy of the reference. No object is copied; both variables point to Ticket #1.')},
  {line:2,active:'b',a:1,b:1,row:8,caption:tr(
   'Запись b.row = 8 меняет единственное поле row у Ticket #1. Через a видно то же значение.',
   'b.row = 8 жазбасы Ticket #1 нысанының жалғыз row өрісін өзгертеді. a арқылы да сол мән көрінеді.',
   'Writing b.row = 8 changes the one row field of Ticket #1. Reading through a sees the same value.')},
  {line:3,active:'a',a:1,b:1,row:8,output:'8 true',caption:tr(
   'a.row читает 8. Выражение a == b даёт true, потому что ссылки ведут к одному объекту.',
   'a.row 8 мәнін оқиды. a == b нәтижесі true, себебі екі сілтеме бір нысанды көрсетеді.',
   'a.row reads 8. a == b is true because both references point to the same object.')}
 ]
};

export const visualizerScenes={
 'variables/assignment':primitive,
 'loops/for-loop':loop,
 'vectors/array-index':array,
 'objects/object-alias':alias
};

const selector='[data-lesson-visualizer]';
const active=(on,kind='true')=>on?' class="visual-active" aria-current="'+kind+'"':'';

function codeMarkup(scene,step,h){
 return scene.code.map((text,line)=>
  '<span data-visual-line="'+line+'"'+active(step.line===line,'step')+'>'+h.esc(text)+'</span>'
 ).join('\n');
}
function outputMarkup(step,h){
 return step.output===undefined?'':'<p class="visual-output">'+
  h.ui('Вывод','Шығыс','Output')+': <code>'+h.esc(step.output)+'</code></p>';
}
function modelMarkup(scene,step,h){
 const {esc,ui}=h;
 const slot=(name,value,on=false)=>
  '<div class="visual-cell'+(on?' visual-active':'')+'"'+(on?' aria-current="true"':'')+'><dt>'+
  '<code>'+esc(name)+'</code></dt><dd><code>'+esc(value??'—')+'</code></dd></div>';
 if(scene.kind==='primitive'){
  return '<dl class="visual-grid">'+Object.entries(step.values).map(([name,value])=>
   slot(name,value,step.active===name)).join('')+'</dl>';
 }
 if(scene.kind==='loop'){
  return '<dl class="visual-grid">'+slot('i',step.i)+slot('sum',step.sum)+
   slot('i <= 4',step.condition)+'</dl>'+
   '<p class="visual-iterations-label">'+ui('Итерации тела:','Цикл денесінің айналымдары:','Body iterations:')+'</p>'+
   '<ol class="visual-iterations" aria-label="'+ui('Итерации тела','Цикл денесінің айналымдары','Body iterations')+'">'+
   [1,2,3,4].map(i=>'<li data-completed="'+(i<=step.completed)+'"'+active(step.i===i,'step')+
    ' aria-label="'+esc(i)+' · '+(i<=step.completed?
     ui('выполнена','орындалды','complete'):
     step.i===i?ui('проверяется','тексеріліп жатыр','checking'):
      ui('не начата','басталған жоқ','not started'))+'">'+i+'</li>').join('')+
   '</ol>'+outputMarkup(step,h);
 }
 if(scene.kind==='array'){
  return '<p class="visual-array-length"><code>grades.length = '+esc(step.values.length)+'</code></p>'+
   '<ol class="visual-grid visual-array" aria-label="'+ui('Индекс и значение','Индекс пен мән','Index and value')+'">'+
   step.values.map((v,i)=>'<li class="visual-cell'+(i===step.index?' visual-active':'')+'"'+
    (i===step.index?' aria-current="true"':'')+'><small>'+
    ui('Индекс','Индекс','Index')+' '+i+'</small><strong><code>'+esc(v)+'</code></strong></li>').join('')+
   '</ol>'+outputMarkup(step,h);
 }
 const arrow='<span class="visual-arrow" aria-hidden="true">→</span>';
 return '<div class="visual-links"><div class="visual-reference-list">'+
  ['a','b'].map(name=>'<div class="visual-cell'+(step.active===name?' visual-active':'')+'"><code>'+
   name+'</code>'+ (step[name]===null?
    ' <small>'+ui('ещё не объявлена','әлі жарияланбаған','not declared')+'</small>':
    ' '+arrow+' <code>#'+esc(step[name])+'</code>')+'</div>').join('')+'</div>'+
  '<div class="visual-target"><strong><code>Ticket #1</code></strong>'+
   '<div><code>row = '+esc(step.row)+'</code></div></div></div>'+outputMarkup(step,h);
}
function statusMarkup(scene,step,index,h){
 return '<strong>'+h.ui('Шаг','Қадам','Step')+' '+(index+1)+' / '+scene.steps.length+'</strong> · '+h.txt(step.caption);
}

export function visualizer(trackId,lessonId,h){
 const key=trackId+'/'+lessonId;
 if(!Object.hasOwn(visualizerScenes,key))return '';
 const scene=visualizerScenes[key], step=scene.steps[0];
 const {esc,txt,ui}=h;
 return '<section class="reading-deep lesson-visualizer" data-lesson-visualizer="'+esc(key)+'" data-visual-step="0" aria-label="'+txt(scene.title)+'">'+
  '<h3>'+txt(scene.title)+'</h3>'+
  '<div class="visual-layout"><pre class="visual-code" tabindex="0" aria-label="'+ui('Код примера','Үлгі коды','Example code')+
  '"><code data-visual-code>'+codeMarkup(scene,step,h)+'</code></pre>'+
  '<div class="visual-model" data-visual-model>'+modelMarkup(scene,step,h)+'</div></div>'+
  '<p class="visual-status" data-visual-status role="status" aria-live="polite" aria-atomic="true">'+statusMarkup(scene,step,0,h)+'</p>'+
  '<div class="progress-actions visual-controls" role="group" aria-label="'+ui('Управление шагами','Қадамдарды басқару','Step controls')+'">'+
  [['previous',ui('Назад','Артқа','Previous step')],['next',ui('Следующий шаг','Келесі қадам','Next step')],['reset',ui('Сначала','Басынан','Reset')]]
   .map(([action,label])=>'<button type="button" class="secondary" data-visual-action="'+action+'" aria-disabled="'+(action!=='next')+'">'+label+'</button>').join('')+
  '</div></section>';
}

export function bindVisualizer(root,h){
 const panels=root.matches?.(selector)?[root]:root.querySelectorAll(selector);
 let bound=0;
 for(const panel of panels){
  const key=panel.dataset.lessonVisualizer;
  if(!Object.hasOwn(visualizerScenes,key))continue;
  const scene=visualizerScenes[key], last=scene.steps.length-1;
  const code=panel.querySelector('[data-visual-code]');
  const model=panel.querySelector('[data-visual-model]');
  const status=panel.querySelector('[data-visual-status]');
  if(!code||!model||!status)continue;
  const buttons=panel.querySelectorAll('[data-visual-action]');
  const clamp=i=>Number.isInteger(i)?Math.max(0,Math.min(last,i)):0;
  let index=clamp(Number(panel.dataset.visualStep));
  function draw(){
   panel.dataset.visualStep=String(index);
   const step=scene.steps[index];
   code.innerHTML=codeMarkup(scene,step,h);
   model.innerHTML=modelMarkup(scene,step,h);
   status.innerHTML=statusMarkup(scene,step,index,h);
   for(const button of buttons){
    // Keep controls focusable so a learner never loses focus on reaching an end.
    const disabled=button.dataset.visualAction==='next'?index===last:index===0;
    button.setAttribute('aria-disabled',String(disabled));
   }
  }
  for(const button of buttons)button.onclick=()=>{
   const action=button.dataset.visualAction;
   const next=clamp(action==='reset'?0:action==='previous'?index-1:action==='next'?index+1:index);
   if(index===next)return;
   index=next;
   draw();
  };
  draw();
  bound++;
 }
 return bound;
}
