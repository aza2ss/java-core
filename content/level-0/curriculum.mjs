import { lessonsByTrack } from './curriculum-lessons.mjs';

const t=(ru,kk,en)=>({ru,kk,en});
function track(id,legacy,title,banking,sources,tasks,assignedCount,bankId) {
  const lessons=lessonsByTrack[id]??[];
  const taskIds=tasks.split(' ').filter(Boolean);
  const gitIds=id==='workflow'?Array.from({length:8},(_,i)=>'git-lab-'+(i+1)):[];
  const checks=lessons.filter(l=>l.check).map(l=>l.id+'-check');
  const activityIds=[...lessons.map(l=>l.id),...checks].slice(0,assignedCount);
  return {id,legacy,title,lessons,taskIds,activityIds,gitIds,banking,sources,bankId};
}
// Java challenges retain their original identifiers for drafts, grading and deep links.
// An extra prediction is a warm-up, not a second copy of an assigned challenge.
export const curriculum = [
  track('intro','start',t('Знакомство с Java','Java тілімен танысу','Introduction to Java'),
    t('Приветствие клиента','Клиентпен амандасу','Welcome a customer'),
    ['Dev.java · Getting started','JDK 21 · java & javac','Helsinki MOOC · 1'],
    'start-a graded-start-preview',4,1),
  track('variables','start',t('Переменные и типы данных','Айнымалылар мен деректер түрлері','Variables and data types'),
    t('Баланс и ввод суммы','Баланс пен соманы енгізу','Balance and amount input'),
    ['JLS 21 §4–5','Java 21 · Scanner','Helsinki MOOC · 1'],
    'start-b start-workshop-receipt-lines start-formatted-trip start-workshop-assignment-card',6,2),
  track('operators','start',t('Операторы и вычисления','Операторлар мен есептеу','Operators and calculations'),
    t('Пополнение и снятие','Толықтыру мен алу','Deposits and withdrawals'),
    ['JLS 21 §15.14–15.18','Java 21 · Math','Helsinki MOOC · 1'],
    'start-receipt graded-start-time graded-start-label-duration graded-start-packing graded-start-mebibytes',5,3),
  track('conditions','flow',t('Условия и логика','Шарттар мен логика','Conditions and logic'),
    t('Проверка доступных средств','Қолжетімді соманы тексеру','Check available funds'),
    ['JLS 21 §14.9, §14.11, §15.23–15.25','Helsinki MOOC · 1'],
    'flow-a graded-flow-limit flow-workshop-energy-tariff flow-delivery-zone',8,4),
  track('loops','flow',t('Циклы','Циклдер','Loops'),
    t('Меню банкомата','Банкомат мәзірі','ATM menu'),
    ['JLS 21 §14.12–14.16','Helsinki MOOC · 2'],
    'graded-flow-last-stop flow-b flow-c flow-daily-balance flow-workshop-quality-streak graded-flow-transit graded-flow-switch-count',8,5),
  track('functions','methods',t('Методы','Әдістер','Methods'),
    t('Отдельные операции','Жеке операциялар','Separate operations'),
    ['JLS 21 §8.4, §15.12','Helsinki MOOC · 2, 6'],
    'methods-a graded-methods-triple graded-methods-swapped methods-b methods-parking methods-workshop-parcel-bands methods-sum-digits methods-workshop-samples-calibrate graded-methods-passes graded-methods-gcd',2,6),
  track('vectors','arrays',t('Массивы','Массивтер','Arrays'),
    t('История операций','Операциялар тарихы','Transaction history'),
    ['JLS 21 §10','Java 21 · Arrays','Helsinki MOOC · 3'],
    'arrays-b graded-arrays-reverse arrays-workshop-best-drop arrays-longest-rise graded-arrays-range graded-arrays-rotate',6,7),
  track('strings','arrays',t('Строки','Жолдар','Strings'),
    t('Команды по имени','Атаулы командалар','Named commands'),
    ['Java 21 · String, StringBuilder, Pattern','Helsinki MOOC · 3'],
    'arrays-a graded-arrays-endpoints arrays-asset-label arrays-workshop-first-change',6,8),
  track('objects','oop',t('Основы ООП','ОББ негіздері','Object basics'),
    t('Счёт и клиент','Шот пен клиент','Account and customer'),
    ['JLS 21 §6, §8','Helsinki MOOC · 4–6'],
    'oop-a graded-oop-separate graded-oop-battery oop-b oop-two-lamps oop-workshop-counter-sessions oop-thermostat graded-oop-lockers',7,9),
  track('design','oop',t('Принципы ООП','ОББ қағидалары','Object-oriented design'),
    t('Способы оплаты','Төлем тәсілдері','Payment methods'),
    ['JLS 21 §8–9, §15.12','Java 21 · Object','Helsinki MOOC · 9'],
    'oop-workshop-delivery-policy graded-oop-membership',10,10),
  track('exceptions','collections',t('Исключения','Ерекше жағдайлар','Exceptions'),
    t('Ошибочные операции','Қате операциялар','Invalid operations'),
    ['JLS 21 §11, §14.20','Java 21 · Integer, AutoCloseable'],
    'collections-a graded-collections-safe-total',6,11),
  track('containers','collections',t('Коллекции и обобщения','Коллекциялар мен жалпылау','Collections and generics'),
    t('Реестр клиентов','Клиенттер тізілімі','Customer registry'),
    ['Java 21 · java.util','JLS 21 §4.5, §5.1','Helsinki MOOC · 8, 10'],
    'graded-collections-contains collections-b collections-route-unique collections-c collections-workshop-first-single collections-workshop-unique-colors collections-inventory graded-collections-waiting graded-collections-top',9,12),
  track('extras','collections',t('Дополнительные основы Java','Java тілінің қосымша негіздері','Further Java essentials'),
    t('Хранение данных','Деректерді сақтау','Persist data'),
    ['Java 21 · LocalDate, Files, Stream, Optional','JLS 21 §8.9–8.10','Helsinki MOOC · 6, 10'],
    'graded-extras-renewal-date',7,13),
  track('workflow','git',t('Git и самостоятельная разработка','Git және өз бетіңше әзірлеу','Git and independent development'),
    t('История разработки','Әзірлеу тарихы','Project history'),
    ['Pro Git · 1–3','Git · Reference'],
    '',0,14)
];

