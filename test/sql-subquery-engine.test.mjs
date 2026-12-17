import test from 'node:test';
import assert from 'node:assert/strict';
import {subqueryExercises} from '../content/level-1/subqueries-tasks.mjs';
import {parseSubquery,renderSubquerySource,matchesSubqueryContract} from '../server/sql/subquery-select.mjs';
import {subqueryTasks,subquerySchemas,publicSubqueryFixture,hiddenSubqueryFixture} from '../server/sql/subquery-fixtures.mjs';
import {isSelectError} from '../server/sql/select.mjs';

const mean='(SELECT AVG(balance) FROM accounts)';
const above='SELECT id, balance FROM accounts WHERE balance > '+mean+' ORDER BY id';
const owners='SELECT c.id, c.name FROM customers AS c WHERE c.id IN (SELECT a.customer_id FROM accounts a WHERE a.balance > '+mean+') ORDER BY c.id';
const count='SELECT c.id, (SELECT COUNT(*) FROM accounts a WHERE a.customer_id=c.id) AS n FROM customers c ORDER BY c.id';
const unsent='SELECT c.id FROM customers c WHERE NOT EXISTS (SELECT 1 FROM sent s WHERE s.customer_id=c.id) ORDER BY c.id';
const benchmark='WITH benchmark AS (SELECT AVG(balance) AS mean_balance FROM accounts) SELECT a.id, a.balance FROM accounts AS a CROSS JOIN benchmark AS b WHERE a.balance > b.mean_balance ORDER BY a.id';
const combine='SELECT customer_id FROM accounts WHERE balance >= 40000 UNION SELECT customer_id FROM sent WHERE customer_id IS NOT NULL ORDER BY customer_id';
const report='WITH qualified AS (SELECT customer_id, COUNT(*) AS n FROM accounts WHERE balance > '+mean+' GROUP BY customer_id) SELECT c.id, c.name, q.n FROM customers c JOIN qualified q ON q.customer_id = c.id WHERE NOT EXISTS (SELECT 1 FROM sent s WHERE s.customer_id = c.id) ORDER BY c.id';
const answers=[above,owners,count,unsent,benchmark,combine,report];
const alternatives=[
 [0,'SELECT a.id, a.balance FROM accounts a WHERE '+mean+' < a.balance ORDER BY 1 ASC'],
 [1,'SELECT id, name FROM customers c WHERE EXISTS (SELECT 1 FROM accounts a WHERE c.id=a.customer_id AND a.balance>'+mean+') ORDER BY id'],
 [1,'SELECT DISTINCT c.id, c.name FROM customers c INNER JOIN accounts a ON a.customer_id=c.id WHERE a.balance>'+mean+' ORDER BY c.id'],
 [1,'SELECT c.id,c.name FROM customers c WHERE (SELECT count(1) FROM accounts a WHERE a.customer_id=c.id AND a.balance>'+mean+') > 0 ORDER BY c.id'],
 [2,'SELECT c.id, COUNT(a.id) n FROM customers c LEFT JOIN accounts a ON c.id=a.customer_id GROUP BY c.id ORDER BY c.id'],
 [3,'SELECT id FROM customers WHERE id NOT IN (SELECT customer_id FROM sent WHERE customer_id IS NOT NULL) ORDER BY id'],
 [3,'SELECT c.id FROM customers c LEFT OUTER JOIN sent s ON c.id=s.customer_id WHERE s.customer_id IS NULL ORDER BY c.id'],
 [4,'WITH t AS (SELECT avg(a.balance) target FROM accounts a) SELECT id,balance FROM accounts WHERE balance > (SELECT target FROM t) ORDER BY 1'],
 [5,'SELECT DISTINCT customer_id FROM sent WHERE customer_id IS NOT NULL UNION DISTINCT SELECT customer_id FROM accounts WHERE 40000<=balance ORDER BY 1'],
 [6,'SELECT c.id,c.name,COUNT(a.id) n FROM customers c JOIN accounts a ON c.id=a.customer_id WHERE a.balance > '+mean+' AND c.id NOT IN (SELECT customer_id FROM sent WHERE customer_id IS NOT NULL) GROUP BY c.id,c.name ORDER BY c.id'],
];
const all=combine.replace('UNION','UNION ALL');
const branchOnly=all.replaceAll('SELECT customer_id','SELECT DISTINCT customer_id');
const broken='SELECT id FROM customers WHERE id NOT IN (SELECT customer_id FROM sent) ORDER BY id';
const render=(sql,schema=subquerySchemas[0])=>renderSubquerySource(parseSubquery(sql),schema);
const task=i=>subqueryTasks[subqueryExercises[i].id];

test('12: seven exact ascending contracts and their equivalent forms compile, independent of learner aliases',()=>{
 assert.deepEqual(Object.keys(subqueryTasks),subqueryExercises.map(t=>t.id));
 for(const [index,sql] of [...answers.entries(),...alternatives]){
  const plan=parseSubquery(sql);
  assert.equal(plan.module12,true);
  assert.deepEqual(plan.columns,subqueryExercises[index].columns);
  assert.equal(matchesSubqueryContract(plan,task(index)),true,sql);
  assert.deepEqual(task(index).expected[0],subqueryExercises[index].expectedRows);
  assert.deepEqual(plan.types,task(index).types);
  assert.equal(task(index).expected.length,subquerySchemas.length);
  assert.match(plan.orderBy,/ ASC/);
  assert.ok(subquerySchemas.every(schema=>renderSubquerySource(plan,schema).includes(schema+'.')));
 }
 assert.equal(parseSubquery(benchmark).usesWith,true);
 assert.equal(parseSubquery(above).usesWith,false);
 assert.equal(matchesSubqueryContract(parseSubquery(above),task(4)),true);
 for(const sql of [above.replace(' ORDER BY id',''),above+' DESC',above.replace('BY id','BY balance'),above.replace('id,','id AS other,')]){
  assert.equal(matchesSubqueryContract(parseSubquery(sql),task(0)),false,sql);
 }
});

