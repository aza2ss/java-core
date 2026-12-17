import {subqueryTasks} from './subquery-fixtures.mjs';
import {groupingTasks} from './grouping-fixtures.mjs';
import {aggregateTasks} from './aggregate-fixtures.mjs';
import {operationsRows,operationTaskIds,operationTaskColumns,operationOutput} from '../../content/level-1/functions-data.mjs';
import {joinTasks} from './join-fixtures.mjs';

// Private fixture definitions. The four public demo rows alone are shown in the lesson.
// Everything here is synthetic; no training request can select a schema or database.
export const publicRows=Object.freeze([
 [101,'Aida','Almaty'],[102,'Aida',null],[103,'Dana','Astana'],[104,'Miras','Almaty']
]);
const evaluationRows=Object.freeze([
 [208,'Aida',null],[214,'Aida','Shymkent'],[251,'Aida','Astana'],[276,'aida','Almaty'],
 [299,'Aruzhan',null],[317,'Dana',''],[329,'Asel','NULL'],[337,"O'Neil",'Қарағанды']
]);
const quote=value=>value===null?'NULL':typeof value==='number'?String(value):"'"+value.replaceAll("'","''")+"'";
function define(name,rows){
 return 'CREATE SCHEMA '+name+';\n'+
  'CREATE TABLE '+name+'.clients (id integer NOT NULL, name text NOT NULL, city text);\n'+
  'INSERT INTO '+name+'.clients VALUES '+rows.map(row=>'('+row.map(quote).join(', ')+')').join(', ')+';\n'+
  'GRANT USAGE ON SCHEMA '+name+' TO sql_learner;\n'+
  'GRANT SELECT ON '+name+'.clients TO sql_learner;\n';
}
export const publicFixture=define('lab_example',publicRows);
export const hiddenFixture=define('lab_evaluation',evaluationRows);
// Additional duplicates are private to Module 04, preserving the original
// three checks' evaluation dataset and their teaching behavior unchanged.
const projectionRows=Object.freeze([
 ...evaluationRows,
 [348,'Aida','Shymkent'],
 [352,'Aida',null],
]);
export const hiddenProjectionFixture=define('lab_evaluation',projectionRows);
const filterRows=Object.freeze([
 [100,'Dana','Almaty'],[101,'Aida','Shymkent'],[102,'Miras',null],[103,'Dana',null],
 [104,'AID','Astana'],[105,'aida','almaty-east'],[106,'Alida','Astana'],[107,'Anton',''],
 [108,'Miras','NULL'],[109,'Dana','Shymkent'],[110,'Aida',null],[111,'Miras','Alma'],
 [112,'Aide','Karaganda'],[113,'Aid','Taraz'],[114,'Aid','Taraz'],[115,'Asel','Almaty'],
 [116,'Indira','Alm']
]);
export const hiddenFilterFixture=define('lab_evaluation',filterRows);
// Separate Module 06 datasets; insertion order is deliberately not sorted.
export const sortingPublicRows=Object.freeze([
 [104,'Miras','Almaty'],[101,'Aida','Almaty'],[108,'Dana','Astana'],[103,'Dana','Astana'],
 [106,'Aida',null],[102,'Aida',null],[107,'Miras','Shymkent'],[105,'Aida','Astana']
]);
const sortingHiddenRows=Object.freeze([
 [117,'Miras',null],[111,'Dana','Almaty'],[108,'Aida','Astana'],[120,'Aida','Almaty'],
 [107,'Dana','Astana'],[109,'Dana',null],[116,'Aida','Astana'],[105,'Miras','Zhezkazgan'],
 [112,'Dana','Astana'],[115,'Aida','Karaganda'],[104,'Aida','Zhezkazgan'],[103,'Aida','Zhezkazgan'],
 [102,'Miras','Zhezkazgan'],[110,'Dana',''],[106,'Aida','NULL']
]);
export const publicSortingFixture=define('lab_example',sortingPublicRows);
export const hiddenSortingFixture=define('lab_evaluation',sortingHiddenRows);
const functionEvaluationRows=Object.freeze([
 [903,'AidA ',' Branch ','BC--','0.005',999.999,'2026-11-30 23:59:59'],
 [901,'   MiRAS ','   ','','-0.005',1000,'2026-11-01 00:00:00'],
 [904,null,'',null,19.995,-0.005,'2026-11-05 09:05:30'],
 [902,'  ','POS','XY---0',-19.995,0,'2026-10-31 23:59:59'],
 [907,'ZARINA',null,'X9',0,null,'2026-12-01 00:00:00'],
 [909,'o\'nil',' Web   ','N-45',null,1000.01,'2025-11-27 12:00:00'],
 [908,'DANA','ATM','C32',8.004,-999.999,null],
 [905,' AidA','    ','BC--',-9.005,5000,'2026-11-13 12:00:00'],
 [906,'bob',' MOBILE','Ref-8',0.004,0,'2026-11-01 23:59:59'],
 [911,'AIDA','Web','REF-99',1.095,1500,'2026-12-02 00:00:00'],
]);
function defineOperations(name,rows){
 return 'CREATE SCHEMA '+name+';\n'+
  'CREATE TABLE '+name+'.operations (id integer NOT NULL, client_name text, channel text, reference text, amount numeric, balance numeric, posted_at timestamp);\n'+
  'INSERT INTO '+name+'.operations VALUES '+rows.map(row=>'('+row.map(quote).join(', ')+')').join(', ')+';\n'+
  'GRANT USAGE ON SCHEMA '+name+' TO sql_learner;\n'+
  'GRANT SELECT ON '+name+'.operations TO sql_learner;\n';
}
export const publicFunctionsFixture=defineOperations('lab_example',operationsRows);
export const hiddenFunctionsFixture=defineOperations('lab_evaluation',functionEvaluationRows);
// Only exercises that explicitly ask for a PostgreSQL output type require it.
const operationRequiredTypes={
 'pg-fn-month':{month_start:'date'},
 'pg-fn-extract':{month_number:'integer'},
 'pg-fn-ledger':{day_key:'date'},
};
const functionTasks=Object.fromEntries(operationTaskIds.map(id=>[id,{module07:true,columns:operationTaskColumns[id],
 requiredTypes:operationRequiredTypes[id],
 expected:[operationOutput(id),operationOutput(id,functionEvaluationRows)]}]));
