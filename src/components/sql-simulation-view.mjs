import {escapeHtml as esc} from './html.mjs';

const scalar=x=>x===null?'NULL':['string','number','boolean'].includes(typeof x)?esc(x):'';
const tuple=x=>Array.isArray(x)?'('+x.map(scalar).join(', ')+')':scalar(x);
function table(name,columns,rows){
 if(!Array.isArray(columns)||!columns.length||!Array.isArray(rows))return '';
 const cells=columns.map(c=>'<th scope="col">'+scalar(c)+'</th>').join('');
 const body=rows.filter(Array.isArray).map(row=>'<tr>'+columns.map((_,i)=>'<td>'+scalar(row[i])+'</td>').join('')+'</tr>').join('');
 return '<div class="sql-table-wrap" tabindex="0" role="region" aria-label="'+esc(name)+'">'+
  '<table class="sql-table"><caption>'+esc(name)+'</caption><thead><tr>'+cells+'</tr></thead><tbody>'+body+'</tbody></table></div>';
}

// Result only. ui(ru,kk,en) and label(domain,id) return plain text, never markup.
// The owner supplies a fresh previewCrud/compareCrud result or a submitted
// simulateTransfer result / transferSchedule array. No plan, answer key or grader here.
export function renderSqlSimulation(snapshot,{ui=(ru,kk,en)=>en,label=()=>''}={}){
 const {kind,phase,result:r,relations=[],columns={},observer='mine',reconcileRequest}=snapshot??{};
 const compare=phase==='compare';
 if(!r||!['crud','transactions'].includes(kind)||!(compare||kind==='crud'&&phase==='preview'))return '';
 const shell=(status,body='')=>'<section class="card" data-simulation-view><h2>'+
  esc(ui('Симуляция на учебных данных','Модельдеу: оқу деректері','Simulation with fictional data'))+'</h2>'+
  '<p role="status" aria-live="polite" aria-atomic="true" tabindex="-1" data-simulation-status>'+esc(status)+'</p>'+body+'</section>';
 const count=n=>Number.isSafeInteger(n)?esc(ui('Строк: ','Жол саны: ','Rows: '))+n:'';
 const invalid=ui('Выбери доступный вариант.','Қолжетімді нұсқаны таңда.','Choose a supported option.');

 if(kind==='crud'){
  if(r.status==='incomplete')return shell(ui('Заполни поля этапа.','Кезең өрістерін толтыр.','Complete this step first.'));
  if(!r.preview||!r.before||!['ready','revise','incorrect','passed'].includes(r.status))return shell(invalid);
  const tables=(heading,data)=>'<details><summary>'+esc(heading)+'</summary>'+relations.map(key=>
   Object.hasOwn(data,key)&&Object.hasOwn(columns,key)?table(key,columns[key],data[key]):'').join('')+'</details>';
  const targets=[
   ['targets',ui('Кандидаты','Үміткер жолдар','Candidates')],
   ['proposed',ui('Предложенные строки','Ұсынылған жолдар','Proposed rows')],
   ['owners',ui('Владельцы','Иелері','Owners')],
   ['conflicts',ui('Совпадения ключей','Кілт сәйкестігі','Conflicting keys')],
  ];
  const preview=targets.filter(([key])=>Array.isArray(r.preview[key])).map(([key,title])=>
   '<p><strong>'+esc(title)+':</strong> '+(r.preview[key].map(tuple).join(' · ')||'∅')+'</p>').join('');
  const body=tables(ui('До','Бұрын','Before'),r.before)+preview;
  if(!compare||!r.after||!['passed','incorrect'].includes(r.status))return shell(
   ['revise','incorrect'].includes(r.status)?ui('Пересмотри план.','Жоспарды қайта тексер.','Review the plan.'):
    ui('Предпросмотр. Изменений нет.','Алдын ала көрініс. Өзгеріс жоқ.','Preview only. No changes.'),body);
  const status=r.error?ui('Ошибка модели. Изменения отменены.','Модель қатесі. Өзгерістер жойылды.','Model error. Changes discarded.'):
   r.status==='passed'?ui('Зачтено.','Есептелді.','Passed.'):
    ui('Прогноз не совпал с результатом.','Болжам нәтижеге сәйкес келмеді.','The prediction differs from the result.');
  const steps=(r.steps??[]).map(s=>'<li>'+scalar(s.command)+' · '+count(s.count)+table(s.command,s.columns,s.rows)+'</li>').join('');
  return shell(status,body+(steps?'<ol>'+steps+'</ol>':'')+tables(ui('После','Кейін','After'),r.after));
 }

 const scripted=Array.isArray(r),frames=scripted?r:r.frames;
 if(!Array.isArray(frames)||!frames.length)return shell(invalid);
 const side=observer==='other'?'other':'mine';
 const buttons=scripted?'':'<div role="group" class="progress-actions" aria-label="'+esc(ui('Сеанс','Сеанс','Session'))+'">'+
  ['mine','other'].map(key=>'<button type="button" class="secondary" data-simulation-observer="'+key+'" aria-pressed="'+(side===key)+'">'+
   esc(key==='mine'?ui('Мой сеанс','Менің сеансым','My session'):ui('Другой сеанс','Басқа сеанс','Another session'))+'</button>').join('')+'</div>';
 function state(frame){
  if(frame.status==='unknown')return ui('Исход неизвестен. Сверь тот же запрос.','Нәтиже белгісіз. Сол сұрауды тексер.','Outcome unknown. Reconcile that request.');
  if(frame.status==='failed')return ui('Ошибка SQL: нужен откат.','SQL қатесі: кері қайтару қажет.','SQL error: rollback required.');
  if(frame.rows===0&&['credit-miss','debit-guard','debit-strict','credit','debit','insert-ignore','recheck'].includes(frame.action??frame.step))
   return ui('Нет обязательной строки. Блок открыт, нужен откат.','Міндетті жол жоқ. Блок ашық, кері қайтару қажет.','No required row. The block is open; roll back.');
  return label('state',frame.status)||ui('Шаг модели','Модель қадамы','Simulation step');
 }
 const timeline=frames.map(f=>{
  const action=f.action??f.step,ledger=f.status==='unknown'?null:f[side];
  const values=scripted?tuple(f.read):ledger?[17,42,80].filter(id=>Object.hasOwn(ledger.balances,id))
   .map(id=>id+': '+scalar(ledger.balances[id])).concat(esc(ui('Всего записей в истории: ','Тарихтағы жазбалар саны: ','Total history entries: '))+ledger.log.length).join(' · '):'';
  const parts=[scalar(f.actor),action?esc(label('action',action)):'',scalar(f.lock),count(f.rows),esc(state(f))].filter(Boolean);
  // A reference-only annotation for the authored post-attempt reconciliation,
  // never a source of grade or a way to expose unrelated history entries.
  const expected=reconcileRequest;
  const matched=expected&&action==='reconcile'&&f===frames.at(-1)&&f.status==='committed'&&r.correct===true&&
   Array.isArray(ledger?.log)?ledger.log.find(row=>row.ref===expected.ref&&row.src===expected.src&&
    row.dst===expected.dst&&row.amount===expected.amount):null;
  const evidence=matched?'<p data-simulation-reconciled-transfer>'+
   esc(ui('Сверенная запись','Салыстырылған жазба','Matched history entry'))+': <code>'+scalar(matched.ref)+'</code> · '+
   scalar(matched.src)+' → '+scalar(matched.dst)+' · '+esc(ui('Сумма','Сома','Amount'))+': '+scalar(matched.amount)+'</p>':'';
  return '<li>'+parts.join(' · ')+(values?'<p>'+values+'</p>':'')+evidence+'</li>';
 }).join('');
 const status=r.status==='committed'&&r.correct===false?
  ui('Блок зафиксирован, но перевод некорректен.','Блок бекітілді, бірақ аударым қате.','Committed, but incorrect or incomplete transfer.'):
  state(frames.at(-1));
 return shell(status,buttons+'<ol>'+timeline+'</ol>');
}
