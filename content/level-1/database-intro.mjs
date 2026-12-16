// Original course content. SQL is PostgreSQL 18; the demo fixture is fictional.
const t=text=>{
 const rows=text.split('\n\n').map(paragraph=>paragraph.split(' | '));
 if(rows.some(row=>row.length!==3||row.some(value=>!value.trim())))throw new Error('Expected RU, KK and EN: '+text);
 const read=index=>rows.map(row=>row[index]).join('\n\n');
 return {ru:read(0),kk:read(1),en:read(2)};
};
const pg='postgresql-18-tutorial',morgunov='morgunov-sql-primer',cs50='harvard-cs50-sql';
const source=(id,title,url,relevance)=>({id,title:t(title),url,relevance:t(relevance)});
const sources=[
 source(pg,'PostgreSQL 18: учебник | PostgreSQL 18: оқу құралы | PostgreSQL 18 Tutorial',
  'https://www.postgresql.org/docs/18/tutorial.html',
  'Разделы 1.2, 2.2 и 2.5: клиент и сервер, понятие таблицы и чтение строк. Главный источник по поведению PostgreSQL. | 1.2, 2.2 және 2.5 бөлімдері: клиент пен сервер, кесте ұғымы және жолдарды оқу. PostgreSQL тәртібі туралы негізгі дереккөз. | Sections 1.2, 2.2 and 2.5: client and server, tables, and querying. The primary reference for PostgreSQL behavior.'),
 source(morgunov,'Е. П. Моргунов. PostgreSQL. Основы языка SQL | Е. П. Моргунов. PostgreSQL. SQL тілінің негіздері | E. P. Morgunov, PostgreSQL: SQL Basics',
  'https://edu.postgrespro.ru/sql_primer.pdf',
  'Глава 1 (с. 13–23) о базах, реляционной модели и SQL; глава 3 (с. 31–48) о первых запросах. Синтаксис сверён по актуальной документации PostgreSQL 18. | 1-тарау (13–23-бет) дерекқор, реляциялық модель және SQL туралы; 3-тарау (31–48-бет) алғашқы сұрауларды қарайды. Синтаксис PostgreSQL 18 құжаттамасымен тексерілді. | Chapter 1 (pp. 13–23) introduces databases, the relational model, and SQL. Chapter 3 (pp. 31–48) covers first queries. PostgreSQL 18 documentation governs syntax here.'),
 source(cs50,'Harvard CS50 SQL: Querying | Harvard CS50 SQL: Querying | Harvard CS50 SQL: Querying',
  'https://cs50.harvard.edu/sql/',
  'Неделя 0 показывает, как читать строки и выбирать столбцы. Курс начинает с SQLite; здесь заимствован подход к объяснению, а не поведение другого движка. | 0-аптада жол оқу және баған таңдау көрсетілген. Курс SQLite-тен басталады; мұнда басқа қозғалтқыштың тәртібі емес, түсіндіру тәсілі ескерілді. | Week 0 shows how to read rows and select columns. The course starts with SQLite; it informs teaching here, not the behavior of PostgreSQL.')
];
const fixture={
 table:'clients',
 columns:[{name:'id',type:'integer',nullable:false},{name:'name',type:'text',nullable:false},{name:'city',type:'text',nullable:true}],
 primaryKey:['id'],
 rows:[[101,'Aida','Almaty'],[102,'Aida',null],[103,'Dana','Astana'],[104,'Miras','Almaty']]
};
const catalog=(title,description,extra={})=>({title:t(title),description:t(description),...extra});
const lesson=(id,title,goal,theory,plain,mistake,example,sourceIds,taskIds=[])=>({
 id,title:t(title),goal:t(goal),theory:t(theory),plain:t(plain),mistake:t(mistake),example,sourceIds,taskIds
});
const taskIds=['db-list-clients','db-find-aida','db-missing-city'];
const lessons=[
 lesson('why-databases','Зачем нужна база данных | Дерекқор не үшін керек? | Why use a database?',
  'Объяснить, какие данные должны пережить закрытие программы | Бағдарлама жабылғаннан кейін қандай дерек сақталуы керегін түсіндіру | Explain which data must survive closing a program',
  [
   'База данных хранит организованные данные, к которым приложение обращается повторно. Например, банковскому приложению после перезапуска нужны те же клиенты, а не новый пустой список. Постоянное хранение отделяет срок жизни данных от срока жизни программы. | Дерекқор қолданба қайта жүгінетін реттелген деректерді сақтайды. Мысалы, банк қолданбасы қайта іске қосылғанда бос тізім емес, бұрынғы клиенттер керек. Тұрақты сақтау деректің өмірін бағдарламаның жұмыс істеу уақытынан бөледі. | A database stores organized data that an application can use again. A banking app needs the same customers after a restart, not a fresh empty list. Persistent storage separates the lifetime of data from the lifetime of the program.',
   'Данные не сводятся к одной странице: банкомат и приложение могут обращаться к одним и тем же записям. Позже ты научишься менять их безопасно. Пока задача проще: увидеть сохранённые записи и выбрать нужные. | Дерек бір экранмен шектелмейді: банкомат пен қолданба бір жазбаларды оқи алады. Кейін оларды қауіпсіз өзгертуді үйренесің. Қазір мақсат қарапайым: сақталған жазбаларды көру және керегін таңдау. | Data belongs to more than one screen: an ATM and an app may read the same records. Later you will learn to change records safely. For now the job is simpler: inspect the stored rows and select the ones you need.'
  ].join('\n\n'),
  'Когда закроешь книгу, записи останутся. База данных нужна, чтобы банк мог снова открыть «книгу» с теми же данными. | Кітапты жапсаң да, жазбалар өшпейді. Дерекқор банк сол «кітапты» қайта ашқанда бұрынғы деректерді көруі үшін қажет. | Closing a notebook does not erase its entries. A database lets the bank reopen that notebook later.',
  'Не начинай новый запуск с пустой базы и не путай сохранение с резервной копией: ошибочное удаление сохранится тоже. | Қайта іске қосқанда дерекқорды бос деп ойлама. Сақтау сақтық көшірме емес: қателесіп жойған жазба да жойылған күйінде қалады. | Do not assume a restart means an empty database. Saving data is not the same as making a backup: an accidental deletion can persist too.',
  catalog('Регистрация клиента | Клиентті тіркеу | Registering a customer',
    'В понедельник банк зарегистрировал Дану. Во вторник другое приложение ищет её по номеру 103, хотя вчерашний процесс уже остановлен. Такая запись должна храниться отдельно от процесса. | Дүйсенбіде банк Дананы тіркеді. Сейсенбіде кешегі процесс тоқтаса да, басқа қолданба оны 103 нөмірімен іздейді. Жазба процеске тәуелсіз сақталуы керек. | The bank registers Dana on Monday. On Tuesday a different app looks up ID 103 even though Monday’s program has already stopped. The record must outlive that process.'),
  [morgunov,pg]),
 lesson('memory-files-database','Оперативная память, файл и база | Жедел жад, файл және дерекқор | Memory, files, and databases',
  'Выбрать подходящее хранилище для черновика, отчёта и реестра | Нобай, есеп және тізілім үшін сақтау тәсілін таңдау | Choose storage for a draft, a report, and a register',
  [
   'ArrayList хранит элементы в памяти процесса. Если программа не записала данные отдельно, после её закрытия список не восстановится. Файл можно заново прочитать: это хороший вариант для экспорта или небольшого снимка. | ArrayList элементтерді процестің жадында сақтайды. Бағдарлама деректі бөлек жазбаса, оны жапқаннан кейін тізім қалпына келмейді. Файлды қайта оқуға болады: ол экспортқа немесе шағын көшірмеге ыңғайлы. | ArrayList keeps its elements in process memory. If the program writes them nowhere else, the list is not restored when it closes. A file can be opened again; it works well for an export or a small snapshot.',
   'Хранить клиентов в файле можно, но поиск, проверки и согласование одновременных изменений придётся продумать приложению. Система управления базами данных (СУБД) даёт готовые механизмы запросов, ограничений и совместной работы. Сама СУБД обычно использует файлы на диске, но прикладной код обращается к базе через её интерфейс, а не правит эти файлы напрямую. | Клиенттерді файлда да сақтауға болады, бірақ іздеу, тексеру және қатар өзгерістерді келістіруді қолданба өзі ұйымдастырады. Дерекқорды басқару жүйесі (ДҚБЖ) сұрау, шектеу және бірлесіп жұмыс істеу тетіктерін ұсынады. ДҚБЖ дискідегі файлдарды пайдалана алады, бірақ қолданба оларға тікелей жазбай, жүйенің интерфейсіне жүгінеді. | You can keep customers in a file, but your application must manage lookups, validation, and concurrent changes. A database management system (DBMS) provides query, constraint, and concurrency mechanisms. It may use disk files internally; application code uses the DBMS interface instead of editing those files directly.'
  ].join('\n\n'),
  'Черновой список держи на столе, отчёт положи в папку, а общую картотеку обслуживай по правилам, чтобы её не портили одновременные правки. | Нобай тізімді үстелде ұстайсың, есепті бумаға саласың, ортақ картотеканы қатар түзетулер бұзбас үшін ережемен жүргізесің. | Keep a scratch list on your desk, put a report in a folder, and give a shared register rules so simultaneous edits do not corrupt it.',
  'Не считай, что ArrayList сам сохраняет элементы. Не правь файлы PostgreSQL как обычный текстовый реестр. | ArrayList элементтерді өзі дискіге сақтайды деп ойлама. PostgreSQL файлдарын кәдімгі мәтін тізілімі сияқты өңдеме. | Do not assume an ArrayList saves its entries, and do not edit PostgreSQL data files as if they were a text register.',
  catalog('Три случая в Banking App | Banking App қолданбасындағы үш жағдай | Three Banking App use cases',
   'До выхода из программы держи временный список на экране. Для месячного отчёта создай файл. Для реестра клиентов, который одновременно читают несколько программ, выбери базу данных. | Бағдарламадан шыққанша уақытша тізімді экранда ұста. Айлық есепке файл жаса. Бірнеше бағдарлама қатар оқитын клиенттер тізіліміне дерекқор таңда. | Keep a temporary on-screen list until the program exits. Export a monthly report to a file. Use a database for a customer register read by several applications.',
   {columns:['Data','Storage'],rows:[['Temporary view','ArrayList'],['Monthly export','File'],['Shared register','Database']]}),
  [morgunov,pg]),
 lesson('postgres-and-sql','СУБД, SQL и PostgreSQL | ДҚБЖ, SQL және PostgreSQL | DBMS, SQL, and PostgreSQL',
  'Различить данные, язык, сервер и клиент | Дерек, тіл, сервер және клиентті ажырату | Distinguish data, language, server, and client',
  [
   'SQL — язык запросов и описания данных. PostgreSQL — СУБД, которая понимает SQL и управляет базами. Запрос — это инструкция на SQL, которую клиент отправляет серверу, например «покажи имена клиентов». | SQL — сұраулар жазуға және деректі сипаттауға арналған тіл. PostgreSQL — SQL-ді түсінетін және дерекқорларды басқаратын ДҚБЖ. Сұрау — клиенттің серверге жіберетін SQL нұсқауы, мысалы «клиенттердің аттарын көрсет». | SQL is a language for querying and defining data. PostgreSQL is a DBMS that understands SQL and manages databases. A query is a SQL instruction a client sends to the server, such as “show the customer names.”',
   'Клиентом может быть терминал psql, графическая программа или Java-приложение. Сервер выполняет запрос с учётом прав доступа и возвращает строки результата либо сообщение об ошибке. Клиент и сервер могут работать на одном компьютере: роли от этого не меняются. | Клиент psql терминалы, графикалық бағдарлама немесе Java қолданбасы болуы мүмкін. Сервер қолжетімділік құқықтарын ескеріп сұрауды орындайды да, нәтиже жолдарын не қате хабарын қайтарады. Екеуі бір компьютерде болса да, рөлдері өзгермейді. | The client can be psql, a graphical tool, or a Java app. The server runs the query subject to access rights and returns result rows or an error. The client and server may run on one computer; they still have different roles.'
  ].join('\n\n'),
  'SQL — записка с вопросом. Java-программа или psql передаёт записку. PostgreSQL ищет ответ и возвращает его. | SQL — сұрақ жазылған қағаз. Java қолданбасы не psql қағазды жеткізеді. PostgreSQL жауапты тауып, қайтарады. | SQL is the question on a note. The Java app or psql hands over the note. PostgreSQL looks up the answer and sends it back.',
  'Не называй PostgreSQL языком, а psql базой. Закрытие окна psql не стирает сохранённые данные. | PostgreSQL-ді тіл, psql-ді дерекқор деп атама. psql терезесін жапқанда сақталған дерек өшпейді. | PostgreSQL is not a language and psql is not the database. Closing psql does not delete stored data.',
  catalog('Один запрос на одном компьютере | Бір компьютердегі бір сұрау | One query on one computer',
   'psql и PostgreSQL запущены локально: psql отправляет SQL, PostgreSQL возвращает строки, psql показывает их пользователю. | psql мен PostgreSQL жергілікті іске қосылған: psql SQL жібереді, PostgreSQL жолдарды қайтарады, psql оларды пайдаланушыға көрсетеді. | Both psql and PostgreSQL run locally: psql sends SQL, PostgreSQL returns rows, and psql displays them.'),
  [pg,morgunov])
];

