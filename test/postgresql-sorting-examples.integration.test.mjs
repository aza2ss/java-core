
import assert from 'node:assert/strict';
import test from 'node:test';
import {postgresqlSorting} from '../content/level-1/sorting.mjs';
import {parseSorting} from '../server/sql/select.mjs';
import {runPostgres} from '../server/sql/runner.mjs';

test('published sorting lesson examples match the exact rows from local PostgreSQL 18',
 {skip:process.env.CHECK_POSTGRES_SQL!=='1',timeout:120000},async()=>{
  assert.equal(postgresqlSorting.lessons.length,7);
  for(const {id,example} of postgresqlSorting.lessons){
   assert.equal(example.language,'sql',id);
   assert.ok(example.code?.trim(),id);
   const plan=parseSorting(example.code);
   assert.deepEqual(plan.columns,example.columns,id);
   const result=await runPostgres(plan);
   assert.equal(result.status,'ok',id);
   assert.deepEqual(result.sets,[example.rows],id);
  }
 });
