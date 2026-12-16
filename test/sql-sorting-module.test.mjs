import test from 'node:test';
import assert from 'node:assert/strict';
import {parseSorting} from '../server/sql/select.mjs';
import {createSqlRequest,sqlRequest} from '../server/sql/api.mjs';
import {sortingPublicRows,sqlTasks} from '../server/sql/fixtures.mjs';
import {postgresqlSorting} from '../content/level-1/sorting.mjs';

test('ORDER BY resolves projected aliases and ordinals and binds bounded page values',()=>{
 const plan=parseSorting('SELECT id AS client_id, name FROM clients ORDER BY client_id DESC OFFSET 2 ROWS LIMIT 2;');
 assert.deepEqual(plan.columns,['client_id','name']);
 assert.deepEqual(plan.types,['integer','text']);
 assert.deepEqual(plan.sortKeys,[{field:'id',direction:'DESC',nulls:'FIRST'}]);
 assert.match(plan.orderBy,/"id" DESC NULLS FIRST/);
 assert.deepEqual(plan.params,['2','2']);
 assert.match(plan.limitSql,/\$1::text/);
 assert.match(plan.offsetSql,/\$2::text/);
 assert.deepEqual(parseSorting('SELECT city,name,id FROM clients ORDER BY 1, 2 DESC, 3 ASC').sortKeys,[
  {field:'city',direction:'ASC',nulls:'LAST'},{field:'name',direction:'DESC',nulls:'FIRST'},
  {field:'id',direction:'ASC',nulls:'LAST'},
 ]);
 assert.equal(parseSorting('SELECT name AS id,id AS client_id FROM clients ORDER BY id').sortKeys[0].field,'name');
});

test('Ordered grading does not confuse coincidental insertion order, incomplete sort keys or wrong pages with a solution',async()=>{
 let calls=0;
 const request=createSqlRequest(async()=>{calls++;return {status:'ok',sets:[[]]};});
 for(const [task,query] of [
  ['pg-sort-ids','SELECT id,name FROM clients'],
  ['pg-sort-desc','SELECT id,name FROM clients ORDER BY id DESC'],
  ['pg-sort-ties','SELECT id,name FROM clients ORDER BY name ASC'],
  ['pg-sort-nulls','SELECT id,city FROM clients ORDER BY city ASC NULLS LAST, id'],
  ['pg-sort-limit','SELECT id,name FROM clients ORDER BY id LIMIT 2'],
  ['pg-sort-second-page','SELECT id,name,city FROM clients ORDER BY city DESC NULLS LAST, name, id LIMIT 2 OFFSET 1']
 ])assert.deepEqual(await request({mode:'check',task,query}),{status:'incorrect'},task);
 for(const [task,query] of [
  [undefined,'SELECT id FROM clients ORDER BY id LIMIT 2'],
  ['pg-select-client-names','SELECT name FROM clients ORDER BY name'],
  ['pg-filter-after-id','SELECT id FROM clients ORDER BY id'],
  ['pg-sort-ids','SELECT id FROM clients ORDER BY id LIMIT -2'],
  ['pg-sort-ids','SELECT id FROM clients ORDER BY id LIMIT 33'],
  ['pg-sort-ids','SELECT id FROM clients ORDER BY 3'],
  ['pg-sort-ids','SELECT id FROM customers ORDER BY id']
 ]){
  const result=await request({mode:'run',task,query});
  assert.ok(['invalid','syntax_error'].includes(result.status),query);
 }
 assert.equal(calls,0);
});

test('PostgreSQL 18 returns deterministic ties, NULL positioning and second page, preserving earlier tasks',
 {skip:process.env.CHECK_POSTGRES_SQL!=='1',timeout:55000},async()=>{
 for(const [task,query] of [
  ['db-find-aida',"SELECT id,name FROM clients WHERE name='Aida' ORDER BY id DESC"],
  ['pg-select-distinct-pairs','SELECT DISTINCT name,city FROM clients'],
  ['pg-filter-between','SELECT id FROM clients WHERE id BETWEEN 102 AND 103'],
  ['pg-sort-ids','SELECT id,name FROM clients ORDER BY 1'],
  ['pg-sort-desc','SELECT id client_id,name FROM clients ORDER BY client_id DESC'],
  ['pg-sort-keys','SELECT city,name,id FROM clients ORDER BY city,name DESC,id'],
  ['pg-sort-ties','SELECT id,name FROM clients ORDER BY name,id DESC'],
  ['pg-sort-nulls','SELECT id,city FROM clients ORDER BY city NULLS FIRST,id'],
  ['pg-sort-limit','SELECT id,name FROM clients ORDER BY id OFFSET 1 ROW LIMIT 2'],
  ['pg-sort-second-page','SELECT * FROM clients ORDER BY city DESC NULLS LAST,name,id LIMIT 2 OFFSET 2'],
 ])assert.deepEqual(await sqlRequest({mode:'check',task,query}),{status:'passed',count:2},task);
 assert.deepEqual(await sqlRequest({mode:'run',task:'pg-sort-desc',query:'SELECT id AS client_id,name FROM clients ORDER BY id DESC LIMIT 2'}),
  {status:'ok',columns:['client_id','name'],rows:[[108,'Dana'],[107,'Miras']],count:2});
 assert.deepEqual(await sqlRequest({mode:'run',task:'pg-sort-second-page',query:'SELECT * FROM clients ORDER BY city DESC NULLS LAST,name,id LIMIT 2 OFFSET 2'}),
  {status:'ok',columns:['id','name','city'],rows:[[103,'Dana','Astana'],[108,'Dana','Astana']],count:2});
});

test('Published Module 06 task rows, labels and order match the database contracts exactly',()=>{
 assert.deepEqual(postgresqlSorting.fixture.rows,sortingPublicRows);
 assert.deepEqual(postgresqlSorting.tasks.map(t=>t.id),Object.keys(sqlTasks).filter(id=>sqlTasks[id].module06));
 for(const task of postgresqlSorting.tasks){
  const grading=sqlTasks[task.id];
  assert.deepEqual(task.columns,grading.columns,task.id);
  assert.deepEqual(task.expectedRows,grading.expected[0],task.id);
  assert.equal(task.order,'exact',task.id);
 }
});

test('A valid ORDER BY cannot pass if executor results have the right rows in a different sequence',async()=>{
 let called=false;
 const request=createSqlRequest(async()=>{
  called=true;
  return {status:'ok',sets:sqlTasks['pg-sort-ids'].expected.map(rows=>[...rows].reverse())};
 });
 const result=await request({mode:'check',task:'pg-sort-ids',query:'SELECT id,name FROM clients ORDER BY id'});
 assert.equal(called,true);
 assert.deepEqual(result,{status:'incorrect'});
});
