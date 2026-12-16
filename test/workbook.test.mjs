import test from 'node:test';
import assert from 'node:assert/strict';
import {workbook} from '../workbook.mjs';
import {modules} from '../course.mjs';
import {cases} from '../cases.mjs';
test('all seven modules have multistep theory in both languages',()=>{
 assert.equal(modules.length,7);
 let n=0;
 for(const m of modules){const sections=workbook[m.id];assert.ok(sections.length>=2);for(const section of sections){assert.equal(section.length,5);assert.ok(section.every(s=>typeof s==='string'&&s.trim()));n++;}}
 assert.ok(n>=20);
});
test('extended tasks have unique routes, translations and edge cases',()=>{
 const seen=new Set();
 const fresh=modules.flatMap(m=>m.tasks).filter(t=>t.title);
 assert.ok(fresh.length>=12);
 for(const m of modules)for(const t of m.tasks){assert.ok(!seen.has(t.id)&&t.id.startsWith(m.id+'-'));seen.add(t.id);}
 for(const t of fresh){assert.ok(t.title.ru&&t.title.kk&&t.text.ru&&t.text.kk);assert.ok(cases[t.id].length>=3);assert.deepEqual(t.sample,cases[t.id][0]);}
});
