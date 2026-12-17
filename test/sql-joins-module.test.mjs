import assert from 'node:assert/strict';
import test from 'node:test';
import {createSqlRequest,sqlRequest} from '../server/sql/api.mjs';

export const joinAnswers={
 'pg-join-inner':'SELECT c.id AS customer_id, a.id AS account_id FROM customers c JOIN accounts a ON c.id = a.customer_id',
 'pg-join-left':'SELECT c.id AS customer_id, a.id AS account_id FROM customers c LEFT JOIN accounts a ON c.id = a.customer_id',
 'pg-join-right':'SELECT a.id AS account_id, o.id AS operation_id FROM accounts a RIGHT JOIN operations o ON a.id = o.account_id',
 'pg-join-full':'SELECT a.id AS account_id, o.id AS operation_id FROM accounts a FULL JOIN operations o ON a.id = o.account_id',
 'pg-join-cross':'SELECT c.code AS channel_code, s.code AS slot_code FROM channels c CROSS JOIN slots s',
 'pg-join-referrers':'SELECT c.id AS customer_id, r.id AS referrer_id FROM customers c JOIN customers r ON c.referrer_id = r.id',
 'pg-join-filter-debug':"SELECT c.id AS customer_id, a.id AS account_id FROM customers c LEFT JOIN accounts a ON c.id = a.customer_id AND a.status = 'open'",
 'pg-join-empty-accounts':'SELECT a.id AS account_id FROM accounts a LEFT JOIN operations o ON a.id = o.account_id WHERE o.id IS NULL',
 'pg-join-three':'SELECT c.name AS customer_name,o.status AS operation_status FROM customers c JOIN accounts a ON c.id = a.customer_id JOIN operations o ON a.id = o.account_id',
 'pg-join-bank-export':"SELECT c.id AS customer_id,a.id AS account_id,o.id AS operation_id FROM customers c LEFT JOIN accounts a ON a.customer_id = c.id LEFT JOIN operations o ON a.id = o.account_id AND o.status = 'posted' AND o.kind = 'credit'",
};
test('Module 09 compiles allowlisted JOIN trees with fixed relation aliases and bound data',async()=>{
 const {parseJoin,renderJoinSource}=await import('../server/sql/join-select.mjs');
 const plan=parseJoin(joinAnswers['pg-join-bank-export']);
 assert.deepEqual(plan.columns,['customer_id','account_id','operation_id']);
 assert.deepEqual(plan.types,['integer','integer','integer']);
 assert.deepEqual(plan.params,['posted','credit']);
 assert.match(renderJoinSource(plan,'lab_example'),/^lab_example\.customers AS r0 LEFT JOIN lab_example\.accounts AS r1/);
 assert.match(renderJoinSource(plan,'lab_evaluation'),/JOIN lab_evaluation\.operations AS r2 ON/);
 assert.doesNotMatch(renderJoinSource(plan,'lab_example'),/posted|credit/);
 const renamed=parseJoin(joinAnswers['pg-join-inner'].replace(/\bc\b/g,'owner').replace(/\ba\b/g,'wallet'));
 assert.doesNotMatch(renderJoinSource(renamed,'lab_example'),/owner|wallet/);
 for(const ordinaryUnsupported of [
  'SELECT id FROM customers c JOIN accounts a ON c.id = a.customer_id',
  "SELECT c.id FROM customers c LEFT JOIN accounts a ON a.status = 'open'",
  'SELECT c.id FROM customers c CROSS JOIN accounts a',
  'SELECT c.id FROM customers c NATURAL JOIN accounts a',
 ])assert.throws(()=>parseJoin(ordinaryUnsupported),undefined,ordinaryUnsupported);
});

test('Module 09 parser is selected only for the explicitly published task IDs',async()=>{
 let calls=0;
 const run=createSqlRequest(async plan=>{calls++;assert.equal(plan.module09,true);return {status:'ok',sets:[[[11,501]]]};});
 const query=joinAnswers['pg-join-inner'];
 assert.deepEqual(await run({mode:'run',task:'pg-join-inner',query}),
  {status:'ok',columns:['customer_id','account_id'],rows:[[11,501]],count:1});
 const previous=await run({mode:'run',task:'pg-fn-name-key',query});
 assert.ok(['invalid','syntax_error'].includes(previous.status));
 assert.equal(calls,1);
});

test('real PostgreSQL 18 accepts all Module 09 answers and equivalent plans and rejects wrong ordinary joins',{
 skip:process.env.CHECK_POSTGRES_SQL!=='1',timeout:100000
},async()=>{
 for(const [task,query] of Object.entries(joinAnswers))assert.deepEqual(await sqlRequest({mode:'check',task,query}),{status:'passed',count:2},task);
 for(const [task,query] of [
  ['pg-join-right','SELECT a.id AS account_id, o.id AS operation_id FROM operations o LEFT OUTER JOIN accounts a ON o.account_id = a.id'],
  ['pg-join-referrers','SELECT c.id customer_id, r.id referrer_id FROM customers r INNER JOIN customers c ON r.id = c.referrer_id ORDER BY c.id DESC'],
  ['pg-join-three','SELECT c.name AS customer_name,o.status AS operation_status FROM operations o JOIN accounts a ON o.account_id = a.id JOIN customers c ON a.customer_id = c.id'],
  ['pg-join-bank-export',joinAnswers['pg-join-bank-export'].replace("a.id = o.account_id AND o.status = 'posted' AND o.kind = 'credit'","o.account_id = a.id AND 'credit' = o.kind AND 'posted' = o.status")],
 ])assert.deepEqual(await sqlRequest({mode:'check',task,query}),{status:'passed',count:2},task);
 for(const [task,query] of [
  ['pg-join-filter-debug',joinAnswers['pg-join-filter-debug'].replace("AND a.status = 'open'","WHERE a.status = 'open'")],
  ['pg-join-full',joinAnswers['pg-join-full'].replace('FULL','LEFT')],
  ['pg-join-inner',joinAnswers['pg-join-inner'].replace('c.id = a.customer_id','c.id = a.id')],
  ['pg-join-three',joinAnswers['pg-join-three'].replace('SELECT','SELECT DISTINCT')],
  ['pg-join-bank-export',joinAnswers['pg-join-bank-export'].replace("AND o.status = 'posted' AND o.kind = 'credit'","WHERE o.status = 'posted' AND o.kind = 'credit'")],
  ['pg-join-bank-export',joinAnswers['pg-join-bank-export'].replace(" AND o.kind = 'credit'","")],
 ])assert.deepEqual(await sqlRequest({mode:'check',task,query}),{status:'incorrect'},task);
});
