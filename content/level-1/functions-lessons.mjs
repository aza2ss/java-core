import {operationTaskIds} from './functions-data.mjs';

export function local(value){
 const blocks=value.split('\n\n').map(paragraph=>paragraph.split(' | '));
 if(blocks.some(paragraph=>paragraph.length!==3||paragraph.some(s=>!s.trim())))throw TypeError('Module 07 expects RU, KK and EN');
 return Object.fromEntries(['ru','kk','en'].map((key,i)=>[key,blocks.map(parts=>parts[i]).join('\n\n')]));
}
const ex=(title,description,code,columns,rows,engine='editor')=>({
 title:local(title),description:local(description),language:'sql',engine,code,columns,rows
});
const lesson=(id,title,goal,reference,plain,mistake,example,sourceIds,tasks=[])=>({
 id,title:local(title),goal:local(goal),theory:local(reference.join('\n\n')),plain:local(plain),mistake:local(mistake),
 example,sourceIds,taskIds:tasks.map(i=>operationTaskIds[i])
});
const ref=(id,url,title,relevance)=>({id,url,title:local(title),relevance:local(relevance)});
const [strings,math,conditions,dates,casts,book,primer]=['pg18-fn-text','pg18-fn-math','pg18-fn-conditional','pg18-fn-time','pg18-fn-cast','debarros-data-projects','morgunov-querying'];
const pg=(id,path,title,relevance)=>ref(id,'https://www.postgresql.org/docs/18/'+path,title,relevance);
export const functionsSources=[
 pg(strings,'functions-string.html','PostgreSQL 18: строки | PostgreSQL 18: мәтіндік функциялар | PostgreSQL 18: string functions',
  'Символы и байты, регистр, склейка и очистка. | Таңба мен байт, регистр, біріктіру және тазалау. | Characters and bytes, case conversion, concatenation and cleaning.'),
 pg(math,'functions-math.html','PostgreSQL 18: числа | PostgreSQL 18: сандық функциялар | PostgreSQL 18: mathematical functions',
  'Граница округления numeric и направление FLOOR/CEIL. | numeric дөңгелектеу шегі мен FLOOR/CEIL бағыты. | Numeric midpoint rounding and directions of FLOOR and CEIL.'),
 pg(conditions,'functions-conditional.html','PostgreSQL 18: условные выражения | PostgreSQL 18: шартты өрнектер | PostgreSQL 18: conditional expressions',
  'Порядок CASE, отсутствие значения и выбор общего типа. | CASE реті, жоқ мән және ортақ түрді таңдау. | CASE order, missing values, and common result types.'),
 pg(dates,'functions-datetime.html','PostgreSQL 18: даты и время | PostgreSQL 18: күн мен уақыт | PostgreSQL 18: date and time',
  'Текущее время транзакции, интервалы, EXTRACT и DATE_TRUNC. | Транзакцияның ағымдағы уақыты, интервалдар, EXTRACT және DATE_TRUNC. | Transaction time, intervals, EXTRACT and DATE_TRUNC.'),
 pg(casts,'sql-expressions.html#SQL-SYNTAX-TYPE-CASTS','PostgreSQL 18: преобразование типов | PostgreSQL 18: түрлерді түрлендіру | PostgreSQL 18: type casts',
  'Когда CAST только меняет тип результата и когда преобразование невозможно. | CAST нәтиже түрін қашан өзгертеді және түрлендіру қашан мүмкін емес. | Casting a result to another type and the limits of conversion.'),
 ref(book,'https://nostarch.com/practical-sql-2nd-edition/','Энтони ДеБаррос: Practical SQL | Энтони ДеБаррос: Practical SQL | Anthony DeBarros: Practical SQL',
  'Главы о числах и времени: обработка данных на примерах; задания этого сайта оригинальные. | Сан мен уақыт туралы тараулар: деректерді мысал арқылы өңдеу; сайттағы есептер дербес жазылған. | The chapters on numbers and time suggest a data-first teaching approach; the course exercises are original.'),
 ref(primer,'https://edu.postgrespro.ru/sql_primer.pdf','Е. С. Моргунов: PostgreSQL. Основы языка SQL | Е. С. Моргунов: PostgreSQL. SQL негіздері | E. S. Morgunov: PostgreSQL. SQL fundamentals',
  'Глава о запросах: вычисляемые столбцы и практика; семантика сверена с PostgreSQL 18. | Сұраныс тарауы: есептелетін бағандар мен практика; мағынасы PostgreSQL 18 бойынша тексерілді. | Query chapter: calculated columns and exercises; exact behavior is checked against PostgreSQL 18.')
];

