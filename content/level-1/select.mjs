import {databaseIntro} from './database-intro.mjs';

// PostgreSQL 18 SELECT projection and expressions on original, fictional rows.
function t(value){
 const parts=value.split('\n\n').map(p=>p.split(' | '));
 if(parts.some(p=>p.length!==3||p.some(v=>!v.trim())))throw Error('Expected RU, KK and EN: '+value);
 return Object.fromEntries(['ru','kk','en'].map((key,index)=>[key,parts.map(p=>p[index]).join('\n\n')]));
}
const [select,tutorial,lists,lexical,math,morgunov]=
 ['pg18-sql-select','pg18-tutorial-select','pg18-select-lists','pg18-lexical-sql','pg18-math-operators','morgunov-queries'];
const ref=(id,url,title,relevance)=>({id,url,title:t(title),relevance:t(relevance)});
const sources=[
 ref(select,'https://www.postgresql.org/docs/18/sql-select.html','PostgreSQL 18: SELECT | PostgreSQL 18: SELECT | PostgreSQL 18: SELECT',
  'Что возвращает запрос и как DISTINCT удаляет повторяющиеся строки результата. | Сұрау не қайтаратыны және DISTINCT нәтиженің қайталанған жолдарын қалай алатыны. | SELECT output and how DISTINCT removes duplicate output rows.'),
 ref(tutorial,'https://www.postgresql.org/docs/18/tutorial-select.html','PostgreSQL 18: чтение таблицы | PostgreSQL 18: кестені оқу | PostgreSQL 18: querying a table',
  'Первые запросы, выбор столбцов и выражения в результате. | Алғашқы сұраулар, баған таңдау және нәтижедегі өрнектер. | First queries, column selection, and result expressions.'),
 ref(lists,'https://www.postgresql.org/docs/18/queries-select-lists.html','PostgreSQL 18: список SELECT | PostgreSQL 18: SELECT тізімі | PostgreSQL 18: SELECT lists',
  'Проекция, псевдонимы заголовков и различие между значениями NULL при сравнении и дедупликации. | Проекция, баған бүркеншік атаулары және NULL-дың салыстыру мен қайталануды жоюдағы айырмасы. | Projection, output labels, and handling NULL during duplicate elimination.'),
 ref(lexical,'https://www.postgresql.org/docs/18/sql-syntax-lexical.html','PostgreSQL 18: лексика SQL | PostgreSQL 18: SQL лексикасы | PostgreSQL 18: SQL lexical structure',
  'Границы строковых литералов, идентификаторы и оба вида комментариев. | Мәтіндік литерал шекарасы, идентификаторлар және түсініктеменің екі түрі. | String boundaries, identifiers, and both comment forms.'),
 ref(math,'https://www.postgresql.org/docs/18/functions-math.html','PostgreSQL 18: арифметические операторы | PostgreSQL 18: арифметикалық операторлар | PostgreSQL 18: mathematical operators',
  'Целочисленное деление и итоги выражений с числами. | Бүтін бөлу және сандық өрнектердің нәтижелері. | Integer division and the results of numeric expressions.'),
 ref(morgunov,'https://edu.postgrespro.ru/sql_primer.pdf','Е. П. Моргунов. PostgreSQL. Основы языка SQL | Е. П. Моргунов. PostgreSQL. SQL тілінің негіздері | E. P. Morgunov, PostgreSQL: SQL Basics',
  'Глава 6 «Запросы»: подход к разбору выборок. Грамматика и поведение сверены с PostgreSQL 18. | 6-тарау «Сұраулар»: таңдау сұрауларын талдау тәсілі. Грамматика мен тәртіп PostgreSQL 18 бойынша тексерілді. | Chapter 6, Queries, provides background for reading queries. PostgreSQL 18 is the reference for syntax and behavior.')
];
const fixture=databaseIntro.fixture;
const publicRows=fixture.rows;
const uniqueRows=rows=>[...new Map(rows.map(row=>[JSON.stringify(row),row])).values()];
const taskIds=['pg-select-client-names','pg-select-name-city','pg-select-aliases','pg-select-distinct-cities','pg-select-calculated','pg-select-distinct-pairs'];
const task=(i,title,prompt,starter,columns,expectedRows,hints=[])=>({
 id:taskIds[i],title:t(title),prompt:t(prompt),starter,columns,expectedRows,independent:i===5,order:'any',hints:hints.map(t)
});
const tasks=[
 task(0,'Все имена | Барлық ат | All customer names',
  'Из clients верни один столбец name. Нужно получить четыре строки: Aida встречается дважды. Порядок строк не важен. | clients ішінен бір name бағанын қайтар. Төрт жол керек: Aida екі рет кездеседі. Жолдардың реті маңызды емес. | Return one column, name, from clients. Expect four rows, including both entries named Aida. Row order does not matter.',
  'SELECT ...\nFROM clients;', ['name'],publicRows.map(([,name])=>[name]),[
   'Список SELECT определяет заголовки результата. | SELECT тізімі нәтиже бағандарының атауын береді. | The SELECT list determines the output columns.',
   'Укажи имя одного столбца, не ставь * и не убирай совпадения. | Бір баған атауын жаз, * қойма және сәйкестіктерді алып тастама. | Name only one column; do not use * or remove repeated values.'
  ]),
 task(1,'Сначала город, затем имя | Алдымен қала, кейін ат | City before name',
  'Из clients верни city, затем name. Сохрани все четыре строки; отсутствующий город должен остаться NULL. Порядок строк не важен, порядок столбцов задан. | clients ішінен алдымен city, содан кейін name қайтар. Төрт жолды сақта; жоқ қала NULL болып қалсын. Жол реті маңызды емес, баған реті берілген. | Return city, then name, from clients. Keep all four rows; the missing city must stay NULL. Row order does not matter; column order does.',
  'SELECT ... , ...\nFROM clients;', ['city','name'],publicRows.map(([,name,city])=>[city,name]),[
   'Порядок выражений в SELECT задаёт порядок столбцов слева направо. | SELECT өрнектерінің реті бағандардың солдан оңға орналасуын анықтайды. | The order of expressions in SELECT is the left-to-right column order.',
   'Перечисли два поля через запятую и не меняй значения в полях. | Екі өрісті үтірмен бөл және мәндерін өзгертпе. | Use a comma between the two field names, and do not change their values.'
  ]),
 task(2,'Заголовки отчёта | Есеп бағандарының атаулары | Report headers',
  'Верни значения id и name из всех строк clients. Назови эти выходные столбцы customer_id и customer_name именно в этом порядке. Порядок строк не важен. | clients кестесінің барлық жолындағы id және name мәндерін қайтар. Шығыс бағандарын осы ретпен customer_id және customer_name деп ата. Жол реті маңызды емес. | Return id and name for every client. Give the result columns the exact names customer_id and customer_name, in that order. Row order does not matter.',
  'SELECT id AS ..., name AS ...\nFROM clients;', ['customer_id','customer_name'],publicRows.map(([id,name])=>[id,name]),[
   'Псевдоним ставится после выражения и не меняет его значение. | Бүркеншік атау өрнектен кейін жазылады, оның мәнін өзгертпейді. | An alias follows an expression without changing its value.',
   'Вставь два точных заголовка из условия после AS. | AS сөзінен кейін шарттағы екі нақты атауды жаз. | Put the two exact labels from the assignment after AS.'
  ]),
 task(3,'Города без повторов | Қайталанбайтын қалалар | Distinct cities',
  'Верни один столбец city из clients без дублирующихся строк. Не удаляй строку с NULL и не заменяй NULL текстом. Порядок строк не важен. | clients кестесінен қайталанбайтын бір city бағанын қайтар. NULL бар жолды алып тастама және NULL-ды мәтінмен алмастырма. Жол реті маңызды емес. | Return one column, city, from clients without duplicate result rows. Keep one NULL if present; do not turn it into text. Row order does not matter.',
  'SELECT ... city\nFROM clients;', ['city'],uniqueRows(publicRows.map(([, ,city])=>[city])),[
   'Сначала подумай, какие значения будут в проекции только одного поля city. | Алдымен тек city өрісі таңдалғанда қандай мәндер шығатынын ойла. | Picture the projection containing just city.',
   'Ключевое слово сразу после SELECT убирает совпадающие строки результата. | SELECT-тен кейінгі кілтсөз бірдей нәтиже жолдарын жояды. | The keyword immediately after SELECT removes matching output rows.'
  ]),
 task(4,'Новый отчётный номер | Жаңа есептік нөмір | A calculated reporting ID',
  'Для каждого клиента верни только его id плюс 1000. Назови выходной столбец next_id. Исходную таблицу менять не нужно; порядок строк не важен. | Әр клиент үшін тек оның id мәніне 1000 қосып қайтар. Шығыс бағанын next_id деп ата. Бастапқы кестені өзгертудің қажеті жоқ; жол реті маңызды емес. | For every client, return only id plus 1000. Name the result column next_id. Do not change the table. Row order does not matter.',
  'SELECT ... + ... AS next_id\nFROM clients;', ['next_id'],publicRows.map(([id])=>[id+1000]),[
   'Вместо имени столбца в список SELECT можно поставить выражение. | SELECT тізімінде баған атауының орнына өрнек қолдануға болады. | The SELECT list can contain a calculation instead of a plain column.',
   'Используй id и число из условия. AS называет вычисленный результат. | id мен шарттағы санды қолдан. AS есептелген нәтижеге атау береді. | Use id and the number in the assignment. AS names the computed result.'
  ]),
 task(5,'Уникальные пары имя–город | Бірегей ат пен қала жұптары | Distinct name–city pairs',
  'Напиши один запрос с пустого редактора. Из clients верни name и city в этом порядке. Оставь каждую комбинацию один раз: одно имя с разными городами даёт разные строки, а повтор одной и той же пары должен исчезнуть. NULL сохрани. Порядок строк не важен. | Бос редакторда бір сұрау жаз. clients ішінен name және city бағандарын осы ретпен қайтар. Әр жұп бір рет қалсын: аты бірдей, қаласы бөлек жолдар әртүрлі, ал бірдей жұптың қайталануы алынады. NULL мәнін сақта. Жол реті маңызды емес. | Start from an empty editor. Return name and city in that order from clients. Keep each pair once: the same name with different cities belongs in separate rows; duplicate pairs do not. Preserve NULL. Row order does not matter.',
  '', ['name','city'],uniqueRows(publicRows.map(([,name,city])=>[name,city])))
];
const ex=(title,description,code,columns,rows)=>({title:t(title),description:t(description),language:'sql',code,columns,rows});
const lesson=(id,title,goal,theory,plain,mistake,example,sourceIds,active=[])=>({
 id,title:t(title),goal:t(goal),theory:t(theory.join('\n\n')),plain:t(plain),mistake:t(mistake),example,sourceIds,
 taskIds:active.map(i=>taskIds[i])
});
const lessons=[],checkpoint=[];
export const postgresqlSelect={
 id:'postgresql-select',levelId:'level-1',
 title:t('SELECT: столбцы и выражения | SELECT: бағандар мен өрнектер | SELECT: columns and expressions'),
 goal:t('Получить нужные столбцы из clients, назвать их, посчитать новое значение и убрать только настоящие повторы результата. | clients ішінен қажетті бағандарды алып, атау, жаңа мән есептеу және нәтижедегі нақты қайталануларды ғана жою. | Read the required columns from clients, label and calculate outputs, and remove only truly duplicate result rows.'),
 lessons,tasks,checkpoint,sources,fixture
};

