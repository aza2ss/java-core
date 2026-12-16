// PostgreSQL subset: tokenize, parse, then emit only recognized SQL syntax. Raw
// learner query text is never passed to psql, a shell or the database.
const cols=Object.freeze({id:'integer',name:'text',city:'text'});
class SelectError extends Error { constructor(status){super(status);this.status=status;} }
const invalid=()=>{throw new SelectError('invalid');};
const syntax=()=>{throw new SelectError('syntax_error');};
function tokenize(source){
 if(typeof source!=='string'||source.length>1800||!source.trim())invalid();
 const tokens=[];
 for(let i=0;i<source.length;){
  if(tokens.length===144)invalid();
  const c=source[i];
  if(/\s/.test(c)){i++;continue;}
  if(source.startsWith('--',i)){while(i<source.length&&!/[\r\n]/.test(source[i]))i++;continue;}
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
   if(!closed)syntax();
   if(value.length>96)invalid();
   tokens.push({kind:c==="'"?'text':'quoted',value});continue;
  }
  if(',()*=;'.includes(c)){tokens.push({kind:c,value:c});i++;continue;}
  const match=/^(?:[a-zA-Z_][a-zA-Z_0-9]*|[+-]?\d+)/.exec(source.slice(i));
  if(!match)invalid();
  const word=match[0];
  const kind=/^[+-]?\d/.test(word)?'integer':'word';
  tokens.push({kind,value:kind==='word'?word.toLowerCase():word});
  i+=word.length;
 }
 return tokens;
}

const literalSQL=name=>'"'+name+'"'; // call only after Object.hasOwn(cols, name).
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
