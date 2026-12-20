// Fixed classroom scenarios, not a SQL interpreter. Inputs are synthetic tuples only.
// Fresh copies keep examples, predictions and retries independent of learner state.
export const columns={
 clients:['client_id','name','city'],
 accounts:['account_id','client_id','state','balance'],
 ops:['op_id','account_id','d','delta'],
 presets:['client_id','code','title','pinned'],
};

export function snapshot(key='F'){
 if(key==='G')return {
  clients:[[31,'Roza','Oral'],[32,'Roza','Oral']],
  accounts:[[801,31,'active',0],[802,31,'active',0],[803,32,'active',0]],
  ops:[[91,801,'2026-05-01',600],[92,801,'2026-05-03',-200],[93,801,'2026-05-03',-400],
       [94,802,'2026-05-04',100],[95,802,'2026-05-05',-100]],
  presets:[],
 };
 if(key!=='F')throw new RangeError('Unknown training snapshot');
 return {
  clients:[[11,'Aida','Almaty'],[12,'Aida','Taraz']],
  accounts:[[501,11,'active',0],[502,11,'active',8000],[503,12,'pending',0],[504,12,'active',0]],
  ops:[[41,501,'2026-04-01',2000],[42,501,'2026-04-02',-500],
       [43,501,'2026-04-02',-1500],[44,502,'2026-04-03',8000]],
  presets:[[11,'week','Seven',true],[11,'month','April',false],[12,'month','Spring',false]],
 };
}

export const freshFor=id=>snapshot(id==='m16-archive'?'G':'F');
export const eligible=(row,account,owner,from)=>row[0]===account&&row[1]===owner&&row[2]===from&&
 (from!=='active'||row[3]===0);
export const profileMatches=(row,client,city)=>row[0]===client&&row[2]===city;
export const removable=row=>row[0]===12&&row[1]==='month'&&row[3]===false;

// The owner check is independent of the account state. ISO calendar dates sort lexically.
export function readStatement(state,owner,account){
 if(!state.accounts.some(([id,client])=>id===account&&client===owner))return [];
 return state.ops.filter(r=>r[1]===account)
  .sort((a,b)=>a[2]===b[2]?b[0]-a[0]:a[2]>b[2]?-1:1)
  .map(([id,,date,delta])=>[id,date,delta]);
}

// Private data-level oracle for the ten named routes. No expression or SQL parameter.
// A step reports the projected rows, not a mutable reference to the current table.
export function runScenario(id,seed=freshFor(id),reverseBatch=false){
 const after=structuredClone(seed),steps=[];
 const record=(command,fields,rows)=>steps.push({command,columns:[...fields],rows:structuredClone(rows),
  count:rows.length,order:command==='SELECT'?'exact':'any'});
 const failure=error=>({error,after:structuredClone(seed),steps:[]});
 const clientExists=key=>after.clients.some(row=>row[0]===key);
 function editCity(client,oldCity,newCity){
  const matches=after.clients.filter(row=>profileMatches(row,client,oldCity));
  for(const row of matches)row[2]=newCity;
  record('UPDATE',['client_id','city'],matches.map(([key,,city])=>[key,city]));
 }
 function addAccounts(pairs){
  if(pairs.some(([,owner])=>!clientExists(owner)))return 'unknown-client';
  if(pairs.some(([key])=>after.accounts.some(r=>r[0]===key)))return 'duplicate-key';
  const rows=pairs.map(([key,owner])=>[key,owner,'pending',0]);
  after.accounts.push(...rows);
  record('INSERT',columns.accounts,rows);
 }
 function transition(account,owner,from,to,fields){
  const matches=after.accounts.filter(row=>eligible(row,account,owner,from));
  for(const row of matches)row[2]=to;
  record('UPDATE',fields,matches.map(row=>fields.map(field=>row[columns.accounts.indexOf(field)])));
 }
 function history(owner,account){
  record('SELECT',['op_id','d','delta'],readStatement(after,owner,account));
 }
 switch(id){
  case 'm16-register':{
   if(clientExists(15))return failure('duplicate-key');
   const row=[15,'Mira','Oral'];
   after.clients.push(row);record('INSERT',columns.clients,[row]);break;
  }
  case 'm16-batch':{
   const pairs=[[507,12],[508,11]];
   const error=addAccounts(reverseBatch?pairs.reverse():pairs);
   if(error)return failure(error);
   break;
  }
  case 'm16-city':
   editCity(12,'Taraz','Shymkent');break;
  case 'm16-activation':
   for(let attempt=0;attempt<2;attempt++)transition(503,12,'pending','active',['account_id','state']);
   break;
  case 'm16-close-debug':
   transition(501,11,'active','closed',['account_id','client_id','state']);break;
  case 'm16-preset-delete':{
   const removed=after.presets.filter(removable);
   after.presets=after.presets.filter(row=>!removable(row));
   record('DELETE',['client_id','code','title'],removed.map(row=>row.slice(0,3)));break;
  }
  case 'm16-skip':
  case 'm16-upsert':{
   if(!clientExists(11)||!clientExists(12))return failure('unknown-client');
   const rename=id==='m16-upsert',title=rename?'Review':'Digest',processed=[];
   for(const client of [11,12]){
    const old=after.presets.find(row=>row[0]===client&&row[1]==='week');
    if(old){
     if(!rename)continue;
     old[2]=title;processed.push(old);
    }else{
     const added=[client,'week',title,false];
     after.presets.push(added);processed.push(added);
    }
   }
   record('INSERT',columns.presets,processed);break;
  }
  case 'm16-lifecycle':{
   if(clientExists(21)||after.accounts.some(r=>r[0]===701))return failure('duplicate-key');
   after.clients.push([21,'Ali','Kokshetau']);
   record('INSERT',['client_id','city'],[[21,'Kokshetau']]);
   editCity(21,'Kokshetau','Aktobe');
   addAccounts([[701,21]]);
   transition(701,21,'pending','active',['account_id','state']);
   transition(701,21,'active','closed',['account_id','state']);
   history(21,701);
   record('SELECT',columns.accounts,after.accounts.filter(([k,owner])=>k===701&&owner===21));
   break;
  }
  case 'm16-archive':
   transition(801,31,'active','closed',columns.accounts);history(31,801);break;
  default:throw new RangeError('Unknown training scenario');
 }
 return {steps,after};
}
