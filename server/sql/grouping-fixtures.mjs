// Isolated synthetic data, not an extension of the earlier modules. Only
// lab_example is public. No submitted values participate in fixture setup.
export const groupingTypes={
 customers:{id:'integer',name:'text',city:'text'},
 accounts:{id:'integer',client_id:'integer',balance:'numeric(12,2)'},
 orders:{id:'integer',client_id:'integer',ordered_on:'date',month_start:'date',status:'text',amount:'numeric(12,2)'},
 products:{id:'integer',name:'text'},
 order_items:{order_id:'integer',product_id:'integer',line_total:'numeric(12,2)'},
};
export const groupingKeys={
 customers:['id'],accounts:['id'],orders:['id'],products:['id'],order_items:['order_id','product_id'],
};
const optional=new Set(['customers.city','accounts.balance']);
const example={
 customers:[
  [101,'Aida','Almaty'],[102,'Dias','Astana'],[103,'Azamat','Almaty'],[104,'Aida',null],[105,'Dana','Astana'],[106,'Miras',null],[107,'Nura','Semey'],
 ],
 accounts:[
  [1,101,10.01],[2,101,20],[3,102,0],[4,104,null],[5,106,10.01],[6,106,10.01],
 ],
 orders:[
  [201,101,'2025-01-31','2025-01-01','paid',500],
  [202,101,'2025-12-31','2025-12-01','paid',500],
  [203,102,'2026-01-01','2026-01-01','paid',1500],
  [204,104,'2026-01-02','2026-01-01','paid',100],
  [205,106,'2026-01-20','2026-01-01','paid',500],
  [206,102,'2026-01-31','2026-01-01','cancelled',5000],
  [207,105,'2026-02-01','2026-02-01','pending',600],
  [208,101,'2026-02-02','2026-02-01','paid',500],
  [209,104,'2026-02-03','2026-02-01','paid',200],
  [210,106,'2026-02-28','2026-02-01','paid',400],
  [211,107,'2026-03-01','2026-03-01','cancelled',100],
 ],
 products:[
  [31,'Pen'],[32,'Tea'],[33,'Cup'],[34,'Bag'],[35,'Book'],
 ],
 order_items:[
  [201,31,200],[201,32,300],[202,33,500],[203,32,600],[204,31,100],[205,33,500],[206,34,5000],[207,32,600],[208,31,300],[208,32,200],[209,32,200],[210,31,400],[211,31,100],[203,34,900],
 ],
};
const {customers,accounts,orders,products,order_items:lines}=example;
function boundary(amount,lineTotal){
 return {...example,
  orders:orders.map(row=>row[0]===203?[...row.slice(0,5),amount]:row),
  order_items:lines.map(row=>row[0]===203&&row[1]===34?[203,34,lineTotal]:row),
 };
}
const remap=id=>id===33?11:id;
export const groupingSnapshots={
 lab_example:example,
 // Same names, known zero, all unknown, and an extra cancelled-only buyer.
 lab_null:{...example,
  customers:[...customers.map(row=>row[0]===106?[106,'Aida',null]:row),[108,'Aida',null],[109,'Aida','Semey']],
  accounts:[...accounts.slice(0,3),[4,104,0],[5,106,null],[6,106,null]],
  orders:[...orders,[213,109,'2026-03-01','2026-03-01','cancelled',100]],
  order_items:[...lines,[213,31,100]],
 },
 lab_more:{...example,accounts:[...accounts,[7,104,0],[8,101,null]]},
 lab_pending:{...example,
  orders:[...orders,[212,104,'2026-01-04','2026-01-01','pending',900]],
  order_items:[...lines,[212,31,900]],
 },
 // Reorder the physical input, move a payment past New Year and invert a tie.
 lab_shift:{
  customers:[...customers].reverse(),accounts:[...accounts].reverse(),
  orders:orders.map(row=>row[0]===202?[202,101,'2026-01-01','2026-01-01','paid',500]:row).reverse(),
  products:products.map(([id,name])=>[remap(id),name]).reverse(),
  order_items:lines.map(([order,id,value])=>[order,remap(id),value]).reverse(),
 },
 lab_low:boundary(1499.99,899.99),
 lab_high:boundary(1500.01,900.01),
 // Two paid customers in Astana. Order 202 still totals 500 after splitting.
 lab_split:{...example,
  orders:orders.map(row=>row[0]===207?[...row.slice(0,4),'paid',600]:row),
  order_items:[...lines.map(row=>row[0]===202?[202,33,200]:row),[202,32,300]],
 },
 lab_unpaid:{...example,orders:orders.map(row=>row[4]==='paid'?[...row.slice(0,4),'cancelled',row[5]]:row)},
};
export const groupingSchemas=Object.freeze(Object.keys(groupingSnapshots));

