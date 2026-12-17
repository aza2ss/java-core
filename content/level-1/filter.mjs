import {databaseIntro} from './database-intro.mjs';

// PostgreSQL 18. Every executable example uses the established fictional clients.
function t(value){
 const parts=value.split('\n\n').map(p=>p.split(' | '));
 if(parts.some(p=>p.length!==3||p.some(v=>!v.trim())))throw Error('Expected RU, KK and EN: '+value);
 return Object.fromEntries(['ru','kk','en'].map((key,index)=>[key,parts.map(p=>p[index]).join('\n\n')]));
}
const [where,comparison,logic,membership,patterns,precedence,morgunov]=
 ['pg18-where','pg18-comparison','pg18-logic','pg18-membership','pg18-patterns','pg18-precedence','morgunov-filters'];
const ref=(id,url,title,relevance)=>({id,url,title:t(title),relevance:t(relevance)});
const pg='https://www.postgresql.org/docs/18/';
const sources=[
 ref(where,pg+'queries-table-expressions.html#QUERIES-WHERE','PostgreSQL 18: WHERE | PostgreSQL 18: WHERE | PostgreSQL 18: WHERE',
  'Условие отбирает строки, для которых результат истинен. | Шарт нәтижесі ақиқат жолдарды таңдайды. | The row filter retains conditions that evaluate to true.'),
 ref(comparison,pg+'functions-comparison.html','PostgreSQL 18: сравнения | PostgreSQL 18: салыстырулар | PostgreSQL 18: comparisons',
  'Операторы сравнения, границы BETWEEN и проверки NULL. | Салыстыру амалдары, BETWEEN шектері және NULL тексерістері. | Comparison operators, BETWEEN boundaries, and NULL tests.'),
 ref(logic,pg+'functions-logical.html','PostgreSQL 18: логические операции | PostgreSQL 18: логикалық амалдар | PostgreSQL 18: logical operators',
  'Таблицы истинности AND, OR и NOT, включая неизвестное значение. | Белгісіз мәнді қоса AND, OR және NOT ақиқаттық кестелері. | Truth tables for AND, OR and NOT, including unknown.'),
 ref(membership,pg+'functions-comparisons.html','PostgreSQL 18: сравнение со списком | PostgreSQL 18: тізіммен салыстыру | PostgreSQL 18: list comparisons',
  'IN и результат сравнения, когда встречается NULL. | IN және NULL кездескендегі салыстыру нәтижесі. | IN and how NULL affects list comparison.'),
 ref(patterns,pg+'functions-matching.html','PostgreSQL 18: шаблоны | PostgreSQL 18: үлгілер | PostgreSQL 18: pattern matching',
  'Как LIKE, ILIKE, % и _ работают со всей строкой. | LIKE, ILIKE, % және _ бүкіл мәтін жолында қалай жұмыс істейтіні. | How LIKE, ILIKE, % and _ match the entire string.'),
 ref(precedence,pg+'sql-syntax-lexical.html#SQL-PRECEDENCE','PostgreSQL 18: приоритет операторов | PostgreSQL 18: амалдардың басымдығы | PostgreSQL 18: operator precedence',
  'Приоритет NOT, AND и OR и явная группировка скобками. | NOT, AND және OR басымдығы және жақшамен топтау. | NOT, AND and OR precedence and explicit grouping.'),
 ref(morgunov,'https://edu.postgrespro.ru/sql_primer.pdf','Е. П. Моргунов. PostgreSQL. Основы языка SQL | Е. П. Моргунов. PostgreSQL. SQL тілінің негіздері | E. P. Morgunov, PostgreSQL: SQL Basics',
  'Глава 6 «Запросы»: чтение условий выборки. Семантика проверена по PostgreSQL 18. | 6-тарау «Сұраулар»: жол таңдау шарттарын оқу. Семантика PostgreSQL 18 арқылы тексерілді. | Chapter 6, Queries, provides context for reading conditions. PostgreSQL 18 is the reference for behavior.')
];
const fixture=databaseIntro.fixture;
const rows=fixture.rows;
const names=(filter)=>rows.filter(filter).map(([id,name])=>[id,name]);
const ids=['pg-filter-after-id','pg-filter-conditions','pg-filter-in','pg-filter-between',
 'pg-filter-pattern','pg-filter-missing-city','pg-filter-independent'];