// Only surface an independent program after its prerequisites. A missing link
// means the learner should finish the local experiment before the next topic.
const afterLesson = {
  entry:'start-a', lines:'graded-start-preview',
  tokens:'start-b', 'read-line':'start-workshop-assignment-card',
  receipt:'start-receipt', remainder:'graded-start-time', updates:'graded-start-packing',
  threshold:'flow-a', branches:'graded-flow-limit', 'short-circuit':'flow-workshop-energy-tariff', switch:'flow-delivery-zone',
  'while-loop':'graded-flow-last-stop', 'for-loop':'flow-b', 'do-while':'flow-c',
  'skip-stop':'graded-flow-switch-count', extremes:'flow-daily-balance', nested:'graded-flow-transit',
  call:'methods-a', 'guard-return':'methods-b', scope:'graded-methods-triple',
  overload:'graded-methods-swapped', decompose:'graded-methods-passes', frames:'graded-methods-gcd',
  'grade-count':'graded-arrays-reverse', 'each-grade':'arrays-b', alias:'arrays-workshop-best-drop',
  'sorted-copy':'graded-arrays-range', 'jagged-rows':'graded-arrays-rotate',
  'slice-code':'arrays-a', 'clean-label':'graded-arrays-endpoints', 'word-groups':'arrays-asset-label',
  'palindrome-builder':'arrays-workshop-first-change',
  'object-method':'graded-oop-separate', 'object-init':'graded-oop-battery', 'object-alias':'oop-two-lamps',
  'object-guard':'oop-b', 'object-static':'oop-a', 'object-final':'graded-oop-lockers',
  'design-interface':'oop-workshop-delivery-policy', 'design-composition':'graded-oop-membership',
  'error-recover':'collections-a', 'error-throw':'graded-collections-safe-total',
  'ordered-list':'graded-collections-contains', 'unique-sets':'collections-b',
  'map-registry':'collections-c', 'double-ended-queue':'graded-collections-waiting',
  'iterating-safely':'collections-workshop-first-single', 'generic-types':'collections-workshop-unique-colors',
  'boxing-values':'collections-inventory', 'comparing-records':'graded-collections-top',
  'calendar-date':'graded-extras-renewal-date'
};
for(const m of curriculum) for (const [i,l] of m.lessons.entries()){
  l.practiceId=afterLesson[l.id]??null;
  l.prerequisite=i?m.lessons[i-1].title:curriculum[m.bankId-2]?.title??null;
}
