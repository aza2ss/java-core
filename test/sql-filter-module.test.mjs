import test from 'node:test';
import assert from 'node:assert/strict';
import {parseFilter} from '../server/sql/select.mjs';
import {createSqlRequest,sqlRequest} from '../server/sql/api.mjs';
import {hiddenFilterFixture,publicRows,sqlTasks} from '../server/sql/fixtures.mjs';
import {postgresqlFilter} from '../content/level-1/filter.mjs';

test('Public author fixture, task IDs, headers and rows align exactly with the grade contracts',()=>{
 assert.deepEqual(postgresqlFilter.fixture.rows,publicRows);
 assert.deepEqual(postgresqlFilter.tasks.map(t=>t.id),Object.keys(sqlTasks).filter(id=>sqlTasks[id].module05));
 for(const task of postgresqlFilter.tasks){
  const grade=sqlTasks[task.id];
  assert.deepEqual(grade.columns,task.columns,task.id);
  assert.deepEqual(grade.expected[0],task.expectedRows,task.id);
  assert.equal(task.order,'any',task.id);
 }
});

test('The private cutoff fixture isolates a strict id > 104 comparison',()=>{
 const row=hiddenFilterFixture.match(/\(104, '([^']+)', '([^']+)'\)/);
 assert.ok(row,'a customer exactly at the cutoff must have a known city');
 const [,name,city]=row;
 assert.ok(!['Aida','Dana'].includes(name),'the name must not independently qualify');
 assert.doesNotMatch(city,/^alm/i,'the city must not independently exclude the cutoff row');
 assert.ok(sqlTasks['pg-filter-independent'].expected.every(rows=>rows.every(([id])=>id!==104)));
});

test('Module 05 typed compiler binds values, preserves grouping and parses BETWEEN without consuming Boolean AND',()=>{
 const plan=parseFilter("SELECT id, name FROM clients WHERE id BETWEEN 102 AND 105 AND (city IS NULL OR NOT name ILIKE 'a_d%');");
 assert.deepEqual(plan.columns,['id','name']);
 assert.deepEqual(plan.types,['integer','text']);
 assert.deepEqual(plan.params,['102','105','a_d%']);
 assert.match(plan.where,/"id" BETWEEN .* AND .* AND.*"city" IS NULL\) OR \(NOT .*"name" ILIKE/);
 assert.doesNotMatch(plan.where,/102|105|a_d%/);
 for(const query of [
  "SELECT id FROM clients WHERE 102 < id",
  "SELECT id,city FROM clients WHERE city = NULL",
  "SELECT name FROM clients WHERE name NOT IN ('Dana', 'Miras')",
  "SELECT name FROM clients WHERE name LIKE 'Ai%'",
  "SELECT id FROM clients WHERE id NOT BETWEEN 10 AND 20",
  "SELECT id FROM clients WHERE city IS NOT NULL",
  "SELECT id FROM clients WHERE id != -4",
 ])assert.ok(parseFilter(query).where,query);
 const marked=parseFilter("SELECT name FROM clients WHERE name = 'A--B' /* lesson note */");
 assert.deepEqual(marked.params,['A--B']);
});

test('Module 05 filtering stays task-gated and rejects unsupported classroom syntax before starting the database',async()=>{
 let runs=0;
 const request=createSqlRequest(async()=>{
  runs++;
  return {status:'ok',sets:[[[104,'Miras']]]};
 });
 assert.deepEqual(await request({
  mode:'run',task:'pg-filter-after-id',query:'SELECT id,name FROM clients WHERE id IN (104,107)'
 }),{status:'ok',columns:['id','name'],rows:[[104,'Miras']],count:1});
 for(const [task,query] of [
  [undefined,'SELECT id FROM clients WHERE id BETWEEN 102 AND 103'],
  ['db-list-clients','SELECT id FROM clients WHERE id IN (102,103)'],
  ['pg-select-client-names','SELECT name FROM clients WHERE name = \'Dana\''],
  ['pg-filter-conditions','SELECT id,name FROM accounts WHERE name = \'Dana\''],
  ['pg-filter-conditions','SELECT id,name FROM clients WHERE id LIKE \'1%\''],
  ['pg-filter-conditions','SELECT id,name FROM clients WHERE id IN (102, \'Dana\')'],
  ['pg-filter-between','SELECT id FROM clients WHERE id BETWEEN 102'],
  ['pg-filter-missing-city','SELECT id,city FROM clients WHERE city IS NULL ORDER BY id']
 ]){
  const result=await request({mode:'run',task,query});
  assert.ok(['invalid','syntax_error'].includes(result.status),query);
 }
 assert.deepEqual(await request({mode:'check',task:'pg-filter-after-id',query:'SELECT name,id FROM clients WHERE id > 102'}),
  {status:'incorrect'});
 assert.equal(runs,1);
});

