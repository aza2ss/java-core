import {paymentPreview,departures,queries,plans,indexTaskIds,t} from './indexes-data.mjs';

const field=(id,label,explain,options)=>({id,label:t(label),explain:t(explain),
 options:options.map(([id,l])=>({id,label:t(l)}))});
const task=(i,stage,title,prompt,diagram,fields,solutions)=>({id:indexTaskIds[i],kind:'schema',stage,
 title:t(title),prompt:t(prompt),diagram,fields,solutions,independent:stage==='capstone'});
const table=fixture=>[fixture.columns,...fixture.rows].map(row=>row.map(x=>x??'NULL').join(' | ')).join('\n');
const choices=(...options)=>options.map(v=>v.split('~'));
const yn=choices('yes~Да | Иә | Yes','no~Нет | Жоқ | No');
const scans=choices('index~Index Scan','seq~Seq Scan','bitmap~Bitmap Heap Scan');
const condition=choices('filter~Filter','index~Index Cond','sort~Sort Key');
const counts=choices('four~4','ten~10','six~6','three~3','all~100000');
const orderings=choices('asc~ASC, ASC','mixed~ASC, DESC','desc~DESC, DESC','mixed-other~DESC, ASC');
const normal=choices('unique~UNIQUE','ordinary~Обычный | Кәдімгі | Non-unique');

