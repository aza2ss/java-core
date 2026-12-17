// Fictional export rows; all timestamps are UTC wall times without a time-zone type.
export const operationsRows=Object.freeze([
 [207,'DANA',null,'X-109',-2.555,1000,'2026-11-30 23:59:59'],
 [201,'  AiDA ',' Web ','AB-100',12.345,-1,'2026-11-01 00:00:00'],
 [209,'','',null,null,null,'2026-11-15 12:15:00'],
 [203,null,'   ','B-2',-1.295,0,'2026-10-31 23:59:59'],
 [204,' miras','ATM','C---03',5,1000.001,'2026-12-01 00:00:00'],
 [206,'MIRAS ','', '',-0.004,999.999,'2025-11-06 10:30:00'],
 [208,'Nura',' Mobile','Z9',0.005,5,null],
 [202,' aidA','POS','AB-100',-10.445,-0.001,'2026-11-02 09:00:00']
].map(Object.freeze));

export const operationsFixture=Object.freeze({
 name:'operations',
 columns:Object.freeze(['id','client_name','channel','reference','amount','balance','posted_at']),
 rows:operationsRows,
});

export const operationTaskIds=Object.freeze(['pg-fn-name-key','pg-fn-label','pg-fn-reference','pg-fn-money','pg-fn-balance',
 'pg-fn-debug','pg-fn-month','pg-fn-extract','pg-fn-ledger']);
const columns=[
 ['id','name_key'],['id','receipt_label'],['id','short_ref'],['id','rounded','lower_bound','upper_bound'],
 ['id','balance_class'],['id','channel_name'],['id','month_start'],['id','month_number'],
 ['id','day_key','name_key','magnitude']
];
export const operationTaskColumns=Object.freeze(Object.fromEntries(operationTaskIds.map((id,i)=>[id,Object.freeze(columns[i])])));
const nullable=(value,transform)=>value===null?null:transform(value);
const cents=value=>{
 const mills=Math.round(Math.abs(value)*1000);
 return Math.sign(value)*Math.floor((mills+5)/10)/100;
};
const nameKey=name=>nullable(name,n=>n.trim().toLowerCase());
const derive=[
 ([id,name])=>[id,nameKey(name)],
 ([id,,,ref])=>[id,'Ref: '+(ref??'')],
 ([id,,,ref])=>[id,nullable(ref,s=>s.replaceAll('-','').slice(0,3))],
 ([id,,,,amount])=>[id,nullable(amount,cents),nullable(amount,Math.floor),nullable(amount,Math.ceil)],
 ([id,,,,,balance])=>[id,balance===null?'missing':balance<0?'overdrawn':balance>=1000?'high':'regular'],
 ([id,,channel])=>[id,channel?.trim()||'unknown'],
 ([id,,,,,,stamp])=>[id,nullable(stamp,s=>s.slice(0,7)+'-01')],
 ([id,,,,,,stamp])=>[id,nullable(stamp,s=>Number(s.slice(5,7)))],
 ([id,name,,,amount,,stamp])=>[id,stamp.slice(0,10),nameKey(name)||'unknown',nullable(amount,v=>Math.abs(cents(v)))]
];
export function operationOutput(taskId,rows=operationsRows){
 const index=operationTaskIds.indexOf(taskId);
 if(index<0)throw TypeError('Unknown operations exercise');
 const source=index===8?rows.filter((row)=>row[6]!==null&&row[6]>='2026-11-01 00:00:00'&&row[6]<'2026-12-01 00:00:00'):rows;
 return source.map(derive[index]);
}
