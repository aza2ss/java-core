import {compareOutput} from '../learning.mjs';
import {runJavaBatch} from '../runner.mjs';

const topics=new Set(['zero','negative','boundary','duplicate','state','empty','format','behavior']);
const stateful=new Set(['counter','account-transfer','account-deposit','locker','library']);
function* gradingJobs(suite,contract){
 for(let i=0;i<suite.length;i++){
  const [input,expected,topic]=suite[i];
  const diagnostic=topics.has(topic)?topic:'behavior';
  const r=yield {input};
  if(r.status!=='ok')return i===0?{status:r.status,stderr:r.stderr}:{status:r.status,hidden:true,diagnostic};
  if(!compareOutput(r.stdout,expected))
   return {status:'incorrect',...(i===0?{sample:{input,expected,actual:r.stdout}}:{hidden:true,diagnostic})};
  if(i===0&&contract){
   const check=yield {contract:true};
   if(check.status==='contract_error')return {status:'contract_error',contract:contract.id};
   const hint=stateful.has(contract.id)?'state':'behavior';
   if(check.status!=='ok')return {status:check.status,hidden:true,diagnostic:hint};
   if(!compareOutput(check.stdout,contract.expected))return {status:'incorrect',hidden:true,diagnostic:hint};
  }
 }
 return {status:'passed',count:suite.length+Number(Boolean(contract)),...(contract?.revision?{contractRevision:contract.revision}:{})};
}

export async function gradeSubmission(code,suite,contract){
 const r=await runJavaBatch(code,contract?.source||'',gradingJobs(suite,contract));
 if(!Object.hasOwn(r,'stdout'))return r;
 // Failed before any exercise ran, during compilation. Never return a grader
 // compilation diagnostic or compiled data; student javac errors are useful.
 if(r.status==='contract_error')return {status:'contract_error',contract:contract.id};
 if(r.status==='compile_error')return {status:r.status,stderr:r.stderr};
 return {status:r.status};
}
