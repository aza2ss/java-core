import {subqueryTypes} from '../../content/level-1/subqueries-data.mjs';
import {subquerySchemas} from './subquery-fixtures.mjs';
import {joinGrammarTokens as tokens} from './select.mjs';

// A deliberately small grammar for the three synthetic relations in Module 12.
// The common lexer already caps source length (1800) and token count (144).
// At most five SELECTs, two nested query levels, one CTE, one UNION and
// one key join per SELECT. No arbitrary SQL, dynamic names or general functions.
const reserved=new Set(('select all distinct from as with recursive join inner cross left right full outer on using '+
 'where and or not in exists is null group by order asc desc nulls first last having union intersect except '+
 'offset limit into fetch true false values').split(' '));
const compiled=new WeakMap();
const fail=tokens.invalid;
const requireValid=ok=>{if(!ok)fail();};
const isBase=name=>Object.hasOwn(subqueryTypes,name);
const same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);

function parse(source){
 const stream=tokens.read(source);
 let i=0,queries=0,nodes=0;
 const take=(kind,value)=>stream[i]?.kind===kind&&(value===undefined||stream[i].value===value)?stream[i++]:undefined;
 const word=value=>take('word',value);
 const need=(kind,value)=>take(kind,value)??tokens.syntax();
 const at=(value,offset=0)=>stream[i+offset]?.kind==='word'&&stream[i+offset].value===value;
 const identifier=()=>stream[i]?.kind==='quoted'||stream[i]?.kind==='word'&&!reserved.has(stream[i].value);
 const id=()=>{
  if(!identifier())tokens.syntax();
  const name=stream[i++].value;
  requireValid(/^[A-Za-z_][A-Za-z0-9_]{0,31}$/.test(name));
  return name;
 };
 const alias=()=>word('as')||identifier()?id():null;
 const node=()=>requireValid(++nodes<=60);
 function field(){
  node();
  const name=id();
  return take('.')?{tag:name,name:id()}:{name};
 }
 function integer(){
  const sign=take('-')?'-':(take('+'),'');
  const n=Number(sign+need('integer').value);
  requireValid(Number.isInteger(n)&&n>=-2147483648&&n<=2147483647);
  return {value:String(n)};
 }
 function scalar(depth){
  need('(');
  const query=select(depth+1);
  need(')');
  return {query};
 }
 function item(depth,exists){
  node();
  if(stream[i]?.kind==='(')return scalar(depth);
  if(exists){
   if(word('null')||take('*'))return {presence:true};
   if(stream[i]?.kind==='integer')return integer();
  }
  if((at('avg')||at('count'))&&stream[i+1]?.kind==='('){
   const fn=word('avg')?'AVG':(need('word','count'),'COUNT');
   need('(');
   const unique=Boolean(word('distinct'));
   if(!unique)word('all');
   let arg;
   if(take('*'))requireValid(fn==='COUNT'&&!unique);
   else if(fn==='COUNT'&&stream[i]?.kind==='integer')arg=integer();
   else arg=field();
   need(')');
   return {fn,unique,arg};
  }
  return field();
 }
 function operand(depth){
  if(stream[i]?.kind==='(')return scalar(depth);
  return ['integer','+','-'].includes(stream[i]?.kind)?integer():field();
 }
 function predicate(depth,parens){
  node();
  requireValid(parens<=4);
  if(stream[i]?.kind==='('&&!at('select',1)){
   i++;
   const group=conditions(depth,parens+1);
   need(')');
   return {group};
  }
  if(at('exists')||at('not')&&at('exists',1)){
   const negated=Boolean(word('not'));
   need('word','exists');need('(');
   const exists=select(depth+1,true);
   need(')');
   return {exists,negated};
  }
  const left=operand(depth);
  if(word('is')){
   const negated=Boolean(word('not'));
   need('word','null');
   return {left,negated,nullTest:true};
  }
  if(at('not')||at('in')){
   const negated=Boolean(word('not'));
   need('word','in');
   return {left,negated,membership:scalar(depth).query};
  }
  const op=(take('comparison')??need('=')).value;
  return {left,op:op==='!='?'<>':op,right:operand(depth)};
 }
 function conditions(depth,parens=0){
  const parts=[predicate(depth,parens)];
  while(word('and')){
   requireValid(parts.length<4);
   parts.push(predicate(depth,parens));
  }
  return parts;
 }
 function relation(){
  node();
  const name=id();
  return {name,tag:alias()??name};
 }
 function select(depth,exists=false){
  requireValid(depth<=2&&++queries<=5);
  need('word','select');
  const distinct=Boolean(word('distinct'));
  if(!distinct)word('all');
  const items=[];
  do{
   requireValid(items.length<3);
   items.push({expr:item(depth,exists),label:alias()});
  }while(take(','));
  need('word','from');
  const first=relation();
  let join=null;
  if(at('join')||at('left')||at('cross')||at('inner')){
   const kind=word('left')?(word('outer'),'LEFT JOIN'):word('cross')?'CROSS JOIN':(word('inner'),'JOIN');
   need('word','join');
   join={kind,second:relation()};
   if(kind!=='CROSS JOIN'){
    need('word','on');
    join.left=field();need('=');join.right=field();
   }
  }
  const where=word('where')?conditions(depth):[];
  const group=[];
  if(word('group')){
   need('word','by');
   do{requireValid(group.length<2);group.push(field());}while(take(','));
  }
  return {first,join,items,distinct,where,group};
 }
 let cte=null;
 if(word('with')){
  const name=id();
  requireValid(!isBase(name));
  need('word','as');need('(');
  cte={name,query:select(0)};
  need(')');
 }
 const main=select(0);
 let union=null;
 if(word('union')){
  requireValid(!cte);
  const all=Boolean(word('all'));
  if(!all)word('distinct');
  union={all,other:select(0)};
 }
 const order=[];
 if(word('order')){
  need('word','by');
  do{
   requireValid(order.length<3);
   const pos=take('integer');
   const key=pos?{index:Number(pos.value)-1}:field();
   const direction=word('desc')?'DESC':(word('asc'),'ASC');
   const nulls=word('nulls')?(word('first')?' NULLS FIRST':(need('word','last'),' NULLS LAST')):'';
   order.push({key,direction,nulls});
  }while(take(','));
 }
 take(';');
 if(i!==stream.length)tokens.syntax();
 return {cte,main,union,order};
}

