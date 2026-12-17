import assert from 'node:assert/strict';
import test from 'node:test';
import {createSqlRequest,sqlRequest} from '../server/sql/api.mjs';
import {sqlCatalogue} from '../content/level-1/catalogue.mjs';
import {runPostgres,POSTGRES_IMAGE} from '../server/sql/runner.mjs';
import {spawnSync} from 'node:child_process';
import {aggregateCheckpoint,predictions} from '../content/level-1/aggregates-checkpoint.mjs';

const answers={
 'pg-agg-users':"SELECT COUNT(*) AS users FROM client_registry",
 'pg-agg-coverage':"SELECT COUNT(*) AS accounts_total, COUNT(balance) AS known FROM accounts",
 'pg-agg-purchase-range':"SELECT MIN(amount) AS low, MAX(amount) AS high FROM payments WHERE kind='purchase'",
 'pg-agg-transfer-sum':"SELECT COUNT(amount) AS known, SUM(amount) AS subtotal FROM payments WHERE kind='transfer'",
 'pg-agg-identities':"SELECT COUNT(*) AS n, COUNT(client_id) AS identified, COUNT(DISTINCT client_id) AS clients FROM payments WHERE kind='transfer'",
 'pg-agg-fix-mean':"SELECT ROUND(AVG(balance),2) AS mean_balance FROM accounts",
 'pg-agg-no-accounts':"SELECT COUNT(*) AS without_accounts FROM client_registry WHERE account_count=0",
 'pg-agg-empty':"SELECT COUNT(*) AS n, COUNT(amount) AS known, SUM(amount) AS subtotal, ROUND(AVG(amount),2) AS mean_amount, MIN(amount) AS low, MAX(amount) AS high FROM payments WHERE kind='refund'",
 'pg-agg-audit':"SELECT COUNT(*) AS n, COUNT(DISTINCT client_id) AS clients, SUM(amount) AS total, ROUND(AVG(amount),2) AS mean_amount FROM payments WHERE kind='transfer' AND amount >= 10",
};
const audit=answers['pg-agg-audit'], mean=answers['pg-agg-fix-mean'];

test('Module 10 compiles only single-table aggregate plans with filters carried as parameters',async()=>{
 const {parseAggregate}=await import('../server/sql/aggregate-select.mjs');
 const plan=parseAggregate(audit);
 assert.equal(plan.module10,true);
 assert.equal(plan.relation,'payments');
 assert.deepEqual(plan.columns,['n','clients','total','mean_amount']);
 assert.deepEqual(plan.types,['integer','integer','numeric','numeric']);
 assert.deepEqual(plan.params.slice(-2),['transfer','10']);
 assert.doesNotMatch(plan.where,/transfer|>= 10/);
 assert.doesNotMatch(plan.projection,/clients|mean_amount/);
 for(const sql of [
  'SELECT id,AVG(balance) FROM accounts','SELECT SUM(kind) FROM payments','SELECT MAX(balance) FROM payments',
  'SELECT MAX(AVG(balance)) FROM accounts','SELECT COUNT(DISTINCT *) FROM accounts',
  'SELECT COUNT(*) FROM payments p WHERE payments.id=4','SELECT COUNT(*) FROM payments WHERE SUM(amount)>5',
  'SELECT id,MAX(amount) FROM payments GROUP BY id','SELECT COUNT(*) FROM accounts JOIN payments ON accounts.id=payments.id',
  'SELECT AVG(amount) FROM payments WHERE amount >= 10.0012',
 ])assert.throws(()=>parseAggregate(sql),undefined,sql);
});

test('Aggregate syntax is task-scoped; aliases and NULL are checked before giving credit',async()=>{
 let calls=0;
 const check=createSqlRequest(async plan=>{
  calls++;assert.equal(plan.module10,true);
  return {status:'ok',sets:Array.from({length:5},()=>[[0,0,0,0,0,0]])};
 });
 for(const task of ['pg-join-inner','pg-fn-name-key',undefined]){
  const out=await check({mode:'run',task,query:audit});
  assert.ok(['invalid','syntax_error'].includes(out.status));
 }
 assert.deepEqual(await check({mode:'check',task:'pg-agg-audit',query:audit.replace('AS clients','AS wrong')}),{status:'incorrect'});
 assert.equal(calls,0);
 assert.deepEqual(await check({mode:'check',task:'pg-agg-empty',query:answers['pg-agg-empty']}),{status:'incorrect'});
 assert.equal(calls,1);
});

