import assert from 'node:assert/strict';
import test from 'node:test';
import {sqlCatalogue} from '../content/level-1/catalogue.mjs';
import {equalRows,createSqlRequest,sqlRequest} from '../server/sql/api.mjs';

const root='sql/grouping';
const solutions={
 'pg-group-balances':"SELECT client_id, COUNT(*) AS n, COUNT(balance) AS known FROM accounts GROUP BY client_id;",
 'pg-group-pairs':"SELECT month_start, status, COUNT(*) AS n FROM orders GROUP BY month_start, status;",
 'pg-group-active':"SELECT client_id, COUNT(*) AS paid_n, SUM(amount) AS total FROM orders WHERE status = 'paid' GROUP BY client_id HAVING COUNT(*) >= 2;",
 'pg-group-bank':"SELECT c.id, c.name, COUNT(a.id) AS accounts_count, SUM(a.balance) AS total_balance FROM customers AS c JOIN accounts AS a ON a.client_id = c.id GROUP BY c.id, c.name HAVING COUNT(a.id) >= 2;",
 'pg-group-none':"SELECT c.id, c.name FROM customers AS c LEFT JOIN orders AS o ON o.client_id = c.id GROUP BY c.id, c.name HAVING COUNT(o.id) = 0;",
 'pg-group-city':"SELECT c.city, SUM(o.amount) AS revenue FROM customers AS c JOIN orders AS o ON o.client_id = c.id WHERE o.status = 'paid' GROUP BY c.city;",
 'pg-group-repair':"SELECT client_id, SUM(amount) AS revenue FROM orders WHERE status = 'paid' GROUP BY client_id;",
 'pg-group-product':"SELECT i.product_id, SUM(i.line_total) AS revenue FROM order_items AS i JOIN orders AS o ON o.id = i.order_id WHERE o.status = 'paid' GROUP BY i.product_id HAVING SUM(i.line_total) > 900 ORDER BY revenue DESC, i.product_id ASC;",
 'pg-group-month':"SELECT month_start, COUNT(*) AS paid_n, SUM(amount) AS revenue FROM orders WHERE status = 'paid' GROUP BY month_start ORDER BY month_start ASC;",
};
const bank=solutions['pg-group-bank'],active=solutions['pg-group-active'],repair=solutions['pg-group-repair'];
const city=solutions['pg-group-city'],product=solutions['pg-group-product'],month=solutions['pg-group-month'];
const none=solutions['pg-group-none'];