lessons.push(
 lesson('select-and-from','Прочитать столбец через SELECT и FROM | SELECT пен FROM арқылы баған оқу | Read a column with SELECT and FROM',
  'Назвать источник и получить по одному значению из каждой строки | Дереккөзді көрсетіп, әр жолдан бір мән алу | Name a source and read one value per row',
  [
   'SELECT задаёт выходные значения. FROM называет таблицу, из которой берутся строки. В запросе SELECT id FROM clients; мы берём id у каждой строки clients. Для этой формы фильтра нет, поэтому все четыре строки попадут в результат. Запрос ничего не меняет в таблице. | SELECT шығыс мәндерін, FROM жолдар алынатын кестені анықтайды. SELECT id FROM clients; сұрауы clients кестесінің әр жолынан id мәнін алады. Бұл пішінде сүзгі жоқ, төрт жол да шығады. Сұрау кестені өзгертпейді. | SELECT describes which values to return. FROM names the table supplying the rows. SELECT id FROM clients; reads one id per row of clients. This form has no row filter, so all four rows are returned. It does not modify the table.',
   'Слова SELECT и FROM можно писать в верхнем или нижнем регистре; заглавные буквы в примерах помогают читать запрос. Переносы строк между словами не меняют смысл. В конце ставим точку с запятой как границу инструкции. | SELECT пен FROM сөздерін бас не кіші әріппен жазуға болады; мысалдарда бас әріп оқуды жеңілдетеді. Сөздер арасындағы жаңа жол мағынаны өзгертпейді. Нүктелі үтір нұсқаудың соңын көрсетеді. | SELECT and FROM can be written in either case; uppercase makes the examples easier to scan. Line breaks between these words do not change the meaning. Finish the statement with a semicolon.'
  ],
  'FROM говорит, откуда брать карточки. SELECT говорит, какое поле с каждой переписать. | FROM карточкалар қайдан алынатынын, SELECT әр карточкадан қай өріс көшірілетінін айтады. | FROM picks the stack of cards. SELECT says which field to copy from each card.',
  'После FROM пиши таблицу, после SELECT — столбец, а не наоборот. | FROM соңынан кестені, SELECT соңынан бағанды жаз, орнын ауыстырма. | Put the table after FROM and the column after SELECT, not the other way round.',
  ex('Четыре номера клиентов | Төрт клиент нөмірі | Four client IDs',
   'Заголовок id, под ним один номер на строку. Порядок строк в примерах показан для удобства сверки. | id бағанында әр жолда бір нөмір бар. Мысалдағы жол реті салыстыру ыңғайы үшін ғана көрсетілді. | The id heading has one number per row. Examples show rows in a convenient display order.',
   'SELECT id\nFROM clients;', ['id'],publicRows.map(([id])=>[id])),
  [select,tutorial,morgunov],[0]),
 lesson('pick-columns','Проекция и порядок столбцов | Проекция және баған реті | Projection and column order',
  'Составить результат из нескольких полей в нужном порядке | Бірнеше өрісті қажетті ретпен таңдау | Return multiple fields in the requested order',
  [
   'Список после SELECT — проекция: какие значения и в каком порядке появятся в каждой строке результата. Запиши поля через запятые. SELECT id, city FROM clients; вернёт сначала id, затем city. Если поменять поля местами, переставятся столбцы, но не строки. | SELECT-тен кейінгі тізім — проекция: нәтиженің әр жолында қандай мәндер және қандай ретпен шығатынын анықтайды. Өрістерді үтірмен бөл. SELECT id, city FROM clients; алдымен id, кейін city береді. Өрістердің орнын ауыстырсаң, жолдар емес, бағандар ауысады. | The SELECT list is the projection: which values appear in each result row and in what column order. Separate fields with commas. SELECT id, city FROM clients; returns id first and city second. Swapping the items swaps columns, not rows.',
   'Проекция сама по себе не убирает совпадения и не заменяет пропущенные значения. У клиента 102 city останется NULL. Без отдельной сортировки SQL не гарантирует порядок строк; в уроке проверяем набор строк с повторами, а порядок столбцов проверяем слева направо. | Проекция өздігінен қайталануды алып тастамайды, жоқ мәнді алмастырмайды. 102-клиенттің city мәні NULL күйінде қалады. Бөлек сұрыптамасыз SQL жол ретіне кепілдік бермейді; сабақта жолдар қайталануларымен тексеріледі, ал бағандар солдан оңға қарай тексеріледі. | A projection does not remove repeated values or fill missing ones. Customer 102 still has NULL for city. SQL does not guarantee row order without explicit sorting. Here we check the rows including repetitions, but check column order left to right.'
  ],
  'Сначала реши, какой столбец в отчёте находится слева, какой справа. Количество карточек в стопке от этого не меняется. | Есепте қай баған солда, қайсысы оңда тұратынын белгіле. Карточка саны өзгермейді. | Decide which report column goes on the left and which goes on the right. That does not change the number of cards.',
  'Не пропускай запятую. Запись SELECT id city означает «id с заголовком city», а не два столбца. | Үтірді қалдырма. SELECT id city жазуы екі баған емес, «city атаулы id» деген сөз. | Do not omit the comma. SELECT id city means “id labelled city,” not two columns.',
  ex('Номер и город, без имени | Нөмір мен қала, атсыз | ID and city, without name',
   'Два столбца в заданном порядке, четыре строки, у 102 пропуск. | Берілген ретте екі баған, төрт жол, 102-де мән жоқ. | Two columns in the requested order, four rows, and a missing city for 102.',
   'SELECT id, city\nFROM clients;', ['id','city'],publicRows.map(([id, ,city])=>[id,city])),
  [lists,select],[1]),
 lesson('select-star','Когда SELECT * уместен | SELECT * қашан жарайды? | When to use SELECT *',
  'Выбрать между быстрым просмотром и стабильным ответом | Жылдам шолу мен тұрақты нәтиже арасынан таңдау | Choose between a quick inspection and a stable output shape',
  [
   'В проекции SELECT * звёздочка расширяется до всех столбцов источника. Для учебной clients ты увидишь id, name и city в порядке, заданном таблицей. Удобно, когда впервые смотришь на небольшую знакомую таблицу. * не означает «одна строка» или «убрать повторы». | SELECT * проекциясында жұлдызша дереккөздің барлық бағанын алады. Оқу clients кестесінде id, name және city кестедегі ретпен шығады. Шағын таныс кестені алғаш шолуға ыңғайлы. * «бір жол» не «қайталануды жой» деген емес. | In a SELECT list, * expands to all source columns. On the practice clients table it gives id, name, and city in the order defined by the table. It is useful for inspecting a small, known table. The star does not mean “one row” or “remove duplicates.”',
   'Для отчёта или Java-кода обычно перечисляй именно нужные поля. Если к таблице потом добавят поле, SELECT * начнёт возвращать и его; явный список оставит прежнюю форму результата. В этом курсе задача принимает только запрошенные заголовки, даже если лишние столбцы не мешают тебе прочитать экран. | Есепке не Java кодына әдетте қажет өрістерді ғана тіз. Кестеге кейін өріс қосылса, SELECT * оны да қайтарады; нақты тізім бұрынғы нәтиже пішімін сақтайды. Курста қосымша бағандар экранда кедергі болмаса да, тапсырма тек сұралған бағандарды қабылдайды. | In a report or Java integration, normally list exactly the required fields. If a new field is added to the table, SELECT * will return it too; the explicit list retains its result shape. Here the grader expects the requested headings even if an extra column would be easy to ignore visually.'
  ],
  'Звёздочка — взять карточку целиком. Список полей — переписать только то, что просили. | Жұлдызша — карточканы толық алу. Өрістер тізімі — тек сұралғанын көшіру. | The star takes the whole card. A column list copies only what someone asked for.',
  'Если задача просит только name, SELECT * не подходит: вернёт ещё id и city. | Тапсырма тек name сұраса, SELECT * жарамайды: id мен city де шығады. | If the task asks for name only, SELECT * is wrong: it also returns id and city.',
  ex('Быстро осмотреть учебные строки | Оқу жолдарын жылдам шолу | Inspect the practice rows',
   'Все исходные столбцы, включая nullable city. Это просмотр, а не шаблон для каждого отчёта. | NULL қабылдайтын city қоса, барлық бастапқы баған. Бұл шолу, барлық есепке арналған үлгі емес. | All source columns, including nullable city. Useful for inspection, not as a template for every report.',
   'SELECT *\nFROM clients;', ['id','name','city'],publicRows),
  [lists,tutorial,morgunov])
);