// Explicit expected reports. A snapshot only lists reports that change from
// the public sample; the exact same ordered schema list drives the runner.
const columns={
 balances:['client_id','n','known'],
 pairs:['month_start','status','n'],
 active:['client_id','paid_n','total'],
 bank:['id','name','accounts_count','total_balance'],
 none:['id','name'],
 city:['city','revenue'],
 repair:['client_id','revenue'],
 product:['product_id','revenue'],
 month:['month_start','paid_n','revenue'],
};
const sample={
 balances:[[101,2,2],[102,1,1],[104,1,0],[106,2,2]],
 pairs:[['2025-01-01','paid',1],['2025-12-01','paid',1],['2026-01-01','paid',3],['2026-01-01','cancelled',1],['2026-02-01','pending',1],['2026-02-01','paid',3],['2026-03-01','cancelled',1]],
 active:[[101,3,1500],[104,2,300],[106,2,900]],
 bank:[[101,'Aida',2,30.01],[106,'Miras',2,20.02]],
 none:[[103,'Azamat']],
 city:[['Almaty',1500],['Astana',1500],[null,1200]],
 repair:[[101,1500],[102,1500],[104,300],[106,900]],
 product:[[32,1300],[31,1000],[33,1000]],
 month:[['2025-01-01',1,500],['2025-12-01',1,500],['2026-01-01',3,2100],['2026-02-01',3,1100]],
};
function paidBoundary(total,january,product){
 return {
  city:[['Almaty',1500],['Astana',total],[null,1200]],
  repair:[[101,1500],[102,total],[104,300],[106,900]],
  month:[...sample.month.slice(0,2),['2026-01-01',3,january],sample.month[3]],
  product,
 };
}
const results={
 lab_example:{},
 lab_null:{
  balances:[[101,2,2],[102,1,1],[104,1,1],[106,2,0]],
  bank:[[101,'Aida',2,30.01],[106,'Aida',2,null]],
  none:[[103,'Azamat'],[108,'Aida']],
  pairs:[...sample.pairs.slice(0,6),['2026-03-01','cancelled',2]],
 },
 lab_more:{
  balances:[[101,3,2],[102,1,1],[104,2,1],[106,2,2]],
  bank:[[101,'Aida',3,30.01],[104,'Aida',2,0],[106,'Miras',2,20.02]],
 },
 lab_pending:{pairs:[...sample.pairs,['2026-01-01','pending',1]]},
 lab_shift:{
  pairs:[sample.pairs[0],['2026-01-01','paid',4],...sample.pairs.slice(3)],
  product:[[32,1300],[11,1000],[31,1000]],
  month:[sample.month[0],['2026-01-01',4,2600],sample.month[3]],
 },
 lab_low:paidBoundary(1499.99,2099.99,sample.product),
 lab_high:paidBoundary(1500.01,2100.01,[...sample.product,[34,900.01]]),
 lab_split:{
  pairs:[...sample.pairs.slice(0,4),['2026-02-01','paid',4],sample.pairs[6]],
  city:[['Almaty',1500],['Astana',2100],[null,1200]],
  repair:[...sample.repair,[105,600]],
  product:[[32,2200],[31,1000]],
  month:[...sample.month.slice(0,3),['2026-02-01',4,1700]],
 },
 lab_unpaid:{
  pairs:[['2025-01-01','cancelled',1],['2025-12-01','cancelled',1],['2026-01-01','cancelled',4],
   ['2026-02-01','pending',1],['2026-02-01','cancelled',3],['2026-03-01','cancelled',1]],
  city:[],active:[],repair:[],product:[],month:[],
 },
};
const sorting={product:[['revenue','desc'],['product_id','asc']],month:[['month_start','asc']]};
export const groupingTasks=Object.fromEntries(Object.entries(columns).map(([name,labels])=>[
 'pg-group-'+name,{module11:true,columns:labels,ordered:Boolean(sorting[name]),keys:sorting[name]??[],
  expected:groupingSchemas.map(schema=>results[schema][name]??sample[name])},
]));

const literal=value=>value===null?'NULL':typeof value==='number'?String(value):"'"+value.replaceAll("'","''")+"'";
function define(schema){
 // Real primary keys also let PG infer the dependency of c.name on c.id.
 const setup=['CREATE SCHEMA '+schema+';','GRANT USAGE ON SCHEMA '+schema+' TO sql_learner;'];
 for(const [name,rows] of Object.entries(groupingSnapshots[schema])){
  const table=schema+'.'+name;
  const fields=Object.entries(groupingTypes[name]).map(([field,type])=>
   field+' '+type+(optional.has(name+'.'+field)?'':' NOT NULL'));
  fields.push('PRIMARY KEY ('+groupingKeys[name].join(',')+')');
  setup.push('CREATE TABLE '+table+' ('+fields.join(',')+');',
   'INSERT INTO '+table+' VALUES '+rows.map(row=>'('+row.map(literal).join(',')+')').join(',')+';',
   'GRANT SELECT ON '+table+' TO sql_learner;');
 }
 return setup.join('\n')+'\n';
}
export const publicGroupingFixture=define(groupingSchemas[0]);
export const hiddenGroupingFixture=groupingSchemas.slice(1).map(define).join('');
