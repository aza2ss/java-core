import {t} from './grouping-data.mjs';

// Options stay in their authored order. The quiz renderer shuffles original indices, not these arrays.
const literal = value => ({ru: value, kk: value, en: value});
const question = (id, prompt, answer, options, why, feedback, code) => ({
  id, prompt: t(prompt), answer, options: options.map(literal), why: t(why), feedback: feedback.map(t),
  ...(code ? {code} : {}),
});

export const groupingPredictions = [
  question('pg-group-q1',
    'Сколько групп даёт GROUP BY city в customers? | customers кестесінде GROUP BY city неше топ береді? | How many groups does GROUP BY city produce in customers?',
    1, ['3', '4', '5'],
    'Три названия города и одна общая группа для двух NULL. | Үш қала атауы және екі NULL үшін ортақ бір топ бар. | Three city names plus one shared group for both NULLs.', [
      'Так ты посчитал только известные города. | Мұнда тек белгілі қалалар саналған. | That counts only the known cities.',
      'Группа без названия тоже считается. | Атауы жоқ топ та есепке кіреді. | The unnamed group counts too.',
      'Два NULL не образуют две разные группы. | Екі NULL екі бөлек топ құрмайды. | The two NULLs do not form two groups.',
    ]),
  question('pg-group-q2',
    'Клиент потратил дважды по 600 ₸. Как найти клиентов с суммой от 1 000 ₸? | Клиент екі рет 600 ₸-ден жұмсады. Кемінде 1 000 ₸ жұмсаған клиенттерді қалай табамыз? | A customer spent 600 ₸ twice. What finds customers with totals of at least 1,000 ₸?',
    2, ['WHERE amount >= 1000', 'WHERE SUM(amount) >= 1000', 'HAVING SUM(amount) >= 1000'],
    'Обе строки меньше порога. Сравнивать нужно сумму группы, а не каждую строку. | Екі жол да шектен төмен. Жеке жолды емес, топтың қосындысын салыстыру керек. | Each row is below the threshold. Compare the group sum rather than either row.', [
      'Этот фильтр отбрасывает обе покупки по 600 ₸. | Бұл сүзгі 600 ₸ тұратын екі сатып алуды да алып тастайды. | That removes both 600 ₸ purchases.',
      'В WHERE на этом уровне сумма ещё не вычислена. | Сұраудың осы деңгейіндегі WHERE ішінде қосынды әлі есептелмеген. | The sum is not available to WHERE at this query level.',
      'Группа проходит с итогом 1 200 ₸. | Жалпы сомасы 1 200 ₸ болатын топ өтеді. | The group passes with a total of 1,200 ₸.',
    ]),
  question('pg-group-q3',
    'Что вернут COUNT(*) и COUNT(a.id) для клиента без счетов при LEFT JOIN с accounts a? | accounts a кестесімен LEFT JOIN жасағанда шоты жоқ клиент үшін COUNT(*) және COUNT(a.id) қандай нәтиже береді? | What are COUNT(*) and COUNT(a.id) for a customer with no accounts after a LEFT JOIN to accounts a?',
    0, ['1, 0', '0, 0', '1, 1'],
    'Одна строка сохраняется, но правый id в ней равен NULL. | Бір жол сақталады, бірақ оң жақтағы id мәні NULL болады. | One row survives, but the right-hand id is NULL.', [
      'Считаем отдельно строку и ключ счёта. | Жол мен шот кілтін бөлек санаймыз. | Count the row and the account key separately.',
      'Клиент не исчезает при LEFT JOIN. | LEFT JOIN кезінде клиент жоғалмайды. | LEFT JOIN keeps the customer.',
      'Справа нет номера существующего счёта. | Оң жақта нақты шот нөмірі жоқ. | No real account ID appears on the right.',
    ]),
  question('pg-group-q4',
    'Два заказа по 700 ₸. Чему равен SUM(DISTINCT amount)? | Екі тапсырыс 700 ₸-ден. SUM(DISTINCT amount) неге тең? | Two orders of 700 ₸ each. What is SUM(DISTINCT amount)?',
    1, ['1400', '700', '2'],
    'DISTINCT оставляет одно значение 700. Он не различает номера заказов. | DISTINCT тек бір 700 мәнін қалдырады. Ол тапсырыс нөмірлерін ажыратпайды. | DISTINCT retains a single value of 700. It does not look at order IDs.', [
      'Такой результат дал бы SUM(amount). | Мұндай нәтижені SUM(amount) берер еді. | This is what SUM(amount) would return.',
      'В сумме участвует одно уникальное значение. | Қосындыға бір ғана бірегей мән кіреді. | The sum uses one distinct value.',
      'Это число заказов, а не сумма. | Бұл қосынды емес, тапсырыс саны. | That is the number of orders, not a sum.',
    ]),
];

