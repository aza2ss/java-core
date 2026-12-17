import {t,literal} from './ddl-data.mjs';

// The existing runtime uses original array indices as stable identifiers.
const question=(id,prompt,answer,why,options,feedback)=>({
 id,prompt:t(prompt),answer,why:t(why),options,feedback:feedback.map(t),
});

export const ddlQuick={
 2:question("pg-ddl-quick-2",
  "В name text NOT NULL можно сохранить ''? | name text NOT NULL бағанына '' жазуға бола ма? | Can name text NOT NULL store ''?",1,
  "Пустой текст имеет длину 0, но не является NULL. | Бос мәтіннің ұзындығы 0, бірақ ол NULL емес. | Empty text has length zero but is not NULL.",
  [
   t("Нет | Жоқ | No"),
   t("Да | Иә | Yes"),
   t("Только с DEFAULT | Тек DEFAULT болса | Only with a DEFAULT"),
  ],[
   "Запрещён именно NULL. | Тек NULL қабылданбайды. | Only NULL is excluded.",
   "Строка есть. | Жол бар. | There is a string.",
   "Значение уже указано. | Мән берілген. | A value was supplied.",
  ]),
 3:question("pg-ddl-quick-3",
  "Действует UNIQUE (room, seat). Уже есть (A,1). Можно добавить (A,2)? | UNIQUE (room, seat) берілген. (A,1) бар. (A,2) жұбын қосуға бола ма? | UNIQUE (room, seat) applies. With (A,1) present, can you add (A,2)?",0,
  "Правило сравнивает всю пару: второе место в том же зале не повторяет первое. | Ереже жұпты тұтас салыстырады: сол залдағы екінші орын біріншіні қайталамайды. | The rule compares whole pairs. Seat 2 in the same room is not seat 1.",
  [
   t("Да | Иә | Yes"),
   t("Нет, совпадает зал | Жоқ, зал бірдей | No, same room"),
   t("Нет, нужен другой зал и другое место | Жоқ, зал да, орын да өзгеруі керек | No, both values must change"),
  ],[
   "Пара другая. | Жұп басқа. | The pair differs.",
   "Нет отдельного UNIQUE (room). | Бөлек UNIQUE (room) жоқ. | There is no separate UNIQUE (room).",
   "Достаточно одного отличия. | Бір айырмашылық жеткілікті. | One difference is enough.",
  ]),
 5:question("pg-ddl-quick-5",
  "У n только CHECK (n > 0). Пройдёт ли строка, если значение n — NULL? | n үшін тек CHECK (n > 0) бар. n мәні NULL болса, жол өте ме? | The only rule is CHECK (n > 0). Does a row with NULL in n pass?",1,
  "Сравнение даёт UNKNOWN. CHECK отклоняет FALSE, а не UNKNOWN. | Салыстыру нәтижесі UNKNOWN. CHECK тек FALSE нәтижесін өткізбейді. | The comparison is UNKNOWN. CHECK rejects FALSE, not UNKNOWN.",
  [
   t("Нет | Жоқ | No"),
   t("Да | Иә | Yes"),
   t("NULL заменится нулём | NULL орнына нөл қойылады | NULL becomes zero"),
  ],[
   "Здесь нет NOT NULL. | Мұнда NOT NULL жоқ. | There is no NOT NULL.",
   "Проверка не дала FALSE. | Нәтиже FALSE емес. | The check did not return FALSE.",
   "Сравнение не заменяет значение. | Салыстыру мәнді ауыстырмайды. | A comparison does not replace data.",
  ]),
 7:question("pg-ddl-quick-7",
  "При ON UPDATE CASCADE изменили name, а ключ id оставили прежним. Что со ссылкой customer_id? | ON UPDATE CASCADE бар. name өзгерді, ал id кілті өзгермеді. customer_id сілтемесіне не болады? | With ON UPDATE CASCADE, name changes but the referenced id stays the same. What happens to customer_id?",2,
  "Действие относится к изменению ключа, а не имени. | Әрекет атқа емес, кілт өзгерісіне қатысты. | The action concerns a key change, not a name change.",
  [
   t("Станет NULL | NULL болады | Becomes NULL"),
   t("Получит новое имя | Жаңа ат жазылады | Takes the new name"),
   t("Не изменится | Өзгермейді | Unchanged"),
  ],[
   "Связь не потеряна. | Байланыс үзілген жоқ. | The link still exists.",
   "Ссылка хранит номер. | Сілтемеде нөмір бар. | The link stores a number.",
   "Номер тот же. | Нөмір бұрынғыдай. | The number stayed the same.",
  ]),
};

