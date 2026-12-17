import {publicJoinRows,joinTaskIds,joinTaskColumns,expectedJoinRows} from '../../content/level-1/joins-data.mjs';

// A different fictional bank, including both equal display names and unrelated
// IDs. It varies zero-match rows, nullable account IDs and repeated operations.
const evaluation=Object.freeze({
 customers:[[61,'Leila',null],[62,'Arman',61],[63,'Leila',61],[64,'Dana',62],[65,'Azat',null],[66,'Dana',64]],
 accounts:[[701,61,'open'],[702,61,'open'],[703,62,'closed'],[704,62,'closed'],[705,63,'open'],[706,64,'closed'],[707,65,'open']],
 operations:[[951,701,'posted','credit'],[952,701,'posted','debit'],[953,702,'pending','credit'],[954,703,'posted','credit'],
  [955,703,'posted','credit'],[956,704,'posted','debit'],[957,705,'pending','credit'],[958,null,'posted','credit'],
  [959,707,'posted','debit'],[960,null,'pending','debit']],
 channels:[['desk'],['mobile'],['kiosk']],slots:[['morning'],['evening']],
});
const cols={
 customers:s=>'id integer PRIMARY KEY, name text NOT NULL, referrer_id integer REFERENCES '+s+'.customers(id)',
 accounts:s=>'id integer PRIMARY KEY, customer_id integer NOT NULL REFERENCES '+s+'.customers(id), status text NOT NULL',
 operations:s=>'id integer PRIMARY KEY, account_id integer REFERENCES '+s+'.accounts(id), status text NOT NULL, kind text NOT NULL',
 channels:()=> 'code text PRIMARY KEY', slots:()=> 'code text PRIMARY KEY',
};
const literal=value=>value===null?'NULL':typeof value==='number'?String(value):"'"+value.replaceAll("'","''")+"'";
function fixtures(schema,fixture){
 return 'CREATE SCHEMA '+schema+';\nGRANT USAGE ON SCHEMA '+schema+' TO sql_learner;\n'+
  Object.entries(cols).map(([name,columns])=>{
   const full=schema+'.'+name;
   return 'CREATE TABLE '+full+' ('+columns(schema)+');\n'+
    'INSERT INTO '+full+' VALUES '+fixture[name].map(row=>'('+row.map(literal).join(',')+')').join(',')+';\n'+
    'GRANT SELECT ON '+full+' TO sql_learner;\n';
  }).join('');
}
export const publicJoinFixture=fixtures('lab_example',publicJoinRows);
export const hiddenJoinFixture=fixtures('lab_evaluation',evaluation);
export const joinTasks=Object.fromEntries(joinTaskIds.map(id=>[id,{module09:true,columns:joinTaskColumns[id],
 expected:[expectedJoinRows(id),expectedJoinRows(id,evaluation)]}]));
