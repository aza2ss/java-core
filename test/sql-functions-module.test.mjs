import assert from 'node:assert/strict';
import test from 'node:test';
import * as parser from '../server/sql/select.mjs';
import {createSqlRequest,sqlRequest} from '../server/sql/api.mjs';
import {sqlTasks} from '../server/sql/fixtures.mjs';

export const answers={
 'pg-fn-name-key':"SELECT id, LOWER(TRIM(client_name)) AS name_key FROM operations",
 'pg-fn-label':"SELECT id, CONCAT('Ref: ',reference) AS receipt_label FROM operations",
 'pg-fn-reference':"SELECT id, SUBSTRING(REPLACE(reference,'-',''),1,3) AS short_ref FROM operations",
 'pg-fn-money':"SELECT id, ROUND(amount,2) AS rounded, FLOOR(amount) AS lower_bound, CEIL(amount) AS upper_bound FROM operations",
 'pg-fn-balance':"SELECT id, CASE WHEN balance IS NULL THEN 'missing' WHEN balance < 0 THEN 'overdrawn' WHEN balance >= 1000 THEN 'high' ELSE 'regular' END AS balance_class FROM operations",
 'pg-fn-debug':"SELECT id, COALESCE(NULLIF(TRIM(channel),''),'unknown') AS channel_name FROM operations",
 'pg-fn-month':"SELECT id, CAST(DATE_TRUNC('month',posted_at) AS date) AS month_start FROM operations",
 'pg-fn-extract':"SELECT id, CAST(EXTRACT(MONTH FROM posted_at) AS integer) AS month_number FROM operations",
 'pg-fn-ledger':"SELECT id, CAST(posted_at AS date) AS day_key, COALESCE(NULLIF(LOWER(TRIM(client_name)),''),'unknown') AS name_key, ABS(ROUND(amount,2)) AS magnitude FROM operations WHERE posted_at >= DATE '2026-11-01' AND posted_at < DATE '2026-12-01'"
};

test('Module 07 parses finite typed read-only expressions and binds user literals',()=>{
 assert.equal(typeof parser.parseFunctions,'function','publish a typed Module 07 parser');
 for(const [name,query] of Object.entries(answers)){
  const plan=parser.parseFunctions(query);
  assert.deepEqual(plan.columns,sqlTasks[name].columns,name);
  assert.equal(plan.module07,true,name);
  assert.ok(plan.types.every(type=>['integer','numeric','text','date','timestamp'].includes(type)));
  assert.ok(!plan.projection.includes('unknown'));
 }
 const plan=parser.parseFunctions(answers['pg-fn-ledger']);
 assert.deepEqual(plan.params,['','unknown','2','2026-11-01','2026-12-01']);
 assert.match(plan.where,/::date/);
 assert.doesNotMatch(plan.where,/2026-/);
});

test('Module 07 support is task-scoped, and unimplemented native forms get a neutral non-execution response',async()=>{
 let runs=0;
 const req=createSqlRequest(async()=>{runs++;return {status:'ok',sets:[[[201,1]]]};});
 assert.deepEqual(await req({mode:'run',task:'pg-fn-extract',query:answers['pg-fn-extract']}),
  {status:'ok',columns:['id','month_number'],rows:[[201,1]],count:1});
 for(const [task,query] of [
  ['pg-filter-after-id',answers['pg-fn-name-key']],
  ['pg-fn-name-key','SELECT UPPER(client_name) FROM clients'],
  ['pg-fn-month',"SELECT id, CURRENT_DATE AS month_start FROM operations"],
  ['pg-fn-month',"SELECT id, DATE_TRUNC('year',posted_at) AS month_start FROM operations"],
  ['pg-fn-name-key','SELECT id, LOWER(amount) AS name_key FROM operations'],
 ])assert.ok(['invalid','syntax_error'].includes((await req({mode:'run',task,query})).status),task+' '+query);
 assert.equal(runs,1);
});

test('explicit PostgreSQL output types are assessed independently of identical JSON values',async()=>{
 let runs=0;
 const request=createSqlRequest(async plan=>{
  runs++;
  const assignment=Object.values(sqlTasks).find(t=>t.module07&&t.columns.includes(plan.columns[1]));
  return {status:'ok',sets:assignment.expected};
 });
 for(const [task,query] of [
  ['pg-fn-extract',answers['pg-fn-extract'].replace('CAST(EXTRACT(MONTH FROM posted_at) AS integer)','EXTRACT(MONTH FROM posted_at)')],
  ['pg-fn-month',answers['pg-fn-month'].replace("CAST(DATE_TRUNC('month',posted_at) AS date)","CAST(CAST(DATE_TRUNC('month',posted_at) AS date) AS text)")],
  ['pg-fn-ledger',answers['pg-fn-ledger'].replace('CAST(posted_at AS date)','CAST(CAST(posted_at AS date) AS text)')],
 ]){
  assert.deepEqual(await request({mode:'check',task,query}),{status:'incorrect'},task);
  assert.deepEqual(await request({mode:'check',task,query:answers[task]}),{status:'passed',count:2},task);
 }
 assert.equal(runs,3);
});

test('PostgreSQL 18 performs all Module 07 checks, including independent transfer and valid alternate expressions',{
 skip:process.env.CHECK_POSTGRES_SQL!=='1',timeout:90000
},async()=>{
 for(const [task,query] of Object.entries(answers))assert.deepEqual(await sqlRequest({mode:'check',task,query}),{status:'passed',count:2},task);
 const equivalents=[
  ['pg-fn-name-key',"SELECT id, TRIM(LOWER(client_name)) AS name_key FROM operations ORDER BY id DESC"],
  ['pg-fn-label',"SELECT id, 'Ref: ' || COALESCE(reference,'') AS receipt_label FROM operations"],
  ['pg-fn-month',"SELECT id, CAST(DATE_TRUNC('month',CAST(posted_at AS date)) AS date) AS month_start FROM operations"],
  ['pg-fn-debug',"SELECT id, CASE WHEN TRIM(channel) IS NULL OR TRIM(channel) = '' THEN 'unknown' ELSE TRIM(channel) END AS channel_name FROM operations"],
  ['pg-fn-ledger',answers['pg-fn-ledger'].replace("posted_at >= DATE '2026-11-01' AND posted_at < DATE '2026-12-01'","DATE '2026-11-01' <= posted_at AND DATE '2026-12-01' > posted_at")],
 ];
 for(const [task,query] of equivalents)assert.deepEqual(await sqlRequest({mode:'check',task,query}),{status:'passed',count:2},query);
 for(const [task,query] of [
  ['pg-fn-name-key','SELECT id, LOWER(client_name) AS name_key FROM operations'],
  ['pg-fn-label',"SELECT id, 'Ref: ' || reference AS receipt_label FROM operations"],
  ['pg-fn-balance',answers['pg-fn-balance'].replace('>= 1000','> 1000')],
  ['pg-fn-debug',"SELECT id, COALESCE(channel,'unknown') AS channel_name FROM operations"],
  ['pg-fn-ledger',answers['pg-fn-ledger'].replace("posted_at < DATE '2026-12-01'","posted_at <= DATE '2026-12-01'")],
 ])assert.deepEqual(await sqlRequest({mode:'check',task,query}),{status:'incorrect'},query);
});
