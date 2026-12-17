import {groupingExpectedRows, groupingTaskColumns, t} from './grouping-data.mjs';

const task = (id, stage, relations, title, prompt, extra = {}) => ({
  id, stage, relations, title: t(title), prompt: t(prompt),
  columns: groupingTaskColumns[id], expectedRows: groupingExpectedRows[id],
  starter: '', hints: [], independent: false, order: 'any', ...extra,
});

export const groupingExercises = [
  task('pg-group-balances', 'A', ['accounts'],
    'Счета и известные балансы | Шоттар мен белгілі қалдықтар | Accounts and known balances',
    'Для каждого client_id из accounts выведи число счетов n и число счетов с известным балансом known. Нулевой баланс известен. | accounts кестесіндегі әр client_id үшін шоттар санын n және қалдығы белгілі шоттар санын known деп шығар. Нөлдік қалдық та белгілі. | For each client_id in accounts, return the account count as n and the number of accounts with known balances as known. A balance of zero is known.',
    {hints: [t('Какая функция считает строки, а какая пропускает NULL? | Қай функция жолдарды санайды, қайсысы NULL мәндерін өткізіп жібереді? | Which function counts rows, and which skips NULLs?')]}),
  task('pg-group-pairs', 'A', ['orders'],
    'Статусы по месяцам | Айлар бойынша мәртебелер | Order statuses by month',
    'Выведи month_start, status и число заказов n для каждой встреченной пары «месяц, статус» во всей таблице orders. | orders кестесінде кездесетін әр «ай, мәртебе» жұбы үшін month_start, status және тапсырыс санын n деп шығар. | Return month_start, status and order count n for every observed month–status pair in orders.',
    {hints: [t('В январе 2026 года есть и отменённый заказ, и оплаты. | 2026 жылдың қаңтарында күші жойылған да, төленген де тапсырыстар бар. | January 2026 includes a cancellation as well as paid orders.')]}),
  task('pg-group-active', 'B', ['orders'],
    'Постоянные покупатели | Тұрақты сатып алушылар | Repeat customers',
    'Найди клиентов с двумя и более оплаченными заказами (paid). Покажи client_id, число оплат paid_n и сумму оплат total в тенге. | Кемінде екі тапсырыстың ақысын төлеген клиенттерді тап (paid). client_id, төленген тапсырыстар санын paid_n және теңгемен төленген соманы total деп көрсет. | Find customers with at least two paid orders. Return client_id, their paid order count as paid_n and the sum of their paid orders as total in tenge.',
    {hints: [t('У 102 два заказа, но только один оплачен. | 102-клиентте екі тапсырыс бар, бірақ біреуінің ғана ақысы төленді. | Customer 102 has two orders but only one was paid.')]}),
  task('pg-group-bank', 'B', ['customers', 'accounts'],
    'Клиенты с несколькими счетами | Бірнеше шоты бар клиенттер | Customers with multiple accounts',
    'У кого не меньше двух счетов? Покажи id и name клиента, число счетов accounts_count и сумму известных балансов в тенге total_balance. Если все балансы неизвестны, оставь NULL. | Кімде кемінде екі шот бар? Клиенттің id және name мәндерін, шоттар санын accounts_count және теңгемен берілген белгілі қалдықтар қосындысын total_balance деп шығар. Барлық қалдық белгісіз болса, NULL қалдыр. | Who has at least two accounts? Return customer id and name, the number of accounts as accounts_count, and the sum of known balances in tenge as total_balance. Leave NULL when all balances are unknown.',
    {hints: [t('Совпадение имён или сумм не означает совпадение клиентов или счетов. | Есім не сома бірдей болса да, клиенттер не шоттар әртүрлі болуы мүмкін. | Matching names or amounts do not imply matching customer or account IDs.')]}),
  task('pg-group-none', 'B', ['customers', 'orders'],
    'Кто ни разу не заказывал? | Кім бірде-бір тапсырыс бермеді? | Who never placed an order?',
    'Найди клиентов без единого заказа любого статуса. Выведи id и name. Даже отменённый заказ считается заказом. | Ешқандай тапсырысы жоқ клиенттерді тап. id және name мәндерін шығар. Күші жойылған тапсырыс та есепке кіреді. | Find customers with no orders of any status. Return id and name. Even a cancelled order counts as an order.',
    {hints: [t('Клиент 107 не оплачивал заказы, но это не значит, что он их не оформлял. | 107-клиент тапсырыс ақысын төлемеген, бірақ бұл тапсырыс бермеген деген сөз емес. | Customer 107 never paid, but that does not mean they never placed an order.')]}),
  task('pg-group-city', 'B', ['customers', 'orders'],
    'Выручка по городам | Қала бойынша түсім | Revenue by city',
    'Найди выручку по городу клиента в тенге. Выведи city и revenue только для городов с оплаченными заказами (paid). Неизвестный город оставь одной группой NULL. | Клиенттің қаласы бойынша түсімді теңгемен есепте. Тек ақысы төленген тапсырыстары (paid) бар қалалар үшін city және revenue шығар. Қаласы белгісіздерді бір NULL тобына біріктір. | Find revenue in tenge by customer city. Return city and revenue only for cities with paid orders. Keep unknown cities in one NULL group.',
    {hints: [t('Нет необходимости присоединять позиции чека. | Түбіртектің тауар жолдарын қосудың қажеті жоқ. | You do not need the line items.')]}),
  task('pg-group-repair', 'debug', ['orders', 'order_items'],
    'Почему отчёт завысил выручку? | Есепте түсім неге артық шықты? | Why is revenue overstated?',
    'Исправь запрос. Для каждого client_id с оплатами выведи сумму оплаченных заказов в тенге под именем revenue. На примере заказов 201 и 202 объясни себе, почему нельзя просто убрать одинаковые суммы. В редакторе проверяется только запрос. | Сұрауды түзет: төлем жасаған әр client_id үшін төленген тапсырыстар сомасы теңгемен revenue бағанында көрсетілсін. Бірдей сомаларды неліктен алып тастауға болмайтынын 201 және 202 арқылы өзіңе түсіндір. Редакторда тек сұрау тексеріледі. | Fix the query to return paid revenue in tenge as revenue for each client_id with paid orders. Explain to yourself why simply removing equal amounts fails for orders 201 and 202. Only the query is graded.',
    {
      starter: 'SELECT o.client_id, SUM(o.amount) AS revenue\nFROM orders AS o\nJOIN order_items AS i ON i.order_id = o.id\nWHERE o.status = \'paid\'\nGROUP BY o.client_id;',
      hints: [t('После JOIN посчитай, сколько раз встречается заказ 201. | JOIN орындалғаннан кейін 201-тапсырыс неше рет кездесетінін сана. | Count the rows for order 201 after the join.')],
      discussion: t('У 101 ошибочный итог 2 500 ₸, а при SUM(DISTINCT amount) только 500 ₸. Три разных оплаченных заказа по 500 ₸ дают 1 500 ₸. | 101-клиенттің қате сомасы 2 500 ₸, ал SUM(DISTINCT amount) тек 500 ₸ береді. Әрқайсысы 500 ₸ тұратын үш бөлек төленген тапсырыс 1 500 ₸ береді. | Customer 101 gets an incorrect 2,500 ₸, or just 500 ₸ with SUM(DISTINCT amount). Three different paid orders at 500 ₸ each total 1,500 ₸.'),
    }),
  task('pg-group-product', 'C', ['orders', 'order_items', 'products'],
    'Рейтинг товаров | Тауарлар рейтингі | Product ranking',
    'Рассчитай выручку по товарам из оплаченных заказов. Выведи product_id и revenue только для товаров с выручкой строго больше 900 ₸. Отсортируй по убыванию выручки, при равенстве ставь первым меньший product_id. | Төленген тапсырыстардағы тауар жолдары бойынша түсімі 900 ₸-ден қатаң жоғары әр тауардың product_id және revenue мәндерін шығар. Алдымен түсімі жоғарысын, тең болса product_id мәні кішісін көрсет. | Return product_id and revenue from paid line items for each product earning strictly more than 900 ₸. Sort by revenue descending, breaking ties by smaller product_id.',
    {independent: true, order: 'exact'}),
  task('pg-group-month', 'C', ['orders'],
    'Ежемесячный отчёт | Ай сайынғы есеп | Monthly statement',
    'Составь отчёт за весь период: month_start (месяц заказа), paid_n (число оплаченных заказов) и revenue (выручка в тенге). Включи только месяцы с оплатами. Начни с самого раннего. | Бүкіл кезең бойынша есеп құрастыр: тапсырыс айы month_start, төленген тапсырыстар саны paid_n және теңгемен есептелген түсім revenue. Тек төлемі бар айларды енгіз. Ең ерте айдан баста. | Prepare a report for the entire period: month_start (order month), paid_n (paid order count) and revenue (in tenge). Include only months with payments. Start with the earliest month.',
    {independent: true, order: 'exact'}),
];

// Extra self-check inside lesson 5, never sent to the SQL grader.
export const groupingManualTask = {
  id: 'pg-group-status', engine: 'native', optional: true, relations: ['orders'],
  title: t('Два счётчика для всех клиентов с заказами | Тапсырыс берген әр клиентке екі санауыш | Two counts for every customer with orders'),
  prompt: t('Для каждого client_id, встречающегося в orders, посчитай все заказы n и оплаченные paid_n. Ноль оплат тоже покажи. | orders кестесіндегі әр client_id үшін барлық тапсырыс санын n және төленген тапсырыстар санын paid_n деп есепте. Төлем болмаса, нөл көрсет. | For each client_id present in orders, count all orders n and paid orders paid_n. Include zero paid counts.'),
  hint: t('Отфильтруй только один счётчик, а не всю таблицу. | Бүкіл кестені емес, бір ғана санауышты сүз. | Filter just one counter, not the entire table.'),
  columns: ['client_id', 'n', 'paid_n'],
  expectedRows: [[101, 3, 3], [102, 2, 1], [104, 2, 2], [105, 1, 0], [106, 2, 2], [107, 1, 0]], order: 'any',
};
