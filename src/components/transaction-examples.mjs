import {escapeHtml as esc} from './html.mjs';

// Fixed reference timelines, separate from the assessed fields and their score.
// Run only the injected teaching model on authored fixtures after a full attempt.
const start=['validate','begin','debit-guard','count','credit','count','insert','count'];
const reverse={src:42,dst:17,amount:150,ref:'T2'};
const actions={
 validate:['Проверка заявки','Өтінішті тексеру','Validate request'],
 'debit-guard':['Списание с проверкой остатка','Қалдықты тексеріп шегеру','Guarded debit'],
 debit:['Списание','Шегеру','Debit'],
 count:['Проверить число строк','Жол санын тексеру','Check row count'],
 credit:['Зачисление','Қосу','Credit'],
 'credit-miss':['Зачисление на отсутствующий счёт 99','Жоқ 99-шотқа қосу','Credit to missing account 99'],
 insert:['Запись перевода в историю','Тарихқа аударымды жазу','Record transfer in history'],
 note:['Добавить пометку','Түсініктеме қосу','Add note'],
 'empty-lookup':['Первое чтение: записи не видно','Бірінші оқу: жазба көрінбеді','First lookup finds no row'],
 reconcile:['Сверить исходную заявку','Бастапқы өтінішті салыстыру','Reconcile the original request'],
 'first-read':['Первое чтение','Бірінші оқу','First read'],
 'after-a-debit':['После списания A','A шегергеннен кейін','After A debits'],
 'after-a-commit':['После фиксации A','A бекіткеннен кейін','After A commits'],
 'debit-400':['Попытка списать 400','400 шегеру әрекеті','Try to debit 400'],
 'credit-log-commit':['Зачисление, история и фиксация','Қосу, тарих және бекіту','Credit, log and commit'],
 recheck:['Повторная проверка остатка','Қалдықты қайта тексеру','Recheck the balance'],
};
const keyword={
 begin:'BEGIN','save-p':'SAVEPOINT p','to-p':'ROLLBACK TO p','release-p':'RELEASE p',commit:'COMMIT',rollback:'ROLLBACK',
};
function references(task,model,ui){
 const transfer=(title,steps,fixture,reconcileRequest)=>({title,result:model.simulate(steps,fixture),reconcileRequest});
 const schedule=(title,id)=>({title,result:model.schedule(id)});
 switch(task){
  case 'pg-tx-duplicate':
   return [transfer(ui('Ошибка уникальности и откат','Бірегейлік қатесі және кері қайтару','Unique constraint error and rollback'),
    [...start.slice(0,7),'rollback'],{prior:'conflict'})];
  case 'pg-tx-zero-credit':
   return [transfer(ui('UPDATE 0 и отмена всего блока','UPDATE 0 және бүкіл блокты кері қайтару','UPDATE 0 and full rollback'),
    [...start.slice(0,4),'credit-miss','rollback'])];
  case 'pg-tx-note': {
   const point=[...start,'save-p','note','to-p'];
   return [
    transfer(ui('Отменить только пометку, затем COMMIT','Тек түсініктемені кері қайтару, кейін COMMIT','Undo only the note, then COMMIT'),[...point,'commit']),
    transfer(ui('Отменить весь блок','Бүкіл блокты кері қайтару','Roll back the entire block'),[...point,'rollback'])
   ];
  }
  case 'pg-tx-snapshots':
   return [schedule('Read Committed','rc'),schedule('Repeatable Read','rr')];
  case 'pg-tx-waiting':
   return [schedule(ui('A фиксирует перевод','A аударымды бекітеді','A commits the transfer'),'a-commits'),
    schedule(ui('A отменяет перевод','A аударымды кері қайтарады','A rolls back the transfer'),'a-rolls-back')];
  case 'pg-tx-design':
   return [
    transfer(ui('Перевод T2 с подтверждением','T2 аударымы расталды','T2 with confirmation'),[...start,'commit'],reverse),
    transfer(ui('T2: история не записалась','T2: тарих жазылмады','T2: history insert fails'),[...start.slice(0,7),'rollback'],{...reverse,fail:'insert'}),
    transfer(ui('T2: потеряно подтверждение','T2: растау жоғалды','T2: acknowledgement lost'),
     [...start,'commit','empty-lookup','reconcile'],{...reverse,receipt:'lost-commit'},reverse)
   ];
  default:return [];
 }
}

export function makeTransactionExamples({ui,model,view,stateLabels={}}){
 const label=(domain,id)=>{
  if(domain==='state'){
   const value=Object.hasOwn(stateLabels,id)?stateLabels[id]:null;
   return value?ui(value.ru,value.kk,value.en):'';
  }
  if(Object.hasOwn(keyword,id))return keyword[id];
  return Object.hasOwn(actions,id)?ui(...actions[id]):'';
 };
 function show(root,taskId,status){
  if(!root||!['passed','incorrect'].includes(status))return false;
  const examples=references(taskId,model,ui);
  if(!examples.length)return false;
  root.innerHTML='<h3>'+ui('Шкалы для самопроверки','Өзіндік тексеру шкалалары','Timelines for self-check')+'</h3><p>'+
   ui('Фиксированные учебные сценарии. Они не выполняют SQL и не влияют на зачёт.',
    'Бекітілген оқу мысалдары. SQL орындалмайды, бұл модуль нәтижесіне әсер етпейді.',
    'Fixed fictional scenarios. No SQL is run. Not graded.')+'</p>'+
   examples.map(({title},index)=>'<details class="plain-explanation"><summary>'+esc(title)+
    '</summary><div data-transaction-case="'+index+'"></div></details>').join('');
  const redraw=(index,observer='mine')=>{
   const panel=root.querySelector('[data-transaction-case="'+index+'"]'),example=examples[index];
   if(!panel||!example)return null;
   const {result,reconcileRequest}=example;
   panel.innerHTML=view({kind:'transactions',phase:'compare',result,observer,reconcileRequest},{ui,label});
   return panel;
  };
  examples.forEach((_,index)=>redraw(index));
  root.addEventListener('click',event=>{
   const button=event.target?.closest?.('[data-simulation-observer]');
   if(!button)return;
   const observer=button.dataset.simulationObserver;
   const panel=button.closest('[data-transaction-case]');
   if(!['mine','other'].includes(observer)||!panel)return;
   const index=Number(panel.dataset.transactionCase);
   if(!Number.isInteger(index)||index<0||index>=examples.length||Array.isArray(examples[index].result))return;
   redraw(index,observer)?.querySelector('[data-simulation-observer="'+observer+'"]')?.focus();
  });
  return true;
 }
 return {show};
}
