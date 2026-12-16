import {parseSelect,parseProjection,parseFilter,isSelectError} from './select.mjs';
import {sqlTasks} from './fixtures.mjs';
import {runPostgres} from './runner.mjs';

export function equalRows(actual,expected){
 if(!Array.isArray(actual)||actual.length!==expected.length)return false;
 const counts=new Map();
 for(const row of expected){
  const key=JSON.stringify(row);
  counts.set(key,(counts.get(key)??0)+1);
 }
 for(const row of actual){
  const key=JSON.stringify(row), count=counts.get(key)??0;
  if(count===0)return false;
  counts.set(key,count-1);
 }
 return true;
}
const sameColumns=(a,b)=>a.length===b.length&&a.every((col,i)=>col===b[i]);
export function createSqlRequest(run=runPostgres){
 let active=false;
 return async(request)=>{
  if(!request||typeof request!=='object'||Array.isArray(request))return {status:'invalid'};
  const {mode,query,task}=request;
  if((mode!=='run'&&mode!=='check')||
   (task!==undefined&&(typeof task!=='string'||!Object.hasOwn(sqlTasks,task)))||
   (mode==='check'&&task===undefined))return {status:'invalid'};
  let plan;
  const assignment=sqlTasks[task];
  try{plan=(assignment?.module05?parseFilter:assignment?.module04?parseProjection:parseSelect)(query);}catch(e){return {status:isSelectError(e)?e.status:'unavailable'};}
  const expected=mode==='check'?sqlTasks[task]:null;
  if(expected&&!sameColumns(plan.columns,expected.columns))return {status:'incorrect'};
  if(active)return {status:'busy'};
  active=true;
  try{
   const result=await run(plan,Boolean(expected));
   if(result.status!=='ok')return {status:['timeout','invalid'].includes(result.status)?result.status:'unavailable'};
   if(!expected){
    const rows=result.sets[0];
    return {status:'ok',columns:plan.columns,rows,count:rows.length};
   }
   return expected.expected.length===result.sets.length&&expected.expected.every((rows,i)=>equalRows(result.sets[i],rows))
    ?{status:'passed',count:expected.expected.length}:{status:'incorrect'};
  }catch{return {status:'unavailable'};}
  finally{active=false;}
 };
}
export const sqlRequest=createSqlRequest();