const task=(i,title,prompt,starter,columns,expectedRows,hints=[])=>({
 id:ids[i],title:t(title),prompt:t(prompt),starter,columns,expectedRows,independent:i===6,order:'any',hints:hints.map(t)
});
const tasks=[
 task(0,'Номера больше 102 | 102-ден үлкен нөмірлер | IDs greater than 102',
  'Из clients верни id и name для клиентов с id строго больше 102. Граница 102 не входит. Порядок строк не важен. | clients ішінен id мәні 102-ден қатаң үлкен клиенттердің id және name бағандарын қайтар. 102 шекке кірмейді. Жол реті маңызды емес. | Return id and name from clients for IDs strictly greater than 102. Do not include 102. Row order does not matter.',
  'SELECT id, name\nFROM clients\nWHERE id ... 102;', ['id','name'],names(([id])=>id>102),[
   'Сравнение относится к id, а не к name. | Салыстыру name емес, id үшін. | Compare id, not name.',
   'Нужен строгий знак «больше», без равенства. | Теңдіксіз қатаң «үлкен» белгісі керек. | Use strict greater than, without equality.'
  ]),
 task(1,'Две причины, одно обязательное правило | Екі себеп, бір міндетті ереже | Two reasons, one mandatory condition',
  'Верни id и name. Подходит клиент с городом Almaty или именем Dana, но в обоих случаях id должен быть не меньше 103. Порядок строк не важен. | id және name қайтар. Қаласы Almaty не аты Dana болса жарайды, бірақ екі жағдайда да id кемінде 103 болуы керек. Жол реті маңызды емес. | Return id and name. A client may qualify by having city Almaty or the name Dana, but either way id must be at least 103. Row order does not matter.',
  'SELECT id, name\nFROM clients\nWHERE (...) AND ...;', ['id','name'],names(([id,name,city])=>id>=103&&(city==='Almaty'||name==='Dana')),[
   'Сначала собери два альтернативных признака в одну группу. | Алдымен екі балама белгіні бір топқа жина. | Put the two alternative qualifications into one group.',
   'Окружи условие с OR скобками, затем добавь общий порог id через AND. | OR бар шартты жақшаға ал, кейін жалпы id шегін AND арқылы қос. | Put the OR expression in parentheses, then add the shared id cutoff using AND.'
  ]),
 task(2,'Два имени из списка | Тізімдегі екі ат | Two names from a list',
  'Из clients верни id и name для всех строк с точным именем Aida или Miras. Не убирай повторяющиеся имена; порядок строк не важен. Для тренировки попробуй IN. Автопроверка сравнивает результат и принимает эквивалентный запрос из поддерживаемых форм. | clients ішінен аты дәл Aida не Miras болатын барлық жолдың id және name бағандарын қайтар. Қайталанған аттарды алып тастама; жол реті маңызды емес. Жаттығу үшін IN қолданып көр. Автотексеру нәтижені салыстырады және қолдау көрсетілетін балама сұранысты қабылдайды. | Return id and name for every client whose exact name is Aida or Miras. Preserve repeated names; row order does not matter. Try IN for practice. The checker compares results and accepts equivalent queries that the editor supports.',
  'SELECT id, name\nFROM clients\nWHERE name IN (...);', ['id','name'],names(([,name])=>['Aida','Miras'].includes(name)),[
   'IN сравнивает с каждым значением из списка. | IN тізімнің әр мәнімен салыстырады. | IN tests equality against list items.',
   'Запиши два текстовых значения по отдельности в одинарных кавычках и раздели запятой. | Екі мәтін мәнін бөлек бір тырнақшаға алып, үтірмен бөл. | Quote each of the two text values separately and put a comma between them.'
  ]),
 task(3,'Диапазон с двумя границами | Екі шегі бар ауқым | A range with two included endpoints',
  'Верни только id от 102 до 103 включительно. Нужны обе границы и только один столбец; порядок строк не важен. | 102-ден 103-ке дейін шектерін қоса тек id қайтар. Екі шек те керек, баған біреу; жол реті маңызды емес. | Return only id values from 102 through 103 inclusive. Keep both endpoints and just one output column; row order does not matter.',
  'SELECT id\nFROM clients\nWHERE id BETWEEN ... AND ...;', ['id'],rows.filter(([id])=>id>=102&&id<=103).map(([id])=>[id]),[
   'У BETWEEN сначала нижняя, затем верхняя граница. | BETWEEN алдымен төменгі, кейін жоғарғы шекті алады. | BETWEEN starts with the lower endpoint, then the upper one.',
   'AND внутри BETWEEN связывает две границы одного диапазона. | BETWEEN ішіндегі AND бір ауқымның екі шегін байланыстырады. | The AND in BETWEEN connects the two endpoints of one range.'
  ]),
 task(4,'Начало имени по шаблону | Ат басын үлгімен табу | Match the start of a name',
  'Верни id и name. Имя должно начинаться буквой a, затем ровно один любой символ, затем d и любое продолжение, даже пустое. Регистр a и d не важен. Порядок строк не важен. | id және name қайтар. Ат a әрпінен басталып, артынан дәл бір кез келген таңба, кейін d және кез келген жалғасы, тіпті бос жалғасы келсін. a мен d регистрі маңызды емес. Жол реті маңызды емес. | Return id and name. A name must start with a, followed by exactly one character, then d, then zero or more characters. The case of a and d does not matter. Row order does not matter.',
  'SELECT id, name\nFROM clients\nWHERE name ... ...;', ['id','name'],names(([,name])=>/^a.d.*$/i.test(name)),[
   'Для сравнения без учёта регистра выбери ILIKE. | Регистрді ескермей салыстыру үшін ILIKE таңда. | Use ILIKE for case-insensitive matching.',
   'Один произвольный символ обозначается _, а произвольное продолжение — %. | Бір кез келген таңба _, ал кез келген жалғасы % арқылы белгіленеді. | Use _ for exactly one character and % for any suffix.'
  ]),
 task(5,'Строки без города | Қаласы жоқ жолдар | Rows with no city',
  'Верни id и city только для клиентов без записанного города. Оставь SQL NULL в ячейке. Порядок строк не важен. | Қаласы жазылмаған клиенттер үшін ғана id және city қайтар. Ұяшықта SQL NULL қалсын. Жол реті маңызды емес. | Return id and city for clients without a recorded city. Leave SQL NULL in the cell. Row order does not matter.',
  'SELECT id, city\nFROM clients\nWHERE city ...;', ['id','city'],rows.filter(([, ,city])=>city===null).map(([id, ,city])=>[id,city]),[
   'Пустое значение и текст из четырёх букв не совпадают. | Жоқ мән мен төрт әріптен тұратын мәтін бірдей емес. | An absent value is not the four-letter string.',
   'У NULL есть отдельная проверка. Обычный знак равенства для неё не подходит. | NULL үшін бөлек тексеріс бар. Жай теңдік белгісі жарамайды. | NULL has a dedicated test; the ordinary equality sign is not it.'
  ]),
 task(6,'Самостоятельно: два правила отбора | Өз бетіңше: екі іріктеу ережесі | On your own: two selection rules',
  'Из clients верни id и name в этом порядке. В отчёте нужен записанный город, который не начинается с Alm без учёта регистра. Кроме того, либо точное имя Aida или Dana, либо id строго больше 104. Оба правила обязательны. Порядок строк не важен. | clients ішінен id және name бағандарын осы ретпен қайтар. Есепке жазылған қаласы бар және ол регистрді ескермей Alm-нан басталмайтын клиенттер кіреді. Сонымен бірге аты дәл Aida не Dana болуы немесе id 104-тен қатаң үлкен болуы керек. Екі ереже де міндетті. Жол реті маңызды емес. | Return id and name, in that order, from clients. Include only records with a recorded city whose name does not start with Alm, ignoring case. In addition, either the exact name must be Aida or Dana, or the id must be strictly greater than 104. Both rules are required. Row order does not matter.',
  '', ['id','name'],names(([id,name,city])=>city!==null&&!/^alm/i.test(city)&&(['Aida','Dana'].includes(name)||id>104)))
];
const ex=(title,description,code,columns,rows)=>({title:t(title),description:t(description),language:'sql',code,columns,rows});
const lesson=(id,title,goal,theory,plain,mistake,example,sourceIds,index)=>({
 id,title:t(title),goal:t(goal),theory:t(theory.join('\n\n')),plain:t(plain),mistake:t(mistake),example,sourceIds,taskIds:[ids[index]]
});
const lessons=[],checkpoint=[];
export const postgresqlFilter={
 id:'postgresql-filter',levelId:'level-1',
 title:t('Фильтрация данных | Деректерді сүзу | Filtering data'),
 goal:t('Записывать условия отбора строк и проверять границы, шаблоны и отсутствие значения. | Жол таңдау шарттарын жазып, шектерді, үлгілерді және жоқ мәнді тексеру. | Write row filters and reason about boundaries, patterns, and missing values.'),
 lessons,tasks,checkpoint,sources,fixture
};

