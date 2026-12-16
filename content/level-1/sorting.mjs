import {databaseIntro} from './database-intro.mjs';

// Fictional, task-scoped PostgreSQL 18 fixture. Existing clients exercises
// elsewhere keep their own original fixture and unordered grading.
function t(value){
 const rows=value.split('\n\n').map(p=>p.split(' | '));
 if(rows.some(p=>p.length!==3||p.some(v=>!v.trim())))throw Error('Expected RU, KK and EN: '+value);
 return Object.fromEntries(['ru','kk','en'].map((key,index)=>[key,rows.map(p=>p[index]).join('\n\n')]));
}
const [order,limit,tutorial,isolation]=['pg18-order','pg18-limit','pg18-select-intro','pg18-snapshots'];
const ref=(id,path,title,relevance)=>({id,url:'https://www.postgresql.org/docs/18/'+path,title:t(title),relevance:t(relevance)});
const sources=[
 ref(order,'queries-order.html','PostgreSQL 18: сортировка результата | PostgreSQL 18: нәтижені сұрыптау | PostgreSQL 18: sorting rows',
  'Ключи сортировки, отдельные направления и положение NULL. | Сұрыптау кілттері, жеке бағыттар және NULL орны. | Sort keys, per-key direction, and placement of NULL.'),
 ref(limit,'queries-limit.html','PostgreSQL 18: LIMIT и OFFSET | PostgreSQL 18: LIMIT және OFFSET | PostgreSQL 18: LIMIT and OFFSET',
  'Сколько строк возвращается, сколько пропускается и зачем нужен однозначный порядок. | Неше жол қайтады, нешесі өткізіледі және анық рет неге керек. | Returned versus skipped rows and the need for a unique order.'),
 ref(tutorial,'tutorial-select.html','PostgreSQL 18: чтение таблицы | PostgreSQL 18: кестені оқу | PostgreSQL 18: querying a table',
  'Примеры SELECT и явного ORDER BY для читаемого результата. | Оқылатын нәтиже үшін SELECT пен анық ORDER BY мысалдары. | Examples of SELECT and explicit ORDER BY for predictable results.'),
 ref(isolation,'transaction-iso.html','PostgreSQL 18: видимость данных | PostgreSQL 18: деректің көрінуі | PostgreSQL 18: visibility of data',
  'Почему два чтения могут увидеть разные снимки, если между ними изменились данные. | Арасында дерек өзгерсе, екі сұрау неге бөлек күйді көре алады. | Why two reads may see different snapshots when data changes between them.')
];
const rows=[[104,'Miras','Almaty'],[101,'Aida','Almaty'],[108,'Dana','Astana'],[103,'Dana','Astana'],
 [106,'Aida',null],[102,'Aida',null],[107,'Miras','Shymkent'],[105,'Aida','Astana']];
