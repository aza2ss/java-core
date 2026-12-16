export const DAY=86_400_000;
export const gaps=[1,3,7,14,30];
export function reviewAfter(current,correct,now=Date.now(),topicId){
 if(correct&&!current)return null;
 if(correct&&current.dueAt>now)return current;
 const step=correct?current.step+1:0;
 if(step>=gaps.length)return null;
 return {step,dueAt:now+gaps[step]*DAY,...(topicId??current?.topicId?{topicId:topicId??current.topicId}:{})};
}
export function reviewDue(review,now=Date.now()){
 return Object.entries(review??{}).filter(([,item])=>item.dueAt<=now).sort((a,b)=>a[1].dueAt-b[1].dueAt).map(([id])=>id);
}
