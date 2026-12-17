import {publicSubqueryRows,subqueryTypes} from '../../content/level-1/subqueries-data.mjs';

// Only these small, fictional snapshots can be selected by the Module 12 runner.
// Each of the first four hidden changes is independent of the other three.
const sample=publicSubqueryRows;
const withBalance=(id,value)=>({...sample,accounts:sample.accounts.map(([key,owner,n])=>
 [key,owner,key===id?value:n])});
const snapshots=[
 ['lab_example',sample],
 ['lab_fraction',withBalance(107,39999)],
 ['lab_threshold',withBalance(108,100000)],
 ['lab_overlap',{...sample,sent:[...sample.sent,[1]]}],
 ['lab_equal',{...sample,accounts:sample.accounts.map(([key,owner])=>[key,owner,30000])}],
 ['lab_sparse',{
  customers:[[64,'Dara'],[21,'Arman'],[8,'Aida'],[33,'Sana'],[93,'Sana']],
  // 27000 is above the distinct-value mean (26200) but below the true mean.
  accounts:[[310,21,40000],[211,8,39999],[391,33,40001],[403,64,1200],[206,21,40000],[905,64,9000],[477,64,27000]],
  sent:[[93],[33],[null],[33]],
 }],
 ['lab_empty',{customers:[[16,'Sara'],[7,'Amir']],accounts:[],sent:[]}],
];
export const subquerySchemas=Object.freeze(snapshots.map(([schema])=>schema));

// Independent oracle: integer cross products, no floating-point AVG or SQL keys.
// Sort copies, never the lesson's data. Log nulls are not matched recipients.
function reference({customers,accounts,sent}){
 const ascending=([a],[b])=>a-b;
 const people=[...customers].sort(ascending);
 const total=accounts.reduce((sum,[,,balance])=>sum+balance,0);
 const above=accounts.filter(([,,balance])=>balance*accounts.length>total).sort(ascending);
 const known=new Set(sent.flat().filter(id=>id!==null));
 const count=(rows,id)=>rows.filter(([,owner])=>owner===id).length;
 const owners=people.filter(([id])=>count(above,id)>0);
 const mailing=new Set(known);
 for(const [,owner,balance] of accounts)if(balance>=40000)mailing.add(owner);
 const balances=above.map(([id,,value])=>[id,value]);
 return {
  'pg-sub-above-mean':balances,
  'pg-sub-owners':owners,
  'pg-sub-count':people.map(([id])=>[id,count(accounts,id)]),
  'pg-sub-unsent':people.filter(([id])=>!known.has(id)).map(([id])=>[id]),
  'pg-sub-benchmark':balances,
  'pg-sub-combine':[...mailing].map(id=>[id]).sort(ascending),
  'pg-sub-report':owners.filter(([id])=>!known.has(id)).map(([id,name])=>[id,name,count(above,id)]),
 };
}
const results=snapshots.map(([,fixture])=>reference(fixture));
const outputs={
 'pg-sub-above-mean':['id','balance'],
 'pg-sub-owners':['id','name'],
 'pg-sub-count':['id','n'],
 'pg-sub-unsent':['id'],
 'pg-sub-benchmark':['id','balance'],
 'pg-sub-combine':['customer_id'],
 'pg-sub-report':['id','name','n'],
};
export const subqueryTasks=Object.fromEntries(Object.entries(outputs).map(([id,columns])=>
 [id,{module12:true,columns,types:columns.map(name=>name==='name'?'text':'integer'),
  expected:results.map(result=>result[id])}]));

// Setup text is generated at module load, exclusively from the constant fixtures.
// No submitted identifier, value, or fragment is part of this script.
function literal(value){
 if(value===null)return 'NULL';
 if(Number.isSafeInteger(value))return String(value);
 if(typeof value!=='string'||!/^[A-Za-z]{1,24}$/.test(value))throw TypeError('Invalid sample name');
 return "'"+value+"'";
}
function define([schema,fixture]){
 let sql='CREATE SCHEMA '+schema+';\nGRANT USAGE ON SCHEMA '+schema+' TO sql_learner;\n';
 for(const name of ['customers','accounts','sent']){
  const rows=fixture[name],table=schema+'.'+name;
  const fields=Object.entries(subqueryTypes[name]);
  if(rows.length>8||rows.some(row=>row.length!==fields.length))throw TypeError('Invalid sample bounds');
  sql+='CREATE TABLE '+table+' ('+fields.map(([key,type])=>key+' '+type).join(', ')+');\n';
  if(rows.length)sql+='INSERT INTO '+table+' VALUES '+rows.map(row=>'('+row.map(literal).join(',')+')').join(',')+';\n';
  sql+='GRANT SELECT ON '+table+' TO sql_learner;\n';
 }
 return sql;
}
export const publicSubqueryFixture=define(snapshots[0]);
export const hiddenSubqueryFixture=snapshots.slice(1).map(define).join('');
