import {aggregateGrammarTokens} from './select.mjs';
import {aggregateTypes} from '../../content/level-1/aggregates-data.mjs';

// Only single-table summaries. Learner aliases are output metadata, not SQL.
// Only validated column names and fixed function/operator spellings reach PG.
const {read,invalid,syntax,param}=aggregateGrammarTokens;
const aggregates=new Set(['count','sum','avg','min','max']);
const reserved=new Set(['select','from','where','as','is','not','null','and','or','join','group','having','order','by','limit','distinct','all']);
export function parseAggregate(source){
 const tokens=read(source),params=[],columns=[],types=[],expressions=[];
 let i=0;
 const take=(kind,value)=>tokens[i]?.kind===kind&&(value===undefined||tokens[i].value===value)?tokens[i++]:undefined;
 const need=(kind,value)=>take(kind,value)??syntax();
 const word=value=>take('word',value);
 const ident=()=>{
  const token=take('quoted')??need('word');
  if(!/^[a-zA-Z_][a-zA-Z_0-9]{0,62}$/.test(token.value)||token.kind==='word'&&reserved.has(token.value))invalid();
  return token.value;
 };
 const alias=fallback=>word('as')||tokens[i]?.kind==='quoted'||tokens[i]?.kind==='word'&&!reserved.has(tokens[i].value)?ident():fallback;
 const bind=(value,type)=>{params.push(value);return param(params.length,type);};
 function field(){
  const name=ident();
  return take('.')?{qualifier:name,name:ident()}:{name};
 }
 function summary(){
  const round=Boolean(word('round'));
  if(round)need('(');
  const fn=need('word').value;
  if(!aggregates.has(fn))invalid();
  need('(');
  const unique=Boolean(word('distinct'));
  const all=!unique&&Boolean(word('all'));
  let column,argument;
  if(take('*')){
   if(fn!=='count'||unique||all)invalid();
   argument='*';
  }else if(fn==='count'&&take('integer','1')){
   argument=bind('1','integer');
  }else column=field();
  need(')');
  let scale;
  if(round){
   need(',');
   const digits=need('integer').value;
   if(!/^[0-2]$/.test(digits))invalid();
   scale=bind(digits,'integer');
   need(')');
  }
  columns.push(alias(round?'round':fn));
  expressions.push({fn,unique,column,argument,scale});
 }
 need('word','select');
 // DISTINCT on the sole output row is a no-op, unlike DISTINCT inside COUNT.
 if(!word('distinct'))word('all');
 do{
  if(expressions.length>=6)invalid();
  summary();
 }while(take(','));
 need('word','from');
 const relation=ident();
 if(!Object.hasOwn(aggregateTypes,relation))invalid();
 const fields=aggregateTypes[relation],qualifier=alias(relation);
 function resolve(ref){
  if(ref.qualifier!==undefined&&ref.qualifier!==qualifier||!Object.hasOwn(fields,ref.name))invalid();
  return {sql:'"'+ref.name+'"',type:fields[ref.name]};
 }
 const projection=expressions.map(({fn,unique,column,argument,scale})=>{
  const value=column?resolve(column):null;
  if(value?.type==='text'&&fn!=='count')invalid();
  const call=fn+'('+(unique?'DISTINCT ':'')+(value?.sql??argument)+')';
  types.push(fn==='count'?'integer':'numeric');
  return scale?'round('+call+', '+scale+')':call;
 }).join(', ');
 function operand(){
  const str=take('text');
  if(str)return {sql:bind(str.value,'text'),string:true};
  const sign=take('-')?'-':take('+')?'+':'';
  const num=take('integer');
  if(num)return {sql:bind(sign+num.value,'numeric'),string:false};
  if(sign)syntax();
  const value=resolve(field());
  return {sql:value.sql,string:value.type==='text',column:true};
 }
 function condition(depth){
  if(depth>6)invalid();
  if(take('(')){
   const sql=filter(depth+1);need(')');return '('+sql+')';
  }
  const lhs=operand();
  if(word('is')){
   if(!lhs.column)invalid();
   const negated=Boolean(word('not'));need('word','null');
   return lhs.sql+(negated?' IS NOT NULL':' IS NULL');
  }
  const op=(take('=')??need('comparison')).value;
  const rhs=operand();
  if(Boolean(lhs.column)===Boolean(rhs.column)||lhs.string!==rhs.string)invalid();
  return lhs.sql+' '+op+' '+rhs.sql;
 }
 function filter(depth){
  let sql=condition(depth);
  while(true){
   if(word('and'))sql+=' AND '+condition(depth);
   else if(word('or'))sql+=' OR '+condition(depth);
   else return sql;
  }
 }
 const where=word('where')?filter(0):'';
 take(';');
 if(i!==tokens.length)invalid();
 return {module10:true,relation,projection,columns,types,params,where};
}