export const indexTasks=[
 task(0,'A','Проверь учебную выборку | Оқу дерек жиынын тексер | Check the training model',
  'У каждого счёта 10 платежей. Для двух из них receipt_no равен NULL. Составь SELECT без группировки, чтобы посчитать все платежи и число разных счетов. Назови столбцы payment_count и account_count. Предскажи одну строку результата. | Әр шотта 10 төлем бар. Оның екеуінде receipt_no мәні NULL. Барлық төлем санын және әртүрлі шоттар санын есептеу үшін топтастырусыз SELECT құрастыр. Бағандарды payment_count және account_count деп ата. Нәтиженің бір жолын болжа. | Each account has 10 payments. The receipt_no value is NULL for two of them. Build a SELECT without grouping to count all payments and distinct accounts. Use the aliases payment_count and account_count. Predict the single result row.',
  'payments(payment_id, account_id, paid_on, amount_kzt, receipt_no)\naccount_id: 1 .. 10000',[
   field('total','Выражение payment_count | payment_count өрнегі | Expression for payment_count',
    'COUNT(*) считает каждую строку. COUNT(receipt_no) пропускает 20 000 строк, где номер NULL. | COUNT(*) әр жолды санайды. COUNT(receipt_no) чек нөмірі NULL болатын 20 000 жолды есептемейді. | COUNT(*) counts every row. COUNT(receipt_no) skips the 20,000 NULL receipts.',
    choices('up~COUNT(receipt_no)','rows~COUNT(*)','accounts~COUNT(DISTINCT account_id)')),
   field('accounts','Выражение account_count | account_count өрнегі | Expression for account_count',
    'Номер счёта повторяется в десяти платежах. DISTINCT даёт каждому счёту один голос. | Шот нөмірі он төлемде қайталанады. DISTINCT әр шотты бір рет санайды. | An account ID occurs in ten payments. DISTINCT counts it just once.',
    choices('full~COUNT(account_id)','distinct~COUNT(DISTINCT account_id)','payments~COUNT(DISTINCT payment_id)')),
   field('row','(payment_count, account_count)',
    '10 000 счетов по 10 платежей дают 100 000 строк. | 10 000 шоттың әрқайсысында 10 төлем, барлығы 100 000 жол. | 10,000 accounts at ten payments each give 100,000 rows.',
    choices('drop-null~(80000,10000)','expected~(100000,10000)','both-rows~(100000,100000)')),
  ],[{total:'rows',accounts:'distinct',row:'expected'}]),

 task(1,'A','Найди все платежи счёта | Шоттың барлық төлемін тап | Find every payment on the account',
  'Запрос проверяет payment_id и находит один платёж. Исправь только WHERE, сохрани оба столбца, порядок не важен. Сколько строк будет на исходном образце? | Сұрау payment_id бойынша бір төлемді табады. Тек WHERE шартын түзет, екі бағанды сақта, рет маңызды емес. Бастапқы үлгіде неше жол шығады? | The query checks payment_id and finds one payment. Change only WHERE, keep both columns; any row order is fine. How many rows match the original sample?',
  'SELECT payment_id, amount_kzt FROM payments WHERE payment_id = 42;\n\n'+table(paymentPreview),[
   field('where','Условие WHERE | WHERE шарты | WHERE condition',
    'Нужен номер счёта, который повторяется в нескольких платежах. payment_id идентифицирует ровно один из них. | Бірнеше төлемде қайталанатын шот нөмірі қажет. payment_id олардың біреуін ғана анықтайды. | Use the account ID shared by multiple payments. payment_id identifies only one of them.',
    choices('id~payment_id = 42','account~account_id = 42','amount~amount_kzt = 42')),
   field('rows','Число строк на образце | Үлгідегі жол саны | Rows in the sample',
    'Все десять строк имеют account_id = 42. | Он жолдың бәрінде account_id = 42. | All ten lines belong to account 42.',
    choices('one~1','nine~9','ten~10')),
  ],[{where:'account',rows:'ten'}]),

 task(2,'A','Собери первый индекс | Бірінші индексті құрастыр | Design the first index',
  'В учебном плане A найди метку проверки счёта. Затем собери индекс для равенства по счёту: выбери таблицу, уникальность и самый короткий достаточный ключ. Это описание индекса, а не команда. | Оқу A жоспарында шотты тексеретін белгіге қара. Шоттың теңдігі үшін кесте, бірегейлік және артық бағаны жоқ кілтті таңда. Бұл команда емес, индекс сипаттамасы. | Read the account predicate in illustrative plan A. Choose the table, uniqueness policy and shortest sufficient key for account equality. These are design choices, not a command.',
  queries.Q+'\n\nA · S0\n'+plans.A,[
   field('predicate','Метка проверки | Тексеру белгісі | Condition label',
    'У Seq Scan в A это Filter: условие проверяется над прочитанными строками, не в индексе. | A жоспарындағы Seq Scan үшін бұл Filter: шарт индексте емес, оқылған жолдарда тексеріледі. | In A the Seq Scan applies a Filter to table rows rather than searching an index.',condition),
   field('table','Таблица после ON | ON сөзінен кейінгі кесте | Table after ON',
    'Q читает таблицу payments. Выбирай ту таблицу, которую читает запрос. | Q payments кестесін оқиды. Сұрау оқитын кестені таңда. | Q reads payments. Choose the relation the query reads.',
    choices('accounts~accounts','payments~payments','receipts~receipts')),
   field('kind','Тип по уникальности | Бірегейлік түрі | Uniqueness policy',
    'Счёт повторяется. Уникальный индекс по account_id не пропустил бы эти данные. | Шот қайталанады. account_id бағанындағы бірегей индекс бұл деректерге сай келмейді. | Accounts repeat. A unique account_id index cannot admit this data.',normal),
   field('key','Ключ B-tree | B-tree кілті | B-tree key',
    'Для равенства по счёту достаточно account_id. Продолжение paid_on здесь не требуется. | Шоттың теңдігі үшін account_id жеткілікті. Мұнда paid_on бағаны қажет емес. | account_id alone is sufficient for account equality. A paid_on suffix is unnecessary here.',
    choices('payment~payment_id','account-date~(account_id, paid_on)','account~account_id','receipt~receipt_no')),
  ],[{predicate:'filter',table:'payments',kind:'ordinary',key:'account'}]),

 task(3,'B','Сравни прогнозы A и B | A мен B болжамдарын салыстыр | Compare estimates A and B',
  'Оба авторских фрагмента для одного запроса. Определи узлы, метку условия в B и оценки числа строк. Можно ли из этих карточек узнать, сколько секунд сэкономили? | Екі оқу үзіндісі де бір сұрауға арналған. Түйіндерді, B-дегі шарт белгісін және жол санының болжамдарын анықта. Осыдан қанша секунд үнемделгенін білуге бола ма? | Both illustrative fragments refer to the same query. Identify the scans, B’s condition label and both row estimates. Can these excerpts establish seconds saved?',
  queries.Q+'\n\nA · S0\n'+plans.A+'\n\nB · S1\n'+plans.B,[
   field('scan-a','Узел A | A түйіні | Scan in A','A начинает с Seq Scan. | A Seq Scan түйінінен басталады. | A starts with Seq Scan.',scans),
   field('scan-b','Узел B | B түйіні | Scan in B','B начинает с Index Scan. Это чтение карточки, а не гарантия для PostgreSQL. | B Index Scan түйінінен басталады. Бұл карточкадағы дерек, PostgreSQL кепілдігі емес. | B starts with Index Scan. This describes the card, not a PostgreSQL guarantee.',scans),
   field('condition','Условие в B | B-дегі шарт | Condition in B','Index Cond направляет поиск в индексе. | Index Cond индекстен іздеуді бағыттайды. | Index Cond guides the index search.',condition),
   field('estimate-a','Строки, оценка A | A-дағы жол болжамы | Estimated rows in A','В A показано rows=10. | A-да rows=10 көрсетілген. | A reports rows=10.',counts),
   field('estimate-b','Строки, оценка B | B-дегі жол болжамы | Estimated rows in B','В B тоже rows=10. Затраты оценены иначе, смысл Q не изменился. | B-де де rows=10. Шығын болжамы басқа, Q мағынасы өзгерген жоқ. | B also has rows=10. The cost estimate changed, not the query’s meaning.',counts),
   field('timing','Есть замер секунд? | Секундпен өлшем бар ма? | Are seconds measured?',
    'cost — условные затраты. Здесь нет actual time. | cost — шартты шығын. Мұнда actual time жоқ. | cost is in planner units. There is no actual time here.',yn),
  ],[{ 'scan-a':'seq','scan-b':'index',condition:'index','estimate-a':'ten','estimate-b':'ten',timing:'no'}]),

 task(4,'B','Оценка, факт и фильтр | Болжам, нақты сан және сүзгі | Estimate, observed rows and filter',
  'Сначала мысленно оцени F по десяти строкам счёта 42. Затем сравни с учебной карточкой C: укажи оценку, показанное число строк и число отброшенных записей. Меняет ли результат именно Filter? C — учебный план, не результат замера. Твой предварительный прогноз не оценивается. | F сұрауын алдымен 42-шоттың он жолы бойынша есептеп көр. Сосын C оқу карточкасынан болжамды, көрсетілген жол санын және сүзгі алып тастаған санды тап. Нәтижені дәл Filter өзгерте ме? C — оқу жоспары, нақты өлшем нәтижесі емес. Алғашқы болжам бағаланбайды. | First predict F’s count from the ten account rows. Then use card C to find the estimate, the displayed actual count and the rejected count. Does Filter remove any candidate rows? C is an illustrative plan, not measured output. The initial guess is not graded.',
  queries.F+'\n\n'+table(paymentPreview)+'\n\nC · S1\n'+plans.C,[
   field('estimate','Оценка | Болжам | Estimate',
    'Ищи rows=3 в круглых скобках с cost. Планировщик ожидал три строки на выходе. | cost жазылған жақшадан rows=3 тап. Жоспарлаушы үш жол күткен. | Find rows=3 in the cost group. The planner estimated three output rows.',counts),
   field('actual','Фактический счётчик в карточке | Карточкадағы нақты сан | Actual count shown on the card',
    'В карточке actual rows=4.00 и loops=1. Это число выходных строк, не всех кандидатов. | Карточкада actual rows=4.00 және loops=1. Бұл барлық үміткер жол емес, қайтарылған жол саны. | The card shows actual rows=4.00 and loops=1. This counts output rows, not every candidate.',counts),
   field('removed','Отброшено фильтром | Сүзгі алып тастады | Removed by filter',
    'Из десяти платежей по счёту четыре подходят по сумме, шесть не проходят. | Шоттағы он төлемнің төртеуі сома бойынша сәйкес, алтауы өтпейді. | Four of ten account payments meet the amount threshold; six do not.',counts),
   field('changed','Filter отбрасывает строки? | Filter жолдарды алып тастай ма? | Does Filter remove any rows?',
    'Index Cond находит счёт, затем Filter отбрасывает суммы ниже 702. | Index Cond шотты табады, Filter 702-ден аз сомаларды алып тастайды. | Index Cond finds the account and Filter rejects amounts under 702.',yn),
  ],[{estimate:'three',actual:'four',removed:'six',changed:'yes'}]),

 task(5,'B','Не более трёх последних платежей | Ең көбі үш соңғы төлем | Up to three latest payments',
  'Из payments выбери payment_id и paid_on для счёта 42 начиная с 4 июня 2026 года включительно. Столбец paid_on имеет тип DATE. Нужны не более трёх строк от новой даты к старой, при равных датах больший payment_id сначала. Выбери части запроса, ожидаемые ID, ключ и направления индекса. Для индекса требуется ведущий ключ account_id: сначала ограничь сканирование одним счётом, затем диапазоном дат paid_on внутри него. | payments кестесінен 42-шоттың payment_id және paid_on бағандарын 2026 жылғы 4 маусымды қоса алғанда, сол күннен бастап таңда. paid_on түрі — DATE. Ең көбі үш жол: жаңа күннен ескіге, күн бірдей болса, үлкен payment_id бірінші. Сұрау бөліктерін, күтілетін ID-лерді, индекс кілтін және бағыттарын таңда. Индекстің бірінші бағаны account_id болуы керек: алдымен іздеуді бір шотпен, содан кейін сол шоттың ішіндегі paid_on күн аралығымен шекте. | From payments, return payment_id and paid_on for account 42 on or after June 4, 2026. The paid_on column has type DATE. Take up to three rows, newest date first and higher payment_id first on a tie. Choose the query clauses, expected IDs, index key and index directions. The index must lead with account_id so the scan is limited to one account first, then to the paid_on date range within that account.',
  table(paymentPreview),[
   field('where','Фильтр WHERE | WHERE сүзгісі | WHERE condition',
    'Дата 4 июня входит в диапазон; нужны и диапазон, и один счёт. Условие по дате должно работать и если даты платежей изменятся. | 4 маусым аралыққа кіреді. Күн аралығы да, бір шот та керек. Төлем күндері өзгергенде де күн шарты дұрыс жұмыс істеуі тиіс. | Include June 4 and restrict to one account. The date clause must work even when payment dates change.',
    choices("strict~account_id = 42 AND paid_on > DATE '2026-06-04'","at-least~account_id = 42 AND paid_on >= DATE '2026-06-04'",
     'omitted~account_id = 42',"date-only~paid_on >= DATE '2026-06-04'",
     "next-day~account_id = 42 AND paid_on > DATE '2026-06-03'")),
   field('ordering','ORDER BY',
    'Сначала убывает дата, потом ID. Без второго поля граница LIMIT может отрезать не ту строку. | Алдымен күн, содан соң ID кемиді. Екінші баған болмаса, LIMIT шекарасында басқа жол таңдалуы мүмкін. | Sort by descending date, then descending ID. Without the tie-breaker, a different row may survive LIMIT.',
    choices('weak~paid_on DESC','reverse-tie~paid_on DESC, payment_id ASC','strict~paid_on DESC, payment_id DESC')),
   field('limit','Сколько строк оставить? | Ең көбі неше жол? | Maximum rows',
    'LIMIT 3 ограничивает выдачу тремя строками, но не добавляет строки при меньшем результате. | LIMIT 3 нәтижені үш жолмен шектейді, сәйкес жол аз болса, жаңа жол қоспайды. | LIMIT 3 caps the output. It does not fill in missing rows.',
    choices('all~—','three~LIMIT 3','two~LIMIT 2')),
   field('ids','ID строк в порядке выдачи | Нәтиже ретіндегі ID | IDs in output order',
    'За 5 июня две строки: 90042 и 80042. Следом 70042, который больше второго номера от 4 июня. | 5 маусымда 90042 және 80042 бар. Одан кейін 4 маусымдағы екінші нөмірден үлкен 70042 келеді. | June 5 contributes 90042 and 80042. Next is 70042, the higher of the two June 4 IDs.',
    choices('all-newest~90042, 80042, 70042','old-tie~90042, 80042, 60042','reverse~80042, 90042, 70042')),
   field('key','Ключ индекса | Индекс кілті | Index key',
    'С account_id первым индекс ограничивает поиск одним счётом, затем датой. Ключ с paid_on первым при фиксированном счёте может дать тот же порядок, но может прочитать записи индекса других счетов в диапазоне. Такой ключ не отвечает условию задачи. | account_id бірінші тұрса, индекс іздеуді алдымен бір шотпен, содан кейін күн аралығымен шектейді. paid_on бірінші тұрған кілт шот бекітілгенде сол ретті бере алады, бірақ аралықтағы басқа шоттардың индекс жазбаларын да қарай алады. Ол есептің талабына сай емес. | With account_id first, the index narrows to one account and then its date range. Leading with paid_on can still produce the same order for a fixed account, but may scan index entries for other accounts in that range. It does not meet this exercise’s requirement.',
    choices('date-account~(paid_on, account_id, payment_id)','account-date~(account_id, paid_on, payment_id)','just-account~(account_id)')),
   field('direction','Направления paid_on и payment_id в индексе | Индекстегі paid_on мен payment_id бағыттары | Index directions for paid_on and payment_id',
    'Оба ASC подходят при обратном чтении; оба DESC — при прямом. Одна смешанная пара не выдаст требуемый полный порядок одним проходом. | Екеуі де ASC болса, кері оқу, екеуі де DESC болса, тура оқу жарайды. Аралас бағыт бір өтуде қажетті толық ретті бермейді. | Both ASC works backward, and both DESC works forward. Mixed directions cannot deliver both requested sort keys in one scan.',orderings),
  ],['asc','desc'].flatMap(direction=>['at-least','next-day'].map(where=>({where,ordering:'strict',limit:'three',ids:'all-newest',key:'account-date',direction})))),

 task(6,'C','Почему снова Seq Scan? | Seq Scan неге қайта таңдалды? | Why another sequential scan?',
  'У каждого счёта 10 платежей. Даже с индексом счёта коллега увидел Seq Scan для отчёта по account_id <= 9900. Укажи число подходящих строк в модели, разумное объяснение и способ честно сравнить работу одного и того же отчёта. | Әр шотта 10 төлем бар. Шот индексі бар, бірақ account_id <= 9900 есебінде әріптесің Seq Scan көрді. Үлгіде неше жол сәйкес келетінін, орынды себебін және бір есепті әділ салыстыру жолын таңда. | Each account has 10 payments. The account index exists, but a report with account_id <= 9900 used Seq Scan. Choose the number of matching rows in the model, a plausible reason and a fair comparison of the same report.',
  'SELECT payment_id, amount_kzt FROM payments WHERE account_id <= 9900;\n\naccount_id: 1..10000',[
   field('rows','Подходящих строк | Сәйкес жол саны | Matching rows',
    '9 900 счетов по 10 платежей дают 99 000, включая счёт 9900. | 9 900 шоттың әрқайсысында 10 төлем бар, барлығы 99 000. Оған 9900-шот та кіреді. | 9,900 accounts times ten payments gives 99,000, including account 9900.',
    choices('slip~98990','expected~99000','accounts~9900','all~100000')),
   field('why','Объяснение | Түсіндірме | Explanation',
    'Если нужны 99% строк, затраты на обращения к таблице через индекс могут превысить пользу. Это решение планировщика, не тест исправности. | Жолдардың 99%-ы қажет болса, индекс арқылы кестені бірнеше рет оқу қымбаттау болуы мүмкін. Бұл жарамдылық сынағы емес, жоспарлаушы таңдауы. | Fetching 99% of rows through the index can cost more than scanning the table. The planner’s choice is not an integrity check.',
    choices('corrupt~Индекс сломан | Индекс бұзылған | The index is broken',
     'many~Нужна почти вся таблица | Кестенің барлығы дерлік керек | Almost all rows are needed',
     'impossible~B-tree не умеет сравнивать числа | B-tree сандарды салыстырмайды | B-tree cannot compare numbers')),
   field('comparison','Честное сравнение | Әділ салыстыру | Fair comparison',
    'Повтори тот же отчёт на одинаковых данных в сопоставимых условиях с индексом и без. Не требуй смены узла. | Деректер мен жағдай бірдей болғанда, сол есепті индекспен және индекссіз бірнеше рет орында. Түйін міндетті түрде өзгермеуі мүмкін. | Compare repeated runs of the same report on comparable data and settings with and without the index. The scan type need not change.',
    choices('other-query~Сравнить разные запросы | Әртүрлі сұрауларды салыстыру | Compare different queries',
     'last-run~Один замер после создания | Құрғаннан кейін бір өлшем алу | Use only one after run',
     'repeat~Один отчёт, одинаковые данные, несколько замеров | Бір есеп, бірдей дерек, бірнеше өлшем | Same report, same data, repeated runs')),
  ],[{rows:'expected',why:'many',comparison:'repeat'}]),

 task(7,'capstone','Табло вылетов | Ұшып шығу тақтасы | Departure board',
  'Табло показывает не более трёх вылетов из ALA с 7 по 9 октября 2026 включительно. Выходные столбцы: flight_id, depart_on, gate. Столбец depart_on имеет тип DATE. Для flight_id задан PRIMARY KEY. Сначала ближайшая дата, при совпадении меньший flight_id. Выбери результат на этих данных и обычный индекс, который подходит для фильтра и порядка. Не добавляй лишнего правила уникальности. | Тақтада ALA әуежайынан 2026 жылғы 7–9 қазанда, екі күнді де қоса алғанда, ең көбі үш рейс көрсетіледі. Нәтиже бағандары: flight_id, depart_on, gate. depart_on түрі — DATE. flight_id үшін PRIMARY KEY берілген. Алдымен ең жақын күн, бір күнде flight_id кішісі бірінші. Осы деректерге нәтиже және сүзгі мен ретке сай кәдімгі индекс таңда. Артық бірегейлік қоспа. | Show up to three ALA departures from October 7 through October 9, 2026 inclusive. Return flight_id, depart_on, gate. The depart_on column has type DATE. The flight_id column is the PRIMARY KEY. Order by earliest date and then lower flight ID. Choose the result on this sample and an ordinary index that can serve the filter and order. Add no redundant uniqueness rule.',
  table(departures),[
   field('filter','Условие WHERE | WHERE шарты | WHERE condition',
    'Обе границы входят, origin должен быть ALA. BETWEEN на датах включает 7 и 9 октября. | Екі шекара да кіреді, origin мәні ALA болуы тиіс. Күндерге BETWEEN 7 және 9 қазанды қамтиды. | Include both dates and require ALA. BETWEEN includes October 7 and 9 for a date column.',
    choices("open-end~origin = 'ALA' AND depart_on >= DATE '2026-10-07'",
     "expected~origin = 'ALA' AND depart_on BETWEEN DATE '2026-10-07' AND DATE '2026-10-09'",
     "exclude-end~origin = 'ALA' AND depart_on >= DATE '2026-10-07' AND depart_on < DATE '2026-10-09'",
     "any-origin~depart_on BETWEEN DATE '2026-10-07' AND DATE '2026-10-09'",
     "both-bounds~origin = 'ALA' AND depart_on >= DATE '2026-10-07' AND depart_on <= DATE '2026-10-09'")),
   field('tail','Порядок и предел | Рет және шек | Sort and limit',
    'Сначала дата ASC, затем flight_id ASC, только потом LIMIT 3. | Алдымен күн ASC, содан соң flight_id ASC, ең соңында LIMIT 3. | Sort by date ASC, then by flight_id ASC, then take up to three.',
    choices('no-tie~ORDER BY depart_on ASC LIMIT 3','wrong-tie~ORDER BY depart_on ASC, flight_id DESC LIMIT 3',
     'expected~ORDER BY depart_on ASC, flight_id ASC LIMIT 3')),
   field('ids','Первые строки: (flight_id, gate) | Алғашқы жолдар: (flight_id, gate) | First rows: (flight_id, gate)',
    'Из 7 октября идут 202 (G4), затем 203 (G2). После них 205 (G3) за 8 октября. | 7 қазанда алдымен 202 (G4), содан кейін 203 (G2) келеді. Одан соң 8 қазандағы 205 (G3). | October 7 gives 202 (G4), then 203 (G2). October 8 gives 205 (G3).',
    choices('wrong-origin~(202,G4), (203,G2), (204,G5)','tie~(203,G2), (202,G4), (205,G3)',
     'expected~(202,G4), (203,G2), (205,G3)')),
   field('index','Ключ индекса | Индекс кілті | Index key',
    'Сначала origin для равенства, после него дата и ID для порядка. gate можно прочитать из строки таблицы. | Алдымен теңдікке origin, содан кейін рет үшін күн мен ID. gate мәнін кесте жолынан оқуға болады. | Use origin first for equality, then date and ID for ordering. Fetch gate from the table row.',
    choices('expected~(origin, depart_on, flight_id)','back~(depart_on, origin)','document~(flight_id, origin)')),
   field('kind','Уникальность | Бірегейлік | Uniqueness',
    'flight_id уже первичный ключ. Ещё одна проверка уникальности избыточна, но новый порядок ключей по-прежнему может помочь чтению. | flight_id бастапқы кілт. Қосымша бірегейлік тексерісі артық, бірақ кілттің жаңа реті оқуға көмектесуі мүмкін. | flight_id is already a primary key. Another uniqueness check is redundant, but the different key order can still help lookup and sorting.',normal),
   field('direction','Направления depart_on и flight_id | depart_on және flight_id бағыттары | Index directions for depart_on and flight_id',
    'Оба ASC подходят при прямом чтении. Оба DESC подходят при обратном чтении, если origin фиксирован. | Екеуі де ASC болса, тура оқу жарайды. origin бекітілгенде екеуі де DESC болса, кері оқу жарайды. | With origin fixed, both ASC works forward and both DESC works backward.',orderings),
  ],['asc','desc'].flatMap(direction=>['expected','both-bounds'].map(filter=>({filter,tail:'expected',ids:'expected',index:'expected',kind:'ordinary',direction})))),
];