const fixture={...databaseIntro.fixture,rows};
// This fixture uses ASCII text with the database's C collation. Do not use
// JavaScript's localeCompare to predict its database ordering.
function sorted(...keys){
 return [...rows].sort((a,b)=>{
  for(const [i,direction=1,nullFirst=direction<0] of keys){
   const x=a[i],y=b[i];
   if(x===y)continue;
   if(x===null)return nullFirst?-1:1;
   if(y===null)return nullFirst?1:-1;
   return (x<y?-1:1)*direction;
  }
  return 0;
 });
}
const idName=rows=>rows.map(([id,name])=>[id,name]);
const ids=['pg-sort-ids','pg-sort-desc','pg-sort-keys','pg-sort-ties','pg-sort-nulls','pg-sort-limit','pg-sort-second-page'];
const task=(i,title,prompt,starter,columns,expectedRows,hints=[])=>({
 id:ids[i],title:t(title),prompt:t(prompt),starter,columns,expectedRows,independent:i===6,order:'exact',hints:hints.map(t)
});
const tasks=[
 task(0,'По номеру от меньшего к большему | Нөмірі кішіден үлкенге | IDs from low to high',
  'Верни id и name для всех клиентов и отсортируй строки по возрастанию id. Порядок результата проверяется. | Барлық клиенттің id және name бағандарын бер, жолдарды id өсуімен сұрыпта. Нәтиже реті тексеріледі. | Return id and name for every client in ascending id order. The row order is checked.',
  'SELECT id, name\nFROM clients\nORDER BY ...;', ['id','name'],idName(sorted([0])),[
   'ORDER BY идёт после FROM. | ORDER BY FROM сөзінен кейін жазылады. | ORDER BY follows FROM.',
   'Ключ сортировки — id; ASC выбирает возрастание. | Сұрыптау кілті — id; ASC өсу ретін береді. | Sort by id; ASC requests ascending order.'
  ]),
 task(1,'Большие номера первыми | Үлкен нөмірлер алдымен | Largest IDs first',
  'Верни id под заголовком client_id, затем name. Начни с самого большого id и закончи самым маленьким. Сохрани все строки. | id мәнін client_id атауымен, содан кейін name бағанын бер. Ең үлкен id-ден бастап, ең кіші id-мен аяқта. Барлық жолды сақта. | Return id with the heading client_id, then name. Start with the largest ID and finish with the smallest. Keep every row.',
  'SELECT id AS client_id, name\nFROM clients\nORDER BY ...;', ['client_id','name'],idName(sorted([0,-1])),[
   'Псевдоним задаёт заголовок результата, но не направление сортировки. | Бүркеншік атау нәтиже бағанын атайды, сұрыптау бағытын бермейді. | The alias labels the result; it does not set the sort direction.',
   'DESC ставится после ключа. Можно использовать id или понятное имя результата client_id. | DESC кілттен кейін жазылады. id не нәтиженің client_id атауын қолдануға болады. | Put DESC after the key. Use the source id or its output label client_id.'
  ]),
 task(2,'Город, имя и номер | Қала, ат және нөмір | City, name, then ID',
  'Верни city, name, id именно в таком порядке. Сначала отсортируй city по возрастанию; в одном городе отсортируй name по убыванию; при равных городе и имени меньший id идёт первым. Для NULL в городе оставь стандартное поведение PostgreSQL. | city, name, id бағандарын дәл осы ретпен қайтар. Алдымен city өсуімен, бір қала ішінде name кемуімен сұрыпта; қала мен ат тең болса, кіші id бірінші. Қаладағы NULL үшін PostgreSQL әдепкі ретін қалдыр. | Return city, name, id in that column order. Sort city ascending, then name descending within a city. For equal city and name, use smaller id first. Keep the PostgreSQL default for NULL cities.',
  'SELECT city, name, id\nFROM clients\nORDER BY ... , ... , ...;', ['city','name','id'],
  sorted([2],[1,-1],[0]).map(([id,name,city])=>[city,name,id]),[
   'Запиши ключи от главного к тому, который решает последнюю ничью. | Кілттерді бастыдан соңғы теңдікті шешетініне қарай жаз. | Write the keys from the main one to the final tie-breaker.',
   'Добавь направление к каждому ключу отдельно: ASC, DESC, ASC. | Әр кілтке бағытын бөлек бер: ASC, DESC, ASC. | Give every key its own direction: ASC, DESC, ASC.'
  ]),
 task(3,'Разрешить ничью по имени | Ат теңдігін шешу | Resolve equal names',
  'Верни id и name. Имена идут по возрастанию; при одинаковом имени первой должна стоять запись с большим id. Не удаляй совпадающие имена. | id және name қайтар. Аттар өсу ретімен, ал ат бірдей болса, үлкен id бар жазба бірінші тұрады. Бірдей аттарды жойма. | Return id and name. Sort names ascending; for rows with the same name, put the larger ID first. Keep all matching names.',
  'SELECT id, name\nFROM clients\nORDER BY name ASC, ...;', ['id','name'],idName(sorted([1],[0,-1])),[
   'Одинаковое имя не задаёт взаимный порядок двух строк. Нужен второй ключ. | Бірдей ат екі жолдың өзара ретін бермейді. Екінші кілт қажет. | Equal names do not determine the order between the two rows. Add another key.',
   'id уникален; DESC сначала поставит больший номер внутри имени. | id бірегей; DESC бір ат ішінде үлкен нөмірді алдыға қояды. | id is unique; DESC puts the larger number first within a name.'
  ]),
 task(4,'Неизвестный город наверху | Белгісіз қала жоғарыда | Missing cities first',
  'Верни id и city. Сначала покажи клиентов с отсутствующим городом, затем записанные города по возрастанию. При равном городе, в том числе при двух NULL, меньший id идёт первым. | id және city қайтар. Алдымен қаласы жоқ клиенттерді, кейін жазылған қалаларды өсуімен көрсет. Қала тең болса, екі NULL жағдайын қоса, кіші id бірінші. | Return id and city. Show missing cities first, then sort known cities ascending. For equal cities, including two NULLs, use smaller id first.',
  'SELECT id, city\nFROM clients\nORDER BY city ASC ... , ...;', ['id','city'],
  sorted([2,1,true],[0]).map(([id, ,city])=>[id,city]),[
   'Положение NULL можно изменить отдельно от направления сортировки города. | NULL орнын қала бағытына тәуелсіз өзгертуге болады. | NULL placement can be set independently of the city direction.',
   'После city ASC нужен NULLS FIRST, потом второй ключ id. | city ASC соңына NULLS FIRST керек, кейін екінші id кілті. | Put NULLS FIRST after city ASC, then add id as the second key.'
  ]),
 task(5,'Пропусти одну, верни две | Біреуін өткізіп, екеуін қайтар | Skip one, return two',
  'Верни id и name. Отсортируй все записи по id по возрастанию, пропусти ровно первую строку и покажи следующие две. | id және name қайтар. Барлық жазбаны id өсуімен сұрыпта, дәл бірінші жолды өткізіп, келесі екеуін көрсет. | Return id and name. Sort by ascending id, skip exactly the first result row, and return the next two.',
  'SELECT id, name\nFROM clients\nORDER BY ...\nLIMIT ... OFFSET ...;', ['id','name'],idName(sorted([0]).slice(1,3)),[
   'Сначала определи полный порядок. Номер клиента и его позиция в отсортированном списке — разное. | Алдымен толық ретті анықта. Клиент нөмірі мен сұрыпталған тізімдегі орны бөлек. | Decide the full order first. A customer ID and a position in the sorted list are different.',
   'OFFSET задаёт пропуск, LIMIT — максимум возвращаемых строк. Поставь в них разные числа из условия. | OFFSET өткізілетін санды, LIMIT қайтатын ең үлкен санды береді. Шарттағы екі бөлек санды қой. | OFFSET counts the skip; LIMIT caps the return. Use the two different counts in the prompt.'
  ]),
 task(6,'Самостоятельно: вторая страница отчёта | Өз бетіңше: есептің екінші беті | On your own: the second report page',
  'Напиши один запрос с пустого редактора. Верни id, name и city. Записанные города идут по убыванию, неизвестные — после всех записанных. Внутри одного города отсортируй имена по возрастанию; при равном имени сначала меньший id. Страница вмещает две строки. Верни только вторую страницу этой неизменной выборки. | Бос редакторда бір сұрау жаз. id, name және city қайтар. Жазылған қалалар кемуімен, белгісіздері барлық жазылғаннан кейін келеді. Бір қала ішінде аттар өсуімен; ат тең болса, кіші id бірінші. Бір бетке екі жол сыяды. Осы өзгермейтін іріктеудің тек екінші бетін қайтар. | Write one query from scratch. Return id, name, and city. Sort known cities descending, with missing cities after all known ones. Within a city sort names ascending; for ties use the smaller ID first. Each page holds two rows. Return only the second page of this unchanged result.',
  '', ['id','name','city'],sorted([2,-1,false],[1],[0]).slice(2,4))
];
const ex=(title,description,code,columns,rows)=>({title:t(title),description:t(description),language:'sql',code,columns,rows});
const lesson=(id,title,goal,theory,plain,mistake,example,sourceIds,i)=>({
 id,title:t(title),goal:t(goal),theory:t(theory.join('\n\n')),plain:t(plain),mistake:t(mistake),example,sourceIds,taskIds:[ids[i]]
});
const lessons=[],checkpoint=[];
export const postgresqlSorting={
 id:'postgresql-sorting',levelId:'level-1',
 title:t('Сортировка и ограничение результата | Нәтижені сұрыптау және шектеу | Sorting and limiting results'),
 goal:t('Задать однозначный порядок и выбрать нужный отрезок результата. | Бірмәнді рет белгілеп, нәтиженің қажет бөлігін алу. | Define an unambiguous order and fetch a particular slice.'),
 lessons,tasks,checkpoint,sources,fixture
};

