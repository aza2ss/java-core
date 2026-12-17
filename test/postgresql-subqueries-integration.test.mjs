import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {createCourseRouter} from '../src/app/router.mjs';
import {makeDatabaseCourse} from '../src/components/database-course.mjs';
import {checkContentRegistry} from '../src/content/registry.mjs';
import {newLearnerState} from '../src/app/state.mjs';
import {sqlCatalogue} from '../content/level-1/catalogue.mjs';
import {postgresqlSubqueries as course} from '../content/level-1/subqueries.mjs';
import {sqlRequest,createSqlRequest} from '../server/sql/api.mjs';
import {subquerySchemas,subqueryTasks} from '../server/sql/subquery-fixtures.mjs';
import {renderSubquerySource} from '../server/sql/subquery-select.mjs';

const root='sql/subqueries',marker='pg-subqueries-v1';
const mean='(SELECT AVG(balance) FROM accounts)';
const above='SELECT id,balance FROM accounts WHERE balance > '+mean+' ORDER BY id';
const owners='SELECT c.id,c.name FROM customers c WHERE c.id IN (SELECT a.customer_id FROM accounts a WHERE a.balance>'+mean+') ORDER BY c.id';
const count='SELECT c.id,(SELECT COUNT(*) FROM accounts a WHERE a.customer_id=c.id) AS n FROM customers c ORDER BY c.id';
const unsent='SELECT c.id FROM customers c WHERE NOT EXISTS (SELECT 1 FROM sent s WHERE s.customer_id=c.id) ORDER BY c.id';
const cte='WITH threshold AS (SELECT AVG(balance) AS mean FROM accounts) SELECT a.id,a.balance FROM accounts a CROSS JOIN threshold t WHERE a.balance>t.mean ORDER BY a.id';
const combine='SELECT customer_id FROM accounts WHERE balance>=40000 UNION SELECT customer_id FROM sent WHERE customer_id IS NOT NULL ORDER BY customer_id';
const report='SELECT c.id,c.name,COUNT(a.id) n FROM customers c JOIN accounts a ON c.id=a.customer_id WHERE a.balance>'+mean+' AND c.id NOT IN (SELECT customer_id FROM sent WHERE customer_id IS NOT NULL) GROUP BY c.id,c.name ORDER BY c.id';
const queries=[above,owners,count,unsent,cte,combine,report];
const all=combine.replace(' UNION ',' UNION ALL ');
const check=(i,query=queries[i])=>({mode:'check',task:course.tasks[i].id,query});

test('12 preview: catalogue order, full registry and native module 11 to module 12 URLs',()=>{
 const entry=sqlCatalogue.find(e=>e.module===course);
 assert.ok(entry);
 assert.deepEqual([entry.order,entry.marker,entry.root],[12,marker,root]);
 assert.equal(sqlCatalogue[sqlCatalogue.indexOf(entry)-1].module.id,'postgresql-grouping');
 assert.deepEqual(checkContentRegistry(),[]);
 const routes=createCourseRouter({curriculum:[],modules:[],workbook:{},transitionTasks:()=>[]});
 assert.equal(routes.resolve('#'+root).sql.moduleId,course.id);
 assert.equal(routes.resolve('#'+root+'/lesson/'+course.lessons[0].id).view,'reading');
 assert.equal(routes.resolve('#'+root+'/task/'+course.tasks[0].id+'/transition').sql.id,course.tasks[0].id);
 assert.equal(routes.resolve('#sql/grouping/practice/transition').sql.moduleId,'postgresql-grouping');
});

