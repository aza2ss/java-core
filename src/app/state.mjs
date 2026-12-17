import {levelRegistry} from './registry.mjs';
import {migrateSqlReadProgress} from '../progress/sql-read-marks.mjs';

export const LEGACY_STORAGE_KEY='java-core-v1';
export const STORAGE_KEY='java-core-v2';
const VERSION=2,LEVEL0='level-0',MAX_LEVELS=16;
const DEFAULT_PREFS=Object.freeze({lang:'ru',theme:'light',sidebarCollapsed:false});
const preferenceKeys=Object.keys(DEFAULT_PREFS);
const invalid=()=>{throw new TypeError('invalid_learner_state');};
const forbidden=new Set(['__proto__','prototype','constructor']);
const validLevelId=id=>typeof id==='string'&&id.length<=80&&/^level-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id);
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&
 (Object.getPrototypeOf(x)===Object.prototype||Object.getPrototypeOf(x)===null);

function newSpace(id){
 return {progress:{},drafts:{},queue:{},firsts:{},quiz:{},finalQuiz:false,projectPassed:false,output:{},
  last:id===LEVEL0?'start':'',resume:'',optionalPassed:[],contractPassed:{},examTasks:{},extension:{},review:{},lessonChecks:{},seenQuestions:{},
  banking:{drafts:{},passed:[]},gitSimulation:{actions:[]},independentPassed:[],openedLessons:[],lessonReinforced:[],
  bookmarks:[]};
}
export function newLearnerState(){
 return {...newSpace(LEVEL0),...DEFAULT_PREFS};
}
const level0Defaults=newSpace(LEVEL0);

function validPreference(key,value){
 if(key==='lang')return ['ru','kk','en'].includes(value);
 if(key==='theme')return ['light','dark'].includes(value);
 return key==='sidebarCollapsed'&&typeof value==='boolean';
}
function cleanPreferences(raw,prev){
 if(!record(raw))invalid();
 const next={...prev};
 for(const key of preferenceKeys)if(Object.hasOwn(raw,key)){
  if(!validPreference(key,raw[key]))invalid();
  next[key]=raw[key];
 }
 return next;
}

// Store shape validation is deliberately not a content/grade validator.
// Retired question IDs and unfamiliar future per-level fields must survive a
// local read and re-save. The separate backup codec validates imported content.
function checkTree(value,ancestors=new Set(),depth=0){
 if(depth>60)invalid();
 if(value===null||typeof value==='string'||typeof value==='boolean'||Number.isFinite(value))return;
 if((!Array.isArray(value)&&!record(value))||ancestors.has(value))invalid();
 ancestors.add(value);
 for(const key of Object.keys(value)){
  if(forbidden.has(key))invalid();
  checkTree(value[key],ancestors,depth+1);
 }
 ancestors.delete(value);
}
function cleanSpace(id,raw,{defaults=true}={}){
 if(!record(raw))invalid();
 checkTree(raw);
 const scoped=Object.fromEntries(Object.entries(raw).filter(([k])=>!preferenceKeys.includes(k)));
 if(!defaults)return structuredClone(scoped);
 for(const [key,value] of Object.entries(scoped)){
  if(!Object.hasOwn(level0Defaults,key))continue;
  const template=level0Defaults[key];
  const ok=Array.isArray(template)?Array.isArray(value):record(template)?record(value):typeof value===typeof template;
  if(!ok)invalid();
 }
 if(scoped.banking&&(Object.hasOwn(scoped.banking,'drafts')&&!record(scoped.banking.drafts)||
   Object.hasOwn(scoped.banking,'passed')&&!Array.isArray(scoped.banking.passed)))invalid();
 if(scoped.gitSimulation&&Object.hasOwn(scoped.gitSimulation,'actions')&&!Array.isArray(scoped.gitSimulation.actions))invalid();
 const {banking,gitSimulation,...data}=structuredClone(scoped);
 const space={...newSpace(id),...data};
 if(banking)space.banking={...space.banking,...banking};
 if(gitSimulation)space.gitSimulation={...space.gitSimulation,...gitSimulation};
 if(id==='level-1')migrateSqlReadProgress(space.progress);
 return space;
}

function fromFlat(raw){
 if(!record(raw))invalid();
 return {version:1,preferences:Object.fromEntries(preferenceKeys.filter(k=>Object.hasOwn(raw,k)).map(k=>[k,raw[k]])),
  levels:{[LEVEL0]:raw}};
}

