// Level 0 keeps the released browser key and v1 backup schema.
export const STORAGE_KEY='java-core-v1';
export function newLearnerState(){
 return {lang:'ru',progress:{},drafts:{},queue:{},firsts:{},quiz:{},finalQuiz:false,projectPassed:false,output:{},
  last:'start',resume:'',optionalPassed:[],contractPassed:{},examTasks:{},extension:{},review:{},lessonChecks:{},seenQuestions:{},
  banking:{drafts:{},passed:[]},gitSimulation:{actions:[]},independentPassed:[],openedLessons:[],lessonReinforced:[],
  bookmarks:[],theme:'light',sidebarCollapsed:false};
}
export function createLearnerStore(storage=()=>globalThis.localStorage){
 let state=newLearnerState(), problem='';
 try{
  const saved=JSON.parse(storage().getItem(STORAGE_KEY)||'{}');
  if(!saved||typeof saved!=='object'||Array.isArray(saved))throw new TypeError('invalid_state');
  state={...state,...saved};
 }catch{problem='unreadable';}
 function write(next,restore=false){
  if(problem==='unreadable'&&!restore)return false;
  try{
   storage().setItem(STORAGE_KEY,JSON.stringify(next));
   problem='';
   return true;
  }catch{
   if(problem!=='unreadable')problem='unavailable';
   return false;
  }
 }
 return {
  get state(){return state;},
  get problem(){return problem;},
  save:()=>write(state),
  // Caller must provide a parsed, validated backup. Keep the current object on any write failure.
  replace(parsed){
   const next={...newLearnerState(),...parsed};
   if(!write(next,true))return false;
   state=next;
   return true;
  }
 };
}