lessons.push(
 lesson('where-comparisons','WHERE и сравнения | WHERE және салыстыру | WHERE and comparisons',
  'Отбирать строки по числовой или текстовой проверке | Сандық не мәтіндік тексеріспен жол таңдау | Filter rows with a number or text comparison',
  [
   'WHERE задаёт условие для каждой строки источника после FROM. SELECT по-прежнему определяет выходные столбцы и их порядок. При WHERE id <= 102 остаются записи 101 и 102. Если условие заменить на id < 102, граница 102 уже не пройдёт. Без фильтра в этом запросе были бы все строки. | WHERE FROM-нан кейінгі дереккөздің әр жолына шарт қояды. SELECT әлі де шығыс бағандары мен ретін анықтайды. WHERE id <= 102 кезінде 101 және 102 қалады. Шарт id < 102 болса, 102 шегі өтпейді. Бұл сұрау сүзгісіз барлық жолды береді. | WHERE adds a condition for each row from the table after FROM. SELECT still determines the result columns and their order. WHERE id <= 102 keeps IDs 101 and 102. Change it to id < 102 and the boundary row no longer passes. Without the filter this query returns every row.',
   'Равенство пишется =, неравенство — <> (PostgreSQL также принимает !=). Для границ есть <, <=, > и >=. Сравнивай значения совместимых типов: для id используй число 102, для имени текст \'Aida\' в одинарных кавычках. Обычное точное сравнение имён в нашей учебной таблице различает регистр. | Теңдік =, теңсіздік <> арқылы жазылады (PostgreSQL != амалын да қабылдайды). Шектерге <, <=, > және >= бар. Үйлесімді түрлерді салыстыр: id үшін 102 саны, ат үшін бір тырнақшадағы \'Aida\' мәтіні керек. Оқу кестесінде аттарды дәл салыстыру регистрді ескереді. | Use = for equality and <> for inequality (PostgreSQL also accepts !=). Use <, <=, >, or >= for bounds. Compare compatible types: id takes a number like 102, name takes text such as \'Aida\' in single quotes. Exact name equality in this practice table is case-sensitive.'
  ],
  'У тебя есть стопка карточек и правило пропуска. WHERE решает, какие карточки пройдут; SELECT говорит, какие поля с них переписать. | Карточкалар мен оларды өткізу ережесі бар. WHERE қай карточка өтетінін, SELECT қай өрістер көшірілетінін айтады. | You have a stack of cards and a rule for admitting them. WHERE admits the cards; SELECT copies the requested fields.',
  'Не путай = с == из Java и проверь точку на границе: < и <= различаются именно там. | Java тіліндегі == пен SQL-дегі = таңбасын шатастырма. Шектің өзін тексер: < және <= дәл сол жерде өзгеше. | Do not write Java’s == in SQL. Test the exact boundary to tell < and <= apart.',
  ex('Две записи до заданной границы | Шекке дейінгі екі жазба | Two rows up to the boundary',
   'Объекты с id 101 и 102 проходят. Заголовки результата не менялись. | id 101 және 102 жазбалары өтеді. Шығыс баған атаулары өзгермеді. | ID 101 and ID 102 pass. The output heading names stay the same.',
   'SELECT id, name\nFROM clients\nWHERE id <= 102;', ['id','name'],names(([id])=>id<=102)),
  [where,comparison,morgunov],0),
 lesson('and-or-not','AND, OR, NOT и скобки | AND, OR, NOT және жақша | AND, OR, NOT, and parentheses',
  'Отделить альтернативы от общего обязательного условия | Баламаларды жалпы міндетті шарттан бөлу | Separate alternatives from a shared requirement',
  [
   'AND соединяет требования, которые должны выполниться вместе. OR допускает любой из вариантов, в том числе оба. NOT отрицает проверку. Для условий этого урока сначала связывается NOT, затем AND, затем OR; скобки позволяют явно изменить группировку. | AND қатар орындалуы тиіс талаптарды біріктіреді. OR нұсқалардың кез келгеніне, екеуіне де рұқсат береді. NOT шартты терістейді. Бұл сабақта әуелі NOT, кейін AND, соңынан OR байланысады; жақша топтауды анық өзгертуге мүмкіндік береді. | AND combines requirements that must hold together. OR allows either option, including both. NOT negates a test. For these Boolean conditions, NOT binds tighter than AND, which binds tighter than OR. Parentheses make a different grouping explicit.',
   'Например, условие (name = \'Aida\' OR city = \'Astana\') AND id > 101 накладывает порог id на обе альтернативы. Если убрать скобки, порог останется внутри второй альтернативы. Тогда Aida с id 101 тоже пройдёт. NOT (id < 103) исключает числа меньше 103. Что происходит с неизвестным значением при отрицании, разберём в последнем уроке. | Мысалы, (name = \'Aida\' OR city = \'Astana\') AND id > 101 шарты id шегін екі баламаға да қояды. Жақшасыз шек екінші баламаға ғана қалады: id 101 болатын Aida да өтеді. NOT (id < 103) 103-тен кіші сандарды өткізбейді. Белгісіз мәнді терістегенде не болатыны соңғы сабақта қаралады. | In (name = \'Aida\' OR city = \'Astana\') AND id > 101, the ID cutoff applies to both alternatives. Remove the parentheses and the cutoff belongs only to the second alternative; Aida 101 now passes. NOT (id < 103) excludes smaller IDs. The last lesson handles negating an unknown value.'
  ],
  'На вход подходят люди из двух списков, но пропуск всё равно нужен каждому. Скобки собирают два списка, а AND требует пропуск у обоих. | Екі тізімдегілер кіре алады, бірақ барлығына рұқсатнама керек. Жақша тізімдерді жинайды, AND рұқсатнаманы бәрінен сұрайды. | Two lists qualify people for entry, but everyone still needs a pass. Parentheses group the lists; AND keeps the pass rule for both.',
  'Не читай сложное условие просто слева направо. Если правило должно действовать для обеих альтернатив, сгруппируй их скобками. | Күрделі шартты тек солдан оңға оқыма. Ереже екі баламаға да қатысты болса, оларды жақшаға ал. | Do not read compound conditions mechanically from left to right. Group alternatives when a rule must apply to both.',
  ex('Общий порог после двух альтернатив | Екі баламадан кейінгі жалпы шек | One cutoff after two alternatives',
   'Проходят 102 по имени и 103 по городу. Строка 101 подходит по имени, но не по номеру. | 102 атымен, 103 қаласымен өтеді. 101 атымен сай, бірақ нөмірімен өтпейді. | 102 qualifies by name and 103 by city. 101 matches the name but fails the ID cutoff.',
   "SELECT id, name\nFROM clients\nWHERE (name = 'Aida' OR city = 'Astana') AND id > 101;", ['id','name'],
   names(([id,name,city])=>id>101&&(name==='Aida'||city==='Astana'))),
  [where,logic,precedence],1),
 lesson('in-membership','Проверка по списку через IN | IN арқылы тізіммен тексеру | List membership with IN',
  'Выбрать строки, совпадающие хотя бы с одним допустимым значением | Кемінде бір рұқсатты мәнге тең жолдарды таңдау | Keep rows that equal any listed value',
  [
   'Запись city IN (\'Almaty\', \'Astana\') проверяет, совпадает ли city хотя бы с одним из двух значений. Для обычных непустых значений это тот же отбор, что и city = \'Almaty\' OR city = \'Astana\'. Каждый элемент списка — отдельное выражение; разделяй их запятыми и сохраняй кавычки вокруг каждого текста. | city IN (\'Almaty\', \'Astana\') city мәнінің екі мәннің кемінде біріне теңдігін тексереді. Кәдімгі бар мәндер үшін бұл city = \'Almaty\' OR city = \'Astana\' сияқты іріктеу. Тізімнің әр элементі бөлек өрнек; үтірмен бөл және әр мәтінді тырнақшада қалдыр. | city IN (\'Almaty\', \'Astana\') tests whether city equals either item. For ordinary present values this is the same selection as city = \'Almaty\' OR city = \'Astana\'. Each list item is its own expression; separate them with commas and quote each text value.',
   'Один и тот же элемент в списке не дублирует вывод. Две исходные строки с подходящим значением, напротив, обе останутся. NULL не становится обычным элементом для проверки равенства: IN не заменяет IS NULL. В списках этого урока используй только заданные непустые значения. | Тізімдегі бір элементтің қайталануы нәтижені көбейтпейді. Сәйкес мәні бар екі бастапқы жол болса, екеуі де қалады. NULL теңдікке арналған кәдімгі элемент болмайды: IN IS NULL-ды алмастырмайды. Бұл сабақта тізімге тек берілген бар мәндерді жаз. | Repeating an item in the list does not duplicate the output. Two different source rows with a matching value both survive. NULL is not an ordinary equality match: IN is not a replacement for IS NULL. Use only the given present values in these lists.'
  ],
  'Сверь город со списком пропуска. Если совпал хотя бы один пункт, карточка проходит ровно один раз. | Қаланы рұқсат тізімімен салыстыр. Кемінде бір тармақ сәйкес болса, карточка бір рет өтеді. | Check the city against an allowed list. A matching card passes once, however many list entries match it.',
  'Не заключай весь список в одну пару кавычек. \'Almaty, Astana\' — одно текстовое значение с запятой. | Тізімді бір жұп тырнақшаға тұтас алма. \'Almaty, Astana\' — ішінде үтірі бар бір мәтін. | Do not put one pair of quotes around the entire list. \'Almaty, Astana\' is one string containing a comma.',
  ex('Два города, три клиента | Екі қала, үш клиент | Two cities, three clients',
   'Совпадают 101 и 104 из Almaty и 103 из Astana. NULL у 102 не проходит. | Almaty қаласынан 101 мен 104, Astana қаласынан 103 сәйкес. 102-дегі NULL өтпейді. | IDs 101 and 104 match Almaty; 103 matches Astana. The NULL on 102 does not pass.',
   "SELECT id, name\nFROM clients\nWHERE city IN ('Almaty', 'Astana');", ['id','name'],
   names(([, ,city])=>['Almaty','Astana'].includes(city))),
  [membership,where],2)
);