export function createLearnerStore(storage=()=>globalThis.localStorage,{registry=levelRegistry}={}){
 const published=new Set(registry.filter(l=>l.status==='available'&&validLevelId(l.id)).map(l=>l.id));
 const fallback=published.has(LEVEL0)?LEVEL0:published.values().next().value;
 if(!fallback)throw new TypeError('missing_published_level');
 const storageRef=()=>typeof storage==='function'?storage():storage;
 let portfolio={version:VERSION,activeLevelId:fallback,preferences:{...DEFAULT_PREFS},levels:{[fallback]:newSpace(fallback)}};
 let problem='',readBlocked=false;
 function normalize(incoming,{loading=false}={}){
  if(!record(incoming)||![1,VERSION].includes(incoming.version)||
   loading&&incoming.version!==VERSION||!record(incoming.levels))invalid();
  checkTree(incoming);
  const {levelEntries,activeLevelId,preferences}=(()=>{
   const levelEntries=Object.entries(incoming.levels);
   if(!levelEntries.length||levelEntries.length>MAX_LEVELS||levelEntries.some(([id])=>!validLevelId(id)))invalid();
   if(incoming.version===1&&(levelEntries.length!==1||levelEntries[0][0]!==LEVEL0))invalid();
   const requested=incoming.activeLevelId;
   if(loading&&!validLevelId(requested))invalid();
   const activeLevelId=loading?(published.has(requested)?requested:fallback):portfolio.activeLevelId;
   const preferences=cleanPreferences(incoming.preferences??(loading?null:{}),loading?DEFAULT_PREFS:portfolio.preferences);
   return {levelEntries,activeLevelId,preferences};
  })();
  const levels=loading?{}:{...portfolio.levels};
  for(const [id,space] of levelEntries){
   // Unknown but syntactically valid IDs are opaque dormant spaces, not
   // offered in navigation. Do not fill them with Level 0 defaults.
   const registered=registry.some(l=>l.id===id);
   levels[id]=cleanSpace(id,space,{defaults:registered});
  }
  if(!Object.hasOwn(levels,activeLevelId))levels[activeLevelId]=newSpace(activeLevelId);
  if(Object.keys(levels).length>MAX_LEVELS)invalid();
  return {version:VERSION,activeLevelId,preferences,levels};
 }
 function write(next,{explicit=false}={}){
  if(readBlocked&&!explicit)return false;
  try{
   storageRef().setItem(STORAGE_KEY,JSON.stringify(next));
   readBlocked=false;
   problem='';
   return true;
  }catch{
   if(problem!=='unreadable')problem='unavailable';
   return false;
  }
 }
 let savedV2,savedV1;
 try{
  const storage=storageRef();
  savedV2=storage.getItem(STORAGE_KEY);
  if(savedV2===null||savedV2===undefined)savedV1=storage.getItem(LEGACY_STORAGE_KEY);
 }catch{
  readBlocked=true;
  problem='unavailable';
 }
 if(!readBlocked){
  try{
   if(savedV2!==null&&savedV2!==undefined)portfolio=normalize(JSON.parse(savedV2),{loading:true});
   else if(savedV1!==null&&savedV1!==undefined){
    portfolio=normalize(fromFlat(JSON.parse(savedV1)));
    // Read the old key once, atomically write a new key, and leave the
    // previous data untouched even on quota failure or subsequent saves.
    write(portfolio);
   }
  }catch{
   readBlocked=true;
   problem='unreadable';
  }
 }

 // An editor can finish a request after the user visits another level.
 // Fixed facades keep those writes in the originating course.
 function facade(bucket){
 const owner=key=>preferenceKeys.includes(key)?portfolio.preferences:bucket();
 return new Proxy({},{
  get(_,key){return Object.hasOwn(owner(key),key)?owner(key)[key]:undefined;},
  set(_,key,value){
   if(forbidden.has(key)||preferenceKeys.includes(key)&&!validPreference(key,value))return false;
   owner(key)[key]=value;
   return true;
  },
  has(_,key){return Object.hasOwn(owner(key),key);},
  ownKeys(){return [...preferenceKeys,...Reflect.ownKeys(bucket())];},
  getOwnPropertyDescriptor(_,key){
   return Object.hasOwn(owner(key),key)?{value:owner(key)[key],writable:true,enumerable:true,configurable:true}:undefined;
  },
  deleteProperty(_,key){
   if(preferenceKeys.includes(key))return false;
   delete bucket()[key];
   return true;
  }
 });
 }
 const state=facade(()=>portfolio.levels[portfolio.activeLevelId]);
 const fixed=new Map();
 function forLevel(id,{create=true}={}){
  if(!published.has(id))return null;
  if(!Object.hasOwn(portfolio.levels,id)){
   if(!create)return null;
   if(Object.keys(portfolio.levels).length>=MAX_LEVELS){problem='unavailable';return null;}
   portfolio.levels[id]=newSpace(id);
  }
  if(!fixed.has(id))fixed.set(id,facade(()=>portfolio.levels[id]));
  return fixed.get(id);
 }
 function restorePortfolio(input){
  let next;
  try{next=normalize(input);}catch{return false;}
  if(!write(next,{explicit:true}))return false;
  portfolio=next;
  return true;
 }
 return{
  state,forLevel,get activeLevelId(){return portfolio.activeLevelId;},get problem(){return problem;},
  snapshot:()=>structuredClone(portfolio),
  save:()=>write(portfolio),
  selectLevel(id){
   if(!published.has(id))return false;
   if(id===portfolio.activeLevelId)return true;
   const levels={...portfolio.levels};
   if(!Object.hasOwn(levels,id))levels[id]=newSpace(id);
   if(Object.keys(levels).length>MAX_LEVELS)return false;
   const next={...portfolio,activeLevelId:id,levels};
   if(!write(next))return false;
   portfolio=next;
   return true;
  },
  restorePortfolio,
  replace(flat){try{return restorePortfolio(fromFlat(flat));}catch{return false;}}
 };
}