const native={skip:process.env.CHECK_POSTGRES_SQL!=='1',timeout:130000};
test('PostgreSQL 18: all eight worked examples and all five snapshots use exact numeric, empty and NULL semantics',native,async()=>{
 const {parseAggregate}=await import('../server/sql/aggregate-select.mjs');
 const mod=sqlCatalogue.find(e=>e.root==='sql/aggregates').module;
 for(const {id,example} of mod.lessons){
  const plan=parseAggregate(example.code);
  assert.deepEqual(plan.columns,example.columns,id);
  assert.deepEqual(await runPostgres(plan),{status:'ok',sets:[example.rows]},id);
 }
 for(const [query,rows] of [
  [mean,[[10.01],[-10.01],[null],[4.01],[null]]],
  [answers['pg-agg-empty'],[[0,0,null,null,null,null],[3,2,4.01,2.01,0,4.01],[1,0,null,null,null,null],[3,3,8.20,2.73,2.10,4],[0,0,null,null,null,null]]],
  [audit,[[2,1,24.6,12.3],[3,1,35,11.67],[0,0,null,null],[3,2,50,16.67],[0,0,null,null]]],
 ])assert.deepEqual(await runPostgres(parseAggregate(query),true),{status:'ok',sets:rows.map(row=>[row])},query);
});

test('PostgreSQL 18: nine graded summaries and alternate spellings pass, ordinary misconceptions fail',native,async()=>{
 const check=(task,query)=>sqlRequest({mode:'check',task,query});
 for(const [task,query] of [...Object.entries(answers),
  ['pg-agg-users','SELECT COUNT(1) users FROM client_registry;'],
  ['pg-agg-coverage','SELECT COUNT(a.id) accounts_total, COUNT(a.balance) known FROM accounts AS a'],
  ['pg-agg-fix-mean',mean+' WHERE balance IS NOT NULL'],
  ['pg-agg-transfer-sum',"SELECT count(*) known, sum(amount) subtotal FROM payments WHERE amount IS NOT NULL AND 'transfer' = kind"],
  ['pg-agg-audit',audit.replace("kind='transfer' AND amount >= 10","(10.00 <= amount) AND kind = 'transfer'")],
 ])assert.deepEqual(await check(task,query),{status:'passed',count:5},query);
 for(const [task,query] of [
  ['pg-agg-fix-mean',mean+' WHERE balance > 0'],
  ['pg-agg-fix-mean',mean+' WHERE balance >= 0'],
  ['pg-agg-fix-mean',mean.replace('AVG(balance)','AVG(DISTINCT balance)')],
  ['pg-agg-transfer-sum',answers['pg-agg-transfer-sum'].replace('SUM(amount)','SUM(DISTINCT amount)')],
  ['pg-agg-identities',answers['pg-agg-identities'].replace('DISTINCT ','')],
  ['pg-agg-empty',answers['pg-agg-empty'].replace('refund','unknown')],
  ['pg-agg-empty',answers['pg-agg-empty'].replace('SUM(amount)','MAX(amount)')],
  ['pg-agg-empty',answers['pg-agg-empty']+' AND amount IS NOT NULL'],
  ['pg-agg-audit',audit.replace('>=','>')],
  ['pg-agg-audit',audit+' AND client_id IS NOT NULL'],
  ['pg-agg-audit',audit.replace('COUNT(DISTINCT client_id)','MIN(client_id)')],
 ])assert.deepEqual(await check(task,query),{status:'incorrect'},query);
});