lessons.push(
 lesson('between-inclusive','BETWEEN: диапазон с обеими границами | BETWEEN: екі шегі де кіретін ауқым | BETWEEN: a range including both bounds',
  'Предсказать результат ровно на нижней и верхней границах | Төменгі және жоғарғы шектердің өзіндегі нәтижені болжау | Predict the rows at both endpoints',
  [
   'id BETWEEN 101 AND 102 означает id >= 101 AND id <= 102. Обе границы включены. Первое значение — нижняя граница, второе — верхняя. Для обычного BETWEEN обратный порядок границ не переставляется автоматически. | id BETWEEN 101 AND 102 шарты id >= 101 AND id <= 102 деген сөз. Екі шек те кіреді. Бірінші мән төменгі, екіншісі жоғарғы шек. Кәдімгі BETWEEN кері берілген шектердің орнын өзі ауыстырмайды. | id BETWEEN 101 AND 102 means id >= 101 AND id <= 102. The range includes both endpoints. Supply the lower bound first and the upper bound second. Ordinary BETWEEN does not swap reversed bounds for you.',
   'Здесь AND внутри BETWEEN соединяет границы одной проверки. Если дополнительно нужно условие о клиенте, добавь его отдельным AND после полного выражения диапазона. Для проверки подумай о значении ниже, на каждой границе и выше. Если вход отсутствует, сравнение не означает попадание в диапазон. | Бұл жерде BETWEEN ішіндегі AND бір тексерістің шектерін жалғайды. Клиентке қатысты қосымша шарт керек болса, толық ауқым өрнегінен кейін бөлек AND қос. Тексергенде төмендегі, екі шектің өзіндегі және жоғарыдағы мәндерді ойла. Мән жоқ болса, салыстыру оның ауқымда екенін білдірмейді. | The AND within BETWEEN connects the two bounds of one test. Add an extra AND after the complete range expression for a separate requirement. Test below the range, at each endpoint, and above it. A missing input does not count as being in the range.'
  ],
  'Диапазон мест с 5-го по 8-е включает и 5-е, и 8-е. | 5-орыннан 8-орынға дейінгі ауқымға 5 те, 8 де кіреді. | Seats 5 through 8 include both seat 5 and seat 8.',
  'Не используй BETWEEN, если край должен быть исключён. Запиши строгий знак < или > в отдельном сравнении. | Шекті алып тастау керек болса, BETWEEN қолданба. Бөлек салыстыруда қатаң < не > жаз. | Do not use BETWEEN when an endpoint must be excluded. Use a separate strict comparison.',
  ex('Соседние номера вместе с краями | Шектерімен бірге көршілес нөмірлер | Neighboring IDs including the endpoints',
   'Обе строки 101 и 102 входят; 103 уже выше. | 101 мен 102 жолдары кіреді, ал 103 жоғары. | Both 101 and 102 are included; 103 is above the range.',
   'SELECT id, name\nFROM clients\nWHERE id BETWEEN 101 AND 102;', ['id','name'],names(([id])=>id>=101&&id<=102)),
  [comparison,where,morgunov],3),
 lesson('like-and-ilike','LIKE и ILIKE: % и _ | LIKE, ILIKE: % және _ | LIKE and ILIKE: % and _',
  'Сопоставить весь текст с шаблоном и выбрать отношение к регистру | Бүкіл мәтінді үлгімен салыстырып, регистрді ескеруді таңдау | Match the entire text and choose case sensitivity',
  [
   'LIKE проверяет, подходит ли весь текст к шаблону. % соответствует нулю или большему числу символов, _ — ровно одному символу. Шаблон \'Da%\' означает «начинается на Da», \'%na\' — «заканчивается на na», а \'%an%\' позволяет искать внутри. Ни % ни _ здесь не означают правила регулярных выражений. | LIKE бүкіл мәтіннің үлгіге сәйкестігін тексереді. % нөл не одан көп таңбаға, _ дәл бір таңбаға сәйкес. \'Da%\' «Da-дан басталады», \'%na\' «na-мен аяқталады», ал \'%an%\' ішінен іздеуге болады. % пен _ мұнда тұрақты өрнек ережелері емес. | LIKE matches the entire string. % stands for zero or more characters, and _ for exactly one character. \'Da%\' means “starts with Da,” \'%na\' means “ends with na,” and \'%an%\' can match in the middle. These are LIKE wildcards, not regular-expression rules.',
   'В нашей таблице LIKE различает регистр: Dana не совпадает с \'d_na\'. ILIKE сопоставляет без учёта регистра по правилам активной локали PostgreSQL. На учебных латинских именах Dana совпадает с \'d_na\'; длину, которую задаёт _, смена регистра не меняет. NULL в текстовом поле не становится пустой строкой для шаблона. | Біздің кестеде LIKE регистрді ескереді: Dana аты \'d_na\' үлгісіне сай емес. ILIKE PostgreSQL-дің белсенді локалі бойынша регистрді ескермейді. Оқу латын аттарында Dana \'d_na\' үлгісіне сай; регистр _ білдіретін ұзындықты өзгертпейді. Мәтін өрісіндегі NULL үлгі үшін бос жолға айналмайды. | In this fixture LIKE is case-sensitive: Dana fails \'d_na\'. ILIKE ignores case according to PostgreSQL’s active locale. For these Latin practice names Dana matches \'d_na\', but case handling does not change the one-character requirement of _. A NULL text cell does not turn into an empty string for matching.'
  ],
  'Знак _ — одно пустое окошко для любой буквы, а % — полоска любой длины, даже нулевой. | _ — кез келген бір әріпке арналған ұяшық, % — ұзындығы кез келген, тіпті нөл болатын жолақ. | _ is one slot for a character. % is a strip that can hold any number of characters, even none.',
  'Если ищешь кусок внутри, не забудь % по обе стороны. Шаблон без % должен закрывать всю строку. | Мәтіннің ішінен іздесең, екі жаққа да % қоюды ұмытпа. % жоқ үлгі бүкіл жолға сай болуы керек. | To find text in the middle, use % on both sides. A pattern without % must still cover the entire string.',
  ex('Имя из четырёх символов | Төрт таңбалы ат | A four-character name',
   'Dana подходит: D совпадает с d без учёта регистра, _ принимает a, затем идут n и a. Miras не подходит. | Dana сәйкес: D мен d регистрсіз тең, _ орнына a келеді, кейін n және a. Miras сәйкес емес. | Dana matches: D matches d without case, _ takes a, then n and a follow. Miras does not match.',
   "SELECT id, name\nFROM clients\nWHERE name ILIKE 'd_na';", ['id','name'],names(([,name])=>/^d.na$/i.test(name))),
  [patterns,where],4),
 lesson('is-null','IS NULL и IS NOT NULL | IS NULL және IS NOT NULL | IS NULL and IS NOT NULL',
  'Отличать отсутствие города от записанного пустого текста | Қаланың жоқ мәнін сақталған бос мәтіннен ажырату | Distinguish an absent city from stored empty text',
  [
   'IS NULL находит отсутствующее значение, а IS NOT NULL — записанное. В clients у 102 город отсутствует, значит city IS NULL истинно и city IS NOT NULL ложно. Для Almaty наоборот. Эти проверки возвращают true или false, не unknown. | IS NULL жоқ мәнді, IS NOT NULL жазылған мәнді табады. clients ішінде 102 қаласы жоқ, сондықтан city IS NULL ақиқат, city IS NOT NULL жалған. Almaty үшін керісінше. Бұл тексерістер unknown емес, true не false қайтарады. | IS NULL tests for a missing value; IS NOT NULL tests for a present one. Customer 102 has no city, so city IS NULL is true and city IS NOT NULL is false. For Almaty it is the other way round. These tests give true or false, not unknown.',
   'Пустая строка, число 0 и логическое false — настоящие значения в столбцах соответствующих типов. NULL — маркер отсутствия; строка \'NULL\' — обычный текст. Запись city = NULL не проверяет пропуск: при обычном сравнении PostgreSQL получает неизвестный результат. | Бос мәтін, 0 саны және false — өз түрлеріндегі нақты мәндер. NULL — мәннің жоқтығы, ал \'NULL\' — кәдімгі мәтін. city = NULL жоқтықты тексермейді: жай салыстыру PostgreSQL-де белгісіз нәтиже береді. | An empty text string, numeric 0, and Boolean false are actual values in their respective types. NULL marks absence; \'NULL\' is text. The expression city = NULL does not test for a missing value: ordinary comparison yields unknown in PostgreSQL.'
  ],
  'Пустая строка — коробка с пустой карточкой. NULL говорит, что карточки нет вовсе. | Бос мәтін — бос карточкасы бар қорап. NULL карточка мүлде жоқ екенін айтады. | An empty string is a box with a blank card. NULL means the card is missing entirely.',
  'Не считай пустую ячейку на экране доказательством отсутствия текста. Некоторые клиенты показывают пустой текст и NULL одинаково; проверь через IS NULL. | Экрандағы бос ұяшықты мәтін жоқтың дәлелі деп санама. Кей клиент бос мәтін мен NULL-ды бірдей көрсетеді; IS NULL арқылы тексер. | A blank-looking cell is not proof that a value is missing. Some clients display empty text and NULL alike; test with IS NULL.',
  ex('Только записанные города | Тек жазылған қалалар | Only recorded cities',
   'У 102 нет города. Остальные строки проходят, в том числе обе записи с Almaty. | 102-де қала жоқ. Қалғандары, соның ішінде Almaty бар екі жазба да өтеді. | 102 has no city. The other rows pass, including both records with Almaty.',
   'SELECT id, city\nFROM clients\nWHERE city IS NOT NULL;', ['id','city'],
   rows.filter(([, ,city])=>city!==null).map(([id, ,city])=>[id,city])),
  [comparison,logic],5),
 lesson('unknown-in-where','UNKNOWN — не то же, что FALSE | UNKNOWN пен FALSE бірдей емес | UNKNOWN is not FALSE',
  'Объяснить, почему отрицание не возвращает пропуски автоматически | Терістеу жоқ мәнді неге өздігінен өткізбейтінін түсіндіру | Explain why negation does not automatically recover missing rows',
  [
   'SQL различает TRUE, FALSE и UNKNOWN. Если city = \'Astana\' сравнивает отсутствующий город, ответ неизвестен. NOT FALSE даёт TRUE, а NOT UNKNOWN остаётся UNKNOWN. Поэтому отрицание проверки не включает строки, про которые ничего не известно. WHERE пропускает только TRUE: и FALSE, и UNKNOWN отбрасываются, но по разным причинам. | SQL TRUE, FALSE және UNKNOWN мәндерін ажыратады. city = \'Astana\' жоқ қаланы салыстырса, жауап белгісіз. NOT FALSE нәтижесі TRUE, ал NOT UNKNOWN UNKNOWN күйінде қалады. Сондықтан терістеу дерегі жоқ жолдарды қоспайды. WHERE тек TRUE өткізеді: FALSE пен UNKNOWN екеуі де өтпейді, бірақ себептері бөлек. | SQL distinguishes TRUE, FALSE, and UNKNOWN. With a missing city, city = \'Astana\' is UNKNOWN, not FALSE. NOT FALSE is TRUE, but NOT UNKNOWN stays UNKNOWN. Negation does not bring back missing data. WHERE keeps only TRUE and discards both FALSE and UNKNOWN, for different reasons.',
   'Сложные проверки учитывают известную часть: TRUE OR UNKNOWN даёт TRUE, а FALSE AND UNKNOWN даёт FALSE. Не решай за базу, считать ли пропуск подходящим. Если нужны клиенты с известным городом вне Astana, достаточно сравнения с отрицанием, можно явно добавить city IS NOT NULL. Если нужны и пропуски, добавь отдельную альтернативу OR city IS NULL. | Күрделі шарт белгілі бөлікті ескереді: TRUE OR UNKNOWN нәтижесі TRUE, FALSE AND UNKNOWN нәтижесі FALSE. Жоқ мән сәйкес пе, ережеде анық жаз. Astana-дан өзге белгілі қалаларға терістеу жеткілікті, city IS NOT NULL-ды ашық қосуға да болады. Жоқ мәндер де керек болса, OR city IS NULL баламасын бөлек қос. | A compound test can be settled by its known side: TRUE OR UNKNOWN is TRUE; FALSE AND UNKNOWN is FALSE. Make the rule for missing data explicit. Negation already keeps only known cities other than Astana; adding city IS NOT NULL can clarify that intent. If missing cities should qualify too, explicitly add OR city IS NULL.'
  ],
  'На вопрос «город Astana?» ответы «нет» и «не знаю» отличаются. Перевернуть «не знаю» — не значит получить «да». | «Қала Astana ма?» сұрағына «жоқ» және «білмеймін» жауаптары бөлек. «Білмеймін»-ді терістеу «иә» бермейді. | “No” and “I don’t know” are different answers. Negating “I don’t know” does not turn it into “yes.”',
  'Условие city = NULL не даёт TRUE ни для одной строки. Замена на NOT (city = NULL) тоже не исправит проверку. Для отсутствия используй IS NULL. | city = NULL шарты ешбір жолға TRUE бермейді. NOT (city = NULL) деп ауыстыру да көмектеспейді. Жоқ мәнге IS NULL қолдан. | city = NULL is never TRUE for these rows. NOT (city = NULL) does not fix it. Use IS NULL to test for absence.',
  ex('Не Astana, но город должен быть известен | Astana емес, бірақ қала белгілі | Not Astana, with a known city',
   '101 и 104 из Almaty проходят. 103 из Astana не проходит, а строка 102 отбрасывается из-за UNKNOWN, не из-за FALSE. | Almaty қаласындағы 101 мен 104 өтеді. Astana қаласындағы 103 өтпейді, ал 102 FALSE емес, UNKNOWN салдарынан алынады. | 101 and 104 in Almaty pass. Astana row 103 fails, and 102 is excluded by UNKNOWN rather than FALSE.',
   "SELECT id, city\nFROM clients\nWHERE NOT (city = 'Astana');", ['id','city'],
   rows.filter(([, ,city])=>city!==null&&city!=='Astana').map(([id, ,city])=>[id,city])),
  [logic,where,comparison],6)
);

