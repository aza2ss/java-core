import {crudTasks} from './crud-tasks.mjs';
import {eligible,freshFor,profileMatches,removable,runScenario} from './crud-model.mjs';

// Never accept SQL, a caller-defined table, or an executable predicate.
// Draft values are option IDs, never localized labels or display positions.
function inspect(task,input,fields){
 const own=input&&typeof input==='object'&&!Array.isArray(input)?input:{};
 const values={},missing=[];
 for(const f of fields){
  const value=Object.hasOwn(own,f.id)?own[f.id]:null;
  if(f.options.some(o=>o.id===value))values[f.id]=value;
  else missing.push(f.id);
 }
 if(missing.length)return {status:'incomplete',misses:missing};
 const distances=task.solutions.map(s=>fields.filter(f=>s[f.id]!==values[f.id]).map(f=>f.id));
 const misses=distances.reduce((a,b)=>a.length<=b.length?a:b);
 return {values,misses,status:misses.length?'incorrect':'passed'};
}

function closureTargets(seed,guard,account,owner){
 const rows=seed.accounts.filter(row=>{
  const [key,client,state,balance]=row,eligibleState=state==='active'&&balance===0;
  switch(guard){
   case 'eligible':return eligibleState;
   case 'key-only':return key===account;
   case 'owner':return client===owner&&eligibleState;
   case 'unfunded':return key===account&&client===owner&&state==='active';
   default:return eligible(row,account,owner,'active');
  }
 });
 return rows.map(row=>row[0]);
}

function previewSelection(id,plan,seed){
 const {guard}=plan;
 switch(id){
  case 'm16-register':{
   const values={key:15,mira:'Mira',oral:'Oral'};
   return {targets:[values[plan['client-id']]],proposed:[[values[plan['client-id']],values[plan.name],values[plan.city]]]};
  }
  case 'm16-batch':{
   const proposed={forward:[[507,12],[508,11]],reverse:[[508,11],[507,12]],swapped:[[507,11],[508,12]],one:[[507,12]]}[plan.batch];
   return {targets:proposed.map(row=>row[0]),proposed,owners:seed.clients.map(row=>row[0])};
  }
  case 'm16-city':
   return {targets:seed.clients.filter(row=>guard==='city'?row[2]==='Taraz':guard==='key'?row[0]===12:
    guard==='name'?row[1]==='Aida':profileMatches(row,12,'Taraz')).map(row=>row[0])};
  case 'm16-activation':
   return {targets:seed.accounts.filter(row=>guard==='key'?row[0]===503:guard==='owner'?row[1]===12&&row[2]==='pending':
    guard==='unguarded'?row[0]===503&&row[1]===12:eligible(row,503,12,'pending')).map(row=>row[0])};
  case 'm16-close-debug':
   return {targets:closureTargets(seed,guard,501,11)};
  case 'm16-preset-delete':
   return {targets:seed.presets.filter(row=>guard==='code'?row[1]==='month':guard==='owner'?row[0]===12&&!row[3]:
    guard==='pair'?row[0]===12&&row[1]==='month':removable(row)).map(row=>row.slice(0,2))};
  case 'm16-skip':
  case 'm16-upsert':{
   const targets=[[11,'week'],[12,'week']];
   return {targets,owners:seed.clients.map(row=>row[0]),
    conflicts:targets.filter(([key,code])=>seed.presets.some(row=>row[0]===key&&row[1]===code))};
  }
  case 'm16-lifecycle':
   // 21 and 701 are proposed, not existing rows in F. No simulated writes on preview.
   return {targets:[21,701],proposed:[[21,'Ali','Kokshetau'],[701,21]]};
  case 'm16-archive':
   return {targets:closureTargets(seed,guard,801,31)};
 }
}

// Call on demand with the plan fields only. Results describe candidate keys, never changes.
export function previewCrud(id,input){
 const task=crudTasks.find(t=>t.id===id);
 if(!task)return {status:'invalid'};
 const plan=inspect(task,input,task.fields.filter(f=>f.phase==='plan'));
 if(plan.status==='incomplete')return plan;
 const before=freshFor(id);
 return {status:plan.misses.length?'revise':'ready',misses:plan.misses,before,preview:previewSelection(id,plan.values,before)};
}

// A bad plan can never change even the synthetic state. A sound plan with a wrong
// prediction gets the actual effects for feedback but no credit. Replay from F/G on retry.
export function compareCrud(id,input){
 const task=crudTasks.find(t=>t.id===id);
 if(!task)return {status:'invalid'};
 const checked=inspect(task,input,task.fields);
 if(checked.status==='incomplete')return checked;
 const preview=previewCrud(id,checked.values);
 if(preview.status!=='ready')return {...preview,status:'incorrect',misses:checked.misses};
 const outcome=runScenario(id,preview.before,checked.values.batch==='reverse');
 return {...preview,...outcome,status:outcome.error?'incorrect':checked.status,misses:checked.misses};
}