export const functionsLessons=[
 lesson('text-case-and-length','Регистр и длина текста | Мәтін регистрі мен ұзындығы | Text case and length',
  'Подготовить ключ сравнения и отличить символы от байтов. | Салыстыру кілтін дайындап, таңбаны байттан ажырату. | Make a comparison key and distinguish characters from bytes.',
  [
   'LOWER и UPPER возвращают новое текстовое значение, не меняя таблицу. Преобразование регистра зависит от правил сравнения текста; в учебных именах для проверки используются латинские буквы. TRIM по умолчанию убирает пробелы с краёв, не в середине. | LOWER және UPPER кестені өзгертпей, жаңа мәтін мәнін қайтарады. Регистрді ауыстыру мәтінді салыстыру ережесіне тәуелді; тексерудегі оқу аттары латын әріптерімен жазылған. TRIM әдепкіде шеткі бос орындарды өшіреді, ортадағыларды емес. | LOWER and UPPER return a new text value without changing the table. Case conversion follows the text collation; graded names use Latin letters. TRIM removes spaces at the ends by default, not in the middle.',
   'LENGTH для text считает символы, а OCTET_LENGTH считает байты. В UTF-8 имя «Әли» занимает 3 символа и 6 байтов. Символы также не всегда совпадают с тем, что глаз воспринимает как одну букву. | text үшін LENGTH таңбаларды, OCTET_LENGTH байттарды санайды. UTF-8-де «Әли» аты 3 таңба және 6 байт алады. Таңба саны көзге бір әріп болып көрінетін бірліктермен әрдайым бірдей емес. | For text, LENGTH counts characters while OCTET_LENGTH counts bytes. In UTF-8, “Әли” has 3 characters and 6 bytes. A stored character does not always correspond to what looks like one letter.'
  ],
  'Имя « Dana » и ключ «dana» служат разным целям: исходник оставь для отображения, ключ используй для сравнения. | « Dana » аты мен «dana» кілті екі түрлі мақсатқа керек: түпнұсқаны көрсет, ал салыстыруда кілтті қолдан. | Keep “ Dana ” as the original display value and use “dana” as the comparison key.',
  'LOWER не удаляет пробелы. Нулевой LENGTH обозначает пустой текст, не SQL NULL. | LOWER бос орындарды өшірмейді. Нөлдік LENGTH бос мәтінді білдіреді, SQL NULL емес. | LOWER does not remove spaces. A zero LENGTH means empty text, not SQL NULL.',
  ex('Сравни два представления имени | Аттың екі нұсқасын салыстыр | Compare two forms of a name',
   'У исходного имени операции 201 есть пробелы с краёв. | 201 операциясындағы бастапқы аттың шетінде бос орындар бар. | The raw name on operation 201 has leading and trailing spaces.',
   'SELECT LOWER(TRIM(client_name)) AS name_key, LENGTH(client_name) AS raw_length FROM operations WHERE id = 201;',
   ['name_key','raw_length'],[['aida',7]]),[strings,primer],[0]),
 lesson('join-and-clean-text','Склейка и очистка строк | Мәтінді біріктіру және тазалау | Combine and clean text',
  'Собрать подпись и убрать разделители из кода. | Белгі құрып, кодтан бөлгіштерді өшіру. | Build a label and remove separators from a reference.',
  [
   'CONCAT соединяет значения и пропускает NULL. У текстового оператора || с NULL итог NULL. Пустая строка при склейке ничего не добавляет, но это не отсутствующее значение. | CONCAT мәндерді біріктіріп, NULL-ды өткізіп жібереді. Мәтіндік || амалында NULL болса, нәтиже NULL. Бос жол мәтін қоспайды, бірақ ол жоқ мән емес. | CONCAT joins values and skips NULL. Text concatenation with || returns NULL if either side is NULL. An empty string adds nothing but is not a missing value.',
   'REPLACE заменяет все точные вхождения. SUBSTRING(text, start, count) берёт count символов; первая позиция равна 1. При обработке кода важен порядок: сначала убери разделители, потом бери начало. | REPLACE барлық дәл кездесуді ауыстырады. SUBSTRING(text, start, count) count таңба алады; бірінші орын 1-ден басталады. Кодты өңдеу реті маңызды: алдымен бөлгіштерді өшір, кейін басын ал. | REPLACE changes every exact occurrence. SUBSTRING(text, start, count) takes count characters, starting at position 1. For a formatted reference, remove separators before extracting the prefix.'
  ],
  'Если у кода A-B-12 важны первые три полезных знака, сперва получи AB12, затем AB1, а не A-B. | A-B-12 кодында алғашқы үш пайдалы таңба керек болса, әуелі AB12, кейін AB1 ал, A-B емес. | For the first three useful characters of A-B-12, make AB12 first and then extract AB1, not A-B.',
  'SUBSTRING использует позиции текста, а не индексы массива Java с нуля. CONCAT не вставляет пробел автоматически. | SUBSTRING нөлден басталатын Java массив индексін емес, мәтін орындарын қолданады. CONCAT бос орынды өзі қоспайды. | SUBSTRING uses text positions, not zero-based Java array indexes. CONCAT does not add spaces on its own.',
  ex('Оставь чистое начало кода | Кодтың таза басын ал | Extract a clean reference prefix',
   'Из X-109 получается X10: дефис удалён до обрезки. | X-109-дан X10 шығады: қысқартудан бұрын дефис өшірілді. | X-109 becomes X10 because the hyphen is removed first.',
   "SELECT SUBSTRING(REPLACE(reference,'-',''),1,3) AS short_ref FROM operations WHERE id = 207;",
   ['short_ref'],[['X10']]),[strings,book],[1,2]),
 lesson('precise-money-rounding','Округление денег и знак | Ақшаны дөңгелектеу және таңба | Money rounding and sign',
  'Различать точный numeric, ROUND, ABS, FLOOR и CEIL. | Дәл numeric, ROUND, ABS, FLOOR және CEIL айырмасын білу. | Distinguish exact numeric values, ROUND, ABS, FLOOR and CEIL.',
  [
   'Для суммы с десятичными долями удобно взять точный numeric, как BigDecimal в Java. ROUND(amount, 2) оставляет два десятичных знака; при точном равенстве расстояний PostgreSQL numeric округляет от нуля. Для double precision нельзя обещать то же правило при равенстве. | Ондық бөлшекті сомаға Java-дағы BigDecimal сияқты дәл numeric ыңғайлы. ROUND(amount, 2) екі ондық таңбаға дейін дөңгелектейді; қашықтықтар тең болса, PostgreSQL numeric нөлден сыртқа дөңгелектейді. double precision үшін дәл сол ереже айтыла алмайды. | Decimal amounts suit exact numeric, comparable to Java BigDecimal. ROUND(amount, 2) rounds to two decimal places; exact numeric ties go away from zero in PostgreSQL. Do not assume the same tie rule for double precision.',
   'ABS даёт величину без знака. FLOOR берёт ближайшее целое не больше числа, CEIL — ближайшее целое не меньше. У отрицательного числа FLOOR уходит ниже, а не к нулю. | ABS таңбасыз шаманы береді. FLOOR саннан аспайтын, ал CEIL саннан кем емес ең жақын бүтін мәнді алады. Теріс сан үшін FLOOR нөлге емес, төменге түседі. | ABS returns magnitude without the sign. FLOOR is the nearest integer value no greater than the input; CEIL is the nearest no smaller. For negatives, FLOOR moves down, not toward zero.'
  ],
  'На шкале с отметками −3, −2, −1 число −2.1 лежит между −3 и −2: нижняя отметка −3, верхняя −2. Ноль здесь ни при чём. | −3, −2, −1 шкаласында −2.1 саны −3 пен −2 арасында: төменгі шек −3, жоғарғы −2. Нөлдің бұған қатысы жоқ. | On a number line, −2.1 lies between −3 and −2. Its lower boundary is −3 and its upper boundary is −2, regardless of zero.',
  'ABS снимает знак, но не округляет. Если направление перевода важно, сохрани исходную сумму вместе с величиной. | ABS таңбаны алып тастайды, бірақ дөңгелектемейді. Аударым бағыты маңызды болса, шамамен бірге бастапқы соманы сақта. | ABS removes the sign but does not round. If the transfer direction matters, keep the original signed amount alongside its magnitude.',
  ex('Отрицательная операция | Теріс операция | A negative operation',
   'Для точного −2.555 результат ROUND с двумя знаками равен −2.56. | Дәл −2.555 үшін екі таңбаға дейінгі ROUND нәтижесі −2.56. | For exact −2.555, ROUND to two places yields −2.56.',
   'SELECT ROUND(amount,2) AS rounded, FLOOR(amount) AS lower_bound, CEIL(amount) AS upper_bound FROM operations WHERE id = 207;',
   ['rounded','lower_bound','upper_bound'],[[-2.56,-3,-2]]),[math,book],[3]),
 lesson('case-balance-bands','CASE и категории баланса | CASE және баланс санаттары | CASE and balance bands',
  'Составить непересекающиеся категории и увидеть цену порядка WHEN. | Қабаттаспайтын санат құрып, WHEN ретін түсіну. | Make clear bands and see why WHEN order matters.',
  [
   'CASE WHEN проверяет ветви сверху вниз и возвращает результат первой истинной. FALSE и UNKNOWN не выбирают ветвь. ELSE добавляет результат по умолчанию; без ELSE он будет NULL. | CASE WHEN тармақтарды жоғарыдан төмен тексеріп, алғашқы ақиқат тармақ нәтижесін береді. FALSE және UNKNOWN тармақты таңдамайды. ELSE әдепкі нәтиже береді; ол болмаса, нәтиже NULL. | CASE WHEN checks branches in order and returns the first true branch. FALSE and UNKNOWN do not select it. ELSE provides a fallback; without it the fallback is NULL.',
   'Проверку отсутствия IS NULL удобно ставить до числовых сравнений. Ветки результата приводятся к общему типу: для названий категорий держи текст во всех ветках. | IS NULL тексеруін сандық салыстырудың алдына қойған дұрыс. Нәтиже тармақтары ортақ түрге келтіріледі: санат атаулары үшін барлық тармақта мәтін қолдан. | Put IS NULL before the numeric comparisons when you want a separate missing category. Branch results need a common type; use text in every branch for labels.'
  ],
  'Как в Java с if и else if: если «баланс ≥ 0» поставить перед «баланс ≥ 1000», остаток 1500 остановится на первой ветке. | Java-дағы if және else if секілді: «баланс ≥ 0» шартын «баланс ≥ 1000»-нан бұрын қойсаң, 1500 алғашқы тармақта қалады. | It works like if/else if in Java: putting balance ≥ 0 before balance ≥ 1000 sends 1500 into the first branch.',
  'Сравнение с NULL не даёт TRUE. Для отсутствующего остатка пиши IS NULL, не = NULL. | NULL-мен жай салыстыру TRUE бермейді. Жоқ қалдыққа IS NULL жаз, = NULL емес. | A comparison with NULL is not true. Test a missing balance with IS NULL, not = NULL.',
  ex('Две простые категории | Екі қарапайым санат | Two simple bands',
   'Проверяем отдельно отсутствие значения и знак суммы. | Мәннің жоқтығы мен сан таңбасын бөлек тексереміз. | Check for missing data and for the sign separately.',
   "SELECT CASE WHEN balance IS NULL THEN 'unknown' WHEN balance < 0 THEN 'negative' ELSE 'nonnegative' END AS band FROM operations WHERE id = 201;",
   ['band'],[['negative']]),[conditions,primer],[4]),
 lesson('nulls-and-type-casts','NULL, пустая строка и CAST | NULL, бос жол және CAST | NULL, blanks and CAST',
  'Отделить неизвестное от пустого и явно привести результат к типу. | Белгісіз мәнді бос мәннен ажыратып, нәтижені нақты түрге келтіру. | Separate missing and empty values and convert the result explicitly.',
  [
   'COALESCE берёт первый аргумент, который не NULL. Пустая строка этому условию соответствует. NULLIF(value, \'\') превращает пустую строку в NULL; если есть лишние пробелы, сначала сделай TRIM. | COALESCE алғашқы NULL емес аргументті алады. Бос жол осы шартқа сай. NULLIF(value, \'\') бос жолды NULL етеді; артық бос орын болса, әуелі TRIM қолдан. | COALESCE takes the first non-null argument. An empty string qualifies. NULLIF(value, \'\') turns an empty string into NULL; trim first if spaces count as empty.',
   'CAST(expression AS type) меняет тип выражения, не исходный столбец. Например, CAST(id AS text) годится для подписи, а CAST(posted_at AS date) оставляет календарную дату. Не всякий текст можно превратить в число. | CAST(expression AS type) бастапқы бағанды емес, өрнек түрін өзгертеді. Мысалы, CAST(id AS text) белгіге сай, CAST(posted_at AS date) күнін қалдырады. Кез келген мәтінді санға айналдыру мүмкін емес. | CAST(expression AS type) changes the expression’s type, not the stored column. CAST(id AS text) is useful for labels; CAST(posted_at AS date) keeps the calendar date. Not every string can be turned into a number.'
  ],
  'Пустое поле канала — это не «мы точно знаем канал». Убери пробелы, проверь на пустой текст и только потом поставь метку unknown. | Канал өрісінің бос болуы «каналды білеміз» деген сөз емес. Бос орындарды тазала, бос мәтінді тексер, кейін ғана unknown белгісін қой. | A blank channel is not a known channel. Trim spaces, turn blanks into missing values, and only then fill in “unknown”.',
  'COALESCE(channel, \'unknown\') не ловит ни пустую строку, ни строку из пробелов. | COALESCE(channel, \'unknown\') бос жолды да, тек бос орыннан тұратын жолды да ұстамайды. | COALESCE(channel, \'unknown\') catches neither an empty string nor a string made only of spaces.',
  ex('Отчётное имя канала и ссылка | Есептегі канал атауы мен сілтеме | Report channel and reference',
   'Для 203 канал состоит из пробелов; номер переводим в текст. | 203 үшін канал бос орындардан тұрады; нөмірді мәтінге түрлендіреміз. | Operation 203 has a spaces-only channel. Convert its ID to text for the label.',
   "SELECT COALESCE(NULLIF(TRIM(channel),''),'unknown') AS channel_name, CONCAT('op-',CAST(id AS text)) AS operation_label FROM operations WHERE id = 203;",
   ['channel_name','operation_label'],[['unknown','op-203']]),[conditions,casts],[5]),
 lesson('transaction-clock-and-zone','Дата, часы транзакции и часовой пояс | Күн, транзакция уақыты және уақыт белдеуі | Date, transaction clock and time zone',
  'Объяснить, почему текущий момент неудобен для воспроизводимого задания. | Ағымдағы сәт неліктен қайталанатын есепке қолайсыз екенін түсіну. | Explain why a changing clock is unsuitable for reproducible grading.',
  [
   'В PostgreSQL CURRENT_TIMESTAMP даёт момент начала транзакции с типом timestamp with time zone. Он не обновляется на каждом вызове внутри этой транзакции. CURRENT_DATE даёт календарную дату этого среза по часовому поясу сеанса. | PostgreSQL-де CURRENT_TIMESTAMP транзакция басталған сәтті timestamp with time zone түрінде береді. Осы транзакция ішінде әр шақырғанда жаңармайды. CURRENT_DATE сол сәттің сеанс белдеуіндегі күнін береді. | PostgreSQL CURRENT_TIMESTAMP gives the start of the current transaction as timestamp with time zone. It does not tick on each call inside that transaction. CURRENT_DATE is the calendar date of that snapshot in the session time zone.',
   'INTERVAL обозначает промежуток, например INTERVAL \'1 day\'. День календаря не везде равен 24 часам при переходе на летнее время. В задачах редактора вместо системного времени используются фиксированные записи posted_at: условно UTC, без встроенного часового пояса. | INTERVAL уақыт аралығын білдіреді, мысалы, INTERVAL \'1 day\'. Жазғы уақыт ауысатын жерде күнтізбелік күн әрқашан 24 сағат емес. Редактор есептерінде жүйелік уақыт емес, уақыт белдеуі жоқ UTC ретінде алынған тұрақты posted_at жазбалары қолданылады. | INTERVAL is a span, for example INTERVAL \'1 day\'. A calendar day is not always 24 hours across a daylight-saving change. Editor tasks use fixed posted_at values interpreted as UTC wall times, with no stored time zone.'
  ],
  'Один момент может быть воскресеньем в одном городе и понедельником в другом. Для проверки отчёта договорись о часовом поясе и дате заранее. | Бір сәт бір қалада жексенбі, басқа қалада дүйсенбі болуы мүмкін. Есепті тексеру үшін уақыт белдеуі мен күнді алдын ала таңда. | The same instant can be Sunday in one city and Monday in another. Agree on a reporting zone and date before testing.',
  'Не подставляй CURRENT_DATE вместо фиксированной границы теста: завтра ожидаемый набор строк может измениться. | Тестіңнің бекітілген шегінің орнына CURRENT_DATE қойма: ертең күтілетін жолдар өзгеруі мүмкін. | Do not use CURRENT_DATE as a fixed test cutoff: the expected rows can change tomorrow.',
  ex('Один день в интервале, одна дата в зоне | Интервалдағы бір күн, белдеудегі бір күн | One interval day and one local date',
   'Необязательная проверка в своём PostgreSQL, не в редакторе сайта. Оба фиксированных расчёта дают 1 декабря. Равенство использует дату текущего сеанса. | Міндетті емес тексеру өз PostgreSQL ортаңда, сайт редакторында емес. Екі бекітілген есеп те 1 желтоқсан береді. Теңдік ағымдағы сеанс күнін қолданады. | Optional native PostgreSQL check, not an editor task. Both fixed calculations give December 1. The equality uses the current session date.',
   "SELECT CURRENT_DATE = CAST(CURRENT_TIMESTAMP AS date) AS same_date, CAST(DATE '2026-11-30' + INTERVAL '1 day' AS date) AS next_day, CAST(TIMESTAMPTZ '2026-11-30 20:30:00+00' AT TIME ZONE 'Asia/Almaty' AS date) AS almaty_day;",
   ['same_date','next_day','almaty_day'],[[true,'2026-12-01','2026-12-01']],'native'),[dates,book],[]),
 lesson('month-date-parts','EXTRACT и начало месяца | EXTRACT және ай басы | EXTRACT and the start of a month',
  'Отличить номер месяца от ключа, который сохраняет год. | Ай нөмірін жылын сақтайтын кілттен ажырату. | Tell a month number from a key that keeps the year.',
  [
   'EXTRACT(MONTH FROM posted_at) возвращает числовой номер месяца. Он одинаков у ноября разных лет. DATE_TRUNC(\'month\', posted_at) сохраняет год и месяц, сдвигая результат к первому числу и полуночи. CAST к date убирает время из вывода. | EXTRACT(MONTH FROM posted_at) айдың сандық нөмірін береді. Әр жылдағы қарашада ол бірдей. DATE_TRUNC(\'month\', posted_at) жыл мен айды сақтап, нәтижені бірінші күннің түн ортасына апарады. date түріне CAST уақытты нәтижеден алып тастайды. | EXTRACT(MONTH FROM posted_at) returns a numeric month number, so different Novembers share it. DATE_TRUNC(\'month\', posted_at) keeps the year and month, setting the result to the first day at midnight. Casting to date drops the time of day.',
   'DATE_TRUNC для timestamp без зоны работает с хранимыми календарными полями. Для timestamptz граница месяца зависит от выбранного часового пояса. Не меняй смысл уже согласованного UTC-отчёта. | Белдеуі жоқ timestamp үшін DATE_TRUNC сақталған күнтізбе өрістерін қолданады. timestamptz үшін ай шекарасы таңдалған белдеуге тәуелді. Келісілген UTC есебінің мағынасын өзгертпе. | DATE_TRUNC on timestamp without time zone uses the stored calendar fields. For timestamptz, month boundaries depend on the reporting time zone. Keep the meaning of an agreed UTC report.'
  ],
  'На двух папках «ноябрь» нельзя понять год. Подписи «2025-11-01» и «2026-11-01» уже дают разные ключи. | «Қараша» деген екі бумадан жылын ажырату мүмкін емес. «2025-11-01» және «2026-11-01» белгілері екі түрлі кілт береді. | Two folders called “November” do not identify a year. The labels “2025-11-01” and “2026-11-01” do.',
  'Номер 11 не отбирает только ноябрь 2026 года. Для такого отчёта нужны обе границы месяца или ключ с годом и месяцем. | 11 нөмірі тек 2026 жылғы қарашаны таңдамайды. Мұндай есеп үшін айдың екі шегі немесе жыл мен айы бар кілт керек. | Month number 11 does not select November 2026 alone. Use both date bounds or a key carrying year and month.',
  ex('Два значения из одной даты | Бір күннен екі мән | Two values from one date',
   'У операции 206 номер месяца 11, но год 2025. | 206 операциясында ай нөмірі 11, бірақ жылы 2025. | Operation 206 has month number 11 but belongs to 2025.',
   "SELECT CAST(EXTRACT(MONTH FROM posted_at) AS integer) AS month_number, CAST(DATE_TRUNC('month',posted_at) AS date) AS month_start FROM operations WHERE id = 206;",
   ['month_number','month_start'],[[11,'2025-11-01']]),[dates,casts],[6,7]),
 lesson('banking-report-rows','Строки банковского отчёта | Банк есебінің жолдары | Banking report rows',
  'Составить строку на операцию, сохранив границы и отсутствующие данные. | Шектер мен жоқ деректерді сақтап, әр операцияға жол құру. | Produce one row per operation without losing date boundaries or missing values.',
  [
   'Сперва определи множество строк: для ноября 2026 года в UTC дата должна быть не раньше 1 ноября и строго раньше 1 декабря. Такой полуоткрытый диапазон включает весь последний день, даже время после 23:59:59. | Алдымен жолдар жиынын анықта: UTC бойынша 2026 жылғы қараша үшін күн 1 қарашадан ерте емес және 1 желтоқсаннан қатаң ерте болуы керек. Осындай жартылай ашық ауқым соңғы күнді, 23:59:59-дан кейінгі уақытты да түгел қамтиды. | Define the rows first: for November 2026 in UTC, accept timestamps at or after November 1 and strictly before December 1. This half-open range includes the whole last day, even after 23:59:59.',
   'Затем вычисли поля отдельно: дата операции, ключ клиента, величина суммы. NULL у времени не проходит сравнения диапазона; NULL у суммы можно оставить, если неизвестное поступление нельзя считать нулём. Здесь не суммируем данные: одна исходная операция даёт одну строку. | Содан кейін өрістерді бөлек есепте: операция күні, клиент кілті және сома шамасы. NULL уақыт ауқым тексерісінен өтпейді; белгісіз соманы нөл санауға болмаса, NULL-ды қалдыр. Мұнда соманы жинамаймыз: бір бастапқы операция бір жол береді. | Then compute each field: operation date, client key and amount magnitude. A NULL timestamp does not pass the date range; keep a NULL amount if it should not count as zero. We do not total anything yet: one operation remains one row.'
  ],
  'Думай как при выгрузке CSV: сначала оставь только нужные операции, потом подготовь каждую ячейку. Если две строки похожи, это не повод удалять одну. | CSV экспортын елестет: алдымен керекті операцияларды қалдыр, кейін әр ұяшықты дайында. Екі жол ұқсас болса, бірін өшіруге себеп емес. | Think of preparing a CSV: first keep the relevant operations, then prepare the cells. Two similar rows are not a reason to drop one.',
  'Граница <= 1 декабря включит операцию ровно в полночь следующего месяца. Утраченное время после CAST к дате нельзя вернуть из этой даты. | <= 1 желтоқсан шегі келесі айдың дәл түн ортасындағы операцияны қосады. CAST арқылы күнге айналдырған соң жоғалған уақытты сол күннен қайтара алмайсың. | An upper bound of <= December 1 includes an operation at midnight in the next month. A date alone cannot recover the time lost after a cast.',
  ex('Передача только выбранных строк | Тек таңдалған жолдарды беру | Send just the selected rows',
   'У строки 207 есть время в конце ноября; 204 попадает ровно на начало декабря и не проходит. | 207 жолы қарашаның соңында; 204 дәл желтоқсан басына түсіп, өтпейді. | Operation 207 belongs to late November; 204 is exactly at the start of December and is excluded.',
   "SELECT id AS operation_id FROM operations WHERE posted_at >= DATE '2026-11-30' AND posted_at < DATE '2026-12-01';",
   ['operation_id'],[[207]]),[dates,conditions,book],[8])
];

