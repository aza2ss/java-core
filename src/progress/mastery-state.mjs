export const minCheckpoint=total=>Math.ceil(total*.8);
export function moduleCheckpoint(initial,first,corrected){
 if(!initial.length)return false;
 return initial.filter(id=>first?.[id]===true).length>=minCheckpoint(initial.length)&&
  initial.every(id=>corrected?.[id]===true);
}
export function trackCredit({total,read,required,passed,standalone,checkpoint,gitRequired=false,gitReady=false}){
 return total>0&&read===total&&passed===required&&standalone===true&&checkpoint===true&&(!gitRequired||gitReady===true);
}
