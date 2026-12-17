import {sqlReadLessonIds} from './sql-read-marks.mjs';

export const MAX_BACKUP_BYTES=5_000_000;
const FORMAT='java-core-progress', VERSION=1;
const bad=()=>{throw new TypeError('invalid_backup');};
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const unsafe=new Set(['__proto__','prototype','constructor']);
const slug=x=>typeof x==='string'&&/^[a-z0-9][a-z0-9-]{0,79}$/.test(x)&&!unsafe.has(x);
const string=(x,max)=>typeof x==='string'&&x.length<=max?x:bad();
const int=(x,max)=>Number.isSafeInteger(x)&&x>=0&&x<=max?x:bad();
const bool=x=>typeof x==='boolean'?x:bad();
const identifier=x=>slug(x)?x:bad();
const arr=(x,fn,max=1000)=>Array.isArray(x)&&x.length<=max?x.map(fn):bad();
const dict=(x,fn,max=1500)=>{
 if(!object(x)||Object.keys(x).length>max)bad();
 return Object.fromEntries(Object.entries(x).map(([k,v])=>[identifier(k),fn(v)]));
};
const pick=(x,shape)=>{
 if(!object(x)||Object.keys(x).some(k=>unsafe.has(k)))bad();
 return Object.fromEntries(Object.entries(shape).filter(([k])=>Object.hasOwn(x,k)).map(([k,fn])=>[k,fn(x[k])]));
};
const marks=x=>arr(x,identifier);
const versioned=x=>typeof x==='boolean'?x:int(x,1_000_000);
const path=x=>x===''||typeof x==='string'&&x.length<=160&&x.split('/').every(slug)?x:bad();
const readingMarks=x=>arr(x,n=>int(n,500));
const progressFields={
 passedTasks:marks,quizPassed:bool,manual:bool,gitChecks:marks,
 independent:marks,corrected:marks,checkpointPercent:n=>int(n,100),checkpointRevision:identifier,
};
const progress=x=>pick(x,{read:readingMarks,...progressFields});
function sqlBackupProgress(records){
 const clean=dict(records,mark=>pick(mark,progressFields),100);
 for(const [id,mark] of Object.entries(records)){
  if(Array.isArray(mark.read)){
   const raw=arr(mark.read,x=>x);
   clean[id].read=raw.filter(n=>Number.isSafeInteger(n)&&n>=0&&n<=500);
  }
  if(Array.isArray(mark.readLessonIds))arr(mark.readLessonIds,x=>x);
  const resolved=sqlReadLessonIds(id,mark);
  if(resolved.length||Array.isArray(mark.readLessonIds))clean[id].readLessonIds=resolved;
 }
 return clean;
}
const draft=x=>{
 const d=pick(x,{code:x=>string(x,50000),input:x=>string(x,20000)});
 return typeof d.code==='string'&&typeof d.input==='string'?d:bad();
};
function attempt(x){
 const data=pick(x,{
  initial:marks,list:marks,index:n=>int(n,1000),answers:v=>dict(v,bool),stage:n=>int(n,4),
  pick:n=>n===null?null:int(n,49),done:bool,first:n=>int(n,1000),
  order:v=>dict(v,opts=>arr(opts,n=>int(n,49),50)),revision:identifier,
  firstAnswers:v=>dict(v,bool),firstTopics:v=>dict(v,s=>pick(s,{right:n=>int(n,100),total:n=>int(n,100)})),
  questionTopics:v=>dict(v,identifier),weakTopics:marks,focusList:marks,focusAnswers:v=>dict(v,bool),
 });
 if(!data.initial||!data.list||data.list.some(id=>!data.initial.includes(id)&&!data.focusList?.includes(id))||
 !Number.isSafeInteger(data.index)||data.index>data.list.length||!data.answers||typeof data.done!=='boolean'||
 data.stage===undefined||data.pick===undefined)bad();
 return data;
}
const archive=x=>dict(x,old=>Array.isArray(old)?arr(old,attempt,25):attempt(old),40);
const extension=x=>dict(x,v=>pick(v,{pick:n=>int(n,49),done:bool}),100);
const review=x=>dict(x,v=>pick(v,{step:n=>int(n,5),dueAt:n=>int(n,8_640_000_000_000_000), topicId:identifier}));
const timestamps=x=>dict(x,v=>int(v,8_640_000_000_000_000));
const preferenceFields={
 lang:x=>['ru','kk','en'].includes(x)?x:bad(),
 theme:x=>['light','dark'].includes(x)?x:bad(),sidebarCollapsed:bool,
};
const levelFields={
 last:identifier, resume:path, progress:x=>dict(x,progress,100),
 drafts:x=>dict(x,draft,400), contractPassed:x=>dict(x,versioned),examTasks:x=>dict(x,versioned),
 projectPassed:bool, optionalPassed:marks, independentPassed:marks, openedLessons:marks, lessonReinforced:marks, bookmarks:marks, finalQuiz:bool,finalQuizRevision:identifier,
 queue:x=>dict(x,bool),quiz:x=>dict(x,attempt,40),quizArchive:archive,extension,review,
 seenQuestions:timestamps, lessonChecks:x=>dict(x,v=>int(v,49)),bankingDone:marks,
 gitSimulation:x=>pick(x,{actions:x=>arr(x,a=>typeof a==='string'&&/^[a-z-]{1,24}$/.test(a)?a:bad(),64)}),
 banking:x=>pick(x,{drafts:v=>dict(v,s=>string(s,7000),14),passed:marks}),
};
const legacyFields={...preferenceFields,...levelFields};
const preferenceKeys=Object.keys(preferenceFields);
const cleanState=x=>pick(x,legacyFields);
function size(text){
 if(typeof text!=='string'||text.length>MAX_BACKUP_BYTES||new TextEncoder().encode(text).length>MAX_BACKUP_BYTES)bad();
}
export function backupText(state,now=new Date()){
 const text=JSON.stringify({format:FORMAT,version:VERSION,exportedAt:now.toISOString(),state:cleanState(state)},null,2);
 size(text+'\n');
 return text+'\n';
}
function validatedLegacyState(backup){
 if(backup.version!==VERSION)bad();
 const state=cleanState(backup.state);
 if(!Object.keys(state).length)bad();
 return state;
}
export function parseBackup(text){
 return validatedLegacyState(readEnvelope(text));
}