const quick=(id,question,options,why)=>({id,prompt:local(question),options:options.map(local),answer:0,why:local(why)});
functionsLessons[0].question=quick('fn-lesson-characters','Что показывает LENGTH для text? | text үшін LENGTH нені көрсетеді? | What does LENGTH measure for text?',
 ['Число символов | Таңба саны | Characters','Число байтов | Байт саны | Bytes','Число слов | Сөз саны | Words'],
 'За байты отвечает OCTET_LENGTH. | Байтты OCTET_LENGTH санайды. | OCTET_LENGTH counts bytes.');
functionsLessons[2].question=quick('fn-lesson-floor','Чему равен FLOOR(-2.1)? | FLOOR(-2.1) неге тең? | What is FLOOR(-2.1)?',
 ['−3 | −3 | −3','−2 | −2 | −2','2 | 2 | 2'],
 'FLOOR движется вниз по шкале. | FLOOR шкалада төмен қозғалады. | FLOOR moves down the number line.');
functionsLessons[4].question=quick('fn-lesson-coalesce','Заменится ли пустая строка в COALESCE? | COALESCE бос жолды ауыстыра ма? | Does COALESCE replace an empty string?',
 ['Нет, это не NULL | Жоқ, ол NULL емес | No, it is not NULL','Да, как NULL | Иә, NULL секілді | Yes, like NULL','Только вместе с числом | Тек санмен бірге | Only alongside a number'],
 'Сначала преврати пустой текст в NULL через NULLIF. | Әуелі NULLIF арқылы бос мәтінді NULL ет. | First turn empty text into NULL with NULLIF.');
functionsLessons[6].question=quick('fn-lesson-month-key','Что отличит ноябрь 2025 от ноября 2026? | 2025 пен 2026 қарашасын не ажыратады? | What distinguishes November 2025 from November 2026?',
 ['DATE_TRUNC по месяцу | Ай бойынша DATE_TRUNC | DATE_TRUNC by month','Только EXTRACT(MONTH) | Тек EXTRACT(MONTH) | EXTRACT(MONTH) alone','Длина имени клиента | Клиент атының ұзындығы | Length of the client name'],
 'Начало месяца сохраняет год. | Ай басы жылды сақтайды. | The start-of-month value keeps the year.');
