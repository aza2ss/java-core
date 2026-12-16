import {modules as legacy, finalTask as legacyFinal, projectIdeas as legacyProjects} from './course.mjs';
import {enCourse, enFinal} from './english-course.mjs';
import {practiceAdditions, gitWorkshop, upgradedLibrary} from './practice-upgrade.mjs';
import {moduleQuestions, finalQuestions} from './assessments-upgrade.mjs';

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
  m.tasks.push(...(practiceAdditions[m.id] ?? []));
  if (m.id === 'git') m.gitWorkshop = gitWorkshop;
}
const finalPractice = [upgradedLibrary];
const legacyQuestions = modules.flatMap(m => m.questions);
for (const m of modules) m.questions = moduleQuestions[m.id];
const questionBank = [...legacyQuestions, ...modules.flatMap(m => m.questions), ...finalQuestions];
export {modules, finalTask, projectIdeas, finalQuestions, questionBank, finalPractice};
