import test from 'node:test';
import assert from 'node:assert/strict';
import {parseSelect} from '../server/sql/select.mjs';
import {sqlRequest, createSqlRequest, equalRows} from '../server/sql/api.mjs';

test('SELECT subset parses projections, literals, NULL and parenthesized conditions',()=>{
 const plan=parseSelect(" SELECT ALL \"id\", name FROM clients WHERE ('Aida'=name) ORDER BY id DESC; ");
 assert.deepEqual(plan.columns,['id','name']);
 assert.deepEqual(plan.params,['Aida']);
 assert.match(plan.where,/\$1::text/);
 assert.doesNotMatch(plan.where,/Aida/);
 assert.deepEqual(parseSelect('select * from clients').columns,['id','name','city']);
 assert.equal(parseSelect('select city from clients where city is null').where,'("city" IS NULL)');
 assert.deepEqual(parseSelect("select name from clients where name = 'O''Neil'").params,["O'Neil"]);
 assert.deepEqual(parseSelect("select id from clients where city = ''").params,['']);
});

test('Invalid input and wrong projection do not start a database',async()=>{
 const request=createSqlRequest(async()=>{throw Error('Database must not be called');});
 assert.equal((await request({mode:'run',query:''})).status,'invalid');
 assert.equal((await request({mode:'run',query:'SELECT color FROM clients'})).status,'invalid');
 assert.equal((await request({mode:'run',query:'SELECT id clients'})).status,'syntax_error');
 assert.equal((await request({mode:'run',query:'SELECT id FROM clients',task:'other'})).status,'invalid');
 assert.deepEqual(await request({mode:'check',task:'db-list-clients',query:'SELECT name, id FROM clients'}),{status:'incorrect'});
});

test('Check ignores row ordering, counts multiplicity, distinguishes NULL and never returns private rows',async()=>{
 assert.equal(equalRows([[4,null],[2,'NULL'],[4,null]],[[4,null],[4,null],[2,'NULL']]),true);
 assert.equal(equalRows([[4,null],[2,'NULL'],[2,'NULL']],[[4,null],[4,null],[2,'NULL']]),false);
 assert.equal(equalRows([[4,'NULL']],[[4,null]]),false);
 const query="select id, city from clients where city is null";
 const run=async(_plan,check)=>check?{status:'ok',sets:[[[102,null]],[[237,null],[215,null]]]}:{status:'ok',sets:[[[102,null]]]};
 const request=createSqlRequest(run);
 // Fake hidden results cannot pass; the response should not expose those rows.
 assert.deepEqual(await request({mode:'check',task:'db-missing-city',query}),{status:'incorrect'});
 assert.deepEqual(await request({mode:'run',query}),{status:'ok',columns:['id','city'],rows:[[102,null]],count:1});
});

test('A single database job gets the slot; failures release it',async()=>{
 let finish;const request=createSqlRequest(()=>new Promise(resolve=>{finish=resolve;}));
 const options={mode:'run',query:'SELECT id FROM clients'};
 const pending=request(options);
 assert.deepEqual(await request(options),{status:'busy'});
 finish({status:'unavailable'});
 assert.deepEqual(await pending,{status:'unavailable'});
 const next=request(options);
 finish({status:'ok',sets:[[[101]]]});
 assert.deepEqual(await next,{status:'ok',columns:['id'],rows:[[101]],count:1});
});

test('PostgreSQL 18 public SELECT and hidden grading workflows',
 {skip:process.env.CHECK_POSTGRES_SQL!=='1',timeout:90000},async()=>{
 const run=await sqlRequest({mode:'run',query:'SELECT id,city FROM clients ORDER BY id'});
 assert.deepEqual(run,{status:'ok',columns:['id','city'],rows:[[101,'Almaty'],[102,null],[103,'Astana'],[104,'Almaty']],count:4});
 const empty=await sqlRequest({mode:'run',query:"SELECT id FROM clients WHERE city = ''"});
 assert.deepEqual(empty,{status:'ok',columns:['id'],rows:[],count:0});
 for(const [task,query] of [
  ['db-list-clients','SELECT id,name FROM clients ORDER BY id DESC'],
  ['db-find-aida',"SELECT id,name FROM clients WHERE ('Aida' = name) ORDER BY id DESC"],
  ['db-missing-city','SELECT id,city FROM clients WHERE city IS NULL']
 ])assert.deepEqual(await sqlRequest({mode:'check',task,query}),{status:'passed',count:2});
 // Matches the visible example but not a different synthetic fixture.
 assert.deepEqual(await sqlRequest({mode:'check',task:'db-find-aida',
  query:'SELECT id,name FROM clients WHERE id=101 OR id=102'}),{status:'incorrect'});
});
