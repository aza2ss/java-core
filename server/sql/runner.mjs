import {spawn} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import {publicFixture,hiddenFixture,hiddenProjectionFixture,hiddenFilterFixture,publicSortingFixture,hiddenSortingFixture,publicFunctionsFixture,hiddenFunctionsFixture} from './fixtures.mjs';

import {aggregateSchemas,publicAggregateFixture,hiddenAggregateFixture} from './aggregate-fixtures.mjs';
import {subquerySchemas,publicSubqueryFixture,hiddenSubqueryFixture} from './subquery-fixtures.mjs';
import {renderSubquerySource} from './subquery-select.mjs';
import {groupingSchemas,publicGroupingFixture,hiddenGroupingFixture} from './grouping-fixtures.mjs';
import {renderGroupingSource} from './grouping-select.mjs';
import {publicJoinFixture,hiddenJoinFixture} from './join-fixtures.mjs';
import {renderJoinSource} from './join-select.mjs';

export const POSTGRES_IMAGE="docker.io/library/postgres:18@sha256:768da55bc59463b98ff61568830df30af8bd092a37cd58b96de65ce3ceb8b2a1";
const maxRows=32, maxBytes=32768;
const script=(hidden,module04,module05,module06,module07,module09,module10,module11,module12)=>`set -eu
umask 077
export PGDATA=/var/lib/postgresql/lab PGHOST=/tmp/lab-socket LC_ALL=C.UTF-8
mkdir -p "$PGHOST"
initdb -D "$PGDATA" --username=lab_owner --auth-local=trust --auth-host=reject --locale=C --encoding=UTF8 --no-sync >/dev/null
pg_ctl -w -t 5 -l /tmp/postgres.log -o "-c listen_addresses='' -c unix_socket_directories=$PGHOST -c shared_buffers=16MB -c max_connections=5 -c fsync=off -c jit=off" start >/dev/null
trap 'pg_ctl -m immediate -W stop >/dev/null 2>&1 || true' EXIT
psql -X -q --no-password -v ON_ERROR_STOP=1 -U lab_owner -d postgres <<'LAB_FIXTURES'
CREATE ROLE sql_learner LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOREPLICATION NOBYPASSRLS;
REVOKE ALL ON DATABASE postgres FROM PUBLIC;
GRANT CONNECT ON DATABASE postgres TO sql_learner;
REVOKE ALL ON SCHEMA public FROM PUBLIC;
ALTER ROLE sql_learner SET default_transaction_read_only=on;
ALTER ROLE sql_learner SET statement_timeout='750ms';
ALTER ROLE sql_learner SET lock_timeout='300ms';
ALTER ROLE sql_learner SET idle_in_transaction_session_timeout='2s';
ALTER ROLE sql_learner SET work_mem='1MB';
ALTER ROLE sql_learner SET temp_file_limit='1MB';
${module12 ? publicSubqueryFixture : module11 ? publicGroupingFixture : module10 ? publicAggregateFixture : module09 ? publicJoinFixture : module07 ? publicFunctionsFixture : module06 ? publicSortingFixture : publicFixture}${hidden ? (module12 ? hiddenSubqueryFixture : module11 ? hiddenGroupingFixture : module10 ? hiddenAggregateFixture : module09 ? hiddenJoinFixture : module07 ? hiddenFunctionsFixture : module06 ? hiddenSortingFixture : module05 ? hiddenFilterFixture : module04 ? hiddenProjectionFixture : hiddenFixture) : ""}
LAB_FIXTURES
psql -X -qAt --no-password -v ON_ERROR_STOP=1 -v VERBOSITY=sqlstate -U sql_learner -d postgres "$@"`;

function docker(args,input,wallMs){
 return new Promise(resolve=>{
  const child=spawn('docker',args,{stdio:['pipe','pipe','pipe'],windowsHide:true});
  let stopped=false, bytes=0, out=[], err=[];
  const done=code=>{
   if(stopped)return;
   stopped=true;
   clearTimeout(timer);
   resolve({code,stdout:Buffer.concat(out).toString('utf8'),stderr:Buffer.concat(err).toString('utf8')});
  };
  const stop=code=>{done(code);child.kill();};
  const timer=setTimeout(()=>stop('timeout'),wallMs);
  const add=list=>chunk=>{
   if(stopped)return;
   bytes+=chunk.length;
   if(bytes>maxBytes)stop('limit');else list.push(chunk);
  };
  child.stdout.on('data',add(out));child.stderr.on('data',add(err));
  child.on('error',()=>done('unavailable'));child.on('close',done);
  child.stdin.on('error',()=>{});child.stdin.end(input);
 });
}

const table=Object.freeze({clients:['lab_example.clients','lab_evaluation.clients'],
 operations:['lab_example.operations','lab_evaluation.operations']});
