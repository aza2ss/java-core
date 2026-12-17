import {ddlTaskIds,literal,t} from './ddl-data.mjs';

// Choices name rules, not executable statements. Never concatenate or run a selection.
const field=(id,label,explain,options)=>({
 id,label:t(label),explain:t(explain),
 options:options.map(([id,caption])=>({id,label:caption.includes(' | ')?t(caption):literal(caption)})),
});
const task=(index,stage,title,prompt,diagram,fields,solutions)=>({
 id:ddlTaskIds[index],kind:'schema',stage,title:t(title),prompt:t(prompt),diagram,
 fields,solutions,independent:stage==='capstone',
});
const noRule='Без ограничения | Шектеусіз | No constraint';
const removeOptions=[['deferred','NO ACTION'],['cascade','CASCADE'],['restrict','RESTRICT']];
const renameOptions=[['cascade','CASCADE'],['restrict','RESTRICT'],['clear','SET NULL']];
const deleteRule=explain=>field('remove','Удаление родителя: ON DELETE | Ата-аналық жолды жою: ON DELETE | Parent removal: ON DELETE',
 explain,removeOptions);
const updateRule=explain=>field('rename','Изменение кода: ON UPDATE | Кодты өзгерту: ON UPDATE | Code change: ON UPDATE',
 explain,renameOptions);

