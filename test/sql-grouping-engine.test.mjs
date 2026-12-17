import assert from 'node:assert/strict';
import test from 'node:test';
import {isSelectError} from '../server/sql/select.mjs';
import {parseGrouping,renderGroupingSource,groupingOrderMatches} from '../server/sql/grouping-select.mjs';
import {groupingTasks,groupingSchemas,groupingSnapshots,groupingKeys,groupingTypes,
 publicGroupingFixture,hiddenGroupingFixture} from '../server/sql/grouping-fixtures.mjs';

// Fixed reference reports only. Neither these nor the private snapshots belong in content.
const answers={
 'pg-group-balances':"SELECT client_id, COUNT(*) AS n, COUNT(balance) AS known FROM accounts GROUP BY client_id;",
 'pg-group-pairs':"SELECT month_start, status, COUNT(*) AS n FROM orders GROUP BY month_start, status;",
 'pg-group-active':"SELECT client_id, COUNT(*) AS paid_n, SUM(amount) AS total FROM orders WHERE status = 'paid' GROUP BY client_id HAVING COUNT(*) >= 2;",
 'pg-group-bank':"SELECT c.id, c.name, COUNT(a.id) AS accounts_count, SUM(a.balance) AS total_balance FROM customers AS c JOIN accounts AS a ON a.client_id = c.id GROUP BY c.id, c.name HAVING COUNT(a.id) >= 2;",
 'pg-group-none':"SELECT c.id, c.name FROM customers AS c LEFT JOIN orders AS o ON o.client_id = c.id GROUP BY c.id, c.name HAVING COUNT(o.id) = 0;",
 'pg-group-city':"SELECT c.city, SUM(o.amount) AS revenue FROM customers AS c JOIN orders AS o ON o.client_id = c.id WHERE o.status = 'paid' GROUP BY c.city;",
 'pg-group-repair':"SELECT client_id, SUM(amount) AS revenue FROM orders WHERE status = 'paid' GROUP BY client_id;",
 'pg-group-product':"SELECT i.product_id, SUM(i.line_total) AS revenue FROM order_items AS i JOIN orders AS o ON o.id = i.order_id WHERE o.status = 'paid' GROUP BY i.product_id HAVING SUM(i.line_total) > 900 ORDER BY revenue DESC, i.product_id ASC;",
 'pg-group-month':"SELECT month_start, COUNT(*) AS paid_n, SUM(amount) AS revenue FROM orders WHERE status = 'paid' GROUP BY month_start ORDER BY month_start ASC;",
};
const examples=[
 ["SELECT city, COUNT(*) AS clients, COUNT(city) AS known FROM customers GROUP BY city;",["city","clients","known"]],
 ["SELECT client_id, status, COUNT(*) AS n FROM orders WHERE client_id = 102 GROUP BY client_id, status;",["client_id","status","n"]],
 ["SELECT client_id, SUM(amount) AS total FROM orders WHERE status = 'paid' GROUP BY client_id HAVING SUM(amount) >= 1000;",["client_id","total"]],
 ["SELECT c.id, COUNT(*) AS joined_rows, COUNT(a.id) AS n, SUM(a.balance) AS total FROM customers AS c LEFT JOIN accounts AS a ON a.client_id = c.id WHERE c.id BETWEEN 102 AND 104 GROUP BY c.id;",["id","joined_rows","n","total"]],
 ["SELECT o.id, COUNT(*) AS lines, SUM(o.amount) AS wrong_total, SUM(i.line_total) AS actual_total FROM orders AS o JOIN order_items AS i ON i.order_id = o.id WHERE o.id = 201 GROUP BY o.id;",["id","lines","wrong_total","actual_total"]],
 ["SELECT month_start, SUM(amount) AS revenue FROM orders WHERE status = 'paid' GROUP BY month_start ORDER BY revenue DESC, month_start ASC;",["month_start","revenue"]],
];
const compile=key=>parseGrouping(answers['pg-group-'+key]);
const byId=(rows,id)=>rows.find(row=>row[0]===id);
const rowsFor=(task,schema)=>groupingTasks['pg-group-'+task].expected[groupingSchemas.indexOf(schema)];

