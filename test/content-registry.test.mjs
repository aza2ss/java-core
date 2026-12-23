import test from 'node:test';
import assert from 'node:assert/strict';
import {levelRegistry,getLevel,availableLevel} from '../src/app/registry.mjs';
import {contentRegistry as r,checkContentRegistry} from '../src/content/registry.mjs';
import {curriculum} from '../content/level-0/curriculum.mjs';
import {modules,finalTask,finalDrills,finalPractice,questionBank} from '../course-runtime.mjs';
import {extensionLessons} from '../content/extension/lessons.mjs';
import {targetedPractice} from '../content/level-0/targeted-practice.mjs';

test('publish status and stable level IDs do not depend on learner progress',()=>{
  assert.deepEqual(levelRegistry.map(l=>l.id),['level-0','level-1','level-2','level-3','level-4']);
  assert.equal(availableLevel(),getLevel('level-0'));
  assert.equal(getLevel('bad'),undefined);
  assert.deepEqual(levelRegistry.map(l=>l.status),['available','available','planned','planned','planned']);
  assert.deepEqual(r.levels['level-1'].moduleIds,['database-intro','postgresql-intro','postgresql-types','postgresql-select','postgresql-filter','postgresql-sorting','postgresql-functions','postgresql-relationships','postgresql-joins','postgresql-aggregates','postgresql-grouping','postgresql-subqueries','postgresql-ddl','postgresql-normalization','postgresql-design','postgresql-crud','postgresql-transactions','postgresql-indexes','advanced-git','teamwork']);
  for(const id of r.levels['level-1'].moduleIds)assert.equal(r.lessons.filter(l=>l.moduleId===id).length,id==='advanced-git'?11:id==='postgresql-crud'?10:['postgresql-joins','postgresql-transactions','teamwork'].includes(id)?9:['postgresql-functions','postgresql-relationships','postgresql-aggregates','postgresql-subqueries','postgresql-ddl','postgresql-normalization','postgresql-design','postgresql-indexes'].includes(id)?8:7);
  assert.equal(r.modules.find(m=>m.id==='postgresql-intro').route,'sql/postgresql');
  assert.equal(r.modules.find(m=>m.id==='postgresql-types').route,'sql/types');
  assert.equal(r.modules.find(m=>m.id==='postgresql-filter').route,'sql/filter');
  assert.equal(r.modules.find(m=>m.id==='postgresql-sorting').route,'sql/sorting');
  assert.equal(r.modules.find(m=>m.id==='postgresql-functions').route,'sql/functions');
  assert.equal(r.modules.find(m=>m.id==='postgresql-relationships').route,'sql/relationships');
  assert.equal(r.tasks.filter(t=>t.levelId==='level-1'&&t.kind==='schema').length,54);
  assert.equal(r.modules.find(m=>m.id==='postgresql-joins').route,'sql/joins');
  assert.equal(r.modules.find(m=>m.id==='postgresql-aggregates').route,'sql/aggregates');
  assert.equal(r.modules.find(m=>m.id==='postgresql-subqueries').route,'sql/subqueries');
  assert.equal(r.modules.find(m=>m.id==='postgresql-ddl').route,'sql/ddl');
  assert.equal(r.modules.find(m=>m.id==='postgresql-normalization').route,'sql/normalization');
  assert.equal(r.modules.find(m=>m.id==='postgresql-design').route,'sql/design');
  assert.equal(r.modules.find(m=>m.id==='postgresql-crud').route,'sql/crud');
  assert.equal(r.modules.find(m=>m.id==='postgresql-transactions').route,'sql/transactions');
  assert.equal(r.modules.find(m=>m.id==='postgresql-indexes').route,'sql/indexes');
  assert.equal(r.tasks.filter(t=>t.levelId==='level-1'&&t.kind==='sql').length,67);
  for(const l of levelRegistry.slice(2)) {
    assert.deepEqual(r.levels[l.id].moduleIds,[]);
    for(const key of ['modules','lessons','tasks','questions','projects']) assert.ok(r[key].every(x=>x.levelId!==l.id),key);
  }
});
test('normalize existing content without changing IDs or confusing core and extras',()=>{
  assert.deepEqual(r.modules.filter(m=>m.levelId==='level-0').map(m=>m.id),curriculum.map(m=>m.id));
  assert.deepEqual(r.lessons.filter(l=>l.scope==='core'&&l.levelId==='level-0').map(l=>l.id),curriculum.flatMap(m=>m.lessons.map(l=>l.id)));
  assert.deepEqual(r.lessons.filter(l=>l.scope==='extension').map(l=>l.id),extensionLessons.map(l=>l.id));
  assert.equal(r.tasks.filter(t=>t.scope==='core'&&t.kind==='java').length,64);
  assert.equal(r.tasks.filter(t=>t.scope==='core'&&t.kind==='git').length,8);
  assert.equal(r.tasks.filter(t=>t.scope==='targeted').length,13);
  assert.equal(r.projects.length,14);
  assert.deepEqual(r.tasks.filter(t=>t.scope==='assessment').map(t=>t.id).sort(),[finalTask,...finalPractice,...finalDrills].map(t=>t.id).sort());
  assert.deepEqual(r.tasks.filter(t=>t.scope==='targeted').map(t=>t.id),Object.values(targetedPractice).flat().map(t=>t.id));
  const oldQuestionIds=new Set(questionBank.map(q=>q.id));
  assert.ok([...oldQuestionIds].every(id=>r.questions.some(q=>q.id===id)));
  assert.equal(r.questions.filter(q=>q.scope==='module'&&q.levelId==='level-0').length,101);
  assert.equal(r.questions.filter(q=>q.scope==='final').length,112);
});
test('legacy lesson, module, extension, and task links retain published paths',()=>{
  for(const {id} of modules) {
    assert.equal(r.legacyRoutes[id].path,id);
    assert.equal(r.legacyRoutes['quiz/'+id].path,'quiz/'+id);
  }
  for(const m of curriculum) for(const l of m.lessons) if(l.legacy) {
    const route='lesson/'+l.legacy;
    assert.equal(r.legacyRoutes[route].path,route);
    assert.deepEqual(r.legacyRoutes[route].relatedIds,['lesson:'+l.id]);
  }
  for(const l of extensionLessons) assert.equal(r.legacyRoutes['extension/'+l.id].targetId,'lesson:'+l.id);
  for(const m of modules) for(const t of m.tasks) assert.equal(r.legacyRoutes['task/'+t.id].targetId,'task:'+t.id);
});
test('reference validation covers the real content and detects missing locales, references and cycles',()=>{
  assert.deepEqual(checkContentRegistry(),[]);
  const x=structuredClone(r);
  assert.equal(r.tasks.find(t=>t.id==='pg-sort-ids').orderPolicy,'exact');
  assert.equal(r.tasks.find(t=>t.id==='pg-filter-after-id').orderPolicy,'any');
  x.tasks.find(t=>t.id==='pg-sort-ids').orderPolicy='reversed';
  x.lessons.find(l=>l.id==='assignment').title.en='';
  x.lessons.find(l=>l.id==='assignment').questionIds.push('missing-question');
  x.modules[0].prerequisiteIds.push('module:workflow');
  x.modules[0].sourceIds.push('missing-source');
  x.levels['level-1'].moduleIds.push('intro');
  const codes=checkContentRegistry(x).map(issue=>issue.code);
  for(const code of ['locale','missing-ref','prerequisite-cycle','prerequisite-order','level-content','sql-task-contract']) assert.ok(codes.includes(code),code);
});

