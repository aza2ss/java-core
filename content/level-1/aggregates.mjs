import {aggregateOutputs,aggregateTables,t} from './aggregates-data.mjs';
import {aggregateSources} from './aggregates-sources.mjs';
import {aggregateLessons} from './aggregates-lessons.mjs';
import {aggregateCheckpoint} from './aggregates-checkpoint.mjs';

function task(id,stage,title,prompt,hint,starter=''){
 const {relation,columns,row}=aggregateOutputs[id];
 return {id,stage,title:t(title),prompt:t(prompt),starter,hints:hint?[t(hint)]:[],
  relation,columns,expectedRows:[row],order:'any',independent:stage==='capstone'};
}
const exercises=[
 task('pg-agg-users','A',
  "Сколько клиентов в реестре? | Тізілімде қанша клиент бар? | How many clients are registered?",
  "Сколько пользователей в реестре, включая тех, у кого нет счетов? Заполни пропуск. | Шоты жоқ адамдарды қоса алғанда, тізілімде қанша пайдаланушы бар? Бос орынды толтыр. | How many registered users are there, including those without accounts? Fill the gap.",
  "Одна строка на человека. | Әр адамға бір жол. | One row per person.",
  "SELECT ___ AS users FROM client_registry;"),
 task('pg-agg-coverage','A',
  "Все счета и известные балансы | Барлық шоттар және белгілі баланстар | Accounts and known balances",
  "Выведи число всех счетов и число счетов с известным балансом. | Барлық шот санын және балансы белгілі шот санын шығар. | Return the total number of accounts and the number with a known balance.",
  "Ноль известен. | Нөл белгілі мән. | Zero is known."),
 task('pg-agg-purchase-range','A',
  "Диапазон покупок | Сатып алу сомасының ауқымы | Purchase range",
  "Найди минимальную и максимальную сумму покупки. Чеки с одинаковой ценой не должны давать лишние строки. | Сатып алудың ең аз және ең көп сомасын тап. Сомасы бірдей түбіртектер қосымша жол шығармауы керек. | Find the smallest and largest purchase amounts. Tied receipts must not produce extra rows.",
  "Сначала отбери покупки. | Алдымен сатып алуларды ірікте. | Select purchases first."),
 task('pg-agg-transfer-sum','B',
  "Переводы с известной суммой | Сомасы белгілі аударымдар | Transfers with recorded amounts",
  "Выведи число переводов с известной суммой и сумму таких переводов. Два перевода по 12.30 учитываются оба. | Сомасы белгілі аударымдардың санын және олардың жалпы сомасын шығар. 12.30 сомасындағы екі аударымды да есепке ал. | Return the number of transfers with a known amount and their subtotal. Include both transfers of 12.30.",
  "Одинаковая сумма не означает одну операцию. | Бірдей сома бір операция деген сөз емес. | Equal amounts need not be one transaction."),
 task('pg-agg-identities','B',
  "Клиенты и переводы | Клиенттер мен аударымдар | Clients and transfers",
  "Для переводов найди число всех строк, строк с известным клиентом и разных известных клиентов. | Аударымдардың жалпы санын, клиенті белгілі аударымдар санын және бірегей белгілі клиенттер санын тап. | For transfers, count all rows, rows with a known client, and distinct known clients.",
  "Что повторяется: строка или номер? | Не қайталанады: жол ма, нөмір ме? | What repeats: a row or an ID?"),
 task('pg-agg-fix-mean','debug',
  "Средний баланс без потери нулей | Нөлдерді ескеретін орташа баланс | A mean that includes zero",
  "Исправь запрос среднего баланса на один счёт с известным балансом. Сохрани нули. Округли ответ до сотых. | Балансы белгілі шоттардың орташа балансын есептейтін сұрауды түзет. Нөлдерді ескер. Нәтижені жүздік үлеске дейін дөңгелекте. | Fix the average per account with a known balance. Keep zeros. Round the result to two decimal places.",
  "Сколько балансов останется в знаменателе? | Бөлімде қанша баланс қалады? | How many balances remain in the denominator?",
  "SELECT ROUND(AVG(balance),2) AS mean_balance FROM accounts WHERE balance > 0;"),
 task('pg-agg-no-accounts','B',
  "Клиенты без счетов | Шоты жоқ клиенттер | Clients without accounts",
  "Сколько клиентов без счетов? Используй готовое число счетов в реестре. Нулевой баланс не означает отсутствие счёта. | Қанша клиенттің шоты жоқ? Тізілімдегі дайын шот санын пайдалан. Баланстың нөл болуы шоттың жоқ екенін білдірмейді. | How many clients have no accounts? Use the account count provided in the registry. A zero balance does not mean no account.",
  "Нужен реестр, не выписка. | Шоттар тізімі емес, клиенттер тізілімі керек. | Use the registry, not a statement."),
 task('pg-agg-empty','C',
  "Отчёт о возвратах | Қайтарымдар есебі | Refund report",
  "Для возвратов (kind='refund') выведи число строк, число известных сумм, сумму, среднее до сотых, минимум и максимум. Не заменяй пропуски нулями. Запрос должен работать и после появления возвратов. | Қайтарымдар (kind='refund') үшін жол санын, белгілі сомалар санын, қосындыны, жүздік үлеске дейінгі орташа мәнді, ең кіші және ең үлкен мәнді шығар. Белгісіз мәндерді нөлге алмастырма. Қайтарымдар қосылса да сұрау дұрыс жұмыс істеуі керек. | For refunds (kind='refund'), return the row count, known amount count, sum, mean rounded to two decimals, minimum and maximum. Never replace missing values with zero. The query must still work once refunds exist.",
  "Даже без возвратов нужен один итог. | Қайтарым болмаса да бір қорытынды жол керек. | No refunds still calls for one summary."),
 task('pg-agg-audit','capstone',
  "Проверка крупных переводов | Ірі аударымдарды тексеру | Audit larger transfers",
  "Для переводов на сумму от 10 включительно составь отчёт: число переводов, число разных известных клиентов, общая сумма и средняя сумма перевода до сотых. Не исключай перевод, если неизвестен только клиент. | Сомасы кемінде 10 болатын аударымдар бойынша есеп жаса: аударым саны, бірегей белгілі клиенттер саны, жалпы сома және жүздік үлеске дейінгі орташа сома. Тек клиенті белгісіз болғандықтан аударымды алып тастама. | Report transfers of at least 10: transfer count, distinct known clients, total and mean transfer amount rounded to two decimals. Do not exclude a qualifying payment just because its client is unknown."),
];

export const postgresqlAggregates={
 id:'postgresql-aggregates',levelId:'level-1',
 title:t('Агрегатные функции | Агрегаттық функциялар | Aggregate functions'),
 goal:t('Составь банковский отчёт и отличи нулевую сумму от пропущенной и от отсутствия операций. | Банк есебін жасап, нөлдік соманы, белгісіз соманы және операцияның болмауын ажырат. | Build a bank report. Distinguish zero amounts, unknown amounts and no transactions.'),
 fixture:aggregateTables[0],aggregateTables,lessons:aggregateLessons,tasks:exercises,checkpoint:aggregateCheckpoint,sources:aggregateSources,
};
