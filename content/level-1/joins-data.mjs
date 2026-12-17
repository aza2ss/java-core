// Public numbers/names are entirely fictional. These rows are shared by the
// lesson visualizer, example grader and PostgreSQL setup.
const row=(...data)=>Object.freeze(data);
export const t=value=>{const [ru,kk,en]=value.split(' | ');return {ru,kk,en};};
export const joinTypes=Object.freeze({
 customers:Object.freeze({id:'integer',name:'text',referrer_id:'integer'}),
 accounts:Object.freeze({id:'integer',customer_id:'integer',status:'text'}),
 operations:Object.freeze({id:'integer',account_id:'integer',status:'text',kind:'text'}),
 channels:Object.freeze({code:'text'}),slots:Object.freeze({code:'text'}),
});
export const publicJoinRows=Object.freeze({
 customers:Object.freeze([row(11,'Dana',null),row(12,'Miras',11),row(13,'Aida',11),row(14,'Dana',12),row(15,'Sara',null)]),
 accounts:Object.freeze([row(501,11,'open'),row(502,11,'closed'),row(503,12,'closed'),row(504,14,'open'),row(505,15,'open'),row(506,15,'open')]),
 operations:Object.freeze([row(901,501,'posted','credit'),row(902,501,'posted','credit'),row(903,501,'pending','credit'),
  row(904,502,'posted','debit'),row(905,503,'posted','credit'),row(906,504,'posted','debit'),row(907,null,'posted','credit'),
  row(908,506,'pending','debit'),row(909,504,'posted','credit')]),
 channels:Object.freeze([row('desk'),row('mobile')]),slots:Object.freeze([row('early'),row('late')]),
});
export const joinTables=Object.keys(joinTypes).map(name=>({name,columns:Object.keys(joinTypes[name]),rows:publicJoinRows[name]}));
export const joinTaskIds=Object.freeze(['pg-join-inner','pg-join-left','pg-join-right','pg-join-full','pg-join-cross','pg-join-referrers',
 'pg-join-filter-debug','pg-join-empty-accounts','pg-join-three','pg-join-bank-export']);
const outputs=[
 ['customer_id','account_id'],['customer_id','account_id'],['account_id','operation_id'],['account_id','operation_id'],['channel_code','slot_code'],
 ['customer_id','referrer_id'],['customer_id','account_id'],['account_id'],['customer_name','operation_status'],['customer_id','account_id','operation_id']
];
export const joinTaskColumns=Object.fromEntries(joinTaskIds.map((id,i)=>[id,outputs[i]]));
export function expectedJoinRows(task,fixture=publicJoinRows){
 const {customers,accounts,operations,channels,slots}=fixture;
 const owned=id=>accounts.filter(a=>a[1]===id);
 const entries=id=>operations.filter(o=>o[1]===id);
 const ownedBy=customer=>customers.find(c=>c[0]===customer);
 const withAccount=account=>accounts.some(a=>a[0]===account)?account:null;
 const operationPairs=()=>operations.map(o=>[withAccount(o[1]),o[0]]);
 const leftBy=eligible=>customers.flatMap(c=>{
  const found=owned(c[0]).filter(eligible);
  return found.length?found.map(a=>[c[0],a[0]]):[[c[0],null]];
 });
 switch(task){
  case 'pg-join-inner':return accounts.map(a=>[a[1],a[0]]);
  case 'pg-join-left':return leftBy(()=>true);
  case 'pg-join-right':return operationPairs();
  case 'pg-join-full':return [...operationPairs(),...accounts.filter(a=>!entries(a[0]).length).map(a=>[a[0],null])];
  case 'pg-join-cross':return channels.flatMap(([channel])=>slots.map(([slot])=>[channel,slot]));
  case 'pg-join-referrers':return customers.filter(c=>ownedBy(c[2])).map(c=>[c[0],c[2]]);
  case 'pg-join-filter-debug':return leftBy(a=>a[2]==='open');
  case 'pg-join-empty-accounts':return accounts.filter(a=>!entries(a[0]).length).map(a=>[a[0]]);
  case 'pg-join-three':return accounts.flatMap(a=>entries(a[0]).map(o=>[ownedBy(a[1])[1],o[2]]));
  case 'pg-join-bank-export':return customers.flatMap(([id])=>{
   const linked=owned(id);
   if(!linked.length)return [[id,null,null]];
   return linked.flatMap(a=>{
    const eligible=entries(a[0]).filter(o=>o[2]==='posted'&&o[3]==='credit');
    return eligible.length?eligible.map(o=>[id,a[0],o[0]]):[[id,a[0],null]];
   });
  });
  default:throw TypeError('Unknown join exercise');
 }
}
