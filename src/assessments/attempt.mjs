export const domains=['start','flow','methods','arrays','oop','collections','git'];
export const questionsPerDomain=4;
export const examLength=domains.length*questionsPerDomain;
export const minOverall=Math.ceil(examLength*.75);
export const minPerDomain=Math.ceil(questionsPerDomain*.5);
const byTopic=(bank,topic)=>bank.filter(q=>q.topicId===topic);
function draw(pool,amount,seen,random){
 const remaining=pool.map(q=>({q,seen:Object.hasOwn(seen,q.id)?seen[q.id]:-1,tie:random()}));
 const picked=[], kinds=new Set();
 for(let i=0;i<amount&&remaining.length;i++){
  remaining.sort((a,b)=>a.seen-b.seen||Number(kinds.has(a.q.kind??'predict'))-Number(kinds.has(b.q.kind??'predict'))||a.tie-b.tie);
  const {q}=remaining.shift();
  picked.push(q.id);kinds.add(q.kind??'predict');
 }
 return picked;
}
export function sampleExam(bank,seen={},random=Math.random){
 return domains.flatMap(topic=>draw(byTopic(bank,topic),questionsPerDomain,seen,random));
}
export function validExamSample(ids,bank){
 if(!Array.isArray(ids)||ids.length!==examLength||new Set(ids).size!==examLength)return false;
 const lookup=new Map(bank.map(q=>[q.id,q.topicId]));
 return domains.every(topic=>ids.filter(id=>lookup.get(id)===topic).length===questionsPerDomain);
}
export function scoreExam(ids,firstAnswers,answers,bank){
 const topicById=new Map(bank.map(q=>[q.id,q.topicId]));
 const totals=Object.fromEntries(domains.map(topic=>[topic,{right:0,total:0}]));
 for(const id of ids??[]){
  const topic=topicById.get(id);
  if(!Object.hasOwn(totals,topic))continue;
  totals[topic].total++;
  if(firstAnswers?.[id]===true)totals[topic].right++;
 }
 const weakTopics=domains.filter(topic=>totals[topic].right<minPerDomain);
 const first=Object.values(totals).reduce((n,t)=>n+t.right,0);
 const passed=validExamSample(ids,bank)&&first>=minOverall&&!weakTopics.length&&ids.every(id=>answers?.[id]===true);
 return {first,totals,weakTopics,passed};
}
export function focusQuestions(topics,bank,attemptIds,seen={},random=Math.random){
 const used=new Set(attemptIds);
 return topics.filter(topic=>domains.includes(topic)).flatMap(topic=>draw(byTopic(bank,topic).filter(q=>!used.has(q.id)),2,seen,random));
}
