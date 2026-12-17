// Historical 1-based positions from the first published commit of each module.
// Cross-checked unchanged through every later numbered release and P1-B.
// Never edit this snapshot when adding, moving, or retiring lessons.
export const historicalSqlReadOrder=Object.freeze({
 // bb77bd22ee4eca93d8d13321f66c4f415ab1cc55: content/level-1/database-intro.mjs
 'database-intro':Object.freeze(["why-databases","memory-files-database","postgres-and-sql","tables-and-schema","keys-and-uniqueness","java-to-banking-table","first-select"]),
 // 3a3c79b817e63f7b3a5215cef9e62f4f211877f0: content/level-1/postgresql-intro.mjs
 'postgresql-intro':Object.freeze(["postgresql-components","install-postgresql-windows","connect-local","choose-a-client","database-and-schema","create-clients-table","verify-your-database"]),
 // a7f550d636726bf6f41bcd68fa5292b2c16828e8: content/level-1/postgresql-types.mjs
 'postgresql-types':Object.freeze(["integer-types","exact-and-approximate","text-types","boolean-and-null","date-and-time","uuid-identifiers","java-type-mapping"]),
 // 925a940abb2f07516ea6e43ec9ead6984928a260: content/level-1/select.mjs
 'postgresql-select':Object.freeze(["select-and-from","pick-columns","select-star","column-aliases","distinct-tuples","calculated-columns","sql-comments"]),
 // fdc2d2cd052d14c715c4a2fb1c14b4845a15bf21: content/level-1/filter.mjs
 'postgresql-filter':Object.freeze(["where-comparisons","and-or-not","in-membership","between-inclusive","like-and-ilike","is-null","unknown-in-where"]),
 // eed2e00cf8374ec084eaf1f6e14481955ff3b907: content/level-1/sorting.mjs
 'postgresql-sorting':Object.freeze(["order-by-results","ascending-descending","multiple-sort-keys","stable-order","nulls-placement","limit-offset","stable-pages"]),
});
const safeLessonId=id=>typeof id==='string'&&/^[a-z0-9][a-z0-9-]{0,79}$/.test(id)&&id!=='constructor'&&id!=='prototype';

export function sqlReadLessonIds(moduleId,mark){
 const historic=Object.hasOwn(historicalSqlReadOrder,moduleId)?historicalSqlReadOrder[moduleId]:[];
 const ids=new Set(Array.isArray(mark?.readLessonIds)?mark.readLessonIds.filter(safeLessonId):[]);
 if(Array.isArray(mark?.read))for(const value of mark.read){
  if(safeLessonId(value))ids.add(value);
  if(Number.isSafeInteger(value)&&value>=1&&value<=historic.length)ids.add(historic[value-1]);
 }
 return [...ids];
}

export function migrateSqlReadProgress(records){
 // Called only for the SQL namespace; raw positional fields remain an
 // inert compatibility snapshot, never used to award a newly ordered slot.
 for(const [id,mark] of Object.entries(records??{})){
  if(!mark||typeof mark!=='object'||Array.isArray(mark))continue;
  const stable=sqlReadLessonIds(id,mark);
  if(stable.length||Array.isArray(mark.readLessonIds))mark.readLessonIds=stable;
 }
 return records;
}
