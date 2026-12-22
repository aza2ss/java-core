// Optional timeline data for the integration layer. This is a tiny, deterministic
// teaching model of one attempt, NOT a SQL interpreter or a general MVCC engine.
// All amounts and IDs below belong to the fictional exercise, not real accounts.
import {t} from './transactions-data.mjs';

export const transactionStates={
 idle:t('Не начата','Басталған жоқ','Not started'),
 open:t('Открыта','Ашық','Open'),
 waiting:t('Ожидание','Күту','Waiting'),
 failed:t('Требуется откат','Кері қайтару қажет','Rollback required'),
 'rolled-back':t('Отменена','Кері қайтарылды','Rolled back'),
 committed:t('Зафиксирована','Бекітілді','Committed'),
 unknown:t('Исход неизвестен','Нәтижесі белгісіз','Outcome unknown'),
 rejected:t('Отказ до начала','Бастамай тұрып қабылданбады','Rejected before starting'),
 cycle:t('Взаимоблокировка','Өзара бұғатталу','Deadlock'),
};
export const transactionObservers={
 mine:t('Мой сеанс','Менің сеансым','My session'),
 other:t('Другой сеанс','Басқа сеанс','Another session'),
};
export const transactionActions=Object.freeze([
 'validate','begin','pair','low','high','funds','debit','debit-guard','debit-strict',
 'credit','credit-miss','credit-wrong','insert','insert-ignore','count','match',
 'save-p','save-q','to-p','to-q','release-p','release-q','note','read',
 'rollback','commit','empty-lookup','reconcile','success',
]);

const copy=value=>structuredClone(value);
const unsupported=()=>({reason:'unsupported',correct:false,success:false,frames:[]});
const oneOf=(value,list)=>list.includes(value);

