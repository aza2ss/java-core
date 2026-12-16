import {test} from 'node:test';
import assert from 'node:assert/strict';
import {modules} from '../course.mjs';
import {practiceAdditions} from '../practice-upgrade.mjs';
import {gradedPractice, requiredPractice, finalDrills, gradedGit} from '../content/level-0/graded-practice.mjs';
import {gradedCases} from '../server/cases/graded-practice.mjs';

const languages=['ru','kk','en'];
const localized = value => languages.every(lang => typeof value[lang]==='string' && value[lang].trim().length>0);

test('graded practice is independent, translated, and shares sample with private fixtures', () => {
  const ids = new Set(modules.flatMap(m => [...m.tasks,...(practiceAdditions[m.id] ?? [])]).map(t=>t.id));
  const tasks = [...Object.values(gradedPractice).flat(),...finalDrills];
  for (const task of tasks) {
    assert.ok(!ids.has(task.id),task.id);
    ids.add(task.id);
    assert.ok(localized(task.title) && localized(task.text),task.id);
    assert.deepEqual(gradedCases[task.id][0],task.sample);
    assert.ok(gradedCases[task.id].length >= (task.id==='graded-start-preview' ? 1 : 3),task.id);
    assert.ok(gradedCases[task.id].every(pair=>[2,3].includes(pair.length) && pair.every(v=>typeof v==='string') &&
      (!pair[2] || ['zero','negative','boundary','duplicate','state','empty','format','behavior'].includes(pair[2]))),task.id);
    assert.ok(!('cases' in task),task.id);
  }
  assert.deepEqual(Object.keys(gradedCases).sort(),tasks.map(t=>t.id).sort());
});

test('each coding module includes all four required grades and a challenge', () => {
  for (const m of modules.filter(m=>m.id!=='git')) {
    const tasks = [...m.tasks, ...practiceAdditions[m.id], ...gradedPractice[m.id]];
    const grades = requiredPractice[m.id].map(id=>tasks.find(t=>t.id===id)?.grade);
    assert.deepEqual(grades,['A','B','C','D'],m.id);
    assert.ok(gradedPractice[m.id].some(t=>t.grade==='X' && t.optional),m.id);
  }
  assert.equal(finalDrills.length,3);
  assert.ok(finalDrills.every(t=>t.assessment && !('hint' in t) && !('hints' in t)));
  assert.ok(gradedGit.length>=2 && gradedGit.every(t=>t.manual && !gradedCases[t.id] && localized(t.check)));
});