lessons.push(
 lesson('order-by-results','ORDER BY управляет порядком строк | ORDER BY жол ретін анықтайды | ORDER BY controls row order',
  'Отделить сортировку результата от выбора строк и столбцов | Нәтижені сұрыптауды жол мен баған таңдауынан ажырату | Distinguish row ordering from the choice of rows and columns',
  [
   'В прошлом модуле WHERE решал, какие строки пройдут. Теперь ORDER BY задаёт порядок возвращаемых строк. В простом запросе он идёт после FROM: SELECT id, name FROM clients ORDER BY id;. Список SELECT определяет заголовки слева направо, а ORDER BY не меняет ни их порядок, ни сами значения. | Алдыңғы модульде WHERE қай жолдар өтетінін шешті. Енді ORDER BY нәтиже жолдарының ретін береді. Жай сұрауда ол FROM-нан кейін: SELECT id, name FROM clients ORDER BY id;. SELECT тізімі баған атауларының солдан оңға ретін белгілейді, ORDER BY бағандарды да, мәндерді де өзгертпейді. | In the previous module WHERE decided which rows qualified. ORDER BY now specifies their result order. In a simple query it follows FROM: SELECT id, name FROM clients ORDER BY id;. The SELECT list sets column order left to right; ORDER BY changes neither columns nor their values.',
   'В этой учебной таблице строки специально внесены не по id. Без ORDER BY PostgreSQL не обещает ни порядок вставки, ни сортировку по первичному ключу. Один удачный вывод не даёт гарантии для следующего запуска. В обычном отчёте с условием ORDER BY пишется после WHERE, но задачи этого модуля читают все строки до ограничения. | Оқу кестесінде жолдар әдейі id ретімен енгізілмеген. ORDER BY болмаса, PostgreSQL енгізу ретін де, бастапқы кілт ретін де уәде етпейді. Бір рет дұрыс көріну келесі сұрауға кепіл емес. Шарты бар есепте ORDER BY WHERE соңынан келеді, бірақ бұл модульде шектеуге дейін барлық жол оқылады. | The training rows were deliberately inserted out of ID order. Without ORDER BY, PostgreSQL promises neither insertion order nor primary-key order. A lucky display is not a guarantee for the next run. In a filtered report ORDER BY follows WHERE, but tasks in this module start from all rows before any limit.'
  ],
  'SELECT выбирает поля карточки, а ORDER BY раскладывает карточки по нужному правилу. Сами карточки не меняются. | SELECT карточка өрістерін таңдайды, ORDER BY карточкаларды қажет ретке қояды. Карточкалардың өзі өзгермейді. | SELECT chooses fields on each card; ORDER BY arranges the cards. It does not rewrite them.',
  'Не полагайся на физический порядок, в котором строки сейчас оказались на экране. Для проверяемого порядка напиши ключ явно. | Экрандағы қазіргі физикалық ретке сүйенбе. Тексерілетін рет үшін кілтті анық жаз. | Do not depend on the order the screen happens to show. Specify the sort key when order matters.',
  ex('Проверяем, что первый номер действительно 101 | Алғашқы нөмір шынымен 101 екенін тексереміз | Confirm the first ID is 101',
   'Запись 104 добавлена первой, но после сортировки идёт позже. | 104 жазбасы бірінші қосылғанымен, сұрыптаудан кейін кейінірек шығады. | 104 was inserted first but appears later after sorting.',
   'SELECT id\nFROM clients\nORDER BY id;', ['id'],sorted([0]).map(([id])=>[id])),
  [order,tutorial],0),
 lesson('ascending-descending','ASC и DESC | ASC және DESC | ASC and DESC',
  'Указать направление сортировки и не спутать имя столбца с направлением | Сұрыптау бағытын көрсетіп, оны баған атауымен шатастырмау | Choose a direction and distinguish it from the output name',
  [
   'ASC означает возрастание и используется по умолчанию для каждого ключа, если направление пропущено. DESC означает убывание. Для числового id это от меньшего к большему или наоборот. Текст сортируется по правилам сравнения базы; учебная среда использует C, а в другой локали порядок букв может отличаться. | ASC өсу ретін білдіреді және бағыт көрсетілмесе, әр кілтке әдепкі болады. DESC кему ретін береді. Сандық id кішіден үлкенге не керісінше реттеледі. Мәтін дерекқордың салыстыру ережесімен сұрыпталады; оқу ортасы C қолданады, басқа локальде әріп реті өзгеше болуы мүмкін. | ASC is ascending and is the default for each key without an explicit direction. DESC is descending. For numeric id this means low to high or high to low. Text follows the database’s comparison rules; this practice uses C collation, but letter ordering can differ in other locales.',
   'Указав id AS report_id, ты меняешь заголовок. В PostgreSQL имя выходного столбца можно использовать как простой ключ ORDER BY; здесь report_id — то же числовое значение id. Порядок задаёт DESC, а не сама подпись. | id AS report_id жазу баған атауын өзгертеді. PostgreSQL-де шығыс атауын жай ORDER BY кілті ретінде қолдануға болады; мұнда report_id — сол id саны. Ретті атау емес, DESC береді. | id AS report_id changes the heading. PostgreSQL can use an output label as a simple ORDER BY key; here report_id denotes the same numeric id. DESC sets direction; renaming alone does not.'
  ],
  'Указатель «снизу вверх» или «сверху вниз» работает отдельно от названия списка. | «Кішіден үлкенге» не «үлкеннен кішіге» нұсқауы тізім атауынан бөлек. | The arrow choosing low-to-high or high-to-low is separate from the label on the list.',
  'Пиши направление сразу после того ключа, к которому оно относится. Пропуск DESC не сохранит старое убывание: по умолчанию будет ASC. | Бағытты тиісті кілттен кейін бірден жаз. DESC берілмесе, бұрынғы кему сақталмайды: әдепкісі ASC. | Put a direction right after its key. Leaving out DESC does not preserve descending order; the default is ASC.',
  ex('Новые номера сверху, заголовок отчёта отдельно | Үлкен нөмірлер жоғарыда, атау бөлек | Large IDs first under an output alias',
   'report_id показывает тот же id, поэтому 108 первый, 101 последний. | report_id сол id мәнін көрсетеді, сондықтан 108 бірінші, 101 соңғы. | report_id contains the same IDs, so 108 comes first and 101 last.',
   'SELECT id AS report_id, city\nFROM clients\nORDER BY report_id DESC;', ['report_id','city'],
   sorted([0,-1]).map(([id, ,city])=>[id,city])),
  [order,tutorial],1),
 lesson('multiple-sort-keys','Несколько ключей: сравнение по очереди | Бірнеше кілт: кезекпен салыстыру | Multiple keys: compare in order',
  'Сравнивать строки по второму и третьему ключу только при равенстве предыдущих | Алдыңғы мәндер тең болғанда ғана екінші және үшінші кілтті қолдану | Use the second and third keys only when earlier keys tie',
  [
   'ORDER BY city ASC, name ASC, id DESC задаёт сравнение по очереди. Сначала сравниваются города. Только если города равны, сравниваются имена; только если равны и имя, и город, сравниваются id. Такой порядок по первому различающемуся ключу называют лексикографическим. Это правило относится к ключам, даже если они числовые. | ORDER BY city ASC, name ASC, id DESC кезекпен салыстырады. Алдымен қала. Қалалар тең болғанда ғана ат, ал қала мен ат тең болса ғана id салыстырылады. Алғаш өзгеше кілтпен анықталатын рет лексикографиялық деп аталады. Кілттер сан болса да, қағида осы. | ORDER BY city ASC, name ASC, id DESC compares keys in order. Compare cities first. The name decides only when the city values tie, and id decides only when both earlier keys tie. Comparing by the first differing key is called lexicographic ordering; it works for numeric keys too.',
   'Направление действует отдельно для каждого выражения. В ORDER BY city, name DESC изменено только направление name, а city по умолчанию ASC. Порядок ключей не обязан совпадать со списком SELECT; мы называем ключи явно, чтобы не зависеть от позиции столбца в отчёте. | Бағыт әр өрнекке бөлек қолданылады. ORDER BY city, name DESC ішінде тек name бағыты өзгерген, city әдепкіде ASC. Кілттер реті SELECT тізіміне сай болуы міндетті емес; есептегі баған орнына тәуелді болмау үшін кілтті атаумен көрсетеміз. | Direction applies to each item separately. In ORDER BY city, name DESC, name descends but city defaults to ASC. The sort keys need not follow the SELECT list; naming them explicitly avoids depending on any output position.'
  ],
  'Представь папки по городам. В каждой папке карточки по имени, а одноимённые карточки по номеру. | Қала бойынша бумаларды елестет. Әр бумада карточка атпен, бірдей ат болса нөмірмен реттеледі. | Imagine a folder for each city. Inside, arrange cards by name, then by ID for people who share a name.',
  'Не думай, что финальное DESC развернёт все ключи. Если нужно три направления, проверь каждое после своего ключа. | Соңындағы DESC барлық кілтті кері бұрады деп ойлама. Үш бағыт қажет болса, әрқайсысын өз кілтінен кейін тексер. | The final DESC does not reverse all the keys. Check the direction immediately after each key.',
  ex('Три уровня порядка | Реттің үш деңгейі | Three successive keys',
   'В Astana имя Aida стоит раньше Dana. У двух Dana одинаковый город, поэтому 108 идёт раньше 103. | Astana ішінде Aida аты Dana-дан бұрын. Екі Dana бір қалада, сондықтан 108 саны 103-тен бұрын шығады. | In Astana, Aida comes before Dana. The two Dana rows tie on city and name, so 108 comes before 103.',
   'SELECT city, name, id\nFROM clients\nORDER BY city ASC, name ASC, id DESC;', ['city','name','id'],
   sorted([2],[1],[0,-1]).map(([id,name,city])=>[city,name,id])),
  [order],2),
 lesson('stable-order','Последний ключ решает ничью | Соңғы кілт теңдікті шешеді | A final key breaks ties',
  'Задать однозначный взаимный порядок записей, а не надеяться на расположение дублей | Қайталанулардың кездейсоқ орнына емес, бірмәнді жол ретіне сүйену | Give rows a complete order instead of relying on how ties happen to appear',
  [
   'ORDER BY name ASC гарантирует порядок групп имён, но не порядок записей с одним именем. Если id уникален, добавь его последним ключом. ORDER BY name ASC, id ASC упорядочит каждого клиента относительно остальных. Это полный порядок строк результата по выбранным ключам. | ORDER BY name ASC аттар тобының ретіне кепіл, бірақ аты бірдей жазбалардың өзара ретіне емес. id бірегей болса, оны соңғы кілт ет. ORDER BY name ASC, id ASC әр клиенттің басқаларға қатысты орнын анықтайды. Бұл таңдалған кілттер бойынша толық рет. | ORDER BY name ASC orders the groups of names but leaves tied rows unspecified. A unique id as a final key resolves every tie. ORDER BY name ASC, id ASC gives every customer a definite position relative to the others, forming a complete order.',
   'Уточнение порядка не удаляет дубли и не обязано быть видно в столбцах отчёта. Мы показываем id, чтобы легче проверить результат. Если таких стабильных сочетаний ключей нет, база не обязана повторять увиденный порядок равных строк между двумя выполнениями. | Ретті нақтылау қайталанған жолды жоймайды және есеп бағандарында көрінуі міндетті емес. Нәтижені салыстыру оңай болу үшін id көрсетеміз. Тұрақты бірегей кілттер жиыны болмаса, тең жолдардың байқалған реті екі іске қосуда қайталануға міндетті емес. | A tie-breaker does not remove duplicates and need not appear in the displayed columns. We show id so the result is easy to inspect. Without a uniquely ordering combination, PostgreSQL need not repeat the observed order of tied rows across executions.'
  ],
  'Когда одинаковых имён несколько, номер карточки помогает поставить их в понятную очередь. | Бірдей ат бірнешеу болса, карточка нөмірі оларды анық кезекке қояды. | When several cards have the same name, their numbers give a dependable way to line them up.',
  'Не используй ещё один столбец, который тоже совпадает у пары, как окончательное решение ничьей. Найди ключ, который различает строки. | Екі жазбада да бірдей басқа бағанды соңғы шешім етпе. Жолдарды ажырататын кілт тап. | A second field that also ties does not finish the job. Use a final key that distinguishes the rows.',
  ex('Все Aida идут в однозначном порядке | Барлық Aida бірмәнді ретте | Every Aida has a definite position',
   'Группа Aida сначала, внутри неё номера 101, 102, 105, 106. Никого из группы не убирают. | Алдымен Aida тобы, ішінде 101, 102, 105, 106. Топтан ешкім алынбайды. | The Aida group comes first, with IDs 101, 102, 105, 106. No customers are removed.',
   'SELECT name, id\nFROM clients\nORDER BY name ASC, id ASC;', ['name','id'],sorted([1],[0]).map(([id,name])=>[name,id])),
  [order,limit],3)
);