test('PostgreSQL 18: fixed independent checkpoint and prediction keys match the data given',native,()=>{
 // Fixed author-owned statements only; learner and browser input never reach this test.
 const script=[
  'set -eu','umask 077',
  'export PGDATA=/var/lib/postgresql/lab PGHOST=/tmp/lab-socket LC_ALL=C.UTF-8',
  'mkdir -p "$PGHOST"',
  'initdb --username=example_owner --auth-local=trust --auth-host=reject --locale=C --encoding=UTF8 --no-sync >/dev/null',
  'pg_ctl -w -t 5 -l /tmp/postgres.log -o "-c listen_addresses=\'\' -c unix_socket_directories=$PGHOST -c shared_buffers=16MB -c max_connections=5 -c fsync=off" start >/dev/null',
  "trap 'pg_ctl -m immediate -W stop >/dev/null 2>&1 || true' EXIT",
  'psql -X -q -At --no-password -v ON_ERROR_STOP=1 -U example_owner -d postgres'
 ].join('\n');

 const args=['run','--rm','--pull=never','-i','--init','--network=none','--read-only',
  '--cap-drop=ALL','--security-opt=no-new-privileges','--user=999:999','--memory=256m','--memory-swap=256m',
  '--cpus=1','--pids-limit=32','--shm-size=16m','--log-driver=none',
  '--tmpfs','/var/lib/postgresql:rw,nosuid,nodev,noexec,size=96m,mode=1777',
  '--tmpfs','/tmp:rw,nosuid,nodev,noexec,size=8m,mode=1777',
  '--entrypoint','/usr/bin/timeout',POSTGRES_IMAGE,'-k','2','12','/bin/sh','-c',script];

const sql=`BEGIN READ ONLY;
SELECT json_build_array(count(*),count(x),count(distinct x)) FROM (VALUES(NULL),(0),(NULL),(9),(9)) AS v(x);
SELECT DISTINCT COUNT(x) FROM (VALUES(1),(1),(2),(NULL)) AS v(x);
SELECT sum(x) FROM (VALUES(8),(8),(0),(NULL),(-1)) AS v(x) WHERE x>=0;
SELECT avg(x) FROM (VALUES(-4),(0),(10),(NULL)) AS v(x);
SELECT round(avg(x),2) FROM (VALUES(2.00),(2.01)) AS v(x);
SELECT json_build_array(count(*),count(x),max(x)) FROM (VALUES(NULL::numeric),(NULL)) AS v(x);
SELECT json_build_array(count(*),sum(x)) FROM (VALUES(1),(2)) AS v(x) WHERE x>5;
SELECT json_build_array(max(id),max(x)) FROM (VALUES(1,90),(2,90),(3,5)) AS v(id,x);
SELECT json_build_array(min(x),max(x)) FROM (VALUES(NULL),(-9),(-9),(-2)) AS v(x);
SELECT count(distinct client_id) FROM (VALUES('purchase',7),('transfer',8),('purchase',7),('purchase',NULL)) AS v(kind,client_id) WHERE kind='purchase';
SELECT count(*) FROM (SELECT min(id),max(id) FROM (VALUES(1),(2),(3),(4),(5)) AS v(id)) AS q;
SELECT count(x) FROM (VALUES(NULL),(0),(0)) AS v(x);
SELECT count(distinct x) FROM (VALUES(2),(2),(NULL),(8)) AS v(x);
SELECT avg(x) FROM (VALUES(NULL),(0),(12)) AS v(x);
SELECT coalesce(sum(x),0) FROM (VALUES(NULL::numeric)) AS v(x);
SELECT round(-10.005::numeric,2);
SELECT pg_typeof(avg(1))::text='numeric' AND pg_typeof(sum(1.01))::text='numeric' AND pg_typeof(count(*))::text='bigint';
COMMIT;`;
const result=spawnSync('docker',args,{input:sql,encoding:'utf8',windowsHide:true,timeout:17000,maxBuffer:32768});
assert.equal(result.status,0,result.stderr);
const rows=result.stdout.trim().split(/\r?\n/);
const expected=[...aggregateCheckpoint,...predictions].map(q=>JSON.parse(q.options[q.answer].en.replaceAll('NULL','null').replace('(','[').replace(')',']')));
assert.deepEqual(rows.slice(0,14).map(t=>JSON.parse(t)),expected);
assert.deepEqual(rows.slice(14),['0','-10.01','t']);
});
