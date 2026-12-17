import {subqueryTaskIds, subquerySeed, t} from './subqueries-data.mjs';

const task = (index, label, stage, title, prompt, relations, columns, expectedRows, details = {}) => {
  const orderBy = columns[0];
  const text = t(prompt);
  return {
    id:subqueryTaskIds[index], stage, label, title:t(label + ' · ' + title.replaceAll(' | ', ' | ' + label + ' · ')),
    prompt:{
      ru:text.ru + ' Отсортируй по ' + orderBy + ' по возрастанию.',
      kk:text.kk + ' ' + orderBy + ' бағаны бойынша өсу ретімен сұрыпта.',
      en:text.en + ' Sort by ' + orderBy + ' in ascending order.',
    },
    relations, columns, expectedRows, order:'exact',
    starter:details.starter ?? '', hints:details.hint ? [t(details.hint)] : [],
    independent:stage === 'capstone',
    // Native self-study is the fallback until this task has a verified trainer contract.
    nativeSeed:subquerySeed(relations),
    ...(details.comparison ? {comparison:details.comparison} : {}),
  };
};

export const subqueryExercises = [
  task(0, 'A1', 'A',
    "Счета выше среднего | Орташа мәннен жоғары шоттар | Accounts above the mean",
    "Замени ___ подзапросом. Выведи id и balance только тех счетов, где остаток строго выше среднего по всем счетам. | ___ орнына ішкі сұрау жаз. Қалдығы барлық шоттың орташа қалдығынан жоғары шоттардың id және balance мәндерін ғана шығар. | Replace ___ with a subquery. Return id and balance only for accounts strictly above the mean balance of all accounts.",
    ["accounts"], ["id","balance"], [[101,50000],[104,40000],[107,40000]],
    {starter:'SELECT id, balance\nFROM accounts\nWHERE balance > (___)\nORDER BY id;', hint:"Один порог для всех. | Барлығына бір шек. | One threshold for all."}),
  task(1, 'A2', 'A',
    "Кому принадлежат счета? | Шоттар кімге тиесілі? | Who owns the accounts?",
    "Начни с пустого редактора. Выведи id, name каждого клиента, у которого есть хотя бы один счёт с остатком строго выше среднего по всем счетам. По одной строке на человека. | Бос редактордан баста. Кемінде бір шотындағы қалдық барлық шоттың орташа қалдығынан жоғары болатын әр клиенттің id, name мәндерін шығар. Әр адамға бір жол арна. | Start from scratch. Return id, name for customers with at least one balance strictly above the mean of all account balances. Return one row per person.",
    ["customers","accounts"], ["id","name"], [[1,"Aida"],[4,"Dana"]],
    {starter:'', hint:"Внешняя строка должна описывать клиента. | Сыртқы жол бір клиентті сипаттауы керек. | Let an outer row represent a customer."}),
  task(2, 'B1', 'B',
    "Число счетов у каждого клиента | Әр клиенттің шот саны | Account counts per customer",
    "Для каждого клиента выведи id и число его счетов под именем n. Если счетов нет, покажи 0. Попробуй скалярный подзапрос в SELECT. | Әр клиенттің id мәнін және оның шот санын n атауымен шығар. Шоты болмаса, 0 көрсет. SELECT ішінде скаляр ішкі сұрау қолданып көр. | Return each customer’s id and account count as n. Include customers with no accounts and show 0 for them. Try a scalar subquery in SELECT.",
    ["customers","accounts"], ["id","n"], [[1,3],[2,2],[3,0],[4,2],[5,1]],
    {starter:'', hint:"Свяжи владельца с текущим клиентом. | Шот иесін ағымдағы клиентпен байланыстыр. | Match the owner to the current customer."}),
  task(3, 'B2', 'debug',
    "Почему список пуст? | Тізім неге бос? | Why is the list empty?",
    "В sent регистрируют отправку уведомлений. Исправь запрос: верни id клиентов, для которых в журнале нет ни одной записи с их номером. Объясни себе, почему исходный запрос не возвращает строк. | sent журналында жіберілген хабарламалар тіркеледі. Сұрауды түзет: журналда өз нөмірімен бірде-бір жазба жоқ клиенттердің id мәндерін қайтар. Неге бастапқы нәтиже бос болғанын өзіңе түсіндір. | The sent table logs outgoing notifications. Fix the query to return customer id values with no matching recipient in the log. Explain to yourself why the original result is empty.",
    ["customers","sent"], ["id"], [[1],[3],[4]],
    {starter:'SELECT id FROM customers\nWHERE id NOT IN (SELECT customer_id FROM sent)\nORDER BY id;', hint:"Как влияет запись с неизвестным получателем? | Алушысы белгісіз жазба қалай әсер етеді? | What does the unidentified recipient change?"}),
  task(4, 'B3', 'B',
    "Тот же отчёт через WITH | Сол есепті WITH арқылы шығару | The same report using WITH",
    "Перепиши A1 через WITH: выведи id, balance счетов с остатком строго выше среднего по всем счетам. Сравни оба отчёта по столбцам и строкам. WITH нужен для тренировки; зачёт зависит от результата, а не от ключевого слова. | A1 есебін WITH арқылы қайта жаз: қалдығы барлық шоттың орташа қалдығынан жоғары шоттардың id, balance мәндерін шығар. Екі есептің бағандары мен жолдарын салыстыр. WITH қолдану жаттығу үшін ұсынылады; тексеріс кілт сөзге емес, нәтижеге қарайды. | Rewrite A1 using WITH. Return id, balance for accounts strictly above the mean of all account balances. Compare both rows and columns with A1. Practice WITH here; the check grades the result, not the keyword.",
    ["accounts"], ["id","balance"], [[101,50000],[104,40000],[107,40000]],
    {starter:'', hint:"Дай среднему имя, но не округляй его. | Орташаға атау бер, оны дөңгелектеме. | Name the mean without rounding it."}),
  task(5, 'B4', 'B',
    "Два списка для рассылки | Хабарлама жіберетін екі тізім | Two mailing lists",
    "Собери в одном столбце customer_id владельцев счетов с остатком не менее 40000 и известных получателей из sent. Для самопроверки сначала сохрани все вхождения через UNION ALL: в примере получится 1, 1, 2, 2, 4, 5. Для проверки отправь только второй вариант с уникальными номерами по всему списку. Попробуй UNION. | Бір customer_id бағанына қалдығы кемінде 40000 болатын шот иелері мен sent журналындағы белгілі алушылардың нөмірлерін біріктір. Өзіңді тексеру үшін алдымен UNION ALL арқылы барлық қайталауды сақта: мысалда 1, 1, 2, 2, 4, 5 шығады. Тексеруге бүкіл тізімдегі әр нөмірді бір рет қана көрсететін екінші нұсқаны жібер. UNION қолданып көр. | Combine owner IDs for balances of at least 40000 and known recipient IDs from sent in a single customer_id column. First try UNION ALL for self-check only: the sample gives 1, 1, 2, 2, 4, 5. Submit only the second version with distinct IDs across the entire combined list. Try UNION.",
    ["accounts","sent"], ["customer_id"], [[1],[2],[4],[5]],
    {comparison:{graded:false, columns:['customer_id'], rows:[[1],[1],[2],[2],[4],[5]]}}),
  task(6, 'C1', 'capstone',
    "Кому ещё отправить уведомление? | Тағы кімге хабарлама жіберу керек? | Who still needs a notification?",
    "Верни по одной строке на клиента, у которого есть хотя бы один счёт с остатком строго выше среднего по всем счетам и для которого нет подтверждённой отправки уведомления в sent. Выведи id, name, n. В n считай только его счета выше этого порога. | Осы екі шартқа сай әр клиентке бір жол қайтар: кемінде бір шотындағы қалдық барлық шоттың орташа қалдығынан жоғары және sent журналында оған хабарлама жіберілгенін растайтын жазба жоқ. id, name, n бағандарын шығар. n бағанында осы клиенттің шектен жоғары шоттарын ғана сана. | Return one row per customer who has at least one balance strictly above the mean of all account balances and no confirmed notification in sent. Return id, name, n. Count only that customer’s above-mean accounts in n.",
    ["customers","accounts","sent"], ["id","name","n"], [[1,"Aida",2],[4,"Dana",1]]),
];
