import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {postgresqlIntro} from '../content/level-1/postgresql-intro.mjs';
import {POSTGRES_IMAGE} from '../server/sql/runner.mjs';

// Test-only reconstruction of the documented local workshop. DDL is fixed
// course material, is never submitted to the read-only HTTP endpoint, and
// executes only in a fresh, non-networked, disposable PostgreSQL container.
const rows=[
 [101,'Aida','Almaty'],[102,'Aida',null],[103,'Dana','Astana'],[104,'Miras','Almaty']
];
const commands={
 'create-db':'CREATE DATABASE banking_db;',
 'reconnect':'\\c banking_db',
 'create-table':'CREATE TABLE public.clients ( id integer PRIMARY KEY, name text NOT NULL, city text );',
 seed:"INSERT INTO public.clients (id, name, city) VALUES (101, 'Aida', 'Almaty'), (102, 'Aida', NULL), (103, 'Dana', 'Astana'), (104, 'Miras', 'Almaty');",
 verify:'SELECT id, name, city FROM public.clients ORDER BY id;'
};
const formatSQL=s=>s.trim().replace(/\s+/g,' ').replace(/\( +/g,'(').replace(/ +\)/g,')');
function checkedWorkshop(){
 const workshop=postgresqlIntro.workshop;
 const selected=workshop.steps.filter(step=>Object.hasOwn(commands,step.id));
 assert.deepEqual(selected.map(step=>step.id),Object.keys(commands));
 for(const {id,code} of selected)assert.equal(formatSQL(code),formatSQL(commands[id]),id);
 assert.equal(workshop.verificationQuery,selected.at(-1).code);
 assert.deepEqual(workshop.columns,['id','name','city']);
 assert.deepEqual(workshop.expectedRows,rows);
 return Object.fromEntries(selected.map(({id,code})=>[id,code]));
}

test('PostgreSQL setup workshop pins the authored, non-user SQL and expected rows',()=>{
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

test('The taught setup creates banking_db, reconnects, and produces the exact PostgreSQL 18 rows',
 {skip:process.env.CHECK_POSTGRES_SQL!=='1',timeout:25000},()=>{
 const sql=checkedWorkshop();
 const input=[
  '\\pset null SQL_NULL',
  'SELECT current_database() AS initial_database;',
  sql['create-db'],
  sql.reconnect,
  'SELECT current_database() AS active_database;',
  sql['create-table'],sql.seed,sql.verify,
  'SELECT city IS NULL AS actual_sql_null FROM public.clients WHERE id=102;',
  ''
 ].join('\n');
 const name='javacore-pg-workshop-'+randomUUID();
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
  'initial_database','postgres','active_database','banking_db','id,name,city',
  '101,Aida,Almaty','102,Aida,SQL_NULL','103,Dana,Astana','104,Miras,Almaty','actual_sql_null','t'
 ]);
});
