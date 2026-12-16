import test from 'node:test';
import assert from 'node:assert/strict';
import { curriculum } from '../content/level-0/curriculum.mjs';
import { bankingStages, renderBankingProject } from '../content/level-0/banking-project.mjs';
import { foundationNotes, bankingBridges } from '../content/level-0/foundations-plus.mjs';

const locales=['ru','kk','en'];
const enough=['assignment','tokens','whole','object-alias','call','for-loop','array-index','design-polymorphism','error-recover','generic-types'];
const sourceTerms=['next()', 'nextLine()', 'nextInt()', 'nextLong()', 'nextDouble()', 'nextBoolean()'];
const lessons = new Map(curriculum.flatMap(m=>m.lessons.map(l=>['track/'+m.id+'/'+l.id,l])));
const tr=v=>{for(const lang of locales)assert.ok(v[lang]?.trim(),lang);};
test('new explanations target foundational concepts in all three languages',()=>{
  assert.equal(lessons.size,86);
  for(const id of enough) assert.ok(foundationNotes[id]?.sections?.length,id);
  for(const [id,data] of Object.entries(foundationNotes)){
    const lesson=[...lessons.values()].find(l=>l.id===id);
    assert.ok(lesson,id);
    assert.deepEqual(lesson.depth,data.sections,id);
    data.sections.forEach(section=>{tr(section.title);tr(section.text);});
    if(data.table) assert.equal(lesson.table,data.table,id);
  }
});
test('the Scanner reference includes actual typed methods and runnable long input',()=>{
  const lesson=lessons.get('track/variables/tokens');
  assert.deepEqual(lesson.table.rows.map(([method])=>method.en),sourceTerms);
  assert.ok(lesson.code.includes('nextLong()'));
  assert.ok(lesson.input.includes('3000000000'));
  assert.ok(lesson.output.includes('3000000000'));
  for(const lang of locales) assert.ok(lesson.theory[lang].includes('nextLong()'));
});
test('each Banking stage links to real earlier or same-module preparation in all languages',()=>{
  assert.equal(bankingStages.length,14);
  assert.equal(bankingBridges.length,14);
  for(const [i,bridge] of bankingBridges.entries()){
    assert.equal(bridge.stage,i+1);
    assert.ok(bridge.refs.length>=2);
    for(const k of ['goal','needs','practice']) tr(bridge[k]);
    for(const ref of bridge.refs) {
      assert.ok(lessons.has(ref.path),ref.path);
      tr(ref.title);
      assert.ok(curriculum.find(m=>m.id===ref.path.split('/')[1]).bankId<=bridge.stage);
      for(const lang of locales) assert.ok(renderBankingProject(lang,i+1).includes('href="#'+ref.path+'"'),ref.path);
    }
  }
  for(const ref of ['track/variables/whole','track/variables/tokens','track/extras/files-io','track/workflow/ignore'])
    assert.ok(bankingBridges.flatMap(b=>b.refs.map(r=>r.path)).includes(ref));
});

test('Banking stage 2 exercises a balance larger than Integer.MAX_VALUE',()=>{
  const stage=bankingStages[1];
  assert.ok(stage.examples.some(ex=>ex.input.startsWith('3000000000 ') && ex.output.startsWith('3000000000\n')));
});