lessons.push(
 lesson('column-aliases','Псевдонимы через AS | AS арқылы бағанға жаңа атау беру | Column aliases with AS',
  'Вернуть те же значения под новым заголовком | Сол мәндерді жаңа баған атауымен қайтару | Return the same values with a new heading',
  [
   'У выражения в списке SELECT может быть псевдоним. name AS client_label вернёт значения name, но заголовок будет client_label. Это действует только для результата запроса: AS не переименовывает столбец в таблице и не изменяет его значения. | SELECT тізіміндегі өрнекке бүркеншік атау беруге болады. name AS client_label өрнегі name мәндерін қайтарады, бірақ баған атауы client_label болады. AS кестедегі баған атауын да, мәндерін де өзгертпейді, тек сұрау нәтижесіне қатысты. | An expression in the SELECT list can have an alias. name AS client_label returns name values under the heading client_label. This applies to the query output only: AS does not rename the original column or alter its values.',
   'Укажи AS явно, чтобы было понятно, где закончился исходный столбец и началось его новое имя. Для заданий используй точное имя из условия: например client_label, а не label. PostgreSQL приводит незаключённые в кавычки имена к нижнему регистру. Надпись с пробелом или сохраняемым регистром заключают в двойные кавычки, тогда это уже другой заголовок. | AS-ты анық жаз: бастапқы баған қайда бітіп, жаңа атау қайда басталғаны көрінсін. Есепке шарттағы нақты атауды ал: мысалы, label емес client_label. PostgreSQL тырнақшасыз атауларды кіші регистрге келтіреді. Бос орны бар не регистрі сақталатын атау қос тырнақшаға алынады; ол бөлек баған атауы болады. | Write AS explicitly so the source expression and its label are easy to tell apart. Use the exact label from the task: client_label is not label. PostgreSQL folds unquoted names to lowercase. Use double quotes for a label with spaces or preserved case; that changes the exact heading.'
  ],
  'Поменяй надпись на копии карточки, не трогая оригинал. | Түпнұсқаға тимей, карточка көшірмесіндегі атауды ауыстыр. | Change the label on your copy of the card, not the original.',
  'AS client_label не выбирает второй столбец. Чтобы вернуть два столбца, всё равно раздели два выражения запятой. | AS client_label екінші бағанды таңдамайды. Екі баған алу үшін екі өрнекті бәрібір үтірмен бөл. | AS client_label is not a second column. Use a comma between two expressions to return two columns.',
  ex('Имя клиента под новой подписью | Клиент аты жаңа тақырыппен | A customer name under a new heading',
   'Значения и повторы сохраняются; изменилось только имя столбца результата. | Мәндер мен қайталанулар сақталады; тек нәтиже бағанының атауы өзгереді. | Values and repetitions remain; only the output heading changes.',
   'SELECT name AS client_label\nFROM clients;', ['client_label'],publicRows.map(([,name])=>[name])),
  [lists,lexical,select],[2]),
 lesson('distinct-tuples','DISTINCT по всей строке результата | DISTINCT бүкіл нәтиже жолы бойынша | DISTINCT across the full result row',
  'Сохранить разные пары и убрать только одинаковые проекции | Әртүрлі жұптарды сақтап, бірдей проекцияларды ғана алып тастау | Keep different pairs and remove only duplicate projections',
  [
   'SELECT DISTINCT удаляет совпадающие строки после выбора столбцов. Когда столбец один, сравнивается одно значение. Когда столбцов два, сравнивается вся пара: в (Aida, Almaty) и (Aida, NULL) первые части одинаковы, но это разные пары. DISTINCT применяется ко всей проекции, а не к первому столбцу. | SELECT DISTINCT бағандар таңдалғаннан кейін бірдей жолдарды жояды. Бір баған болса, бір мән салыстырылады. Екі баған болса, бүкіл жұп салыстырылады: (Aida, Almaty) және (Aida, NULL) басында бірдей, бірақ бұлар бөлек жұптар. DISTINCT алғашқы бағанға емес, бүкіл проекцияға қолданылады. | SELECT DISTINCT eliminates duplicate rows after choosing output columns. With one column it compares one value. With two columns it compares the entire projected tuple: (Aida, Almaty) and (Aida, NULL) are distinct tuples despite the same name. DISTINCT applies to the whole projection, not just its first column.',
   'Для удаления дублей два NULL на одной позиции считаются одинаковыми, если остальные значения совпадают. Это правило DISTINCT, оно не превращает обычное сравнение NULL = NULL в истину. DISTINCT не удаляет записи из таблицы и не обещает сортировки строк. | Қайталануды жойғанда қалған мәндер бірдей болса, бір орында тұрған екі NULL бірдей саналады. Бұл DISTINCT ережесі, ол жай NULL = NULL салыстыруын ақиқат етпейді. DISTINCT кесте жазбаларын жоймайды және жолдарды сұрыптауға кепіл болмайды. | For duplicate elimination, two NULLs in the same position are treated alike when the other values also match. That rule belongs to DISTINCT; ordinary NULL = NULL is not true. DISTINCT neither deletes table records nor guarantees sorted output.'
  ],
  'Сравнивай всю строку отчёта целиком. Если отличается хотя бы одно поле, это две разные строки. | Есептің жолын түгел салыстыр. Кемінде бір өріс өзгеше болса, екі бөлек жол қалады. | Compare each whole report row. If any selected field differs, keep both rows.',
  'Не добавляй уникальный id в результат, если хочешь убрать одинаковые пары имя–город. Уникальный id делает такие проекции разными. | Бірдей ат–қала жұптарын жою керек болса, бірегей id қоспа. Бірегей id осындай жолдарды бөлек етеді. | Do not add the unique id if your goal is to deduplicate name–city pairs. A unique id makes the result rows different.',
  ex('Что меняется при проекции только имени | Тек ат таңдалғанда не өзгереді? | What changes when you project name alone?',
   'В выходном столбце Aida встречается один раз, потому что город и номер вообще не участвуют в сравнении. Сами две записи клиентов остаются. | Шығыс бағанында Aida бір рет көрінеді, себебі қала мен нөмір салыстыруға кірмейді. Клиенттердің екі жазбасы да кестеде қалады. | The output lists Aida once because neither city nor ID participates in the comparison. The two customers still exist.',
   'SELECT DISTINCT name\nFROM clients;', ['name'],uniqueRows(publicRows.map(([,name])=>[name]))),
  [lists,select,tutorial],[3]),
 lesson('calculated-columns','Вычисляемое значение | Есептелетін мән | Calculated output',
  'Посчитать число для каждой строки и дать ему заголовок | Әр жолға мән есептеп, оған атау беру | Compute a value per row and give it a label',
  [
   'Список SELECT может содержать выражение. id * 10 AS folder_no умножает id каждой строки на 10 и называет получившийся столбец folder_no. Основные операции: +, -, * и /. Скобки задают нужный порядок вычислений, например (id + 1) * 10 отличается от id + 1 * 10. | SELECT тізіміне өрнек жазуға болады. id * 10 AS folder_no әр жолдың id мәнін 10-ға көбейтіп, нәтиже бағанын folder_no деп атайды. Негізгі амалдар: +, -, * және /. Жақша есептеу ретін анықтайды, мысалы (id + 1) * 10 өрнегі id + 1 * 10-нан өзгеше. | The SELECT list can contain an expression. id * 10 AS folder_no multiplies each row’s id by 10 and labels the result folder_no. Basic operations are +, -, *, and /. Parentheses control evaluation: (id + 1) * 10 is different from id + 1 * 10.',
   'На целых операндах деление отбрасывает дробную часть к нулю: 7 / 2 даёт 3, -7 / 2 даёт -3. Это не округление к ближайшему. Деление на 0 вызывает ошибку. Здесь редактор упражнений принимает простую целочисленную арифметику; другие типы чисел уже разобрали в предыдущем модуле. | Екі операнд та бүтін болса, бөлу бөлшекті нөлге қарай алып тастайды: 7 / 2 нәтижесі 3, -7 / 2 нәтижесі -3. Бұл жақын санға дөңгелектеу емес. Нөлге бөлу қате береді. Мұндағы жаттығу редакторы жай бүтін арифметиканы қабылдайды; басқа сандық түрлер алдыңғы модульде қаралды. | PostgreSQL integer division discards the fraction toward zero: 7 / 2 gives 3 and -7 / 2 gives -3. It is not rounding to the nearest integer. Division by zero produces an error. The exercise editor accepts simple integer arithmetic here; earlier lessons cover other number types.'
  ],
  'Это число на квитанции, напечатанное по формуле. В карточке клиента исходный номер не меняется. | Бұл формуламен есептеліп, түбіртекке шығарылған сан. Клиент карточкасындағы бастапқы нөмір өзгермейді. | It is a number computed for the receipt. The original number on the customer record stays unchanged.',
  'Если запрос просит один вычисляемый столбец, не возвращай ещё и исходный id. Подпиши результат через AS. | Сұрау бір есептелетін бағанды талап етсе, бастапқы id бағанын қоспа. Нәтижеге AS арқылы атау бер. | If the request is for one computed column, do not also return the original id. Label your calculation with AS.',
  ex('Условный номер папки | Шартты бума нөмірі | A calculated folder number',
   'Первая строка даёт 101 × 10 = 1010. В таблице id остаётся 101. | Бірінші жол 101 × 10 = 1010 береді. Кестедегі id 101 болып қалады. | The first row gives 101 × 10 = 1010. The stored id remains 101.',
   'SELECT id * 10 AS folder_no\nFROM clients;', ['folder_no'],publicRows.map(([id])=>[id*10])),
  [math,lists,tutorial],[4]),
 lesson('sql-comments','Комментарии в SQL | SQL түсініктемелері | SQL comments',
  'Добавить заметку, не изменив смысл SELECT | SELECT мағынасын өзгертпей жазба қосу | Annotate a query without changing its meaning',
  [
   'В SQL -- начинает комментарий до конца строки, а /* ... */ создаёт блок, который может занимать несколько строк. Комментарий работает как пробел между частями запроса; он не добавляет столбцов и не является командой. Учебный редактор принимает только простые закрытые блоки без вложения. | SQL ішінде -- жол соңына дейінгі түсініктемені бастайды, ал /* ... */ бірнеше жолды қамти алатын блок жасайды. Түсініктеме сұрау бөліктері арасындағы бос орын секілді: баған қоспайды және пәрмен емес. Оқу редакторы кірістірілмеген қарапайым жабық блоктарды ғана қабылдайды. | In SQL, -- starts a line comment ending at the newline. /* ... */ makes a block comment that can span lines. A comment acts like whitespace between query parts; it neither adds columns nor executes a command. The practice editor accepts closed, non-nested block comments.',
   'Если в PostgreSQL те же символы находятся внутри одинарных кавычек, это часть текстового литерала, не комментарий. Например, в тексте \'A--B\' дефисы не обрывают строку. Это правило чтения SQL, а не требование вставлять текстовые выражения в задачи этого модуля. | PostgreSQL-де осы таңбалар бір тырнақша ішінде болса, олар түсініктеме емес, мәтіндік литералдың бөлігі. Мысалы, \'A--B\' мәтініндегі дефистер жолды үзбейді. Бұл SQL мәтінін оқу ережесі, модуль есептеріне мәтіндік өрнек қосу талабы емес. | In PostgreSQL the same characters inside single quotes are part of the string literal, not a comment. The hyphens in \'A--B\' do not end the string. This is a rule for reading SQL; the exercises here do not require string expressions.'
  ],
  'Заметка на полях не меняет числа в отчёте. Только не закрой заметкой то, что должно быть прочитано. | Жиектегі жазба есеп сандарын өзгертпейді. Тек оқылуы тиіс бөлікті жазбамен жаппа. | A note in the margin does not change the report. Do not accidentally cover the instruction itself.',
  'Не оставляй /* без закрывающего */. После -- перенеси следующий фрагмент запроса на новую строку, иначе он станет частью заметки. | /* бастасаң, */ арқылы жап. -- соңынан сұраудың келесі бөлігін жаңа жолға жаз, әйтпесе ол түсініктеме болады. | Close every /* with */. After -- put the next query clause on a new line or it will be commented out.',
  ex('Пояснение к извлечению ID и города | ID мен қаланы оқу туралы жазба | A note on ID and city',
   'Команды и результат такие же, как у SELECT id, city FROM clients;. Оба комментария не меняют строки или заголовки. | Пәрмендер мен нәтиже SELECT id, city FROM clients; сұрауымен бірдей. Екі түсініктеме де баған атаулары мен жолдарды өзгертпейді. | This behaves just like SELECT id, city FROM clients;. Neither comment changes rows or headings.',
   '-- Fields for the city report\nSELECT id /* stable customer key */, city\nFROM clients;', ['id','city'],publicRows.map(([id, ,city])=>[id,city])),
  [lexical,lists],[5])
);