const firstQuery="SELECT id, city\nFROM clients\nWHERE city = 'Almaty';";
lessons.push(
 lesson('tables-and-schema','Таблица, строки и схема | Кесте, жолдар және сұлба | Tables, rows, and schemas',
  'Прочитать описание таблицы и отличить его от самих записей | Кесте сипаттамасын оқып, оны жазбалардан ажырату | Read a table definition and distinguish it from the records',
  [
   'Реляционная база представляет данные в виде таблиц. В таблице clients строка описывает одного клиента, а столбец задаёт общее свойство всех строк: id, имя или город. У столбца есть имя и тип. Схемой здесь называем описание структуры и ограничений таблицы; в терминологии PostgreSQL schema также означает именованную группу объектов. | Реляциялық дерекқор деректі кестелер түрінде көрсетеді. clients кестесінде әр жол бір клиентті сипаттайды, ал баған барлық жолға ортақ қасиетті береді: id, аты немесе қаласы. Бағанның атауы мен түрі бар. Мұнда сұлба — кестенің құрылымы мен шектеулерінің сипаттамасы; PostgreSQL-де schema нысандардың атаулы тобын да білдіреді. | A relational database represents data in tables. One row of clients describes a customer; one column describes an attribute shared by all rows: ID, name, or city. Columns have names and types. Here, table schema means the definition and constraints of the table; in PostgreSQL, schema also names a namespace for objects.',
   'Нереляционные базы могут использовать другую модель, например документы с разными наборами полей. Это не означает «данные без структуры»: правила есть и там. Для этого курса нужна именно табличная модель PostgreSQL. | Реляциялық емес дерекқорлар басқа модельді, мысалы өрістері әртүрлі құжаттарды қолдана алады. Бұл «деректе құрылым жоқ» деген сөз емес: оларда да ережелер бар. Бұл курста PostgreSQL-дің кестелік моделі қолданылады. | Nonrelational databases may use a different model, such as documents with varying fields. That does not mean the data has no structure; it follows different rules. This course uses PostgreSQL tables.'
  ].join('\n\n'),
  'Столбец отвечает на вопрос «какое свойство?». Строка отвечает «у какого клиента?». Схема объясняет, какие свойства нужны. | Баған «қай қасиет?» дегенге, жол «қай клиенттің?» дегенге жауап береді. Сұлба қандай қасиеттер қажет екенін көрсетеді. | A column answers “which attribute?” A row answers “which customer?” The schema says what attributes belong there.',
  'Добавление клиента добавляет строку, а не новый столбец. Изменение типа столбца касается структуры, а не одной записи. | Клиент қосу жаңа баған емес, жаңа жол қосады. Баған түрін өзгерту бір жазбаға емес, кесте құрылымына қатысты. | Adding a customer adds a row, not a column. Changing a column’s type changes the structure, not just one record.',
  catalog('Структура clients | clients құрылымы | Structure of clients',
   'id хранит целое число и служит первичным ключом. name хранит текст. city хранит текст или NULL, если город не указан. | id бүтін сан сақтайды және бастапқы кілт ретінде қолданылады. name мәтін сақтайды. city мәтін сақтайды, қала көрсетілмесе NULL болады. | id holds an integer and is the primary key. name holds text. city holds text, or NULL if no city is recorded.',
   {columns:['Column','Type','Nullable'],rows:fixture.columns.map(c=>[c.name,c.type,c.nullable])}),
  [pg,morgunov]),
 lesson('keys-and-uniqueness','Ключ и уникальность | Кілт және бірегейлік | Keys and uniqueness',
  'Объяснить, почему имя не идентификатор клиента | Аттың неге клиент идентификаторы емес екенін түсіндіру | Explain why a name is not a customer identifier',
  [
   'Первичный ключ различает строки таблицы: его значения уникальны и не могут быть NULL. В clients ключом служит id. Имя человека может повторяться, если для столбца name не установлено отдельное ограничение уникальности. | Бастапқы кілт кесте жолдарын ажыратады: мәндері бірегей және NULL болмайды. clients кестесінде id — кілт. name бағанында бөлек бірегейлік шектеуі болмаса, адамдардың аты қайталана береді. | A primary key distinguishes table rows: its values are unique and cannot be NULL. Here clients uses id as its key. A name can repeat when the name column has no separate uniqueness constraint.',
   'У клиента Aida с ID 101 город известен, у клиента Aida с ID 102 нет. Это две записи о разных клиентах. Если запрос ищет только по имени, он должен вернуть обе подходящие строки. | 101 нөмірлі Айданың қаласы белгілі, 102 нөмірлі Айданың қаласы көрсетілмеген. Бұл екі бөлек клиенттің жазбасы. Сұрау тек атпен іздесе, сәйкес екі жолды да қайтаруы керек. | Aida 101 has a recorded city; Aida 102 does not. They are two distinct customers. A query that searches by name alone must return both matching rows.'
  ].join('\n\n'),
  'На двух карточках может стоять одно имя, но у каждой свой номер. Номер позволяет выбрать ровно нужную карточку. | Екі карточкада бір ат болуы мүмкін, бірақ нөмірлері бөлек. Нөмір қажетті карточканы дәл табуға көмектеседі. | Two cards can show the same name but have different numbers. Use the number to identify the exact card.',
  'Не считай совпадение имён дублем записи. А второй клиент с уже занятым id нарушил бы правило первичного ключа. | Аттардың сәйкес келуін жазбаның қайталануы деп санауға болмайды. Ал бұрыннан бар id-мен жаңа клиент қосу бастапқы кілт ережесін бұзады. | Do not treat matching names as duplicate records. Inserting another customer with an existing id would violate the primary key.',
  catalog('Две Айды, два ID | Екі Айда, екі ID | Two Aidas, two IDs',
   'Город второго клиента не указан. Это не отменяет запись и не меняет её идентификатор. | Екінші клиенттің қаласы көрсетілмеген. Бұл жазбаны жоймайды және идентификаторын өзгертпейді. | The second customer’s city is missing. The row still exists and its ID is unchanged.',
   {columns:['id','name','city'],rows:fixture.rows.slice(0,2)}),
  [morgunov,pg]),
 lesson('java-to-banking-table','От Java-объекта к строке банка | Java объектісінен банк кестесінің жолына | From a Java object to a bank row',
  'Сопоставить поля Java-модели со столбцами таблицы | Java моделінің өрістерін кесте бағандарымен сәйкестендіру | Map Java model fields to table columns',
  [
   'В Level 0 экземпляр Customer жил в работающей Java-программе. Для первой таблицы возьмём упрощённую модель: int id, String name и String city. В PostgreSQL соответствующие столбцы имеют типы integer, text и text. В нашей модели у последнего столбца разрешён NULL. | Level 0-де Customer данасы жұмыс істеп тұрған Java бағдарламасында сақталды. Бірінші кесте үшін қарапайым модель аламыз: int id, String name және String city. PostgreSQL-де сәйкес түрлер integer, text және text. Модельдегі соңғы баған NULL қабылдайды. | In Level 0, a Customer instance lived in a running Java program. For this first table use a simplified model: int id, String name, and String city. The matching PostgreSQL column types are integer, text, and text. The last column may contain NULL.',
   'Строка хранит значения, не методы Java. Создание объекта в памяти само по себе не вставляет строку, а чтение SQL возвращает выбранные столбцы, не готовый объект Customer. Подключать Java к PostgreSQL будем позже. | Кесте жолында Java әдістері емес, мәндер сақталады. Жадта объект жасау кестеге жол қоспайды, ал SQL оқу дайын Customer объектісін емес, таңдалған бағандарды қайтарады. Java-ны PostgreSQL-ге кейін қосамыз. | A row stores values, not Java methods. Creating an object in memory does not insert a row, and a SQL query returns selected columns, not a ready-made Customer object. Connecting Java to PostgreSQL comes later.'
  ].join('\n\n'),
  'Сравни объект с карточкой клиента: номер, имя, город можно переписать в строку. Команда, которую умеет выполнять объект, на бумагу не переносится. | Объектіні клиент карточкасымен салыстыр: нөмір, ат, қала кесте жолына көшеді. Объект орындайтын әдіс қағазға көшпейді. | Think of a customer card: its number, name, and city fit in a row. You do not copy the actions the object can perform.',
  'Не записывай строку "null" вместо отсутствующего города. Она была бы обычным текстом из четырёх букв. SQL NULL отмечает отсутствие значения. | Қала белгісіз болса, "null" мәтінін жазба. Ол төрт әріптен тұратын кәдімгі мәтін. SQL NULL мәннің жоқ екенін білдіреді. | Do not store the text "null" for a missing city. That is four ordinary letters. SQL NULL marks a missing value.',
  catalog('Та же форма данных, не подключение | Дерек пішімі бірдей, бірақ қосылым жоқ | Same shape, no connection',
   'Эта Java-запись описывает поля. Показанная строка соответствует значениям, из которых можно создать объект. Пример не пишет данные на сервер. | Java жазбасы өрістерді сипаттайды. Көрсетілген жолда объект жасайтын мәндер бар. Мысал серверге дерек жазбайды. | This Java record describes the fields. The row shows values you could use to create an instance. The example writes nothing to the server.',
   {language:'java',code:'record Customer(int id, String name, String city) {}',columns:['id','name','city'],rows:[fixture.rows[2]]}),
  [pg,morgunov]),
 lesson('first-select','Первый SELECT: столбцы и фильтр | Алғашқы SELECT: бағандар мен сүзгі | First SELECT: columns and filters',
  'Вернуть нужные столбцы и все подходящие строки, не теряя NULL | NULL мәнін жоғалтпай, қажетті бағандар мен сәйкес жолдардың бәрін қайтару | Return the chosen columns and all matching rows, preserving NULL',
  [
   'После SELECT укажи имена столбцов через запятую и в нужном порядке. После FROM укажи имя таблицы. Запрос без WHERE читает все строки. WHERE оставляет только строки, для которых его условие истинно. В примере условие city = \'Almaty\' сравнивает столбец с текстовым значением в одинарных кавычках. | SELECT-тен кейін қажетті бағандарды ретімен, үтірмен бөл. FROM-нан кейін кесте атауын жаз. WHERE болмаса, сұрау барлық жолды оқиды. WHERE шарты ақиқат жолдарды ғана қалдырады. Мысалда city = \'Almaty\' бағанды бір тырнақшадағы мәтінмен салыстырады. | After SELECT list the desired columns in order, separated by commas. After FROM name the table. Without WHERE the query reads every row. WHERE keeps only rows where its condition is true. Here city = \'Almaty\' compares the column with a text value in single quotes.',
   'Если нужно найти отсутствующее значение, напиши city IS NULL, а не city = NULL: обычное сравнение с NULL даёт неизвестный результат, а не true. NULL отличается и от пустой строки, и от текста \'NULL\'. Без ORDER BY порядок строк не гарантирован; в этих задачах проверяются сами строки, включая все совпадения, а не порядок. | Мәні жоқ жолды табу үшін city = NULL емес, city IS NULL жаз: NULL арқылы кәдімгі салыстыру true емес, белгісіз нәтиже береді. NULL бос жол да, \'NULL\' мәтіні де емес. ORDER BY болмаса, жол ретіне кепілдік жоқ; бұл есептерде рет емес, барлық сәйкес жолдың қайтарылуы бағаланады. | To find a missing value, use city IS NULL, not city = NULL: ordinary comparison with NULL gives unknown, not true. NULL is neither an empty string nor the text \'NULL\'. Without ORDER BY, row order is not guaranteed; these exercises check the rows and all their matches, not their order.'
  ].join('\n\n'),
  'FROM выбирает картотеку, WHERE оставляет подходящие карточки, SELECT берёт с них только нужные поля. | FROM картотеканы таңдайды, WHERE сәйкес карточкаларды қалдырады, SELECT солардан қажетті өрістерді алады. | FROM picks the filing cabinet, WHERE keeps the matching cards, and SELECT copies only the requested fields.',
  'Не добавляй лишние столбцы и не останавливайся на первом совпадении. Для пропущенного города используй IS NULL и сохраняй NULL в результате. | Артық баған қоспа және алғашқы сәйкестікте тоқтама. Көрсетілмеген қала үшін IS NULL қолдан да, нәтижеде NULL мәнін сақта. | Do not return extra columns or stop at the first match. Use IS NULL for a missing city and preserve NULL in the result.',
  catalog('Клиенты из Алматы: разбор по строкам | Алматы клиенттері: жол бойынша талдау | Almaty customers: row-by-row',
   'В 101 и 104 город совпадает. У 103 другой город, а у 102 город отсутствует; ни та ни другая строка не проходит фильтр. В результате только id и city, а не имя. Порядок строк показан лишь для удобства. | 101 және 104 нөмірлерінде қала сәйкес. 103-тің қаласы басқа, 102-нің қаласы көрсетілмеген; екі жол да сүзгіден өтпейді. Нәтижеде ат емес, тек id мен city бар. Жолдар реті ыңғай үшін көрсетілген. | IDs 101 and 104 match. ID 103 has a different city and 102 has no city; neither row passes the filter. Return only id and city, not name. The displayed row order is for convenience.',
   {language:'sql',code:firstQuery,columns:['id','city'],rows:[[101,'Almaty'],[104,'Almaty']]}),
  [pg,morgunov,cs50],taskIds)
);