test('12 preview: only learner content is exposed by the explicit static module list',()=>{
 const source=readFileSync(new URL('../server.mjs',import.meta.url),'utf8');
 for(const suffix of ['','-data','-lessons','-tasks','-checkpoint'])
  assert.ok(source.includes("'content/level-1/subqueries"+suffix+".mjs'"));
 assert.doesNotMatch(source,/['"]server\/sql\/subquery-|PRIVATE-HANDOFF/);
});

test('12 preview: fake runner receives the original parser plan and exact seven-schema grading on every exercise',async()=>{
 let expected;
 const request=createSqlRequest(async(plan,graded)=>{
  assert.equal(plan.module12,true);
  assert.equal(graded,true);
  for(const schema of subquerySchemas)assert.match(renderSubquerySource(plan,schema),new RegExp('\\b'+schema+'\\.'));
  return {status:'ok',sets:expected};
 });
 for(const [i,t] of course.tasks.entries()){
  expected=subqueryTasks[t.id].expected;
  assert.deepEqual(await request(check(i)),{status:'passed',count:7},t.id);
 }
 expected=subqueryTasks[course.tasks[4].id].expected;
 // The CTE is recommended, not a lexical requirement for this exercise.
 assert.deepEqual(await request(check(4,above)),{status:'passed',count:7});
 expected=expected.map((rows,i)=>i===0?[...rows].reverse():rows);
 assert.deepEqual(await request(check(4)),{status:'incorrect'});
 expected=expected.slice(0,6);
 assert.deepEqual(await request(check(4)),{status:'incorrect'});
});

test('12 preview: missing or wrong ORDER BY and Run-only UNION ALL never earn Check credit',async()=>{
 let calls=0;
 const preview=course.tasks[5].comparison.rows;
 const request=createSqlRequest(async(plan,graded)=>{
  calls++;
  assert.equal(plan.module12,true);
  assert.equal(graded,false);
  assert.match(renderSubquerySource(plan,subquerySchemas[0]),/UNION ALL/);
  return {status:'ok',sets:[preview]};
 });
 for(const query of [above.replace(' ORDER BY id',''),above+' DESC',above.replace('BY id','BY balance')])
  assert.deepEqual(await request(check(0,query)),{status:'incorrect'});
 assert.deepEqual(await request(check(5,all)),{status:'invalid',reason:'ungraded_union_all'});
 assert.equal(calls,0);
 assert.deepEqual(await request({mode:'run',task:course.tasks[5].id,query:all}),{
  status:'ok',columns:['customer_id'],rows:preview,count:preview.length
 });
 assert.equal(calls,1);
});

test('12 preview: localized editor scope, optional native comparison, and blank independent exercise',()=>{
 for(const [locale,index] of ['ru','kk','en'].map((l,i)=>[l,i])){
  const state=newLearnerState(),txt=o=>o[locale],ui=(...terms)=>terms[index],main={
   innerHTML:'',querySelector:()=>null,querySelectorAll:()=>[]
  };
  const view=makeDatabaseCourse({main,module:course,root,order:12,marker,document:main,
   location:{hash:'#'+root},getState:()=>state,persist:()=>{},render:()=>{},refreshRail:()=>{},
   ui,txt,inline:txt,pageIntro:(...x)=>x.join(' '),goLink:(path,label)=>'<a href="#'+path+'">'+label+'</a>'
  });
  const open=(section,id)=>{view.open({path:[root,section,id].filter(Boolean).join('/'),sql:{view:section,id}});return main.innerHTML;};
  assert.ok(open('practice').includes(course.practiceNotice[locale]));
  for(const l of course.lessons)assert.match(open('lesson',l.id),/data-sql-native-example/);
  const b4=open('task',course.tasks[5].id);
  assert.match(b4,/data-sql-subquery-editor-scope[\s\S]*UNION ALL/);
  assert.match(b4,/data-sql-subquery-comparison/);
  assert.match(b4,/data-sql-subquery-native/);
  assert.ok(b4.includes(course.nativeInstructions[locale]));
  const independent=open('task',course.tasks.at(-1).id);
  assert.match(independent,/id="sql-code"[^>]*><\/textarea>/);
  assert.doesNotMatch(independent,/data-sql-subquery-comparison/);
  assert.equal(view.done(),false);
 }
});


// Only for the release environment with its existing isolated PG18 runner.
// These are fixed authored sample SELECTs; no user input or operational data.
test('12: PostgreSQL 18 course route, seven Check cases and Run-only duplicate/NULL behavior',{
 skip:process.env.CHECK_POSTGRES_SQL!=='1',timeout:180000
},async()=>{
 for(const [i,task] of course.tasks.entries())
  assert.deepEqual(await sqlRequest(check(i)),{status:'passed',count:7},task.id);
 assert.deepEqual(await sqlRequest(check(4,above)),{status:'passed',count:7});
 const ids=course.tasks[5].comparison.rows;
 assert.deepEqual(await sqlRequest({mode:'run',task:course.tasks[5].id,query:all}),{
  status:'ok',columns:['customer_id'],rows:ids,count:ids.length
 });
 assert.deepEqual(await sqlRequest({mode:'run',task:course.tasks[3].id,
  query:'SELECT customer_id FROM sent ORDER BY customer_id'}),{
  status:'ok',columns:['customer_id'],rows:[[2],[2],[5],[null]],count:4
 });
 assert.deepEqual(await sqlRequest(check(3,
  'SELECT id FROM customers WHERE id NOT IN (SELECT customer_id FROM sent) ORDER BY id')),
 {status:'incorrect'});
});

test('12: PostgreSQL 18 independently returns all eight authored native example tables', {
 skip:process.env.CHECK_POSTGRES_SQL!=='1',timeout:30000
},async()=>{
 const {spawnSync}=await import('node:child_process');
 const {POSTGRES_IMAGE}=await import('../server/sql/runner.mjs');
 // Fixed author-provided self-contained SELECT statements only. Never editor input.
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


 const statements=course.lessons.map(l=>{
  assert.match(l.example.code,/^WITH [^;]+;$/su,l.id);
  return 'SELECT COALESCE(json_agg(row_to_json(sample)), \'[]\') FROM ('+l.example.code.trim().slice(0,-1)+') AS sample;';
 });
 const result=spawnSync('docker',args,{input:['BEGIN READ ONLY;',...statements,'COMMIT;',''].join('\n'),
  encoding:'utf8',windowsHide:true,timeout:17000,maxBuffer:32768});
 assert.equal(result.status,0,result.stderr);
 const tables=result.stdout.trim().split(/\r?\n/).map(line=>JSON.parse(line));
 assert.equal(tables.length,8);
 for(const [i,{id,example}] of course.lessons.entries()){
  assert.deepEqual(Object.keys(tables[i][0]),example.columns,id);
  assert.deepEqual(tables[i].map(row=>Object.values(row)),example.rows,id);
 }
});
test('12: actual PG18 accepts ordinary equivalent queries and catches NULL, duplication and boundary mistakes', {
 skip:process.env.CHECK_POSTGRES_SQL!=='1',timeout:75000
},async()=>{
 for(const [i,query] of [
  [0,'SELECT a.id,a.balance FROM accounts a WHERE '+mean+' < a.balance ORDER BY 1 ASC'],
  [1,'SELECT c.id,c.name FROM customers c WHERE EXISTS (SELECT 1 FROM accounts a WHERE c.id=a.customer_id AND a.balance>'+mean+') ORDER BY c.id'],
  [2,'SELECT c.id,COUNT(a.id) AS n FROM customers c LEFT JOIN accounts a ON c.id=a.customer_id GROUP BY c.id ORDER BY c.id'],
  [3,'SELECT id FROM customers WHERE id NOT IN (SELECT customer_id FROM sent WHERE customer_id IS NOT NULL) ORDER BY id'],
  [5,'SELECT DISTINCT customer_id FROM sent WHERE customer_id IS NOT NULL UNION DISTINCT SELECT customer_id FROM accounts WHERE 40000<=balance ORDER BY 1'],
  [6,'WITH qualified AS (SELECT customer_id, COUNT(*) AS n FROM accounts WHERE balance > '+mean+' GROUP BY customer_id) SELECT c.id,c.name,q.n FROM customers c JOIN qualified q ON q.customer_id=c.id WHERE NOT EXISTS (SELECT 1 FROM sent s WHERE s.customer_id=c.id) ORDER BY c.id'],
 ])assert.deepEqual(await sqlRequest(check(i,query)),{status:'passed',count:7},query);
 for(const [i,query] of [
  [0,above.replace(' > ',' >= ')],
  [1,'SELECT c.id,c.name FROM customers c JOIN accounts a ON a.customer_id=c.id WHERE a.balance>'+mean+' ORDER BY c.id'],
  [2,'SELECT c.id,(SELECT COUNT(*) FROM accounts) AS n FROM customers c ORDER BY c.id'],
  [3,unsent.replace('NOT EXISTS','EXISTS')],
  [4,above.replace(' > ',' >= ')],
  [5,combine.replace('>=40000','>40000')],
  [6,report.replace(" AND c.id NOT IN (SELECT customer_id FROM sent WHERE customer_id IS NOT NULL)",'')],
 ])assert.deepEqual(await sqlRequest(check(i,query)),{status:'incorrect'},query);
});
