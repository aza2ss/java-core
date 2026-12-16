import {modules as legacy, finalTask as legacyFinal, projectIdeas as legacyProjects} from './course.mjs';
import {enCourse, enFinal} from './english-course.mjs';
import {practiceAdditions, gitWorkshop, upgradedLibrary} from './practice-upgrade.mjs';
import {moduleQuestions, finalQuestions, retiredFinalQuestions} from './assessments-upgrade.mjs';
import {gradedPractice, requiredPractice, gradedGit, finalDrills as practiceFinalDrills} from './content/level-0/graded-practice.mjs';
import {taskContracts} from './content/level-0/contracts.mjs';
import {examQuestions} from './content/level-0/exam-bank.mjs';
import {taskHints} from './content/level-0/task-hints.mjs';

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
function applyContract(original){
  const hints=taskHints[original.id];
  const t=hints?{...original,hints,hint:hints[0]}:original;
  const entry=taskContracts[t.id];
  if(!entry)return t;
  const text=Object.fromEntries(['ru','kk','en'].map(lang=>[lang,t.text[lang]+' '+entry.spec[lang]]));
  return {...t,contract:entry.id,contractRevision:entry.revision,text};
}
for(const m of modules)m.tasks=m.tasks.map(applyContract);
Object.assign(finalTask,applyContract(finalTask));
const finalPractice = [upgradedLibrary].map(applyContract);
const finalDrills = practiceFinalDrills.map(applyContract);
const extrasPractice=[{
 id:'graded-extras-renewal-date',grade:'D',optional:false,soloOnly:true,
 title:{ru:'Дата продления',kk:'Ұзарту күні',en:'Renewal date'},
 text:{ru:'Прочитай существующую дату в формате YYYY-MM-DD (год 1900–2099) и целое число дней N (0–366), разделённые пробелом. Прибавь N календарных дней и выведи дату в том же формате. Правильно переходи к новому месяцу и году и учитывай високосные годы.',
 kk:'YYYY-MM-DD пішіміндегі жарамды күнді (жыл 1900–2099) және бос орынмен бөлінген N бүтін күн санын (0–366) оқы. N күнтізбелік күн қосып, күнді сол пішімде шығар. Жаңа айға, жылға өтуді және кібісе жылды ескер.',
 en:'Read a valid date in YYYY-MM-DD (year 1900–2099) and an integer N (0–366), separated by a space. Add N calendar days and print the result in the same format. Handle month and year boundaries, including leap years.'},
 sample:['2024-02-28 1','2024-02-29'],
 hints:[{ru:'Раздели чтение даты и числа дней.',kk:'Күн мен күн санын бөлек оқы.',en:'Read the date and number of days separately.'},
 {ru:'В Java 21 LocalDate.parse читает дату ISO, а plusDays возвращает новую дату.',kk:'Java 21 жүйесінде LocalDate.parse ISO күнін оқиды, plusDays жаңа күнді қайтарады.',en:'In Java 21, LocalDate.parse reads an ISO date, and plusDays returns a new date.'}],
}];
const extensionPractice=[{
 id:'extension-streams-lab',grade:'X',optional:true,
 title:{ru:'Отчёт двумя способами',kk:'Екі тәсілмен есеп жасау',en:'Build the report twice'},
 text:{ru:'Прочитай N (0–100), затем N троек: ID, категория и минуты (0–1000). ID и категория — регистрозависимые ASCII-токены. Игнорируй записи с нулём минут. Для каждой оставшейся категории выведи `категория сумма число_разных_ID` отдельной строкой, в лексикографическом порядке категорий. Если таких записей нет, выведи EMPTY. Реши сначала циклом, затем Stream API: сравни фильтрацию, накопление, удаление дублей и сортировку. Проверка оценивает вывод обоих вариантов, не выбор техники.',
 kk:'N (0–100), содан кейін N үштік оқы: ID, санат және минут (0–1000). ID мен санат — регистрі ескерілетін ASCII токендер. Минуты нөл жазбаларды өткізіп жібер. Әр қалған санат үшін `санат қосынды бірегей_ID_саны` мәндерін жеке жолға, санатты лексикографиялық ретпен шығар. Мұндай жазба болмаса, EMPTY шығар. Алдымен циклмен, кейін Stream API арқылы шешіп, сүзуді, жинақтауды, қайталануды жою мен сұрыптауды салыстыр. Тексеру тәсілді емес, шығысты бағалайды.',
 en:'Read N (0–100), then N triples: ID, category, minutes (0–1000). IDs and categories are case-sensitive ASCII tokens. Ignore records with zero minutes. For each remaining category, print `category total distinct_IDs` on its own line in lexicographic category order. If none remain, print EMPTY. Solve once with loops and once with Stream API; compare filtering, aggregation, deduplication and sorting. The grader checks output, not the chosen technique.'},
 sample:['6 A dev 2 A dev 5 B dev 0 A qa 4 C qa 7 B ops 1','dev 7 1\nops 1 1\nqa 11 2'],
 hints:[{ru:'Сгруппируй записи только после фильтра по минутам.',kk:'Минут бойынша сүзгеннен кейін ғана жазбаларды топта.',en:'Filter zero-minute records before grouping.'},
 {ru:'Подсчёт уникальных ID происходит отдельно для каждой категории.',kk:'Бірегей ID әр санат үшін бөлек саналады.',en:'Deduplicate IDs within each category, not globally.'}],
}];
const legacyQuestions = modules.flatMap(m => m.questions);
for (const m of modules) m.questions = moduleQuestions[m.id];
const questionBank = [...legacyQuestions, ...modules.flatMap(m => m.questions), ...examQuestions, ...retiredFinalQuestions];
export {modules, finalTask, projectIdeas, finalQuestions, questionBank, finalPractice, finalDrills, examQuestions, extrasPractice, extensionPractice};