lessons.push(
 lesson('nulls-placement','NULLS FIRST и NULLS LAST | NULLS FIRST және NULLS LAST | NULLS FIRST and NULLS LAST',
  'Управлять местом пропусков независимо от направления ключа | Жоқ мәндердің орнын кілт бағытынан тәуелсіз басқару | Choose where missing values go independently of direction',
  [
   'В PostgreSQL сортировка ASC по умолчанию использует NULLS LAST, а DESC — NULLS FIRST. Это правило расположения, а не утверждение, что NULL — большой или маленький город. Напиши NULLS FIRST или NULLS LAST прямо после направления, если нужен иной порядок либо правило важно для отчёта. | PostgreSQL жүйесінде ASC әдепкіде NULLS LAST, ал DESC NULLS FIRST қолданады. Бұл орналастыру ережесі; NULL үлкен не кіші қала деген сөз емес. Өзге рет керек болса не ереже есеп үшін маңызды болса, бағыттан кейін NULLS FIRST не NULLS LAST-ты анық жаз. | PostgreSQL defaults to ASC with NULLS LAST and DESC with NULLS FIRST. This is a placement rule, not a claim that NULL is an ordinary city value. Write NULLS FIRST or NULLS LAST after the direction to override the default or document the report rule.',
   'В отчёте city DESC NULLS LAST сортирует известные города по убыванию, а пропуски уводит в конец. У двух строк с NULL по первому ключу ничья для этой сортировки: следующий ключ id ASC ставит меньший номер первым. Столбцы остаются nullable, пропуски не заменяются пустой строкой. | city DESC NULLS LAST белгілі қалаларды кемуімен сұрыптап, жоқ мәндерді соңына жібереді. NULL бар екі жол бірінші кілт үшін тең: келесі id ASC кіші нөмірді бірінші қояды. Баған жоқ мәнді қабылдайды, NULL бос мәтінге ауыспайды. | city DESC NULLS LAST puts known cities in descending order and missing cities at the end. Two missing cities tie on this sort key, so id ASC puts the smaller ID first. The values are still NULL; sorting does not replace them with empty text.'
  ],
  'Сначала реши, куда деть карточки без города, а затем в каком направлении читать карточки с записанным городом. Эти решения независимы. | Алдымен қаласы жоқ карточканың орнын, кейін белгілі қалаларды қай бағытта оқу керегін шеш. Екеуі бөлек. | Decide where the no-city cards belong and which direction to read the known cities. These are separate decisions.',
  'Не полагайся на DESC для пропусков в конце. PostgreSQL по умолчанию поставит их в начало; при необходимости добавь NULLS LAST. | Жоқ мәндерді соңына жіберу үшін DESC-ке сүйенбе. PostgreSQL оларды әдепкіде басына қояды; керек болса NULLS LAST қос. | DESC does not put missing values last by default in PostgreSQL. Add NULLS LAST when you need that.',
  ex('Известные города по убыванию, пропуски внизу | Белгілі қалалар кемуімен, жоқтары соңында | Known cities descending with gaps last',
   'Под конец идут NULL у 102 и 106, в порядке id. | Соңында id ретімен 102 және 106 жолдарының NULL мәндері тұр. | The two NULL rows end the list in ascending ID order: 102 then 106.',
   'SELECT id, city\nFROM clients\nORDER BY city DESC NULLS LAST, id ASC;', ['id','city'],
   sorted([2,-1,false],[0]).map(([id, ,city])=>[id,city])),
  [order],4),
 lesson('limit-offset','LIMIT считает выдачу, OFFSET — пропуск | LIMIT қайтаруды, OFFSET өткізуді санайды | LIMIT counts the return; OFFSET counts the skip',
  'Взять нужный отрезок уже упорядоченных строк | Реттелген жолдардың керек бөлігін алу | Take a particular slice of an ordered result',
  [
   'После полного ORDER BY добавь LIMIT и OFFSET. OFFSET говорит, сколько первых строк пропустить. LIMIT — сколько строк можно вернуть после этого, не больше. LIMIT 3 OFFSET 2 пропускает первые две и возвращает с третьей по пятую позицию, если столько строк есть. OFFSET 0 начинает с первой строки: это счёт пропусков от нуля, не номер клиента. | Толық ORDER BY соңынан LIMIT пен OFFSET қос. OFFSET басындағы неше жолды өткізу керегін айтады. LIMIT одан кейін ең көбі неше жол қайтатынын береді. LIMIT 3 OFFSET 2 бірінші екеуін өткізіп, жеткілікті жол болса, үшіншіден бесіншіге дейін қайтарады. OFFSET 0 бірінші жолдан бастайды: бұл нөлден саналатын өткізу саны, клиент нөмірі емес. | After a complete ORDER BY, add LIMIT and OFFSET. OFFSET tells PostgreSQL how many leading rows to skip. LIMIT caps how many it returns after that. LIMIT 3 OFFSET 2 skips the first two and returns the third through fifth rows if available. OFFSET 0 starts at the first row. This is a zero-based skip count, not a customer ID.',
   'Без полного порядка у «первых двух» нет надёжного смысла. Если после пропуска осталась одна строка, LIMIT 3 вернёт одну, не три. В упражнениях этой среды используются явные целые числа от 0 до 32 для LIMIT и OFFSET; это ограничение тренажёра, не диапазон PostgreSQL. | Толық рет болмаса, «алғашқы екі жол» анық емес. Өткізген соң бір жол қалса, LIMIT 3 үш емес, бір жол қайтарады. Бұл ортада LIMIT пен OFFSET үшін 0–32 аралығындағы анық бүтін сандар қолданылады; PostgreSQL ауқымы емес, тренажёр шегі. | Without a complete order, “the first two rows” has no reliable meaning. If a single row remains after the skip, LIMIT 3 returns one rather than inventing more. This practice editor accepts integer counts from 0 through 32 for LIMIT and OFFSET; that is an editor limit, not a PostgreSQL range.'
  ],
  'Расположи стопку карточек, отложи OFFSET карточек сверху и забери не больше LIMIT следующих. | Карточка бумасын ретте, үстінен OFFSET карточканы өткізіп, келесі LIMIT-тен артық алма. | Arrange the stack, set aside OFFSET cards from the top, and take at most LIMIT of the next cards.',
  'Не меняй местами числа. LIMIT 2 OFFSET 1 сначала пропускает одну строку, а потом возвращает две. | Сандардың орнын ауыстырма. LIMIT 2 OFFSET 1 алдымен бір жолды өткізіп, содан кейін екеуін қайтарады. | Do not swap the counts. LIMIT 2 OFFSET 1 skips one row and then returns up to two.',
  ex('Три номера после двух самых больших | Ең үлкен екі нөмірден кейінгі үшеу | Three IDs after the two largest',
   'При убывании пропускаются 108 и 107. Остаются к выдаче 106, 105 и 104. | Кему ретімен 108 бен 107 өткізіледі. 106, 105 және 104 қайтады. | Descending order skips 108 and 107, then returns 106, 105, and 104.',
   'SELECT id\nFROM clients\nORDER BY id DESC\nLIMIT 3 OFFSET 2;', ['id'],sorted([0,-1]).slice(2,5).map(([id])=>[id])),
  [limit,order],5),
 lesson('stable-pages','Страницы при неизменных данных | Дерек өзгермегендегі беттер | Stable pages with unchanged data',
  'Отличать однозначный порядок от неизменности набора данных | Бірмәнді ретті дерек жиынының өзгермеуінен ажырату | Distinguish a complete order from an unchanged result set',
  [
   'При размере страницы 2 первая страница пропускает 0 строк, вторая 2, третья 4. Для страниц, нумерованных от 1, пропуск равен (номер страницы − 1) × размер. При одном и том же неизменном снимке данных, одинаковом полном ORDER BY и одинаковом размере страницы эти отрезки предсказуемы. В запросах меняй только OFFSET, а не состав и направление ключей. | Бет өлшемі 2 болса, бірінші бет 0 жол, екінші 2 жол, үшінші 4 жол өткізеді. 1-ден нөмірленген беттерде өткізу саны (бет нөмірі − 1) × бет өлшеміне тең. Бір өзгермеген дерек көрінісінде, бірдей толық ORDER BY және бет өлшемінде бөліктер болжамды. Сұрауларда кілттер мен бағытты емес, тек OFFSET-ті өзгерт. | For page size 2, the first page skips 0 rows, the second 2, and the third 4. For pages numbered from 1, the skip count is (page number − 1) × page size. Given a fixed snapshot, the same complete ORDER BY and the same page size, these slices are predictable. Change the OFFSET across page requests, not the sort keys or directions.',
   'Полный порядок не фиксирует сам набор данных. Если после первой страницы другой пользователь вставит запись перед ней или удалит раннюю строку, оставшиеся позиции сдвинутся. Можно увидеть запись дважды или пропустить её. Например, были страницы [101, 102] и [105, 106]; добавь новую Aida с id 100 перед всеми, и при том же OFFSET 2 вторая страница станет [102, 105]. 102 повторяется относительно уже прочитанной страницы. | Толық рет дерек жиынын бекітпейді. Бірінші бетті оқыған соң басқа пайдаланушы алдына жаңа жол енгізсе не ерте жолды жойса, қалыптар жылжиды. Жол екі рет көрінуі не мүлде өтпей қалуы мүмкін. Мысалы, беттер [101, 102] және [105, 106] еді; алдына id 100 болатын Aida қосылса, сол OFFSET 2 екінші бетте [102, 105] береді. Бұрынғы бетке қатысты 102 қайталанады. | A complete order does not freeze the data. Suppose page one was [101, 102] and page two was [105, 106]. If another user inserts Aida 100 ahead of them after you view page one, the same OFFSET 2 now gives [102, 105], repeating 102. Deleting early rows can likewise shift a row past the boundary. Separate requests against changing data can repeat or miss rows.'
  ],
  'Если в стопку вставили карточку сверху после первого просмотра, место «после двух» уже указывает на другое место. | Бірінші шолудан кейін бума үстіне карточка қосылса, «екеуден кейінгі» орын басқа болады. | Add a card to the top after viewing page one and “after two” now points somewhere else.',
  'Не обещай постоянную границу между страницами, если записи могут меняться. В этом упражнении набор фиксирован; в реальном приложении это отдельное требование. | Жазбалар өзгере алса, беттер арасы тұрақты болады деп уәде етпе. Бұл жаттығуда дерек бекітілген, нақты қолданбада бұл бөлек талап. | Do not promise fixed page boundaries when data can change. The exercise has a fixed dataset; real applications need a separate consistency decision.',
  ex('Вторая страница по имени и номеру | Ат пен нөмір бойынша екінші бет | Page two ordered by name and ID',
   'На первом отрезке ID 101 и 102. После пропуска двух строк возвращаются 105 и 106, тоже с именем Aida. | Алғашқы бөлікте 101 және 102. Екі жолды өткізгенде Aida атымен 105 пен 106 қайтады. | IDs 101 and 102 occupy the first slice. After skipping both, the next two Aidas have IDs 105 and 106.',
   'SELECT id, name\nFROM clients\nORDER BY name ASC, id ASC\nLIMIT 2 OFFSET 2;', ['id','name'],
   idName(sorted([1],[0]).slice(2,4))),
  [limit,order,isolation],6)
);

