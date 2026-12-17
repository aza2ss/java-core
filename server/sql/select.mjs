// PostgreSQL subset: tokenize, parse, then emit only recognized SQL syntax. Raw
// learner query text is never passed to psql, a shell or the database.
const cols=Object.freeze({id:'integer',name:'text',city:'text'});
class SelectError extends Error { constructor(status,reason){super(status);this.status=status;this.reason=reason;} }
const invalid=reason=>{throw new SelectError('invalid',reason);};
const syntax=reason=>{throw new SelectError('syntax_error',reason);};
const wordAt=(tokens,i,value)=>tokens[i]?.kind==='word'&&tokens[i].value===value;
const hasClauseBody=(tokens,i)=>Boolean(tokens[i]&&tokens[i].kind!==';');
const startsOrderBy=(tokens,i)=>wordAt(tokens,i,'order')&&wordAt(tokens,i+1,'by')&&hasClauseBody(tokens,i+2);
function tokenize(source,projectionGrammar=false,filterGrammar=false,functionsGrammar=false,joinsGrammar=false){
 if(typeof source!=='string'||source.length>1800||!source.trim())invalid();
 const tokens=[];
 for(let i=0;i<source.length;){
  if(tokens.length===144)invalid();
  const c=source[i];
  if(/\s/.test(c)){i++;continue;}
  if(source.startsWith('--',i)){while(i<source.length&&!/[\r\n]/.test(source[i]))i++;continue;}
  if(projectionGrammar&&source.startsWith('/*',i)){
   const end=source.indexOf('*/',i+2);
   if(end<0)syntax('unclosed_comment');
   const nested=source.indexOf('/*',i+2);
   if(nested>=0&&nested<end)invalid();
   i=end+2;continue;
  }
  if(c==="'"||c==='"'){
   i++;let value='', closed=false;
   while(i<source.length){
    const next=source[i++];
    if(next===c){
     if(source[i]===c){value+=c;i++;continue;}
     closed=true;break;
    }
    if(/[\u0000-\u001f\u007f]/u.test(next))invalid();
    value+=next;
   }
   if(!closed)syntax('unclosed_quote');
   if(value.length>96)invalid();
   tokens.push({kind:c==="'"?'text':'quoted',value});continue;
  }
  if(functionsGrammar&&source.startsWith('||',i)){tokens.push({kind:'||',value:'||'});i+=2;continue;}
  if(filterGrammar){
   const comparison=/^(?:<>|!=|>=|<=|>|<)/.exec(source.slice(i));
   if(comparison){tokens.push({kind:'comparison',value:comparison[0]});i+=comparison[0].length;continue;}
  }
  if((joinsGrammar?',.()*=;+-':projectionGrammar?',()*=;+-/':',()*=;').includes(c)){tokens.push({kind:c,value:c});i++;continue;}
  const lex=functionsGrammar?/^(?:[a-zA-Z_][a-zA-Z_0-9]*|\d{1,7}(?:\.\d{1,3})?)/:
   projectionGrammar?/^(?:[a-zA-Z_][a-zA-Z_0-9]*|\d+)/:/^(?:[a-zA-Z_][a-zA-Z_0-9]*|[+-]?\d+)/;
  const match=lex.exec(source.slice(i));
  if(!match)invalid();
  const word=match[0];
  const kind=/^[+-]?\d/.test(word)?'integer':'word';
  tokens.push({kind,value:kind==='word'?word.toLowerCase():word});
  i+=word.length;
 }
 return tokens;
}

// Parameters bind as prefixed base64 transport tokens, decoded by fixed SQL.
const parameterSQL=(index,type)=>
 'convert_from(decode(substr($'+index+"::text, 2), 'base64'), 'UTF8')::"+type;
