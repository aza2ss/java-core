import {aggregateGrammarTokens} from './select.mjs';
import {groupingTypes,groupingKeys,groupingSchemas} from './grouping-fixtures.mjs';

// Module 11: a bounded reporting grammar, never a pass-through to PostgreSQL.
// Input aliases resolve to numbered relations or projection labels. Neither
// aliases nor literal values are ever interpolated into the emitted SQL.
const {read,invalid,syntax,param}=aggregateGrammarTokens;
const aggregates=new Set(['count','sum','avg','min','max']);
const comparison=new Set(['=','<>','!=','>','<','>=','<=']);
const reserved=new Set([
 'select','distinct','all','as','from','join','inner','outer','left','right','full','cross','natural','using','on',
 'where','not','is','null','between','in','and','or','group','by','having','order','asc','desc','nulls','first','last',
 'offset','limit','fetch','union','intersect','except','filter','case','when','then','else','end','over','window',
]);
const edges=new Map([
 ['accounts.client_id','customers.id'],['orders.client_id','customers.id'],
 ['order_items.order_id','orders.id'],['order_items.product_id','products.id'],
]);
const joinKinds=Object.freeze({inner:'INNER JOIN',left:'LEFT JOIN'});
const fieldSQL=(index,name)=>'r'+index+'."'+name+'"';
const numeric=type=>type==='integer'||type==='numeric';
const compatible=(a,b)=>a.type===b.type||numeric(a.type)&&numeric(b.type);