const everybody=rows=>rows.map(([id,name])=>[id,name]);
const aida=rows=>everybody(rows.filter(([,name])=>name==='Aida'));
const noCity=rows=>rows.filter(([, ,city])=>city===null).map(([id, ,city])=>[id,city]);
function task(columns,pick){return {columns,expected:[pick(publicRows),pick(evaluationRows)]};}
const uniqueRows=rows=>[...new Map(rows.map(row=>[JSON.stringify(row),row])).values()];
const project=(columns,pick)=>({module04:true,columns,expected:[pick(publicRows),pick(projectionRows)]});
const names=rows=>rows.map(([,name])=>[name]);
const cityName=rows=>rows.map(([,name,city])=>[city,name]);
const cities=rows=>uniqueRows(rows.map(([,,city])=>[city]));
const nextIds=rows=>rows.map(([id])=>[id+1000]);
const pairs=rows=>uniqueRows(rows.map(([,name,city])=>[name,city]));
// Filter-specific datasets distinguish absence, inclusive bounds, case and
// one-character vs arbitrary-length wildcard matches. Earlier tasks unchanged.
const filterTask=(columns,pick)=>({module05:true,columns,expected:[pick(publicRows),pick(filterRows)]});
const afterId=rows=>everybody(rows.filter(([id])=>id>102));
const conditions=rows=>everybody(rows.filter(([id,name,city])=>id>=103&&(city==='Almaty'||name==='Dana')));
const inNames=rows=>everybody(rows.filter(([,name])=>name==='Aida'||name==='Miras'));
const between=rows=>rows.filter(([id])=>id>=102&&id<=103).map(([id])=>[id]);
const pattern=rows=>everybody(rows.filter(([,name])=>name[0]?.toLowerCase()==='a'&&name[2]?.toLowerCase()==='d'));
const independent=rows=>everybody(rows.filter(([id,name,city])=>
 city!==null&&!city.toLowerCase().startsWith('alm')&&(name==='Aida'||name==='Dana'||id>104)));
const sortIndex=Object.freeze({id:0,name:1,city:2});
const key=(field,direction='ASC',nulls=direction==='ASC'?'LAST':'FIRST')=>({field,direction,nulls});
function orderedTask(columns,selection,keys,limit=null,offset=0){
 function compare(a,b){
  for(const {field,direction,nulls} of keys){
   const x=a[sortIndex[field]],y=b[sortIndex[field]];
   if(x===y)continue;
   if(x===null||y===null)return (x===null?1:-1)*(nulls==='FIRST'?-1:1);
   // The toy fixture is ASCII; this matches the container's C collation.
   return (x<y?-1:1)*(direction==='DESC'?-1:1);
  }
  return 0;
 }
 function result(rows){
  const sorted=rows.slice().sort(compare);
  return sorted.slice(offset,limit===null?undefined:offset+limit)
   .map(row=>selection.map(field=>row[sortIndex[field]]));
 }
 return {module06:true,columns,keys,page:{limit,offset},expected:[result(sortingPublicRows),result(sortingHiddenRows)]};
}
export const sqlTasks=Object.freeze({
 ...subqueryTasks,...groupingTasks,...aggregateTasks,...joinTasks,...functionTasks,
 'db-list-clients':task(['id','name'],everybody),
 'db-find-aida':task(['id','name'],aida),
 'db-missing-city':task(['id','city'],noCity),
 'pg-select-client-names':project(['name'],names),
 'pg-select-name-city':project(['city','name'],cityName),
 'pg-select-aliases':project(['customer_id','customer_name'],everybody),
 'pg-select-distinct-cities':project(['city'],cities),
 'pg-select-calculated':project(['next_id'],nextIds),
 'pg-select-distinct-pairs':project(['name','city'],pairs),
 'pg-filter-after-id':filterTask(['id','name'],afterId),
 'pg-filter-conditions':filterTask(['id','name'],conditions),
 'pg-filter-in':filterTask(['id','name'],inNames),
 'pg-filter-between':filterTask(['id'],between),
 'pg-filter-pattern':filterTask(['id','name'],pattern),
 'pg-filter-missing-city':filterTask(['id','city'],noCity),
 'pg-filter-independent':filterTask(['id','name'],independent),
 'pg-sort-ids':orderedTask(['id','name'],['id','name'],[key('id')]),
 'pg-sort-desc':orderedTask(['client_id','name'],['id','name'],[key('id','DESC')]),
 'pg-sort-keys':orderedTask(['city','name','id'],['city','name','id'],[key('city'),key('name','DESC'),key('id')]),
 'pg-sort-ties':orderedTask(['id','name'],['id','name'],[key('name'),key('id','DESC')]),
 'pg-sort-nulls':orderedTask(['id','city'],['id','city'],[key('city','ASC','FIRST'),key('id')]),
 'pg-sort-limit':orderedTask(['id','name'],['id','name'],[key('id')],2,1),
 'pg-sort-second-page':orderedTask(['id','name','city'],['id','name','city'],[key('city','DESC','LAST'),key('name'),key('id')],2,2)
});