const task=(id,title,prompt,starter,columns,expectedRows,independent)=>({
 id,title:t(title),prompt:t(prompt),starter,columns,expectedRows,independent,order:'any'
});
const tasks=[
 task(taskIds[0],'Список клиентов | Клиенттер тізімі | List all clients',
  'Верни id и name (в этом порядке) для всех клиентов таблицы clients. Ожидаются все четыре строки, включая обе записи Aida. Порядок строк не важен. | clients кестесіндегі барлық клиенттің id және name бағандарын осы ретпен қайтар. Aida есімді екі жазбаны қоса, төрт жолдың бәрін шығар. Жолдардың реті маңызды емес. | Return id and name, in that column order, for every row of clients. Include all four rows, including both Aidas. Row order does not matter.',
  'SELECT ...\nFROM clients;', ['id','name'],fixture.rows.map(([id,name])=>[id,name]),false),
 task(taskIds[1],'Найти всех с именем Aida | Aida есімді клиенттердің бәрін табу | Find every Aida',
  'Верни id и name (в этом порядке) для всех строк clients, где name точно равно Aida. В этой таблице подходят две строки; не убирай ни одну из них. Порядок строк не важен. | clients ішінен name мәні дәл Aida болатын барлық жолдың id және name бағандарын осы ретпен қайтар. Екі жол сәйкес келеді, ешбірін алып тастама. Жолдардың реті маңызды емес. | Return id and name, in that column order, for all rows of clients where name is exactly Aida. Two rows match; keep both. Row order does not matter.',
  'SELECT id, name\nFROM clients\nWHERE ...;', ['id','name'],fixture.rows.filter(([,name])=>name==='Aida').map(([id,name])=>[id,name]),false),
 task(taskIds[2],'Клиенты без указанного города | Қаласы көрсетілмеген клиенттер | Clients with no recorded city',
  'Самостоятельно напиши один запрос к clients. Верни id и city (в этом порядке) для всех клиентов без указанного города. Отсутствующее значение должно остаться SQL NULL, а не пустым текстом. Порядок строк не важен. | clients кестесіне бір сұрауды өзің жаз. Қаласы көрсетілмеген барлық клиенттің id және city бағандарын осы ретпен қайтар. Мәннің жоқтығын бос мәтінге ауыстырмай, SQL NULL күйінде қалдыр. Жолдардың реті маңызды емес. | Write one query against clients from scratch. Return id and city, in that column order, for every customer with no recorded city. Keep missing values as SQL NULL, not empty text. Row order does not matter.',
  '', ['id','city'],fixture.rows.filter(([, ,city])=>city===null).map(([id, ,city])=>[id,city]),true)
];
// Each choice carries a different diagnostic. The short why field is the
// correct reasoning and the feedback array follows exactly the option order.
function question(id,prompt,answer,rows,code){
 const options=rows.map(([text])=>t(text));
 const feedback=rows.map(([,text])=>t(text));
 return {id,prompt:t(prompt),options,answer,why:feedback[answer],feedback,...(code?{code}:{})};
}
const checkpoint=[
 question('db-check-persistence',
  'Сервис записал номер заявки, завершился и запустился снова. Что позволит другому процессу найти заявку по тому же номеру? | Қызмет өтінім нөмірін тіркеп, тоқтап, қайта іске қосылды. Басқа процесс өтінімді сол нөмірмен қалай табады? | A service records an application number, stops, and starts again. What lets another process find the application by the same number?',
  2,[
  ['Локальная переменная в старом процессе | Бұрынғы процестегі жергілікті айнымалы | A local variable in the old process','При завершении старого процесса его локальные переменные больше недоступны. | Бұрынғы процесс аяқталғанда жергілікті айнымалылары қолжетімсіз болады. | Local variables in the old process are no longer accessible after it stops.'],
  ['Сообщение на экране до закрытия окна | Терезе жабылғанға дейінгі экран хабары | A message shown before closing the window','Само сообщение на экране не создаёт постоянной записи для поиска. | Экрандағы хабардың өзі іздеуге болатын тұрақты жазба жасамайды. | A message on screen is not a stored record another process can query.'],
  ['Сохранённая запись в общей базе | Ортақ дерекқорда сақталған жазба | A persisted row in a shared database','Запись в общем хранилище переживает процесс, а номер позволяет найти именно её. | Ортақ қоймадағы жазба процесс тоқтаса да сақталады, нөмір сол жазбаны табады. | A persisted row outlives one process and the number identifies it.'],
  ['Новый пустой список при старте | Іске қосылғандағы жаңа бос тізім | A new empty list at startup','Пустой список не содержит прежних заявок. | Бос тізімде бұрынғы өтінімдер жоқ. | An empty list has no earlier applications.']
 ]),
 question('db-check-storage',
  'Как лучше хранить неизменяемый разовый экспорт списка, который коллега должен открыть позже без подключения к PostgreSQL? | Әріптес PostgreSQL-ге қосылмай-ақ кейін ашатын, өзгермейтін бір реттік тізімді қалай сақтаған дұрыс? | What best fits a one-off, read-only list a colleague should open later without connecting to PostgreSQL?',
  1,[
  ['Только ArrayList на твоём компьютере | Компьютеріңдегі ArrayList қана | Only an ArrayList in your app','Чужая программа не получает доступ к памяти твоего процесса, а после закрытия список исчезнет. | Басқа бағдарлама сенің процесіңнің жадына кірмейді, жабылғаннан кейін тізім жоғалады. | Another process cannot read that list directly; it also disappears on exit.'],
  ['Сохранённый файл экспорта | Сақталған экспорт файлы | A saved export file','Файл можно открыть отдельно от приложения и сервера. Для одноразового снимка не нужно общее редактируемое хранилище. | Файлды қолданба мен серверден бөлек ашуға болады. Бір реттік көшірмеге ортақ өңделетін қойма қажет емес. | A file can be opened independently of the app and server. A single snapshot does not need shared editing.'],
  ['Адрес базы вместо самого списка | Тізімнің орнына дерекқор мекенжайы | The database address instead of a list','Адрес даёт направление для подключения, но коллега должен открыть список без подключения. | Мекенжай қосылуға бағыт береді, ал әріптес тізімді қосылмай ашуы керек. | A database address only tells the colleague where to connect. They need the list without a connection.'],
  ['Объекты в памяти при выключенной программе | Өшірілген бағдарлама жадындағы объектілер | Objects in memory after program shutdown','После завершения программы прежние объекты в её памяти не сохраняются для чтения. | Бағдарлама аяқталғанда жадындағы бұрынғы объектілер оқуға сақталмайды. | The program’s memory objects do not remain available after shutdown.']
 ]),
 question('db-check-client-server',
  'Терминал psql послал запрос на том же компьютере. Кто вычислил результат? | psql терминалы сол компьютердегі серверге сұрау жіберді. Нәтижені кім есептеді? | The psql terminal sends a query on the same computer. Which component computes the result?',
  3,[
  ['Текст SQL сам по себе | SQL мәтінінің өзі | The SQL text itself','Текст описывает запрос, но не исполняет его. | Мәтін сұрауды сипаттайды, бірақ оны орындамайды. | The text describes a query; it does not execute it.'],
  ['Терминал psql как клиент | Клиент ретіндегі psql терминалы | The psql client','psql посылает запрос и показывает ответ, а вычисляет его сервер. | psql сұрау жібереді және жауапты көрсетеді, ал оны сервер есептейді. | psql sends the query and displays the answer; it does not run the database query itself.'],
  ['Файл с исходным кодом Java | Java бастапқы кодының файлы | A Java source file','Для запроса из psql файл Java вообще не нужен. | psql арқылы сұрау үшін Java файлы қажет емес. | A query submitted from psql needs no Java source file.'],
  ['Сервер PostgreSQL | PostgreSQL сервері | The PostgreSQL server','Сервер обрабатывает запрос и возвращает ответ. Он может находиться на том же компьютере, что и клиент. | Сервер сұрауды орындап, жауап қайтарады. Клиентпен бір компьютерде жұмыс істей алады. | PostgreSQL runs the query and returns the answer, even when the client is on the same machine.']
 ]),
 question('db-check-schema',
  'В таблице readers определены id integer и name text. Библиотека записала ещё одного читателя. Что изменилось? | readers кестесінде id integer және name text анықталған. Кітапхана тағы бір оқырманды тіркеді. Не өзгерді? | readers has id integer and name text. The library registers one more reader. What changes?',
  0,[
  ['Добавилась строка | Бір жол қосылды | One row was added','У нового читателя есть значения тех же полей; структура таблицы прежняя. | Жаңа оқырманда сол өрістердің мәндері бар, кесте құрылымы өзгермейді. | A new reader supplies values for the same fields; the definition is unchanged.'],
  ['Добавился столбец | Бір баған қосылды | One column was added','Новый столбец означал бы новое свойство для читателей, а не ещё одного читателя. | Жаңа баған тағы бір оқырманды емес, оқырмандардың жаңа қасиетін білдіреді. | A new column would describe another attribute, not another reader.'],
  ['Тип id стал текстовым | id түрі мәтінге ауысты | id changed to text','Добавление записи с целым id не меняет его определённый тип. | Бүтін id бар жазбаны қосу оның анықталған түрін өзгертпейді. | Adding a row with an integer ID leaves the declared column type unchanged.'],
  ['Появилась новая таблица | Жаңа кесте пайда болды | A new table was created','Регистрация записывает ещё одного читателя в существующую таблицу. | Тіркеу бар кестеге тағы бір оқырманды жазады. | Registration adds the reader to the existing table.']
 ]),
 question('db-check-duplicate-names',
  'В таблице readers первичный ключ part_id. Уже записан Timur с part_id 7. Какая новая строка не нарушает правило ключа? | readers кестесінің бастапқы кілті — part_id. part_id мәні 7 болатын Timur тіркелген. Қай жаңа жол кілт ережесін бұзбайды? | The readers table has primary key part_id. Timur already has part_id 7. Which new row respects the key?',
  2,[
  ['7, Ayan | 7, Ayan | 7, Ayan','Новое имя не освобождает номер 7: ключ сравнивает part_id. | Жаңа ат 7 нөмірін босатпайды: кілт part_id мәніне қарайды. | A different name does not make ID 7 available. The key is part_id.'],
  ['NULL, Ayan | NULL, Ayan | NULL, Ayan','Первичный ключ не принимает NULL. | Бастапқы кілт NULL қабылдамайды. | Primary-key values cannot be NULL.'],
  ['8, Timur | 8, Timur | 8, Timur','Номер 8 свободен. Повторяющееся имя не нарушает ограничение part_id. | 8 нөмірі бос. Аттың қайталануы part_id шектеуін бұзбайды. | ID 8 is unused. Repeating the name does not violate the part_id constraint.'],
  ['7, Timur | 7, Timur | 7, Timur','Даже если значения остальных полей совпадают, второй такой ключ запрещён. | Басқа өрістердің мәндері бірдей болса да, екінші бірдей кілтке рұқсат жоқ. | Even if the other fields match, the same primary-key value cannot appear twice.']
 ])
];