test('Module 11 official route and task-only dispatch; no optional native exercise or changes to earlier contracts',async()=>{
 const group=sqlCatalogue.find(entry=>entry.root===root);
 assert.equal(group?.module.id,'postgresql-grouping');
 assert.deepEqual(group.module.tasks.map(t=>t.id),Object.keys(solutions));
 let calls=0;
 const api=createSqlRequest(async plan=>{calls++;assert.equal(plan.module11,true);return {status:'ok',sets:[[[103,'Azamat']]]};});
 assert.deepEqual(await api({mode:'run',task:'pg-group-none',query:none}),{status:'ok',columns:['id','name'],rows:[[103,'Azamat']],count:1});
 for(const id of [undefined,'pg-agg-users','pg-join-inner','pg-group-status']){
  const out=await api({mode:'run',task:id,query:none});
  assert.ok(['invalid','syntax_error'].includes(out.status),id);
 }
 assert.equal(calls,1);
});
const native={skip:process.env.CHECK_POSTGRES_SQL!=='1',timeout:120000};
test('Pinned PG18: all six editor examples match actual query results and the nine graded task contracts hold',native,async()=>{
 const {runPostgres}=await import('../server/sql/runner.mjs');
 const {parseGrouping}=await import('../server/sql/grouping-select.mjs');
 const {module}=sqlCatalogue.find(entry=>entry.root===root);
 for(const {id,example} of module.lessons.filter(l=>l.example.engine!=='native')){
  const plan=parseGrouping(example.code);
  assert.deepEqual(plan.columns,example.columns,id);
  const out=await runPostgres(plan);
  assert.equal(out.status,'ok',id);
  if(/ORDER BY/i.test(example.code))assert.deepEqual(out.sets[0],example.rows,id);
  else assert.ok(equalRows(out.sets[0],example.rows),id+': '+JSON.stringify(out.sets));
 }
 for(const [task,query] of Object.entries(solutions))
  assert.deepEqual(await sqlRequest({mode:'check',task,query}),{status:'passed',count:9},task);
});
test('Pinned PG18: alternate safe reports pass, and hidden variants expose both filtering and double-counted results',native,async()=>{
 const check=(task,query)=>sqlRequest({mode:'check',task,query});
 for(const [task,query] of [
  ['pg-group-none',none.replace('GROUP BY c.id, c.name HAVING COUNT(o.id) = 0','WHERE o.id IS NULL')],
  ['pg-group-bank',bank.replaceAll('COUNT(a.id)','COUNT(*)')],
  ['pg-group-active',active.replace("status = 'paid'","'paid' = status")],
  ['pg-group-city',city.replace('FROM customers AS c JOIN orders AS o','FROM orders AS o JOIN customers AS c')],
  ['pg-group-repair',"SELECT o.client_id, SUM(i.line_total) AS revenue FROM orders o JOIN order_items i ON o.id=i.order_id WHERE o.status = 'paid' GROUP BY o.client_id"],
  ['pg-group-product',product.replace('revenue DESC','SUM(i.line_total) DESC')],
  ['pg-group-month',month.replace('ORDER BY month_start ASC','ORDER BY 1')],
 ])assert.deepEqual(await check(task,query),{status:'passed',count:9},query);
 for(const [task,query] of [
  ['pg-group-bank',bank.replace('>= 2','= 2')],
  ['pg-group-active',active.replace("status = 'paid'","status <> 'cancelled'")],
  ['pg-group-none',none.replace('COUNT(o.id)','COUNT(*)')],
  ['pg-group-repair',repair.replace('SUM(amount)','SUM(DISTINCT amount)')],
  ['pg-group-product',product.replace('> 900','>= 900')],
  ['pg-group-product',product.replace(', i.product_id ASC','')],
  ['pg-group-product',product.replace('i.product_id ASC','i.product_id DESC')],
  ['pg-group-month',month.replace('ORDER BY month_start ASC','ORDER BY month_start DESC')],
 ])assert.deepEqual(await check(task,query),{status:'incorrect'},query);
});

test('Pinned PG18: native conditional aggregates give the pictured result and optional practice output',native,async()=>{
 const {spawnSync}=await import('node:child_process');
 const {POSTGRES_IMAGE}=await import('../server/sql/runner.mjs');
 const {publicGroupingFixture}=await import('../server/sql/grouping-fixtures.mjs');
 const {module}=sqlCatalogue.find(entry=>entry.root===root);
 const lesson=module.lessons.find(l=>l.manualTask);
 // Only this fixed authored example, never a task editor's learner text.
 const rendered=lesson.example.code.trim().replace(/;$/,'');
 const optional="SELECT client_id, COUNT(*) AS n, COUNT(*) FILTER (WHERE status = 'paid') AS paid_n FROM orders GROUP BY client_id";
 const caseExample="SELECT client_id, COUNT(*) AS n, SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END) AS paid_n FROM orders GROUP BY client_id";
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


 const sql='BEGIN; CREATE ROLE sql_learner;\n'+publicGroupingFixture+
  "COMMIT;\nBEGIN READ ONLY; SET search_path TO lab_example,pg_catalog;\n"+
  [rendered,optional,caseExample].map((query,i)=>
   'SELECT '+i+', json_build_array(client_id,n,paid_n) FROM ('+query+') AS example;').join('\n')+'\nCOMMIT;';
 const result=spawnSync('docker',args,{input:sql,encoding:'utf8',windowsHide:true,timeout:17000,maxBuffer:32768});
 assert.equal(result.status,0,result.stderr);
 const rows=[[],[],[]];
 for(const entry of result.stdout.trim().split(/\r?\n/)){const [i,row]=entry.split('|');rows[+i].push(JSON.parse(row));}
 assert.ok(equalRows(rows[0],lesson.example.rows));
 assert.ok(equalRows(rows[1],lesson.manualTask.expectedRows));
 assert.ok(equalRows(rows[2],lesson.manualTask.expectedRows));
});
