import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {postgresqlTypes} from '../content/level-1/postgresql-types.mjs';
import {POSTGRES_IMAGE} from '../server/sql/runner.mjs';

// Test-only proof for the static lesson. No learner input, host PostgreSQL,
// network access, published port, persistent storage or SQL API calls.
const ids=['prepare','create-table','seed','verify'];
const columns=['client_id','branch_no','visit_count','balance_minor','monthly_fee','risk_score',
 'display_name','status_code','opted_in','joined_on','reminder_at','appointment_local','opened_at'];
const pgTypes=['uuid','smallint','integer','bigint','numeric','double precision','text',
 'character varying','boolean','date','time without time zone','timestamp without time zone',
 'timestamp with time zone'];
const fixtureDDL=[
 'CREATE TABLE public.client_profiles_demo (',
 'client_id uuid PRIMARY KEY, branch_no smallint NOT NULL, visit_count integer NOT NULL,',
 'balance_minor bigint NOT NULL, monthly_fee numeric(8,2) NOT NULL, risk_score double precision NOT NULL,',
 'display_name text NOT NULL, status_code varchar(4) NOT NULL, opted_in boolean,',
 'joined_on date NOT NULL, reminder_at time NOT NULL, appointment_local timestamp NOT NULL, opened_at timestamptz NOT NULL',
 ');'
].join(' ');
const fixtureSeed=[
 'INSERT INTO public.client_profiles_demo ('+columns.join(', ')+') VALUES',
 "('00000000-0000-4000-8000-000000000101', 1, 120, 25000, 12.50, 0.1, 'Aida', 'OPEN', TRUE, '2024-02-29', '09:30:00', '2024-03-01 09:30:00', '2024-03-01 09:30:00+05:00'),",
 "('00000000-0000-4000-8000-000000000102', 2, 0, 0, 0.00, 0.25, 'Dana', 'HOLD', FALSE, '2024-03-01', '12:00:00', '2024-03-01 12:00:00', '2024-03-01 04:30:00+00'),",
 "('00000000-0000-4000-8000-000000000103', 3, 1, 10000, 19.95, 0.875, 'Miras', 'OPEN', NULL, '2024-03-02', '08:15:00', '2024-03-02 08:15:00', '2024-03-02 00:00:00+00');"
].join(' ');
const arithmetic="SELECT (0.1::numeric + 0.2::numeric) = 0.3::numeric AS exact_match,\n"+
 "       (0.1::double precision + 0.2::double precision) = 0.3::double precision AS float_match;";
