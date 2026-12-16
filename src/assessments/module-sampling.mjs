export const MODULE_REVISION='track-assessment-v2';
export const moduleQuizSize=5;
export function sampleModule(bank,seen={},random=Math.random){
 return bank.map(q=>[q.id,Object.hasOwn(seen,q.id)?seen[q.id]:-1,random()])
  .sort((a,b)=>a[1]-b[1]||a[2]-b[2]).slice(0,moduleQuizSize).map(row=>row[0]);
}
export function validModuleSample(ids,bank){
 if(!Array.isArray(ids)||ids.length!==moduleQuizSize||new Set(ids).size!==moduleQuizSize)return false;
 const allowed=new Set(bank.map(q=>q.id));
 return ids.every(id=>allowed.has(id));
}