function q(id,prompt,answer,rows){
 const options=rows.map(([v])=>t(v)),feedback=rows.map(([,v])=>t(v));
 return {id,prompt:t(prompt),answer,options,feedback,why:feedback[answer]};
}
checkpoint.push(
 q('sort-check-explicit','Список товаров случайно вышел по price без ORDER BY. Что гарантирует неубывающий price при следующем чтении? | Тауар тізімі ORDER BY жоқта кездейсоқ price ретімен шықты. Келесі оқуда price кемімейтін ретке не кепіл? | A product list happened to come out in price order without ORDER BY. What guarantees nondecreasing price next time?',2,[
  ['Тот же SELECT без изменений | Өзгермеген сол SELECT | The same unchanged SELECT','Без явной сортировки порядок результата не оговорён. | Анық сұрыптау болмаса, нәтиже реті белгіленбеген. | Without an explicit sort, the query does not specify output order.'],
  ['Поставить price первым в SELECT | price-ты SELECT ішінде бірінші қою | Put price first in SELECT','Это меняет положение столбца, а не расположение строк. | Бұл жолдарды емес, баған орнын өзгертеді. | That changes column position, not row placement.'],
  ['Добавить ORDER BY price ASC | ORDER BY price ASC қосу | Add ORDER BY price ASC','Сортировка задаёт порядок по price. Для взаимного порядка равных цен нужен ещё ключ. | Сұрыптау price ретін береді. Баға тең болса, өзара ретке қосымша кілт керек. | This orders by price; ordering equal prices relative to each other requires another key.'],
  ['Добавить LIMIT 10 | LIMIT 10 қосу | Add LIMIT 10','LIMIT ограничивает количество, не сортирует цены. | LIMIT санды шектейді, бағаны сұрыптамайды. | LIMIT caps quantity; it does not sort by price.']
 ]),
 q('sort-check-directions','У всех строк один department. Как ORDER BY department, score DESC отсортирует score 7, 1, 9? | Барлық жолда department бірдей. ORDER BY department, score DESC score 7, 1, 9 мәндерін қалай реттейді? | All rows share one department. How does ORDER BY department, score DESC order scores 7, 1, 9?',1,[
  ['1, 7, 9 | 1, 7, 9 | 1, 7, 9','Так было бы при ASC у score, но указан DESC. | score үшін ASC болса осылай; мұнда DESC берілген. | That would be score ASC, but the query says DESC.'],
  ['9, 7, 1 | 9, 7, 1 | 9, 7, 1','department не различает эти строки, поэтому решает убывающий score. | department жолдарды ажыратпайды, сондықтан score кемуі шешеді. | department ties, so descending score decides.'],
  ['7, 1, 9 | 7, 1, 9 | 7, 1, 9','Сортировка использует score, а не входной порядок. | Сұрыптау бастапқы ретті емес, score-ды қолданады. | The sort uses score, not insertion order.'],
  ['Только 9 | Тек 9 | Only 9','Направление ничего не отбрасывает. | Бағыт ештеңені алып тастамайды. | Direction alone does not drop rows.']
 ]),
 q('sort-check-keys','Сравни две строки: (area=B, rank=99, id=1) и (area=A, rank=1, id=8). Что первым при ORDER BY area ASC, rank DESC, id ASC? | Екі жолды салыстыр: (area=B, rank=99, id=1) және (area=A, rank=1, id=8). ORDER BY area ASC, rank DESC, id ASC ішінде қайсысы бірінші? | Compare (area=B, rank=99, id=1) with (area=A, rank=1, id=8). What comes first with ORDER BY area ASC, rank DESC, id ASC?',3,[
  ['id 1: у него больше rank | id 1: rank үлкен | id 1 because it has the higher rank','До rank дело не дойдёт: area различает строки. | area жолдарды ажыратады, rank-ке жетпейді. | area already decides, so rank is not consulted.'],
  ['id 1: он меньше | id 1: өзі кіші | id 1 because the ID is smaller','id работает только при равных area и rank. | id тек area мен rank тең кезде қолданылады. | id breaks ties only after area and rank both tie.'],
  ['Ничья: один ключ за каждого | Тең: әрқайсына бір кілттен | Tie: one key favors each row','Ключи не голосуют. Решает первый, где значения различаются. | Кілттер дауыс бермейді. Алғаш айырмасы бары шешеді. | Sort keys do not vote; the first differing one decides.'],
  ['id 8: area A раньше B | id 8: area A, B-ден бұрын | id 8 because area A comes before B','Первый ключ area уже определил порядок. | Алғашқы area кілті ретті анықтап қойды. | The first key, area, already settles the order.']
 ]),
 q('sort-check-ties','Рейсы могут иметь одинаковые departure_time и route. flight_id уникален. Какой ORDER BY всегда разрешит ничью? | Рейстердің departure_time және route мәндері бірдей болуы мүмкін. flight_id бірегей. Қай ORDER BY теңдікті әрқашан шешеді? | Flights may share departure_time and route, but flight_id is unique. Which ORDER BY always breaks ties?',0,[
  ['departure_time, route, flight_id | departure_time, route, flight_id | departure_time, route, flight_id','Для равных времени и маршрута уникальный номер различит рейсы. | Уақыт пен бағыт тең болса, бірегей нөмір рейстерді ажыратады. | After time and route tie, the unique ID distinguishes the flights.'],
  ['departure_time, route | departure_time, route | departure_time, route','По условию оба поля могут совпасть. | Шарт бойынша екі өріс те бірдей болуы мүмкін. | The question says both fields may be equal.'],
  ['departure_time DESC, route DESC | departure_time DESC, route DESC | departure_time DESC, route DESC','Смена направления не превращает равные значения в разные. | Бағытты ауыстыру тең мәндерді ажыратпайды. | Reversing direction does not distinguish equal values.'],
  ['departure_time, departure_time | departure_time, departure_time | departure_time, departure_time','Повтор первого ключа повторяет ту же ничью. | Бірінші кілтті қайталау теңдікті де қайталайды. | Repeating the first key repeats its tie.']
 ]),
 q('sort-check-null-default','Три оценки: 2, 4 и NULL. Как PostgreSQL располагает их при ORDER BY score DESC без NULLS? | Үш баға: 2, 4 және NULL. NULLS берілмеген ORDER BY score DESC кезінде PostgreSQL оларды қалай орналастырады? | Scores are 2, 4, and NULL. With ORDER BY score DESC and no NULLS clause, how does PostgreSQL order them?',2,[
  ['4, 2, NULL | 4, 2, NULL | 4, 2, NULL','Для этого понадобилось бы DESC NULLS LAST. | Бұған DESC NULLS LAST керек. | This would require DESC NULLS LAST.'],
  ['2, 4, NULL | 2, 4, NULL | 2, 4, NULL','Это схема по умолчанию для ASC, не DESC. | Бұл DESC емес, ASC әдепкісі. | That is the default ascending ordering, not descending.'],
  ['NULL, 4, 2 | NULL, 4, 2 | NULL, 4, 2','DESC по умолчанию ставит NULL первым, затем известные оценки по убыванию. | DESC әдепкіде NULL-ды басына, кейін белгілі бағаларды кемуімен қояды. | DESC defaults to NULL first, then known values descending.'],
  ['4, 2 | 4, 2 | 4, 2','ORDER BY не исключает строку с NULL. | ORDER BY NULL жолын алып тастамайды. | ORDER BY does not omit the NULL row.']
 ]),
 q('sort-check-null-override','Нужны неизвестные даты в конце, а среди известных самая новая первой. Как оформить ключ? | Белгісіз күндер соңында, ал белгілі күндерде жаңасы бірінші тұру керек. Кілт қалай жазылады? | Missing dates should come last, with newest recorded dates first. Which key fits?',1,[
  ['placed_on ASC NULLS LAST | placed_on ASC NULLS LAST | placed_on ASC NULLS LAST','Пропуски на месте, но известные даты идут от старой к новой. | Жоқтар дұрыс орында, бірақ белгілі күндер ескіден жаңаға жүреді. | Missing dates are placed correctly, but known dates go oldest first.'],
  ['placed_on DESC NULLS LAST | placed_on DESC NULLS LAST | placed_on DESC NULLS LAST','DESC даёт новые даты первыми, а NULLS LAST отдельно управляет пропусками. | DESC жаңа күнді алдыға қояды, NULLS LAST жоқтарды бөлек реттейді. | DESC puts newer dates first, and NULLS LAST overrides where missing dates go.'],
  ['placed_on DESC | placed_on DESC | placed_on DESC','В PostgreSQL пропуски тогда окажутся в начале. | PostgreSQL-де жоқтар басында тұрады. | In PostgreSQL this puts missing dates first.'],
  ['placed_on ASC NULLS FIRST | placed_on ASC NULLS FIRST | placed_on ASC NULLS FIRST','И пропуски, и известные даты идут в нежелательном направлении. | Жоқтар да, белгілі күндер де қажет ретке сай емес. | Both the missing placement and date direction are wrong.']
 ]),
 q('sort-check-slice','В результате 11 упорядоченных строк. Какие позиции (считая первую за 1) вернёт LIMIT 4 OFFSET 3? | Нәтижеде 11 сұрыпталған жол бар. LIMIT 4 OFFSET 3 қай орындарды (біріншісі 1) қайтарады? | An ordered result has 11 rows. Which 1-based positions does LIMIT 4 OFFSET 3 return?',3,[
  ['1–4 | 1–4 | 1–4','Для первых четырёх нужен нулевой пропуск. | Алғашқы төрт жол үшін өткізу нөл болуы керек. | Those positions require a skip of zero.'],
  ['3–6 | 3–6 | 3–6','OFFSET 3 пропускает также третью строку. | OFFSET 3 үшінші жолды да өткізеді. | OFFSET 3 skips the third row too.'],
  ['5–7 | 5–7 | 5–7','Это три строки после пропуска четырёх; числа поменяны местами. | Бұл төрт жолдан кейінгі үш жол; сандар кері қолданылған. | That is three rows after skipping four; the counts were swapped.'],
  ['4–7 | 4–7 | 4–7','Пропущены 1–3; следующие четыре — 4, 5, 6, 7. | 1–3 өткізілді; келесі төртеуі 4, 5, 6, 7. | Skip 1–3, then take 4 through 7.']
 ]),
 q('sort-check-page-offset','Размер страницы 3. Какой OFFSET нужен для четвёртой страницы неизменной выборки? | Бет өлшемі 3. Өзгермеген нәтиженің төртінші бетіне қай OFFSET керек? | Each page holds three items. What OFFSET fetches page four of an unchanged result?',0,[
  ['9 | 9 | 9','Три предыдущие страницы по три строки уже занимают девять мест. | Үш алдыңғы бетте үш жолдан, барлығы тоғыз. | Three earlier pages of three rows occupy the first nine positions.'],
  ['12 | 12 | 12','Так будут пропущены четыре целые страницы; выдача начнётся с пятой. | Осылай төрт толық бет өткізіліп, бесіншіден басталады. | That skips four full pages and starts at page five.'],
  ['3 | 3 | 3','Это пропуск только первой страницы. | Бұл тек бірінші бетті өткізу. | That skips only the first page.'],
  ['4 | 4 | 4','OFFSET считает строки, а число 4 здесь номер страницы. | OFFSET жол санайды, ал 4 — бет нөмірі. | OFFSET counts rows; four here names the page.']
 ]),
 q('sort-check-changing','Две страницы используют один и тот же полный порядок по уникальному id. Между чтениями в начале ряда появилась запись. Что верно? | Екі бет бірегей id бойынша бір толық ретті қолданады. Оқулар арасында басына бір жазба қосылды. Не дұрыс? | Two pages use the same complete order by unique ID. A row is inserted at the start between requests. Which is true?',1,[
  ['Уникальный id замораживает выдачу | Бірегей id нәтижені бекітеді | The unique ID freezes the result','Ключ определяет порядок среди текущих строк, а не неизменность набора. | Кілт ағымдағы жол ретін береді, дерек жиынын бекітпейді. | A key orders the rows visible now; it does not freeze the dataset.'],
  ['OFFSET может повторить строку с первой страницы | OFFSET бірінші беттегі жолды қайталауы мүмкін | OFFSET may repeat a row from page one','Вставленная в начале строка сдвигает позиции вниз; прежняя граница больше не та. | Басына кірген жол қалыптарды төмен жылжытады; бұрынғы шек өзгерді. | The insertion shifts positions, so the old page boundary no longer applies.'],
  ['Вставка меняет только заголовки | Кірістіру тек баған атауларын өзгертеді | The insertion changes only headings','Вставка добавляет строку, а не меняет набор заголовков SELECT. | Кірістіру жол қосады, SELECT баған атауларын өзгертпейді. | An insertion adds a row rather than changing SELECT headings.'],
  ['Если LIMIT остался прежним, данные не сдвинутся | LIMIT өзгермесе, дерек жылжымайды | Keeping LIMIT fixed prevents rows from shifting','LIMIT контролирует размер, а не положение строк в изменившемся результате. | LIMIT өлшемді ғана шектейді, өзгерген нәтижедегі жол орнын бекітпейді. | LIMIT controls size, not positions in a changed result.']
 ])
);