function q(id,prompt,answer,rows){
 const options=rows.map(([v])=>t(v)),feedback=rows.map(([,v])=>t(v));
 return {id,prompt:t(prompt),answer,options,feedback,why:feedback[answer]};
}
checkpoint.push(
 q('filter-check-cutoff','Сервис доступен клиентам с возрастом от 18 включительно, без верхнего предела. Какой фильтр подходит? | Қызмет 18 жастан бастап қолжетімді, жоғарғы шегі жоқ. Қай сүзгі жарайды? | A service is available from age 18 inclusive, with no upper limit. Which filter fits?',2,[
  ['WHERE age > 18 | WHERE age > 18 | WHERE age > 18','Строгий знак исключит возраст 18. | Қатаң амал 18 жасты алып тастайды. | Strict greater-than excludes age 18.'],
  ['WHERE age <= 18 | WHERE age <= 18 | WHERE age <= 18','Направление проверки обратное: пропускаются и более молодые. | Тексеру бағыты кері: кіші жастағылар да өтеді. | The comparison points the other way and admits younger ages.'],
  ['WHERE age >= 18 | WHERE age >= 18 | WHERE age >= 18','Сравнение принимает 18 и все большие значения. | Салыстыру 18 және одан үлкен мәндерді өткізеді. | It includes 18 and every larger age.'],
  ['WHERE age = 18 | WHERE age = 18 | WHERE age = 18','Равенство не пропустит никого старше. | Теңдік одан үлкен жасты өткізбейді. | Equality excludes every older age.']
 ]),
 q('filter-check-precedence','Условие: zone = \'A\' OR zone = \'B\' AND seats > 0. Есть запись zone = \'A\', seats = 0. Пройдёт ли она? | Шарт: zone = \'A\' OR zone = \'B\' AND seats > 0. zone = \'A\', seats = 0 жазбасы өте ме? | The condition is zone = \'A\' OR zone = \'B\' AND seats > 0. Does a row with zone = \'A\', seats = 0 pass?',1,[
  ['Нет: seats > 0 применяется ко всем | Жоқ: seats > 0 бәріне қойылады | No; seats > 0 applies to both zones','Для общего ограничения нужны скобки вокруг альтернатив. | Ортақ шек үшін баламалар жақшаға алынуы керек. | A shared limit would require parentheses around the alternatives.'],
  ['Да: условие первой зоны уже истинно | Иә: бірінші аймақ шарты ақиқат | Yes; the first zone condition is true','AND относится к zone B; OR может быть истинно за счёт zone A. | AND B аймағына ғана тиесілі; OR A аймағымен-ақ ақиқат болады. | AND belongs to the zone B alternative; zone A alone satisfies the OR.'],
  ['Нет: AND всегда отбрасывает все одиночные условия | Жоқ: AND жеке шарттың бәрін жояды | No; AND overrides every lone condition','Приоритет определяет группировку, он не удаляет другие альтернативы. | Басымдық топтауды анықтайды, басқа баламаларды жоймайды. | Precedence groups an expression; it does not erase the other alternative.'],
  ['Ошибка: OR и AND нельзя сочетать | Қате: OR мен AND бірге қолданылмайды | Error; OR and AND cannot be combined','Сочетание допустимо. Важно понять, как сгруппированы части. | Бірге қолдануға болады. Бөліктердің топталуын түсіну маңызды. | They can be combined; the question is how the parts group.']
 ]),
 q('filter-check-in','Какая запись проверяет, что код равен одному из двух текстов VIP и STAFF? | Қай жазу кодтың VIP не STAFF мәтінінің біріне тең екенін тексереді? | Which checks that a code equals either the text VIP or the text STAFF?',3,[
  ["code IN ('VIP, STAFF') | code IN ('VIP, STAFF') | code IN ('VIP, STAFF')",'Это один элемент с запятой внутри текста. | Бұл ішінде үтірі бар бір элемент. | That is one item with a comma inside it.'],
  ["code = 'VIP' AND code = 'STAFF' | code = 'VIP' AND code = 'STAFF' | code = 'VIP' AND code = 'STAFF'",'Тогда оба разных значения требуются одновременно. | Бұл екі бөлек мәнді қатар талап етеді. | That requires two different equalities at once.'],
  ['code IN (VIP, STAFF) | code IN (VIP, STAFF) | code IN (VIP, STAFF)','Без кавычек SQL читает VIP и STAFF как имена, не как текстовые значения. | Тырнақшасыз SQL VIP пен STAFF-ты мәтін емес, атау деп оқиды. | Without quotes SQL reads them as identifiers, not text values.'],
  ["code IN ('VIP', 'STAFF') | code IN ('VIP', 'STAFF') | code IN ('VIP', 'STAFF')",'Два отдельных текстовых литерала проверяются как альтернативы. | Екі бөлек мәтін литералы балама ретінде тексеріледі. | The two separate literals are tested as alternatives.']
 ]),
 q('filter-check-range','Даны уровни 4, 5, 6 и 7. Что оставит level BETWEEN 5 AND 6? | 4, 5, 6, 7 деңгейлері берілген. level BETWEEN 5 AND 6 нені қалдырады? | The levels are 4, 5, 6, and 7. What does level BETWEEN 5 AND 6 keep?',0,[
  ['5 и 6 | 5 және 6 | 5 and 6','Обе границы входят в BETWEEN. | BETWEEN екі шекті де қамтиды. | BETWEEN includes both endpoints.'],
  ['Только 5 | Тек 5 | 5 only','Верхняя граница 6 включена. | Жоғарғы шек 6 кіреді. | The upper endpoint 6 is included.'],
  ['Только 6 | Тек 6 | 6 only','Нижняя граница 5 включена тоже. | Төменгі шек 5 те кіреді. | The lower endpoint 5 is included too.'],
  ['Все четыре | Төртеуі де | All four','4 ниже нижней границы, 7 выше верхней. | 4 төменгі шектен кіші, 7 жоғарғы шектен үлкен. | 4 is below the lower bound and 7 above the upper bound.']
 ]),
 q('filter-check-one-character','Какой текст соответствует LIKE \'T_5\'? | Қай мәтін LIKE \'T_5\' үлгісіне сай? | Which text matches LIKE \'T_5\'?',2,[
  ['T5 | T5 | T5','Между T и 5 нет символа для _. | T мен 5 арасында _ алатын таңба жоқ. | There is no character between T and 5 for _.'],
  ['T115 | T115 | T115','Между T и 5 два символа, а _ требует один. | T мен 5 арасында екі таңба, ал _ біреуін талап етеді. | There are two characters between T and 5; _ requires exactly one.'],
  ['T15 | T15 | T15','T и 5 совпали, а _ принял один символ 1. | T мен 5 сәйкес, _ орнына бір 1 таңбасы келді. | T and 5 match and _ takes the single character 1.'],
  ['XT15 | XT15 | XT15','LIKE должен сопоставить весь текст, лишний префикс X нигде не предусмотрен. | LIKE бүкіл мәтінге сай болуы керек; артық X басына орын жоқ. | LIKE must match the whole text; the pattern cannot absorb the leading X.']
 ]),
 q('filter-check-case','Для учебных латинских меток нужен префикс app без учёта регистра. Какой шаблон подойдёт в PostgreSQL? | Оқу латын белгілеріне регистрсіз app басы керек. PostgreSQL-де қай үлгі жарайды? | Practice labels must begin with app, ignoring case. Which PostgreSQL test fits?',1,[
  ["label LIKE 'app%' | label LIKE 'app%' | label LIKE 'app%'",'В учебных данных эта проверка регистрозависима: APP может не пройти. | Оқу дерегінде бұл тексеріс регистрді ескереді: APP өтпеуі мүмкін. | On these data LIKE is case-sensitive, so APP may fail.'],
  ["label ILIKE 'app%' | label ILIKE 'app%' | label ILIKE 'app%'",'ILIKE допускает разные регистры, а % оставляет любое продолжение. | ILIKE регистрді ескермейді, % кез келген жалғасын өткізеді. | ILIKE ignores case and % accepts any suffix.'],
  ["label ILIKE '%app' | label ILIKE '%app' | label ILIKE '%app'",'Здесь app должно быть в конце, а не в начале. | Мұнда app басында емес, соңында тұруы керек. | This puts app at the end, not at the start.'],
  ["label ILIKE 'app_' | label ILIKE 'app_' | label ILIKE 'app_'",'Ровно один символ после app исключит пустое или длинное продолжение. | app соңындағы бір таңба бос не ұзын жалғасты өткізбейді. | Exactly one character after app would exclude empty or longer suffixes.']
 ]),
 q('filter-check-missing','В note есть NULL, пустая строка и текст "NULL". Что выбрать для отсутствующего значения? | note ішінде NULL, бос жол және "NULL" мәтіні бар. Жоқ мән үшін қай шартты қолданасың? | note contains NULL, an empty string, and the text "NULL". Which test finds only the absent value?',3,[
  ["WHERE note = '' | WHERE note = '' | WHERE note = ''",'Это условие ищет записанный пустой текст. | Бұл жазылған бос мәтінді іздейді. | That finds the stored empty string.'],
  ["WHERE note = 'NULL' | WHERE note = 'NULL' | WHERE note = 'NULL'",'Кавычки задают обычный текст из четырёх букв. | Тырнақша төрт әріпті кәдімгі мәтінді белгілейді. | Quotes make this the four-letter text value.'],
  ['WHERE note = NULL | WHERE note = NULL | WHERE note = NULL','Обычное сравнение возвращает unknown, который WHERE не пропускает. | Жай салыстыру unknown береді, WHERE оны өткізбейді. | Ordinary comparison yields unknown, which WHERE does not keep.'],
  ['WHERE note IS NULL | WHERE note IS NULL | WHERE note IS NULL','Это отдельный тест именно на отсутствие значения. | Бұл мәннің жоқтығына арналған бөлек тексеріс. | This is the dedicated missing-value test.']
 ]),
 q('filter-check-negation','В записи paid_at неизвестно и хранится NULL. Что произойдёт с этой записью при WHERE NOT (paid_at = \'2024-01-01\')? | Жазбада paid_at белгісіз, NULL сақталған. WHERE NOT (paid_at = \'2024-01-01\') кезінде не болады? | A row’s paid_at value is NULL. What happens to it under WHERE NOT (paid_at = \'2024-01-01\')?',0,[
  ['Не пройдёт: условие остаётся неизвестным | Өтпейді: шарт белгісіз қалады | Excluded: the predicate stays unknown','NOT UNKNOWN остаётся UNKNOWN, а не TRUE. | NOT UNKNOWN нәтижесі TRUE емес, UNKNOWN болып қалады. | NOT UNKNOWN remains UNKNOWN, not TRUE.'],
  ['Пройдёт: неизвестное всегда означает «не совпало» | Өтеді: белгісіз мән әрқашан «сәйкес емес» | Kept: unknown always means “not equal”','Неизвестное значение нельзя принять за достоверное неравенство. | Белгісіз мәнді анық теңсіздік деп санауға болмайды. | Unknown is not proof of inequality.'],
  ['Пройдёт только в верхней строке результата | Нәтиженің бірінші жолында ғана өтеді | Kept only in the first output row','Позиция строки не меняет истинность WHERE. | Жол орны WHERE ақиқаттық мәнін өзгертпейді. | Row position has no bearing on the filter.'],
  ['NULL становится пустым текстом | NULL бос мәтінге айналады | NULL turns into empty text','Ни сравнение, ни NOT не заменяют значение поля. | Салыстыру да, NOT та өрістің мәнін алмастырмайды. | Neither comparison nor NOT replaces the stored value.']
 ]),
 q('filter-check-logic-unknown','У записи approved = TRUE, city = NULL. Пройдёт ли WHERE approved = TRUE OR city = \'A\'? | Жазбада approved = TRUE, city = NULL. WHERE approved = TRUE OR city = \'A\' шарты өтеді ме? | A row has approved = TRUE and city = NULL. Does it pass WHERE approved = TRUE OR city = \'A\'?',2,[
  ['Нет: NULL делает всё выражение UNKNOWN | Жоқ: NULL бүкіл өрнекті UNKNOWN етеді | No; NULL makes the entire condition unknown','Для OR уже известная истина достаточна. | OR үшін белгілі ақиқат жеткілікті. | A known true side is sufficient for OR.'],
  ['Нет: обе части обязательно истинны | Жоқ: екі бөлік те ақиқат болуы керек | No; both sides must be true','Требование двух истинных частей относится к AND, не к OR. | Екі жақтың ақиқаттығы AND үшін, OR үшін емес. | Requiring two true conditions is AND, not OR.'],
  ['Да: TRUE OR UNKNOWN даёт TRUE | Иә: TRUE OR UNKNOWN нәтижесі TRUE | Yes; TRUE OR UNKNOWN evaluates to TRUE','approved уже выполняет одну альтернативу, и строка остаётся. | approved бір баламаны орындап тұр, жол қалады. | approved already satisfies one alternative, so the row survives.'],
  ['Да: city = \'A\' превращает NULL в A | Иә: city = \'A\' NULL-ды A-ға айналдырады | Yes; city = \'A\' turns NULL into A','Сравнение не присваивает значение. Строка проходит по approved. | Салыстыру мән меншіктемейді. Жол approved арқылы өтеді. | Comparison does not assign a value. The row passes because of approved.']
 ])
);

