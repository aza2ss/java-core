import {parseSelect,parseProjection,parseFilter,parseSorting,parseFunctions,isSelectError} from './select.mjs';
import {sqlTasks} from './fixtures.mjs';
import {parseSubquery,matchesSubqueryContract} from './subquery-select.mjs';
import {parseGrouping,groupingOrderMatches} from './grouping-select.mjs';
import {parseAggregate} from './aggregate-select.mjs';
import {parseJoin} from './join-select.mjs';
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
const sameSequence=(actual,expected)=>Array.isArray(actual)&&actual.length===expected.length&&
 expected.every((row,i)=>JSON.stringify(row)===JSON.stringify(actual[i]));
function sortContract(plan,task){
 if(plan.page.limit!==task.page.limit||(plan.page.offset??0)!==task.page.offset)return false;
 const effective=[],seen=new Set();
 for(const entry of plan.sortKeys){
  if(seen.has(entry.field))continue;
  seen.add(entry.field);
  effective.push(entry);
  if(entry.field==='id')break; // id is unique in both Module 06 fixtures.
 }
 return effective.length===task.keys.length&&task.keys.every((entry,i)=>{
  const actual=effective[i];
  return actual.field===entry.field&&actual.direction===entry.direction&&
   (entry.field!=='city'||actual.nulls===entry.nulls);
 });
}
const sameColumns=(a,b)=>a.length===b.length&&a.every((col,i)=>col===b[i]);
const hasRequiredTypes=(plan,types)=>!types||Object.entries(types).every(([column,type])=>
 plan.types[plan.columns.indexOf(column)]===type);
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
  try{plan=(assignment?.module12?parseSubquery:assignment?.module11?parseGrouping:assignment?.module10?parseAggregate:assignment?.module09?parseJoin:assignment?.module07?parseFunctions:assignment?.module06?parseSorting:assignment?.module05?parseFilter:assignment?.module04?parseProjection:parseSelect)(query);}
 catch(e){return isSelectError(e)?{status:e.status,...(e.reason?{reason:e.reason}:{})}:{status:'unavailable'};}
  const expected=mode==='check'?sqlTasks[task]:null;
  if(expected?.module12&&plan.usesUnionAll)return {status:'invalid',reason:'ungraded_union_all'};
  if(expected&&(!sameColumns(plan.columns,expected.columns)||
   expected.module12&&!matchesSubqueryContract(plan,expected)||
   expected.module11&&!groupingOrderMatches(plan,expected)||
   expected.module06&&!sortContract(plan,expected)||
   expected.module07&&!hasRequiredTypes(plan,expected.requiredTypes)))return {status:'incorrect'};
  if(active)return {status:'busy'};
  active=true;
  try{
   const result=await run(plan,Boolean(expected));
   if(result.status!=='ok')return {status:['timeout','invalid'].includes(result.status)?result.status:'unavailable'};
   if(!expected){
    const rows=result.sets[0];
    return {status:'ok',columns:plan.columns,rows,count:rows.length};
   }
   const matches=expected.module12||expected.module06||(expected.module11&&expected.ordered)?sameSequence:equalRows;
   return expected.expected.length===result.sets.length&&expected.expected.every((rows,i)=>matches(result.sets[i],rows))
    ?{status:'passed',count:expected.expected.length}:{status:'incorrect'};
  }catch{return {status:'unavailable'};}
  finally{active=false;}
 };
}
export const sqlRequest=createSqlRequest();