function q(id,prompt,answer,rows){
 const options=rows.map(([v])=>t(v)),feedback=rows.map(([,v])=>t(v));
 return {id,prompt:t(prompt),answer,options,feedback,why:feedback[answer]};
}
checkpoint.push(
 q('select-check-source','Есть таблица accounts с полем balance. Как прочитать только balance для всех счетов? | accounts кестесінде balance өрісі бар. Барлық шоттың тек balance мәнін қалай оқисың? | The accounts table has a balance field. Which query reads only balance for every account?',2,[
  ['SELECT accounts FROM balance; | SELECT accounts FROM balance; | SELECT accounts FROM balance;','Имена источника и выходного поля стоят наоборот. | Дереккөз бен шығыс өрісі орын ауыстырған. | The table and column names are reversed.'],
  ['SELECT * FROM accounts; | SELECT * FROM accounts; | SELECT * FROM accounts;','Звёздочка просит все поля, не только balance. | Жұлдызша тек balance емес, барлық өрісті сұрайды. | The star asks for every field, not just balance.'],
  ['SELECT balance FROM accounts; | SELECT balance FROM accounts; | SELECT balance FROM accounts;','SELECT берёт balance, FROM выбирает таблицу accounts. | SELECT balance алады, FROM accounts кестесін таңдайды. | SELECT takes balance from the accounts table.'],
  ['SELECT balance FROM balance; | SELECT balance FROM balance; | SELECT balance FROM balance;','После FROM должна быть accounts; balance здесь поле. | FROM соңында accounts керек; balance — өріс. | FROM needs accounts; balance is a field in it.']
 ]),
 q('select-check-order','Отчёт ожидает столбцы service_name, fee именно в этом порядке. Какой запрос к services подходит? | Есеп service_name, fee бағандарын дәл осы ретпен күтеді. services үшін қай сұрау жарайды? | A report expects service_name, fee in that order. Which query on services fits?',1,[
  ['SELECT fee, service_name FROM services; | SELECT fee, service_name FROM services; | SELECT fee, service_name FROM services;','Оба поля есть, но порядок заголовков обратный. | Екі өріс бар, бірақ баған реті кері. | Both fields appear, but the heading order is reversed.'],
  ['SELECT service_name, fee FROM services; | SELECT service_name, fee FROM services; | SELECT service_name, fee FROM services;','Первое выражение даёт левый столбец, второе правый. | Бірінші өрнек сол бағанды, екіншісі оң бағанды береді. | The first expression becomes the left column and the second the right.'],
  ['SELECT service_name AS fee FROM services; | SELECT service_name AS fee FROM services; | SELECT service_name AS fee FROM services;','AS меняет заголовок одного столбца, не добавляет поле. | AS бір бағанды атайды, екінші өріс қоспайды. | AS labels one output column; it does not add a second field.'],
  ['SELECT fee FROM services; | SELECT fee FROM services; | SELECT fee FROM services;','Этот запрос не возвращает service_name. | Бұл сұрау service_name мәнін қайтармайды. | This omits service_name.']
 ]),
 q('select-check-star','К таблице inventory добавили столбец stock, а отчёт остаётся SELECT * FROM inventory;. Что появится при следующем запросе? | inventory кестесіне stock қосылды, ал есеп SELECT * FROM inventory; күйінде. Келесі сұрауда не болады? | inventory gains a stock column, but the report still runs SELECT * FROM inventory;. What happens on the next query?',3,[
  ['Старый список полей сохранится | Бұрынғы өрістер тізімі қалады | The old field list stays','Звёздочка расширяется по текущей структуре таблицы. | Жұлдызша кестенің ағымдағы құрылымымен кеңейеді. | The star expands against the table’s current structure.'],
  ['Появится только stock | Тек stock шығады | Only stock appears','SELECT * не означает «самый новый столбец». | SELECT * «ең жаңа баған» деген емес. | The star does not mean “newest column.”'],
  ['Уменьшится число строк | Жол саны азаяды | Fewer rows appear','Добавление выходного поля не фильтрует строки. | Шығыс өрісін қосу жолдарды сүзбейді. | Adding an output field does not filter rows.'],
  ['Появится stock вместе с прежними столбцами | stock бұрынғы бағандармен бірге шығады | stock appears alongside the old columns','Запрос просит все поля текущей таблицы, в том числе добавленное. | Сұрау қосылған бағанды қоса кестенің барлық ағымдағы өрісін сұрайды. | The query requests all current table fields, including stock.']
 ]),
 q('select-check-alias','Выполнен SELECT fee AS amount FROM services;. Как после него называется столбец в самой таблице? | SELECT fee AS amount FROM services; орындалды. Кестенің өзіндегі баған қалай аталады? | After SELECT fee AS amount FROM services;, what is the column named in the table itself?',0,[
  ['fee | fee | fee','AS меняет метку результата, а не схему таблицы. | AS нәтиже атауын өзгертеді, кесте сұлбасын емес. | AS changes the output label without changing the table schema.'],
  ['amount | amount | amount','Это заголовок результата, не сохранённое имя. | Бұл сақталған атау емес, нәтиже бағанының атауы. | That is the result heading, not the stored column name.'],
  ['services | services | services','Это имя таблицы после FROM. | Бұл FROM-нан кейінгі кесте атауы. | That is the table named after FROM.'],
  ['fee и amount как два разных столбца | fee мен amount екі бөлек баған | fee and amount as two separate fields','Запрос читает одно выражение и даёт ему один выходной заголовок. | Сұрау бір өрнекті оқып, оған бір шығыс атауын береді. | The query reads one expression and gives it one output heading.']
 ]),
 q('select-check-tuples','В проекции agent, desk есть (Ali, A), (Ali, B), (Ali, A). Сколько строк оставит DISTINCT? | agent, desk проекциясында (Ali, A), (Ali, B), (Ali, A) бар. DISTINCT неше жол қалдырады? | The agent, desk projection contains (Ali, A), (Ali, B), (Ali, A). How many rows does DISTINCT keep?',2,[
  ['0 | 0 | 0','DISTINCT не отбрасывает сразу все совпавшие строки: сохраняет по одному представителю. | DISTINCT бірдей жолдардың бәрін жоймайды: әр түрінен біреу қалады. | DISTINCT keeps one representative of every distinct row.'],
  ['1 | 1 | 1','Имя одно, но рабочие места A и B образуют разные пары. | Ат бірдей, бірақ A мен B орындары бөлек жұп құрайды. | There is one name but two different desks.'],
  ['2 | 2 | 2','Остаётся по одной строке для (Ali, A) и (Ali, B). | (Ali, A) және (Ali, B) үшін бір-бір жол қалады. | One (Ali, A) and one (Ali, B) remain.'],
  ['3 | 3 | 3','Два вхождения (Ali, A) совпадают целиком, одно убирается. | Екі (Ali, A) толық бірдей, біреуі алынады. | The two (Ali, A) rows match completely, so one is removed.']
 ]),
 q('select-check-null','Проекция только office содержит NULL, NULL, East. Что даст SELECT DISTINCT office? | Тек office проекциясында NULL, NULL, East бар. SELECT DISTINCT office не береді? | A one-column office projection contains NULL, NULL, and East. What does SELECT DISTINCT office produce?',1,[
  ['Только East | Тек East | East only','DISTINCT не является фильтром пропущенных значений. | DISTINCT жоқ мәндердің сүзгісі емес. | DISTINCT is not a filter for missing values.'],
  ['Один NULL и один East | Бір NULL және бір East | One NULL and one East','Для этой проекции двух одинаковых пропусков достаточно одного представителя. | Бұл проекциядағы екі бірдей жоқ мәннің біреуі қалады. | Duplicate elimination keeps one representative of the missing value.'],
  ['Два NULL и East | Екі NULL және East | Two NULLs and East','Хотя обычное равенство с NULL не даёт true, DISTINCT сравнивает пропуски по своему правилу. | NULL-мен жай теңдік true болмаса да, DISTINCT жоқ мәндерді өз ережесімен қарайды. | Although ordinary equality with NULL is not true, DISTINCT treats missing values alike here.'],
  ['Текст "NULL" и East | "NULL" мәтіні және East | The string "NULL" and East','Удаление дублей не преобразует отсутствующее значение в текст. | Қайталануды жою жоқ мәнді мәтінге айналдырмайды. | Deduplication does not turn a missing value into text.']
 ]),
 q('select-check-calculation','В строке id = 12. Сколько даёт (id + 3) * 2? | Жолда id = 12. (id + 3) * 2 қанша береді? | One row has id = 12. What does (id + 3) * 2 produce?',3,[
  ['18 | 18 | 18','Так получилось бы без скобок, когда сначала умножается 3. | Жақшасыз, алдымен 3 көбейтілсе осылай шығар еді. | That would be the unparenthesized calculation, where 3 is multiplied first.'],
  ['15 | 15 | 15','Это промежуточная сумма до умножения на 2. | Бұл 2-ге көбейту алдындағы аралық қосынды. | This is the intermediate sum before doubling.'],
  ['24 | 24 | 24','Учтено умножение id, но пропущено +3. | id көбейген, бірақ +3 есепке алынбаған. | This doubles id without first adding 3.'],
  ['30 | 30 | 30','Скобки дают 15, затем результат умножается на 2. | Жақша 15 береді, кейін нәтиже 2-ге көбейеді. | Parentheses give 15, then it is multiplied by 2.']
 ]),
 q('select-check-division','Что вернёт выражение -9 / 2 на целых числах в PostgreSQL? | PostgreSQL ішінде бүтін сандардағы -9 / 2 өрнегі не береді? | In PostgreSQL, what does integer -9 / 2 return?',0,[
  ['-4 | -4 | -4','Дробная часть отбрасывается к нулю. | Бөлшек бөлігі нөлге қарай алынады. | The quotient is truncated toward zero.'],
  ['-5 | -5 | -5','Это округление вниз, а не отсечение к нулю. | Бұл нөлге қарай кесу емес, төменге дөңгелектеу. | That rounds downward instead of truncating toward zero.'],
  ['-4.5 | -4.5 | -4.5','Целочисленные операнды не дают дробный результат. | Бүтін операндтар бөлшек нәтиже бермейді. | Integer operands do not produce a fractional quotient here.'],
  ['4 | 4 | 4','Частное от отрицательного и положительного остаётся отрицательным. | Теріс пен оң санның бөліндісі теріс болып қалады. | A negative number divided by a positive one remains negative.']
 ]),
 q('select-check-comment','Ты хочешь вставить короткую заметку между двумя элементами SELECT, не заканчивая текущую строку. Какая запись подходит? | SELECT ішіндегі екі элементтің арасына осы жолды аяқтамай қысқа жазба қосқың келеді. Қай жазылым жарайды? | You want a short note between two SELECT items without ending the current line. Which syntax fits?',1,[
  ['-- note | -- note | -- note','Эта форма поглотит остаток текущей строки. | Бұл түр ағымдағы жолдың қалғанын түсініктеме етеді. | This form comments out the rest of the line.'],
  ['/* note */ | /* note */ | /* note */','Закрытый блок заканчивается на */. После него запрос продолжается. | Жабық блок */ тұсында аяқталады, одан кейін сұрау жалғасады. | The block ends at */, so the query continues on the same line.'],
  ["'note' | 'note' | 'note'",'Одинарные кавычки пишут значение текста, не комментарий. | Бір тырнақшамен түсініктеме емес, мәтін мәні жазылады. | Single quotes mark a string value, not a comment.'],
  ['/* note | /* note | /* note','Блок не закрыт, чтение SQL прервётся ошибкой. | Блок жабылмаған, сондықтан SQL оқу қатемен тоқтайды. | The block is unclosed and causes a SQL error.']
 ])
);