// Compile only typed nodes into generated SQL. Learner aliases are resolved here;
// neither their spelling nor literal values are copied into the SQL string.
export function parseSubquery(source){
 const tree=parse(source),params=[];
 let nextTable=0,step=null,stepUses=0;
 function bind(value){
  requireValid(params.length<12);
  params.push(value);
  return {type:'integer',sql:tokens.param(params.length,'integer')};
 }
 function table({name,tag}){
  requireValid(nextTable<7);
  const ref='r'+nextTable++;
  if(name===step?.name){
   requireValid(++stepUses===1);
   return {tag,single:step.single,sql:'step0 AS '+ref,fields:step.columns.map(({label,type,origin},i)=>
    ({label,type,origin,ref,sql:ref+'.k'+i}))};
  }
  requireValid(isBase(name));
  return {tag,single:false,sql:'@.'+name+' AS '+ref,
   fields:Object.entries(subqueryTypes[name]).map(([label,type])=>
    ({label,type,ref,origin:name+'.'+label,sql:ref+'."'+label+'"'}))};
 }
 function lookup(key,scope){
  for(const tables of scope){
   const visible=tables.filter(t=>!key.tag||t.tag===key.tag);
   const found=visible.flatMap(t=>t.fields.filter(f=>f.label===key.name));
   if(found.length===1)return found[0];
   if(found.length||key.tag&&visible.length)fail();
  }
  fail();
 }
 function select(branch,outer=[]){
  const first=table(branch.first),local=[first],scope=[local,...outer];
  let from=first.sql,linked=null;
  if(branch.join){
   const {kind,second,left,right}=branch.join;
   const other=table(second);
   requireValid(first.tag!==other.tag);
   local.push(other);
   from+=' '+kind+' '+other.sql;
   if(kind==='CROSS JOIN'){
    // A singleton aggregate is the only permitted Cartesian factor.
    requireValid(first.single||other.single);
   }else{
    const a=lookup(left,[local]),b=lookup(right,[local]);
    const keys=new Set([a.origin,b.origin]);
    requireValid(a.ref!==b.ref&&keys.has('customers.id')&&
     (keys.has('accounts.customer_id')||keys.has('sent.customer_id')));
    if(kind==='JOIN')linked=new Set([a.sql,b.sql]);
    from+=' ON '+a.sql+' = '+b.sql;
   }
  }
  function value(expr,localOnly=false){
   if(expr.query){
    const sub=select(expr.query,scope);
    requireValid(sub.columns.length===1&&sub.single);
    return {type:sub.columns[0].type,label:sub.columns[0].label,sql:'('+sub.sql+')'};
   }
   if(expr.value!==undefined)return bind(expr.value);
   return lookup(expr,localOnly?[local]:scope);
  }
  function predicate(p){
   if(p.group)return '('+p.group.map(predicate).join(' AND ')+')';
   const not=p.negated?'NOT ':'';
   if(p.exists){
    const sub=select(p.exists,scope);
    return not+'EXISTS ('+sub.sql+')';
   }
   const a=value(p.left);
   if(p.nullTest){
    requireValid(a.ref);
    return a.sql+' IS '+not+'NULL';
   }
   if(p.membership){
    const sub=select(p.membership,scope);
    requireValid(a.ref&&sub.columns.length===1&&a.type===sub.columns[0].type);
    return a.sql+' '+not+'IN ('+sub.sql+')';
   }
   const b=value(p.right);
   requireValid((a.ref||b.ref||p.left.query||p.right.query)&&['integer','numeric'].includes(a.type)&&['integer','numeric'].includes(b.type));
   return a.sql+' '+p.op+' '+b.sql;
  }
  const group=branch.group.map(f=>lookup(f,[local]).sql);
  const aggregate=branch.items.some(({expr})=>expr.fn);
  const columns=branch.items.map(({expr,label})=>{
   let item;
   if(expr.fn){
    const arg=expr.arg?value(expr.arg,true):null;
    if(expr.fn==='AVG')requireValid(arg?.origin==='accounts.balance');
    const sql=expr.fn+'('+(expr.unique?'DISTINCT ':'')+(arg?.sql??'*')+')';
    item={sql,type:expr.fn==='AVG'?'numeric':'integer',label:expr.fn.toLowerCase()};
   }else{
    item=expr.presence?{sql:'NULL',type:'integer'}:value(expr,true);
    if(aggregate||group.length)requireValid(group.includes(item.sql));
   }
   return {...item,label:label??item.label??'value'};
  });
  requireValid(new Set(columns.map(c=>c.label)).size===columns.length);
  const output=columns.map((col,i)=>col.sql+' AS k'+i).join(', ');
  const where=branch.where.length?' WHERE '+branch.where.map(predicate).join(' AND '):'';
  const by=group.length?' GROUP BY '+group.join(', '):'';
  const sql='SELECT '+(branch.distinct?'DISTINCT ':'')+output+' FROM '+from+where+by;
  return {sql,columns,local,linked,single:!group.length&&(aggregate||!branch.join&&first.single)};
 }
 let prefix='';
 if(tree.cte){
  step={...select(tree.cte.query),name:tree.cte.name};
  prefix='WITH step0 AS ('+step.sql+') ';
 }
 const main=select(tree.main);
 requireValid(!step||stepUses===1);
 let sql=prefix+main.sql;
 if(tree.union){
  const second=select(tree.union.other);
  const left=main.columns[0],right=second.columns[0];
  const origins=new Set([left.origin,right.origin]);
  requireValid(main.columns.length===1&&second.columns.length===1&&left.type===right.type&&
   origins.has('accounts.customer_id')&&origins.has('sent.customer_id'));
  sql+=(tree.union.all?' UNION ALL ':' UNION ')+second.sql;
 }
 const columns=main.columns.map(x=>x.label),types=main.columns.map(x=>x.type);
 const sourceColumn=i=>'u.k'+i;
 const sortKeys=tree.order.map(({key,direction,nulls})=>{
  let index=key.index??(key.tag?-1:columns.indexOf(key.name));
  if(index===-1&&key.name&&!tree.union){
   const field=lookup(key,[main.local]);
   index=main.columns.findIndex(c=>c.sql===field.sql);
   if(index===-1&&!tree.main.distinct&&main.linked?.has(field.sql)){
    index=main.columns.findIndex(c=>main.linked.has(c.sql));
   }
  }
  requireValid(index>=0&&index<columns.length);
  return {index,direction,sql:sourceColumn(index)+' '+direction+nulls};
 });
 const plan={module12:true,columns,types,params,usesWith:Boolean(step),usesUnionAll:Boolean(tree.union?.all),
  projection:columns.map((_,i)=>sourceColumn(i)).join(', '),
  sortKeys,orderBy:sortKeys.map(key=>key.sql).join(', ')};
 compiled.set(plan,sql);
 return plan;
}

// Keep ordering at the outer JSON SELECT. An ORDER BY buried inside the
// derived table alone would not establish the order of the learner's rows.
export function renderSubquerySource(plan,schema){
 if(!compiled.has(plan)||!subquerySchemas.includes(schema))throw TypeError('Unknown subquery plan or fixture');
 return '('+compiled.get(plan).replaceAll('@.',schema+'.')+') AS u';
}

// All seven prompts explicitly require the first output column ascending.
// The score uses this contract and the runner's ordered results, not SQL text.
// WITH is a teaching signal; a correct alternative is not penalized.
// UNION ALL is a separate Run-only demonstration, not an assessed variant.
export function matchesSubqueryContract(plan,assignment){
 return compiled.has(plan)&&assignment?.module12===true&&!plan.usesUnionAll&&same(plan.columns,assignment.columns)&&
  same(plan.types,assignment.types)&&plan.sortKeys[0]?.index===0&&plan.sortKeys[0].direction==='ASC';
}
