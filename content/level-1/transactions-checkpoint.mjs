import {t} from './transactions-data.mjs';

// Original indices are stable IDs in this course. Shuffle only the display order.
const correct=t('Верно.','Дұрыс.','Correct.');
const question=(id,prompt,answer,why,options,feedback)=>({id,prompt,answer,why,options,feedback});

export const quickChecks=[
 question('pg-tx-quick-total',t(
   "Оба остатка прежние и T1 не появилась. Доказан успех?",
   "Екі қалдық өзгеріссіз, T1 жоқ. Аударым сәтті өтті ме?",
   "Balances are unchanged and T1 is absent. Does this prove success?"),1,t(
   "Нет: сумма сохранилась, а перевод не состоялся.",
   "Жоқ: қосынды өзгермеді, бірақ аударым орындалмады.",
   "No. The total survived without a transfer."),
  [t(
   "Да",
   "Иә",
   "Yes"),t(
   "Нет",
   "Жоқ",
   "No")], [t(
   "Проверь не только сумму, но и движение денег.",
   "Қосындыны ғана емес, ақшаның қозғалысын да тексер.",
   "Check the movement, not just the total."),correct]),
 question('pg-tx-quick-empty',t(
   "Остаток 300, снимаем 300. Сколько строк вернётся?",
   "Қалдық 300, 300 шегереміз. Неше жол қайтады?",
   "Balance 300, debit 300. How many rows come back?"),1,t(
   "Одна. Нулевой остаток в строке не равен нулю строк.",
   "Бір жол. Жолдағы нөлдік қалдық пен нөл жол бірдей емес.",
   "One. A row containing a zero balance is not zero rows."),
  [t("0"),t("1"),t("2")], [t("300 ≥ 300"),correct,t(
   "Один id уникален.",
   "id бірегей.",
   "The id is unique.")]),
 question('pg-tx-quick-release',t(
   "После RELEASE можно отменить всё?",
   "RELEASE командасынан кейін бәрін кері қайтаруға бола ма?",
   "Can we still undo everything after RELEASE?"),0,t(
   "Да, до COMMIT. Удалена точка, а не возможность полного отката.",
   "Иә, COMMIT орындалғанға дейін. Нүкте жойылды, бірақ толық кері қайтаруға болады.",
   "Yes, before COMMIT. We removed a marker, not the ability to roll back the block."),
  [t(
   "Да",
   "Иә",
   "Yes"),t(
   "Нет",
   "Жоқ",
   "No")], [correct,t("RELEASE ≠ COMMIT")]),
 question('pg-tx-quick-cycle',t(
   "B ждёт A. A никого не ждёт. Это цикл?",
   "B сеансы A-ны күтуде. A ешкімді күтпейді. Бұл тұйық тізбек пе?",
   "B waits for A; A is not waiting. A cycle?"),1,t(
   "Нет. Освободи блокировку A завершением его операции.",
   "Жоқ. A операциясын аяқтап, бұғаттауды босат.",
   "No. Finishing A’s transaction releases its lock."),
  [t(
   "Да",
   "Иә",
   "Yes"),t(
   "Нет",
   "Жоқ",
   "No")], [t(
   "Чтобы замкнуть цикл, нужен обратный путь ожидания.",
   "Тізбектің тұйықталуы үшін кері бағытта да күту керек.",
   "A cycle needs a path back."),correct]),
];