const literalSQL=name=>'"'+name+'"'; // call only after Object.hasOwn(cols, name).
export const joinGrammarTokens=Object.freeze({
 read:source=>tokenize(source,true,true,false,true),invalid,syntax,param:parameterSQL,
});
export const aggregateGrammarTokens=Object.freeze({
 read:source=>tokenize(source,true,true,true,true),invalid,syntax,param:parameterSQL,
});
export function parseSelect(source){
 const tokens=tokenize(source);
 let i=0;
 const params=[];
 const take=(kind,value)=>tokens[i]?.kind===kind&&(value===undefined||tokens[i].value===value)?tokens[i++]:undefined;
 const need=(kind,value)=>take(kind,value)??syntax();
 const ident=()=>take('quoted')??need('word');
 function field(){
  const {value}=ident();
  if(!Object.hasOwn(cols,value))invalid();
  return value;
 }
 function value(){
  let part=take('text');
  if(part)return {literal:true,type:'text',value:part.value};
  part=take('integer');
  if(part){
   const n=Number(part.value);
   if(!Number.isSafeInteger(n)||n< -2147483648||n>2147483647)invalid();
   return {literal:true,type:'integer',value:String(n)};
  }
  if(take('word','null'))return {null:true};
  const name=field();
  return {name,type:cols[name]};
 }
 function emit(v){
  if(v.null)return 'NULL';
  if(v.name)return literalSQL(v.name);
  params.push(v.value);
  // psql receives a fixed-alphabet transport token, not raw SQL text. The
  // extended-protocol parameter remains data; decode then cast inside SQL.
  return 'convert_from(decode(substr($'+params.length+"::text, 2), 'base64'), 'UTF8')::"+v.type;
 }
 function primary(depth){
  if(depth>6||params.length>24)invalid();
  if(take('(')){const group=expression(depth+1);need(')');return '('+group+')';}
  const left=value();
  if(take('word','is')){
   if(!left.name)invalid();
   const not=take('word','not')?' NOT':'';
   need('word','null');
   return '('+emit(left)+' IS'+not+' NULL)';
  }
  need('=');
  const right=value();
  if(!left.name&&!right.name||left.type&&right.type&&left.type!==right.type)invalid();
  return '('+emit(left)+' = '+emit(right)+')';
 }
 function conjunction(depth){
  let result=primary(depth);
  while(take('word','and'))result+= ' AND '+primary(depth);
  return result;
 }
 function expression(depth){
  let result=conjunction(depth);
  while(take('word','or'))result+=' OR '+conjunction(depth);
  return result;
 }
 if(!take('word','select'))invalid();
 take('word','all');
 const columns=[];
 if(take('*'))columns.push(...Object.keys(cols));
 else do{columns.push(field());if(columns.length>6)invalid();}while(take(','));
 need('word','from');
 if(ident().value!=='clients')invalid();
 const where=take('word','where')?expression(0):'';
 const order=[];
 if(take('word','order')){
  need('word','by');
  do {
   const fieldName=field();
   const dir=take('word','desc')?'DESC':(take('word','asc'),'ASC');
   order.push(literalSQL(fieldName)+' '+dir);
   if(order.length>3)invalid();
  }while(take(','));
 }
 take(';');
 if(i!==tokens.length)invalid();
 return {columns,projection:columns.map(literalSQL).join(', '),where,orderBy:order.join(', '),params};
}
export function isSelectError(error){return error instanceof SelectError;}

// Module 04: a strictly limited additional grammar for the new task IDs.
// No computed string expressions, arbitrary source names, WHERE or ORDER BY.
// Aliases are display metadata only, never SQL text.
const reservedAlias=new Set(['select','from','as','distinct','all','where','order','by','group',
 'limit','offset','having','union','join','and','or','null','true','false','asc','desc','into','on']);
