import {aggregateOutputs,aggregateTypes,publicAggregateRows} from '../../content/level-1/aggregates-data.mjs';

// Server-only, synthetic exports. Distinguish positive/negative half ties,
// threshold inclusivity, missing values, repeated amounts and empty inputs.
const snapshots=[
 ['lab_example',publicAggregateRows],
 ['lab_evaluation',{
  client_registry:[[201,2],[202,0],[203,1],[204,1]],
  accounts:[[11,201,'-10.01'],[12,201,'-20.00'],[13,203,'0.00'],[14,204,'-10.01']],
  payments:[
   [11,'transfer',201,'10.00'],[12,'transfer',null,'10.00'],[13,'transfer',201,'15.00'],
   [14,'transfer',202,'9.99'],[15,'transfer',203,null],[16,'purchase',203,'99.99'],
   [17,'purchase',204,'0.00'],[18,'refund',201,null],[19,'refund',201,'0.00'],[20,'refund',204,'4.01'],
  ],
 }],
 ['lab_missing',{
  client_registry:[[301,1],[302,0],[303,0]],accounts:[[31,301,null]],
  payments:[[31,'refund',301,null],[32,'purchase',null,null],[33,'transfer',302,null]],
 }],
 ['lab_repeated',{
  client_registry:[[401,1],[402,1]],accounts:[[41,401,'3.99'],[42,402,'4.02']],
  payments:[[41,'transfer',401,'10.00'],[42,'transfer',402,'20.00'],[43,'transfer',401,'20.00'],
   [44,'refund',401,'2.10'],[45,'refund',401,'4.00'],[46,'refund',402,'2.10']],
 }],
 ['lab_empty',{client_registry:[],accounts:[],payments:[]}],
];
const hiddenResults={
 'pg-agg-users':[[4],[3],[2],[0]],
 'pg-agg-coverage':[[4,4],[1,0],[2,2],[0,0]],
 'pg-agg-purchase-range':[[0,99.99],[null,null],[null,null],[null,null]],
 'pg-agg-transfer-sum':[[4,44.99],[0,null],[3,50],[0,null]],
 'pg-agg-identities':[[5,4,3],[1,1,1],[3,3,2],[0,0,0]],
 'pg-agg-fix-mean':[[-10.01],[null],[4.01],[null]],
 'pg-agg-no-accounts':[[1],[2],[0],[0]],
 'pg-agg-empty':[[3,2,4.01,2.01,0,4.01],[1,0,null,null,null,null],[3,3,8.20,2.73,2.10,4],[0,0,null,null,null,null]],
 'pg-agg-audit':[[3,1,35,11.67],[0,0,null,null],[3,2,50,16.67],[0,0,null,null]],
};
export const aggregateTasks=Object.fromEntries(Object.entries(aggregateOutputs).map(([id,{columns,row}])=>
 [id,{module10:true,columns,expected:[row,...hiddenResults[id]].map(result=>[result])}]));
export const aggregateSchemas=snapshots.map(([schema])=>schema);
const literal=value=>value===null?'NULL':typeof value==='number'?String(value):"'"+value.replaceAll("'","''")+"'";
function define([schema,fixture]){
 return 'CREATE SCHEMA '+schema+';\nGRANT USAGE ON SCHEMA '+schema+' TO sql_learner;\n'+
  Object.entries(fixture).map(([relation,rows])=>{
   const full=schema+'.'+relation;
   const fields=Object.entries(aggregateTypes[relation]).map(([key,type])=>key+' '+type).join(', ');
   return 'CREATE TABLE '+full+' ('+fields+');\n'+
    (rows.length?'INSERT INTO '+full+' VALUES '+rows.map(row=>'('+row.map(literal).join(',')+')').join(',')+';\n':'')+
    'GRANT SELECT ON '+full+' TO sql_learner;\n';
  }).join('');
}
export const publicAggregateFixture=define(snapshots[0]);
export const hiddenAggregateFixture=snapshots.slice(1).map(define).join('');