// The caller may choose only a bounded exercise variant. No names, monetary
// records, expressions, or SQL are needed. Refs are opaque and never evaluated.
export function simulateTransfer(steps,example={}){
 if(!Array.isArray(steps)||steps.length>64||!example||typeof example!=='object'||Array.isArray(example))return unsupported();
 for(const action of steps)if(!transactionActions.includes(action))return unsupported();
 const {src=17,dst=42,amount=300,ref='T1',absent=[],fail='none',prior='none',receipt='ok'}=example;
 if(Object.keys(example).some(key=>!['src','dst','amount','ref','absent','fail','prior','receipt'].includes(key)))return unsupported();
 if(!Array.isArray(absent)||absent.length>2||absent.some(id=>![17,42].includes(id))||
    !oneOf(prior,['none','conflict','same','unrelated'])||
    !oneOf(fail,['none','debit','credit','insert','note'])||
    !oneOf(receipt,['ok','lost-commit','lost-rollback']))return unsupported();

 const valid=[17,42].includes(src)&&[17,42].includes(dst)&&src!==dst&&
  Number.isInteger(amount)&&amount>0&&amount<=10000&&typeof ref==='string'&&ref.trim().length>0&&ref.length<=128;
 const request={src,dst,amount,ref};
 const balances=Object.fromEntries([[17,1000],[42,200],[80,37]].filter(([id])=>!absent.includes(id)));
 const log=[];
 if(valid&&prior==='same')log.push(request);
 if(valid&&prior==='conflict')log.push({ref,src:dst,dst:src,amount:10});
 if(prior==='unrelated')log.push({ref:ref==='T0'?'T9':'T0',src:17,dst:42,amount:1});
 const start={balances,log};
 const eligible=valid&&balances[src]>=amount&&Object.hasOwn(balances,dst)&&
  !['same','conflict'].includes(prior)&&!['debit','credit','insert'].includes(fail);
 let status='idle',reason=null,validated=false,correct=false,success=false;
 let saved=copy(start),local=null,marks=[],pending=null,rejectedWrite=false;
 const frames=[];
 function record(action,rows=null){
  const visible=status==='unknown'?null:saved;
  frames.push({action,status,rows,reason,markers:marks.map(m=>m.name),
   mine:copy(status==='failed'?null:status==='open'?local.ledger:visible),other:copy(visible)});
 }
 function fault(code){reason??=code;}
 function sqlError(){status='failed';pending=null;}
 function close(didCommit,acceptable){
  saved=copy(didCommit?local.ledger:start);
  status=didCommit?'committed':'rolled-back';
  correct=acceptable&&!reason;
  success=didCommit&&correct;
  marks=[];pending=null;local=null;
 }
 function exact(){
  const {ledger,counts}=local;
  const history=ledger.log[log.length];
  return eligible&&validated&&local.safe&&pending===null&&
   counts.debit===1&&counts.credit===1&&counts.insert===1&&
   ledger.balances[src]===balances[src]-amount&&ledger.balances[dst]===balances[dst]+amount&&
   ledger.balances[80]===37&&ledger.log.length===log.length+1&&
   history.src===src&&history.dst===dst&&history.amount===amount&&history.ref===ref;
 }

 for(const action of steps){
  let rows=null;
  if(status==='unknown'){
   if(action==='reconcile'){
    // A definitive response about this exact request, NOT the first read.
    const committed=receipt==='lost-commit';
    close(committed,exact());
   }else if(action!=='empty-lookup')fault('verify-before-retry');
  }else if(action==='success'){
   if(!success)fault('premature-success');
  }else if(status==='idle'){
   if(action==='validate'){
    validated=true;
    if(!valid){status='rejected';correct=true;}
   }else if(action==='begin'&&valid){
    status='open';
    local={ledger:copy(start),locks:[],funds:false,safe:true,counts:{debit:0,credit:0,insert:0}};
   }else fault('check-input');
  }else if(!['open','failed'].includes(status)){
   fault('attempt-ended');
  }else if(action==='rollback'){
   close(false,!eligible||rejectedWrite);
  }else if(action==='to-p'||action==='to-q'){
   const index=marks.findLastIndex(m=>m.name===action.at(-1));
   if(index<0)sqlError();
   else{
    const marker=marks[index];
    local=copy(marker.local);pending=copy(marker.pending);
    marks.length=index+1;status='open';
   }
  }else if(status==='failed'){
   fault('rollback-required');
  }else if(action==='save-p'||action==='save-q'){
   marks.push({name:action.at(-1),local:copy(local),pending:copy(pending)});
  }else if(action==='release-p'||action==='release-q'){
   const index=marks.findLastIndex(m=>m.name===action.at(-1));
   if(index<0)sqlError();else marks.length=index;
  }else if(action==='commit'){
   if(receipt==='ok')close(true,exact());
   else{status='unknown';marks=[];}
  }else if(action==='read'){
   // Read-only frame; only this session sees pending changes.
  }else if(action==='pair'||action==='low'||action==='high'){
   const ids=action==='pair'?[17,42]:[action==='low'?17:42];
   const present=ids.filter(id=>Object.hasOwn(balances,id));
   rows=present.length;
   for(const id of present)if(!local.locks.includes(id))local.locks.push(id);
  }else if(action==='funds'){
   local.funds=local.locks.length===2&&local.ledger.balances[src]>=amount;
   rows=local.funds?1:0;
  }else if(action==='count'||action==='match'){
   if(!pending)fault('nothing-to-verify');
   else{
    rows=pending.rows;
    if(rows!==1||!pending.matches)local.safe=false;
    pending=null;
   }
  }else if(action==='note'){
   const item=local.ledger.log[log.length];
   if(fail==='note')sqlError();
   else if(item){item.note='demo';rows=1;}
   else rows=0;
  }else if(action.startsWith('debit')||action.startsWith('credit')||action.startsWith('insert')){
   // A wrong predicate can return zero, or even a row for the wrong ID.
   // Neither is a successful business operation. Only an SQL error aborts the block.
   if(pending)local.safe=false;
   const op=action.split('-')[0],ledger=local.ledger,b=ledger.balances;
   let matches=true;
   if(fail===op)sqlError();
   else if(op==='debit'){
    const exists=Object.hasOwn(b,src);
    const strict=action==='debit-strict';
    if(strict||action==='debit'&&!local.funds)local.safe=false;
    if(!exists||strict&&b[src]<=amount||action==='debit-guard'&&b[src]<amount)rows=0;
    else if(b[src]<amount)sqlError(); // exercise CHECK (balance >= 0)
    else{b[src]-=amount;rows=1;}
   }else if(op==='credit'){
    const target=action==='credit-miss'?99:action==='credit-wrong'?80:dst;
    matches=target===dst;
    if(Object.hasOwn(b,target)){b[target]+=amount;rows=1;}else rows=0;
   }else if(ledger.log.some(x=>x.ref===ref)){
    if(action==='insert-ignore')rows=0;else sqlError();
   }else if(!Object.hasOwn(b,src)||!Object.hasOwn(b,dst))sqlError();
   else{ledger.log.push(copy(request));rows=1;}
   if(status==='failed'||rows===0||!matches)rejectedWrite=true;
   if(status==='open'){
    local.counts[op]++;
    pending={rows,matches};
   }
  }else fault('wrong-stage');
  record(action,rows);
 }
 return {status,reason,correct:correct&&!reason,success:success&&!reason,
  duplicate:valid&&prior==='same',saved:status==='unknown'?null:copy(saved),frames};
}

// Fixed timelines: plain SELECTs in one B transaction (B3), a guarded UPDATE
// after a wait (C1), and the point at which a wait cycle actually exists.
export function transferSchedule(id){
 if(id==='rc'||id==='rr')return [
  {actor:'B',step:'first-read',status:'open',read:[1000,200,0]},
  {actor:'B',step:'after-a-debit',status:'open',read:[1000,200,0]},
  {actor:'B',step:'after-a-commit',status:'open',read:id==='rc'?[700,500,1]:[1000,200,0]},
 ];
 if(id==='cycle')return [
  {actor:'A',lock:17,status:'open'},{actor:'B',lock:42,status:'open'},
  {actor:'A',lock:42,status:'waiting'},{actor:'B',lock:17,status:'cycle'},
 ];
 const wait={actor:'B',step:'debit-400',status:'waiting'};
 if(id==='a-commits')return [wait,
  {actor:'A',step:'credit-log-commit',status:'committed'},
  {actor:'B',step:'recheck',status:'open',rows:0},
  {actor:'B',step:'rollback',status:'rolled-back',read:[300,900,'T700']},
 ];
 if(id==='a-rolls-back')return [wait,
  {actor:'A',step:'rollback',status:'rolled-back'},
  {actor:'B',step:'debit',status:'open',rows:1},
  {actor:'B',step:'credit-log-commit',status:'committed',read:[600,600,'T400']},
 ];
 return null;
}