lessons[0].question=q('filter-lesson-output',
 'Что изменит условие WHERE id < 102 в SELECT name FROM clients, а что останется тем же? | SELECT name FROM clients сұрауына WHERE id < 102 қосылса, не өзгереді және не сол күйінде қалады? | What changes when SELECT name FROM clients gains WHERE id < 102?',2,[
  ['Выходной столбец станет id | Шығыс бағаны id болады | The output column becomes id','id участвует в проверке, но не добавлен к списку SELECT. | id тексеріске қатысады, бірақ SELECT тізіміне қосылмаған. | id participates in the test but is not added to the SELECT list.'],
  ['Заголовки останутся, и все четыре строки тоже | Баған атаулары да, төрт жол да қалады | Headings stay and so do all four rows','Порог отбрасывает номера от 102 и выше. | Шек 102 және одан жоғары нөмірлерді өткізбейді. | The cutoff excludes 102 and higher IDs.'],
  ['Меньше строк, заголовок name остаётся | Жол азаяды, name атауы қалады | Fewer rows; the heading remains name','Условие отбирает строки, а список SELECT остался прежним. | Шарт жолдарды таңдайды, SELECT тізімі өзгермеді. | The new condition filters rows; the SELECT list did not change.'],
  ['Таблица потеряет строки навсегда | Кесте жолдарын біржола жоғалтады | The table loses rows permanently','SELECT читает результат, не удаляет записи. | SELECT нәтижені оқиды, жазбаларды жоймайды. | SELECT reads data; it does not delete rows.']
 ]);