test('PostgreSQL 18 honors comparisons, grouping, inclusive endpoints, patterns and SQL UNKNOWN',
 {skip:process.env.CHECK_POSTGRES_SQL!=='1',timeout:55000},async()=>{
 for(const [task,query] of [
  ['db-find-aida',"SELECT id,name FROM clients WHERE name = 'Aida' ORDER BY id DESC"],
  ['pg-select-distinct-pairs','SELECT DISTINCT name,city FROM clients'],
  ['pg-filter-after-id','SELECT id,name FROM clients WHERE 102 < id'],
  ['pg-filter-conditions',"SELECT id,name FROM clients WHERE id >= 103 AND (name = 'Dana' OR city = 'Almaty')"],
  ['pg-filter-in',"SELECT id,name FROM clients WHERE name IN ('Miras','Aida')"],
  ['pg-filter-between','SELECT id FROM clients WHERE id BETWEEN 102 AND 103'],
  ['pg-filter-pattern',"SELECT id,name FROM clients WHERE name ILIKE 'a_d%'"],
  ['pg-filter-missing-city','SELECT id,city FROM clients WHERE NOT(city IS NOT NULL)'],
  ['pg-filter-independent',"SELECT id,name FROM clients WHERE (id > 104 OR name IN ('Dana','Aida')) AND city NOT ILIKE 'Alm%'"],
  ['pg-filter-independent',"SELECT id,name FROM clients WHERE NOT (city ILIKE 'Alm%') AND (name IN ('Aida','Dana') OR id >= 105)"],
 ])assert.deepEqual(await sqlRequest({mode:'check',task,query}),{status:'passed',count:2},task);
 for(const [task,query] of [
  ['pg-filter-pattern',"SELECT id,name FROM clients WHERE name LIKE 'A_d%'"],
  ['pg-filter-pattern',"SELECT id,name FROM clients WHERE name ILIKE 'a%d%'"],
  ['pg-filter-conditions',"SELECT id,name FROM clients WHERE city = 'Almaty' OR name = 'Dana' AND id >= 103"],
  ['pg-filter-independent',"SELECT id,name FROM clients WHERE NOT (city ILIKE 'Alm%') AND (name IN ('Aida','Dana') OR id >= 104)"],
  ['pg-filter-independent',"SELECT id,name FROM clients WHERE (city IS NULL OR city NOT ILIKE 'Alm%') AND (name = 'Dana' OR name = 'Aida' OR id > 104)"],
 ])assert.deepEqual(await sqlRequest({mode:'check',task,query}),{status:'incorrect'},task);
 const missing=await sqlRequest({mode:'run',task:'pg-filter-missing-city',query:'SELECT id,city FROM clients WHERE city IS NULL'});
 assert.deepEqual(missing,{status:'ok',columns:['id','city'],rows:[[102,null]],count:1});
 const unknown=await sqlRequest({mode:'run',task:'pg-filter-missing-city',query:'SELECT id,city FROM clients WHERE city = NULL'});
 assert.deepEqual(unknown,{status:'ok',columns:['id','city'],rows:[],count:0});
 const repeated=await sqlRequest({mode:'run',task:'pg-filter-pattern',query:"SELECT name FROM clients WHERE name ILIKE 'a_d%'"});
 assert.deepEqual(repeated,{status:'ok',columns:['name'],rows:[['Aida'],['Aida']],count:2});
});
