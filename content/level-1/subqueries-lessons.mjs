import {example, paragraphs, subqueryTaskIds, t} from './subqueries-data.mjs';
import {subqueryPredictions} from './subqueries-checkpoint.mjs';

export const subquerySources = [
  {
    id:'pg18-sub-scalar', url:'https://www.postgresql.org/docs/18/sql-expressions.html#SQL-SYNTAX-SCALAR-SUBQUERIES',
    title:t("PostgreSQL 18 §4.2.11: скалярные подзапросы | PostgreSQL 18 §4.2.11: скаляр ішкі сұраулар | PostgreSQL 18 §4.2.11: Scalar subqueries"),
    relevance:t("Число строк и столбцов, пустой результат. | Жол мен баған саны, бос нәтиже. | Row and column limits and the empty result."),
  },
  {
    id:'pg18-sub-aggregates', url:'https://www.postgresql.org/docs/18/functions-aggregate.html',
    title:t("PostgreSQL 18 §9.21: агрегатные функции | PostgreSQL 18 §9.21: агрегаттық функциялар | PostgreSQL 18 §9.21: Aggregate functions"),
    relevance:t("Как AVG, SUM и COUNT обрабатывают NULL и пустые наборы. | AVG, SUM және COUNT функцияларының NULL мен бос жиынды өңдеуі. | How AVG, SUM and COUNT handle nulls and empty inputs."),
  },
  {
    id:'pg18-sub-from', url:'https://www.postgresql.org/docs/18/queries-table-expressions.html#QUERIES-SUBQUERIES',
    title:t("PostgreSQL 18 §7.2.1.3: подзапросы в FROM | PostgreSQL 18 §7.2.1.3: FROM ішіндегі ішкі сұраулар | PostgreSQL 18 §7.2.1.3: Subqueries in FROM"),
    relevance:t("Границы видимости столбцов промежуточной таблицы. | Аралық кесте бағандарының көріну шегі. | Which columns are visible outside a derived table."),
  },
  {
    id:'pg18-sub-predicates', url:'https://www.postgresql.org/docs/18/functions-subquery.html',
    title:t("PostgreSQL 18 §9.24: выражения с подзапросами | PostgreSQL 18 §9.24: ішкі сұрауы бар өрнектер | PostgreSQL 18 §9.24: Subquery expressions"),
    relevance:t("Условия истинности EXISTS, IN, NOT IN и влияние NULL. | EXISTS, IN, NOT IN шарттары және NULL әсері. | Truth conditions for EXISTS, IN and NOT IN, including NULL."),
  },
  {
    id:'pg18-sub-with', url:'https://www.postgresql.org/docs/18/queries-with.html',
    title:t("PostgreSQL 18 §7.8: запросы WITH | PostgreSQL 18 §7.8: WITH сұраулары | PostgreSQL 18 §7.8: WITH queries"),
    relevance:t("Область действия CTE и роль планировщика. | CTE қолданылатын аймақ пен жоспарлаушының рөлі. | CTE scope and the role of the query planner."),
  },
  {
    id:'pg18-sub-union', url:'https://www.postgresql.org/docs/18/queries-union.html',
    title:t("PostgreSQL 18 §7.4: объединение результатов | PostgreSQL 18 §7.4: нәтижелерді біріктіру | PostgreSQL 18 §7.4: Combining queries"),
    relevance:t("Совместимые столбцы и повторяющиеся строки. | Үйлесімді бағандар мен қайталанатын жолдар. | Compatible columns and duplicate rows."),
  },
  {
    id:'sub-morgunov', url:'https://edu.postgrespro.ru/sql_primer.pdf',
    title:t("Е. П. Моргунов. PostgreSQL. Основы языка SQL, §6.4, с. 176 | Е. П. Моргунов. PostgreSQL. Основы языка SQL, §6.4, 176-бет | Е. П. Моргунов. PostgreSQL. Основы языка SQL, §6.4, p. 176"),
    relevance:t("Учебное пособие: разбор вложенных запросов по шагам. Правила версии 18 смотри в документации PostgreSQL. | Оқулықта ішкі сұраулар қадаммен талданады. 18-нұсқа ережелері PostgreSQL құжаттамасында берілген. | A textbook for working through nested queries in stages. Use the PostgreSQL manual for version 18 behavior."),
  },
  {
    id:'sub-cs50-relating', url:'https://cs50.harvard.edu/sql/notes/1/#subqueries',
    title:t("Harvard CS50 SQL: Relating | Harvard CS50 SQL: Relating | Harvard CS50 SQL: Relating"),
    relevance:t("Как читать вложенные запросы и выделять уровни отступами. Синтаксис курса сверяй по PostgreSQL. | Кірістірілген сұрауларды оқу және шегіністермен бөлу тәсілі. Синтаксисті PostgreSQL құжаттамасынан тексер. | Reading nested queries and separating their levels by indentation. Refer to PostgreSQL for dialect-specific syntax."),
  },
  {
    id:'sub-pgex-joins', url:'https://pgexercises.com/questions/joins/',
    title:t("PostgreSQL Exercises: Joins and Subqueries | PostgreSQL Exercises: Joins and Subqueries | PostgreSQL Exercises: Joins and Subqueries"),
    relevance:t("Дополнительная практика: как выразить связь между таблицами несколькими способами. | Қосымша жаттығу: кестелер арасындағы байланысты әртүрлі тәсілмен көрсету. | Further practice in expressing relationships between tables in more than one way."),
  },
];