test('12: fixed generated scope names, typed binds, one non-recursive step and no raw aliases',()=>{
 const named=benchmark.replaceAll('benchmark','my_threshold').replaceAll('mean_balance','mean_alias');
 assert.equal(render(named),render(benchmark));
 assert.doesNotMatch(render(named),/my_threshold|mean_alias/);
 assert.match(render(named),/WITH .*AVG\(.*CROSS JOIN/);
 assert.match(render(report),/GROUP BY .*JOIN .*NOT EXISTS/);
 assert.match(render(count),/SELECT COUNT\(\*\)/);
 assert.deepEqual(parseSubquery(combine).params,['40000']);
 assert.doesNotMatch(render(combine),/40000/);
 assert.match(render(combine),/\$1::text/);
 assert.throws(()=>renderSubquerySource(parseSubquery(above),'other'));
 assert.throws(()=>renderSubquerySource({},subquerySchemas[0]));
});

test('12: preserve unknowns, multiplicities and the separate ungraded UNION ALL demonstration',()=>{
 assert.match(render(broken),/ NOT IN /);
 assert.doesNotMatch(render(broken),/IS NOT NULL/);
 assert.match(render(unsent),/ NOT EXISTS /);
 assert.match(render(all),/ UNION ALL /);
 assert.match(render(branchOnly),/DISTINCT .* UNION ALL SELECT DISTINCT/);
 assert.match(render(combine),/ UNION SELECT /);
 assert.deepEqual(subqueryExercises[5].comparison.rows,[[1],[1],[2],[2],[4],[5]]);
 assert.equal(subqueryExercises[5].comparison.graded,false);
 assert.deepEqual(task(5).expected[3],[[1],[2],[4],[5]]);
 assert.deepEqual(task(3).expected[3],[[3],[4]]);
 assert.deepEqual(task(6).expected[3],[[4,'Dana',1]]);
});

test('12: independent fixtures expose rounding, repeated balances, equality, changed ownership and missing rows',()=>{
 assert.deepEqual(task(0).expected[1],[[101,50000],[104,40000],[106,30000],[107,39999]]);
 assert.deepEqual(task(0).expected,task(4).expected);
 assert.deepEqual(task(6).expected[1],[[1,'Aida',2],[4,'Dana',2]]);
 assert.deepEqual(task(1).expected[2],[[1,'Aida'],[5,'Ali']]);
 assert.deepEqual(task(6).expected[2],[[1,'Aida',1]]);
 assert.deepEqual(task(6).expected[4],[]);
 assert.deepEqual(task(2).expected[0],[[1,3],[2,2],[3,0],[4,2],[5,1]]);
 assert.deepEqual(task(2).expected.at(-1),[[7,0],[16,0]]);
 assert.match(hiddenSubqueryFixture,/\(477,64,27000\)/);
 assert.deepEqual(task(1).expected.at(-2),[[8,'Aida'],[21,'Arman'],[33,'Sana']]);
 assert.deepEqual(task(5).expected.at(-2),[[21],[33],[93]]);
 assert.doesNotMatch(publicSubqueryFixture,/39999|100000/);
 assert.match(hiddenSubqueryFixture,/39999/);
 assert.match(hiddenSubqueryFixture,/100000/);
 const ddl=publicSubqueryFixture+hiddenSubqueryFixture;
 assert.equal(ddl.match(/GRANT SELECT ON /g).length,subquerySchemas.length*3);
 assert.equal(ddl.match(/GRANT USAGE ON SCHEMA /g).length,subquerySchemas.length);
 assert.ok(ddl.length<10000);
});

test('12: bounded lesson grammar rejects unsupported shapes, ambiguous references and type mismatches',()=>{
 for(const sql of [
  'SELECT id FROM customers WHERE id=(SELECT customer_id FROM accounts)',
  'SELECT id FROM customers WHERE id IN (SELECT id,balance FROM accounts)',
  'SELECT id FROM customers WHERE name IN (SELECT customer_id FROM sent)',
  'SELECT id FROM customers WHERE id IN (SELECT customer_id FROM accounts WHERE id IN (SELECT id FROM accounts WHERE id IN (SELECT id FROM accounts)))',
  'SELECT id FROM customers CROSS JOIN accounts',
  'SELECT id FROM customers c JOIN accounts a ON a.customer_id=c.id',
  'SELECT c.id FROM customers c JOIN accounts a ON a.id=a.customer_id',
  'SELECT c.id FROM customers c WHERE EXISTS (SELECT 1 FROM sent s WHERE s.customer_id=a.id)',
  'SELECT AVG(name) FROM customers',
  'SELECT id,COUNT(*) FROM customers',
  'SELECT COUNT(*) FROM sent GROUP BY customer_id UNION SELECT id FROM customers',
  'SELECT customer_id FROM sent UNION SELECT name FROM customers',
  'SELECT id FROM accounts UNION SELECT id FROM customers UNION SELECT customer_id FROM sent',
  'WITH x AS (SELECT id FROM x) SELECT id FROM x',
  'WITH RECURSIVE t AS (SELECT id FROM accounts) SELECT id FROM t',
  'SELECT id FROM customers WHERE id=2147483648',
  'SELECT id FROM customers WHERE '+Array(16).fill('id=1').join(' AND '),
  'SELECT id FROM customers WHERE (((((((id=1)))))))',
  'SELECT id FROM customers ORDER BY 3',
  above+'; '+above,
 ])assert.throws(()=>parseSubquery(sql),isSelectError,sql);
});
