import {t} from './grouping-data.mjs';
import {groupingManualTask} from './grouping-tasks.mjs';
import {groupingPredictions} from './grouping-checkpoint.mjs';

const paragraphs = (...texts) => Object.fromEntries(['ru', 'kk', 'en'].map(lang =>
  [lang, texts.map(text => t(text)[lang]).join('\n\n')]
));

export const groupingSources = [
  {
    id: 'group', title: t('PostgreSQL 18: табличные выражения | PostgreSQL 18: кестелік өрнектер | PostgreSQL 18: Table expressions'),
    url: 'https://www.postgresql.org/docs/18/queries-table-expressions.html',
    relevance: t('7.2.1, 7.2.3: соединения, ключи групп и зависимость от первичного ключа | 7.2.1, 7.2.3: біріктіру, топ кілті және бастапқы кілтке тәуелділік | 7.2.1, 7.2.3: joins, grouping keys and primary-key dependency'),
  },
  {
    id: 'tutorial', title: t('PostgreSQL 18: агрегатные функции на примерах | PostgreSQL 18: агрегаттық функциялардың мысалдары | PostgreSQL 18: Aggregate functions tutorial'),
    url: 'https://www.postgresql.org/docs/18/tutorial-agg.html',
    relevance: t('2.7: различия WHERE, HAVING и FILTER | 2.7: WHERE, HAVING және FILTER айырмашылығы | 2.7: WHERE, HAVING and FILTER compared'),
  },
  {
    id: 'agg', title: t('PostgreSQL 18: справочник по агрегатам | PostgreSQL 18: агрегаттар анықтамалығы | PostgreSQL 18: Aggregate functions reference'),
    url: 'https://www.postgresql.org/docs/18/functions-aggregate.html',
    relevance: t('9.21: SUM без известных значений | 9.21: белгілі мәнсіз SUM | 9.21: SUM with no known values'),
  },
  {
    id: 'sort', title: t('PostgreSQL 18: сортировка строк | PostgreSQL 18: жолдарды сұрыптау | PostgreSQL 18: Sorting rows'),
    url: 'https://www.postgresql.org/docs/18/queries-order.html',
    relevance: t('7.5: явный порядок строк | 7.5: жол ретін нақты көрсету | 7.5: explicit row ordering'),
  },
  {
    id: 'select', title: t('PostgreSQL 18: команда SELECT | PostgreSQL 18: SELECT командасы | PostgreSQL 18: SELECT command'),
    url: 'https://www.postgresql.org/docs/18/sql-select.html',
    relevance: t('SELECT: псевдонимы и порядок при равенстве | SELECT: бүркеншік атаулар және тең мәндер реті | SELECT: aliases and tie order'),
  },
  {
    id: 'counts', title: t('PostgreSQL 18: выражения | PostgreSQL 18: өрнектер | PostgreSQL 18: Value expressions'),
    url: 'https://www.postgresql.org/docs/18/sql-expressions.html',
    relevance: t('4.2.7: агрегаты, DISTINCT и FILTER | 4.2.7: агрегаттар, DISTINCT және FILTER | 4.2.7: aggregates, DISTINCT and FILTER'),
  },
  {
    id: 'dates', title: t('PostgreSQL 18: функции даты и времени | PostgreSQL 18: күн мен уақыт функциялары | PostgreSQL 18: Date and time functions'),
    url: 'https://www.postgresql.org/docs/18/functions-datetime.html',
    relevance: t('9.9.1: поля года и месяца | 9.9.1: жыл мен ай өрістері | 9.9.1: extracting year and month'),
  },
  {
    id: 'pgex', title: t('PostgreSQL Exercises: агрегаты | PostgreSQL Exercises: агрегаттар | PostgreSQL Exercises: Aggregates'),
    url: 'https://pgexercises.com/questions/aggregates/',
    relevance: t('PGExercises: ориентир для практики с агрегатами | PGExercises: агрегаттармен жаттығулар үлгісі | PGExercises: exercise progression for aggregates'),
  },
  {
    id: 'book', title: t('Энтони ДеБаррос. Practical SQL, 2-е издание | Энтони ДеБаррос. Practical SQL, 2-басылым | Anthony DeBarros. Practical SQL, 2nd edition'),
    url: 'https://nostarch.com/practical-sql-2nd-edition/',
    relevance: t('Practical SQL, 2-е издание, глава 9: ориентир по теме группировки | Practical SQL, 2-басылым, 9-тарау: топтау тақырыбына бағдар | Practical SQL, 2nd edition, chapter 9: grouping topic reference'),
  },
];

