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
 [104,'AID','ALMATY'],[105,'aida','almaty-east'],[106,'Alida','Astana'],[107,'Anton',''],
 [108,'Miras','NULL'],[109,'Dana','Shymkent'],[110,'Aida',null],[111,'Miras','Alma'],
 [112,'Aide','Karaganda'],[113,'Aid','Taraz'],[114,'Aid','Taraz'],[115,'Asel','Almaty'],
 [116,'Indira','Alm']
]);
export const hiddenFilterFixture=define('lab_evaluation',filterRows);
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
export const sqlTasks=Object.freeze({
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
 'pg-filter-independent':filterTask(['id','name'],independent)
});