lessons[1].question=q('select-lesson-pick',
 'Какая форма результата у SELECT id, city FROM clients;, независимо от порядка строк? | Жол ретіне қарамастан, SELECT id, city FROM clients; нәтижесінің пішімі қандай? | For SELECT id, city FROM clients;, which description of the output shape is right?',0,[
  ['Два столбца: id слева и city справа | Екі баған: id солда, city оңда | Two columns: id on the left and city on the right','Порядок в списке SELECT задаёт порядок столбцов. | SELECT тізімінің реті баған ретін анықтайды. | The order in the SELECT list sets the column order.'],
  ['Два столбца: city слева и id справа | Екі баған: city солда, id оңда | Two columns: city on the left and id on the right','Написан противоположный порядок. | Қарама-қарсы рет жазылған. | The query asks for the reverse order.'],
  ['Три столбца в порядке таблицы | Үш баған кесте ретімен | Three columns in table order','В запросе явный список из двух полей, а не *. | Сұрауда * емес, екі өрістің нақты тізімі бар. | The query lists two fields, not *.'],
  ['Один столбец и одна строка | Бір баған және бір жол | One column and one row','Запятая разделяет два выходных поля, а выборки одной строки нет. | Үтір екі шығыс өрісін бөледі, бір жолдық таңдау жоқ. | The comma separates two columns, and there is no one-row filter.']
 ]);