test('11: all nine editor reports and six supported worked examples compile to typed plans',()=>{
 assert.deepEqual(Object.keys(groupingTasks),Object.keys(answers));
 for(const [id,source] of Object.entries(answers)){
  const plan=parseGrouping(source),task=groupingTasks[id];
  assert.equal(plan.module11,true);
  assert.equal(task.module11,true);
  assert.deepEqual(plan.columns,task.columns,id);
  assert.equal(plan.columns.length,plan.types.length);
  assert.equal(groupingOrderMatches(plan,task),true,id);
  assert.equal(task.expected.length,groupingSchemas.length);
  for(const schema of groupingSchemas){
   const tables=renderGroupingSource(plan,schema);
   assert.ok(tables.startsWith(schema+'.'+plan.relations[0]+' AS r0'));
  }
 }
 for(const [query,columns] of examples)assert.deepEqual(parseGrouping(query).columns,columns);
 assert.deepEqual(compile('month').types,['date','integer','numeric']);
 assert.deepEqual(compile('city').types,['text','numeric']);
 assert.deepEqual(compile('bank').types,['integer','text','integer','numeric']);
});

test('11: aliases stay metadata, predicates are typed bound data, grouping precedes group filters',()=>{
 const plan=parseGrouping("SELECT buyer.id AS who, count(1) n FROM customers buyer LEFT JOIN orders receipt ON (buyer.id = receipt.client_id) AND receipt.status = 'paid' WHERE buyer.id IN (101, 106) GROUP BY who HAVING 1 < count(receipt.id) ORDER BY 2 DESC, who");
 assert.deepEqual(plan.params,['1','paid','101','106','1']);
 assert.deepEqual(plan.columns,['who','n']);
 const source=renderGroupingSource(plan,'lab_example');
 assert.match(source,/LEFT JOIN lab_example.orders AS r1 ON /);
 assert.match(source,/\$2::text/);
 assert.match(plan.where,/\$3::text/);
 assert.equal(plan.groupBy,'r0."id"');
 assert.match(plan.having,/\$5::text/);
 assert.match(plan.orderBy,/ DESC, r0\."id" ASC$/);
 assert.doesNotMatch([plan.projection,source,plan.where,plan.having,plan.orderBy].join(' '),/buyer|receipt|who|paid|101|106/);
 assert.throws(()=>renderGroupingSource(plan,'other'),TypeError);
});

test('11: equivalents include PK dependencies, reversed joins, anti-joins, distinct counts and line-based revenue',()=>{
 for(const query of [
  'SELECT c.id,c.name,count(*) accounts_count,sum(a.balance) total_balance FROM accounts a INNER JOIN customers c ON c.id=a.client_id GROUP BY 1 HAVING count(*)>1',
  'SELECT c.id,c.name FROM customers c LEFT OUTER JOIN orders o ON c.id=o.client_id WHERE o.id IS NULL',
  'SELECT c.id,c.name FROM customers c LEFT JOIN orders o ON c.id=o.client_id GROUP BY c.id HAVING COUNT(o.client_id)<1',
  "SELECT o.client_id, SUM(i.line_total) revenue FROM orders o JOIN order_items i ON i.order_id=o.id WHERE 'paid'=o.status GROUP BY 1",
  "SELECT month_start,COUNT(DISTINCT o.id) paid_n,SUM(i.line_total) revenue FROM orders o JOIN order_items i ON o.id=i.order_id WHERE status='paid' GROUP BY month_start ORDER BY 1",
  "SELECT city, sum(line_total) revenue FROM order_items i JOIN orders o ON o.id=i.order_id JOIN customers c ON c.id=o.client_id WHERE o.status='paid' GROUP BY city",
  "SELECT client_id, MIN(amount) low,MAX(amount) high,AVG(amount) mean FROM orders WHERE status <> 'cancelled' AND (amount >= 12.5 OR amount IS NULL) GROUP BY client_id",
 ])assert.equal(parseGrouping(query).module11,true,query);
 const anti=parseGrouping('SELECT c.id,c.name FROM customers c LEFT JOIN orders o ON o.client_id=c.id WHERE o.id IS NULL');
 assert.equal(anti.groupBy,'');
 assert.equal(anti.having,'');
});