export const ddlTasks=[
 task(0,'A','Подпись на ярлыке | Белгідегі жазу | Label fields',
  "Собери таблицу ярлыков: code обязателен, note можно не указывать. Оба столбца текстовые, повторы допустимы. | Белгілер кестесін құрастыр: code міндетті, note бермеуге болады. Екі баған да мәтін, қайталауға болады. | Build a labels table: code is required, note is optional. Both are text, duplicates allowed.",
  'labels (code text, note text)',
  [
   field('code','Правило для code | code ережесі | Rule for code',
    "Строка (NULL, 'x') не годится. При этом два ярлыка могут иметь один и тот же code. | (NULL, 'x') жолы жарамайды. Бірақ екі белгіде бірдей code болуы мүмкін. | The row (NULL, 'x') must fail. Two labels may still share the same code.",
    [['free','text'],['required','text NOT NULL'],['unique','text NOT NULL UNIQUE']]),
   field('note','Правило для note | note ережесі | Rule for note',
    "Нужны и ('x', NULL), и два одинаковых примечания. Требование значения или уникальности было бы лишним. | ('x', NULL) да, екі бірдей ескертпе де өтуі керек. Мәнді немесе бірегейлікті талап ету артық. | Allow ('x', NULL) as well as repeated notes. Requiring a value or uniqueness would be too strict.",
    [['unique','text UNIQUE'],['required','text NOT NULL'],['free','text']]),
  ],[{code:'required',note:'free'}]),

 task(1,'A','Номер талона | Талон нөмірі | Ticket number',
  "Выбери правила для автоматически выдаваемого первичного номера. Обычная ручная подстановка запрещена. | Автоматты берілетін бастапқы кілтке ережелер таңда. Әдеттегі қолмен енгізуге тыйым сал. | Choose rules for an automatically assigned primary key. Reject ordinary manual entry.",
  'tickets (id bigint)',
  [
   field('generator','Режим выдачи id | id беру режимі | ID generation mode',
    'Если id не указан, нужен новый номер. При обычной попытке указать 77 нужен отказ. BY DEFAULT разрешил бы 77. | id берілмесе жаңа нөмір керек. Әдеттегідей 77 енгізсе, ол өтпеуі керек. BY DEFAULT 77 мәнін қабылдар еді. | Omission needs a new number. Supplying 77 normally must fail. BY DEFAULT would allow 77.',
    [['always','IDENTITY · ALWAYS'],['manual','Без генератора | Генераторсыз | No generator'],['by-default','IDENTITY · BY DEFAULT']]),
   field('key','Роль столбца id | id бағанының рөлі | Role of id',
    'Если счётчик снова предложит занятый номер, генератор сам не остановит дубль. UNIQUE исключит дубль, но не объявит id первичным ключом. | Санауыш алынған нөмірді қайта берсе, генератор қайталауды өзі тоқтатпайды. UNIQUE оны тоқтатады, бірақ id бастапқы кілт болмайды. | A counter may propose a used number again. UNIQUE blocks a duplicate but does not designate id as the primary key.',
    [['unique','UNIQUE'],['primary','PRIMARY KEY'],['none',noRule]]),
  ],[{generator:'always',key:'primary'}]),

 task(2,'B','Справочник отделений | Бөлімшелер анықтамалығы | Branch directory',
  "Почта необязательна, указанные адреса не повторяются. Пара «город и номер отделения» уникальна, оба значения обязательны. | Пошта міндетті емес, көрсетілген мекенжай қайталанбайды. Қала мен бөлімше нөмірінің жұбы бірегей, екі мән де міндетті. | Email is optional, supplied addresses cannot repeat. City and branch number form a unique pair; both are required.",
  'branches (email text, city text, branch_no integer)',
  [
   field('email','Почта отделения | Бөлімше поштасы | Branch email',
    "Два отделения могут оставить email пустым (NULL), но не могут оба указать 'x'. | Екі бөлімшеде де email мәні NULL болуы мүмкін, бірақ екеуіне бірдей 'x' беруге болмайды. | Two branches may both leave email NULL, but may not both supply 'x'.",
    [['required-unique','NOT NULL UNIQUE'],['free',noRule],['optional-unique','UNIQUE']]),
   field('pair','Правила для пары (city, branch_no) | (city, branch_no) жұбына ереже | Rules for (city, branch_no)',
    "Разреши (A,1), (B,1) и (A,2), но не повтор (A,1) и не (NULL,3) или (A,NULL). Другого первичного ключа нет: подойдёт и составной ключ, и уникальная пара с двумя обязательными полями. | (A,1), (B,1), (A,2) өтсін. (A,1) қайталанбасын, (NULL,3) пен (A,NULL) өтпесін. Өзге бастапқы кілт жоқ: құрама кілт те, міндетті екі бағаннан тұратын бірегей жұп та жарайды. | Allow (A,1), (B,1) and (A,2), but not another (A,1), (NULL,3) or (A,NULL). No other primary key exists: a composite primary key and a unique pair with both fields required both work.",
    [['nullable','Только UNIQUE пары | Тек жұпқа UNIQUE | UNIQUE pair only'],
     ['primary','PRIMARY KEY пары | Жұпқа PRIMARY KEY | Pair as PRIMARY KEY'],
     ['individual','UNIQUE по отдельности | Әрқайсысына UNIQUE | UNIQUE separately'],
     ['unique','UNIQUE пары + оба NOT NULL | Жұпқа UNIQUE + екі NOT NULL | UNIQUE pair + both NOT NULL']]),
  ],[{email:'optional-unique',pair:'unique'},{email:'optional-unique',pair:'primary'}]),

 task(3,'debug','Нулевой начальный баланс | Бастапқы нөлдік қалдық | Zero opening balance',
  "Исправь определение ниже. Когда сумму пропускают, нужен 0. Явный NULL и отрицательные суммы недопустимы, ноль разрешён. Берём только конечные суммы, у которых до десяти цифр до точки и до двух после неё. | Төмендегі анықтаманы түзет. Сома берілмесе, 0 қойылсын. NULL мен теріс сомаға болмайды, нөлге болады. Бүтін бөлігінде ең көбі он, бөлшек бөлігінде ең көбі екі цифры бар ақырлы сомаларды ғана аламыз. | Repair the definition below. Omission must give 0. Reject explicit NULL and negative amounts; allow zero. Consider only finite amounts with up to ten digits before the point and up to two after it.",
  'balance numeric(12,2) DEFAULT 0 CHECK (balance > 0)',
  [
   field('default','Если balance пропущен | balance берілмесе | If balance is omitted',
    'Новый счёт без внесённых средств должен получить 0, а не единицу и не NULL. | Қаражат түспеген жаңа шотқа 1 немесе NULL емес, 0 қойылуы керек. | An unfunded new account should start at 0, not 1 or NULL.',
    [['one','DEFAULT 1'],['zero','DEFAULT 0'],['none','Без DEFAULT | DEFAULT жоқ | No DEFAULT']]),
   field('missing','Явный NULL | Тікелей берілген NULL | Explicit NULL',
    'Для NULL сравнение даёт UNKNOWN. Одно сравнение с нулём не остановит пропуск, а DEFAULT его не заменит. | NULL үшін салыстыру UNKNOWN береді. Нөлмен салыстыру оны тоқтатпайды, DEFAULT оны алмастырмайды. | A comparison with NULL gives UNKNOWN. A zero comparison alone cannot block it and a default cannot replace it.',
    [['forbidden','NOT NULL'],['allowed','NULL разрешён | NULL рұқсат | Allow NULL']]),
   field('amount','Условие внутри CHECK | CHECK ішіндегі шарт | Condition inside CHECK',
    'Проверь границу: 0 и 0.01 допустимы, −0.01 нет. Строгий знак исключит и начальный ноль. | Шекараны тексер: 0 мен 0.01 өтеді, −0.01 өтпейді. Қатаң белгі бастапқы нөлді де өткізбейді. | Check the boundary: 0 and 0.01 pass, −0.01 fails. A strict inequality would exclude the starting zero.',
    [['positive','balance > 0'],['minimum','balance >= 0'],['negative','balance <= 0'],['reversed','0 <= balance']]),
  ],[{default:'zero',missing:'forbidden',amount:'minimum'},{default:'zero',missing:'forbidden',amount:'reversed'}]),

 task(4,'B','Филиал сменил код | Бөлімше коды өзгерді | Branch code changes',
  "Код филиала — текстовый первичный ключ. У счёта один существующий филиал, у филиала может быть много счетов. Даже если проверку внешнего ключа отложили, сразу запрещай удалять филиал со счетами. При смене кода обновляй ссылки. | Бөлімше коды — мәтіндік бастапқы кілт. Әр шот бар бөлімшеге тиесілі, бір бөлімшеде бірнеше шот болуы мүмкін. Сыртқы кілтті тексеру кейінге қалса да, шоттары бар бөлімшені жоюға бірден тыйым сал. Код өзгерсе, сілтемелерді жаңарт. | A branch code is a text primary key. Each account needs one existing branch. A branch may have many accounts. Even with deferred foreign key checking, block removal of a referenced branch immediately. Propagate code changes.",
  'branches (code text [PK]): A\naccounts (id, branch_code text)',
  [
   field('link','Связь branch_code с branches.code | branch_code мен branches.code байланысы | Link branch_code to branches.code',
    'Разреши два счёта со ссылкой A, но не NULL и не X. У X нет родителя, а два A не должны конфликтовать. | A коды бар екі шот өтсін, NULL мен X өтпесін. X үшін бөлімше жоқ, ал екі A қайшылық туғызбайды. | Allow two accounts pointing to A, but not NULL or X. X has no parent and the two A links must not collide.',
    [['optional','FK'],['unique','FK + NOT NULL + UNIQUE'],['required','FK + NOT NULL'],['missing','Только NOT NULL | Тек NOT NULL | NOT NULL only']]),
   deleteRule('Если на A ссылается счёт, удаление должно остановиться сразу. При отложенной проверке NO ACTION дало бы время изменить ссылки. | Шот A-ға сілтесе, жою бірден тоқтауы керек. Тексеру кейінге қалса, NO ACTION сілтемені өзгертуге уақыт береді. | When an account references A, deletion must stop immediately. With deferred checks, NO ACTION could allow time to repair references.'),
   updateRule('Если A стал B, оба счёта должны ссылаться на B, а не потерять филиал и не помешать смене кода. | A орнына B келсе, екі шот та B-ға сілтесін, бөлімшесін жоғалтпасын және өзгеріске кедергі жасамасын. | When A becomes B, both accounts must point to B, neither losing the branch nor preventing its code change.'),
  ],[{link:'required',remove:'restrict',rename:'cascade'}]),

 task(5,'C','Старые и новые записи | Бұрынғы және жаңа жазбалар | Old and new records',
  "В двух старых записях появился label без DEFAULT. Затем задан DEFAULT 'new'. Предскажи значения старых строк, новой строки без label и результат SET NOT NULL. | Екі ескі жазбаға DEFAULT жоқ label қосылды. Содан кейін DEFAULT 'new' берілді. Ескі жолдарды, label көрсетілмеген жаңа жолды және SET NOT NULL нәтижесін болжа. | Add label without a default to two existing records, then set DEFAULT 'new'. Predict the old values, a new row omitting label, and SET NOT NULL.",
  "demo13_scratch (id): 1, 2\n+ label text\n→ DEFAULT 'new'\n+ (id: 3)\n→ SET NOT NULL ?",
  [
   field('old','label у строк 1 и 2 | 1 және 2-жолдағы label | label in rows 1 and 2',
    "Когда появился столбец, значения по умолчанию ещё не было. Позднее правило не изменит эти два пропуска. | Баған қосылғанда әдепкі мән әлі болмады. Кейінгі ереже сол екі бос мәнді өзгертпейді. | There was no default when the column appeared. The later rule does not fill either gap.",
    [['defaulted',"'new', 'new'"],['nulls','NULL, NULL'],['empty',"'', ''"]]),
   field('next','label у строки 3 | 3-жолдағы label | label in row 3',
    "В третьей строке значение пропущено уже после установки DEFAULT. Это не то же самое, что явно передать NULL. | Үшінші жолда мән DEFAULT орнатылғаннан кейін берілмеді. Бұл NULL мәнін тікелей беруден өзгеше. | Row 3 omits the value after the default is set. That differs from explicitly providing NULL.",
    [['null','NULL'],['blocked','Строка не добавится | Жол қосылмайды | Row rejected'],['defaulted',"'new'"]]),
   field('tighten','Итог попытки SET NOT NULL | SET NOT NULL нәтижесі | Outcome of SET NOT NULL',
    'Достаточно одного старого NULL, чтобы проверка не прошла. Пересоздание с потерей данных не заменяет исправление старых строк. | Бір ескі NULL болса да тексеру өтпейді. Деректі жоғалтып, кестені қайта құру бұрынғы жолдарды түзетпейді. | One old NULL is enough to prevent validation. Recreating the table at the cost of data is not a repair.',
    [['blocked','Отказ | Қабылданбайды | Fails'],['passed','Успех | Орындалады | Succeeds'],
     ['recreate','Таблица пересоздастся | Кесте қайта құрылады | Table recreated']]),
  ],[{old:'nulls',next:'defaulted',tighten:'blocked'}]),

 task(6,'capstone','Библиотека: книги и экземпляры | Кітапхана: кітаптар мен даналар | Library: books and copies',
  "У книги обязательный уникальный текстовый код. Пустая строка и одни пробелы запрещены. У экземпляра есть автоматический первичный номер без обычного ручного ввода, обязательная ссылка на книгу и обязательный целый номер экземпляра от 1, уникальный в пределах книги. Запрети удалять книгу с экземплярами сразу, даже при отложенной проверке ссылок. Изменённый код перенеси в ссылки. | Кітап коды міндетті әрі бірегей мәтін болуы керек. Бос жолға да, тек бос орындардан тұратын кодқа да болмайды. Әр данаға әдеттегі қолмен енгізуге болмайтын автоматты бастапқы кілт, кітапқа міндетті сілтеме және сол кітап ішінде қайталанбайтын, кемінде 1 болатын міндетті бүтін дана нөмірі керек. Сілтемені тексеру кейінге қалса да, даналары бар кітапты жоюға бірден тыйым сал. Жаңа код сілтемелерге көшсін. | A book code is required, unique text. Reject empty codes and codes made of spaces alone. Give each copy an automatic primary ID protected from ordinary manual entry, a required book link and a required integer copy number of at least 1, unique per book. Block deletion of a book with copies immediately even with deferred reference checks. Propagate book code changes to links.",
  'books (code text)\ncopies (id bigint, book_code text, copy_no integer)',
  [
   field('code','Ключ books.code | books.code кілті | Key for books.code',
    'Нельзя записать вторую книгу с тем же кодом A или книгу с NULL. Для ссылки годится и первичный ключ, и обязательный уникальный код. | A коды бар екінші кітап та, NULL коды бар кітап та өтпеуі керек. Сілтеме үшін бастапқы кілт те, міндетті бірегей код та жарайды. | Reject a second book with code A and a book with NULL. Either a primary key or a required unique code can be referenced.',
    [['optional','UNIQUE'],['primary','PRIMARY KEY'],['free','NOT NULL'],['unique','NOT NULL UNIQUE']]),
   field('blank','Проверка текста кода | Код мәтінін тексеру | Code text check',
    "Даже три пробела — не NULL и не пустая строка. Проверь, что после удаления пробелов по краям остаётся хотя бы символ. | Үш бос орын NULL емес, бос жол да емес. Шеттеріндегі бос орындарды алып тастағанда кемінде бір таңба қалсын. | Three spaces are neither NULL nor the empty string. At least one character must remain after stripping surrounding spaces.",
    [['nonempty',"CHECK (code <> '')"],['none',noRule],['trim',"CHECK (btrim(code) <> '')"]]),
   field('id','Правила для copies.id | copies.id ережелері | Rules for copies.id',
    'Обычная подстановка 77 должна завершиться отказом. Кроме генерации требуется первичный ключ на случай повтора номера. | 77 мәнін әдеттегі жолмен беру өтпеуі керек. Нөмір қайталанса, оны тоқтату үшін генератордан бөлек бастапқы кілт қажет. | Ordinary entry of 77 must fail. Generation alone does not enforce the primary key if a number repeats.',
    [['generator','IDENTITY · ALWAYS'],['always-key','IDENTITY · ALWAYS + PK'],['manual-key','IDENTITY · BY DEFAULT + PK']]),
   field('parent','Связь book_code с books.code | book_code мен books.code байланысы | Link book_code to books.code',
    'Пусть есть только книги A и B. У A могут быть два экземпляра. Ссылка X ведёт в никуда, NULL оставил бы экземпляр без книги. | Тек A және B кітаптары бар делік. A кітабының екі данасы болуы мүмкін. X коды жоқ, ал NULL болса, дана кітапсыз қалады. | Suppose only A and B exist. A can have two copies. X has no matching book; NULL would leave a copy without a book.',
    [['required','FK + NOT NULL'],['optional','FK'],['missing','Только NOT NULL | Тек NOT NULL | NOT NULL only'],['unique','FK + NOT NULL + UNIQUE']]),
   deleteRule('Даже один экземпляр A сразу блокирует удаление книги A. Нельзя откладывать запрет или удалять экземпляры вместе с книгой. | A кітабының бір данасы болса да оны жою бірден тоқтауы керек. Тыйымды кейінге қалдыруға да, даналарды бірге жоюға да болмайды. | Even one copy of A must immediately prevent deletion of book A. Neither postponing the prohibition nor deleting the copies is allowed.'),
   updateRule('При замене A на C ссылки обоих экземпляров A меняются на C. Ссылка на B остаётся прежней. | A орнына C берілсе, A кітабының екі данасы да C-ға сілтейді. B сілтемесі өзгермейді. | When A becomes C, both copies of A must point to C. A link to B stays unchanged.'),
   field('number','Ограничения для целого copy_no | Бүтін copy_no шектеулері | Integer copy_no constraints',
    'Допусти 1, отклони 0, −1 и NULL. Для целых чисел «больше нуля» и «не меньше единицы» означают одно и то же. | 1 өтсін, 0, −1 мен NULL өтпесін. Бүтін сандар үшін «нөлден үлкен» мен «бірден кем емес» бірдей. | Accept 1; reject 0, −1 and NULL. For integers, greater than zero and at least one are equivalent.',
    [['zero','NOT NULL · copy_no >= 0'],['positive','NOT NULL · copy_no > 0'],['nullable','CHECK (copy_no >= 1)'],['minimum','NOT NULL · copy_no >= 1']]),
   field('scope','Где нельзя повторять номер? | Нөмір қайда қайталанбауы керек? | Where must the number be unique?',
    'Прими (A,1), (A,2), (B,1), но отклони ещё одну пару (A,1). Отдельный id может различаться у дублей. | (A,1), (A,2), (B,1) өтсін, екінші (A,1) өтпесін. Қайталанатын жұптардың id мәндері бөлек бола алады. | Accept (A,1), (A,2) and (B,1), but reject another (A,1). Repeated pairs could still have different IDs.',
    [['global','UNIQUE (copy_no)'],['book','UNIQUE (book_code, copy_no)'],['none',noRule]]),
  ],['primary','unique'].flatMap(code=>['minimum','positive'].map(number=>({
   code,blank:'trim',id:'always-key',parent:'required',remove:'restrict',rename:'cascade',number,scope:'book',
  })))),
];