lessons[1].question=q('filter-lesson-group',
 'Разрешены типы STANDARD или EXPRESS, но shipped должно быть FALSE для обоих. Что заключить в скобки? | STANDARD не EXPRESS түріне рұқсат, бірақ екеуіне де shipped FALSE болуы керек. Нені жақшаға аласың? | STANDARD or EXPRESS is allowed, but shipped must be FALSE for both. What belongs in parentheses?',0,[
  ['Две альтернативы о типе | Түр туралы екі балама | The two alternatives about type','Тогда AND с shipped применяется к обоим вариантам внутри скобок. | Сонда shipped бар AND жақша ішіндегі екі нұсқаға да қолданылады. | The shipped condition applies to both grouped alternatives.'],
  ['Только проверку shipped | Тек shipped тексерісін | Only the shipped test','Скобки вокруг одной независимой проверки не меняют её связь с OR. | Бір тексерісті жақшаға алу оның OR-мен байланысын өзгертпейді. | Parenthesizing that test alone does not change its relationship with OR.'],
  ['Только тип EXPRESS и shipped вместе | Тек EXPRESS пен shipped бірге | EXPRESS and shipped together','Так STANDARD сможет пройти, не проверив shipped. | Осылай STANDARD shipped тексерілмей өтеді. | That would let STANDARD bypass the shipped test.'],
  ['Названия выходных столбцов | Шығыс баған атауларын | The output column names','Группировка нужна в условии WHERE, а не в проекции. | Топтау проекцияда емес, WHERE шартында керек. | Group the predicate in WHERE, not the projection.']
 ]);