test('11: ordered reports require the requested keys, not an incidental heap order',()=>{
 const product=groupingTasks['pg-group-product'],month=groupingTasks['pg-group-month'];
 const base=answers['pg-group-product'].split(' ORDER BY')[0];
 for(const order of ['2 DESC, 1','SUM(i.line_total) DESC, product_id','revenue DESC NULLS LAST, i.product_id ASC','2 DESC, 2, 1 ASC']){
  const plan=parseGrouping(base+' ORDER BY '+order);
  assert.ok(groupingOrderMatches(plan,product));
  assert.match(plan.orderBy,/sum\(r0\."line_total"\) DESC/);
 }
 for(const order of ['',' ORDER BY 2 DESC',' ORDER BY 1, 2 DESC',' ORDER BY 2, 1',' ORDER BY revenue DESC,product_id DESC']){
  assert.equal(groupingOrderMatches(parseGrouping(base+order),product),false,order);
 }
 assert.equal(groupingOrderMatches(parseGrouping(answers['pg-group-month'].split(' ORDER BY')[0]),month),false);
 assert.deepEqual(compile('product').params,['paid','900']);
 assert.ok(product.ordered&&month.ordered);
 assert.equal(Object.values(groupingTasks).filter(task=>task.ordered).length,2);
});

test('11: ordinary out-of-subset syntax, ambiguous references and invalid grouping are not silently graded',()=>{
 for(const sql of [
  'SELECT id FROM customers JOIN orders ON customers.id=orders.client_id GROUP BY id',
  'SELECT status, SUM(amount) FROM orders GROUP BY month_start',
  'SELECT c.name,COUNT(*) FROM customers c GROUP BY c.city',
  'SELECT amount, count(*) FROM orders',
  'SELECT COUNT(*) FROM orders WHERE SUM(amount)>900',
  'SELECT month_start, count(*) AS n FROM orders GROUP BY month_start HAVING n>1',
  'SELECT client_id, count(*) FROM orders GROUP BY client_id HAVING amount>900',
  'SELECT client_id, count(*) FROM orders GROUP BY client_id ORDER BY amount',
  'SELECT id FROM customers WHERE id=1 GROUP BY 2',
  'SELECT count(*) FROM orders GROUP BY 1',
  'SELECT count(*) FROM orders WHERE status=100',
  'SELECT SUM(status) FROM orders',
  'SELECT SUM(DISTINCT *) FROM orders',
  'SELECT COUNT(AVG(amount)) FROM orders',
  'SELECT COUNT(*) FILTER (WHERE status=\'paid\') FROM orders',
  'SELECT count(*) FROM orders o JOIN customers c ON c.id=o.id',
  'SELECT count(*) FROM orders o JOIN customers c ON c.id=o.client_id OR c.id=1',
  'SELECT count(*) FROM orders WHERE amount>0.0001',
  'SELECT count(*) FROM orders GROUP BY client_id, status, month_start, ordered_on, amount, id, id',
  'SELECT count(*) FROM sales',
  'SELECT count(*) FROM orders ORDER BY 1.5',
 ])assert.throws(()=>parseGrouping(sql),isSelectError,sql);
});

test('11: fixed read-only schemas share the declared keys, no orphaned lines, monetary and calendar invariants hold',()=>{
 assert.deepEqual(groupingSchemas,Object.keys(groupingSnapshots));
 assert.equal(groupingSchemas[0],'lab_example');
 assert.equal(new Set(groupingSchemas).size,groupingSchemas.length);
 assert.doesNotMatch(publicGroupingFixture,/lab_pending|lab_more/);
 assert.ok(publicGroupingFixture.length+hiddenGroupingFixture.length<22000);
 const cents=value=>Math.round(value*100);
 for(const [schema,tables] of Object.entries(groupingSnapshots)){
  const ddl=schema==='lab_example'?publicGroupingFixture:hiddenGroupingFixture;
  assert.ok(ddl.includes('CREATE SCHEMA '+schema+';'));
  for(const [name,rows] of Object.entries(tables)){
   const fields=Object.keys(groupingTypes[name]);
   assert.ok(ddl.includes('CREATE TABLE '+schema+'.'+name+' ('));
   assert.ok(ddl.includes('GRANT SELECT ON '+schema+'.'+name+' TO sql_learner;'));
   const pk=groupingKeys[name].map(key=>fields.indexOf(key));
   assert.ok(pk.every(n=>n>=0));
   assert.equal(new Set(rows.map(row=>pk.map(idx=>row[idx]).join('/'))).size,rows.length);
   assert.ok(rows.every(row=>row.length===fields.length));
  }
  for(const [,customer] of tables.accounts)assert.ok(byId(tables.customers,customer));
  for(const [id,customer,date,month,status,amount] of tables.orders){
   assert.ok(byId(tables.customers,customer));
   assert.equal(month,date.slice(0,7)+'-01');
   assert.ok(['paid','pending','cancelled'].includes(status));
   const lines=tables.order_items.filter(line=>line[0]===id);
   assert.ok(lines.length);
   assert.equal(lines.reduce((total,line)=>total+cents(line[2]),0),cents(amount));
  }
  for(const [order,product] of tables.order_items){
   assert.ok(byId(tables.orders,order));
   assert.ok(byId(tables.products,product));
  }
 }
});