export function parseProjection(source){
 const tokens=tokenize(source,true);
 let i=0, ops=0;
 const params=[];
 const take=(kind,value)=>tokens[i]?.kind===kind&&(value===undefined||tokens[i].value===value)?tokens[i++]:undefined;
 const need=(kind,value)=>take(kind,value)??syntax();
 const ident=()=>take('quoted')??need('word');
 function operand(depth){
  if(depth>6)invalid();
  if(take('(')){const expr=sum(depth+1);need(')');return expr;}
  const sign=take('+')??take('-');
  const numeral=take('integer');
  if(numeral){
   const n=Number((sign?.value??'')+numeral.value);
   if(params.length>=24||!Number.isSafeInteger(n)||n< -2147483648||n>2147483647)invalid();
   params.push(String(n));
   return {sql:parameterSQL(params.length,'integer'),type:'integer',name:'?column?'};
  }
  if(sign){
   const right=operand(depth+1);
   if(++ops>24||right.type!=='integer')invalid();
   return {sql:'('+sign.value+'('+right.sql+'))',type:'integer',name:'?column?'};
  }
  const {value}=ident();
  if(!Object.hasOwn(cols,value))invalid();
  return {sql:literalSQL(value),type:cols[value],name:value};
 }
 function combine(left,op,right){
  if(++ops>24||left.type!=='integer'||right.type!=='integer')invalid();
  return {sql:'('+left.sql+' '+op.value+' '+right.sql+')',type:'integer',name:'?column?'};
 }
 function product(depth){
  let left=operand(depth), op;
  while((op=take('*')??take('/')))left=combine(left,op,operand(depth));
  return left;
 }
 function sum(depth){
  let left=product(depth), op;
  while((op=take('+')??take('-')))left=combine(left,op,product(depth));
  return left;
 }
 function alias(fallback){
  const explicit=take('word','as');
  const token=tokens[i];
  if(!explicit&&!(token?.kind==='quoted'||token?.kind==='word'&&!reservedAlias.has(token.value)))return fallback;
  const {value}=ident();
  if(!/^[a-zA-Z_][a-zA-Z_0-9]{0,39}$/.test(value))invalid();
  return value;
 }
 if(!take('word','select'))invalid();
 const distinct=Boolean(take('word','distinct'));
 if(!distinct)take('word','all');
 const fields=[];
 if(take('*')){
  fields.push(...Object.entries(cols).map(([name,type])=>({name,type,sql:literalSQL(name)})));
 }else do{
  const expr=sum(0);
  fields.push({...expr,name:alias(expr.name)});
  if(fields.length>6)invalid();
 }while(take(','));
 need('word','from');
 if(ident().value!=='clients')invalid();
 // Description only: this still rejects the same clause before the executor.
 if(wordAt(tokens,i,'where')&&hasClauseBody(tokens,i+1)||startsOrderBy(tokens,i))invalid('unsupported_clause');
 take(';');
 if(i!==tokens.length)invalid();
 return {module04:true,distinct,columns:fields.map(f=>f.name),types:fields.map(f=>f.type),
  projection:fields.map(f=>f.sql).join(', '),params,where:'',orderBy:''};
}