lessons[4].question=q('filter-lesson-percent',
 'Подойдёт ли текст Al под LIKE \'Al%\'? | Al мәтіні LIKE \'Al%\' үлгісіне сай ма? | Does Al match LIKE \'Al%\'?',3,[
  ['Нет: после Al должна быть хотя бы одна буква | Жоқ: Al соңында кемінде бір әріп керек | No; at least one letter must follow Al','% допускает пустое продолжение. | % бос жалғасты қабылдайды. | % accepts an empty suffix.'],
  ['Нет: % ищет только знак процента | Жоқ: % тек пайыз таңбасын іздейді | No; % seeks a literal percent sign','Здесь % — подстановочный знак шаблона. | Мұнда % — үлгідегі кез келген жалғасты білдіретін таңба. | Here % is a wildcard.'],
  ['Да, но такой шаблон совпадёт и с XAl | Иә, бірақ үлгі XAl-ға да сай | Yes, and it also matches XAl','В начале шаблона нет %, поэтому XAl не подходит. | Үлгі басында % жоқ, XAl өтпейді. | There is no leading %, so XAl fails.'],
  ['Да: % может взять ноль символов | Иә: % нөл таңбаны қабылдай алады | Yes; % can match zero characters','Текст Al уже покрывает обязательные буквы; оставшаяся часть шаблона пуста. | Al міндетті әріптерді қамтиды, үлгінің қалған бөлігі бос бола алады. | Al matches the required letters; the wildcard can consume nothing.']
 ]);
lessons[6].question=q('filter-lesson-include-missing',
 'Получить города, отличные от Almaty, и явно включить записи, где city отсутствует. Какая добавка к city <> \'Almaty\' нужна? | Almaty-дан басқа қалалар және city жоқ жолдар да керек. city <> \'Almaty\' шартына не қосылады? | Return cities other than Almaty and explicitly include rows with missing city. What should be added to city <> \'Almaty\'?',1,[
  ['AND city IS NULL | AND city IS NULL | AND city IS NULL','Для пропуска сравнение остаётся неизвестным; AND не спасает его. | Жоқ мән үшін салыстыру белгісіз қалады; AND оны өткізбейді. | The comparison is unknown for missing cities; AND does not make it true.'],
  ['OR city IS NULL | OR city IS NULL | OR city IS NULL','Вторая альтернатива истинна для пропуска, поэтому вся проверка истинна. | Екінші балама жоқ мән үшін ақиқат, сондықтан бүкіл шарт ақиқат. | The second option is true for missing values, making the full predicate true.'],
  ['OR city = NULL | OR city = NULL | OR city = NULL','Сравнение с NULL не превращается в true для отсутствующего города. | NULL-мен салыстыру қала жоқта да true болмайды. | Equality with NULL does not become true for missing cities.'],
  ['AND city IS NOT NULL | AND city IS NOT NULL | AND city IS NOT NULL','Это явно исключит все пропуски. | Бұл жоқ мәндердің бәрін анық алып тастайды. | This explicitly excludes every missing city.']
 ]);