export const groupingLessons = [
  {
    id: 'group-grain', title: t('Что означает одна строка отчёта? | Есептің бір жолы нені білдіреді? | What does one report row represent?'),
    goal: t('Назови единицу отчёта до написания запроса. | Сұрау жазбас бұрын әр жолдың нені көрсететінін анықта. | Define the unit of the report before writing SQL.'),
    theory: paragraphs(
      'После WHERE каждое встреченное значение ключа GROUP BY образует группу. Для обычного запроса с GROUP BY результат содержит одну строку на каждую группу, прошедшую HAVING. Агрегаты считаются внутри группы. | WHERE сүзгісінен кейін GROUP BY кілтінің әр кездескен мәні бір топ құрайды. Кәдімгі GROUP BY сұрауы HAVING шартынан өткен әр топқа бір жол қайтарады. Агрегаттар әр топтың ішінде есептеледі. | After WHERE, each distinct grouping key in the remaining rows forms a group. An ordinary GROUP BY query returns one row per group that passes HAVING. Each aggregate is computed within its group.',
      'Для GROUP BY city все NULL образуют одну группу. Это не значит, что NULL = NULL даёт TRUE: при сравнении через = результат неизвестен. Если строк нет, обычный GROUP BY city не создаст ни одной группы. | GROUP BY city кезінде барлық NULL бір топқа жиналады. Бірақ NULL = NULL өрнегінің нәтижесі TRUE емес, белгісіз. Жол болмаса, кәдімгі GROUP BY city бірде-бір топ құрмайды. | GROUP BY city puts all NULL cities into one group. That does not make NULL = NULL true: equality still returns unknown. With no input rows, ordinary GROUP BY city creates no groups.',
      'В этом модуле свой набор вымышленных данных. Он не продолжает таблицы прошлых уроков. | Бұл модульде бөлек ойдан құрастырылған деректер бар. Олар алдыңғы сабақтардың кестелеріне тәуелді емес. | This module uses its own fictional data, separate from earlier modules.',
    ),
    plain: t('Разложи семь анкет по папкам городов. У двух анкет город не указан. Для них нужна одна папка «Не указано», а не две разные папки. | Жеті сауалнаманы қала бойынша бумаларға бөл. Екеуінде қала жазылмаған. Екеуін де «Көрсетілмеген» деген бір бумаға сал. | File seven customer forms by city. Two forms have a blank city field. Put both in one “Not recorded” folder, not in two different folders.'),
    mistake: t('COUNT(city) покажет 0 в группе NULL. Для числа анкет нужен COUNT(*). | NULL тобында COUNT(city) нәтижесі 0 болады. Сауалнамаларды санау үшін COUNT(*) қажет. | COUNT(city) gives 0 in the NULL group. Use COUNT(*) to count forms.'),
    example: {
      language: 'sql', title: t('Клиенты по городам | Қалалар бойынша клиенттер | Customers by city'),
      description: t('В учебной таблице customers семь клиентов. У каждого свой id. В Almaty и Astana живут по двое, в Semey один, ещё у двоих город не указан. В группе NULL сравни clients и known. Без ORDER BY группа NULL может оказаться в любом месте. | customers оқу кестесінде жеті клиент бар. Әр клиенттің жеке id мәні бар. Almaty мен Astana қалаларында екі адамнан, Semey қаласында бір адам бар. Тағы екеуінің қаласы көрсетілмеген. Қаласы белгісіз топта clients пен known мәндерін салыстыр. ORDER BY болмаса, NULL тобы кез келген жерде шығуы мүмкін. | The customers table lists seven people, each with a unique id: two in Almaty, two in Astana, one in Semey and two without a recorded city. Compare clients and known in the missing-city group. Without ORDER BY, that group can appear anywhere.'),
      code: `SELECT city, COUNT(*) AS clients, COUNT(city) AS known
FROM customers
GROUP BY city;`,
      columns: ['city', 'clients', 'known'],
      rows: [['Almaty', 2, 2], ['Astana', 2, 2], ['Semey', 1, 1], [null, 2, 0]],
    },
    question: groupingPredictions[0],
    taskIds: ['pg-group-balances'],
    sourceIds: ['group', 'counts', 'book'],
  },
  {
    id: 'group-keys', title: t('Ключ из двух полей | Екі өрістен тұратын кілт | A two-column key'),
    goal: t('Различай группу по клиенту и группу по паре «клиент, статус». | Клиент бойынша топты «клиент, мәртебе» жұбы бойынша топтан ажырат. | Distinguish a customer group from a customer–status group.'),
    theory: paragraphs(
      'GROUP BY client_id, status формирует по группе на каждую встреченную пару. Он не создаёт отсутствующие сочетания. Добавление поля может разделить одну группу на несколько. | GROUP BY client_id, status деректерде кездесетін әр жұпқа бір топ құрады. Деректерде жоқ жұптар қосылмайды. Қосымша өріс бір топты бірнеше топқа бөлуі мүмкін. | GROUP BY client_id, status creates a group for each observed pair. It does not invent missing combinations. Adding a key can split a group.',
      'В сгруппированном SELECT используй ключи, выражения из них и агрегаты. PostgreSQL также разрешает другие поля самой таблицы, если в ключ входит весь её первичный ключ. Это не разрешает выбрать произвольный заказ клиента. | Топталған SELECT ішінде кілттерді, солардан құрылған өрнектерді және агрегаттарды қолдан. Топтау кілті кестенің толық бастапқы кілтін қамтыса, PostgreSQL сол кестенің басқа өрістеріне де рұқсат береді. Бұл клиенттің кез келген тапсырысын таңдауға болады деген сөз емес. | In a grouped SELECT, use keys, expressions built from them and aggregates. PostgreSQL also allows other columns from a base table if its entire primary key is grouped. That does not let you pick an arbitrary order for a customer.',
      'В учебной таблице orders каждому заказу соответствует один id. Поле client_id указывает на customers.id. У заказа один из трёх статусов: paid (оплачен), pending (ожидает оплаты), cancelled (отменён). Поле month_start хранит первое число месяца заказа. | orders оқу кестесінде әр тапсырыстың жеке id мәні бар. client_id өрісі customers.id өрісіне сілтейді. Тапсырыстың үш мәртебесінің бірі болады: paid (төленген), pending (төлем күтілуде), cancelled (күші жойылған). month_start тапсырыс берілген айдың бірінші күнін сақтайды. | Each order in orders has its own id. The client_id field refers to customers.id. A status of paid means the order has been paid; pending means payment is due and cancelled means the order was cancelled. The month_start column holds the first day of the order month.',
    ),
    plain: t('У клиента 102 два заказа. Один оплачен, другой отменён. Один ключ даёт отчёт по человеку, два ключа дают разбивку по статусам. | 102-клиенттің екі тапсырысы бар. Біреуінің ақысы төленді, екіншісінің күші жойылды. Бір кілт клиент бойынша қорытынды береді, екі кілт оны мәртебеге қарай бөледі. | Customer 102 has two orders. One was paid and one cancelled. One key gives a customer total; two keys break it down by status.'),
    mistake: t('Не добавляй id заказа в GROUP BY просто ради устранения ошибки: получишь по строке на заказ. | Қатені жою үшін ғана тапсырыс id мәнін GROUP BY тізіміне қоспа: әр тапсырыс бөлек жолға шығады. | Do not add the order id to GROUP BY just to silence an error: that gives one row per order.'),
    example: {
      language: 'sql', title: t('Два статуса клиента 102 | 102-клиенттің екі мәртебесі | Two statuses for customer 102'),
      description: t('У клиента 102 заказы № 203 (paid) и № 206 (cancelled). Сначала предскажи, сколько строк останется, если убрать status и из SELECT, и из ключа группировки. Сейчас каждая строка описывает отдельную пару. | 102-клиентте № 203 (paid) және № 206 (cancelled) тапсырыстары бар. SELECT пен топтау кілтінің екеуінен де status өрісін алып тастасаң, қанша жол қалатынын болжа. Қазір әр жол жеке жұпты сипаттайды. | Customer 102 has orders 203 (paid) and 206 (cancelled). Predict the row count if you remove status from both SELECT and the grouping key. At present each row represents one pair.'),
      code: `SELECT client_id, status, COUNT(*) AS n
FROM orders
WHERE client_id = 102
GROUP BY client_id, status;`,
      columns: ['client_id', 'status', 'n'],
      rows: [[102, 'paid', 1], [102, 'cancelled', 1]],
    },
    taskIds: ['pg-group-pairs'],
    sourceIds: ['group', 'select'],
  },
  {
    id: 'row-or-group', title: t('WHERE или HAVING? | WHERE әлде HAVING? | WHERE or HAVING?'),
    goal: t('Раздели условие по заказу и условие по итогу. | Жеке тапсырыс пен жалпы сомаға қойылған шартты ажырат. | Separate conditions on individual orders from conditions on totals.'),
    theory: paragraphs(
      'WHERE оставляет строки до группировки. HAVING оставляет группы после вычисления агрегатов. В обоих случаях проходят только значения TRUE. Это логика запроса, а не обещание о физическом порядке его выполнения. | WHERE топтауға дейін жолдарды іріктейді. HAVING агрегаттар есептелгеннен кейін топтарды іріктейді. Екі жағдайда да тек TRUE нәтижесі өтеді. Бұл сұраудың логикасы, дерекқордың нақты орындау реті емес. | WHERE filters input rows. HAVING filters groups after aggregation. Both keep only TRUE results. This describes the query’s meaning, not a required physical execution order.',
      'Для отбора по сумме напиши HAVING SUM(amount) >= 1000. В PostgreSQL псевдоним итога из SELECT можно использовать в ORDER BY, но не в HAVING этого же запроса. | Сома бойынша іріктеу үшін HAVING SUM(amount) >= 1000 деп жаз. PostgreSQL жүйесінде SELECT берген қорытынды атауын сол сұраудың ORDER BY бөлімінде қолдануға болады, ал HAVING бөлімінде болмайды. | To filter totals, write HAVING SUM(amount) >= 1000. PostgreSQL lets ORDER BY use a SELECT output alias, but HAVING cannot use that alias at the same query level.',
      'Все суммы указаны в тенге. Выручку относим к дате заказа. Для неё складываем amount только у заказов со статусом paid. | Барлық сома теңгемен берілген. Түсімді тапсырыс берілген күн бойынша есептейміз: оған тек paid мәртебесіндегі тапсырыстардың amount сомалары кіреді. | Amounts are in tenge. Revenue is recorded by order date and includes only the amount of orders with status paid.',
    ),
    plain: t('У клиента 101 три оплаты по 500 ₸. Ни одна не достигает 1 000 ₸, но вместе это 1 500 ₸. Отбор отдельных крупных заказов дал бы другой ответ. | 101-клиент 500 ₸-ден үш рет төледі. Бірде-бір төлем 1 000 ₸-ге жетпейді, бірақ барлығы 1 500 ₸. Тек ірі тапсырыстарды іріктесең, нәтиже басқа болады. | Customer 101 paid 500 ₸ three times. No individual order reaches 1,000 ₸, but the total is 1,500 ₸. Filtering for large orders would give a different answer.'),
    mistake: t('Статус paid проверяй до суммирования. Иначе отменённые 5 000 ₸ клиента 102 попадут в итог. | Қоспас бұрын paid мәртебесін тексер. Әйтпесе 102-клиенттің күші жойылған 5 000 ₸ тапсырысы есепке кіреді. | Check paid status before summing. Otherwise customer 102’s cancelled 5,000 ₸ order inflates the total.'),
    example: {
      language: 'sql', title: t('Сумма оплат от 1 000 ₸ | Төлемдер сомасы кемінде 1 000 ₸ | Paid totals of at least 1,000 ₸'),
      description: t('Сначала останутся только оплаты. Теперь сравни два способа получить один итог: три оплаты по 500 ₸ у 101 и одна на 1 500 ₸ у 102. В отчёте обе группы пройдут порог. | Алдымен тек төленген тапсырыстар қалады. Бірдей қорытындының екі жолын салыстыр: 101-клиент 500 ₸-ден үш рет, 102-клиент 1 500 ₸ бір рет төлеген. Екі топ та шектен өтеді. | Keep only paid orders. Compare two ways of reaching the same total: customer 101 paid 500 ₸ three times and 102 paid 1,500 ₸ once. Both groups meet the threshold.'),
      code: `SELECT client_id, SUM(amount) AS total
FROM orders
WHERE status = 'paid'
GROUP BY client_id
HAVING SUM(amount) >= 1000;`,
      columns: ['client_id', 'total'],
      rows: [[101, 1500], [102, 1500]],
    },
    question: groupingPredictions[1],
    taskIds: ['pg-group-active'],
    sourceIds: ['tutorial', 'select'],
  },
  {
    id: 'group-outer', title: t('Как сохранить клиента без счетов | Шоты жоқ клиентті есепте қалдыру | Keeping customers with no accounts'),
    goal: t('Различай строки соединения, счета и известные балансы. | Біріктіру жолдарын, шоттарды және белгілі қалдықтарды ажырат. | Distinguish joined rows, accounts and known balances.'),
    theory: paragraphs(
      'LEFT JOIN сохраняет клиента без совпадений, заполняя правые поля значениями NULL. COUNT(*) учитывает и эту строку. COUNT(a.id) учитывает только настоящие счета, если id счёта не бывает NULL и каждый счёт встречается в соединении один раз. | LEFT JOIN сәйкес шот табылмаған клиентті сақтап, оң жақтағы өрістерге NULL қояды. COUNT(*) бұл жолды да санайды. Шоттың id мәні NULL болмаса және әр шот бір рет қана кездессе, COUNT(a.id) тек нақты шоттарды санайды. | LEFT JOIN preserves an unmatched customer with NULLs on the right. COUNT(*) includes that row. COUNT(a.id) counts real accounts if account IDs are non-null and each account occurs once in the join.',
      'SUM игнорирует NULL. Если известных балансов нет, сумма равна NULL. Не подменяй неизвестный баланс нулём без правила отчёта. Для отбора счетов с сохранением всех клиентов ставь условие по счетам в ON, а не в WHERE. | SUM функциясы NULL мәндерін елемейді. Белгілі қалдық болмаса, қосынды NULL болады. Есеп талабы болмаса, белгісіз қалдықты нөлге алмастырма. Барлық клиентті сақтау үшін шотқа қатысты шартты WHERE емес, ON ішіне жаз. | SUM ignores NULLs and returns NULL when there are no known balances. Do not replace an unknown balance with zero without a reporting rule. To restrict matching accounts while keeping every customer, put the account condition in ON rather than WHERE.',
      'В этом отчёте ноль означает известный пустой баланс. COALESCE(SUM(a.balance), 0) вывел бы ноль и при отсутствии известных сумм. Так стоит делать только по отдельному правилу отчёта. | Бұл есепте нөл шотта ақша жоқ екені белгілі дегенді білдіреді. COALESCE(SUM(a.balance), 0) белгілі сома болмаса да нөл шығарар еді. Мұны есептің талабы болса ғана қолдан. | Here zero means a known empty balance. COALESCE(SUM(a.balance), 0) would display zero even when no amounts are known. Use that only if the reporting rule calls for it.',
    ),
    plain: t('У 102 счёт пуст, у 103 счёта нет, у 104 счёт есть, но сумма неизвестна. Чтобы различить эти случаи, смотри и на количество счетов, и на сумму. | 102-клиенттің шотында ақша жоқ. 103-клиенттің шоты жоқ. 104-клиенттің шоты бар, бірақ қалдығы белгісіз. Айырмашылықты көру үшін шот саны мен қосындыны қатар қара. | Customer 102 has an empty account, 103 has no account, and 104 has an account with an unknown balance. Look at both the count and the sum to tell these apart.'),
    mistake: t('У клиентов 101 и 104 одинаковое имя. Группировка только по имени объединит их. | 101 және 104 клиенттердің есімі бірдей. Тек есімі бойынша топтасаң, екеуі бір топқа түседі. | Customers 101 and 104 share a name. Grouping by name alone merges them.'),
    example: {
      language: 'sql', title: t('Ноль, отсутствие, неизвестность | Нөл, жоқ шот, белгісіз қалдық | Zero, absent, unknown'),
      description: t('В accounts.client_id записан ключ владельца из customers.id. Сравни joined_rows и n у 103, а затем total у 102 и 104. SUM учитывает только известные остатки в тенге. | Клиент кілті customers.id пен accounts.client_id байланысқан. 103-клиенттің joined_rows және n мәндерін, содан соң 102 мен 104 клиенттердің total мәндерін салыстыр. SUM тек теңгемен берілген белгілі қалдықтарды қосады. | The customer key customers.id is referenced by accounts.client_id. Compare joined_rows with n for 103, then total for 102 and 104. SUM uses only known balances in tenge.'),
      code: `SELECT c.id, COUNT(*) AS joined_rows,
       COUNT(a.id) AS n, SUM(a.balance) AS total
FROM customers AS c
LEFT JOIN accounts AS a ON a.client_id = c.id
WHERE c.id BETWEEN 102 AND 104
GROUP BY c.id;`,
      columns: ['id', 'joined_rows', 'n', 'total'],
      rows: [[102, 1, 1, 0], [103, 1, 0, null], [104, 1, 1, null]],
    },
    question: groupingPredictions[2],
    taskIds: ['pg-group-bank', 'pg-group-none'],
    sourceIds: ['group', 'counts', 'agg', 'pgex'],
  },
  {
    id: 'group-conditional', title: t('Одна группа, два показателя | Бір топ, екі көрсеткіш | One group, two metrics'),
    goal: t('Подсчитай все заказы и отдельно оплаченные. | Барлық тапсырысты және ақысы төленгендерін бөлек сана. | Count all orders and paid orders side by side.'),
    theory: paragraphs(
      'FILTER (WHERE условие) отбирает строки только для прикреплённой к нему агрегатной функции. Остальные агрегаты видят прежнюю группу. Если совпадений нет, COUNT даёт 0, а SUM без известных входных значений даёт NULL. | FILTER (WHERE шарт) тек өзіне тіркелген агрегатқа жол іріктейді. Қалған агрегаттар бастапқы топты көреді. Сәйкестік болмаса, COUNT нәтижесі 0, ал белгілі мәні жоқ SUM нәтижесі NULL болады. | FILTER (WHERE condition) restricts input to one aggregate only. Other aggregates still see the original group. With no matches COUNT returns 0, while SUM with no known inputs returns NULL.',
      'Для уже существующей группы SUM(CASE WHEN status = \'paid\' THEN 1 ELSE 0 END) тоже подсчитает оплаты. COUNT с тем же CASE посчитает все заказы: даже 0 не является NULL. | Бар топта SUM(CASE WHEN status = \'paid\' THEN 1 ELSE 0 END) да төленген тапсырыстарды санайды. Сол CASE өрнегін COUNT ішіне қою қате: 0 да NULL емес. | Within an existing group SUM(CASE WHEN status = \'paid\' THEN 1 ELSE 0 END) also counts paid orders. COUNT with that same CASE is wrong: even 0 is non-null.',
      'FILTER и CASE здесь нужны для чтения примеров PostgreSQL. Для зачётных задач в редакторе они не требуются. | Мұнда FILTER мен CASE PostgreSQL мысалдарын түсіну үшін берілген. Редактордағы бағаланатын есептерге олар қажет емес. | FILTER and CASE are here to help you read native PostgreSQL examples. Neither is required for the graded editor exercises.',
    ),
    plain: t('У клиента 105 один заказ в ожидании. В отчёте нужны два числа: всего 1, оплачено 0. Общий WHERE по оплате убрал бы клиента из отчёта. | 105-клиенттің бір тапсырысы төлем күтіп тұр. Есепте екі сан болуы керек: барлығы 1, төленгені 0. Ортақ WHERE арқылы тек төленгенін қалдырсаң, клиент есептен шығып қалады. | Customer 105 has one pending order. The report needs two numbers: 1 total, 0 paid. A global WHERE for paid orders would remove this customer.'),
    mistake: t('Выбери исходную таблицу осознанно: из orders не появится клиент, у которого вообще нет заказов. | Бастапқы кестені дұрыс таңда: тапсырысы мүлде жоқ клиент orders кестесінен шықпайды. | Choose the starting table deliberately: orders alone cannot produce a customer with no orders.'),
    example: {
      language: 'sql', engine: 'native', title: t('Два счётчика | Екі санауыш | Two counters'),
      description: paragraphs(
        'Пример для PostgreSQL 18, не для автопроверки. У клиента 102 есть paid и cancelled, у 105 только pending. Где в запросе ограничен список клиентов, а где только один счётчик? | PostgreSQL 18 мысалы автоматты тексеруге арналмаған. 102-клиентте paid және cancelled, 105-клиентте тек pending бар. Сұраудың қай жері клиенттер тізімін, қай жері бір ғана санауышты шектейді? | This PostgreSQL 18 example is not for the automatic grader. Customer 102 has paid and cancelled orders; 105 has only a pending order. Which condition narrows the customer list and which affects just one count?',
        'Необязательная самопроверка: возьми всех клиентов из orders, покажи client_id, число всех заказов n и оплаченных paid_n. Сверь себя: шесть клиентов, восемь оплат; у 105 и 107 по нулю оплат. | Қосымша өзіндік тексеру: orders кестесіндегі барлық клиент үшін client_id, жалпы тапсырыс санын n және төленген тапсырыс санын paid_n деп шығар. Тексер: алты клиент, сегіз төлем; 105 пен 107-де төлем саны нөл. | Optional self-check: for everyone in orders, return client_id, the total order count n and paid count paid_n. Check for six customers and eight paid orders; 105 and 107 each have zero paid orders.',
      ),
      code: `SELECT client_id, COUNT(*) AS n,
       COUNT(*) FILTER (WHERE status = 'paid') AS paid_n
FROM orders
WHERE client_id IN (102, 105)
GROUP BY client_id;`,
      columns: ['client_id', 'n', 'paid_n'],
      rows: [[102, 2, 1], [105, 1, 0]],
    },
    manualTask: groupingManualTask,
    taskIds: [],
    sourceIds: ['tutorial', 'counts'],
  },
  {
    id: 'group-double', title: t('Откуда взялась лишняя сумма? | Артық сома қайдан шықты? | Why is the total too high?'),
    goal: t('Проверь, повторяется ли сумма заказа после JOIN. | JOIN орындалғаннан кейін тапсырыс сомасы қайталана ма, тексер. | Check whether JOIN repeats an order amount.'),
    theory: paragraphs(
      'В orders одна строка означает заказ. В order_items это одна позиция заказа. После соединения заказ с двумя позициями встречается дважды. GROUP BY собирает эти строки, но сам по себе не устраняет повторы. | orders кестесінде бір жол бір тапсырысты, ал order_items кестесінде бір тауар жолын білдіреді. Біріктіргеннен кейін екі тауар жолы бар тапсырыс екі рет кездеседі. GROUP BY жолдарды топтайды, бірақ қайталауды өзі жоймайды. | One orders row represents an order. One order_items row represents a line item. Joining a two-line order repeats its header twice. GROUP BY collects those rows; it does not remove repetitions.',
      'Выбирай сумму того же уровня, что и строка: для отчёта только по заказам суммируй amount без позиций, для продаж по товарам суммируй line_total. COUNT(DISTINCT o.id) считает разные заказы, но не исправляет отдельный SUM(o.amount). | Жолға сәйкес соманы таңда: тек тапсырыстар туралы есепте тауар жолдарын қоспай amount мәндерін, тауарлар бойынша сатылымда line_total мәндерін қос. COUNT(DISTINCT o.id) әртүрлі тапсырыстарды санайды, бірақ бөлек SUM(o.amount) қатесін түзетпейді. | Match the amount to the row: sum amount without joining items for an order-only report, or sum line_total for product sales. COUNT(DISTINCT o.id) counts distinct orders but cannot fix a separate SUM(o.amount).',
      'В учебных данных у каждого заказа есть позиции. Пара order_id, product_id уникальна. Поле product_id ссылается на products.id, а сумма line_total всех позиций точно равна amount заказа. | Оқу деректерінде әр тапсырысқа кемінде бір тауар кіреді. order_id, product_id жұбы бірегей. product_id өрісі products.id өрісіне сілтейді, ал барлық line_total мәндерінің қосындысы тапсырыстың amount сомасына тең. | In these data every order has at least one line. Each order_id, product_id pair is unique. The product_id points to products.id, and the line_total values for an order add up to its amount.',
    ),
    plain: t('В чеке № 201 две позиции: 200 и 300 ₸. Итог чека 500 ₸ напечатан на каждой строке выгрузки. Это один чек на 500 ₸, а не два. | № 201 түбіртекте екі тауар жолы бар: 200 және 300 ₸. Көшірменің әр жолында жалпы сома 500 ₸ деп жазылған. Бұл екі түбіртек емес, 500 ₸ тұратын бір түбіртек. | Receipt 201 has two lines: 200 and 300 ₸. The export prints the 500 ₸ receipt total on both lines. That is one 500 ₸ receipt, not two.'),
    mistake: t('SUM(DISTINCT amount) удаляет одинаковые суммы, а не одинаковые заказы. У 201 и 202 разные номера, но обе суммы по 500 ₸. | SUM(DISTINCT amount) қайталанған тапсырыстарды емес, бірдей сомаларды алып тастайды. 201 және 202 нөмірлері бөлек, бірақ екеуі де 500 ₸. | SUM(DISTINCT amount) removes equal amounts, not duplicate orders. Orders 201 and 202 are different but both cost 500 ₸.'),
    example: {
      language: 'sql', title: t('Сверка чека | Түбіртекті салыстыру | Receipt reconciliation'),
      description: t('Связь orders.id и order_items.order_id создаёт для заказа 201 две строки. В каждой amount = 500, но значения line_total разные: 200 и 300. Сравни суммы в двух последних столбцах. | orders.id пен order_items.order_id байланысы 201-тапсырыс үшін екі жол береді. Екі жолда да amount = 500, ал line_total мәндері әртүрлі: 200 және 300. Соңғы екі бағандағы қосындыларды салыстыр. | Matching orders.id to order_items.order_id gives two rows for order 201. Both have amount = 500 but the line_total values are 200 and 300. Compare the final two columns.'),
      code: `SELECT o.id, COUNT(*) AS lines,
       SUM(o.amount) AS wrong_total, SUM(i.line_total) AS actual_total
FROM orders AS o
JOIN order_items AS i ON i.order_id = o.id
WHERE o.id = 201
GROUP BY o.id;`,
      columns: ['id', 'lines', 'wrong_total', 'actual_total'],
      rows: [[201, 2, 1000, 500]],
    },
    question: groupingPredictions[3],
    taskIds: ['pg-group-city', 'pg-group-repair'],
    sourceIds: ['group', 'counts', 'pgex'],
  },
  {
    id: 'group-time', title: t('Месяц, год и порядок строк | Ай, жыл және жол реті | Month, year and row order'),
    goal: t('Различи два января и задай порядок при равных итогах. | Екі қаңтарды ажыратып, қорытындылар тең болғандағы ретті белгіле. | Separate two Januaries and break ties in totals.'),
    theory: paragraphs(
      'В этой выгрузке month_start — дата первого дня месяца заказа. Она хранит и год, и месяц. Если есть только ordered_on типа date, в своём PostgreSQL можно сгруппировать по EXTRACT(YEAR FROM ordered_on), EXTRACT(MONTH FROM ordered_on). | Бұл деректерде month_start — тапсырыс берілген айдың бірінші күнінің датасы. Ол жылды да, айды да сақтайды. Тек date түріндегі ordered_on бар болса, өз PostgreSQL ортаңда EXTRACT(YEAR FROM ordered_on), EXTRACT(MONTH FROM ordered_on) жұбы бойынша топтауға болады. | In this export month_start is the date of the first day of the order month. It preserves both year and month. Given only ordered_on of type date, a native PostgreSQL query can group by EXTRACT(YEAR FROM ordered_on), EXTRACT(MONTH FROM ordered_on).',
      'GROUP BY не гарантирует сортировку. При равных итогах добавь к ORDER BY ключ, который однозначно различает группы. Без таблицы календаря в таком отчёте будут лишь месяцы, для которых остались строки. | GROUP BY сұрыптауға кепілдік бермейді. Қорытындылар тең болса, ORDER BY тізіміне топтарды бірегей ажырататын кілт қос. Күнтізбе кестесінсіз мұндай есепте тек іріктеуден кейін жолдары қалған айлар болады. | GROUP BY guarantees no ordering. If totals tie, add a key to ORDER BY that uniquely distinguishes the groups. Without a calendar table this report shows only months with surviving rows.',
    ),
    plain: t('В январе и декабре 2025 года оплачено по 500 ₸. Если суммы равны, покажем более ранний месяц первым. Январь 2026 года должен остаться отдельной строкой. | 2025 жылдың қаңтарында және желтоқсанында 500 ₸-ден төленді. Сомалар тең болса, ертерек айды алдымен көрсетеміз. 2026 жылдың қаңтары бөлек жолда қалуы керек. | January and December 2025 each have 500 ₸ paid. For equal totals, show the earlier month first. January 2026 needs its own row.'),
    mistake: t('Месяц с одними отменами пропадёт после WHERE status = \'paid\'. Это не строка с нулевым итогом. | Тек күші жойылған тапсырыстары бар ай WHERE status = \'paid\' сүзгісінен кейін жоғалады. Бұл нөлдік сомасы бар жол емес. | A month with only cancelled orders disappears after WHERE status = \'paid\'. That is not a row with a zero total.'),
    example: {
      language: 'sql', title: t('Месяцы по выручке | Түсім бойынша айлар | Months ranked by revenue'),
      description: t('В марте 2026 года был только отменённый заказ. Проверь, появится ли этот месяц в таблице, и сравни порядок двух строк с выручкой 500 ₸. | 2026 жылдың наурызында тек күші жойылған тапсырыс болды. Осы айдың кестеде бар-жоғын тексеріп, түсімі 500 ₸ болатын екі жолдың ретін салыстыр. | March 2026 had only a cancelled order. Check whether March appears, then compare the positions of the two months with 500 ₸ in revenue.'),
      code: `SELECT month_start, SUM(amount) AS revenue
FROM orders
WHERE status = 'paid'
GROUP BY month_start
ORDER BY revenue DESC, month_start ASC;`,
      columns: ['month_start', 'revenue'],
      rows: [['2026-01-01', 2100], ['2026-02-01', 1100], ['2025-01-01', 500], ['2025-12-01', 500]], order: 'exact',
    },
    taskIds: ['pg-group-product', 'pg-group-month'],
    sourceIds: ['dates', 'sort', 'select'],
  },
];