// Module 05: finite typed WHERE predicates on the same three public columns.
// Every value stays a bound argument; no learner SQL is sent to PostgreSQL.
export function parseFilter(source){
 const tokens=tokenize(source,true,true);
 let i=0, predicates=0;
 const params=[];
 const take=(kind,value)=>tokens[i]?.kind===kind&&(value===undefined||tokens[i].value===value)?tokens[i++]:undefined;
 const need=(kind,value)=>take(kind,value)??syntax();
 const ident=()=>take('quoted')??need('word');
 function field(){
  const {value}=ident();
  if(!Object.hasOwn(cols,value))invalid();
  return value;
 }
 function operand(){
  if(take('word','null'))return {null:true};
  const text=take('text');
  if(text)return {type:'text',value:text.value};
  const sign=take('+')??take('-');
  const integer=sign?need('integer'):take('integer');
  if(integer){
   const value=Number((sign?.value??'')+integer.value);
   if(!Number.isSafeInteger(value)||value< -2147483648||value>2147483647)invalid();
   return {type:'integer',value:String(value)};
  }
  const name=field();
  return {name,type:cols[name]};
 }
 function compatible(left,right){
  if(left.type&&right.type&&left.type!==right.type)invalid();
 }
 function emit(value){
  if(value.null)return 'NULL';
  if(value.name)return literalSQL(value.name);
  if(params.length>=24)invalid();
  params.push(value.value);
  return parameterSQL(params.length,value.type);
 }
 function predicate(){
  if(++predicates>12)invalid();
  const left=operand();
  if(take('word','is')){
   if(!left.name)invalid();
   const negated=take('word','not')?' NOT':'';
   need('word','null');
   return '('+emit(left)+' IS'+negated+' NULL)';
  }
  const negated=take('word','not')?' NOT':'';
  if(take('word','in')){
   if(!left.name)invalid();
   need('(');
   const list=[];
   do {
    const item=operand();
    if(item.name||list.length>=12)invalid();
    compatible(left,item);
    list.push(emit(item));
   }while(take(','));
   need(')');
   return '('+emit(left)+negated+' IN ('+list.join(', ')+'))';
  }
  if(take('word','between')){
   if(!left.name)invalid();
   const low=operand();
   need('word','and');
   const high=operand();
   compatible(left,low);compatible(left,high);
   return '('+emit(left)+negated+' BETWEEN '+emit(low)+' AND '+emit(high)+')';
  }
  const pattern=take('word','like')??take('word','ilike');
  if(pattern){
   const value=operand();
   if(left.type!=='text'||!left.name||value.name)invalid();
   compatible(left,value);
   const op=pattern.value==='like'?'LIKE':'ILIKE';
   return '('+emit(left)+negated+' '+op+' '+emit(value)+')';
  }
  if(negated)syntax();
  const op=(take('comparison')??need('=')).value;
  const right=operand();
  if(!left.name&&!right.name)invalid();
  compatible(left,right);
  return '('+emit(left)+' '+(op==='!='?'<>':op)+' '+emit(right)+')';
 }
 function negation(depth){
  if(depth>6)invalid();
  if(take('word','not'))return '(NOT '+negation(depth+1)+')';
  if(take('(')){
   const group=disjunction(depth+1);
   need(')');
   return '('+group+')';
  }
  return predicate();
 }
 function conjunction(depth){
  let result=negation(depth);
  while(take('word','and'))result+=' AND '+negation(depth);
  return result;
 }
 function disjunction(depth){
  let result=conjunction(depth);
  while(take('word','or'))result+=' OR '+conjunction(depth);
  return result;
 }

 if(!take('word','select'))invalid();
 take('word','all');
 const columns=[];
 if(take('*'))columns.push(...Object.keys(cols));
 else do{columns.push(field());if(columns.length>6)invalid();}while(take(','));
 need('word','from');
 if(ident().value!=='clients')invalid();
 const where=take('word','where')?disjunction(0):'';
 if(startsOrderBy(tokens,i))invalid('unsupported_clause');
 take(';');
 if(i!==tokens.length)invalid();
 return {module05:true,columns,types:columns.map(c=>cols[c]),projection:columns.map(literalSQL).join(', '),
  params,where,orderBy:''};
}