checkpoint.push(
 question('db-check-java-row',
  'Java-программа выполнила new Customer(21, "Ali", "Taraz"). Запрос к отдельной базе по-прежнему не находит клиента 21. Почему? | Java бағдарламасы new Customer(21, "Ali", "Taraz") орындады. Бөлек дерекқордағы сұрау 21-клиентті әлі таппайды. Неге? | Java runs new Customer(21, "Ali", "Taraz"). A query in a separate database still cannot find customer 21. Why?',
  1,[
  ['Целое число нельзя использовать как ключ | Бүтін сан кілт бола алмайды | An integer cannot be a primary key','Столбец целого типа может служить ключом, как id в clients. | clients кестесіндегі id сияқты бүтін баған кілт бола алады. | An integer column can be a key, as with id in clients.'],
  ['Создание объекта Java не записывает строку в базу | Java объектісін жасау дерекқорға жол жазбайды | Constructing a Java object does not insert a database row','Пока приложение лишь создало объект в памяти. Для сохранения нужно отдельное действие через СУБД. | Қолданба әзірге объектіні жадта ғана жасады. Сақтау үшін ДҚБЖ арқылы бөлек әрекет қажет. | The app only created an object in memory. Persistence requires a separate operation through the DBMS.'],
  ['Имя Ali слишком короткое для text | Ali аты text үшін тым қысқа | Ali is too short for text','Тип text допускает короткий текст; длина здесь не причина. | text түрі қысқа мәтінді қабылдайды; бұл жерде себеп ұзындық емес. | The text type accepts short strings; length is not the issue here.'],
  ['Город нельзя хранить вместе с именем | Қала мен атты бірге сақтау мүмкін емес | A city and a name cannot share a row','Разные столбцы одной строки как раз могут хранить оба свойства. | Бір жолдың бөлек бағандарында екі қасиетті де сақтауға болады. | Different columns in one row can store both attributes.']
 ]),
 question('db-check-filter-columns',
  'В visits есть строки (1, West), (2, East), (3, West) в столбцах visit_id и hall. Каким будет результат запроса ниже? Порядок не важен. | visits кестесінің visit_id және hall бағандарында (1, West), (2, East), (3, West) жолдары бар. Төмендегі сұрау нені қайтарады? Рет маңызды емес. | visits contains (1, West), (2, East), and (3, West) in visit_id and hall. What does the query return? Ignore row order.',
  3,[
  ['Две строки: (West) и (West) | Екі жол: (West) және (West) | Two rows: (West) and (West)','WHERE смотрит на hall, но SELECT возвращает только visit_id. | WHERE hall мәнін қарайды, бірақ SELECT тек visit_id қайтарады. | WHERE checks hall, but SELECT returns only visit_id.'],
  ['Одна строка: (1) | Бір жол: (1) | One row: (1)','Запрос не останавливается на первой подходящей строке: у посещения 3 тоже West. | Сұрау бірінші сәйкестікте тоқтамайды: 3-сапар да West. | The first match does not stop the query; visit 3 is also in West.'],
  ['Три строки: (1), (2), (3) | Үш жол: (1), (2), (3) | Three rows: (1), (2), and (3)','Строка 2 относится к East и не проходит фильтр. | 2-жол East залына тиесілі, сондықтан сүзгіден өтпейді. | Row 2 is in East and fails the filter.'],
  ['Две строки: (1) и (3) | Екі жол: (1) және (3) | Two rows: (1) and (3)','Фильтр оставляет обе строки с West; SELECT выводит только столбец visit_id. | Сүзгі West болатын екі жолды қалдырады; SELECT тек visit_id бағанын шығарады. | The filter keeps both West rows and SELECT returns their visit IDs only.']
 ],"SELECT visit_id\nFROM visits\nWHERE hall = 'West';"),
 question('db-check-null',
  'У deliveries часть адресов хранится как пустой текст, а у других значение address отсутствует (NULL). Как оставить только строки с NULL? | deliveries кестесінде кей мекенжай бос мәтін, басқаларында address мәні жоқ (NULL). Тек NULL бар жолдарды қалай қалдырасың? | Some deliveries store an empty address string; other rows have an absent address (NULL). Which filter keeps only the NULL rows?',
  1,[
  ['WHERE address = \'\' | WHERE address = \'\' | WHERE address = \'\'','Это условие выбирает пустой текст, не отсутствие значения. | Бұл шарт мәні жоқ жолды емес, бос мәтінді таңдайды. | This selects an empty string, not a missing value.'],
  ['WHERE address IS NULL | WHERE address IS NULL | WHERE address IS NULL','Проверка IS NULL истинна для отсутствующего значения и ложна для пустой строки. | IS NULL мәні жоқ кезде ақиқат, бос жол үшін жалған. | IS NULL is true for an absent value and false for an empty string.'],
  ['WHERE address = NULL | WHERE address = NULL | WHERE address = NULL','Оператор = с NULL даёт неизвестный результат. WHERE не выбирает такие строки. | NULL мәнімен = амалы белгісіз нәтиже береді. WHERE ондай жолдарды таңдамайды. | Comparing with NULL using = yields unknown, so WHERE does not keep those rows.'],
  ['WHERE address = \'NULL\' | WHERE address = \'NULL\' | WHERE address = \'NULL\'','Кавычки превращают NULL в обычный текст из четырёх букв. | Тырнақша NULL-ды төрт әріптен тұратын кәдімгі мәтінге айналдырады. | Quotes make NULL a four-letter text value.']
 ])
);

