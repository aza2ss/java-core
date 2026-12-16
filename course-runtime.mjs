import {modules as legacy, finalTask as legacyFinal, projectIdeas as legacyProjects} from './course.mjs';
import {enCourse, enFinal} from './english-course.mjs';
import {practiceAdditions, gitWorkshop, upgradedLibrary} from './practice-upgrade.mjs';
import {moduleQuestions, finalQuestions, retiredFinalQuestions} from './assessments-upgrade.mjs';
import {gradedPractice, requiredPractice, gradedGit, finalDrills} from './content/level-0/graded-practice.mjs';

const modules = structuredClone(legacy);
const finalTask = structuredClone(legacyFinal);
const projectIdeas = structuredClone(legacyProjects);
function addEnglish(target, value) {
  if (target && typeof value === 'string' && value.trim()) target.en = value;
}
for (const m of modules) {
  const en = enCourse[m.id];
  for (const k of ['title','theory','plain','practice','simpleInput']) addEnglish(m[k], en[k]);
  for (const [i, x] of (m.sections ?? []).entries()) {
    addEnglish(x.title, en.sections?.[i]?.title);
    addEnglish(x.text, en.sections?.[i]?.text);
  }
  for (const t of m.tasks) {
    const v = en.tasks[t.id];
    for (const k of ['title','text','hint']) addEnglish(t[k], v?.[k]);
  }
  for (const q of m.questions) {
    const v = en.questions[q.id];
    addEnglish(q.question, v.question);
    addEnglish(q.why, v.why);
    q.options.forEach((o, i) => addEnglish(o, v.options[i]));
  }
}
addEnglish(finalTask.text, enFinal.text);
addEnglish(finalTask.hint, enFinal.hint);
projectIdeas.forEach((item, i) => addEnglish(item.requirements, enFinal.projects[i]));

for (const m of modules) {
  // Keep original A/B IDs as the first two milestones, including saved drafts/results.
  const required = new Set([
    ...m.tasks.filter(t => !t.optional && (t.grade === 'A' || t.grade === 'B')).map(t => t.id),
    ...(requiredPractice[m.id] ?? []).slice(2),
  ]);
  const byId = new Map([
    ...m.tasks, ...(practiceAdditions[m.id] ?? []), ...(gradedPractice[m.id] ?? []),
  ].map(t => [t.id, t]));
  m.tasks = [...byId.values()].map(t => ({...t, optional:!required.has(t.id)}));
  if (m.id === 'git') {
    m.gitWorkshop = gitWorkshop;
    m.gitPractice = gradedGit;
  }
}
const finalPractice = [upgradedLibrary];
const legacyQuestions = modules.flatMap(m => m.questions);
for (const m of modules) m.questions = moduleQuestions[m.id];
const questionBank = [...legacyQuestions, ...modules.flatMap(m => m.questions), ...finalQuestions, ...retiredFinalQuestions];
export {modules, finalTask, projectIdeas, finalQuestions, questionBank, finalPractice, finalDrills};