export const ddlCheckpoint=[
 question("pg-ddl-exam-01",
  "В базе alpha создали beta. Где будет создана таблица training.cards без смены подключения, если схема доступна в обеих базах? | alpha дерекқорында beta құрылды. Екеуінде де схема қолжетімді болса, қосылымды өзгертпей training.cards кестесі қайда құрылады? | While connected to alpha you create beta. The schema is accessible in both. Without reconnecting, where does training.cards go?",1,
  "CREATE DATABASE не меняет подключение. training указывает схему только в текущей базе alpha. | CREATE DATABASE қосылымды өзгертпейді. training ағымдағы alpha дерекқорындағы схеманы ғана көрсетеді. | CREATE DATABASE does not switch connections. training identifies a schema only in the current database, alpha.",
  [
   literal("beta"),
   literal("alpha"),
   t("В обеих | Екеуінде де | Both"),
  ],[
   "Создание базы не выбирает её. | Дерекқорды құру оны таңдамайды. | Creation does not select the new database.",
   "Подключение осталось прежним. | Қосылым бұрынғыдай. | The connection stayed put.",
   "Команда действует в одной базе. | Команда бір дерекқорда орындалады. | The command targets one database.",
  ]),
 question("pg-ddl-exam-02",
  "Что запрещает title text NOT NULL? | title text NOT NULL нені қабылдамайды? | What does title text NOT NULL reject?",2,
  "'' и 'NULL' — строки. Только NULL без кавычек означает отсутствие значения. | '' мен 'NULL' мәтіндік жолдар. Тек тырнақшасыз NULL мәннің жоқ екенін білдіреді. | Both '' and 'NULL' are strings. Only unquoted NULL means a missing value.",
  [
   literal("''"),
   literal("'NULL'"),
   literal("NULL"),
  ],[
   "Пустой текст всё же значение. | Бос мәтін де мән. | Empty text is still a value.",
   "В кавычках это слово. | Тырнақша ішінде бұл сөз. | Quoting turns this into a word.",
   "Значение отсутствует. | Мән жоқ. | The value is absent.",
  ]),
 question("pg-ddl-exam-03",
  "У двух строк разные id, у обеих значение email — NULL. Действует только обычный UNIQUE на email. Что произойдёт? | Екі id әртүрлі, екі email де NULL. email үшін тек әдепкі UNIQUE бар. Не болады? | Two distinct IDs, both emails NULL. Only ordinary UNIQUE applies to email. What happens?",0,
  "UNIQUE не делает адрес обязательным и по умолчанию не считает два NULL дублями. | UNIQUE поштаны міндетті етпейді және әдепкіде екі NULL мәнін қайталану деп санамайды. | UNIQUE does not require an email or treat two NULLs as duplicates by default.",
  [
   t("Обе строки допустимы | Екі жол да өтеді | Both pass"),
   t("Только первая | Тек біріншісі | First only"),
   t("Ни одна | Ешқайсысы | Neither"),
  ],[
   "Значения ключа различаются. | Кілт мәндері бөлек. | The keys are distinct.",
   "Вторая строка не повторяет указанный адрес. | Екінші жолда көрсетілген мекенжай қайталанбайды. | The second row repeats no supplied address.",
   "Обязательность не задана. | Міндеттілік берілмеген. | Email is not required.",
  ]),
 question("pg-ddl-exam-04",
  "Номер создаётся автоматически, ручной номер при обычном добавлении допустим, дубли исключены. Что выбрать? | Нөмір автоматты беріледі, әдеттегі қосу кезінде қолмен де беруге болады, қайталануға болмайды. Қайсысын таңдайсың? | Generate numbers, allow ordinary manual assignment and prevent duplicates. Which definition fits?",1,
  "ALWAYS защищает от обычной ручной подстановки. BY DEFAULT разрешает её, но без ключа или UNIQUE дубли не исключены. | ALWAYS әдеттегі қолмен енгізуге жол бермейді. BY DEFAULT рұқсат етеді, бірақ кілт немесе UNIQUE жоқ болса, мән қайталануы мүмкін. | ALWAYS blocks ordinary manual entry. BY DEFAULT allows it, but without a key or UNIQUE it does not rule out duplicates.",
  [
   literal("bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY"),
   literal("bigint GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY"),
   literal("bigint GENERATED BY DEFAULT AS IDENTITY"),
  ],[
   "Ручной ввод здесь запрещён. | Мұнда қолмен енгізуге болмайды. | Manual entry is blocked.",
   "Генератор и ключ дополняют друг друга. | Генератор мен кілт бірін-бірі толықтырады. | The generator and key complement each other.",
   "Введённый вручную номер может повториться. | Қолмен енгізілген нөмір қайталануы мүмкін. | A supplied ID could repeat.",
  ]),
 question("pg-ddl-exam-05",
  "fee integer DEFAULT 5 CHECK (fee >= 0). Какие значения сохранятся при пропуске fee и при явном NULL соответственно? | fee integer DEFAULT 5 CHECK (fee >= 0). fee көрсетілмесе және NULL тікелей берілсе, ретімен қандай мәндер сақталады? | fee integer DEFAULT 5 CHECK (fee >= 0). What is stored for omission and explicit NULL respectively?",2,
  "DEFAULT не заменяет явный NULL. CHECK получает UNKNOWN, а NOT NULL тут нет. | DEFAULT берілген NULL мәнін алмастырмайды. CHECK нәтижесі UNKNOWN, NOT NULL қойылмаған. | DEFAULT does not replace explicit NULL. CHECK sees UNKNOWN and there is no NOT NULL.",
  [
   literal("5, 5"),
   t("5, ошибка | 5, қате | 5, error"),
   literal("5, NULL"),
  ],[
   "Второй строке явно передан NULL. | Екінші жолда NULL берілген. | The second row explicitly supplied NULL.",
   "Проверка не дала FALSE. | Нәтиже FALSE емес. | The check did not return FALSE.",
   "Только первая строка использует DEFAULT. | Тек бірінші жолда DEFAULT қолданылады. | Only the first row uses DEFAULT.",
  ]),
 question("pg-ddl-exam-06",
  "Почему пропуск n не проходит при n integer DEFAULT 0 CHECK (n > 0)? | n integer DEFAULT 0 CHECK (n > 0) кезінде n көрсетілмесе, неге қате шығады? | Why does omitting n fail for n integer DEFAULT 0 CHECK (n > 0)?",0,
  "Ноль — целое число. Эти правила совместимы, но и подставленный ноль должен пройти проверку. | Нөл бүтін сан. Ережелерді бірге қолдануға болады, бірақ әдепкі нөл де тексеруден өтуі тиіс. | Zero is an integer. The two rules can coexist, but the supplied default must pass the check too.",
  [
   t("0 > 0 ложно | 0 > 0 жалған | 0 > 0 is false"),
   t("0 это NULL | 0 дегеніміз NULL | 0 is NULL"),
   t("DEFAULT несовместим с CHECK | DEFAULT пен CHECK үйлеспейді | DEFAULT conflicts with CHECK syntax"),
  ],[
   "Строгая граница исключает ноль. | Қатаң шек нөлді қамтымайды. | A strict boundary excludes zero.",
   "Отсутствие и ноль различны. | Мәннің жоқтығы мен нөл екі түрлі. | Missing and zero are different.",
   "Например, DEFAULT 1 подошёл бы. | Мысалы, DEFAULT 1 жарар еді. | For example, DEFAULT 1 would work.",
  ]),
 question("pg-ddl-exam-07",
  "У каждого заказа один существующий клиент. Клиент может иметь много заказов. Как описать orders.customer_id, если customers.id — первичный ключ? | Әр тапсырыс бар клиентке тиесілі. Бір клиентте бірнеше тапсырыс болуы мүмкін. customers.id бастапқы кілт болса, orders.customer_id қалай анықталады? | Each order needs one existing customer. A customer may have many orders. Given customers.id as primary key, how should orders.customer_id be defined?",1,
  "Одна ссылка допускает NULL, UNIQUE запретит второй заказ. Нужна обязательная, но повторяемая ссылка. | Жай сілтеме NULL қабылдайды, UNIQUE екінші тапсырысты өткізбейді. Міндетті, бірақ қайталанатын сілтеме керек. | A bare reference allows NULL. UNIQUE blocks the second order. The link must be required but repeatable.",
  [
   literal("bigint REFERENCES customers(id)"),
   literal("bigint NOT NULL REFERENCES customers(id)"),
   literal("bigint NOT NULL UNIQUE REFERENCES customers(id)"),
  ],[
   "Заказ без владельца был бы допустим. | Иесіз тапсырыс өтіп кетеді. | An ownerless order could pass.",
   "Владелец есть, повтор ссылки разрешён. | Иесі бар, сілтеме қайталана алады. | The owner exists and the link can repeat.",
   "Один клиент смог бы заказать только раз. | Клиент тек бір рет тапсырыс бере алар еді. | Each customer could order only once.",
  ]),
 question("pg-ddl-exam-08",
  "Дочерняя строка ссылается на обычный ключ 7 (не GENERATED ALWAYS). У связи ON DELETE RESTRICT ON UPDATE CASCADE. Ключ родителя меняют на свободный 9. Что произойдёт? | Еншілес жол 7 деген кәдімгі кілтке сілтейді (GENERATED ALWAYS емес). Байланыста ON DELETE RESTRICT ON UPDATE CASCADE бар. Ата-аналық кілтті бос тұрған 9-ға өзгертсе, не болады? | A child references ordinary key 7 (not GENERATED ALWAYS) with ON DELETE RESTRICT ON UPDATE CASCADE. The parent key changes to unused 9. What happens?",2,
  "Изменился ключ, не удалена строка. ON UPDATE CASCADE копирует новый ключ в ссылку. | Жол жойылған жоқ, кілт өзгерді. ON UPDATE CASCADE жаңа кілтті сілтемеге көшіреді. | The key changed; the row was not removed. ON UPDATE CASCADE copies the new key into the link.",
  [
   t("Ссылка остаётся 7 | Сілтеме 7 болып қалады | Link stays 7"),
   t("Дочерняя строка исчезает | Еншілес жол жойылады | Child disappears"),
   t("Ссылка становится 9 | Сілтеме 9 болады | Link becomes 9"),
  ],[
   "Ключа 7 больше нет. | 7 кілті енді жоқ. | Key 7 no longer exists.",
   "Удаления родителя не было. | Ата-аналық жол жойылған жоқ. | The parent was not deleted.",
   "Родитель тот же, номер новый. | Ата-аналық жол сол, нөмір жаңа. | Same parent, new number.",
  ]),
 question("pg-ddl-exam-09",
  "В старой строке значение status — NULL. Установили DEFAULT 'open', затем пробуют SET NOT NULL. Результат? | Бұрынғы жолда status мәні NULL. DEFAULT 'open' беріп, содан кейін SET NOT NULL қолданса, не болады? | An existing row has NULL in status. Set DEFAULT 'open', then try SET NOT NULL. What happens?",0,
  "Смена DEFAULT не меняет и не удаляет старые строки. NULL по-прежнему мешает установить ограничение. | DEFAULT өзгерісі ескі жолды өзгертпейді де, жоймайды да. NULL шектеу орнатуға әлі кедергі. | Changing DEFAULT neither updates nor deletes existing rows. The NULL still prevents the constraint.",
  [
   t("SET NOT NULL не проходит | SET NOT NULL өтпейді | SET NOT NULL fails"),
   t("NULL стал 'open' | NULL 'open' болды | NULL became 'open'"),
   t("Старая строка удалена | Ескі жол жойылды | Old row deleted"),
  ],[
   "Остался пропуск. | Мән әлі жоқ. | A missing value remains.",
   "DEFAULT работает для будущих строк. | DEFAULT кейінгі жолдарға қолданылады. | The default applies to future rows.",
   "Ни одно правило не удаляет запись. | Ешбір ереже жазбаны жоймайды. | Neither rule removes the record.",
  ]),
 question("pg-ddl-exam-10",
  "Внешний ключ другой таблицы ссылается на пустую таблицу. Что произойдёт с обычным DROP TABLE без CASCADE? | Басқа кестенің сыртқы кілті бос кестеге сілтейді. CASCADE жоқ кәдімгі DROP TABLE нәтижесі қандай? | Another table has a foreign key referencing an empty table. What happens with ordinary DROP TABLE without CASCADE?",1,
  "Штатный RESTRICT учитывает само ограничение, даже без строк. Здесь CASCADE убрал бы внешний ключ у второй таблицы, а не саму вторую таблицу. | Әдепкі RESTRICT жолдар болмаса да шектеуді ескереді. Мұнда CASCADE екінші кестені емес, оның сыртқы кілтін алып тастар еді. | The default RESTRICT sees the constraint even without rows. Here CASCADE would remove the foreign key on the other table, not that table itself.",
  [
   t("Удалятся обе | Екеуі де жойылады | Both disappear"),
   t("Отказ из-за зависимости | Тәуелділікке байланысты өтпейді | Blocked by dependency"),
   t("Удалится только пустая | Тек бос кесте жойылады | Only the empty one disappears"),
  ],[
   "Вторая таблица не удаляется автоматически. | Екінші кесте автоматты түрде жойылмайды. | The other table does not disappear automatically.",
   "Есть входящая ссылка на таблицу. | Кестеге сырттан сілтеме бар. | Another table references this one.",
   "Количество строк не снимает зависимость. | Жол саны тәуелділікті жоймайды. | Row count does not remove the dependency.",
  ]),
];