test('historical storage strings can coexist without colliding in normalized question keys',()=>{
  const matching=r.questions.filter(q=>q.storageId==='read-line');
  assert.deepEqual(matching.map(q=>q.id).sort(),['lesson-predict-read-line','read-line']);
  assert.deepEqual(matching.map(q=>q.storageScope).sort(),['lessonChecks','quiz']);
  assert.equal(r.questions.find(q=>q.id==='extension-streams').storageId,'streams');
});
test('source and project references use actual content and enforce ordering',()=>{
  const project=r.projects.find(p=>p.id==='bank-2');
  assert.ok(project.prerequisiteIds.includes('project:bank-1'));
  assert.ok(project.prerequisiteIds.includes('lesson:tokens'));
  const vars=r.modules.find(m=>m.id==='variables');
  assert.ok(vars.sourceIds.every(id=>r.sources.some(s=>s.id===id&&s.kind==='label'&&s.url===null)));
  const strings=r.lessons.find(l=>l.id==='identity');
  assert.ok(strings.sourceIds.length&&strings.sourceIds.every(id=>r.sources.some(s=>s.id===id&&s.kind==='url')));
  const invalid=structuredClone(r);
  invalid.projects[0].prerequisiteIds.push('lesson:tokens');
  invalid.legacyRoutes['lesson/start/2'].relatedIds.push('lesson:not-in-course');
  const codes=checkContentRegistry(invalid).map(i=>i.code);
  assert.ok(codes.includes('missing-ref'));
  assert.ok(codes.includes('prerequisite-order'));
});