const NULL='SQL_NULL';
const fld=s=>/[,"\n\r]/.test(s)?'"'+s.replaceAll('"','""')+'"':s;
const csv=row=>row.map(v=>v===null?NULL:v===true?'t':v===false?'f':fld(String(v))).join(',');
const space=s=>s.trim().replace(/\s+/g,' ');
function checkedWorkshop(){
 const workshop=postgresqlTypes.workshop;
 const selected=workshop.steps.filter(step=>ids.includes(step.id));
 assert.deepEqual(selected.map(s=>s.id),ids);
 const code=Object.fromEntries(selected.map(s=>[s.id,s.code]));
 assert.equal(space(code.prepare),"SET TIME ZONE 'UTC';");
 assert.equal(space(code['create-table']),fixtureDDL);
 assert.equal(space(code.seed),fixtureSeed);
 assert.equal(space(code.verify),
  'SELECT '+columns.join(', ')+' FROM public.client_profiles_demo ORDER BY branch_no;');
 assert.equal(workshop.verificationQuery,code.verify);

 assert.deepEqual(workshop.columns,columns);
 for(const [i,row] of workshop.expectedRows.entries()){
  assert.equal(row.length,columns.length);
  assert.equal(row[0],'00000000-0000-4000-8000-000000000'+(101+i));
  assert.equal(row[1],i+1);
 }
 assert.equal(workshop.expectedRows.length,3);
 assert.ok(workshop.expectedRows.some(r=>r[8]===false));
 assert.ok(workshop.expectedRows.some(r=>r[8]===null));
 assert.ok(workshop.expectedRows.every(r=>/^\d+\.\d{2}$/.test(r[4])));
 assert.equal(workshop.expectedRows[0][12],'2024-03-01 04:30:00+00');
 assert.equal(workshop.expectedRows[0][12],workshop.expectedRows[1][12]);
 assert.notEqual(workshop.expectedRows[0][11],workshop.expectedRows[1][11]);
 return {code,expected:workshop.expectedRows};
}
test('PostgreSQL types workshop uses a fixed lesson, explicit UTC and typed expected fixture',()=>{
 checkedWorkshop();
});

const script=[
 'set -eu',
 'umask 077',
 'export PGDATA=/var/lib/postgresql/lab PGHOST=/tmp/lab-socket LC_ALL=C.UTF-8',
 'mkdir -p "$PGHOST"',
 'initdb --username=workshop_owner --auth-local=trust --auth-host=reject --locale=C --encoding=UTF8 --no-sync >/dev/null',
 'pg_ctl -w -t 5 -l /tmp/postgres.log -o "-c listen_addresses=\'\' -c unix_socket_directories=$PGHOST -c shared_buffers=16MB -c max_connections=5 -c fsync=off" start >/dev/null',
 "trap 'pg_ctl -m immediate -W stop >/dev/null 2>&1 || true' EXIT",
 'psql -X -q --csv --no-password -v ON_ERROR_STOP=1 -U workshop_owner -d postgres'
].join('\n');

test('PostgreSQL 18 workshop verifies exact types, decimal vs float, SQL NULL, and UTC display',
 {skip:process.env.CHECK_POSTGRES_SQL!=='1',timeout:25000},()=>{
 const {code,expected}=checkedWorkshop();
 const metadata='SELECT '+columns.map(c=>'pg_typeof('+c+') AS '+c).join(', ')+
  ' FROM public.client_profiles_demo LIMIT 1;';
 const input=[
  '\\pset null '+NULL,
  'CREATE DATABASE banking_db;',
  '\\c banking_db',
  code.prepare,
  'SHOW TimeZone;',
  "SELECT current_setting('server_version_num')::integer / 10000 AS major_version;",
  code['create-table'],
  code.seed,
  code.verify,
  metadata,
  "SELECT numeric_precision, numeric_scale FROM information_schema.columns WHERE table_schema='public' AND table_name='client_profiles_demo' AND column_name='monthly_fee';",
  arithmetic,
  'SELECT count(*) FROM public.client_profiles_demo WHERE opted_in IS NULL;',
  ''
 ].join('\n');
 const name='javacore-pg-types-'+randomUUID();
 const args=['run','--rm','--pull=never','--name',name,'-i','--init','--network=none','--read-only',
  '--cap-drop=ALL','--security-opt=no-new-privileges','--user=999:999',
  '--memory=256m','--memory-swap=256m','--cpus=1','--pids-limit=32','--shm-size=16m','--log-driver=none',
  '--tmpfs','/var/lib/postgresql:rw,nosuid,nodev,noexec,size=96m,mode=1777',
  '--tmpfs','/tmp:rw,nosuid,nodev,noexec,size=8m,mode=1777',
  '--entrypoint','/usr/bin/timeout',POSTGRES_IMAGE,'-k','2','12','/bin/sh','-c',script];
 const result=spawnSync('docker',args,{input,encoding:'utf8',windowsHide:true,timeout:17000,
  killSignal:'SIGKILL',maxBuffer:32768});
 if(result.error||result.status!==0){
  spawnSync('docker',['rm','-f',name],{windowsHide:true,stdio:'ignore',timeout:2500});
 }
 assert.equal(result.error?.code,undefined,'Docker workshop execution failed');
 assert.equal(result.status,0,'PostgreSQL workshop failed: '+(result.stderr??'').slice(0,1024));
 assert.deepEqual(result.stdout.trim().split(/\r?\n/),[
  'TimeZone','UTC','major_version','18',
  csv(columns),...expected.map(csv),
  csv(columns),csv(pgTypes),
  'numeric_precision,numeric_scale','8,2',
  'exact_match,float_match','t,f',
  'count',String(expected.filter(r=>r[8]===null).length)
 ]);
});