export const groupingCheckpoint = [
  question('pg-group-c1',
    'Для городов NULL, NULL, Astana сгруппировали строки по city. Что покажет группа NULL в COUNT(*) и COUNT(city)? | NULL, NULL, Astana жолдарын city бойынша топтадық. NULL тобында COUNT(*) және COUNT(city) не көрсетеді? | Cities are NULL, NULL, Astana. After grouping by city, what are COUNT(*) and COUNT(city) in the NULL group?',
    2, ['2, 2', '1, 0', '2, 0'],
    'Обе строки с неизвестным городом входят в одну группу. COUNT(city) пропускает обе. | Қаласы белгісіз екі жол бір топқа кіреді. COUNT(city) екеуін де өткізіп жібереді. | Both missing cities share a group. COUNT(city) skips both values.', [
      'COUNT(city) не учитывает NULL. | COUNT(city) NULL мәнін санамайды. | COUNT(city) does not count NULL.',
      'Одна группа не означает одну входную строку. | Бір топта бірнеше жол болуы мүмкін. | One group need not contain just one input row.',
      'Две строки, ни одного известного названия. | Екі жол бар, белгілі қала атауы жоқ. | Two rows, no known city names.',
    ]),
  question('pg-group-c2',
    'У 101 три paid, у 102 один paid и один cancelled. Сколько групп даст пара client_id, status только для этих клиентов? | 101-де үш paid, 102-де бір paid және бір cancelled бар. Тек осы клиенттер үшін client_id, status жұбы неше топ береді? | Customer 101 has three paid orders; 102 has one paid and one cancelled order. How many client_id, status groups do these customers produce?',
    0, ['3', '2', '5'],
    'Одна пара у 101 и две у 102. Три одинаковые пары 101, paid не создают три группы. | 101-де бір жұп, 102-де екі жұп бар. Бірдей үш 101, paid жұбы үш бөлек топ бермейді. | One pair for 101 and two for 102. Three occurrences of 101, paid form one group.', [
      'Считаем разные пары ключей. | Әртүрлі кілт жұптарын санаймыз. | Count distinct key pairs.',
      'Два клиента дают больше двух пар: проверь статусы 102. | Екі клиент екіден көп жұп береді: 102 мәртебелерін тексер. | Two customers can yield more than two pairs. Check the statuses for 102.',
      'Это число заказов до группировки. | Бұл топтауға дейінгі тапсырыс саны. | That is the order count before grouping.',
    ]),
  question('pg-group-c3',
    'Нужна сумма по клиенту. Как исправить запрос, оставив одну строку на клиента? | Әр клиенттің сомасы керек. Клиентке бір жолдан қалу үшін сұрауды қалай түзетеміз? | We need a total per customer. Which change fixes the query and keeps one row per customer?',
    1, ['GROUP BY client_id, id', 'SELECT client_id, SUM(amount)', 'ORDER BY id'],
    'У клиента бывает несколько id заказов. Убери id из SELECT: группировка по нему дала бы итог каждого заказа. | Клиентте бірнеше тапсырыс id мәні болуы мүмкін. SELECT ішінен id мәнін алып таста: ол бойынша топтау әр тапсырысқа жеке қорытынды береді. | A customer may have multiple order IDs. Drop id from SELECT: grouping by it would give a separate total for each order.', [
      'Получится одна строка на заказ, а не на клиента. | Әр клиентке емес, әр тапсырысқа бір жол шығады. | This gives a row per order rather than per customer.',
      'В списке остаются только ключ группы и сумма. | Тізімде топ кілті мен қосынды ғана қалады. | Only the group key and the sum remain in the list.',
      'Сортировка не выбирает один id из группы. | Сұрыптау топтан бір id таңдамайды. | Sorting cannot choose a single id from a group.',
    ], 'SELECT client_id, id, SUM(amount)\nFROM orders\nGROUP BY client_id;'),
  question('pg-group-c4',
    'Нужны клиенты, у которых сумма оплаченных заказов превышает 900 ₸. Выбери условия до и после GROUP BY client_id. | Клиенттің төленген тапсырыстар сомасы 900 ₸-ден асуы керек. GROUP BY client_id алдында және артында қандай шарттар қажет? | Which conditions around GROUP BY client_id find customers whose paid totals exceed 900 ₸?',
    2, ['WHERE amount > 900 … HAVING COUNT(*) > 0', 'WHERE status = \'paid\' … HAVING SUM(amount) >= 900', 'WHERE status = \'paid\' … HAVING SUM(amount) > 900'],
    'До группировки оставь только заказы со статусом paid. Ровно 900 ₸ не превышает порог, поэтому >= не подходит. | Топтау алдында мәртебесі paid болған тапсырыстарды ғана қалдыр. Дәл 900 ₸ шектен аспайды, сондықтан >= жарамайды. | Keep only orders with status paid before grouping. Exactly 900 ₸ is not over the threshold, so >= is wrong.', [
      'Отбор крупных заказов пропустит несколько небольших оплат. | Ірі тапсырыстарды ғана іріктесең, бірнеше шағын төлемді өткізіп аласың. | Filtering large orders misses smaller payments that add up.',
      'Проверка >= включает и ровно 900 ₸. | >= шарты дәл 900 ₸ сомасын да қамтиды. | The >= test includes exactly 900 ₸.',
      'Оба условия стоят на нужных этапах. | Екі шарт та дұрыс кезеңде тұр. | Each condition is at the right stage.',
    ]),
  question('pg-group-c5',
    'В SELECT указано SUM(amount) AS revenue. Такого входного столбца нет. Как оставить группы с положительной выручкой? | SELECT ішінде SUM(amount) AS revenue жазылған. Кірісте revenue бағаны жоқ. Түсімі оң топтарды қалай қалдырамыз? | SELECT uses SUM(amount) AS revenue. There is no input column named revenue. How do you retain groups with positive revenue?',
    0, ['HAVING SUM(amount) > 0', 'HAVING revenue > 0', 'WHERE revenue > 0'],
    'В HAVING этого же запроса PostgreSQL не видит выходной псевдоним. Повтори выражение агрегата. | Осы сұраудың HAVING бөлімі шығыс атауын көрмейді. Агрегат өрнегін қайтала. | PostgreSQL cannot use the output alias in HAVING at this level. Repeat the aggregate expression.', [
      'В условии использовано выражение, которое даёт итог. | Шартта қорытындыны есептейтін өрнек бар. | The condition uses the expression that computes the total.',
      'Псевдоним из SELECT не заменяет агрегат в HAVING. | SELECT берген атау HAVING ішінде агрегатты алмастырмайды. | A SELECT alias cannot stand in for the aggregate in HAVING.',
      'WHERE видит входные строки, а не названия итогов. | WHERE қорытынды атауларын емес, кіріс жолдарын көреді. | WHERE sees input rows, not output aliases.',
    ]),
  question('pg-group-c6',
    'Какой результат COUNT(a.id), SUM(a.balance) у клиента с одним счётом и неизвестным балансом? | Бір шоты бар, қалдығы белгісіз клиент үшін COUNT(a.id), SUM(a.balance) нәтижесі қандай? | What are COUNT(a.id), SUM(a.balance) for a customer with one account whose balance is unknown?',
    1, ['0, NULL', '1, NULL', '1, 0'],
    'Номер счёта известен, поэтому счёт учтён. Складывать нечего: неизвестная сумма не равна нулю. | Шот нөмірі белгілі, сондықтан шот саналады. Қосатын белгілі мән жоқ: белгісіз сома нөл емес. | The account ID exists and is counted. There is no known balance to sum; unknown is not zero.', [
      'Неизвестен баланс, а не номер счёта. | Шот нөмірі емес, қалдық белгісіз. | The balance is unknown, not the account ID.',
      'Номер счёта известен, баланс нет. | Шот нөмірі белгілі, қалдығы белгісіз. | The account ID is known, but the balance is not.',
      'Ноль означал бы известный нулевой остаток. | Нөл шот қалдығының нөл екені белгілі дегенді білдіреді. | Zero would represent a known empty balance.',
    ]),
  question('pg-group-c7',
    'Исходная таблица — customers c. Как сохранить всех клиентов, но присоединить только оплаченные заказы? | Бастапқы кесте — customers c. Барлық клиентті сақтап, тек төленген тапсырыстарды қалай қосамыз? | Start with customers c. How can we keep every customer but attach only paid orders?',
    2, ['INNER JOIN orders o ON o.client_id = c.id AND o.status = \'paid\'', 'LEFT JOIN orders o ON o.client_id = c.id WHERE o.status = \'paid\'', 'LEFT JOIN orders o ON o.client_id = c.id AND o.status = \'paid\''],
    'Условие в ON ограничит совпадения. WHERE по правому статусу уберёт и строки без совпадения. | ON шарты сәйкестіктерді шектейді. Оң жақ мәртебесін WHERE арқылы сүзу сәйкестігі жоқ жолдарды да жояды. | An ON condition limits matches. A WHERE test on the right-hand status also removes unmatched rows.', [
      'INNER JOIN потеряет клиента без оплат. | INNER JOIN төлем жасамаған клиентті жоғалтады. | INNER JOIN loses customers with no paid orders.',
      'После LEFT JOIN условие WHERE отсеет клиента без оплаты. | LEFT JOIN орындалғаннан кейін WHERE төлем жасамаған клиентті алып тастайды. | WHERE removes the unmatched row after the left join.',
      'Клиент остаётся, даже если ни один заказ не подходит. | Ешбір тапсырыс сәйкес келмесе де, клиент қалады. | The customer survives even when no order matches.',
    ]),
  question('pg-group-c8',
    'В группе два paid и один pending. Чему равны COUNT(*) и COUNT(*) FILTER (WHERE status = \'paid\')? | Топта екі paid және бір pending бар. COUNT(*) және COUNT(*) FILTER (WHERE status = \'paid\') нәтижелері қандай? | A group contains two paid orders and one pending order. What are COUNT(*) and COUNT(*) FILTER (WHERE status = \'paid\')?',
    0, ['3, 2', '2, 2', '3, 3'],
    'FILTER меняет вход только второго счётчика. Первый по-прежнему видит все три строки. | FILTER тек екінші санауышқа түсетін жолдарды өзгертеді. Біріншісі үш жолды да көреді. | FILTER changes input only for the second count. The first still sees all three rows.', [
      'Только второй агрегат пропускает pending. | Тек екінші агрегат pending жолын өткізіп жібереді. | Only the second aggregate skips pending.',
      'Первый счётчик не имеет фильтра. | Бірінші санауышта сүзгі жоқ. | The first count has no filter.',
      'Заказ pending не соответствует фильтру. | pending тапсырысы сүзгі шартына сай емес. | The pending order fails the filter.',
    ]),
  question('pg-group-c9',
    'В заказе на 450 ₸ три позиции по 150 ₸. Что покажут SUM(o.amount) и SUM(i.line_total) после JOIN? | Жалпы сомасы 450 ₸ болатын тапсырыста әрқайсысы 150 ₸ тұратын үш тауар бар. Кестелерді біріктіргеннен кейін SUM(o.amount) және SUM(i.line_total) қандай мән береді? | One 450 ₸ order has three 150 ₸ lines. What are SUM(o.amount) and SUM(i.line_total) after joining the lines?',
    1, ['450, 450', '1350, 450', '1350, 1350'],
    'Общая сумма 450 повторена трижды, а каждая позиция в соединении встречается один раз. | Жалпы 450 сомасы үш рет қайталанады, ал әр тауар жолы бір рет кездеседі. | The 450 order total repeats three times; each line appears just once.', [
      'Сумма заказа повторяется в каждой паре. | Тапсырыс сомасы әр жұпта қайталанады. | The order amount appears in each pair.',
      'Различай итог заказа и стоимость позиции. | Тапсырыс сомасы мен тауар жолының құнын ажырат. | Distinguish the order total from a line amount.',
      'Каждая позиция стоит 150 ₸, не 450 ₸. | Әр тауардың құны 450 ₸ емес, 150 ₸. | Each line is 150 ₸, not 450 ₸.',
    ]),
  question('pg-group-c10',
    'Какой ключ разделит январь 2025 и январь 2026 и при этом соберёт все дни одного месяца? | Қай кілт 2025 пен 2026 жылғы қаңтарды ажыратып, бір айдың барлық күнін біріктіреді? | Which key separates January 2025 from January 2026 while combining all days in each month?',
    2, ['ordered_on', 'EXTRACT(MONTH FROM ordered_on)', 'month_start'],
    'Полная дата слишком подробна, а номер месяца теряет год. month_start хранит первый день каждого месяца с годом. | Толық дата күнге дейін бөледі, ал ай нөмірі жылды жоғалтады. month_start әр айдың бірінші күнін жылымен сақтайды. | The full date separates days; the month number loses the year. month_start records the first day of each month including its year.', [
      'Так разные дни января останутся разными группами. | Қаңтардың әр күні бөлек топ болып қалады. | Different days in January would stay in different groups.',
      'Для обоих январей это число 1. | Екі қаңтар үшін де нәтиже 1. | Both Januaries give the number 1.',
      'Все дни одного месяца получают одну дату с годом. | Бір айдың барлық күніне жылы көрсетілген бір күн сәйкес келеді. | Every day of the month shares one date including the year.',
    ]),
  question('pg-group-c11',
    'У товаров 31 и 33 одинаковая выручка. Как гарантировать, что при убывании выручки 31 будет раньше 33? | 31 және 33 тауарлардың түсімі бірдей. Түсімді кему ретімен сұрыптағанда 31-ді 33-тен бұрын шығаруға қалай кепілдік береміз? | Products 31 and 33 tie on revenue. How can you guarantee 31 first when ranking by descending revenue?',
    0, ['ORDER BY revenue DESC, product_id ASC', 'GROUP BY product_id', 'ORDER BY revenue DESC'],
    'Первое поле не различает равные суммы. Второе задаёт точный порядок внутри каждой ничьей. | Бірінші өріс тең сомаларды ажыратпайды. Екіншісі тең мәндердің нақты ретін белгілейді. | The first key cannot distinguish equal amounts. The second key fixes the order within every tie.', [
      'Меньший номер товара идёт первым при равных суммах. | Сомалар тең болса, нөмірі кіші тауар бірінші шығады. | The lower product ID comes first on a tie.',
      'Группировка не задаёт порядок вывода. | Топтау шығару ретін белгілемейді. | Grouping does not define output order.',
      'Два равных итога могут поменяться местами. | Екі тең қорытындының орны ауысуы мүмкін. | Tied totals can appear in either order.',
    ]),
];
