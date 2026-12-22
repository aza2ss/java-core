import {t} from './transactions-data.mjs';
import {quickChecks} from './transactions-checkpoint.mjs';

export const transactionLessons=[
 {
  id:'pg-tx-lesson-scope',
  title:t(
   "Где кончается перевод?",
   "Аударым қай сәтте аяқталады?",
   "Where does a transfer end?"),
  goal:t(
   "Когда можно сказать клиенту, что перевод прошёл?",
   "Клиентке аударымның сәтті аяқталғанын қашан айтуға болады?",
   "When can we tell the customer that the transfer succeeded?"),
  theory:t(
   "Транзакция объединяет действия с данными в одну единицу фиксации. В режиме автофиксации отдельно отправленные команды вне общего блока фиксируются по одной в случае успеха. BEGIN открывает блок в текущем соединении. COMMIT фиксирует его изменения, ROLLBACK отменяет их. Переключение на другое соединение разрывает этот сценарий.\n\nВ этой симуляции все счета вымышленные. Посчитаем перевод в целых единицах одной валюты без комиссии.\n\nНа счёте 17 есть 1000 единиц, на счёте 42 есть 200. Переводим 300 со счёта 17 на счёт 42. Счета должны существовать и различаться, сумма должна быть целым числом больше нуля, остаток отправителя не может стать отрицательным. Успех: 700 и 500, в истории ровно одна новая запись T1 (17 → 42, 300). При отказе наш перевод не меняет ни остатки, ни историю. Сумма остатков всегда 1200, но одной этой проверки недостаточно.",
   "Транзакция деректермен жасалатын әрекеттерді бірге бекітілетін бір топқа біріктіреді. Автоматты бекіту режимінде ортақ блоктан тыс бөлек жіберілген әр сәтті команда жеке бекітіледі. BEGIN ағымдағы қосылымда блок ашады. COMMIT өзгерістерді бекітеді, ал ROLLBACK оларды кері қайтарады. Басқа қосылым бұл блокты жалғастырмайды.\n\nБұл модельдегі шоттар ойдан алынған. Аударымды бір валютада, комиссиясыз, бүтін бірлікпен есептейміз.\n\n17-шотта 1000 бірлік, 42-шотта 200 бірлік бар. 17-шоттан 42-шотқа 300 бірлік аударамыз. Екі шот та болуы керек, нөмірлері әртүрлі, сома нөлден үлкен бүтін сан болуы тиіс. Жіберушінің шотындағы қалдық теріс болмауы керек. Аударым сәтті өтсе, шоттарда 700 және 500 қалады, тарихқа бір ғана жаңа жазба қосылады: T1 (17 → 42, 300). Аударым орындалмаса, ол қалдықтарды да, тарихты да өзгертпейді. Екі шоттағы қаражаттың қосындысы 1200 болып қалады. Бірақ тек қосындыны тексеру жеткіліксіз.",
   "A transaction groups data changes into one unit of commitment. With autocommit on, successful statements submitted separately outside a common block commit individually. BEGIN opens a block on the current connection. COMMIT makes its changes final; ROLLBACK discards them. A second connection does not continue that block.\n\nThis simulation uses fictional accounts and integer units of a single currency, with no fees.\n\nAccount 17 holds 1000 units and account 42 holds 200. Transfer 300 from 17 to 42. Both accounts must exist and be distinct, the amount must be a positive integer, and the source balance must not go below zero. Success means balances of 700 and 500 plus exactly one new history entry T1 (17 → 42, 300). A rejected transfer changes neither balances nor history. The sum stays 1200, but checking the sum alone is not enough."),
  plain:t(
   "Если на кассе пробили покупку, но не выдали товар, клиент не считает задачу законченной. Для базы «готово» тоже нужно определить: списание, зачисление и запись истории вместе, а не по отдельности.",
   "Кассада сатып алған заттың ақысын алып, затты бермесе, сатып алушы үшін іс біткен жоқ. Мұнда да бір шоттан ақшаны алу, екінші шотқа қосу және тарихқа жазу бірге орындалуы керек.",
   "A cashier took payment but never handed over the goods. The customer would not call that a completed sale. Define “done” for the database too: debit, credit and history must all belong to one operation."),
  example:{diagram:true,code:"17: 1000 → 700   COMMIT\n42:  200 → 200\n     700 + 200 = 900",description:t(
   "Отдельно зафиксировали списание, а затем потеряли связь до зачисления. Осталось 700 + 200 = 900. Новый ROLLBACK уже не вернёт эти 300. Если списание ещё в открытом блоке и мы выполняем ROLLBACK, остаётся 1000 + 200.",
   "Ақшаны шегеруді бөлек бекітіп, екінші шотқа қоспай тұрып байланыс үзілді. Енді 700 + 200 = 900. Кейінгі ROLLBACK әлгі 300 бірлікті қайтармайды. Шегеру әлі бекітілмеген блокта болса, ROLLBACK жасаған соң 1000 + 200 қалады.",
   "A separately committed debit followed by a disconnect before the credit leaves 700 + 200 = 900. A later ROLLBACK cannot recover those 300. Roll back the debit while it is still in an open block instead and the balances stay at 1000 + 200.")},
  mistake:t(
   "BEGIN до зачисления уже не спасёт отдельно зафиксированное списание. Начинай общий блок до первого изменения.",
   "Шегеру бөлек бекітілсе, қосар алдында жасалған BEGIN оны қайтармайды. Блокты бірінші өзгеріске дейін аш.",
   "Starting BEGIN just before the credit cannot undo a committed debit. Open the block before the first change."),
  sourceIds:["pg18-tx-block"],
  taskIds:["pg-tx-boundary"],
 },
 {
  id:'pg-tx-lesson-acid',
  title:t(
   "Четыре свойства, четыре проверки",
   "Төрт қасиет, төрт тексеру",
   "Four properties, four checks"),
  goal:t(
   "Проверь результат по каждому свойству ACID.",
   "Нәтижені ACID қасиеттерінің әрқайсысы бойынша тексер.",
   "Check the result against each ACID property."),
  theory:t(
   "A, атомарность: изменения транзакции фиксируются вместе или отбрасываются.\n\nC, согласованность: корректная операция переводит данные из одного допустимого состояния в другое. База проверяет заданные ограничения, а разработчик отвечает и за неописанные в них правила.\n\nI, изоляция: уровень изоляции определяет, какие результаты параллельной работы можно наблюдать.\n\nD, долговечность: при обычной синхронной фиксации изменения в постоянных таблицах переживают сбой сервера после подтверждения COMMIT.",
   "A, атомарлық: транзакциядағы өзгерістер не бірге бекітіледі, не түгелдей кері қайтарылады.\n\nC, үйлесімділік: дұрыс операция деректерді бір рұқсат етілген күйден екіншісіне ауыстырады. База берілген шектеулерді тексереді, ал оларда жазылмаған ережелерге әзірлеуші де жауапты.\n\nI, оқшаулау: оның деңгейі қатар жүріп жатқан операциялардың қандай нәтижелері көрінетінін анықтайды.\n\nD, тұрақтылық: қалыпты синхронды бекіту кезінде COMMIT сәтті аяқталғаны расталса, тұрақты кестелердегі өзгерістер сервер істен шықса да сақталады.",
   "A, atomicity: transaction changes commit together or are discarded.\n\nC, consistency: a correct operation moves the data from one valid state to another. The database enforces declared constraints; developers must also enforce rules those constraints do not cover.\n\nI, isolation: the isolation level governs what concurrent operations can observe.\n\nD, durability: under normal synchronous commit, confirmed changes to permanent tables survive a server crash."),
  plain:t(
   "A: не оставили ли одно списание? C: ушли ли именно 300 именно на счёт 42? I: увидит ли соседний сеанс незаконченный перевод? D: останется ли подтверждённая запись после перезапуска? Долговечность не заменяет резервную копию.",
   "A: ақша тек бір шоттан шегеріліп қалған жоқ па? C: дәл 300 бірлік дәл 42-шотқа түсті ме? I: басқа сеанс аяқталмаған аударымды көре ме? D: сервер қайта қосылғанда бекітілген жазба сақтала ма? Тұрақтылық сақтық көшірмені алмастырмайды.",
   "A: did we leave a lone debit? C: did exactly 300 go to account 42? I: can another session see work in progress? D: will the confirmed record survive a restart? Durability does not replace backups."),
  example:{diagram:true,code:"T1: 17 → 42, 300\n(1000, 200) → (800, 400)\n1000 − 800 = 200 ≠ 300",description:t(
   "800 + 400 = 1200. Остатки неотрицательны, но перевели только 200. Атомарность не исправит неверную сумму. Если одно из правил не выразили в базе, его надо проверить в логике операции.",
   "800 + 400 = 1200. Қалдықтар теріс емес, бірақ небәрі 200 бірлік аударылды. Атомарлық қате соманы түземейді. Базада көрсетілмеген ережені операцияның өзінде тексеру керек.",
   "800 + 400 = 1200. Both balances are nonnegative, but we moved just 200. Atomic execution cannot fix the wrong amount. Business rules not encoded as constraints need checks in the operation.")},
  mistake:t(
   "D не означает, что удалённые позже данные появятся снова. При асинхронной фиксации даже недавняя подтверждённая запись может быть утрачена при сбое.",
   "D кейін жойылған деректер қайта пайда болады деген сөз емес. Асинхронды бекіту кезінде ақау жақында расталған жазбаны да жоғалтуы мүмкін.",
   "Durability cannot undo a later deletion. With asynchronous commit, a crash can also lose a recently acknowledged write."),
  sourceIds:["pg18-tx-block","pg-tx-primer","pg18-tx-durability"],
  taskIds:["pg-tx-boundary"],
  question:quickChecks[0],
 },
 {
  id:'pg-tx-lesson-row-count',
  title:t(
   "Ноль строк не ошибка SQL",
   "Нөл жол SQL қатесі емес",
   "Zero rows is not an SQL error"),
  goal:t(
   "Отличи пустой результат от строки с нулевым остатком.",
   "Бос нәтиже мен қалдығы нөл жолды ажырат.",
   "Distinguish no row from a row with zero balance."),
  theory:t(
   "UPDATE сообщает число обновлённых строк. Ноль допустим: ни одна строка не обновлена, но транзакция не прервана. RETURNING показывает строки, над которыми выполнено изменение. Для этого списания нужна ровно одна строка с id = 17. Сравнение и вычитание в одной команде безопаснее, чем вычитать из значения, прочитанного ранее без блокировки.\n\nUPDATE 0 — итог команды, а не строка данных. При RETURNING ты увидишь пустой набор. В этой модели id — первичный ключ, триггеров нет.",
   "UPDATE жаңартылған жол санын хабарлайды. Нөл де жарамды нәтиже: бірде-бір жол жаңармады, бірақ транзакция үзілген жоқ. RETURNING жаңартылған жолдарды көрсетеді. Бұл шегеру үшін id = 17 болатын дәл бір жол керек. Шартты тексеріп, соманы бір командада шегеру бұғаттаусыз бұрын оқылған мәнге сүйенгеннен қауіпсіз.\n\nUPDATE 0 — жол емес, команданың қорытындысы. RETURNING бос жиын береді. Бұл модельде id — бастапқы кілт, триггер жоқ.",
   "UPDATE reports how many rows it updated. Zero is valid: no row was updated, but the transaction is not aborted. RETURNING shows the updated rows. This debit requires exactly one row with id = 17. Testing the balance and subtracting in one statement is safer than calculating from an earlier unlocked read.\n\nUPDATE 0 is the command tag, not a data row. RETURNING yields an empty set. Here id is the primary key and there are no triggers."),
  plain:t(
   "«Команда выполнена» и «деньги списаны» не одно и то же. Кассир открыл ящик и не нашёл купюр. Это не поломка кассы, но выдавать чек об успешном переводе нельзя.",
   "«Команда орындалды» деген сөз «ақша шегерілді» дегенді білдірмейді. Кассир жәшікті ашты, бірақ ақша таппады. Касса бұзылған жоқ, алайда сәтті аударым туралы чек беруге болмайды.",
   "“The command ran” does not mean “we debited the account.” A cashier can open an empty drawer without breaking the register. That is still no reason to issue a receipt."),
  example:{diagram:true,code:"UPDATE accounts SET balance = balance - 300\nWHERE id = 17 AND balance >= 300\nRETURNING id, balance;",description:t(
   "300 → возвращается (17, 0), это успех списания. При остатке 299 или без счёта 17 результат пуст. Без дополнительных сведений причину не различить. Прекрати перевод, откати блок. Не зачисляй деньги.",
   "Қалдық 300 болса, (17, 0) қайтады, шегеру сәтті өтті. Қалдық 299 болса немесе 17-шот жоқ болса, нәтиже бос. Қосымша дерексіз қай себеп екенін айта алмаймыз. Аударымды тоқтатып, блоктағы өзгерістерді кері қайтар. Екінші шотқа ақша қоспа.",
   "A starting balance of 300 returns (17, 0), a successful debit. A balance of 299 or a missing account 17 yields no rows. The result alone cannot tell you which. Stop and roll back the block. Do not credit the destination.")},
  mistake:t(
   "UPDATE 1 не гарантирует, что значение изменилось: SET balance = balance тоже может обновить строку. Для верного id проверь само выражение и результат.",
   "UPDATE 1 мән өзгерді деген кепілдік емес: SET balance = balance та жолды жаңарта алады. Дұрыс id үшін өрнекті де, нәтижені де тексер.",
   "UPDATE 1 need not change a value: SET balance = balance can also count. Check the expression and the intended account."),
  sourceIds:["pg18-tx-update"],
  taskIds:["pg-tx-threshold"],
  question:quickChecks[1],
 },
 {
  id:'pg-tx-lesson-pair-locks',
  title:t(
   "Блокировка и проверка двух счетов",
   "Екі шотты бұғаттау және тексеру",
   "Lock and verify both accounts"),
  goal:t(
   "Раздели порядок блокировки и направление перевода.",
   "Бұғаттау реті мен аударым бағытын ажырат.",
   "Separate lock order from transfer direction."),
  theory:t(
   "SELECT ... FOR UPDATE блокирует выбранные строки от конфликтующих изменений и блокировок. Обычный SELECT по этой причине не останавливается. Блокировка не создаёт отсутствующую строку. Для нашего перевода проверь входные данные, затем в этой транзакции получи оба счёта по возрастанию id. Сверь набор {17, 42} и средства на счёте отправителя. При несовпадении нужен ROLLBACK.",
   "SELECT ... FOR UPDATE таңдалған жолдарды қайшы өзгерістер мен бұғаттаулардан қорғайды. Кәдімгі SELECT осы себептен тоқтамайды. Жоқ жол бұғаттаудан пайда болмайды. Алдымен кіріс деректерін тексер, содан соң осы транзакцияда екі шотты id өсу ретімен ал. Нөмірлер жиыны {17, 42} болуын және жіберушіде қаражат жеткілікті екенін тексер. Шарт орындалмаса, ROLLBACK жаса.",
   "SELECT ... FOR UPDATE locks selected rows against conflicting changes and locks. Those row locks alone do not block a plain SELECT. A missing row does not become locked into existence. Validate the input, then obtain both accounts in ascending id order in this transaction. Check the exact set {17, 42} and the source funds. Roll back on a mismatch."),
  plain:t(
   "Сначала займём обе кассы в одном порядке, потом пересчитаем деньги. Даже при переводе 42 → 17 сначала займём 17. Это порядок захвата, а не направление перевода.",
   "Алдымен екі кассаны бір ретпен иеленіп, содан кейін ақшаны санаймыз. 42 → 17 аударымында да бірінші 17-ні аламыз. Бұл аударымның бағыты емес, бұғаттау реті.",
   "Reserve the two tills in the same order before counting the cash. Even for 42 → 17, reserve 17 first. Lock order is not transfer direction."),
  example:{diagram:true,code:"BEGIN;\nSELECT id, balance FROM accounts\nWHERE id IN (17, 42) ORDER BY id FOR UPDATE;",description:t(
   "При 42 → 17 на 150 получим (17, 1000), (42, 200). Вычитать надо из 200, а не из первой строки. Результат после успешного перевода: 1150 и 50. Не держи блокировку открытой, пока пользователь выбирает сумму.",
   "42 → 17 бағытымен 150 бірлік аударсақ, (17, 1000), (42, 200) жолдарын аламыз. Бірінші жолдан емес, 200-ден шегереміз. Аударым сәтті аяқталғанда қалдықтар 1150 және 50 болады. Пайдаланушы соманы таңдап жатқанда жолдарды бұғаттап қойма.",
   "A request for 150 from 42 → 17 returns (17, 1000), (42, 200). Subtract from 200, not from the first row. A successful transfer leaves 1150 and 50. Do not hold locks open while a person decides on the amount.")},
  mistake:t(
   "Два номера во входных данных не гарантируют две строки в таблице. Один номер может повторяться или отсутствовать.",
   "Екі нөмір кестеде екі жол бар деген кепілдік емес. Нөмір қайталануы немесе кестеде болмауы мүмкін.",
   "Two input IDs do not guarantee two matching rows. An ID may be repeated or missing."),
  sourceIds:["pg18-tx-lock"],
  taskIds:["pg-tx-design"],
 },
 {
  id:'pg-tx-lesson-commit',
  title:t(
   "Когда фиксировать перевод",
   "Аударымды қашан бекітеміз?",
   "When to commit"),
  goal:t(
   "Различи отказ вставки, пропуск строки и потерю подтверждения.",
   "Қате, жолды өткізіп жіберу және растау жауабының жоғалуын ажырат.",
   "Distinguish a rejected insert, a skipped row and a lost reply."),
  theory:t(
   "После проверки счетов в том же блоке выполни списание, зачисление и запись истории. Сверяй результат каждого шага. Нужны (17, 700), (42, 500) и ровно одна новая запись ('T1', 17, 42, 300). Только затем отправляй COMMIT. До фиксации любой неуспешный обязательный шаг означает ROLLBACK всей операции. После обычной ошибки SQL в блоке без точки сохранения дальнейшая работа требует отката. Нулевое число строк приложение обрабатывает само.\n\nНомер запроса ref непустой и уникальный. При совпадении ref вариант ON CONFLICT (ref) DO NOTHING может не добавить строку без ошибки SQL. Для этого перевода нужен откат и сверка. Ниже два отдельных шага после списания из урока 03. Ко второму переходи только после проверки первого.",
   "Шоттарды тексерген соң сол блокта соманы шегер, екінші шотқа қос және тарихқа жаз. Әр қадамның нәтижесін салыстыр. (17, 700), (42, 500) және дәл бір жаңа ('T1', 17, 42, 300) жазбасы керек. Тек содан кейін COMMIT жібер. Бекітуге дейін міндетті қадамның бірі орындалмаса, ROLLBACK арқылы бүкіл операцияны кері қайтар. Сақтау нүктесі жоқ блокта SQL қатесінен кейін жұмысты жалғастыру үшін өзгерістерді кері қайтару қажет. Нөл жол жағдайын қолданба өзі өңдейді.\n\nref сұрау нөмірі бос емес әрі бірегей. ref қайталанса, ON CONFLICT (ref) DO NOTHING SQL қатесінсіз жолды өткізіп жіберуі мүмкін. Бұл аударымды кері қайтарып, тексеру керек. Төменде 03-сабақтағы шегеруден кейінгі екі бөлек қадам бар. Біріншісін тексерген соң ғана екіншісіне өт.",
   "After checking the accounts, perform the debit, credit and history insert in the same block. Check each result: (17, 700), (42, 500) and exactly one new ('T1', 17, 42, 300) record. Only then issue COMMIT. If a required step fails before commit, roll back the whole operation. After an ordinary SQL error in a block without a savepoint you must roll back before continuing. The application must handle a zero row count itself.\n\nA request ref is nonempty and unique. On a duplicate ref, ON CONFLICT (ref) DO NOTHING can skip insertion without an SQL error. Roll back this transfer and reconcile. The two fragments below follow the debit from lesson 03. Proceed to the second only after checking the first."),
  plain:t(
   "История нужна не «для красоты». Это ответ на вопрос, почему на счёте на 300 меньше. Если в истории нет перевода, называть операцию успешной рано.",
   "Тарих жай безендіру емес. «Шотымнан 300 бірлік неге азайды?» деген сұраққа сол жауап береді. Тарихта жазба болмаса, операцияны сәтті деп айтуға әлі ерте.",
   "History answers “Why is there 300 less in my account?” It is not decoration. A transfer without its required record is not ready to be called a success."),
  example:{diagram:true,code:"UPDATE accounts SET balance = balance + 300\nWHERE id = 42 RETURNING id, balance;\n\nINSERT INTO transfers (ref, src, dst, amount)\nVALUES ('T1', 17, 42, 300)\nRETURNING ref, src, dst, amount;",description:t(
   "Вставка отклонена из-за занятого уникального номера T1. Откати изменения обоих счетов, старую запись не трогай. Если пропал только ответ на COMMIT, итог неизвестен: сверь операцию по уникальному номеру и реквизитам, а не отправляй деньги заново вслепую.",
   "Бірегей T1 нөмірі бос емес, сондықтан жазба қосылмады. Екі шоттағы өзгерісті де кері қайтар, бұрынғы жазбаға тиме. Тек COMMIT жауабы жоғалса, нәтиже белгісіз. Қайтадан ақша жіберуге асықпай, бірегей нөмір мен аударым деректерін салыстыр.",
   "A unique key rejects a duplicate T1. Roll back both balance changes and leave the previous entry intact. If only the reply to COMMIT was lost, the outcome is unknown. Reconcile the request ID and details instead of blindly sending the transfer again.")},
  mistake:t(
   "Первый поиск без результата после потери связи ещё не доказывает откат. Не создавай новый номер для повтора. Показывай успех только после подтверждённого COMMIT или надёжной сверки того же запроса.",
   "Байланыс үзілгеннен кейін алғашқы іздеу нәтиже бермесе де, бұл кері қайтарылғанын дәлелдемейді. Қайталау үшін басқа нөмір алма. Сәтті деп тек COMMIT расталса немесе сол сұраудың орындалғанына нақты көз жеткізсең айт.",
   "A first lookup with no result after disconnect does not prove rollback. Do not retry under a new ID. Report success only after confirmed COMMIT or reliable reconciliation of that same request."),
  sourceIds:["pg18-tx-block","pg18-tx-update","pg18-tx-insert","pg18-tx-errors"],
  taskIds:["pg-tx-duplicate","pg-tx-zero-credit"],
 },
 {
  id:'pg-tx-lesson-savepoints',
  title:t(
   "Что сохраняет SAVEPOINT?",
   "SAVEPOINT нені сақтайды?",
   "What does SAVEPOINT save?"),
  goal:t(
   "Убери необязательную пометку, сохранив перевод в открытом блоке.",
   "Ашық блоктағы аударымды сақтап, қосымша жазбаны алып таста.",
   "Discard an optional comment while retaining the pending transfer."),
  theory:t(
   "SAVEPOINT задаёт точку внутри открытой транзакции. ROLLBACK TO отменяет действия после этой точки и убирает более поздние точки. Сама выбранная точка остаётся. RELEASE удаляет её и более поздние точки, но не фиксирует транзакцию. При ошибке необязательного шага можно вернуться к ранее созданной точке. Для обязательной части перевода по нашему правилу отменяется вся операция.\n\nСписание, зачисление и T1 уже выполнены, COMMIT ещё не было. Только пометка note необязательна. После ROLLBACK TO точку можно оставить до конца блока.",
   "SAVEPOINT ашық транзакцияның ішінде сақтау нүктесін белгілейді. ROLLBACK TO содан кейінгі әрекеттерді кері қайтарып, одан кейін жасалған нүктелерді жояды. Таңдалған нүктенің өзі сақталады. RELEASE оны және кейінгі нүктелерді алып тастайды, бірақ транзакцияны бекітпейді. Міндетті емес қадамда қате шықса, бұрын қойылған нүктеге оралуға болады. Аударымның міндетті бөлігі орындалмаса, біздің ереже бойынша бүкіл операция кері қайтарылады.\n\nШегеру, қосу және T1 жазу орындалды, COMMIT әлі жоқ. Тек note міндетті емес. ROLLBACK TO жасаған соң нүктені блоктың соңына дейін қалдыруға болады.",
   "SAVEPOINT marks a point in an open transaction. ROLLBACK TO undoes subsequent actions and removes later savepoints, retaining the selected one. RELEASE removes that point and later ones without committing the transaction. An optional step that fails may be unwound to a preexisting point. Our rule requires a full rollback for a failed mandatory part of this transfer.\n\nBoth balance changes and T1 are pending, before COMMIT. Only note is optional. After ROLLBACK TO, keeping this marker until the block ends is also fine."),
  plain:t(
   "Как «отменить последнее изменение» в черновике. Стерли комментарий, но документ ещё не отправлен. Отменить весь черновик всё ещё можно.",
   "Бұл құжаттың нобайында соңғы өзгерісті болдырмауға ұқсайды. Түсініктемені өшірдік, бірақ құжат әлі жіберілген жоқ. Нобайды түгелдей алып тастауға да болады.",
   "Think of undoing the last edit in a draft. The comment disappears, but you have not submitted the document. You can still discard the whole draft."),
  example:{diagram:true,code:"SAVEPOINT before_note;\nUPDATE transfers SET note = 'demo' WHERE ref = 'T1';\nROLLBACK TO SAVEPOINT before_note;\nRELEASE SAVEPOINT before_note;",description:t(
   "После показанного фрагмента в своём блоке видим 700, 500 и T1 без пометки. COMMIT сохранит этот результат. Полный ROLLBACK оставит 1000, 200 и пустую историю. Опасный вариант: точка между списанием и зачислением, возврат к ней и COMMIT. Так сохранится только списание.",
   "Осы үзіндіден кейін өз блогымызда 700, 500 және ескертпесіз T1 көрінеді. COMMIT осы нәтижені бекітеді. Толық ROLLBACK жасасақ, 1000, 200 және бос тарих қалады. Қауіпті нұсқа: ақшаны шегергеннен кейін, бірақ екінші шотқа қоспай тұрып нүкте қою, сол нүктеге оралып, COMMIT жасау. Онда тек шегеру бекітіледі.",
   "After this fragment our own block sees 700, 500 and T1 without a note. COMMIT would preserve that result. Full ROLLBACK would leave 1000, 200 and no history. A dangerous alternative: mark a point between debit and credit, roll back to it and commit. That saves just the debit.")},
  mistake:t(
   "Откат к точке освобождает блокировки, взятые после неё. Если защита нужна снова, получи блокировки и перепроверь данные.",
   "Нүктеге оралсаң, одан кейін алған бұғаттаулар босайды. Қажет болса, қайта бұғаттап, деректерді қайта тексер.",
   "Rolling back to a marker releases locks acquired after it. Acquire them again and recheck the data before relying on them."),
  sourceIds:["pg18-tx-block","pg18-tx-rollback","pg18-tx-release","pg18-tx-lock"],
  taskIds:["pg-tx-note"],
  question:quickChecks[2],
 },
 {
  id:'pg-tx-lesson-visibility',
  title:t(
   "Что видит соседний сеанс",
   "Басқа сеанс не көреді?",
   "What can a second session see?"),
  goal:t(
   "Определи, какой остаток видят два сеанса.",
   "Екі сеанс қандай қалдық көретінін анықта.",
   "Predict which balance each session sees."),
  theory:t(
   "Снимок определяет, какие версии строк доступны запросу. В PostgreSQL 18 по умолчанию действует Read Committed. Обычный SELECT видит свои предыдущие изменения и чужие изменения, зафиксированные к началу этого запроса. Не видит чужие незавершённые изменения даже в режиме Read Uncommitted, который здесь работает как Read Committed. Повторный запрос может использовать уже новый снимок.",
   "Деректердің бір сәттегі көрінісі сұрауға жолдардың қай нұсқасы қолжетімді екенін анықтайды. PostgreSQL 18 жүйесінде әдепкі деңгей Read Committed. Кәдімгі SELECT өз транзакциясының бұрынғы өзгерістерін және сұрау басталғанға дейін басқалар бекіткен өзгерістерді көреді. Өзге сеанстың бекітілмеген өзгерістері Read Uncommitted режимінде де көрінбейді: мұнда ол Read Committed сияқты жұмыс істейді. Келесі сұрау жаңарған көріністі алуы мүмкін.",
   "A snapshot determines which row versions a query can see. PostgreSQL 18 defaults to Read Committed. A plain SELECT sees its transaction’s prior changes and other transactions’ changes committed by the start of that query. It cannot see their uncommitted changes, even at Read Uncommitted, which acts like Read Committed here. Another query can get a new snapshot."),
  plain:t(
   "Каждая команда получает новую фотографию. Если сосед закончил перевод между двумя снимками, второй покажет другое число. Это не значит, что кто-то видел половину его работы.",
   "Әр команда жаңа сурет түсіреді. Екі суреттің арасында басқа сеанс аударымды аяқтаса, келесі суретте басқа сан шығады. Бұл біреу аударымның жартысын көрді деген сөз емес.",
   "Each statement gets a fresh photograph. A transfer completed between two photos can change the second picture without anyone seeing half the operation."),
  example:{diagram:true,code:"A: 17 → 700\nB: SELECT → 1000\nA: 42 → 500; T1; COMMIT\nB: SELECT → 700",description:t(
   "Сеанс A уже списал 300, но не зафиксировал. В A видно 700. Обычный SELECT в B видит 1000. A зачисляет 300, добавляет T1, фиксирует. В том же блоке B следующий SELECT видит 700. Если два остатка нужны на один момент, читай их одним запросом, а не двумя по разные стороны чужой фиксации.",
   "A сеансы 300 бірлікті шегерді, бірақ әлі бекіткен жоқ. A ішінде 700 көрінеді. B сеансындағы жай SELECT 1000 көрсетеді. A екінші шотқа 300 қосып, T1 жазбасын енгізеді де, өзгерістерді бекітеді. B сол блокта келесі SELECT арқылы 700 көреді. Екі шоттың бір мезеттегі қалдығын білу үшін екі бөлек сұраудың орнына бір сұрау қолдан.",
   "Session A has debited 300 but not committed. A sees 700. A plain SELECT in B sees 1000. A credits 300, adds T1 and commits. B’s next SELECT in the same block sees 700. For two balances at one instant, use one query instead of reading one account on either side of someone else’s commit.")},
  mistake:t(
   "Собственные изменения видны до фиксации, но это не доказательство их видимости другим.",
   "Өз өзгерістерің бекіткенге дейін көрінеді, бірақ басқаларға көрінбеуі мүмкін.",
   "Seeing your own changes before commit is not evidence that others see them."),
  sourceIds:["pg18-tx-isolation","pg-tx-primer"],
  taskIds:["pg-tx-snapshots"],
 },
 {
  id:'pg-tx-lesson-isolation',
  title:t(
   "Насколько строгой должна быть изоляция?",
   "Оқшаулау қаншалықты қатаң болуы керек?",
   "How strong should isolation be?"),
  goal:t(
   "Отметь момент создания снимка и сравни уровни изоляции.",
   "Көрініс жасалған сәтті белгіле де, оқшаулау деңгейлерін салыстыр.",
   "Pinpoint snapshot creation and compare isolation levels."),
  theory:t(
   "Грязное чтение означает чтение чужой незафиксированной записи. Неповторяемое чтение: повторно прочитанная строка изменилась из-за чужой фиксации. Фантом: при повторении условия изменился набор подходящих строк. В PostgreSQL Repeatable Read использует снимок на начало первой команды, не управляющей транзакцией, а не на момент BEGIN. Он исключает все три явления, но не все аномалии совместного выполнения. При Serializable успешно зафиксированные транзакции этого уровня дают эффект некоторого последовательного порядка, если все участники соблюдают этот режим. Это не обещание успеха каждой попытки.",
   "Лас оқу дегеніміз өзге транзакцияның бекітілмеген жазбасын оқу. Қайталанбайтын оқу кезінде басқа транзакция өзгерісін бекіткен соң сол жолды қайта оқығанда мәні өзгереді. Фантомдық оқу кезінде бірдей шартқа сай жолдардың жиыны өзгереді. PostgreSQL жүйесінде Repeatable Read көріністі BEGIN кезінде емес, транзакцияны басқаруға жатпайтын алғашқы команда басталғанда алады. Ол осы үш құбылысқа жол бермейді, бірақ қатар орындалудан туатын барлық қайшылықты жоймайды. Егер барлық қатысушы Serializable деңгейін қолданса, сәтті бекітілген транзакциялардың нәтижесі оларды әлдебір ретпен бірінен кейін бірін орындағанға тең. Әр талпыныс міндетті түрде сәтті аяқталмайды.",
   "A dirty read sees someone else’s uncommitted data. A nonrepeatable read finds that a row changed after someone else committed. A phantom is a change to the set of rows matching a repeated condition. In PostgreSQL, Repeatable Read takes its snapshot at the start of the first non-transaction-control statement, not at BEGIN. It prevents all three phenomena here but not all serialization anomalies. When all participants use Serializable, committed transactions have the effect of some serial order. Not every attempt is guaranteed to commit."),
  plain:t(
   "Два сотрудника могут свериться с одним расписанием. Каждый думает, что на смене останется другой, и оба уходят. Стабильная картинка сама по себе ещё не согласует решения. В строгом режиме одной попытке может понадобиться повтор.",
   "Екі қызметкер бір кестеге қарап, кезекшілікте екіншісі қалады деп ойлап, екеуі де кетіп қалуы мүмкін. Бірдей көрініс шешімдерді өздігінен үйлестірмейді. Қатаң режимде біреуіне әрекетін қайталау қажет болуы мүмкін.",
   "Two people check the rota, each decides the other will stay on duty, and both leave. A stable picture alone does not coordinate their decisions. A stricter level can require one to try again."),
  example:{diagram:true,code:"B: BEGIN ISOLATION LEVEL REPEATABLE READ;\nB: SELECT balance → 1000\nA: COMMIT\nB: SELECT balance → 1000",description:t(
   "B читает 1000 в Repeatable Read. A завершает перевод 300. До конца этого блока B при повторном обычном чтении видит 1000, если сам не менял строку. Но если B только выполнил BEGIN, а первый запрос отправил уже после фиксации A, он увидит 700.",
   "B сеансы Repeatable Read деңгейінде 1000 көрді. A сеансы 300 бірлік аударып, бекітті. B өзі жолды өзгертпесе, сол блокта оны жай сұраумен қайта оқығанда тағы 1000 көреді. Ал B тек BEGIN орындап, бірінші сұрауын A бекіткеннен кейін жіберсе, 700 көреді.",
   "B reads 1000 at Repeatable Read. A commits a transfer of 300. B’s next plain read within that block still sees 1000 unless B changed the row itself. If B only issued BEGIN and first queried after A committed, it sees 700 instead.")},
  mistake:t(
   "Repeatable Read не равен Serializable. Устойчивый снимок не исключает ошибку двух согласованных по отдельности решений.",
   "Repeatable Read пен Serializable бірдей емес. Тұрақты көрініс екі бөлек дұрыс шешімнің бірге қате болуына кедергі жасамайды.",
   "Repeatable Read is not Serializable. A stable snapshot does not prevent two individually reasonable decisions from conflicting."),
  sourceIds:["pg18-tx-isolation","pg-tx-primer"],
  taskIds:["pg-tx-snapshots"],
 },
 {
  id:'pg-tx-lesson-contention',
  title:t(
   "Ожидание или взаимоблокировка?",
   "Күту ме, әлде өзара бұғатталу ма?",
   "A wait or a deadlock?"),
  goal:t(
   "Распознай цикл ожидания и выбери безопасную границу повтора.",
   "Тұйық күтуді ажырат та, қай жерден қайталау керегін таңда.",
   "Recognize a wait cycle and choose where to restart."),
  theory:t(
   "При Read Committed второй UPDATE той же строки может ждать первого. Если первый зафиксировал изменение, второй заново проверит WHERE на обновлённой версии. Одностороннее ожидание не равно взаимоблокировке. Для неё нужен цикл: A держит 17 и ждёт 42, B держит 42 и ждёт 17. PostgreSQL обнаружит цикл и прервёт одну транзакцию. Заранее неизвестно какую. Единый порядок захвата снижает риск.",
   "Read Committed деңгейінде сол жолды өзгертетін екінші UPDATE біріншісін күтуі мүмкін. Біріншісі өзгерісті бекітсе, екіншісі жаңартылған жолда WHERE шартын қайта тексереді. Біржақты күту өзара бұғатталу емес. Тұйық тізбек қажет: A 17-ні ұстап, 42-ні күтеді, B 42-ні ұстап, 17-ні күтеді. PostgreSQL мұны анықтап, транзакциялардың бірін тоқтатады. Қайсысы екені алдын ала белгісіз. Бірыңғай бұғаттау реті тәуекелді азайтады.",
   "At Read Committed, a second UPDATE of the same row may wait for the first. If the first commits a change, the second checks WHERE again on the updated version. A one-way wait is not a deadlock. A cycle is: A holds 17 and waits for 42, while B holds 42 and waits for 17. PostgreSQL detects the cycle and aborts one transaction. Do not predict which one. Consistent lock ordering reduces the risk."),
  plain:t(
   "Одна очередь движется, когда первый освободит кассу. Если оба держат по кассе и каждому нужна чужая, уступить придётся одному. Чтобы не спорить о порядке, обе операции начинают с меньшего id.",
   "Алдыңғы адам кассаны босатса, кезек жылжиды. Екеуі екі кассаны ұстап, әрқайсысына екіншісінің кассасы қажет болса, біреуі жол беруі керек. Талас болмас үшін екеуі де кіші id-ден бастайды.",
   "A queue moves when the first customer leaves the till. If each customer holds one till and needs the other’s, someone has to give way. Agree to start with the smaller id."),
  example:{diagram:true,code:"1. A: FOR UPDATE (17)\n2. B: FOR UPDATE (42)\n3. A: → 42   A → B\n4. B: → 17   A → B → A",description:t(
   "Подтверждённая ошибка сериализации (40001) или взаимоблокировки (40P01) не означает «повтори только последний UPDATE». Заверши откат неудачной попытки. Если повтор допустим, ограничь число попыток и начни всю транзакцию заново, включая проверки. Недостаток средств не исправится техническим повтором.",
   "Сериализация қатесі (40001) немесе өзара бұғатталу (40P01) расталса, тек соңғы UPDATE командасын қайталама. Сәтсіз әрекеттің өзгерістерін кері қайтар. Қайталауға рұқсат етілсе, әрекет санын шектеп, барлық тексерумен бірге транзакцияны басынан баста. Қаражаттың жетіспеуі техникалық қайталаудан шешілмейді.",
   "A confirmed serialization failure (40001) or deadlock (40P01) does not mean “retry just the last UPDATE.” Finish rolling back the failed attempt. If retrying is appropriate, limit retries and restart the whole transaction, including all decisions. Technical retries do not fix insufficient funds.")},
  mistake:t(
   "На третьем шаге A уже ждёт, но цикла ещё нет. Он появляется лишь на четвёртом шаге, когда B запрашивает 17.",
   "Үшінші қадамда A күтіп тұр, бірақ тұйық тізбек әлі жоқ. Ол төртінші қадамда B 17-ні сұрағанда пайда болады.",
   "A is waiting at step three, but the cycle only forms at step four when B requests 17."),
  sourceIds:["pg18-tx-isolation","pg-tx-primer","pg18-tx-lock","pg18-tx-retry"],
  taskIds:["pg-tx-waiting","pg-tx-design"],
  question:quickChecks[3],
 },
];