// Module 06: typed direct column projections, bounded ORDER BY and pagination.
// Resolve labels and ordinals to source columns; never put an alias or raw
// learner expression into the canonical PostgreSQL statement.
export function parseSorting(source){
 const tokens=tokenize(source,true);
 let i=0;
 const params=[];
 const take=(kind,value)=>tokens[i]?.kind===kind&&(value===undefined||tokens[i].value===value)?tokens[i++]:undefined;
 const need=(kind,value)=>take(kind,value)??syntax();
 const ident=()=>take('quoted')??need('word');
 function sourceField(){
  const {value}=ident();
  if(!Object.hasOwn(cols,value))invalid();
  return value;
 }
 function alias(fallback){
  const explicit=take('word','as');
  const next=tokens[i];
  if(!explicit&&!(next?.kind==='quoted'||next?.kind==='word'&&!reservedAlias.has(next.value)))return fallback;
  const {value}=ident();
  if(!/^[a-zA-Z_][a-zA-Z_0-9]{0,39}$/.test(value))invalid();
  return value;
 }

 if(!take('word','select'))invalid();
 take('word','all');
 const fields=[];
 if(take('*')){
  fields.push(...Object.keys(cols).map(field=>({field,label:field})));
 }else do{
  const field=sourceField();
  fields.push({field,label:alias(field)});
  if(fields.length>6)invalid();
 }while(take(','));
 need('word','from');
 if(ident().value!=='clients')invalid();

 function sortField(){
  const ordinal=take('integer');
  if(ordinal){
   const n=Number(ordinal.value);
   if(!Number.isSafeInteger(n)||n<1||n>fields.length)invalid();
   return fields[n-1].field;
  }
  const {value}=ident();
  const projected=new Set(fields.filter(e=>e.label===value).map(e=>e.field));
  if(projected.size>1)invalid();
  if(projected.size===1)return projected.values().next().value;
  if(!Object.hasOwn(cols,value))invalid();
  return value;
 }
 const sortKeys=[];
 if(take('word','order')){
  need('word','by');
  do{
   const field=sortField();
   const direction=take('word','desc')?'DESC':(take('word','asc'),'ASC');
   const nulls=take('word','nulls')
    ?(take('word','first')?'FIRST':(need('word','last'),'LAST'))
    :direction==='ASC'?'LAST':'FIRST';
   sortKeys.push({field,direction,nulls});
   if(sortKeys.length>3)invalid();
  }while(take(','));
 }
 const page={limit:null,offset:null};
 let clause;
 while((clause=take('word','limit')??take('word','offset'))){
  if(page[clause.value]!==null)syntax();
  const grouped=Boolean(take('('));
  take('+');
  const n=Number(need('integer').value);
  if(!Number.isSafeInteger(n)||n<0||n>32)invalid();
  if(grouped)need(')');
  if(clause.value==='offset')take('word','row')??take('word','rows');
  page[clause.value]=n;
 }
 take(';');
 if(i!==tokens.length)invalid();
 const bind=value=>{
  if(value===null)return '';
  params.push(String(value));
  return parameterSQL(params.length,'integer');
 };
 return {module06:true,columns:fields.map(e=>e.label),types:fields.map(e=>cols[e.field]),
  projection:fields.map(e=>literalSQL(e.field)).join(', '),where:'',sortKeys,page,params,
  orderBy:sortKeys.map(({field,direction,nulls})=>literalSQL(field)+' '+direction+' NULLS '+nulls).join(', '),
  limitSql:bind(page.limit),offsetSql:bind(page.offset)};
}

// Module 07's single read-only synthetic table and small typed expression grammar.
// User literals are bound, and every emitted identifier/type/function is fixed here.
const functionCols=Object.freeze({id:'integer',client_name:'text',channel:'text',reference:'text',
 amount:'numeric',balance:'numeric',posted_at:'timestamp'});