export const subqueryLessons = [
  {
    id:'sub-scalar',
    title:t("Одно значение в SELECT | SELECT ішіндегі бір мән | A single value in SELECT"),
    goal:t("Определи, когда внутренний SELECT может занять место одной ячейки. | Ішкі SELECT қай кезде бір ұяшықтың орнын баса алатынын анықта. | Decide when a nested SELECT can supply a single cell."),
    theory:paragraphs([
      "Подзапрос — это запрос внутри другого запроса. Скалярный подзапрос в скобках даёт один столбец и не более одной строки. Ноль строк означает NULL. Несколько строк или столбцов здесь вызывают ошибку. | Ішкі сұрау басқа сұраудың ішінде жазылады. Жақшадағы скаляр ішкі сұрау бір баған және ең көбі бір жол қайтарады. Жол болмаса, мәні NULL. Бірнеше жол не бірнеше баған болса, қате шығады. | A subquery is a query inside another query. A parenthesized scalar subquery supplies one column and at most one row. No rows means NULL; multiple rows or columns cause an error.",
      "Внешний SELECT задаёт столбцы отчёта. Каждый внутренний SELECT ищет balance по уникальному номеру счёта id. Совпадение может быть только одно, даже если два счёта имеют одинаковый остаток. | Сыртқы SELECT есептің бағандарын анықтайды. Әр ішкі SELECT шоттың бірегей id нөмірі бойынша balance мәнін іздейді. Екі шоттың қалдығы бірдей болса да, берілген нөмірге ең көбі бір шот сәйкес келеді. | The outer SELECT defines the report columns. Each inner SELECT looks up balance by the unique account id. At most one account matches that ID, even if two accounts have equal balances.",
    ]),
    plain:t("Представь одну ячейку отчёта. По номеру счёта в неё попадёт один остаток, а по идентификатору владельца может найтись сразу несколько счетов. LIMIT 1 без правила выбора просто скроет проблему. | Есептегі бір ұяшықты елестет. Шот нөмірі бойынша бір қалдық табылады, ал иесінің идентификаторы бойынша бірнеше шот табылуы мүмкін. Қалай таңдау керегін анықтамай LIMIT 1 жазсаң, мәселе тек көзден таса болады. | Picture one report cell. An account ID identifies one balance, while an owner ID can match several accounts. LIMIT 1 without a selection rule merely hides the problem."),
    mistake:t("Если заменить id = 101 на customer_id = 1, найдутся три строки. PostgreSQL не выберет одну из них за тебя. | id = 101 орнына customer_id = 1 жазсаң, үш жол табылады. PostgreSQL олардың біреуін өздігінен таңдамайды. | Replace id = 101 with customer_id = 1 and three rows match. PostgreSQL will not pick one for you."),
    example:example(
      "В каждом примере WITH и VALUES задают учебные строки на одну команду. Их не нужно создавать в базе. Пока начни с SELECT под блоком данных: known и missing получают значения из двух независимых поисков. | Әр мысалда WITH және VALUES оқу деректерін бір командаға береді. Оларды дерекқорда құру қажет емес. Деректерден кейінгі SELECT бөлігінен баста: known пен missing екі бөлек іздеу нәтижесін алады. | In each example, WITH and VALUES supply sample rows for one statement, without creating tables. Start with the SELECT below the data: known and missing come from two independent lookups.",
      ["accounts"],
      `SELECT (SELECT balance FROM accounts WHERE id = 101) AS known,
       (SELECT balance FROM accounts WHERE id = 999) AS missing;`,
      ["known","missing"], [[50000,null]],
    ),
    question:subqueryPredictions[0],
    taskIds:[],
    sourceIds:["pg18-sub-scalar","sub-morgunov","sub-cs50-relating"],
  },
  {
    id:'sub-mean',
    title:t("Порог в WHERE | WHERE ішіндегі шек | A threshold in WHERE"),
    goal:t("Сравни каждый остаток с одним и тем же средним. | Әр шоттың қалдығын бір орташа мәнмен салыстыр. | Compare each balance to the same mean."),
    theory:paragraphs([
      "Некоррелированный подзапрос не ссылается на внешнюю строку. AVG без GROUP BY и HAVING в нашем запросе возвращает одну строку со средним по значениям, не равным NULL. Если таких значений нет, среднее равно NULL. | Сыртқы жолға сілтеме жасамайтын ішкі сұрау тәуелсіз болады. Біздің сұрауда GROUP BY және HAVING жоқ, сондықтан AVG NULL емес мәндердің орташа шамасын бір жолмен қайтарады. Ондай мәндер болмаса, нәтиже NULL. | An uncorrelated subquery has no outer-row references. Here AVG without GROUP BY or HAVING returns one row with the mean of non-null values. Without any such values the mean is NULL.",
      "Внешний WHERE сравнивает остаток каждой строки с этим числом. Если порог равен NULL, обычное сравнение с ним даёт UNKNOWN и строка не проходит фильтр. AVG учитывает равные остатки разных счетов по отдельности. | Сыртқы WHERE әр жолдағы қалдықты осы санмен салыстырады. Шек NULL болса, онымен әдеттегі салыстыру UNKNOWN береді де, жол сүзгіден өтпейді. AVG әртүрлі шоттардағы бірдей қалдықтарды жеке-жеке ескереді. | The outer WHERE compares every balance with this value. A NULL threshold makes an ordinary comparison unknown, so the row fails the filter. AVG counts equal balances from different accounts separately.",
    ]),
    plain:t("Считаем каждый счёт один раз, не усредняем суммы клиентов. 240000 ÷ 8 = 30000. На счёте 106 ровно столько, поэтому строгая проверка «ниже» его исключит. | Клиенттердің жиынтық сомасын емес, әр шотты бір рет есептейміз. 240000 ÷ 8 = 30000. 106-шотта дәл осынша ақша бар, сондықтан ол «төмен» шартына сай келмейді. | Give every account one vote, not every customer total. 240000 ÷ 8 = 30000. Account 106 is exactly at the mean, so a strict “below” test excludes it."),
    mistake:t("Не подменяй среднее сегодняшним числом. Если данные изменятся, постоянный порог останется прежним. | Орташа мәннің орнына бүгінгі санды жазба. Дерек өзгергенімен, тұрақты шек өзгермейді. | Do not substitute today's number for the mean. A fixed threshold will not follow changes in the data."),
    example:example(
      "Выпиши номера счетов с остатком ниже порога, затем сверь их со столбцом id. | Қалдығы шектен төмен шот нөмірлерін жазып, id бағанымен салыстыр. | List account IDs below the threshold, then compare them with the id column.",
      ["accounts"],
      `SELECT id
FROM accounts
WHERE balance < (SELECT AVG(balance) FROM accounts)
ORDER BY id;`,
      ["id"], [[102],[103],[105],[108]],
    ),
    taskIds:[subqueryTaskIds[0]],
    sourceIds:["pg18-sub-scalar","pg18-sub-aggregates","sub-morgunov"],
  },
  {
    id:'sub-derived',
    title:t("Таблица в FROM | FROM ішіндегі кесте | A table in FROM"),
    goal:t("Сначала получи итог на каждого владельца, затем поставь условие на итог. | Алдымен әр шот иесінің жиынтық сомасын тап, содан кейін сол сомаға шарт қой. | Compute each owner's total and then apply a condition to that total."),
    theory:paragraphs([
      "В FROM подзапрос в скобках служит источником строк. Внешний запрос видит столбцы его результата. Дадим источнику имя t для ясности. | FROM ішінде жақшаға алынған сұрау жолдардың көзі болады. Сыртқы сұрауға оның нәтижесіндегі бағандар ғана көрінеді. Түсінікті болу үшін оған t атауын берейік. | A parenthesized subquery in FROM acts as a row source. The outer query sees its output columns. We give it the alias t for clarity.",
      "GROUP BY меняет смысл строки: вместо отдельного счёта теперь виден один владелец с суммой. Внешнее условие t.total >= 40000 сравнивает готовую сумму. Это не то же самое, что отсеять мелкие счета перед подсчётом. | GROUP BY жолдың мағынасын өзгертеді: жеке шоттың орнына бір иесі мен оның жиынтық сомасы көрінеді. Сыртқы t.total >= 40000 шарты дайын соманы салыстырады. Бұл қосындыны табар алдында аз қалдығы бар шоттарды алып тастаумен бірдей емес. | GROUP BY changes what one row means: it represents an owner and a total rather than an account. The outer t.total >= 40000 tests the finished sum. Discarding smaller accounts before adding them is a different calculation.",
    ]),
    plain:t("Внутри собери по одной строке на владельца, снаружи отфильтруй готовые итоги. У Dias два счёта, но это один итог: 40000. Клиенты без счёта в эту сводку не попадут. | Алдымен әр шот иесіне бір жолдан жина, содан кейін дайын нәтижені сүз. Dias-тың екі шоты бар, бірақ жиыны біреу: 40000. Шоты жоқ клиенттер бұл есепке кірмейді. | Build one row per owner, then filter those summaries. Dias has two accounts but one total of 40000. Customers without accounts are absent from this summary."),
    mistake:t("У t нет столбца balance. Чтобы использовать значение снаружи, выведи его под нужным именем внутри. | t кестесінде balance бағаны жоқ. Мәнді сырттан қолдану үшін оны ішкі сұрауда қажет атаумен шығар. | There is no balance column on t. An outer reference needs a column actually returned by the inner query."),
    example:example(
      "Проверь владельца 2: 15000 и 25000 по отдельности меньше порога, но вместе дают ровно 40000. | 2-иені тексер: 15000 мен 25000 жеке алғанда шектен төмен, ал қосындысы дәл 40000. | Check owner 2: 15000 and 25000 each fall short, but together they make exactly 40000.",
      ["accounts"],
      `SELECT t.customer_id, t.total
FROM (
  SELECT customer_id, SUM(balance) AS total
  FROM accounts
  GROUP BY customer_id
) AS t
WHERE t.total >= 40000
ORDER BY t.customer_id;`,
      ["customer_id","total"], [[1,110000],[2,40000],[4,70000]],
    ),
    question:subqueryPredictions[1],
    taskIds:[],
    sourceIds:["pg18-sub-aggregates","pg18-sub-from","sub-cs50-relating"],
  },
  {
    id:'sub-membership',
    title:t("Проверка принадлежности: IN | Жиынға тиістілікті тексеру: IN | Membership with IN"),
    goal:t("Найди клиентов из списка, не повторяя одного человека из-за нескольких записей. | Бір адамға бірнеше жазба болса да, клиенттерді тізімнен қайталамай тап. | Find customers on a list without repeating someone for each log entry."),
    theory:paragraphs([
      "Для одного значения слева IN принимает справа подзапрос с одним столбцом и любым числом строк. Достаточно одного совпадения. Если совпадений нет и хотя бы одно сравнение неизвестно, ответ NULL, а не FALSE. | Сол жақта бір мән болса, IN оң жақтағы ішкі сұраудан бір баған және саны шектелмеген жолдарды қабылдайды. Бір сәйкестік жеткілікті. Сәйкестік жоқ әрі кемінде бір салыстыру белгісіз болса, жауап FALSE емес, NULL болады. | With a scalar on the left, IN accepts a one-column subquery with any number of rows. One match suffices. With no match and at least one unknown comparison, the result is NULL rather than FALSE.",
      "Если справа пустой результат, IN даёт FALSE. Если справа есть только известные номера и ни один не совпал с известным id, ответ тоже FALSE. Проверка лишь отбирает внешние строки и не размножает их. | Оң жақтағы нәтиже бос болса, IN мәні FALSE болады. Оң жақтағы белгілі нөмірлердің ешқайсысы белгілі id мәніне сәйкес келмесе және NULL болмаса, нәтиже де FALSE. Шарт сыртқы жолдарды ғана таңдайды, оларды көбейтпейді. | IN returns FALSE for an empty input on the right. A known ID also yields FALSE when all listed IDs are known and none matches. The test filters outer rows without multiplying them.",
    ]),
    plain:t("Журнал отвечает на вопрос «кому уже писали?». Два уведомления одному человеку не превращают его в двух клиентов. | Журнал «Кімге хабарлама жібердік?» деген сұраққа жауап береді. Бір адамға екі хабарлама жіберілсе де, ол бір клиент болып қалады. | Ask “Who has already been contacted?” Two messages to one person do not make two customers."),
    mistake:t("Проверяй номер получателя, а не число уведомлений. COUNT(*) даёт одно число, но это ответ на другой вопрос. | Хабарлама санын емес, алушы нөмірін тексер. COUNT(*) бір сан береді, бірақ ол басқа сұраққа жауап. | Check recipient IDs, not how many messages were sent. COUNT(*) gives one number but answers a different question."),
    example:example(
      "В sent хранится по одной строке на отправку. У Dias номер 2, и он встречается дважды. Клиенту 5 отправили одно уведомление. У последней записи получатель неизвестен. | sent журналында әр жіберілімге бір жол бар. Dias нөмірі 2 екі рет кездеседі. 5-клиентке бір хабарлама жіберілген. Соңғы жазбаның алушысы белгісіз. | Each sent row is one dispatch. Dias has ID 2 and appears twice. One notification was sent to customer 5. The last entry has no known recipient.",
      ["customers","sent"],
      `SELECT c.id
FROM customers AS c
WHERE c.id IN (SELECT customer_id FROM sent)
ORDER BY c.id;`,
      ["id"], [[2],[5]],
    ),
    taskIds:[subqueryTaskIds[1]],
    sourceIds:["pg18-sub-predicates","sub-cs50-relating"],
  },
  {
    id:'sub-exists',
    title:t("Корреляция и EXISTS | Сыртқы жолмен байланыс және EXISTS | Correlation and EXISTS"),
    goal:t("Проверь, есть ли счёт именно у текущего клиента. | Дәл осы клиенттің шоты бар-жоғын тексер. | Check whether this particular customer has an account."),
    theory:paragraphs([
      "Коррелированный подзапрос ссылается на строку внешнего запроса. EXISTS проверяет наличие хотя бы одной строки, а не её значение. Это описание результата, а не обещание порядка выполнения. | Байланысқан ішкі сұрау сыртқы сұраудың жолына сілтеме жасайды. EXISTS жолдың мәнін емес, кемінде бір жол бар-жоғын тексереді. Бұл нәтиженің мағынасы, орындалу ретіне кепілдік емес. | A correlated subquery refers to an outer row. EXISTS asks whether at least one row exists, not what value it holds. This describes the result, not an execution schedule.",
      "Снаружи c обозначает клиента, внутри a обозначает счёт. Имя c.id внутри скобок связывает уровни запроса. В SELECT 1 единица не является номером счёта и не означает, что подходить должна ровно одна строка. | Сыртта c клиентті, ішінде a шотты білдіреді. Жақша ішіндегі c.id атауы сұраудың екі деңгейін байланыстырады. SELECT 1 ішіндегі бірлік шот нөмірін де, дәл бір жол табылуы керек екенін де білдірмейді. | Outside, c denotes a customer; inside, a denotes an account. The reference to c.id within the parentheses connects the two levels. The 1 in SELECT 1 is neither an account number nor a requirement to find exactly one row.",
      "Если вместо «есть ли?» нужно «сколько?», посчитай совпадения. COUNT(*) без GROUP BY и HAVING вернёт одну строку, даже если совпадений нет: в ней будет 0. | «Бар ма?» орнына «Қанша?» деген сұрақ қойылса, сәйкес жолдарды сана. GROUP BY және HAVING болмаса, COUNT(*) сәйкестік табылмаған кезде де 0 мәні бар бір жол береді. | For “how many?” instead of “any?”, count matching rows. With no GROUP BY or HAVING, COUNT(*) still returns one row for no matches: its value is 0.",
    ]),
    plain:t("Подставь мысленно c.id = 3. У Azamat нет счёта, поэтому совпадения нет. Если убрать связь a.customer_id = c.id, вопрос станет другим: «Есть ли вообще хоть один счёт?» | Ойша c.id = 3 деп қой. Azamat-тың шоты жоқ, сәйкес жол табылмайды. a.customer_id = c.id байланысын алып тастасаң, сұрақ «Жалпы бір шот болса да бар ма?» болып өзгереді. | Imagine c.id = 3. Azamat has no account, so there is no match. Remove a.customer_id = c.id and the question becomes “Does anyone have an account?”"),
    mistake:t("Убери связь с c, и условие пропустит даже клиента без счетов: таблица accounts в целом не пуста. | c кестесімен байланысты алып тастасаң, шарт шотсыз клиентті де өткізеді, себебі accounts кестесі бос емес. | Remove the link to c and even a customer without accounts passes, because accounts as a whole is not empty."),
    example:example(
      "Сравни клиентов 1 и 3. Три счёта дают для клиента 1 одно «да». Для клиента 3 ответ «нет». | 1 және 3-клиентті салыстыр. Үш шоты бар 1-клиент үшін жауап біреу: «иә». 3-клиент үшін жауап «жоқ». | Compare customers 1 and 3. Three accounts give customer 1 a single yes. Customer 3 gets a no.",
      ["customers","accounts"],
      `SELECT c.id
FROM customers AS c
WHERE EXISTS (
  SELECT 1 FROM accounts AS a
  WHERE a.customer_id = c.id
)
ORDER BY c.id;`,
      ["id"], [[1],[2],[4],[5]],
    ),
    question:subqueryPredictions[2],
    taskIds:[subqueryTaskIds[2]],
    sourceIds:["pg18-sub-predicates","sub-pgex-joins"],
  },
  {
    id:'sub-not-in',
    title:t("Ловушка NOT IN | NOT IN тұзағы | The NOT IN trap"),
    goal:t("Различи «не нашлось совпадений» и «результат сравнения неизвестен». | «Сәйкестік табылмады» мен «салыстыру нәтижесі белгісіз» дегенді ажырат. | Distinguish “no matching record” from “the comparison is unknown.”"),
    theory:paragraphs([
      "Если ключ не равен NULL, но совпадений нет, NULL в правом списке делает результат NOT IN неизвестным (UNKNOWN). WHERE оставляет только TRUE. NOT EXISTS с условием равенства проверяет отсутствие совпавших строк. | NULL емес кілтке сәйкестік табылмаса, оң жақтағы NULL салдарынан NOT IN нәтижесі UNKNOWN болады. WHERE тек TRUE жолдарын қалдырады. Теңдік шартымен қолданылған NOT EXISTS сәйкес жолдың жоқтығын тексереді. | For an unmatched non-null key, a NULL on the right makes NOT IN unknown. WHERE keeps only TRUE. NOT EXISTS with an equality predicate checks for the absence of a matching row.",
      "Если номер нашёлся, NOT IN возвращает FALSE даже при наличии NULL. При поиске по равенству внутри NOT EXISTS запись с NULL не проходит внутренний WHERE. Когда других совпадений нет, NOT EXISTS возвращает TRUE. | Нөмір табылса, NULL бар болса да NOT IN нәтижесі FALSE. NOT EXISTS ішінде теңдікпен іздегенде NULL бар жазба ішкі WHERE шартынан өтпейді. Басқа сәйкестік болмаса, NOT EXISTS нәтижесі TRUE. | A matching ID makes NOT IN false even if the list also contains NULL. Inside NOT EXISTS with an equality test, the null recipient fails the inner WHERE. If no other entry matches, NOT EXISTS returns true.",
    ]),
    plain:t("Для Aida: 1 не равно 2 и 5, но результат сравнения с неизвестным получателем не определён. Если нужны клиенты без подтверждённого уведомления, спрашивай именно об отсутствии совпадения. Это не доказательство того, что сообщение никогда не отправляли. | Aida үшін 1 саны 2 мен 5-ке тең емес, бірақ белгісіз алушымен салыстырудың жауабы белгісіз. Хабарлама жіберілгені расталмаған клиенттер керек болса, сәйкес жазба жоқ екенін тексер. Бұл оларға мүлде хабарлама жіберілмегенін дәлелдемейді. | For Aida, 1 differs from 2 and 5 but comparison with an unidentified recipient is unknown. To find customers with no confirmed notification, look for no matching record. That is not proof that no message was ever sent."),
    mistake:t("UNKNOWN и FALSE одинаково не проходят WHERE, но после NOT ведут себя по-разному: NOT FALSE даёт TRUE, а NOT UNKNOWN остаётся UNKNOWN. | UNKNOWN да, FALSE та WHERE шартынан өтпейді. Бірақ NOT FALSE нәтижесі TRUE, ал NOT UNKNOWN нәтижесі әлі де UNKNOWN. | WHERE drops both UNKNOWN and FALSE, but negation distinguishes them: NOT FALSE is TRUE, whereas NOT UNKNOWN remains UNKNOWN."),
    example:example(
      "Сравни ответы для номера 1 в одной строке. Затем замени обе единицы, обозначающие номер получателя, на 2: оба ответа станут FALSE. Константу в SELECT 1 менять не нужно. | 1-нөмірге берілген екі жауапты бір жолда салыстыр. Алушы нөмірін білдіретін екі бірлікті де 2-ге ауыстыр: екі жауап та FALSE болады. SELECT 1 ішіндегі тұрақтыны өзгертпе. | Compare both answers for ID 1 side by side. Change the two recipient IDs to 2 and both answers become FALSE. Leave the constant in SELECT 1 alone.",
      ["sent"],
      `SELECT 1 NOT IN (SELECT customer_id FROM sent) AS absent,
       NOT EXISTS (
         SELECT 1 FROM sent AS s WHERE s.customer_id = 1
       ) AS no_match;`,
      ["absent","no_match"], [[null,true]],
    ),
    taskIds:[subqueryTaskIds[3]],
    sourceIds:["pg18-sub-predicates","sub-morgunov"],
  },
  {
    id:'sub-with',
    title:t("Именованный шаг WITH | WITH арқылы қадамға атау беру | A named step with WITH"),
    goal:t("Раздели запрос на именованный расчёт и итоговую выборку. | Сұрауды атауы бар есептеу мен қорытынды іріктеуге бөл. | Split a query into a named calculation and a final selection."),
    theory:paragraphs([
      "CTE (common table expression) задаёт имя промежуточному результату в пределах одной SQL-команды. Здесь рассматриваем только читающие запросы, которые не ссылаются сами на себя. Имя не создаёт постоянную таблицу и не гарантирует ускорения. | CTE (ортақ кестелік өрнек) бір SQL командасының ішінде аралық нәтижеге атау береді. Мұнда өзіне сілтеме жасамайтын, тек дерек оқитын SELECT сұрауларын қолданамыз. Бұл атау тұрақты кесте құрмайды және сұраудың жылдамдауына кепілдік бермейді. | A common table expression (CTE) names an intermediate result within one SQL statement. We use only nonrecursive SELECTs. Naming a step neither creates a permanent table nor guarantees a speedup.",
      "После WITH поставь имя, AS и запрос в скобках. Для нескольких шагов используй запятую, не второй WITH. Основной SELECT читает столбцы CTE так же, как столбцы другой таблицы. | WITH сөзінен кейін атауды, AS сөзін және жақша ішіндегі сұрауды жаз. Бірнеше қадам болса, екінші WITH орнына үтір қой. Негізгі SELECT басқа кестедегідей CTE бағандарын оқиды. | Write a name, AS and a parenthesized query after WITH. Separate multiple steps with commas rather than a second WITH. The main SELECT can read CTE columns like those of another table.",
    ]),
    plain:t("Назови первый шаг «число счетов по владельцу». Тогда в конце останется прочитать условие «не меньше двух». После точки с запятой это имя больше не объявлено. | Алғашқы қадамды «әр иенің шот саны» деп ата. Соңында «кемінде екі» деген шартты оқу ғана қалады. Нүктелі үтірден кейін бұл атау енді анықталмаған. | Name the first step “accounts per owner.” The final question is now simply “at least two?” The name does not carry over past the statement’s semicolon."),
    mistake:t("Не ставь точку с запятой между CTE и основным SELECT: вместе они составляют одну команду. | CTE мен негізгі SELECT арасына нүктелі үтір қойма: екеуі бірге бір команда құрайды. | Do not put a semicolon between the CTE and the main SELECT. They form one statement."),
    example:example(
      "Первое имя accounts задаёт исходные данные, второе имя counts обозначает число счетов n для каждого владельца. Найди владельца, который не попал в итог из-за условия n >= 2. | Бірінші accounts атауы бастапқы деректі, екінші counts атауы әр иенің шот санын n деп белгілейді. n >= 2 шартына сай келмеген шот иесін тап. | The first name, accounts, supplies the data. The second, counts, gives each owner's account count n. Find the owner excluded by n >= 2.",
      ["accounts"],
      `WITH counts AS (
  SELECT customer_id, COUNT(*) AS n
  FROM accounts
  GROUP BY customer_id
)
SELECT customer_id, n
FROM counts
WHERE n >= 2
ORDER BY customer_id;`,
      ["customer_id","n"], [[1,3],[2,2],[4,2]],
    ),
    taskIds:[subqueryTaskIds[4]],
    sourceIds:["pg18-sub-with","pg18-sub-aggregates"],
  },
  {
    id:'sub-union',
    title:t("UNION и UNION ALL | UNION және UNION ALL | UNION and UNION ALL"),
    goal:t("Реши, что нужно отчёту: все вхождения или только уникальные строки. | Есепке барлық жазба керек пе, әлде тек қайталанбайтын жолдар ма, соны анықта. | Decide whether a report needs every occurrence or just distinct rows."),
    theory:paragraphs([
      "Обе ветви должны вернуть одинаковое число столбцов с совместимыми типами на соответствующих позициях. UNION ALL сохраняет повторы, UNION удаляет одинаковые строки целиком. Только внешний ORDER BY задаёт порядок общего результата. | Екі сұраудың да баған саны бірдей, сәйкес орындардағы дерек түрлері үйлесімді болуы керек. UNION ALL қайталауларды сақтайды, UNION толықтай бірдей жолдарды бір рет қалдырады. Біріккен нәтиженің ретін сыртқы ORDER BY анықтайды. | Both inputs must have equal column counts and compatible types in corresponding positions. UNION ALL retains duplicates; UNION removes identical full rows. Use a final ORDER BY to order the combined output.",
      "JOIN ставит связанные поля рядом, а UNION добавляет строки одного запроса к строкам другого. Значения сопоставляются по позиции, а не по названию. Имена результата берутся из первой ветви. | JOIN байланысты өрістерді қатар қояды, ал UNION бір сұраудың жолдарын екіншісінің жолдарына қосады. Мәндер атауы бойынша емес, орны бойынша сәйкестендіріледі. Нәтиже атаулары бірінші сұраудан алынады. | JOIN places related fields side by side. UNION stacks the rows of one query with the rows of another. Values line up by position, not by name. The first query supplies the result column names.",
    ]),
    plain:t("В двух списках есть клиент 1. Для списка уникальных людей хватит одного номера. Для подсчёта попаданий в списки нужны оба. Если добавить разную метку источника, строки уже не одинаковые. | Екі тізімде де 1-клиент бар. Қайталанбайтын тізімге бір нөмір жеткілікті. Тізімдерге неше рет кіргенін санау үшін екеуі де керек. Екі түрлі дереккөз белгісін қоссақ, жолдар енді бірдей болмайды. | Customer 1 appears on both lists. A unique roster needs one ID, but counting appearances needs both. Add different source labels and the full rows no longer match."),
    mistake:t("Удалить повторы внутри каждого списка недостаточно, если один номер есть в обоих. Сначала реши, нужно ли объединять такие вхождения. | Бір нөмір екі тізімде де болса, әр тізімнің ішіндегі қайталауларды жою жеткіліксіз. Алдымен мұндай жазбаларды бір жолға жинау қажет пе, соны анықта. | Removing duplicates within each list is not enough if an ID appears in both. First decide whether the shared entries should count once."),
    example:example(
      "Сначала оставь UNION ALL. Затем убери только ALL и снова выполни команду целиком. Список сократится до 1, 2, 4. | Алдымен UNION ALL қалдыр. Содан кейін тек ALL сөзін алып тастап, команданы тұтас қайта орында. Тізім 1, 2, 4 болып қысқарады. | Keep UNION ALL for the first run. Then remove only ALL and run the whole statement again. The list shrinks to 1, 2, 4.",
      ["accounts"],
      `SELECT customer_id FROM accounts WHERE id IN (101, 103)
UNION ALL
SELECT customer_id FROM accounts WHERE id IN (102, 104)
ORDER BY customer_id;`,
      ["customer_id"], [[1],[1],[2],[4]],
    ),
    question:subqueryPredictions[3],
    taskIds:[subqueryTaskIds[5], subqueryTaskIds[6]],
    sourceIds:["pg18-sub-union"],
  },
];