export function parseGrouping(source){
 const stream=read(source),params=[],relations=[],joins=[],innerKeys=[];
 let i=0,bytes=0,nodes=0,hasAggregate=false;
 const take=(kind,value)=>stream[i]?.kind===kind&&(value===undefined||stream[i].value===value)?stream[i++]:undefined;
 const need=(kind,value)=>take(kind,value)??syntax();
 const word=value=>take('word',value);
 const identifier=token=>token?.kind==='quoted'||token?.kind==='word'&&!reserved.has(token.value);
 function ident(){
  if(!identifier(stream[i]))syntax();
  const name=stream[i++].value;
  if(!/^[a-zA-Z_][a-zA-Z_0-9]{0,62}$/.test(name))invalid();
  return name;
 }
 const alias=fallback=>word('as')||identifier(stream[i])?ident():fallback;
 function bind(value,type){
  bytes+=Buffer.byteLength(value);
  if(params.length>=24||bytes>1024)invalid();
  params.push(value);
  return {literal:true,type,sql:param(params.length,type)};
 }
 function field(){
  const name=ident();
  return take('.')?{qualifier:name,name:ident()}:{name};
 }
 function resolve(ref,allowMissing=false){
  const matches=relations.filter(({name,tag})=>
   (!ref.qualifier||ref.qualifier===tag)&&Object.hasOwn(groupingTypes[name],ref.name));
  if(!matches.length&&allowMissing)return null;
  if(matches.length!==1)invalid();
  const {index,name}=matches[0],type=groupingTypes[name][ref.name];
  return {index,key:name+'.'+ref.name,sql:fieldSQL(index,ref.name),type:type==='numeric(12,2)'?'numeric':type};
 }
 function addRelation(){
  const name=ident(),tag=alias(name);
  if(relations.length>=4||!Object.hasOwn(groupingTypes,name)||relations.some(r=>r.tag===tag||r.name===name))invalid();
  const index=relations.length;
  relations.push({name,tag,index});
  return index;
 }
 const startsCall=()=>stream[i]?.kind==='word'&&stream[i+1]?.kind==='(';
 function expression(){
  if(!startsCall())return field();
  const fn=need('word').value;
  if(!aggregates.has(fn))invalid();
  need('(');
  const distinct=Boolean(word('distinct')),all=!distinct&&Boolean(word('all'));
  let argument,ref;
  if(take('*')){
   if(fn!=='count'||distinct||all)invalid();
   argument='*';
  }else if(fn==='count'&&take('integer','1'))argument=bind('1','integer').sql;
  else ref=field();
  need(')');
  return {fn,distinct,argument,ref};
 }
 function compile(expr){
  if(!expr.fn)return resolve(expr);
  hasAggregate=true;
  const {fn,distinct,argument,ref}=expr;
  const value=ref?resolve(ref):null;
  if((fn==='sum'||fn==='avg')&&!numeric(value.type))invalid();
  const type=fn==='count'?'integer':fn==='sum'||fn==='avg'?'numeric':value.type;
  return {aggregate:true,type,sql:fn+'('+(distinct?'DISTINCT ':'')+(value?.sql??argument)+')'};
 }
 // Fields outside an aggregate must either be grouped or depend on a grouped PK.
 const dependent=[];
 function track(value){
  if(!value.aggregate&&!value.literal)dependent.push(value);
  return value;
 }
 function literal(){
  const text=take('text');
  if(text)return bind(text.value,'text');
  const sign=take('-')?'-':take('+')?'+':'';
  const num=take('integer');
  if(num)return bind(sign+num.value,'numeric');
  if(sign)syntax();
 }
 function operand(scope){
  const value=literal();
  if(value)return value;
  return scope==='having'?track(compile(expression())):resolve(field());
 }
 function atom(scope,depth){
  if(depth>5||++nodes>36)invalid();
  if(take('(')){
   const inner=predicate(scope,depth+1);
   need(')');
   return '('+inner+')';
  }
  const lhs=operand(scope);
  if(word('is')){
   if(lhs.literal)invalid();
   const not=word('not')?' NOT':'';
   need('word','null');
   return lhs.sql+' IS'+not+' NULL';
  }
  function typedLiteral(){
   const value=literal();
   if(!value||lhs.literal||!compatible(lhs,value))invalid();
   return value.sql;
  }
  const not=word('not')?' NOT':'';
  if(word('between')){
   const low=typedLiteral();
   need('word','and');
   return lhs.sql+not+' BETWEEN '+low+' AND '+typedLiteral();
  }
  if(word('in')){
   need('(');
   const list=[];
   do{
    if(list.length>=12)invalid();
    list.push(typedLiteral());
   }while(take(','));
   need(')');
   return lhs.sql+not+' IN ('+list.join(', ')+')';
  }
  if(not)syntax();
  const op=(take('comparison')??need('=')).value;
  const rhs=operand(scope);
  if(!comparison.has(op)||!compatible(lhs,rhs)||lhs.literal&&rhs.literal)invalid();
  if(!lhs.literal&&!rhs.literal){
   // A JOIN must link the incoming relation via a declared foreign key.
   // ON allows conjunctions only, so that key cannot become optional.
   if(!scope.join||op!=='='||lhs.index!==scope.index&&rhs.index!==scope.index||
    edges.get(lhs.key)!==rhs.key&&edges.get(rhs.key)!==lhs.key)invalid();
   scope.linked=true;
   if(scope.kind==='inner')innerKeys.push([lhs.sql,rhs.sql]);
  }
  return lhs.sql+' '+(op==='!='?'<>':op)+' '+rhs.sql;
 }
 function predicate(scope,depth=0){
  let sql=atom(scope,depth);
  while(true){
   if(word('and'))sql+=' AND '+atom(scope,depth);
   else if(!scope.join&&word('or'))sql+=' OR '+atom(scope,depth);
   else return sql;
  }
 }

 need('word','select');
 const distinct=Boolean(word('distinct')),selected=[];
 if(!distinct)word('all');
 do{
  if(selected.length>=8)invalid();
  const expr=expression();
  selected.push({expr,label:alias(expr.fn??expr.name)});
 }while(take(','));
 need('word','from');
 addRelation();
 while(stream[i]?.kind==='word'&&['join','inner','left'].includes(stream[i].value)){
  const kind=word('left')?'left':(word('inner'),'inner');
  if(kind==='left')word('outer');
  need('word','join');
  const scope={join:true,index:addRelation(),kind,linked:false};
  need('word','on');
  const on=predicate(scope);
  if(!scope.linked)invalid();
  joins.push({kind,on});
 }
 const projected=selected.map(({expr,label})=>({...track(compile(expr)),label}));
 const where=word('where')?predicate('where'):'';

 function output(ref){
  if(ref.qualifier)return null;
  const matches=projected.filter(p=>p.label===ref.name);
  if(matches.length>1)invalid();
  return matches[0];
 }
 function key(order){
  const ordinal=take('integer');
  if(ordinal){
   if(!/^\d+$/.test(ordinal.value))invalid();
   return projected[Number(ordinal.value)-1]??invalid();
  }
  if(order&&startsCall())return compile(expression());
  const ref=field();
  // PG gives input names priority for GROUP BY, output names for ORDER BY.
  if(order)return output(ref)??resolve(ref);
  return resolve(ref,true)??output(ref)??invalid();
 }
 const grouped=[];
 if(word('group')){
  need('word','by');
  do{
   const value=key(false);
   if(grouped.length>=6||value.aggregate)invalid();
   grouped.push(value.sql);
  }while(take(','));
 }
 const having=word('having')?predicate('having'):'';
 const order=[],sortKeys=[];
 if(word('order')){
  // With DISTINCT the runner projects one JSONB value; unrelated sort
  // expressions would not satisfy PostgreSQL's projection rule.
  if(distinct)invalid();
  need('word','by');
  do{
   if(order.length>=4)invalid();
   const value=track(key(true));
   const direction=word('desc')?'desc':(word('asc'),'asc');
   const nulls=word('nulls')?(word('first')?' NULLS FIRST':(need('word','last'),' NULLS LAST')):'';
   order.push(value.sql+' '+direction.toUpperCase()+nulls);
   const equivalent=sql=>sql===value.sql||innerKeys.some(pair=>pair.includes(value.sql)&&pair.includes(sql));
   if(!sortKeys.some(item=>equivalent(item.sql))){
    sortKeys.push({sql:value.sql,direction,field:projected.find(p=>equivalent(p.sql))?.label});
   }
  }while(take(','));
 }
 take(';');
 if(i!==stream.length)syntax();
 if(grouped.length||having||hasAggregate){
  for(const {index,sql} of dependent){
   if(!grouped.includes(sql)&&!groupingKeys[relations[index].name].every(k=>grouped.includes(fieldSQL(index,k))))invalid();
  }
 }
 return {module11:true,distinct,params,joins,relations:relations.map(r=>r.name),
  columns:projected.map(p=>p.label),types:projected.map(p=>p.type),projection:projected.map(p=>p.sql).join(', '),
  where,groupBy:grouped.join(', '),having,orderBy:order.join(', '),sortKeys};
}

// Only feed plans from parseGrouping; fixture names are never client options.
export function renderGroupingSource(plan,schema){
 if(!groupingSchemas.includes(schema))throw new TypeError('Unknown grouping fixture');
 function table(name,index){
  if(!Object.hasOwn(groupingTypes,name))throw new TypeError('Unknown grouping relation');
  return schema+'.'+name+' AS r'+index;
 }
 return table(plan.relations[0],0)+plan.joins.map(({kind,on},i)=>{
  if(!Object.hasOwn(joinKinds,kind))throw new TypeError('Unknown join kind');
  return ' '+joinKinds[kind]+' '+table(plan.relations[i+1],i+1)+' ON '+on;
 }).join('');
}

// In addition to exact row comparison. Never give credit for accidental order.
export function groupingOrderMatches(plan,task){
 return !task.ordered||task.keys.every(([field,direction],i)=>
  plan.sortKeys[i]?.field===field&&plan.sortKeys[i]?.direction===direction);
}
