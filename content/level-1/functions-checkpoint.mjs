import {local as t} from './functions-lessons.mjs';

const question=(key,prompt,code,answer,choices,why)=>({
 id:'fn-check-'+key,prompt:t(prompt),code,answer,options:choices.map(pair=>t(pair[0])),
 feedback:choices.map(pair=>t(pair[1])),why:t(why)
});
export const functionsCheckpoint=[
 question('unicode','В базе UTF-8. Каковы результаты для одной буквы Ә? | Дерекқор UTF-8. Бір Ә әрпі үшін нәтиже қандай? | The database is UTF-8. What are the results for one Ә character?',
  "SELECT LENGTH('Ә'), OCTET_LENGTH('Ә');",1,[
  ['2 и 2 | 2 және 2 | 2 and 2','Первый вызов считает символы, а не байты. | Бірінші шақыру байт емес, таңба санайды. | The first call counts characters, not bytes.'],
  ['1 и 2 | 1 және 2 | 1 and 2','Верно: буква одна, её UTF-8 кодировка занимает два байта. | Дұрыс: әріп біреу, UTF-8 кодында екі байт алады. | Correct: one character uses two bytes in UTF-8.'],
  ['1 и 1 | 1 және 1 | 1 and 1','Один символ не гарантирует один байт. | Бір таңба міндетті түрде бір байт емес. | One character does not imply one byte.'],
  ['2 и 1 | 2 және 1 | 2 and 1','Здесь счётчики не поменялись местами: байты считает второй. | Есептегіштер ауыспаған: байтты екіншісі санайды. | The counters are not reversed: the second measures bytes.']
 ],'LENGTH считает символы text, OCTET_LENGTH считает байты. | LENGTH text таңбаларын, OCTET_LENGTH байттарды санайды. | LENGTH counts text characters; OCTET_LENGTH counts bytes.'),
 question('concat-null','В отчёте не записан номер ссылки. Что вернут два выражения? | Есепте сілтеме нөмірі жоқ. Екі өрнек не қайтарады? | The report has no reference number. What do the two expressions return?',
  "SELECT CONCAT('X-', NULL), 'X-' || NULL;",2,[
  ['NULL и NULL | NULL және NULL | NULL and NULL','CONCAT не теряет первый аргумент из-за пропуска. | NULL үшін CONCAT бірінші аргументті жоғалтпайды. | CONCAT does not discard the first argument just because another is missing.'],
  ['X- и X- | X- және X- | X- and X-','Текстовый || не пропускает NULL. | Мәтіндік || NULL-ды өткізіп жібермейді. | Text || does not skip NULL.'],
  ['X- и NULL | X- және NULL | X- and NULL','Верно: правило для склейки различается. | Дұрыс: біріктіру ережелері бөлек. | Correct: the concatenation rules differ.'],
  ['X-NULL и NULL | X-NULL және NULL | X-NULL and NULL','SQL NULL не подставляет четыре буквы NULL. | SQL NULL төрт NULL әрпін қоймайды. | SQL NULL is not the four-letter word NULL.']
 ],'CONCAT пропускает значения NULL, а текстовый || с NULL даёт NULL. | CONCAT NULL-ды өткізіп жібереді, мәтіндік || болса NULL қайтарады. | CONCAT skips nulls; text || with NULL returns NULL.'),
 question('prefix','Из кода B-4-9 надо получить первые два знака без дефисов. Какой результат даёт выражение? | B-4-9 кодынан дефиссіз алғашқы екі таңба керек. Өрнек не береді? | We need the first two characters of B-4-9 without hyphens. What does this expression return?',
  "SELECT SUBSTRING(REPLACE('B-4-9','-',''),1,2);",0,[
  ['B4 | B4 | B4','Верно: после удаления дефисов остаётся B49, берём его начало. | Дұрыс: дефистерден кейін B49 қалады, басын аламыз. | Correct: B49 remains after removal, then take its prefix.'],
  ['B- | B- | B-','Это начало оригинала, но выражение сначала меняет строку. | Бұл түпнұсқа басы, алайда өрнек мәтінді әуелі өзгертеді. | That is the raw prefix, but the expression transforms the string first.'],
  ['49 | 49 | 49','Позиция 1 здесь указывает на B, а не 4. | Мұнда 1-орын 4 емес, B. | Position 1 points to B, not 4.'],
  ['B49 | B49 | B49','Третий аргумент SUBSTRING ограничивает длину двумя. | SUBSTRING үшінші аргументі ұзындықты екімен шектейді. | The third SUBSTRING argument limits the result to two characters.']
 ],'Вычисление идёт изнутри наружу; SUBSTRING начинается с позиции 1. | Есеп іштен сыртқа жүреді; SUBSTRING 1-орыннан басталады. | Evaluate the inner expression first; SUBSTRING starts at position 1.'),
 question('round-tie','Сумма имеет точный тип numeric. Какой результат даст ROUND? | Сома дәл numeric түрінде. ROUND қандай нәтиже береді? | The amount is exact numeric. What does ROUND return?',
  "SELECT ROUND(-8.765,2);",3,[
  ['−8.76 | −8.76 | −8.76','Это значение ближе к нулю, а точная середина идёт от нуля. | Бұл мән нөлге жақын, ал дәл орта нөлден алшақ дөңгелектенеді. | That moves toward zero, but an exact tie moves away from zero.'],
  ['8.77 | 8.77 | 8.77','ROUND не снимает знак. | ROUND таңбаны өшірмейді. | ROUND does not remove the sign.'],
  ['−9 | −9 | −9','Второй аргумент задаёт два знака, а не округление до целого. | Екінші аргумент бүтінге емес, екі таңбаға дөңгелектейді. | The second argument requests two places, not a whole number.'],
  ['−8.77 | −8.77 | −8.77','Верно: у промежуточного точного negative numeric берём дальше от нуля. | Дұрыс: дәл теріс numeric ортасы нөлден алшақтайды. | Correct: an exact negative numeric midpoint rounds away from zero.']
 ],'Правило точной середины относится к PostgreSQL numeric; не переносим его на floating point. | Дәл орта ережесі PostgreSQL numeric-ке тиесілі; оны floating point-қа қолданбаймыз. | This exact midpoint rule belongs to PostgreSQL numeric; do not assume it for floating point.'),
 question('floor-ceil','Что получается при поиске целых границ для −4.1? | −4.1 үшін бүтін шектер қандай? | What are the integer bounds around −4.1?',
  'SELECT FLOOR(-4.1), CEIL(-4.1);',1,[
  ['−4 и −5 | −4 және −5 | −4 and −5','Первый вызов должен идти вниз, а не вверх. | Бірінші шақыру жоғары емес, төмен жүреді. | The first call moves down, not up.'],
  ['−5 и −4 | −5 және −4 | −5 and −4','Верно: −5 ниже, −4 выше исходного числа. | Дұрыс: −5 төмен, −4 бастапқы саннан жоғары. | Correct: −5 is lower and −4 is higher than the input.'],
  ['−4 и −4 | −4 және −4 | −4 and −4','Обе функции не являются обрезкой дроби. | Екі функция да бөлшекті кесіп тастамайды. | They are not both truncation.'],
  ['4 и 5 | 4 және 5 | 4 and 5','Границы не снимают знак исходного значения. | Шектер бастапқы мәннің таңбасын алып тастамайды. | Bounding functions do not remove the input sign.']
 ],'FLOOR не больше числа, CEIL не меньше. | FLOOR саннан аспайды, CEIL саннан кем емес. | FLOOR is no greater than the input; CEIL is no smaller.'),
 question('case-order','Баланс равен 1500. Какую метку фактически выберет CASE? | Баланс 1500. CASE нақты қай белгіні таңдайды? | The balance is 1500. Which label does CASE actually choose?',
  "CASE WHEN balance >= 0 THEN 'regular' WHEN balance >= 1000 THEN 'high' ELSE 'negative' END",0,[
  ['regular | regular | regular','Верно: первое условие уже истинно, до второй ветки не дойдёт. | Дұрыс: алғашқы шарт ақиқат, екінші тармаққа жетпейді. | Correct: the first condition already matches, so the second is never chosen.'],
  ['high | high | high','CASE не ищет условие с самым высоким порогом. | CASE ең жоғары шегі бар шартты іздемейді. | CASE does not search for the highest threshold.'],
  ['negative | negative | negative','ELSE используется только если ни одна ветка не истинна. | ELSE ешбір тармақ ақиқат болмаса ғана іске қосылады. | ELSE applies only if no branch is true.'],
  ['regular и high | regular және high | regular and high','Одно выражение CASE возвращает только одно значение. | Бір CASE өрнегі бір ғана мән береді. | One CASE expression returns one value.']
 ],'Более узкое условие нужно ставить перед широким, если оба могут быть истинны. | Екеуі де ақиқат болуы мүмкін болса, тар шартты кең шарттан бұрын қой. | Put the narrower condition first when both could match.'),
 question('blank-channel','Какое выражение вернёт unknown и для NULL, и для строки из трёх пробелов? | Қай өрнек NULL және үш бос орын үшін unknown қайтарады? | Which expression returns unknown for both NULL and a three-space string?',
  '',2,[
  ["COALESCE(channel,'unknown') | COALESCE(channel,'unknown') | COALESCE(channel,'unknown')",'Три пробела — не NULL. | Үш бос орын NULL емес. | Three spaces are not NULL.'],
  ["NULLIF(TRIM(channel),'') | NULLIF(TRIM(channel),'') | NULLIF(TRIM(channel),'')",'Пустое стало NULL, но метку никто не подставил. | Бос мән NULL болды, бірақ белгі қойылмады. | The blank became NULL but no label was supplied.'],
  ["COALESCE(NULLIF(TRIM(channel),''),'unknown') | COALESCE(NULLIF(TRIM(channel),''),'unknown') | COALESCE(NULLIF(TRIM(channel),''),'unknown')",'Верно: сначала чистим, затем превращаем пустоту в NULL и подставляем метку. | Дұрыс: әуелі тазалап, кейін бос мәнді NULL етіп, белгі қоямыз. | Correct: trim, turn the blank into NULL, then supply a label.'],
  ["COALESCE(TRIM(channel),'unknown') | COALESCE(TRIM(channel),'unknown') | COALESCE(TRIM(channel),'unknown')",'После TRIM остаётся пустая строка, которую COALESCE принимает как значение. | TRIM-нен кейін COALESCE мән деп алатын бос жол қалады. | TRIM leaves an empty string, which COALESCE treats as a value.']
 ],'NULL, пустой текст и текст из пробелов различаются до явной очистки. | NULL, бос мәтін және бос орындар тазалауға дейін бөлек. | NULL, empty text and spaces are distinct until you normalize them.'),
 question('cast-date','posted_at хранит UTC-календарное время без пояса. Что возвращает выражение для 2026-11-18 22:45:00? | posted_at UTC күнтізбелік уақытын белдеусіз сақтайды. 2026-11-18 22:45:00 үшін өрнек не қайтарады? | posted_at stores UTC wall time without a zone. What result comes from 2026-11-18 22:45:00?',
  'CAST(posted_at AS date)',3,[
  ['22:45:00 | 22:45:00 | 22:45:00','Тип date хранит календарный день, а не время. | date түрі уақытты емес, күнді сақтайды. | A date stores the calendar day, not the time.'],
  ['2026-11-01 | 2026-11-01 | 2026-11-01','Начало месяца потребовало бы DATE_TRUNC. | Ай басына DATE_TRUNC керек. | Changing to the first day of the month would require DATE_TRUNC.'],
  ['2026-11-19 | 2026-11-19 | 2026-11-19','Для значения без пояса один CAST не сдвигает календарный день. | Белдеусіз мәннің күнін CAST өздігінен жылжытпайды. | A cast alone does not shift the calendar day of a zone-less timestamp.'],
  ['2026-11-18 | 2026-11-18 | 2026-11-18','Верно: сохранился день, время не вошло в результат. | Дұрыс: күн сақталды, уақыт нәтижеге кірмеді. | Correct: the day remains and the time is not returned.']
 ],'CAST работает с типом результата; хранимый timestamp не изменился. | CAST нәтиже түрімен жұмыс істейді, сақталған timestamp өзгермейді. | CAST changes the result type, not the stored timestamp.'),
 question('clock','В одной транзакции без смены часового пояса выполняются два SELECT CURRENT_TIMESTAMP с паузой. Чего ждать? | Уақыт белдеуі өзгермеген бір транзакцияда үзіліспен екі SELECT CURRENT_TIMESTAMP орындалады. Не күтеміз? | Two SELECT CURRENT_TIMESTAMP calls are separated by a pause in one transaction, with no session time-zone change. What should happen?',
  '',1,[
  ['Второй всегда немного позже | Екінші әрқашан сәл кейін | The second is always later','Это поведение живых часов, не CURRENT_TIMESTAMP. | Бұл нақты сағаттың мінезі, CURRENT_TIMESTAMP емес. | That describes a live clock, not CURRENT_TIMESTAMP.'],
  ['Момент одинаковый | Сәт бірдей | The instant is the same','Верно: это срез начала транзакции. | Дұрыс: бұл транзакция басындағы сәт. | Correct: it uses the transaction start snapshot.'],
  ['Оба всегда в полночь | Екеуі де әрдайым түн ортасы | Both are always midnight','Текущая метка содержит время, не округлённую дату. | Ағымдағы белгіде уақыт бар, дөңгелектелген күн емес. | The current timestamp includes time, not a date rounded to midnight.'],
  ['Второй обязательно NULL | Екіншісі міндетті түрде NULL | The second is necessarily NULL','Повторный вызов не делает значение отсутствующим. | Қайта шақыру мәнді жоқ қылмайды. | A repeated call does not make the value missing.']
 ],'Текущее значение зависит от транзакции; для воспроизводимых задач время фиксируют. | Ағымдағы мән транзакцияға тәуелді; қайталанатын есепте уақыт бекітіледі. | The current value depends on the transaction; use fixed time for reproducible tests.'),
 question('month-boundary','Как выбрать только ноябрь 2026 года, не включая полночь 1 декабря? | 1 желтоқсанның түн ортасын қоспай, тек 2026 жылғы қарашаны қалай таңдаймыз? | Which boundaries select only November 2026 without including midnight on December 1?',
  '',0,[
  ['≥ 1 ноября 2026 и < 1 декабря 2026 | ≥ 2026 жылғы 1 қараша және < 2026 жылғы 1 желтоқсан | ≥ Nov 1, 2026 and < Dec 1, 2026','Верно: начало включено, следующий месяц исключён. | Дұрыс: басы кіреді, келесі ай кірмейді. | Correct: include the start and exclude the next month.'],
  ['> 1 ноября 2026 и < 1 декабря 2026 | > 2026 жылғы 1 қараша және < 2026 жылғы 1 желтоқсан | > Nov 1, 2026 and < Dec 1, 2026','Пропадёт операция, записанная ровно в начале ноября. | Қарашаның басындағы дәл операция жоғалады. | An operation at the very beginning of November would be lost.'],
  ['≥ 1 ноября 2026 и ≤ 1 декабря 2026 | ≥ 2026 жылғы 1 қараша және ≤ 2026 жылғы 1 желтоқсан | ≥ Nov 1, 2026 and ≤ Dec 1, 2026','В отчёт войдёт запись ровно в полночь 1 декабря. | Есепке 1 желтоқсанның дәл түн ортасындағы жазба кіреді. | A record exactly at midnight on December 1 would be included.'],
  ['EXTRACT(MONTH) = 11 без года | Жылсыз EXTRACT(MONTH) = 11 | EXTRACT(MONTH) = 11 without the year','Захватит другие годы, например ноябрь 2025. | Басқа жылдарды да қамтиды, мысалы 2025 жылғы қарашаны. | This also picks other years, such as November 2025.']
 ],'Полуоткрытая граница надёжна даже для дробных секунд в последний день. | Жартылай ашық шек соңғы күндегі бөлшек секундтарға да жарайды. | A half-open boundary handles even fractional seconds on the final day.')
];