const numberTypes=new Set(['integer','numeric']);
const dateTypes=new Set(['date','timestamp']);
const allowedCasts=new Set(['integer','numeric','text','date','timestamp']);
const boundedCalls=Object.freeze({
 lower:['LOWER',1,1],upper:['UPPER',1,1],length:['LENGTH',1,1],trim:['TRIM',1,1],
 replace:['REPLACE',3,3],substring:['SUBSTRING',3,3],concat:['CONCAT',2,4],
 round:['ROUND',1,2],abs:['ABS',1,1],floor:['FLOOR',1,1],ceil:['CEIL',1,1],
 coalesce:['COALESCE',2,4],nullif:['NULLIF',2,2],date_trunc:['DATE_TRUNC',2,2],
});
export function parseFunctions(source){
 const tokens=tokenize(source,true,true,true),params=[];
 let i=0,nodes=0,predicates=0;
 const take=(kind,value)=>tokens[i]?.kind===kind&&(value===undefined||tokens[i].value===value)?tokens[i++]:undefined;
 const need=(kind,value)=>take(kind,value)??syntax();
 const fixed=(sql,type,label=null)=>({sql,type,label});
 function bind(value,type){
  if(params.length>=24)invalid();
  params.push(value);
  return {...fixed(parameterSQL(params.length,type),type),literal:value};
 }
 const textCompatible=arg=>arg.type==='text'||arg.type==='null';
 const numCompatible=arg=>numberTypes.has(arg.type)||arg.type==='null';
 const bounds=(arg,a,b)=>arg.type==='integer'&&typeof arg.literal==='string'&&Number(arg.literal)>=a&&Number(arg.literal)<=b;
 function common(args){
  const distinct=new Set(args.map(a=>a.type).filter(t=>t!=='null'));
  if(!distinct.size)return 'text';
  if(distinct.size===1)return distinct.values().next().value;
  if([...distinct].every(t=>numberTypes.has(t)))return 'numeric';
  if([...distinct].every(t=>dateTypes.has(t)))return 'timestamp';
  return invalid();
 }
 function numericAtom(){
  const sign=take('-')?'-':take('+')?'+':'';
  const token=sign?need('integer'):take('integer');
  if(!token)return null;
  const raw=sign+token.value;
  const value=Number(raw);
  if(!Number.isFinite(value)||Math.abs(value)>1_000_000)invalid();
  return bind(raw,raw.includes('.')?'numeric':'integer');
 }
 function unary(depth){
  if(depth>6||++nodes>80)invalid();
  if(take('(')){
   const value=expr(depth+1);need(')');
   return {...value,sql:'('+value.sql+')',label:null};
  }
  const num=numericAtom();if(num)return num;
  const str=take('text');if(str)return bind(str.value,'text');
  if(take('word','null'))return fixed('NULL','null');
  if(take('word','date')){
   const value=need('text').value,m=/^(20\d\d)-(\d\d)-(\d\d)$/.exec(value);
   if(!m)invalid();
   const [,y,month,d]=m.map(Number),candidate=new Date(Date.UTC(y,month-1,d));
   if(candidate.getUTCFullYear()!==y||candidate.getUTCMonth()!==month-1||candidate.getUTCDate()!==d)invalid();
   return bind(value,'date');
  }
  if(take('word','cast')){
   need('(');const value=expr(depth+1);need('word','as');const type=need('word').value;need(')');
   if(!allowedCasts.has(type)||!(type===value.type||value.type==='null'||type==='text'||
    numberTypes.has(type)&&numberTypes.has(value.type)||dateTypes.has(type)&&dateTypes.has(value.type)))invalid();
   return fixed('CAST('+value.sql+' AS '+type+')',type);
  }
  if(take('word','case')){
   const pieces=[],values=[];
   do{
    need('word','when');const test=conditions(depth+1);need('word','then');const value=expr(depth+1);
    pieces.push('WHEN '+test+' THEN '+value.sql);values.push(value);
    if(values.length>4)invalid();
   }while(wordAt(tokens,i,'when'));
   need('word','else');const otherwise=expr(depth+1);values.push(otherwise);need('word','end');
   return fixed('CASE '+pieces.join(' ')+' ELSE '+otherwise.sql+' END',common(values));
  }
  if(take('word','extract')){
   need('(');const unit=need('word').value;need('word','from');const value=expr(depth+1);need(')');
   const units={year:'YEAR',month:'MONTH',day:'DAY'};
   if(!Object.hasOwn(units,unit)||!dateTypes.has(value.type))invalid();
   return fixed('EXTRACT('+units[unit]+' FROM '+value.sql+')','numeric','extract');
  }
  const name=need('word').value;
  if(Object.hasOwn(functionCols,name))return fixed(literalSQL(name),functionCols[name],name);
  if(!Object.hasOwn(boundedCalls,name))invalid();
  const [callee,min,max]=boundedCalls[name];
  need('(');const args=[];
  do{if(args.length===max)invalid();args.push(expr(depth+1));}while(take(','));
  need(')');if(args.length<min)invalid();
  let type='text';
  if(['lower','upper','trim','length','replace','concat'].includes(name)){
   if(args.some(arg=>!textCompatible(arg)))invalid();
   if(name==='length')type='integer';
  }
  if(name==='substring'){
   if(!textCompatible(args[0])||!bounds(args[1],1,96)||!bounds(args[2],0,96))invalid();
  }
  if(['round','abs','floor','ceil'].includes(name)){
   if(!numCompatible(args[0])||args[1]&&!bounds(args[1],-3,3))invalid();
   type=name==='abs'&&args[0].type==='integer'?'integer':'numeric';
   // Pin the numeric overload for exact midpoint rules and typed NULLs.
   if(type==='numeric')args[0].sql='CAST('+args[0].sql+' AS numeric)';
  }
  if(name==='coalesce'||name==='nullif')type=common(args);
  if(name==='date_trunc'){
   if(args[0].type!=='text'||!['day','month'].includes(args[0].literal)||!dateTypes.has(args[1].type))invalid();
   // The fixture's timestamps are explicitly UTC wall time without a zone.
   args[1].sql='CAST('+args[1].sql+' AS timestamp)';
   type='timestamp';
  }
  // Match PostgreSQL overloads on NULL text inputs, without relying on inference.
  if(['lower','upper','trim','length','replace','concat','substring'].includes(name)){
   for(const arg of args)if(arg.type==='null')arg.sql='CAST(NULL AS text)';
  }
  return fixed(callee+'('+args.map(a=>a.sql).join(', ')+')',type,name);
 }
 function expr(depth=0){
  let value=unary(depth),links=0;
  while(take('||')){
   const right=unary(depth);
   if(++links>4||!textCompatible(value)||!textCompatible(right))invalid();
   value=fixed('('+value.sql+' || '+right.sql+')','text');
  }
  return value;
 }
 function predicate(depth){
  if(++predicates>12)invalid();
  const a=expr(depth);
  if(take('word','is')){
   const negated=take('word','not');need('word','null');
   return a.sql+(negated?' IS NOT NULL':' IS NULL');
  }
  const mark=take('comparison')??need('='),b=expr(depth);
  if(a.type==='null'||b.type==='null')invalid();
  common([a,b]);
  return a.sql+' '+(mark.value==='!='?'<>':mark.value)+' '+b.sql;
 }
 function conditions(depth){
  const and=()=>{const pieces=[predicate(depth)];while(take('word','and'))pieces.push(predicate(depth));return '('+pieces.join(' AND ')+')';};
  const chunks=[and()];while(take('word','or'))chunks.push(and());
  return '('+chunks.join(' OR ')+')';
 }
 if(!take('word','select'))invalid();
 const fields=[];
 do{
  if(fields.length===6)invalid();
  const value=expr(),alias=take('word','as')?need('word').value:value.label;
  if(!alias||!/^[a-z][a-z0-9_]{0,29}$/.test(alias))invalid();
  fields.push({...value,label:alias});
 }while(take(','));
 need('word','from');if(need('word').value!=='operations')invalid();
 const where=take('word','where')?conditions(0):'';
 let orderBy='';
 if(take('word','order')){
  need('word','by');if(need('word').value!=='id')invalid();
  const direction=take('word','desc')?'DESC':(take('word','asc'),'ASC');
  orderBy='"id" '+direction;
 }
 take(';');if(i!==tokens.length)invalid();
 return {module07:true,columns:fields.map(v=>v.label),types:fields.map(v=>v.type==='null'?'text':v.type),
  projection:fields.map(v=>v.sql).join(', '),where,orderBy,params};
}