function querySQL(plan,tableName){
 const where=plan.where?' WHERE '+plan.where:'';
 const group=plan.module11&&plan.groupBy?' GROUP BY '+plan.groupBy:'';
 const having=plan.module11&&plan.having?' HAVING '+plan.having:'';
 const order=plan.orderBy?' ORDER BY '+plan.orderBy:'';
 // JSON preserves scalar values and positions. Module 04 uses JSONB
 // for DISTINCT; Module 07 also returns typed numbers and date/time values.
 const row=plan.distinct?'DISTINCT jsonb_build_array(':'json_build_array(';
 const limit=plan.limitSql||String(maxRows);
 const offset=plan.offsetSql?' OFFSET '+plan.offsetSql:'';
 return 'SELECT '+row+plan.projection+') FROM '+tableName+where+group+having+order+' LIMIT '+limit+offset;
}
const marker='LAB_ROWS';
function jobStdin(plan,check){
 const bind=plan.params.length?['\\bind '+plan.params.map((_,i)=>':b'+i).join(' '),'\\g']:null;
 const stmts=['BEGIN READ ONLY;'];
 const tables=plan.module12?subquerySchemas:plan.module11?groupingSchemas:plan.module10?aggregateSchemas.map(schema=>schema+'.'+plan.relation):plan.module09?['lab_example','lab_evaluation']:plan.module07?table.operations:table.clients;
 for(const name of check?tables:tables.slice(0,1)){
  stmts.push('\\echo '+marker);
  const sql=querySQL(plan,plan.module12?renderSubquerySource(plan,name):plan.module11?renderGroupingSource(plan,name):plan.module09?renderJoinSource(plan,name):name);
  if(bind)stmts.push(sql,...bind);
  else stmts.push(sql+';');
 }
 stmts.push('COMMIT;','');
 return stmts.join('\n');
}
function decode(stdout,plan,hidden){
 const tables=[];
 for(const line of stdout.trim().split(/\r?\n/)){
  if(line===marker){tables.push([]);continue;}
  const row=JSON.parse(line), current=tables.at(-1);
  if(!current||current.length>=maxRows||!Array.isArray(row)||row.length!==plan.columns.length||
   !row.every((value,i)=>{
    const type=plan.types?.[i]??(plan.columns[i]==='id'?'integer':'text');
    if((plan.module07||plan.module09||plan.module10||plan.module11||plan.module12)&&value===null)return true;
    if(type==='integer')return Number.isSafeInteger(value);
    if(type==='numeric')return Number.isFinite(value);
    return value===null||typeof value==='string';
   })){
   throw Error('Unexpected PostgreSQL result format');
  }
  current.push(row);
 }
 if(tables.length!==(hidden?(plan.module12?subquerySchemas.length:plan.module11?groupingSchemas.length:plan.module10?aggregateSchemas.length:2):1))throw Error('Unexpected PostgreSQL result count');
 return tables;
}

export async function runPostgres(plan,hidden=false){
 const name='javacore-pg-'+randomUUID();
 const args=['run','--rm','--pull=never','--name',name,'-i','--init','--network=none','--read-only',
  '--cap-drop=ALL','--security-opt=no-new-privileges','--user=999:999','--memory=256m','--memory-swap=256m',
  '--cpus=1','--pids-limit=32','--shm-size=16m','--log-driver=none',
  '--tmpfs','/var/lib/postgresql:rw,nosuid,nodev,noexec,size=96m,mode=1777',
  '--tmpfs','/tmp:rw,nosuid,nodev,noexec,size=8m,mode=1777',
  '--entrypoint','/usr/bin/timeout',POSTGRES_IMAGE,'-k','2','12','/bin/sh','-c',script(hidden,plan.module04,plan.module05,plan.module06,plan.module07,plan.module09,plan.module10,plan.module11,plan.module12),'sql-lab',
  ...plan.params.flatMap((value,i)=>['--set','b'+i+'=x'+Buffer.from(value,'utf8').toString('base64')])];
 const result=await docker(args,jobStdin(plan,hidden),15000);
 if(result.code==='timeout'||result.code==='limit'){
  await docker(['rm','-f',name],'',3000);
 }

 if(result.code==='timeout'||result.code===124||result.code===137||/\b57014\b/.test(result.stderr)){
  return {status:'timeout'};
 }
 // PostgreSQL reports integer overflow and division by zero without exposing
 // learner text or internal diagnostics. All other runner failures stay generic.
 if(plan.module04&&result.code!==0&&/\b220(?:03|12)\b/.test(result.stderr))return {status:'invalid'};
 if(plan.module05&&result.code!==0&&/\b22025\b/.test(result.stderr))return {status:'invalid'};
 if(plan.module07&&result.code!==0&&/\b22(?:003|007|008|023)\b/.test(result.stderr))return {status:'invalid'};
 if(result.code!==0)return {status:'unavailable'};
 try{return {status:'ok',sets:decode(result.stdout,plan,hidden)};}
 catch{return {status:'unavailable'};}
}