export const transactionCheckpoint=[
 question('pg-tx-exam-autocommit',t(
   "Автофиксация включена, общего блока нет. Три команды отправлены отдельно. Первые две успешны, третья завершилась ошибкой. Почему ROLLBACK не отменил первые две?",
   "Автоматты бекіту қосулы, ортақ блок жоқ. Үш команда бөлек жіберілді. Алғашқы екеуі орындалды, үшіншісі қате берді. Неге ROLLBACK алғашқы екеуін қайтармады?",
   "Autocommit is on, with no explicit block. Three statements were sent separately. The first two succeeded, the last failed. Why did ROLLBACK not undo the first two?"),1,t(
   "Откат относится к текущей транзакции. Открой общий блок до первой записи.",
   "Кері қайтару ағымдағы транзакцияға қатысты. Алғашқы өзгеріске дейін ортақ блок аш.",
   "Rollback acts on the current transaction. Start a shared block before the first write."),
  [t(
   "UPDATE нельзя отменить.",
   "UPDATE кері қайтарылмайды.",
   "UPDATE cannot be rolled back."),t(
   "Первые два уже зафиксированы по отдельности.",
   "Алғашқы екеуі бөлек бекітіліп қойған.",
   "The first two already committed individually."),t(
   "У транзакции лимит в две команды.",
   "Транзакцияға екі команда ғана сыяды.",
   "Transactions are limited to two statements.")],
  [t(
   "UPDATE можно отменить в незавершённом блоке.",
   "UPDATE әрекетін аяқталмаған блокта кері қайтаруға болады.",
   "An uncommitted UPDATE can be rolled back."),correct,t(
   "Длина блока здесь не ограничена двумя командами.",
   "Блок екі командамен шектелмейді.",
   "A block is not limited to two statements.")]),
 question('pg-tx-exam-invariant',t(
   "При заказе на 60 перевели 50, история тоже на 50. Все три шага записались вместе. Какое правило не обеспечили?",
   "60 сұралды, бірақ 50 аударылып, тарихта да 50 жазылды. Үш қадам бірге бекітілді. Қай талап сақталмады?",
   "A request for 60 moved and logged 50. The three steps committed together. What was not enforced?"),2,t(
   "Все шаги могли зафиксироваться атомарно, но бизнес-правило суммы нарушено.",
   "Барлық қадам бірге бекітілсе де, сома ережесі бұзылды.",
   "The steps can commit atomically while violating the amount rule."),
  [t(
   "Атомарность.",
   "Атомарлық.",
   "Atomicity."),t(
   "Долговечность.",
   "Тұрақтылық.",
   "Durability."),t(
   "Согласованность с суммой заявки.",
   "Соманың сұрауға сәйкестігі.",
   "Consistency with the requested amount.")],
  [t(
   "Три изменения уже зафиксированы вместе.",
   "Үш өзгеріс бірге бекітілді.",
   "All three changes already committed together."),t(
   "Здесь нет потери данных после сбоя.",
   "Мұнда ақаудан дерек жоғалған жоқ.",
   "No crash lost the data here."),correct]),
 question('pg-tx-exam-returned-row',t(
   "Со счёта 8 с остатком 65 списываем 60. При каком результате RETURNING id, balance можно перейти к зачислению?",
   "8-шотта 65 бар. 60 шегергеннен кейін RETURNING id, balance нәтижесінің қайсысымен алушыға ақша қосуға болады?",
   "Account 8 starts at 65. After a debit of 60, which RETURNING id, balance result permits proceeding to the credit?"),0,t(
   "Первая колонка должна идентифицировать отправителя, вторая показать 65 − 60.",
   "Бірінші баған жіберушіні, екіншісі 65 − 60 нәтижесін көрсетеді.",
   "The first column identifies the source; the second must show 65 − 60."),
  [t(
   "Одна строка (8, 5)",
   "Бір жол (8, 5)",
   "One row (8, 5)"),t(
   "Нет строк",
   "Жол жоқ",
   "No rows"),t(
   "Одна строка (5, 8)",
   "Бір жол (5, 8)",
   "One row (5, 8)")],
  [correct,t(
   "Пустой результат не подтверждает списание.",
   "Бос нәтиже шегерілгенін растамайды.",
   "An empty result does not confirm a debit."),t(
   "Не перепутай номер счёта с остатком.",
   "Шот нөмірі мен қалдықтың орнын ауыстырма.",
   "Check the column order.")]),
 question('pg-tx-exam-zero',t(
   "Условие id = 8 AND balance >= 60 дало UPDATE 0. Что известно наверняка?",
   "id = 8 AND balance >= 60 шарты UPDATE 0 берді. Нені нақты білеміз?",
   "The guard id = 8 AND balance >= 60 returned UPDATE 0. What is certain?"),2,t(
   "Даже существующий счёт с остатком 59 даст тот же результат.",
   "Қалдығы 59 болатын бар шот та дәл солай жауап береді.",
   "An existing account with a balance of 59 yields the same result."),
  [t(
   "Счёта 8 нет.",
   "8-шот жоқ.",
   "Account 8 is missing."),t(
   "На счёте ровно 0.",
   "Шотта дәл 0 бар.",
   "Its balance is exactly 0."),t(
   "Списания не было. Причина не установлена.",
   "Шегеру болмады. Себебі белгісіз.",
   "No debit occurred. The cause is not established.")],
  [t(
   "Есть ещё условие на остаток.",
   "Қалдыққа да шарт бар.",
   "The filter also tests the balance."),t(
   "Запрос не сообщил остаток.",
   "Сұрау қалдықты бермеді.",
   "No balance was returned."),correct]),
 question('pg-tx-exam-skipped',t(
   "Два изменения уже прошли в одном блоке, а добавление истории пропущено из-за ON CONFLICT DO NOTHING. Новых строк нет. Как поступить?",
   "Бір блокта екі өзгеріс жасалды, бірақ ON CONFLICT DO NOTHING себебінен тарихқа жол қосылмады. Не істейміз?",
   "Both balances changed in a block, but ON CONFLICT DO NOTHING skipped the history insert. No row was added. What next?"),1,t(
   "Отсутствие ошибки не подтверждает создание обязательной записи. Двойное списание недопустимо.",
   "Қатенің болмауы міндетті жазбаның қосылғанын дәлелдемейді. Екі рет шегеруге болмайды.",
   "Lack of an exception does not prove insertion. Avoid a second debit."),
  [t(
   "COMMIT, раз нет исключения.",
   "Қате болмады, COMMIT жасау.",
   "Commit because there was no exception."),t(
   "Отменить текущий блок и сверить ранее сохранённый запрос.",
   "Осы блокты кері қайтарып, бұрынғы сұрауды салыстыру.",
   "Roll back this block and reconcile the existing request."),t(
   "Поменять номер и снова списать.",
   "Нөмірді өзгертіп, қайта шегеру.",
   "Change the ID and debit again.")],
  [t(
   "Так можно сохранить перевод без новой записи.",
   "Аударым жаңа жазбасыз бекітілуі мүмкін.",
   "That could commit the transfer without a new record."),correct,t(
   "Новый номер не свяжет повтор с исходным запросом.",
   "Жаңа нөмір қайталауды бастапқы сұраумен байланыстырмайды.",
   "A new ID makes this look like a different request.")]),
 question('pg-tx-exam-markers',t(
   "В открытом блоке: SAVEPOINT p; SAVEPOINT q; ROLLBACK TO p; Какая точка доступна?",
   "Ашық блокта SAVEPOINT p; SAVEPOINT q; ROLLBACK TO p; орындалды. Қай нүкте қалды?",
   "In an open block: SAVEPOINT p; SAVEPOINT q; ROLLBACK TO p; Which point remains?"),0,t(
   "Выбранная точка сохраняется, созданная позднее q удаляется. Фиксации ещё не было.",
   "Таңдалған нүкте қалады, кейінгі q жойылады. Бекіту әлі болған жоқ.",
   "The named point remains, the later q disappears, and nothing has committed yet."),
  [t("p"),t("q"),t("p + q")],
  [correct,t(
   "q появилась после p.",
   "q нүктесі p-ден кейін жасалды.",
   "q came after p."),t(
   "Откат к p затрагивает и более поздние точки.",
   "p-ге оралу кейінгі нүктелерге де әсер етеді.",
   "Later markers are affected too.")]),
 question('pg-tx-exam-dirty',t(
   "A меняет строку, не фиксирует. B выполняет обычный SELECT в Read Uncommitted. Других препятствий нет. Что увидит B в PostgreSQL?",
   "A жолды өзгертіп, әлі бекітпеді. B Read Uncommitted деңгейінде жай SELECT жасады. Басқа кедергі жоқ. PostgreSQL ішінде B нені көреді?",
   "A changes a row without committing. B issues a plain SELECT at Read Uncommitted with no other blockers. What does B see in PostgreSQL?"),2,t(
   "Здесь Read Uncommitted ведёт себя как Read Committed. Блокировка данной строки не мешает обычному чтению старой версии.",
   "Мұнда Read Uncommitted режимі Read Committed сияқты. Жол бұғатталса да, ескі нұсқаны жай сұраумен оқуға болады.",
   "PostgreSQL treats Read Uncommitted as Read Committed. A row lock alone does not prevent plain reads of the old version."),
  [t(
   "Новую незавершённую версию.",
   "Бекітілмеген жаңа нұсқаны.",
   "The uncommitted version."),t(
   "Запрос обязательно ждёт A.",
   "Сұрау міндетті түрде A-ны күтеді.",
   "It must wait for A."),t(
   "Последнюю видимую зафиксированную версию.",
   "Көрінетін соңғы бекітілген нұсқаны.",
   "The latest visible committed version.")],
  [t(
   "В PostgreSQL нельзя прочитать чужое незавершённое изменение.",
   "PostgreSQL-де өзге сеанстың бекітілмеген өзгерісін оқи алмайсың.",
   "PostgreSQL will not expose an uncommitted change from another session."),t(
   "У B нет FOR UPDATE.",
   "B сеансында FOR UPDATE жоқ.",
   "B did not request FOR UPDATE."),correct]),
 question('pg-tx-exam-snapshot',t(
   "B выполняет только BEGIN ISOLATION LEVEL REPEATABLE READ. A меняет остаток 100 на 90 и фиксирует. Только теперь B впервые читает остаток. Что увидит B?",
   "B тек BEGIN ISOLATION LEVEL REPEATABLE READ орындайды. A қалдықты 100-ден 90-ға өзгертіп, бекітеді. Енді ғана B қалдықты алғаш рет оқиды. Не көреді?",
   "B issues only BEGIN ISOLATION LEVEL REPEATABLE READ. A changes 100 to 90 and commits. B now reads the balance for the first time. What does B see?"),1,t(
   "BEGIN не создал снимок. Первая команда чтения началась после фиксации.",
   "BEGIN көрініс жасаған жоқ. Бірінші оқу бекітуден кейін басталды.",
   "BEGIN did not establish the snapshot. The first read started after the commit."),
  [t("100"),t("90"),t(
   "Ошибка при любом чтении.",
   "Әр оқуда қате шығады.",
   "Every read fails.")],
  [t(
   "Не привязывай снимок к началу блока.",
   "Көріністі блоктың басына байлама.",
   "Do not anchor the snapshot to the start of the block."),correct,t(
   "Это обычное чтение без конфликта записи.",
   "Бұл жазу қайшылығы жоқ жай оқу.",
   "This is a plain read, not a write conflict.")]),
 question('pg-tx-exam-phantom',t(
   "В одной транзакции B повторяет запрос с условием balance > 50. Появился дополнительный счёт, который между чтениями добавил и зафиксировал A. Что произошло?",
   "B бір транзакцияда balance > 50 шарты бар сұрауды қайталайды. Екі оқу арасында A қосып, бекіткен жаңа шот пайда болды. Бұл не?",
   "Within the same transaction, B repeats a query for balance > 50. An extra account appears, inserted and committed by A between reads. What occurred?"),0,t(
   "Изменился набор строк. Это возможно при Read Committed, но не на одном снимке PostgreSQL Repeatable Read при описанных условиях.",
   "Жолдар жиыны өзгерді. Сипатталған жағдайда бұл Read Committed деңгейінде мүмкін, PostgreSQL Repeatable Read бір көрінісінде мүмкін емес.",
   "The matching set changed. That can happen at Read Committed but not on a single PostgreSQL Repeatable Read snapshot under these conditions."),
  [t(
   "Фантомное чтение.",
   "Фантомдық оқу.",
   "A phantom read."),t(
   "Грязное чтение.",
   "Лас оқу.",
   "A dirty read."),t(
   "Взаимоблокировка.",
   "Өзара бұғатталу.",
   "A deadlock.")],
  [correct,t(
   "A уже зафиксировал добавление.",
   "A жаңа жолды бекітіп қойды.",
   "A already committed the insert."),t(
   "Нет цикла ожидания.",
   "Тұйық күту жоқ.",
   "No wait cycle occurred.")]),
 question('pg-tx-exam-order',t(
   "Два встречных перевода 5 → 9 и 9 → 5. Как снизить риск взаимоблокировки?",
   "Қарама-қарсы 5 → 9 және 9 → 5 аударымдары бар. Өзара бұғатталу қаупін қалай азайтамыз?",
   "Two opposite transfers, 5 → 9 and 9 → 5. What reduces deadlock risk?"),2,t(
   "Одинаковый порядок не даёт этим двум блокировкам образовать встречный цикл. Направление сумм разное.",
   "Ортақ рет осы екі бұғаттаудан тұйық тізбек пайда болуына жол бермейді. Ақша бағыты әртүрлі.",
   "The shared order avoids this particular two-lock cycle without changing transfer direction."),
  [t(
   "Каждый сначала блокирует свой счёт отправителя.",
   "Әрқайсысы алдымен өз жіберушісінің шотын бұғаттайды.",
   "Each locks its sender first."),t(
   "Сначала зафиксировать оба списания.",
   "Алдымен екі шегеруді бекіту.",
   "Commit both debits first."),t(
   "Оба блокируют 5, затем 9.",
   "Екеуі де 5-ті, содан кейін 9-ды бұғаттайды.",
   "Both lock 5, then 9.")],
  [t(
   "Отправители разные: порядок получится встречным.",
   "Жіберушілер әртүрлі, рет қарама-қарсы болады.",
   "Different senders lead to opposite orders."),t(
   "Отдельная фиксация разрывает перевод.",
   "Бөлек бекіту аударымды бөліп жібереді.",
   "Separate commits split the transfer."),correct]),
 question('pg-tx-exam-retry',t(
   "При Serializable подтверждена ошибка 40001. Как повторить операцию?",
   "Serializable режимінде 40001 қатесі расталды. Операцияны қалай қайта орындаймыз?",
   "A Serializable attempt is confirmed to have failed with 40001. How should a retry work?"),1,t(
   "Ранее прочитанные данные могли устареть. Нужна новая ограниченная попытка всей операции, а не её хвоста.",
   "Алдыңғы деректер ескіруі мүмкін. Тек соңғы бөлікті емес, бүкіл операцияны қайта орындау керек. Қайталау саны шектеулі болсын.",
   "Earlier reads may be stale. Retry the whole operation within a limit, not just the tail."),
  [t(
   "Повторить только COMMIT.",
   "Тек COMMIT қайталау.",
   "Repeat just COMMIT."),t(
   "Начать новую транзакцию с повторной проверкой условий и расчётов.",
   "Шарттар мен есептеулерді қайта тексеріп, жаңа транзакция бастау.",
   "Start a fresh transaction, repeating the decisions and calculations."),t(
   "Повторить только запись истории.",
   "Тек тарихқа жазуды қайталау.",
   "Repeat the history insert alone.")],
  [t(
   "Неудачную транзакцию нельзя оживить повтором COMMIT.",
   "COMMIT қайталау сәтсіз транзакцияны қалпына келтірмейді.",
   "Reissuing COMMIT cannot revive a failed transaction."),correct,t(
   "Одна запись истории не перенесёт сумму.",
   "Тарихқа жазу ғана соманы аудармайды.",
   "A history entry alone cannot transfer the amount.")]),
 question('pg-tx-exam-durability',t(
   "Сервер подтвердил синхронную фиксацию в постоянной таблице, затем перезапустился после сбоя. Какое свойство отвечает за сохранение результата?",
   "Сервер тұрақты кестеге синхронды бекітуді растады, содан кейін істен шығып, қайта іске қосылды. Нәтиженің сақталуына қай қасиет жауап береді?",
   "The server acknowledged synchronous commit to a permanent table, then restarted after a crash. Which property covers preserving the result?"),0,t(
   "Подтверждённая запись должна пережить такой сбой. Это не защита от последующего удаления данных или потери носителя.",
   "Расталған жазба мұндай істен шығудан кейін сақталуы тиіс. Бұл деректі кейін жоюдан немесе дискті жоғалтудан қорғамайды.",
   "The confirmed record should survive this crash. That does not protect against later deletion or losing the disk."),
  [t(
   "Долговечность.",
   "Тұрақтылық.",
   "Durability."),t(
   "Изоляция.",
   "Оқшаулау.",
   "Isolation."),t(
   "Атомарность.",
   "Атомарлық.",
   "Atomicity.")],
  [correct,t(
   "Изоляция регулирует видимость при совместной работе.",
   "Оқшаулау қатар жұмыс істегенде деректің көрінуін реттейді.",
   "Isolation concerns what concurrent sessions observe."),t(
   "Атомарность связывает шаги в одно целое.",
   "Атомарлық қадамдарды біртұтас етеді.",
   "Atomicity binds the steps together.")]),
];
