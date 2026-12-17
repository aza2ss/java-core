import {ddlTaskIds,t,paragraphs} from './ddl-data.mjs';
import {ddlQuick} from './ddl-checkpoint.mjs';

export const ddlLessons=[
 {
  id:'pg-ddl-connection',
  title:t("Где появится таблица? | Кесте қайда құрылады? | Where will the table be created?"),
  goal:t("Отличить базу от схемы и выбрать место для таблицы. | Дерекқорды схемадан ажыратып, кестенің орнын таңда. | Distinguish a database from a schema and locate a table."),
  theory:paragraphs(
   "DDL (Data Definition Language) описывает структуру объектов базы. CREATE DATABASE создаёт новую базу на сервере, но не переключает текущее подключение. Нужны право CREATEDB или права суперпользователя. Внутри блока транзакции команда не выполняется. | DDL (Data Definition Language) дерекқор нысандарының құрылымын сипаттайды. CREATE DATABASE серверде жаңа дерекқор құрады, бірақ ағымдағы қосылымды оған ауыстырмайды. CREATEDB немесе суперпайдаланушы құқығы қажет. Бұл команда транзакция блогында орындалмайды. | DDL (Data Definition Language) defines the structure of database objects. CREATE DATABASE creates a database on a server without switching the current connection. It requires CREATEDB or superuser privileges and cannot run inside a transaction block.",
   "На одном сервере может быть несколько баз. Подключение ведёт в одну из них. Внутри неё имя training.customers указывает на схему training и таблицу customers. | Бір серверде бірнеше дерекқор болуы мүмкін. Қосылым соның біреуіне апарады. Оның ішінде training.customers жазуындағы training — схема, customers — кесте. | A server may host several databases. A connection targets one of them. Inside it, training.customers names the training schema and the customers table."),
  plain:paragraphs(
   "Схема группирует таблицы внутри одной базы. Перед созданием таблицы сначала проверь, куда подключён. | Схема бір дерекқордағы кестелерді топтастырады. Кесте құрар алдында қай дерекқорға қосылғаныңды тексер. | A schema groups tables inside one database. Check your connection before choosing where a table goes.",
   "Находясь в demo_a, ты создал demo_b. Имя lab.books всё ещё означает таблицу в схеме lab базы demo_a, а не demo_b. | demo_a ішінде demo_b құрдың. lab.books атауы әлі де demo_b емес, demo_a дерекқорының lab схемасындағы кестені білдіреді. | You created demo_b while connected to demo_a. The name lab.books still refers to the lab schema in demo_a, not demo_b."),
  example:{diagram:true,
   description:t("Вымышленная схема, только для чтения. Команда создаёт базу, но не создаёт показанные ниже схему и таблицу. Чтобы попасть в demo13, нужно отдельное подключение к ней. | Бұл ойдан шығарылған үлгі, тек оқуға арналған. Команда дерекқорды ғана құрады, төмендегі схема мен кестені құрмайды. demo13 дерекқорына бөлек қосылу керек. | Fictional model, for reading only. The command creates the database, not the schema and table in the map below. Reconnect to target demo13."),
   code:`CREATE DATABASE demo13;

demo13 → training → customers`},
  mistake:t("Не путай имя схемы с именем базы. Даже если в обеих базах есть training, без смены подключения ты остаёшься в исходной базе. | Схема атауы дерекқор атауы емес. Екі дерекқорда да training болса, қосылым ауыспайынша бастапқы дерекқорда қаласың. | A schema name is not a database name. Even if both databases contain training, the connection stays where it was."),
  taskIds:[],sourceIds:["pg-ddl-sql-createdatabase","pg-ddl-ddl-schemas"],
 },
 {
  id:'pg-ddl-columns',
  title:t("Столбцы и обязательные значения | Бағандар мен міндетті мәндер | Columns and required values"),
  goal:t("Решить, где значение обязательно, а где можно оставить NULL. | Мән қай жерде міндетті, қай жерде NULL қалдыруға болатынын анықта. | Decide which values are required and which can be NULL."),
  theory:paragraphs(
   "В обычном CREATE TABLE внутри скобок перечисляют столбцы с типами и ограничения. Новая таблица пуста. У обычного столбца без дополнительных правил допустим NULL. NOT NULL запрещает отсутствие значения, но не пустую строку. | Кәдімгі CREATE TABLE командасында жақша ішіне бағандар, олардың түрлері мен шектеулер жазылады. Жаңа кесте бос болады. Қосымша ережесіз кәдімгі бағанда NULL болуы мүмкін. NOT NULL мәннің болмауына тыйым салады, бірақ бос жолды қабылдайды. | In a regular CREATE TABLE declaration, parentheses enclose typed columns and constraints. The table starts empty. An ordinary column allows NULL unless a rule prevents it. NOT NULL rejects a missing value, not an empty string.",
   "Столбец читают слева направо: имя, тип, правила. Запятая отделяет его от следующего. В varchar(100) число задаёт максимум символов, а не минимум. | Баған сипаттамасын солдан оңға оқы: атау, түр, ереже. Үтір келесі бағанды бөліп тұрады. varchar(100) ішіндегі сан таңбалардың ең аз емес, ең көп санын көрсетеді. | Read a column from left to right: name, type, rules. A comma separates it from the next column. The 100 in varchar(100) sets a maximum length, not a minimum."),
  plain:paragraphs(
   "Тип отвечает на вопрос «какое значение?», а NOT NULL на вопрос «можно ли без него?». | Дерек түрі «қандай мән?», ал NOT NULL «мәнсіз бола ма?» деген сұраққа жауап береді. | The type says what kind of value fits. NOT NULL says whether it can be missing.",
   "У книги title text NOT NULL. NULL не пройдёт, но '' пройдёт: строка есть, просто в ней ноль символов. | Кітапта title text NOT NULL берілген. NULL өтпейді, ал '' өтеді: жол бар, бірақ оның ұзындығы нөл. | A book has title text NOT NULL. NULL fails, but '' passes: it is a string of length zero."),
  example:{diagram:true,
   description:t("В вымышленной таблице имя обязательно, город можно пропустить. Например, строка с именем Dana и неизвестным городом допустима. | Үлгі кестеде ат міндетті, қаланы көрсетпеуге болады. Мысалы, Dana есімді адамның қаласы белгісіз болса да, жол қабылданады. | The example table requires a name but not a city. A row for Dana with an unknown city is valid."),
   code:`CREATE TABLE demo13_names (
  name varchar(100) NOT NULL,
  city text
);`},
  mistake:t("Строка 'NULL' содержит четыре символа. Она не обозначает пропущенное значение. | 'NULL' жолында төрт таңба бар. Бұл мәннің жоқ екенін білдірмейді. | The string 'NULL' has four characters. It does not represent a missing value."),
  question:ddlQuick[2],
  taskIds:[ddlTaskIds[0]],sourceIds:["pg-ddl-ddl-basics","pg-ddl-sql-createtable","pg-ddl-ddl-constraints","pg-ddl-exercise-design"],
 },
 {
  id:'pg-ddl-keys',
  title:t("Уникальность и ключ | Бірегейлік және кілт | Uniqueness and keys"),
  goal:t("Различить уникальный номер, необязательную почту и уникальную пару. | Бірегей нөмірді, міндетті емес поштаны және бірегей жұпты ажырат. | Distinguish a unique ID, optional email and a unique pair."),
  theory:paragraphs(
   "PRIMARY KEY однозначно определяет строку и запрещает NULL во всех частях ключа. В таблице не более одного первичного ключа, но он может состоять из нескольких столбцов. UNIQUE защищает дополнительные значения или их сочетания от повторов. По умолчанию PostgreSQL считает NULL различными для UNIQUE. | PRIMARY KEY әр жолды бірмәнді анықтайды және кілттің ешбір бөлігінде NULL болуына жол бермейді. Кестеде ең көбі бір бастапқы кілт болады, ол бірнеше бағаннан тұра алады. UNIQUE өзге мәндердің не олардың тіркесімдерінің қайталануына тыйым салады. Әдепкіде PostgreSQL UNIQUE тексергенде NULL мәндерін бір-бірінен бөлек санайды. | PRIMARY KEY identifies each row and disallows NULL in every key column. A table has at most one primary key, possibly spanning several columns. UNIQUE prevents duplicates in other columns or combinations. PostgreSQL treats NULLs as distinct for UNIQUE by default.",
   "Для одного столбца записи id bigint PRIMARY KEY и id bigint с отдельным PRIMARY KEY (id) задают одно правило. Для пары пиши общее ограничение после столбцов: UNIQUE (city, branch_no). Имена ограничений не меняют проверку. | Бір бағанға id bigint PRIMARY KEY жазу мен id bigint және бөлек PRIMARY KEY (id) жазу бір ережені береді. Жұп үшін бағандардан кейін ортақ UNIQUE (city, branch_no) шектеуін жаз. Шектеу атауы тексеруді өзгертпейді. | For one column, id bigint PRIMARY KEY and id bigint with a separate PRIMARY KEY (id) give the same rule. For a pair, use a table constraint after the columns: UNIQUE (city, branch_no). Naming a constraint does not change the check."),
  plain:paragraphs(
   "Два клиента могут не указать почту. А вот один и тот же указанный адрес двум разным клиентам уже не достанется. | Екі клиент те поштасын көрсетпеуі мүмкін. Бірақ көрсетілген бір мекенжайды екі клиентке беруге болмайды. | Two customers can both omit their email, but they cannot share the same supplied address.",
   "UNIQUE (room, seat): (A,1) и (B,1) допустимы; второй (A,1) нет. Проверяется пара, а не каждое число отдельно. | UNIQUE (room, seat): (A,1) мен (B,1) жарайды, екінші (A,1) жарамайды. Әрбір мән жеке емес, жұп ретінде тексеріледі. | UNIQUE (room, seat) permits (A,1) and (B,1), not a second (A,1). The pair is checked as a unit."),
  example:{diagram:true,
   description:t("У id нельзя пропустить значение или повторить его. Две записи с разными id и без почты возможны. | id мәнін қалдыруға да, қайталауға да болмайды. id мәндері әртүрлі екі жолда да пошта болмауы мүмкін. | You can neither omit nor repeat the id here. Two different IDs can both lack an email."),
   code:`CREATE TABLE demo13_people (
  id bigint PRIMARY KEY,
  email text UNIQUE
);`},
  mistake:t("Два отдельных UNIQUE не заменяют один на пару: запрет повторять город оставит в нём лишь одно отделение. | Екі бөлек UNIQUE бір жұптық шектеуді алмастырмайды: қала қайталанбаса, онда тек бір бөлімше қалады. | Two separate UNIQUE rules are not a unique pair. Making the city unique permits only one branch per city."),
  question:ddlQuick[3],
  taskIds:[ddlTaskIds[2]],sourceIds:["pg-ddl-ddl-constraints","pg-ddl-sql-createtable","pg-ddl-designing"],
 },
 {
  id:'pg-ddl-identity',
  title:t("Кто выдаёт номер? | Нөмірді кім береді? | Who assigns the number?"),
  goal:t("Отделить автоматическую выдачу номера от запрета дублей. | Автоматты нөмір беру мен қайталануға тыйым салуды ажырат. | Separate automatic numbering from duplicate protection."),
  theory:paragraphs(
   "GENERATED ALWAYS AS IDENTITY получает число из связанной последовательности и подразумевает NOT NULL, но не уникальность. При обычном добавлении ALWAYS отклоняет явно заданный номер без специального переопределения, BY DEFAULT принимает его. Оба режима генерируют номер, если его не задали. | GENERATED ALWAYS AS IDENTITY санды байланысты тізбектен алады және NOT NULL шартын қамтиды, бірақ бірегейлікке кепілдік бермейді. Жолды әдеттегідей қосқанда арнайы рұқсатсыз ALWAYS қолмен берілген нөмірді қабылдамайды, BY DEFAULT қабылдайды. Нөмір берілмесе, екі режим де оны жасайды. | GENERATED ALWAYS AS IDENTITY gets a number from an associated sequence and implies NOT NULL, not uniqueness. In ordinary inserts without a special override, ALWAYS rejects a supplied number; BY DEFAULT accepts one. Both generate a number when it is omitted.",
   "Последовательность — отдельный счётчик. IDENTITY просит у него следующее значение, когда нужен номер. Номера могут идти с пропусками, поэтому по последнему номеру нельзя считать строки. | Тізбек — бөлек санауыш. Нөмір керек болғанда IDENTITY одан келесі мәнді алады. Нөмірлер арасында үзіліс болуы мүмкін, сондықтан соңғы нөмір жол санын көрсетпейді. | A sequence is a separate counter. IDENTITY requests its next value when a number is needed. Numbers can have gaps, so the last ID is not a row count."),
  plain:paragraphs(
   "Генератор предлагает номер. Правило ключа отдельно проверяет, не занят ли он. | Генератор нөмір ұсынады. Кілт ережесі сол нөмірдің бос екенін бөлек тексереді. | The generator supplies a number. The key separately checks whether it is already taken.",
   "В очереди с BY DEFAULT вручную указали талон 40. Если генератор позже тоже предложит 40, PRIMARY KEY отклонит повтор. | BY DEFAULT режиміндегі кезекте 40 нөмірлі талон қолмен берілді. Кейін генератор да 40 санын ұсынса, PRIMARY KEY қайталауды өткізбейді. | A queue using BY DEFAULT gets a manually assigned ticket 40. If the sequence later proposes 40, the primary key rejects the duplicate."),
  example:{diagram:true,
   description:t("Фрагмент определения одного столбца. Сначала тип bigint, затем способ выдачи номера, затем первичный ключ. | Бұл бір бағанның сипаттамасы. Алдымен bigint түрі, содан кейін нөмірді беру тәсілі мен бастапқы кілт жазылған. | A single column definition. Read the bigint type first, then the generation mode, then the primary key."),
   code:`id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY`},
  mistake:t("BY DEFAULT разрешает передать свой номер, но не переносит счётчик к этому номеру. Следующее значение может оказаться занятым. | BY DEFAULT өз нөміріңді беруге рұқсат етеді, бірақ санауышты сол мәнге жылжытпайды. Келесі нөмір бұрын алынған болуы мүмкін. | BY DEFAULT permits a supplied number but does not move the counter to that number. A future value could collide."),
  taskIds:[ddlTaskIds[1]],sourceIds:["pg-ddl-ddl-identity-columns","pg-ddl-ddl-constraints"],
 },
 {
  id:'pg-ddl-defaults',
  title:t("Значение по умолчанию и допустимый диапазон | Әдепкі мән және рұқсат етілген аралық | Defaults and valid ranges"),
  goal:t("Предсказать результат для пропуска, NULL, нуля и отрицательного числа. | Берілмеген мән, NULL, нөл және теріс сан үшін нәтижені болжа. | Predict the outcomes for omission, NULL, zero and a negative number."),
  theory:paragraphs(
   "DEFAULT подставляет значение, когда столбец пропущен при создании строки или запрошен DEFAULT. Явный NULL не заменяется. CHECK отклоняет только FALSE: при NULL сравнение может дать UNKNOWN и пройти. Значение по умолчанию тоже проходит ограничения. | Жаңа жолда баған көрсетілмесе немесе DEFAULT сұралса, әдепкі мән қойылады. Тікелей берілген NULL ауыстырылмайды. CHECK тек FALSE нәтижесін қабылдамайды: NULL бар салыстыру UNKNOWN болып, тексеруден өтуі мүмкін. Әдепкі мән де шектеулерге бағынады. | DEFAULT supplies a value when a column is omitted for a new row or DEFAULT is requested. Explicit NULL is not replaced. CHECK rejects only FALSE: a comparison with NULL can be UNKNOWN and pass. Defaults must satisfy constraints too.",
   "Здесь для numeric(12,2) берём только конечные суммы с не более чем 10 цифрами до точки и двумя после неё. Не проверяем NaN и округление. Для текста тоже можно задать CHECK: btrim(tag) убирает крайние пробелы, а CHECK (btrim(tag) <> '') не пропустит ни пустую строку, ни одни пробелы. От NULL отдельно нужен NOT NULL. | Мұнда numeric(12,2) үшін бүтін бөлігінде ең көбі 10, бөлшек бөлігінде ең көбі 2 цифры бар ақырлы сомаларды аламыз. NaN мен дөңгелектеуді қарастырмаймыз. Мәтінге де CHECK қоюға болады: btrim(tag) шеткі бос орындарды алып тастайды. CHECK (btrim(tag) <> '') бос жолды да, жалғыз бос орындардан тұратын жолды да өткізбейді. NULL үшін бөлек NOT NULL қажет. | For numeric(12,2) we consider only finite amounts with at most 10 digits before the point and two after it. NaN and rounding are out of scope. Text can have a CHECK too: btrim(tag) strips surrounding spaces, so CHECK (btrim(tag) <> '') blocks empty or space-only text. Add NOT NULL separately to block NULL."),
  plain:paragraphs(
   "Если остаток не передали, получится ноль. Если передали NULL, сработает NOT NULL. От минуса защищает CHECK, а не DEFAULT. | Қалдық берілмесе, нөл қойылады. NULL берілсе, NOT NULL оны өткізбейді. Теріс санды DEFAULT емес, CHECK тоқтатады. | Omit the balance to get zero. Send NULL and NOT NULL blocks it. CHECK, not DEFAULT, stops a negative value.",
   "Для seats integer NOT NULL DEFAULT 1 CHECK (seats > 0) пропуск даёт 1, явный 0 отклоняется. | seats integer NOT NULL DEFAULT 1 CHECK (seats > 0) үшін мән берілмесе 1 қойылады, ал 0 өтпейді. | With seats integer NOT NULL DEFAULT 1 CHECK (seats > 0), omission yields 1 and an explicit 0 fails."),
  example:{diagram:true,
   description:t("Определение столбца: пропуск даёт 0, сумма 0.01 проходит, а −0.01 не проходит. Ноль входит в диапазон. | Баған сипаттамасы: мән көрсетілмесе 0 қойылады, 0.01 өтеді, −0.01 өтпейді. Нөл аралыққа кіреді. | Column definition: omission yields 0, 0.01 passes, and −0.01 fails. Zero is included."),
   code:`balance numeric(12,2) NOT NULL DEFAULT 0 CHECK (balance >= 0)`},
  mistake:t("Условия > 0 и >= 0 расходятся на нуле. Проверь именно его, в том числе когда ноль подставлен автоматически. | > 0 мен >= 0 шарттары нөлде әртүрлі нәтиже береді. Нөл автоматты түрде қойылса да, оны тексер. | The conditions > 0 and >= 0 differ at zero. Test zero even when it comes from a default."),
  question:ddlQuick[5],
  taskIds:[ddlTaskIds[3]],sourceIds:["pg-ddl-ddl-default","pg-ddl-ddl-constraints","pg-ddl-datatype-numeric","pg-ddl-functions-string","pg-ddl-primer"],
 },
 {
  id:'pg-ddl-references',
  title:t("Связь двух таблиц | Екі кестенің байланысы | Linking two tables"),
  goal:t("Прочитать связь один ко многим в двух определениях таблиц. | Екі кестеден «бірден көпке» байланысын анықта. | Read a one-to-many link across two table definitions."),
  theory:paragraphs(
   "Простой FOREIGN KEY требует, чтобы каждое значение, кроме NULL, совпадало с ключом родительской строки. В примере цель ссылки — PRIMARY KEY. NOT NULL делает ссылку обязательной. UNIQUE на столбце ссылки лишил бы клиента возможности иметь два счёта. | Бір бағанды FOREIGN KEY әрбір NULL емес мәннің ата-аналық кестедегі кілтке сәйкес келуін талап етеді. Мысалда сілтеме PRIMARY KEY өрісіне бағытталған. NOT NULL сілтемені міндетті етеді. Сілтеме бағанына UNIQUE қойсақ, клиент екі шот аша алмайды. | A single-column FOREIGN KEY requires every non-NULL value to match a parent key. Here the target is a PRIMARY KEY. NOT NULL makes the link mandatory. UNIQUE on the referencing column would prevent one customer from having two accounts.",
   "Записи customer_id bigint REFERENCES demo13_customers(id) и отдельное FOREIGN KEY (customer_id) REFERENCES demo13_customers(id) на том же столбце задают одну связь. Сначала опиши родителя: на него ссылается дочерняя таблица. | customer_id bigint REFERENCES demo13_customers(id) және сол бағанға бөлек жазылған FOREIGN KEY (customer_id) REFERENCES demo13_customers(id) бірдей байланыс береді. Алдымен ата-аналық кестені сипатта, оған еншілес кесте сілтейді. | The column form customer_id bigint REFERENCES demo13_customers(id) and a separate FOREIGN KEY (customer_id) REFERENCES demo13_customers(id) on the same column express the same link. Define the parent before the table referencing it."),
  plain:paragraphs(
   "Внешний ключ не создаёт клиента. Он проверяет, что владелец уже есть. Время регистрации заполняется автоматически, если пропустить created_at. | Сыртқы кілт клиент құрмайды. Ол шот иесінің бар екенін тексереді. created_at көрсетілмесе, тіркелу уақыты автоматты түрде қойылады. | The foreign key does not create a customer. It checks that the owner exists. The registration time is filled in automatically if created_at is omitted.",
   "В каталоге есть автор 5. Две книги могут ссылаться на 5. Ссылка на отсутствующего автора 6 не пройдёт. | Каталогта 5 нөмірлі автор бар. Екі кітап та 5-ке сілтеме жасай алады. Жоқ авторға, яғни 6-ға, сілтеме өтпейді. | Author 5 exists. Two books may reference 5. A reference to missing author 6 fails."),
  example:{diagram:true,
   description:t("Учебный банк, только для чтения. Сначала найди ключ клиента, затем ссылку счёта. Две последние настройки этой ссылки разберём в следующем уроке. | Оқу банкі, тек оқуға арналған. Алдымен клиент кілтін, содан кейін шоттағы сілтемені тап. Соңғы екі баптауды келесі сабақта талдаймыз. | Fictional bank, for reading only. Find the customer key, then the account link. The next lesson unpacks the final two actions."),
   code:`CREATE TABLE demo13_customers (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name varchar(100) NOT NULL,
  email varchar(255) UNIQUE,
  created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE demo13_accounts (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  customer_id bigint NOT NULL,
  balance numeric(12,2) NOT NULL DEFAULT 0 CHECK (balance >= 0),
  FOREIGN KEY (customer_id) REFERENCES demo13_customers(id)
    ON DELETE RESTRICT ON UPDATE CASCADE
);`},
  mistake:t("NOT NULL не гарантирует существования клиента: вымышленный номер 999 тоже не NULL. Для проверки владельца нужна связь. | NOT NULL клиенттің барын растамайды: ойдан алынған 999 саны да NULL емес. Шот иесін тексеру үшін байланыс қажет. | NOT NULL cannot prove that the customer exists. A made-up ID of 999 is not NULL either. A reference checks the owner."),
  taskIds:[],sourceIds:["pg-ddl-ddl-constraints","pg-ddl-ddl-default","pg-ddl-sql-createtable","pg-ddl-designing"],
 },
 {
  id:'pg-ddl-actions',
  title:t("Что происходит со ссылками? | Сілтемелерге не болады? | What happens to references?"),
  goal:t("Выбрать разные правила для удаления строки и изменения ключа. | Жолды жою мен кілтті өзгертуге бөлек ереже таңда. | Choose distinct rules for row deletion and key changes."),
  theory:paragraphs(
   "ON DELETE задаёт реакцию на удаление родительской строки, ON UPDATE — на изменение её ключа. Без явного действия применяется NO ACTION: нарушенная связь не пройдёт на момент проверки. RESTRICT не откладывает запрет. CASCADE распространяет удаление на связанные строки или новое значение ключа на их ссылки. SET NULL и SET DEFAULT допустимы, только если результат не нарушает других правил. | ON DELETE ата-аналық жол өшірілгенде, ON UPDATE оның кілті өзгергенде не болатынын анықтайды. Әдепкі әрекет NO ACTION: тексеру сәтінде бұзылған байланыс өтпейді. RESTRICT тыйымды кейінге қалдырмайды. CASCADE байланысты жолдарды да өшіреді немесе олардың сілтемелеріне жаңа кілтті көшіреді. SET NULL және SET DEFAULT нәтижесі басқа ережелерді бұзбауы керек. | ON DELETE concerns removal of a parent row; ON UPDATE concerns a change to its referenced key. The default NO ACTION rejects a broken link at check time. RESTRICT cannot defer that prohibition. CASCADE propagates deletion to dependent rows or copies a changed key to their references. SET NULL and SET DEFAULT must still satisfy other constraints.",
   "При обычной немедленной проверке NO ACTION тоже блокирует удаление с оставшимися ссылками. Если для внешнего ключа разрешили отложить проверку до конца транзакции, NO ACTION позволяет до проверки исправить ссылки. Запрет RESTRICT так отложить нельзя. | Бірден тексергенде NO ACTION да сілтемесі қалған жолды жоюға жол бермейді. Егер сыртқы кілтті тексеруді транзакция соңына қалдыруға рұқсат болса, NO ACTION кезінде сілтемелерді тексеруге дейін түзетуге болады. RESTRICT тыйымын бұлай кейінге қалдыруға болмайды. | With immediate checking, NO ACTION also blocks a deletion that leaves dangling references. When foreign key checks can be deferred to the end of a transaction, NO ACTION allows time to repair the links. The RESTRICT prohibition cannot be deferred that way."),
  plain:paragraphs(
   "В учебном банке нельзя удалить клиента, пока на него ссылаются счета. Изменение имени не меняет customer_id. Действие по обновлению относится к ключу. | Оқу банкінде шоттары бар клиентті өшіруге болмайды. Аты өзгерсе, customer_id өзгермейді. Жаңарту әрекеті кілтке қатысты. | The training bank blocks removal of a customer with accounts. Renaming the customer does not change customer_id: the update action concerns the key.",
   "Код филиала A сменился на B. При ON UPDATE CASCADE ссылки A стали B, а номера счетов остались прежними. | Бөлімше коды A-дан B-ға өзгерді. ON UPDATE CASCADE кезінде A сілтемелері B болды, шот нөмірлері өзгермеді. | A branch code changes from A to B. ON UPDATE CASCADE changes the A references to B, not the account numbers."),
  example:{diagram:true,
   description:t("Фрагмент связи. Для смены кода рассматриваем обычный изменяемый ключ филиала, а не автоматический номер GENERATED ALWAYS. | Байланыс үзіндісі. Кодты ауыстыру үшін GENERATED ALWAYS автоматты нөмірін емес, бөлімшенің өзгеретін кәдімгі кілтін аламыз. | Part of a reference. For a code change, consider a regular editable branch key, not a GENERATED ALWAYS number."),
   code:`ON DELETE RESTRICT ON UPDATE CASCADE`},
  mistake:t("ON UPDATE CASCADE не копирует все изменения родителя. Если у филиала сменился адрес, а код прежний, ссылки не изменятся. | ON UPDATE CASCADE ата-аналық жолдағы барлық өзгерісті көшірмейді. Бөлімшенің мекенжайы өзгеріп, коды сол күйінде қалса, сілтемелер өзгермейді. | ON UPDATE CASCADE does not copy every parent edit. A branch address change leaves the links unchanged when the code stays the same."),
  question:ddlQuick[7],
  taskIds:[ddlTaskIds[4]],sourceIds:["pg-ddl-ddl-constraints","pg-ddl-sql-createtable"],
 },
 {
  id:'pg-ddl-alter',
  title:t("Изменить или убрать таблицу? | Кестені өзгерту ме, әлде жою ма? | Change a table or remove it?"),
  goal:t("Проверить последствия для старых строк и зависимых объектов. | Бұрынғы жолдар мен тәуелді нысандарға әсерін тексер. | Predict effects on old rows and dependent objects."),
  theory:paragraphs(
   "ALTER TABLE меняет определение существующей таблицы. Новый столбец без значения по умолчанию даёт NULL для старых строк. Установка DEFAULT позже не заполняет их задним числом. Обычное SET NOT NULL не пройдёт, пока есть NULL. DROP TABLE удаляет и таблицу, и её данные. По умолчанию RESTRICT препятствует удалению при внешних зависимостях; CASCADE может затронуть и зависимые объекты. | ALTER TABLE бар кестенің анықтамасын өзгертеді. Әдепкі мәнсіз қосылған бағанда бұрынғы жолдар үшін NULL тұрады. Кейін қойылған DEFAULT оларды кері толтырмайды. NULL бар кезде әдеттегі SET NOT NULL өтпейді. DROP TABLE кестені деректерімен бірге жояды. Әдепкі RESTRICT сыртқы тәуелділіктер болса жоюды тоқтатады, ал CASCADE тәуелді нысандарға да әсер етуі мүмкін. | ALTER TABLE changes an existing table definition. Adding a column without a default leaves old rows with NULL in that column. Setting a default later does not backfill them. Ordinary SET NOT NULL fails while NULLs remain. DROP TABLE removes both the table and its data. RESTRICT, the default, blocks removal when outside dependencies exist; CASCADE can affect dependent objects too.",
   "Зависимость от внешнего ключа существует даже в пустой таблице. При DROP TABLE родителя с CASCADE в таком примере исчезло бы ограничение внешнего ключа у дочерней таблицы, а не сама дочерняя таблица. Это не ON DELETE CASCADE для строк. | Сыртқы кілтке тәуелділік бос кестеде де бар. Бұл мысалда ата-аналық кестені DROP TABLE және CASCADE арқылы жойса, еншілес кесте емес, оның сыртқы кілт шектеуі жойылар еді. Бұл жолдарға арналған ON DELETE CASCADE емес. | A foreign key dependency exists even in an empty table. In this example, dropping the parent with DROP TABLE and CASCADE would remove the foreign key constraint on the child, not the child table. This is different from ON DELETE CASCADE on rows."),
  plain:paragraphs(
   "Для нового поля не нужно удалять таблицу и начинать заново. Сначала выясни, что увидят в нём старые строки. | Жаңа өріс үшін кестені жойып, бәрін басынан бастаудың қажеті жоқ. Алдымен бұрынғы жолдардағы өріс қандай болатынын анықта. | You do not need to throw the table away to add a field. First ask what existing rows will show.",
   "В старых билетах поле gate содержит NULL. Новый DEFAULT 'A' для gate не присвоит этим билетам выход A. | Ескі билеттерде gate мәні NULL. gate үшін жаңа DEFAULT 'A' сол билеттерге A қақпасын бермейді. | Older tickets have NULL in gate. A new DEFAULT 'A' on gate does not assign gate A to those tickets."),
  example:{diagram:true,
   description:t("Только мысленный эксперимент. В demo13_scratch уже есть две строки. Прочитай команды по порядку: сначала появляется столбец, затем меняется правило для будущих строк. | Бұл тек ойша тәжірибе. demo13_scratch кестесінде екі жол бар. Алдымен баған қосылады, содан кейін болашақ жолдарға арналған ереже өзгереді. | A thought experiment only. Two rows already exist in demo13_scratch. Read in order: the column is added first, then the rule for future rows changes."),
   code:`ALTER TABLE demo13_scratch ADD COLUMN label text;
ALTER TABLE demo13_scratch ALTER COLUMN label SET DEFAULT 'new';`},
  mistake:t("Не удаляй таблицу ради новой настройки. Сначала нужно разобраться, что делать с пропусками в уже сохранённых строках. | Жаңа баптау үшін кестені жойма. Алдымен сақталған жолдардағы бос мәндерді қалай өңдеу керегін шеш. | Do not discard a table to change a rule. Decide how to handle missing values in existing rows first."),
  taskIds:[ddlTaskIds[5],ddlTaskIds[6]],sourceIds:["pg-ddl-ddl-alter","pg-ddl-sql-altertable","pg-ddl-sql-droptable"],
 },
];