test('11: targeted witnesses cover exact-two vs at-least, statuses, all-NULL balances, remapped ties and calendar edges',()=>{
 assert.deepEqual(rowsFor('bank','lab_more'),[[101,'Aida',3,30.01],[104,'Aida',2,0],[106,'Miras',2,20.02]]);
 assert.deepEqual(byId(rowsFor('bank','lab_null'),106),[106,'Aida',2,null]);
 assert.deepEqual(byId(rowsFor('active','lab_pending'),104),[104,2,300]);
 assert.deepEqual(byId(groupingSnapshots.lab_pending.orders,212),[212,104,'2026-01-04','2026-01-01','pending',900]);
 assert.deepEqual(rowsFor('product','lab_shift').map(row=>row[0]),[32,11,31]);
 assert.deepEqual(byId(rowsFor('month','lab_shift'),'2026-01-01'),['2026-01-01',4,2600]);
 assert.equal(byId(rowsFor('month','lab_shift'),'2025-12-01'),undefined);
 for(const schema of ['lab_low','lab_example'])assert.equal(byId(rowsFor('product',schema),34),undefined);
 assert.deepEqual(byId(rowsFor('product','lab_high'),34),[34,900.01]);
 for(const key of ['active','city','repair','month','product'])assert.deepEqual(rowsFor(key,'lab_unpaid'),[]);
 assert.deepEqual(rowsFor('none','lab_null'),[[103,'Azamat'],[108,'Aida']]);
});

test('11: independent integer-cent reconciliation of every expected report on every snapshot',()=>{
 const groups=(rows,key)=>{
  const out=new Map();
  for(const row of rows){
   const label=key(row);
   if(!out.has(label))out.set(label,[]);
   out.get(label).push(row);
  }
  return [...out];
 };
 const sum=rows=>rows.reduce((n,row)=>n+Math.round(row.at(-1)*100),0)/100;
 const asMultiset=rows=>rows.map(row=>JSON.stringify(row)).sort();
 for(const [schema,{customers,accounts,orders,order_items:items}] of Object.entries(groupingSnapshots)){
  const paid=orders.filter(row=>row[4]==='paid');
  const fees=groups(accounts,row=>row[1]);
  const purchases=groups(paid,row=>row[1]);
  const known=rows=>rows.filter(row=>row[2]!==null);
  const lines=items.filter(row=>byId(paid,row[0]));
  const checks={
   balances:fees.map(([id,rows])=>[id,rows.length,known(rows).length]),
   pairs:groups(orders,row=>row[3]+'/'+row[4]).map(([,rows])=>[rows[0][3],rows[0][4],rows.length]),
   active:purchases.filter(([,rows])=>rows.length>=2).map(([id,rows])=>[id,rows.length,sum(rows)]),
   bank:fees.filter(([,rows])=>rows.length>=2).map(([id,rows])=>
    [id,byId(customers,id)[1],rows.length,known(rows).length?sum(known(rows)):null]),
   none:customers.filter(([id])=>!orders.some(row=>row[1]===id)).map(([id,name])=>[id,name]),
   city:groups(paid,row=>byId(customers,row[1])[2]).map(([city,rows])=>[city,sum(rows)]),
   repair:purchases.map(([id,rows])=>[id,sum(rows)]),
   product:groups(lines,row=>row[1]).map(([id,rows])=>[id,sum(rows)]).filter(([,n])=>n>900)
    .sort((a,b)=>b[1]-a[1]||a[0]-b[0]),
   month:groups(paid,row=>row[3]).map(([month,rows])=>[month,rows.length,sum(rows)])
    .sort((a,b)=>a[0].localeCompare(b[0])),
  };
  for(const [name,rows] of Object.entries(checks)){
   const canonical=groupingTasks['pg-group-'+name].ordered?value=>value:asMultiset;
   assert.deepEqual(canonical(rowsFor(name,schema)),canonical(rows),schema+' '+name);
  }
 }
});