lessons[0].question=question('db-lesson-durable-check',
 'Приложение открылось после перезапуска. Какая проверка покажет, что реестр клиентов был сохранён? | Қолданба қайта іске қосылды. Клиенттер тізілімі сақталғанын қай тексеріс көрсетеді? | The app has restarted. What check demonstrates that its customer register was persisted?',
 0,[
 ['Найти ранее сохранённого клиента по ID | Бұрын сақталған клиентті ID арқылы табу | Look up a previously stored customer ID','Если после перезапуска находится прежняя запись, данные не зависели только от памяти старого процесса. | Қайта іске қосылғаннан кейін бұрынғы жазба табылса, дерек ескі процестің жадына ғана тәуелді болмаған. | Finding the old record after a restart shows it did not live only in the old process memory.'],
 ['Увидеть новый пустой список | Жаңа бос тізімді көру | Observe a new empty list','Пустое окно не подтверждает, что прежняя запись доступна. | Бос терезе бұрынғы жазба оқылатынын дәлелдемейді. | An empty list does not show that the old record can be read.'],
 ['Проверить только заголовок окна | Тек терезе тақырыбын тексеру | Check only the window title','Заголовок экрана не содержит данных реестра. | Экран тақырыбында тізілім дерегі жоқ. | The title is unrelated to the contents of the register.']
]);
lessons.at(-1).question=question('db-lesson-all-id-check',
 'Какую часть запроса оставить, если нужны только id и ни одну строку отбрасывать нельзя? | Тек id керек және ешбір жолды алып тастауға болмаса, сұрауды қалай жазған дұрыс? | Which query returns only id and keeps every row?',
 1,[
 ['SELECT city FROM clients; | SELECT city FROM clients; | SELECT city FROM clients;','Строки не отбираются, но указан не тот столбец. | Жолдар сүзілмейді, бірақ қате баған көрсетілген. | It keeps all rows but selects the wrong column.'],
 ['SELECT id FROM clients; | SELECT id FROM clients; | SELECT id FROM clients;','SELECT выбирает только id. Без WHERE нет фильтра строк. | SELECT тек id таңдайды. WHERE болмаса, жолдар сүзілмейді. | SELECT chooses only id. Without WHERE there is no row filter.'],
 ['SELECT id FROM clients WHERE city IS NULL; | SELECT id FROM clients WHERE city IS NULL; | SELECT id FROM clients WHERE city IS NULL;','Фильтр оставил бы только строки с пропущенным городом. | Сүзгі қала көрсетілмеген жолдарды ғана қалдырады. | The filter would retain only rows with a missing city.']
]);

export const databaseIntro={
 id:'database-intro',levelId:'level-1',
 title:t('Что такое база данных | Дерекқор деген не? | What is a database?'),
 goal:t('Понять, зачем Banking App хранилище, и написать первые запросы на чтение таблицы. | Banking App қолданбасына дерекқордың не үшін қажет екенін түсініп, кестені оқитын алғашқы сұрауларды жазу. | Explain why the Banking App needs persistent storage and write its first read-only table queries.'),
 lessons,tasks,checkpoint,sources,fixture
};