lessons[0].question=q('sort-lesson-projection',
 'В запросе SELECT name, city FROM clients ORDER BY id; что вернётся? | SELECT name, city FROM clients ORDER BY id; сұрауы не қайтарады? | What does SELECT name, city FROM clients ORDER BY id; return?',1,[
  ['Три столбца, потому что id добавится | id қосылып, үш баған | Three columns because id is added','Ключ сортировки не добавляется к проекции сам. | Сұрыптау кілті проекцияға өзі қосылмайды. | A sort key is not automatically added to the projection.'],
  ['Только name и city, строки по id | Тек name және city, жолдар id ретімен | Only name and city, with rows ordered by id','SELECT отвечает за столбцы; ORDER BY может читать ключ из той же таблицы. | SELECT бағандарға жауап береді; ORDER BY кілтті сол кестеден алады. | SELECT shapes the output; ORDER BY reads the key from the same table.'],
  ['Только id, потому что он указан последним | Соңғысы id болғандықтан, тек id | Only id because it appears last','Последний SQL-фрагмент не заменяет список SELECT. | Соңғы SQL бөлігі SELECT тізімін алмастырмайды. | The later clause does not replace the SELECT list.'],
  ['name и city будут переименованы | name және city атаулары өзгереді | name and city get renamed','ORDER BY не назначает псевдонимы. | ORDER BY бүркеншік атау бермейді. | ORDER BY does not assign aliases.']
 ]);
