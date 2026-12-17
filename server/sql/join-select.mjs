import {joinTypes} from '../../content/level-1/joins-data.mjs';
import {joinGrammarTokens as tokens} from './select.mjs';

const bank=new Set(['customers','accounts','operations']);
const crossTables=new Set(['channels','slots']);
const joinKinds=Object.freeze({inner:'INNER JOIN',left:'LEFT JOIN',right:'RIGHT JOIN',full:'FULL JOIN',cross:'CROSS JOIN'});
const reserved=new Set(['select','distinct','from','as','join','outer','inner','left','right','full','cross','natural','using','on','where','and','or','not','is','null',
 'order','by','asc','desc','nulls','first','last','limit','offset','group','having','union','intersect','except','fetch']);
const fixedColumn=(index,name)=>'r'+index+'."'+name+'"'; // name already exists in the fixed column map.

export function parseJoin(source){
 const stream=tokens.read(source),params=[],relation=[],joins=[];
 let i=0,nodes=0;
 const take=(kind,value)=>stream[i]?.kind===kind&&(value===undefined||stream[i].value===value)?stream[i++]:undefined;
 const word=value=>take('word',value);
 const need=(kind,value)=>take(kind,value)??tokens.syntax();
 const isId=token=>token?.kind==='quoted'||token?.kind==='word'&&!reserved.has(token.value);
 const readId=()=>{
  if(!isId(stream[i]))tokens.syntax();
  const id=stream[i++].value;
  if(!/^[A-Za-z_][A-Za-z_0-9]{0,31}$/.test(id))tokens.invalid();
  return id;
 };
 const alias=fallback=>word('as')||isId(stream[i])?readId():fallback;
 function readField(){
  const a=readId();
  return take('.')?{qualifier:a,name:readId()}:{name:a};
 }
 function resolve(field){
  const matches=relation.filter(entry=>(!field.qualifier||entry.tag===field.qualifier)&&Object.hasOwn(joinTypes[entry.name],field.name));
  if(matches.length!==1)tokens.invalid();
  const {index,name}=matches[0];
  return {index,type:joinTypes[name][field.name],sql:fixedColumn(index,field.name)};
 }
 function bind(value,type){
  if(params.length>=24)tokens.invalid();
  params.push(value);
  return {type,sql:tokens.param(params.length,type)};
 }
 function operand(){
  const text=take('text');
  if(text)return bind(text.value,'text');
  const sign=take('-')?'-':take('+')?'+':'';
  const number=take('integer');
  if(number){
   const n=Number(sign+number.value);
   if(!Number.isSafeInteger(n)||n< -2147483648||n>2147483647)tokens.invalid();
   return bind(String(n),'integer');
  }
  if(sign)tokens.syntax();
  return resolve(readField());
 }
 function atom(activeJoin,depth){
  if(depth>5||++nodes>36)tokens.invalid();
  if(take('(')){
   const group=condition(activeJoin,depth+1);
   need(')');
   return {...group,sql:'('+group.sql+')'};
  }
  const left=operand();
  if(word('is')){
   if(left.index===undefined)tokens.invalid();
   const not=word('not')?' NOT':'';
   need('word','null');
   return {sql:left.sql+' IS'+not+' NULL',linked:false};
  }
  const op=(take('comparison')??need('=')).value;
  const right=operand();
  if(left.type!==right.type||left.index===undefined&&right.index===undefined)tokens.invalid();
  return {
   sql:left.sql+' '+(op==='!='?'<>':op)+' '+right.sql,
   linked:op==='='&&left.index!==undefined&&right.index!==undefined&&left.index!==right.index&&
    (left.index===activeJoin||right.index===activeJoin),
  };
 }
 function conjunction(activeJoin,depth){
  let out=atom(activeJoin,depth);
  while(word('and')){
   const right=atom(activeJoin,depth);
   out={sql:out.sql+' AND '+right.sql,linked:out.linked||right.linked};
  }
  return out;
 }
 function condition(activeJoin,depth=0){
  let out=conjunction(activeJoin,depth);
  if(activeJoin===null)while(word('or')){
   const right=conjunction(activeJoin,depth);
   out={sql:out.sql+' OR '+right.sql,linked:false};
  }
  return out;
 }
 function addRelation(){
  const name=readId();
  if(relation.length>=3||!Object.hasOwn(joinTypes,name))tokens.invalid();
  const tag=alias(name);
  if(relation.some(entry=>entry.tag===tag))tokens.invalid();
  const index=relation.length;
  relation.push({name,tag,index});
  return index;
 }
 need('word','select');
 const distinct=Boolean(word('distinct')),selected=[];
 do{
  if(selected.length>=8)tokens.invalid();
  const field=readField();
  selected.push({field,label:alias(field.name)});
 }while(take(','));
 need('word','from');
 addRelation();
 while(stream[i]?.kind==='word'&&(stream[i].value==='join'||Object.hasOwn(joinKinds,stream[i].value))){
  const kind=word('join')?'inner':stream[i++].value;
  if(stream[i-1].value!=='join'){
   if(['left','right','full'].includes(kind))word('outer');
   need('word','join');
  }
  const index=addRelation();
  if(kind==='cross'){
   if(index!==1||!relation.every(x=>crossTables.has(x.name))||relation[0].name===relation[1].name)tokens.invalid();
   joins.push({kind,on:null});break;
  }
  if(!relation.every(x=>bank.has(x.name)))tokens.invalid();
  need('word','on');
  const on=condition(index);
  if(!on.linked)tokens.invalid();
  joins.push({kind,on:on.sql});
 }
 if(!joins.length)tokens.invalid();
 const projected=selected.map(entry=>({...resolve(entry.field),label:entry.label}));
 if(new Set(projected.map(entry=>entry.label)).size!==projected.length)tokens.invalid();
 const where=word('where')?condition(null).sql:null;
 const order=[];
 if(word('order')){
  if(distinct)tokens.invalid();
  need('word','by');
  do{
   if(order.length>=3)tokens.invalid();
   const position=take('integer');
   const field=position?null:readField();
   const item=position?projected[Number(position.value)-1]:
    (!field.qualifier&&projected.find(entry=>entry.label===field.name))||resolve(field);
   if(!item)tokens.invalid();
   const direction=word('desc')?' DESC':(word('asc'),' ASC');
   const nulls=word('nulls')?(word('first')?' NULLS FIRST':(need('word','last'),' NULLS LAST')):'';
   order.push(item.sql+direction+nulls);
  }while(take(','));
 }
 take(';');
 if(i!==stream.length)tokens.syntax();
 return {module09:true,columns:projected.map(x=>x.label),types:projected.map(x=>x.type),
  projection:projected.map(x=>x.sql).join(', '),relations:relation.map(entry=>entry.name),
  joins,params,distinct,where,orderBy:order.join(', ')};
}

// Called only with a compiled plan from parseJoin and one of the runner's
// prepared fixture labels. User-written aliases never become SQL identifiers.
export function renderJoinSource(plan,fixture){
 if(fixture!=='lab_example'&&fixture!=='lab_evaluation')throw new TypeError('Unknown join fixture');
 const table=(name,index)=>{
  if(!Object.hasOwn(joinTypes,name))throw new TypeError('Unknown join relation');
  return fixture+'.'+name+' AS r'+index;
 };
 return table(plan.relations[0],0)+plan.joins.map(({kind,on},i)=>
  ' '+joinKinds[kind]+' '+table(plan.relations[i+1],i+1)+(on?' ON '+on:'')).join('');
}