const PORTFOLIO_VERSION=2;
const MAX_LEVELS=16;
const scopedFields={...levelFields,last:x=>x===''?x:identifier(x)};
const sqlScopedFields={...scopedFields,progress:sqlBackupProgress};
const omittedFields=new Set([...preferenceKeys,'output','firsts']);
const levelId=x=>typeof x==='string'&&x.length<=80&&/^level-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(x)?x:bad();


function separatePreferences(state){
 const {lang,theme,sidebarCollapsed,...level}=state;
 const preferences={};
 if(lang!==undefined)preferences.lang=lang;
 if(theme!==undefined)preferences.theme=theme;
 if(sidebarCollapsed!==undefined)preferences.sidebarCollapsed=sidebarCollapsed;
 return {preferences,level};
}
function cleanPreferences(x){
 const preferences=pick(x,preferenceFields);
 if(Object.keys(preferences).length!==preferenceKeys.length)bad();
 return preferences;
}
function cleanLevels(x,importing){
 if(!object(x)||!Object.keys(x).length||Object.keys(x).length>MAX_LEVELS)bad();
 return Object.fromEntries(Object.entries(x).map(([key,value])=>{
  const id=levelId(key);
  if(importing&&object(value)&&preferenceKeys.some(k=>Object.hasOwn(value,k)))bad();
  const known=pick(value,id==='level-1'?sqlScopedFields:scopedFields);
  if(id==='level-0')return [id,known];
  // Dormant scopes may use data unknown to Level 0. Carry it through without
  // interpreting it as a grade, and apply the same JSON safety and size limits.
  const extras=Object.fromEntries(Object.entries(value).filter(([key])=>!Object.hasOwn(scopedFields,key)&&!omittedFields.has(key)));
  return [id,{...extras,...known}];
 }));
}

// Reject reserved keys even inside records we do not keep, and cap nesting.
function checkTree(x,depth=0){
 if(depth>24)bad();
 if(x===null||typeof x==='string'||typeof x==='boolean'||Number.isFinite(x))return;
 if(!Array.isArray(x)&&(!object(x)||(Object.getPrototypeOf(x)!==Object.prototype&&Object.getPrototypeOf(x)!==null)))bad();
 for(const key of Object.keys(x)){
  if(unsafe.has(key))bad();
  checkTree(x[key],depth+1);
 }
}
function readEnvelope(text){
 size(text);
 let value;
 try{value=JSON.parse(text);}catch{bad();}
 if(!object(value)||value.format!==FORMAT)bad();
 checkTree(value);
 return value;
}
export function portfolioBackupText(snapshot,now=new Date()){
 if(!object(snapshot))bad();
 const envelope={
  format:FORMAT,version:PORTFOLIO_VERSION,exportedAt:now.toISOString(),
  preferences:cleanPreferences(snapshot.preferences),levels:cleanLevels(snapshot.levels,false),
 };
 if(snapshot.activeLevelId!==undefined)envelope.activeLevelId=levelId(snapshot.activeLevelId);
 checkTree(envelope);
 const text=JSON.stringify(envelope,null,2)+'\n';
 size(text);
 return text;
}
export function parsePortfolioBackup(text){
 const backup=readEnvelope(text);
 if(backup.version===VERSION){
  const state=validatedLegacyState(backup);
  const {preferences,level}=separatePreferences(state);
  return {version:VERSION,preferences,levels:{'level-0':level}};
 }
 if(backup.version!==PORTFOLIO_VERSION)bad();
 // Selection metadata can be retained in a downloaded file, but never restored.
 if(Object.hasOwn(backup,'activeLevelId'))levelId(backup.activeLevelId);
 return {version:PORTFOLIO_VERSION,preferences:cleanPreferences(backup.preferences),levels:cleanLevels(backup.levels,true)};
}