lessons[3].question=q('select-lesson-label',
 'Какой заголовок даст SELECT name AS "Client Name" FROM clients;? | SELECT name AS "Client Name" FROM clients; қай баған атауын береді? | Which heading does SELECT name AS "Client Name" FROM clients; produce?',2,[
  ['name | name | name','AS предлагает заголовок вместо исходного name. | AS бастапқы name орнына жаңа атау береді. | AS supplies a label instead of the source name.'],
  ['client name | client name | client name','Двойные кавычки сохраняют заглавные буквы. | Қос тырнақша бас әріптерді сақтайды. | Double quotes preserve case.'],
  ['Client Name | Client Name | Client Name','Псевдоним с двойными кавычками сохраняет и пробел, и регистр. | Қос тырнақша бүркеншік атаудың бос орнын да, регистрін де сақтайды. | The quoted alias retains both the space and the uppercase letters.'],
  ['Client и Name как два заголовка | Client және Name екі атау | Client and Name as two headings','Пробел находится внутри кавычек одного заголовка. | Бос орын бір атаудың тырнақшасының ішінде. | The space belongs to one quoted label.']
 ]);
lessons[4].question=q('select-lesson-key',
 'Почему DISTINCT id, city не объединяет клиентов с одинаковым городом? | DISTINCT id, city неге қаласы бірдей клиенттерді біріктірмейді? | Why does DISTINCT id, city keep clients who share a city on separate rows?',1,[
  ['Проекция с двумя полями игнорирует DISTINCT | Екі өрісті проекция DISTINCT-ті ескермейді | DISTINCT is ignored with two fields','DISTINCT работает и для нескольких полей, сравнивая всю строку. | DISTINCT бірнеше өрісте де бүкіл жолды салыстырады. | DISTINCT works on multiple fields by comparing the entire row.'],
  ['Их id отличаются, поэтому пары разные | id мәндері өзгеше, сондықтан жұптар бөлек | Their IDs differ, so the pairs differ','Чтобы убрать повторы одной колонки, не добавляй к ней уникальный ID. | Бір баған қайталануын жою үшін оған бірегей ID қоспа. | Do not add a unique ID when deduplicating a single attribute.'],
  ['Города вообще нельзя сравнивать | Қалаларды мүлде салыстыруға болмайды | Cities cannot be compared','Текстовые значения могут совпадать, но второе поле всё равно учитывается. | Мәтін мәндері бірдей болуы мүмкін, бірақ басқа өріс те есепке алынады. | Text values can match, but the other selected field still counts.'],
  ['DISTINCT работает только для NULL | DISTINCT тек NULL үшін жұмыс істейді | DISTINCT only works on NULL','Обычные значения тоже сравниваются при поиске дублей. | Қайталануды іздегенде кәдімгі мәндер де салыстырылады. | Ordinary values participate in duplicate elimination too.']
 ]);