lessons[2].question=q('sort-lesson-which-key',
 'Два заказа имеют равный city, но разные weight. Что сравнивается первым среди них при ORDER BY city, weight DESC, id? | Екі тапсырыстың city мәні тең, weight бөлек. ORDER BY city, weight DESC, id ішінде алдымен не шешеді? | Two orders tie on city but differ in weight. Which comparison decides between them in ORDER BY city, weight DESC, id?',2,[
  ['id по возрастанию | id өсуімен | id ascending','До id дело дойдёт только при равном weight. | weight те тең болса ғана id қаралады. | id is reached only when weight also ties.'],
  ['weight по возрастанию | weight өсуімен | weight ascending','weight явно указан со словом DESC. | weight үшін DESC анық жазылған. | The query explicitly gives weight DESC.'],
  ['weight по убыванию | weight кемуімен | weight descending','Город совпал, а следующий ключ weight сразу различает строки. | Қала сәйкес, келесі weight кілті жолдарды ажыратады. | The city ties and weight immediately breaks that tie.'],
  ['Физический порядок вставки | Енгізудің физикалық реті | Physical insertion order','Указанные ключи различают эти строки без обращения к порядку вставки. | Берілген кілт жолдарды енгізу ретісіз ажыратады. | The explicit keys distinguish these rows without insertion order.']
 ]);
