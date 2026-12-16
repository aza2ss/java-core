import test from 'node:test';
import assert from 'node:assert/strict';
import {parseProjection,parseSelect} from '../server/sql/select.mjs';
import {createSqlRequest,sqlRequest} from '../server/sql/api.mjs';
import {sqlTasks,publicRows} from '../server/sql/fixtures.mjs';
import {postgresqlSelect} from '../content/level-1/select.mjs';

test('Module 04 task IDs, headers and public rows agree with the published fixed prompt',()=>{
 assert.deepEqual(postgresqlSelect.fixture.rows,publicRows);
 assert.deepEqual(postgresqlSelect.tasks.map(t=>t.id),
  Object.keys(sqlTasks).filter(id=>sqlTasks[id].module04));
 for(const task of postgresqlSelect.tasks){
  const grading=sqlTasks[task.id];
  assert.deepEqual(grading.columns,task.columns,task.id);
  assert.deepEqual(grading.expected[0],task.expectedRows,task.id);
  assert.equal(task.order,'any');
 }
});

test('Projection compiler keeps labels out of canonical SQL and binds integer arithmetic',()=>{
 const plan=parseProjection('-- client preview\n SELECT /* projection */ DISTINCT "id" + 1000 AS next_id, city "HomeCity" FROM clients;');
 assert.deepEqual(plan.columns,['next_id','HomeCity']);
 assert.deepEqual(plan.types,['integer','text']);
 assert.deepEqual(plan.params,['1000']);
 assert.equal(plan.distinct,true);
 assert.match(plan.projection,/\$1::text/);
 assert.doesNotMatch(plan.projection,/1000|next_id|HomeCity/);
 assert.deepEqual(parseProjection('SELECT city, name FROM clients').columns,['city','name']);
 assert.deepEqual(parseProjection('SELECT * FROM clients').columns,['id','name','city']);
 assert.deepEqual(parseProjection('SELECT (id), id-2*3 AS calc FROM clients').columns,['id','calc']);
 assert.deepEqual(parseProjection('SELECT id-2*3 AS calc FROM clients').params,['2','3']);
 // Legacy scanner keeps quoted comment markers as literal data.
 assert.deepEqual(parseSelect("SELECT id FROM clients WHERE name = 'A/*B*/'").params,['A/*B*/']);
});

test('Module 04 grammar is gated by exact task id; unsupported ordinary constructs do not start a job',async()=>{
 let calls=0;
 const request=createSqlRequest(async()=>{
  calls++;
  return {status:'ok',sets:[[[1101]]]};
 });
 assert.deepEqual(await request({mode:'run',task:'pg-select-calculated',query:'SELECT 1000 + id next_id FROM clients'}),
  {status:'ok',columns:['next_id'],rows:[[1101]],count:1});
 for(const [task,query] of [
  [undefined,'SELECT id + 1000 AS next_id FROM clients'],
  ['db-list-clients','SELECT DISTINCT name FROM clients'],
  ['pg-select-client-names','SELECT name FROM clients ORDER BY name'],
  ['pg-select-client-names','SELECT name FROM accounts'],
  ['pg-select-client-names','SELECT name FROM clients /* unfinished'],
  ['pg-select-calculated','SELECT name + 5 AS next_id FROM clients']
 ]){
  const result=await request({mode:'run',task,query});
  assert.ok(['invalid','syntax_error'].includes(result.status),query);
 }
 assert.deepEqual(await request({mode:'check',task:'pg-select-aliases',query:'SELECT id,name FROM clients'}),
  {status:'incorrect'});
 assert.equal(calls,1);
});

test('PostgreSQL 18 applies the new SELECT lesson contracts without changing the Module 01 path',
 {skip:process.env.CHECK_POSTGRES_SQL!=='1',timeout:45000},async()=>{
 for(const [task,query] of [
  ['db-find-aida',"SELECT id,name FROM clients WHERE name = 'Aida' ORDER BY id DESC"],
  ['pg-select-client-names','SELECT name FROM clients'],
  ['pg-select-name-city','SELECT city, name FROM clients'],
  ['pg-select-aliases','SELECT id "customer_id", name AS customer_name FROM clients'],
  ['pg-select-distinct-cities','-- one of each city\n SELECT DISTINCT city FROM clients'],
  ['pg-select-calculated','SELECT /* arithmetic */ (1000 + id) AS next_id FROM clients'],
  ['pg-select-distinct-pairs','SELECT DISTINCT name, city FROM clients']
 ])assert.deepEqual(await sqlRequest({mode:'check',task,query}),{status:'passed',count:2},task);
 // Public rows alone do not prove deduplication of the whole projection.
 assert.deepEqual(await sqlRequest({mode:'check',task:'pg-select-distinct-pairs',query:'SELECT name,city FROM clients'}),
  {status:'incorrect'});
 assert.deepEqual(await sqlRequest({mode:'check',task:'pg-select-client-names',query:'SELECT DISTINCT name FROM clients'}),
  {status:'incorrect'});
 const run=await sqlRequest({mode:'run',task:'pg-select-aliases',query:'SELECT name AS "Label", city FROM clients'});
 assert.equal(run.status,'ok');
 assert.deepEqual(run.columns,['Label','city']);
 assert.deepEqual(run.rows.slice().sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b))),
  [['Aida','Almaty'],['Aida',null],['Dana','Astana'],['Miras','Almaty']].sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b))));
 assert.equal(run.count,4);
 const math=await sqlRequest({mode:'run',task:'pg-select-calculated',query:'SELECT (id-1)*2/2+1 AS same_id FROM clients'});
 assert.equal(math.status,'ok');
 assert.deepEqual(math.columns,['same_id']);
 assert.deepEqual(math.rows.flat().sort((a,b)=>a-b),[101,102,103,104]);
});