lessons[6].question=q('select-lesson-quoted-note',
 'В строковом литерале SQL \'start/*end\' есть /*. Начался ли комментарий? | SQL мәтіндік литералы \'start/*end\' ішінде /* бар. Түсініктеме басталды ма? | The SQL string literal \'start/*end\' contains /*. Does that open a comment?',3,[
  ['Да, и всё после start игнорируется | Иә, start-тан кейін бәрі еленбейді | Yes, and everything after start is ignored','Внутри одинарных кавычек SQL читает текст литерала. | Бір тырнақша ішінде SQL литералдың мәтінін оқиды. | Inside single quotes the SQL lexer is reading a string.'],
  ['Да, но только после закрывающей кавычки | Иә, бірақ жабылған тырнақшадан кейін | Yes, but not until the closing quote','Символы уже вошли в текст; закрытие кавычек не превращает их в комментарий. | Таңбалар мәтінге кірді; тырнақшаны жабу оларды түсініктеме етпейді. | The characters are already part of the string and do not become a comment after it closes.'],
  ['Строковый литерал автоматически обрезается | Мәтіндік литерал автоматты қысқарады | The string is automatically shortened','Признак комментария внутри литерала не сокращает данные. | Литерал ішіндегі түсініктеме белгісі деректі қысқартпайды. | A comment marker inside the literal does not shorten the value.'],
  ['Нет, эти символы внутри текста | Жоқ, таңбалар мәтіннің ішінде | No; the characters are inside a string','Учти границы одинарных кавычек, прежде чем искать комментарий. | Түсініктемені іздеуде алдымен бір тырнақша шекарасын ескер. | Check the single-quote boundaries before looking for a comment.'
  ]
 ]);