lessons[4].question=q('sort-lesson-null-keep',
 'SELECT id, city FROM clients ORDER BY city ASC NULLS FIRST, id ASC;. Что произойдёт со строкой с NULL? | SELECT id, city FROM clients ORDER BY city ASC NULLS FIRST, id ASC;. NULL бар жолға не болады? | Under SELECT id, city FROM clients ORDER BY city ASC NULLS FIRST, id ASC;, what happens to a row with a NULL city?',0,[
  ['Она остаётся, стоит перед известными городами | Қалады, белгілі қалалардың алдында | It is retained before known cities','NULLS FIRST управляет расположением, не значением. | NULLS FIRST мәнді емес, орнын басқарады. | NULLS FIRST changes placement, not values.'],
  ['NULL заменится пустой строкой | NULL бос мәтінге өзгереді | NULL becomes empty text','Сортировка не преобразует тип или значение. | Сұрыптау түрді не мәнді түрлендірмейді. | Sorting does not convert the value or type.'],
  ['Строка исчезнет из результата | Жол нәтижеден жоғалады | The row disappears','Для удаления строки нужен фильтр; здесь сортируются все строки. | Жолды алып тастауға сүзгі керек; мұнда барлық жол сұрыпталады. | Omitting rows would require a filter; this sorts them all.'],
  ['Она обязательно последняя | Ол міндетті түрде соңғы | It must come last','Явное NULLS FIRST переопределяет стандарт ASC. | Анық NULLS FIRST ASC әдепкісін өзгертеді. | Explicit NULLS FIRST overrides the ascending default.']
 ]);
lessons[5].question=q('sort-lesson-short-page',
 'После сортировки всего 4 строки. Сколько получится при LIMIT 3 OFFSET 3? | Сұрыптаудан соң барлығы 4 жол. LIMIT 3 OFFSET 3 кезінде неше жол қайтады? | There are only four sorted rows. How many rows can LIMIT 3 OFFSET 3 return?',3,[
  ['3 | 3 | 3','LIMIT — верхняя граница, а не обещание заполненной страницы. | LIMIT — жоғарғы шек, бетті толтыру уәдесі емес. | LIMIT is a maximum, not a guarantee of a full page.'],
  ['0 | 0 | 0','Четвёртая строка не пропущена: пропуск только три. | Төртінші жол өткізілмеді: тек үш жол өткізіледі. | The fourth row remains because only three were skipped.'],
  ['4 | 4 | 4','Первые три строки не входят в выдачу. | Алғашқы үш жол шығарылмайды. | The first three are excluded by OFFSET.'],
  ['1 | 1 | 1','После пропуска трёх осталась одна доступная строка. | Үш жолды өткізген соң біреуі ғана қалады. | Skipping three leaves only one available row.']
 ]);
