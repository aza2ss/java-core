import {operationsFixture,operationTaskIds,operationTaskColumns,operationOutput} from './functions-data.mjs';
import {functionsLessons,functionsSources,local as t} from './functions-lessons.mjs';
import {functionsCheckpoint} from './functions-checkpoint.mjs';

const task=(i,stage,title,prompt,starter,hints=[])=>{
 const id=operationTaskIds[i];
 return {id,stage,title:t(title),prompt:t(prompt),starter,hints:hints.map(t),columns:operationTaskColumns[id],
  expectedRows:operationOutput(id),order:'any',independent:stage==='capstone'};
};
const tasks=[
 task(0,'A','Ключ имени клиента | Клиент атының кілті | Client name key',
  'Из operations верни id и name_key. У имени убери пробелы по краям и переведи буквы в нижний регистр. Не меняй NULL на пустую строку. | operations ішінен id және name_key қайтар. Аттың шеткі бос орындарын алып, кіші әріпке ауыстыр. NULL-ды бос жолға алмастырма. | Return id and name_key from operations. Trim spaces off the ends of the name and lowercase it. Keep NULL distinct from an empty string.',
  'SELECT id, LOWER(TRIM(...)) AS name_key\nFROM operations;',[
   'Обе обработки применяются к client_name. | Екі өңдеу де client_name өрісіне жасалады. | Apply both transformations to client_name.'
  ]),
 task(1,'A','Подпись для ссылки на операцию | Операция сілтемесінің белгісі | Operation reference label',
  'Из operations верни id и receipt_label: текст Ref: с пробелом, затем reference. При NULL в reference оставь только префикс вместе с пробелом. | operations ішінен id және receipt_label қайтар: Ref: мәтіні, бос орын, кейін reference. reference NULL болса, префикс пен одан кейінгі бос орынды қалдыр. | Return id and receipt_label from operations: the text Ref: followed by a space and reference. If reference is NULL, keep just the prefix including its space.',
  "SELECT id, CONCAT('Ref: ', ...) AS receipt_label\nFROM operations;",[
   'CONCAT пропускает NULL; эквивалентная склейка с явной подстановкой пустого текста тоже подойдёт. | CONCAT NULL-ды өткізіп жібереді; бос мәтінді анық қойып біріктірген балама да жарайды. | CONCAT skips NULL; concatenation with an explicit empty-string fallback works too.'
  ]),
 task(2,'B','Короткий код без дефисов | Дефиссіз қысқа код | Short reference without hyphens',
  'Верни id и short_ref. Удали все дефисы из reference, затем возьми первые три символа оставшегося кода. Короткий код не дополняй; NULL оставь NULL. | id және short_ref қайтар. reference ішіндегі барлық дефисті өшіріп, қалған кодтың алғашқы үш таңбасын ал. Қысқа кодты толтырма; NULL сол күйінде қалсын. | Return id and short_ref. Remove every hyphen from reference, then take the first three remaining characters. Do not pad short values; leave NULL as NULL.',
  '',[
   'Замени дефисы на пустую строку, затем примени SUBSTRING(text, start, count). | Дефисті бос жолға ауыстыр, кейін SUBSTRING(text, start, count) қолдан. | Replace hyphens with an empty string, then apply SUBSTRING(text, start, count).'
  ]),
 task(3,'B','Три способа округления суммы | Соманы дөңгелектеудің үш тәсілі | Three ways to round an amount',
  'Верни id, rounded, lower_bound, upper_bound. Для amount вычисли округление до двух знаков, ближайшее целое не больше суммы и ближайшее целое не меньше суммы. Не заменяй пропуски и проверяй знак. | id, rounded, lower_bound, upper_bound қайтар. amount үшін екі таңбаға дейін дөңгелекте, сомадан аспайтын және сомадан кем емес ең жақын бүтін мәндерді есепте. Жоқ мәнді алмастырма және таңбаға назар аудар. | Return id, rounded, lower_bound and upper_bound. For amount, compute its two-place rounding, the nearest integer value no greater than it, and the nearest integer value no smaller. Preserve missing values and watch the sign.',
  '',[
   'В PostgreSQL numeric отрицательная середина округляется от нуля. FLOOR и CEIL дают противоположные направления. | PostgreSQL numeric түрінің теріс ортасы нөлден сыртқа дөңгелектенеді. FLOOR мен CEIL бағыттары қарама-қарсы. | In PostgreSQL numeric, negative midpoint ties round away from zero. FLOOR and CEIL move in opposite directions.'
  ]),
 task(4,'C','Категория банковского баланса | Банк балансының санаты | Banking balance class',
  'Верни id и balance_class. Для NULL напиши missing; для отрицательного остатка overdrawn; при 1000 и выше high; иначе regular. Ровно 1000 относится к high. | id және balance_class қайтар. NULL болса missing; қалдық теріс болса overdrawn; 1000 және одан жоғары болса high; қалғаны regular. Дәл 1000 — high. | Return id and balance_class. Use missing for NULL, overdrawn for a negative balance, high at 1000 or above, and regular otherwise. Exactly 1000 is high.',
  '',[
   'Продумай четыре ветки. Отсутствие проверяется отдельно от двух числовых границ. | Төрт тармақты ойластыр. Жоқ мәнді екі сандық шектен бөлек тексер. | Think through all four outcomes. Test missingness separately from two numeric boundaries.'
  ]),
 task(5,'debug','Отладка: пропавший канал | Жөндеу: жоқ канал | Debug a missing channel',
  'Черновик заменяет NULL, но оставляет пустой текст и одни пробелы. Исправь его. Верни id и channel_name: обрежь пробелы с краёв. При NULL или пустом результате выведи unknown; остальные значения сохрани после обрезки. | Нобай NULL-ды ауыстырады, бірақ бос жол мен тек бос орындарды қалдырады. Оны түзет. id және channel_name қайтар: шеткі бос орындарын алып таста. NULL немесе бос нәтиже болса unknown шығар; қалған мәндерді қиылған күйінде сақта. | The draft handles NULL but leaves empty text and spaces-only values. Fix it. Return id and channel_name: trim the ends, use unknown for NULL or an empty result, and keep other trimmed values.',
  "SELECT id, COALESCE(channel,'unknown') AS channel_name\nFROM operations;",[
   'Проверь два разных случая: строка из пробелов и NULL. | Екі бөлек жағдайды тексер: тек бос орыннан тұратын жол және NULL. | Test two different cases: spaces-only text and NULL.'
  ]),
 task(6,'B','Ключ первого дня месяца | Айдың бірінші күн кілті | Month-start key',
  'Верни id и month_start. Для posted_at выведи дату первого числа того же месяца и года без времени. Если posted_at неизвестно, month_start тоже NULL. | id және month_start қайтар. posted_at үшін сол жыл мен айдың алғашқы күнін уақытсыз шығар. posted_at белгісіз болса, month_start та NULL. | Return id and month_start. For posted_at, return the first day of the same year and month as a date without a time. A missing posted_at gives a NULL month_start.',
  '',[
   'DATE_TRUNC по месяцу возвращает время на границе. Приведи результат к date. | Ай бойынша DATE_TRUNC шекарадағы уақытты береді. Нәтижені date түріне келтір. | DATE_TRUNC at month precision returns a boundary timestamp. Cast the result to date.'
  ]),
 task(7,'C','Номер месяца отдельным полем | Ай нөмірі бөлек өрісте | Month number as a separate field',
  'Верни id и month_number. Для известного posted_at извлеки номер месяца от 1 до 12 и приведи к integer. Для неизвестного момента верни NULL. | id және month_number қайтар. Белгілі posted_at үшін 1–12 ауқымындағы ай нөмірін алып, integer түріне келтір. Уақыт белгісіз болса, NULL қайтар. | Return id and month_number. For a known posted_at, extract the month number from 1 to 12 and cast it to integer. Return NULL for missing timestamps.',
  '',[
   'В EXTRACT часть даты указывается перед FROM без кавычек. | EXTRACT ішінде күн бөлігі FROM алдында тырнақшасыз жазылады. | In EXTRACT, put the field before FROM without quotes.'
  ]),
 task(8,'capstone','Самостоятельно: ноябрьская выгрузка банка | Өз бетіңше: банктің қараша деректері | Independent: the November banking export',
  'Подготовь строки отчёта за ноябрь 2026 года по зафиксированному UTC-времени. Включи операции от начала 1 ноября до начала 1 декабря, не включая 1 декабря. Верни столбцы в порядке id, day_key (дата операции без времени), name_key (обрезанное имя в нижнем регистре, unknown для пустого или отсутствующего имени), magnitude (модуль суммы, округлённой до двух знаков; для неизвестной суммы оставь NULL). Не объединяй строки, итоги не нужны; порядок строк не проверяется. | Бекітілген UTC уақыты бойынша 2026 жылғы қараша есебінің жолдарын дайында. 1 қараша басынан 1 желтоқсан басына дейінгі операцияларды енгіз, 1 желтоқсанды қоспа. Бағандарды id, day_key (операция күні, уақытсыз), name_key (шеттері қиылған кіші әріпті ат, бос не жоқ атқа unknown), magnitude (екі таңбаға дейін дөңгелектелген соманың модулі; белгісіз сомаға NULL) ретімен қайтар. Жолдарды біріктірме, қорытынды қажет емес; жол реті тексерілмейді. | Prepare November 2026 report rows using the fixed UTC timestamps. Include operations from the start of November 1 up to, but not including, the start of December 1. Return columns in this order: id, day_key (operation date without time), name_key (trimmed lowercase name, or unknown if blank or missing), magnitude (absolute amount rounded to two places; keep NULL for missing amounts). Keep one row per operation. Do not compute totals; row order is not checked.',
  '')
];

export const postgresqlFunctions={
 id:'postgresql-functions',levelId:'level-1',
 title:t('Функции и преобразования | Функциялар және түрлендіру | Functions and transformations'),
 goal:t('Очищай поля, классифицируй остатки и подготовь строки отчёта без группировки. | Өрістерді тазала, қалдықтарды санатта және топтаусыз есеп жолдарын дайында. | Clean fields, classify balances and prepare report rows without aggregating.'),
 fixture:operationsFixture,lessons:functionsLessons,tasks,checkpoint:functionsCheckpoint,sources:functionsSources
};
