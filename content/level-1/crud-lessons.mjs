import {crudIds,t} from './crud-data.mjs';
import {snapshot,columns} from './crud-model.mjs';
import {quickChecks} from './crud-checkpoint.mjs';

const paragraph=(...parts)=>Object.fromEntries(['ru','kk','en'].map(lang=>[lang,parts.map(p=>t(p)[lang]).join('\n\n')]));
function example(description,tables,code,fields,rows,closed=false){
 const seed=snapshot();
 if(closed)seed.accounts[0][2]='closed';
 const diagram=tables.map(key=>['m16_'+key+' ('+columns[key].join(', ')+')',
  ...seed[key].map(r=>r.join(' · '))].join('\n')).join('\n\n');
 return {description:t(description),language:'sql',diagram,code,columns:fields,rows,
  order:closed?'exact':'any',revealAfterPrediction:true};
}

export const crudLessons=[
 {
  id:'m16-lesson-targets',
  title:t("Сначала выбери строки | Әуелі жолдарды таңда | Start with the target rows"),
  goal:t("Отличить запись клиента от совпадения по имени. | Клиенттің жазбасын аты ұқсас жазбадан ажырат. | Identify a client even when two names match."),
  theory:paragraph("CRUD описывает действия над записями: добавление (INSERT), чтение (SELECT), изменение (UPDATE) и удаление (DELETE). Перед изменением задай ключ, допустимое текущее состояние и ожидаемое число строк. Проверь те же условия через SELECT. | CRUD жазбамен орындалатын төрт әрекетті білдіреді: қосу (INSERT), оқу (SELECT), өзгерту (UPDATE), жою (DELETE). Өзгеріс алдында кілтті, рұқсат етілген бастапқы күйді және күтілетін жол санын анықта. Сол шарттарды SELECT арқылы тексер. | CRUD means creating (INSERT), reading (SELECT), updating (UPDATE) and deleting (DELETE) records. Before a change, specify the key, allowed current state and expected row count. Preview the same conditions with SELECT.",
   "Это учебный макет. Все данные вымышлены, сайт не подключается к банку или к твоей базе. Сначала выбери нужные строки и предскажи результат. Затем сравни его с моделью. Каждая задача начинается с исходных данных, если в условии не сказано иначе. | Бұл оқу үлгісі. Барлық дерек ойдан шығарылған. Сайт банкке де, сенің дерекқорыңа да қосылмайды. Алдымен қажетті жолдарды таңдап, нәтижені болжа. Содан соң оны үлгінің нәтижесімен салыстыр. Өзгеше нұсқау болмаса, әр тапсырма бастапқы деректерден басталады. | This is a simulation. The data is fictional. The site connects neither to a bank nor to your database. Choose the target rows, predict the result, then compare it with the simulation. Each task starts from the original data unless stated otherwise.",
   "В примерах pg_temp обозначает временные таблицы учебного сеанса. Показанный SQL предназначен для чтения и не запускается. | Мысалдарда pg_temp оқу сеансының уақытша кестелерін білдіреді. SQL тек оқуға берілген, орындалмайды. | In these examples pg_temp refers to the practice session’s temporary tables. The SQL is shown for reading only, never executed.",
   "Одна строка: клиент, счёт, операция или сохранённый шаблон отчёта. d означает дату, delta означает изменение суммы в тенге со знаком. pinned показывает, закреплён ли шаблон. Код шаблона уникален только в пределах одного клиента. Записи операций уже подготовлены, модель не добавляет их автоматически. | Әр жол бір клиентті, шотты, операцияны не сақталған есеп үлгісін білдіреді. d дегеніміз күн, delta соманың теңгемен қаншаға артқанын не азайғанын көрсетеді. pinned үлгінің бекітілгенін көрсетеді. Үлгі коды тек бір клиент аясында бірегей. Операция жазбалары алдын ала берілген, үлгі оларды автоматты түрде қоспайды. | Each row represents one client, account, operation or saved report preset. d is a date, delta is a signed change in tenge. pinned says whether the preset is pinned. A preset code is unique only within one client. Operations are supplied in advance, not automatically logged by the simulation."),
  plain:t("Две клиентки носят имя Aida. По имени нашлись бы обе. По ключу 11 найдётся только одна. Предварительный просмотр показывает, что подходит сейчас, но не закрепляет результат за следующей командой. | Екі клиенттің де аты Aida. Аты бойынша іздесең, екеуі де шығады. 11 кілтімен біреуі ғана табылады. Алдын ала қарау қазіргі нәтижені көрсетеді, келесі командаға сол нәтижені бекітіп қоймайды. | Two clients are named Aida. A name search would find both; key 11 identifies one. A preview shows what matches now. It does not guarantee the next statement will see the same data."),
  mistake:t("Не считай предварительный SELECT гарантией. В самой команде изменения нужны те же условия. | Алдын ала SELECT нәтижесіне ғана сенбе. Өзгерту командасында да сол шарттар болсын. | A preview does not reserve a row. Repeat its conditions in the change itself."),
  example:example("У кого из двух клиенток указан Almaty? Знак ∅ означает ноль строк, не строку с NULL. | Екі клиенттің қайсысында Almaty көрсетілген? ∅ белгісі NULL бар жол емес, нөл жолды білдіреді. | Which client lives in Almaty? ∅ means zero rows, not one row containing NULL.",
   ["clients"],`SELECT client_id, city FROM pg_temp.m16_clients
WHERE client_id = 11 AND city = 'Almaty';`,
   ["client_id","city"],[[11,"Almaty"]]),
  taskIds:[crudIds[2]],sourceIds:["m16-update","m16-keys","m16-tables","m16-namespace","m16-writing"],
  question:quickChecks[0],
 },
 {
  id:'m16-lesson-registration',
  title:t("Регистрация | Тіркеу | Registration"),
  goal:t("Сопоставить поля профиля с данными заявки. | Өтініштегі мәндерді профиль өрістерімен сәйкестендір. | Map registration details to profile fields."),
  theory:paragraph("INSERT добавляет строку. Значения из VALUES сопоставляются со списком столбцов слева направо. Первичный ключ должен быть уникальным. Обычный RETURNING показывает поля добавленной строки. | INSERT жаңа жол қосады. VALUES ішіндегі мәндер солдан оңға қарай бағандар тізіміне сәйкес келеді. Бастапқы кілт бірегей болуы керек. Қарапайым RETURNING қосылған жолдың өрістерін көрсетеді. | INSERT adds a row. VALUES entries correspond to the listed columns from left to right. The primary key must be unique. Plain RETURNING shows fields from the inserted row."),
  plain:t("Чтобы зарегистрировать клиента, не нужна новая таблица. Нужна одна строка в существующей. Если перепутать имя и город, база может принять оба текста, хотя карточка станет неверной. | Клиентті тіркеуге жаңа кесте қажет емес. Бар кестеге бір жол қосу керек. Ат пен қаланың орнын ауыстырсаң, екеуі де мәтін болғандықтан дерекқор қабылдауы мүмкін, бірақ мәлімет қате болады. | Registration needs one row in the existing table, not a new table. Swap name and city and both may still be accepted as text even though the profile is wrong."),
  mistake:t("Не проверяй только число строк. Для нового профиля сверь все три поля. | Жол санымен шектелме. Жаңа профильдің үш өрісін де тексер. | One inserted row is not proof of correct data. Check all three fields."),
  example:{...example("В заявке значения (13, 'Dana', 'Aktau') даны в порядке (client_id, name, city). Какую строку вернёт RETURNING для этих трёх полей? Что изменится, если поменять местами только текстовые значения? | Өтініштегі (13, 'Dana', 'Aktau') мәндері (client_id, name, city) ретімен берілген. RETURNING осы үш өріс үшін қандай жол қайтарады? Тек мәтіндік мәндердің орындарын ауыстырсаң, не өзгереді? | The request gives (13, 'Dana', 'Aktau') in (client_id, name, city) order. Which row will RETURNING produce for those three fields? What changes if you swap just the two text values?",
   ["clients"],`INSERT INTO pg_temp.m16_clients (client_id, name, city)
VALUES (13, 'Dana', 'Aktau') RETURNING client_id, name, city;`,
   ["client_id","name","city"],[[13,"Dana","Aktau"]]),
   explanation:t("Значения идут по порядку столбцов. Если поменять два текста местами, в name попадёт Aktau, а в city — Dana. Оба поля текстовые, поэтому по типам ошибку не заметить. | Мәндер бағандардың ретімен жазылады. Екі мәтіннің орнын ауыстырсаң, name өрісіне Aktau, city өрісіне Dana түседі. Екі өріс те мәтіндік болғандықтан, типті тексеру бұл қатені таппайды. | Values follow the column order. Swapping the two strings puts Aktau in name and Dana in city. Both columns accept text, so a type check cannot catch that mistake.")},
  taskIds:[crudIds[0]],sourceIds:["m16-insert","m16-returning","m16-keys"],
 },
 {
  id:'m16-lesson-defaults',
  title:t("Несколько строк и значения по умолчанию | Бірнеше жол және әдепкі мәндер | Multiple rows and defaults"),
  goal:t("Добавить два счёта и предсказать их начальные значения. | Екі шот қосып, бастапқы мәндерін болжа. | Add two accounts and predict their defaults."),
  theory:paragraph("В одном VALUES можно перечислить несколько наборов значений. Пропущенный столбец получает своё значение по умолчанию, а если оно не задано, то NULL. Ограничения по-прежнему проверяются. Ссылка на клиента должна вести к существующей записи. | Бір VALUES ішінде бірнеше мәндер тобын көрсетуге болады. Көрсетілмеген баған әдепкі мәнді алады. Ондай мән берілмесе, NULL қойылады. Шектеулер бәрібір тексеріледі. Клиентке сілтеме бар жазбаны көрсетуі керек. | One VALUES clause can include several tuples. An omitted column gets its default or, if none is defined, NULL. Constraints still apply. A client reference must point to an existing client here.",
   "Настройки: новый счёт получает state = 'pending' и balance = 0, новый шаблон получает pinned = false. У шаблона ключ (client_id, code). Идентификаторы в примерах заданы вручную. Значение NULL не допускается ни в одном столбце этих таблиц. | Бастапқы мәндер: жаңа шотта state = 'pending' және balance = 0, жаңа үлгіде pinned = false. Үлгі кілті (client_id, code). Мысалдағы идентификаторлар қолмен берілген. Бұл кестелердің ешбір бағаны NULL қабылдамайды. | Defaults: a new account gets state = 'pending' and balance = 0, a new preset gets pinned = false. Its key is (client_id, code). IDs are supplied manually. None of these tables’ columns allow NULL."),
  plain:t("Для двух новых счетов впиши только ключи. Модель заполнит pending и 0. Явный NULL не означает «возьми значение по умолчанию»: в нашем столбце balance он запрещён. | Екі жаңа шот үшін тек кілттерді енгіз. Үлгі pending мен 0 мәндерін өзі қояды. NULL деп жазу «әдепкі мәнді ал» дегенді білдірмейді. Біздің balance бағанында NULL рұқсат етілмейді. | Supply just the keys for two new accounts. The model fills in pending and 0. An explicit NULL does not mean “use the default”; this balance column forbids NULL."),
  mistake:t("Не сопоставляй результат и заявку по номеру строки. У RETURNING нет обещанного порядка. Сверяй по account_id. | RETURNING нәтижесінің ретіне сүйенбе. Жолдарды account_id арқылы салыстыр. | RETURNING does not promise proposal order. Match rows by account_id, not position."),
  example:example("Открываем два счёта. Переданы пары (account_id, client_id) со значениями (505, 11) и (506, 12). Для каждого счёта предскажи всю строку, включая пропущенные state и balance. | Екі шот ашамыз. (account_id, client_id) жұптары (505, 11) және (506, 12) деп берілген. Әр шоттың толық жолын, соның ішінде берілмеген state және balance мәндерін болжа. | Open two accounts using (account_id, client_id) pairs (505, 11) and (506, 12). Predict each complete row, including the omitted state and balance.",
   ["clients","accounts"],`INSERT INTO pg_temp.m16_accounts (account_id, client_id)
VALUES (505,11), (506,12)
RETURNING account_id, client_id, state, balance;`,
   ["account_id","client_id","state","balance"],[[505,11,"pending",0],[506,12,"pending",0]]),
  taskIds:[crudIds[1]],sourceIds:["m16-insert","m16-keys","m16-tables"],
  question:quickChecks[1],
 },
 {
  id:'m16-lesson-profile',
  title:t("Изменение профиля | Профильді өзгерту | Updating a profile"),
  goal:t("Изменить город только у нужного клиента и проверить повтор. | Тек қажетті клиенттің қаласын өзгертіп, қайталанған өтінішті тексер. | Correct one city and check a repeated request."),
  theory:paragraph("В UPDATE часть SET задаёт новые значения, WHERE отбирает строки. Без WHERE команда нацелена на все строки таблицы. Для обновления одной карточки проверь ключ и ожидаемый прежний город. Обычный RETURNING покажет значения после изменения. | UPDATE ішінде SET жаңа мәндерді береді, WHERE жолдарды іріктейді. WHERE болмаса, команда кестенің барлық жолына бағытталады. Бір профильді өзгерту үшін кілт пен бұрынғы қаланың күткеніңдей екенін тексер. Қарапайым RETURNING өзгерістен кейінгі мәндерді көрсетеді. | In UPDATE, SET gives the new values and WHERE chooses rows. Without WHERE the statement targets all rows. To change one profile, check its key and expected previous city. Plain RETURNING shows the post-update values."),
  plain:t("Клиент 11 переехал из Алматы в Семей. Если в карточке уже стоит другой город, сначала выясни почему. Не стирай новое значение старой заявкой. | 11-клиент Алматыдан Семейге көшті. Профильде басқа қала тұрса, алдымен себебін анықта. Ескі өтінішпен жаңа деректі өзгертіп жіберме. | Client 11 moved from Almaty to Semey. If a different city is already on file, investigate before replacing newer information with a stale request."),
  mistake:t("Проверяй и ключ, и прежний город. Если заявка пришла с задержкой, изменение только по ключу может затереть более свежие данные. | Кілтті де, бұрынғы қаланы да тексер. Өтініш кешіксе, тек кілт бойынша жаңарту кейінгі деректерді өшіріп жіберуі мүмкін. | Check the key and the previous city. Updating by key alone could overwrite a more recent change if this request arrives late."),
  example:{...example("Для клиента 11 меняем Almaty на Semey только при совпадении прежнего города. Заявка приходит дважды подряд. Сколько строк обновит каждая попытка и что вернёт RETURNING? | 11-клиенттің бұрынғы қаласы Almaty болса ғана оны Semey деп өзгертеміз. Бір өтініш қатарынан екі рет келді. Әр жолы қанша жол жаңарады және RETURNING не қайтарады? | Change client 11 from Almaty to Semey only if the old city still matches. The same request arrives twice in a row. How many rows does each attempt update and what does RETURNING return?",
   ["clients"],`UPDATE pg_temp.m16_clients SET city = 'Semey'
WHERE client_id = 11 AND city = 'Almaty'
RETURNING client_id, city;`,
   ["client_id","city"],[[11,"Semey"]]),
   explanation:t("Первая заявка обновила одну строку. При повторе город уже Semey, условие city = 'Almaty' не выполняется. Получаем UPDATE 0 и пустой результат RETURNING. | Бірінші өтініш бір жолды жаңартты. Екінші жолы қала Semey болғандықтан, city = 'Almaty' шарты орындалмайды. Нәтижесі — UPDATE 0, ал RETURNING бос. | The first request updated one row. On the second attempt the city is already Semey, so city = 'Almaty' no longer matches. The result is UPDATE 0 and RETURNING produces no rows.")},
  taskIds:[crudIds[2]],sourceIds:["m16-update","m16-returning"],
 },
 {
  id:'m16-lesson-counts',
  title:t("Сколько строк затронуто | Қанша жол қамтылды | Counting affected rows"),
  goal:t("Различать число обработанных строк и число новых значений. | Өңделген жол саны мен өзгерген мән санын ажырат. | Distinguish rows processed from values changed."),
  theory:paragraph("UPDATE 0 означает, что ни одна строка не была обновлена. Это не ошибка SQL и не доказательство, что клиента нет. В нашей таблице без триггеров подходящая строка учитывается даже тогда, когда ей присвоили прежнее значение. | UPDATE 0 бірде-бір жол жаңартылмағанын білдіреді. Бұл SQL қатесі емес және клиент жоқ деген дәлел де емес. Триггері жоқ осы кестеде жол шартқа сай келсе, бұрынғы мән қайта берілсе де есепке кіреді. | UPDATE 0 means no rows were updated. It is neither an SQL error nor proof that the client is absent. In this trigger-free table a matching row counts even if assigned its current value."),
  plain:t("Если ты ожидал одно изменение, проверь три вещи: количество, ключ и новое значение. Одной цифры недостаточно: можно попасть в чужую карточку или записать то же самое. | Бір өзгеріс күтсең, үш нәрсені тексер: жол санын, кілтті және жаңа мәнді. Санның өзі жеткіліксіз. Басқа профильді жаңартуың немесе ескі мәнді қайта жазуың мүмкін. | If you expected one change, check the count, key and new value. A count alone cannot tell you whether you updated the wrong profile or assigned the same value."),
  mistake:t("UPDATE 1 здесь не означает переезд. Для сравнения запомни прежний город до изменения. | Мұндағы UPDATE 1 көшуді білдірмейді. Салыстыру үшін бұрынғы қаланы есте сақта. | UPDATE 1 does not mean the client moved. Keep the previous city for comparison."),
  example:example("Клиенту 12 снова записывают город Taraz. Единственное условие — client_id = 12. Сколько строк обновит команда и какой город вернёт? | 12-клиенттің қаласына қайтадан Taraz жазылады. Жалғыз шарт — client_id = 12. Қанша жол жаңарады және қай қала қайтарылады? | Assign Taraz to client 12 again using only client_id = 12 as the condition. How many rows will be updated and which city will be returned?",
   ["clients"],`UPDATE pg_temp.m16_clients SET city = 'Taraz'
WHERE client_id = 12 RETURNING client_id, city;`,
   ["client_id","city"],[[12,"Taraz"]]),
  taskIds:[crudIds[3]],sourceIds:["m16-update","m16-returning","m16-practice"],
 },
 {
  id:'m16-lesson-closure',
  title:t("Закрыть не значит удалить | Шотты жабу оны жою емес | Closing is not deleting"),
  goal:t("Проверить владельца, состояние и остаток перед закрытием. | Жабар алдында иесін, күйін және қалдығын тексер. | Verify owner, state and balance before closing."),
  theory:paragraph("Переход состояния задаётся через UPDATE. Условие включает ключ счёта, владельца, допустимое исходное состояние и правило для остатка. Новое состояние не меняет историю. | Күйді UPDATE арқылы өзгертеміз. Шартқа шот кілті, иесі, рұқсат етілген бастапқы күй мен қалдыққа қойылатын талап кіреді. Жаңа күй операциялар тарихын өзгертпейді. | Use UPDATE for a state transition. The guard checks the account key, owner, allowed starting state and balance rule. The new state does not change the history.",
   "В учебной модели клиент может иметь несколько счетов. Новый счёт ожидает активации (pending). Активировать можно только свой счёт в состоянии pending. Закрыть можно только свой активный счёт с нулевым остатком. Закрытая запись и её история сохраняются. Это правила примера, а не общие правила PostgreSQL или банков. | Бұл үлгіде бір клиенттің бірнеше шоты болуы мүмкін. Жаңа шот іске қосуды күтеді (pending). Клиент тек өзіне тиесілі pending күйіндегі шотты іске қоса алады. Ол тек өзіне тиесілі, қалдығы нөлге тең белсенді шотты жаба алады. Жабылған шоттың жазбасы мен тарихы сақталады. Бұл PostgreSQL не банктерге ортақ талап емес, осы мысалдың ережесі. | In this model a client can have several accounts. A new account awaits activation (pending). A client can activate only their own pending account and close only their own active account with a zero balance. The closed record and its history remain. These are rules of this example, not universal PostgreSQL or banking rules.",
   "Активация: проверь ключ, владельца и state = 'pending', затем присвой state = 'active'. При повторе условие уже ложно. | Іске қосу үшін кілтті, иесін және state = 'pending' шартын тексер де, state = 'active' орнат. Қайталағанда шарт орындалмайды. | To activate, check the key, owner and state = 'pending', then set state = 'active'. A repeat no longer matches."),
  plain:t("У клиента 11 два активных счёта. На 502 осталось 8000, поэтому его закрывать нельзя. У 501 остаток нулевой. По одному только остатку подошёл бы и чужой счёт 504. | 11-клиенттің екі белсенді шоты бар. 502-шотта 8000 қалды, сондықтан оны жабуға болмайды. 501-шоттың қалдығы нөл. Тек қалдықты тексерсек, басқа клиенттің 504-шоты да шартқа сай келеді. | Client 11 has two active accounts. Account 502 still holds 8000, so it must not close. Account 501 has zero. Checking only the balance would also match someone else’s account 504."),
  mistake:t("Даже нулевого остатка вместе с ключом недостаточно. Заявку нельзя повторно применить к закрытому счёту. | Кілт пен нөлдік қалдық жеткіліксіз. Жабылған шотты қайта жаппау керек. | A key and zero balance are not enough. A closed account must not close a second time."),
  example:example("Клиент 11 закрывает счёт 501. Проверь владельца, состояние active и нулевой баланс. Если условия выполнены, запиши closed. Какие account_id, state и balance вернёт UPDATE? | 11-клиент 501-шотты жабады. Иесін, active күйін және нөлдік қалдықты тексер. Шарттар орындалса, closed күйін қой. UPDATE қандай account_id, state және balance мәндерін қайтарады? | Client 11 wants to close account 501. Check the owner, active state and zero balance before setting the state to closed. Which account_id, state and balance will UPDATE return?",
   ["accounts"],`SELECT account_id, state, balance FROM pg_temp.m16_accounts
WHERE account_id = 501 AND client_id = 11 AND state = 'active' AND balance = 0;

UPDATE pg_temp.m16_accounts SET state = 'closed'
WHERE account_id = 501 AND client_id = 11 AND state = 'active' AND balance = 0
RETURNING account_id, state, balance;`,
   ["account_id","state","balance"],[[501,"closed",0]]),
  taskIds:[crudIds[3],crudIds[4]],sourceIds:["m16-update","m16-returning","m16-writing"],
  question:quickChecks[2],
 },
 {
  id:'m16-lesson-removal',
  title:t("Удалить один шаблон | Бір үлгіні жою | Deleting one preset"),
  goal:t("Удалить одну запись, сохранив остальные и саму таблицу. | Кесте мен басқа жолдарды сақтап, бір жазбаны жой. | Remove one record, preserving the table and its other rows."),
  theory:paragraph("DELETE удаляет строки, для которых условие истинно. Без WHERE он нацелен на все строки. Обычный RETURNING показывает удалённые значения. TRUNCATE очищает все строки выбранной таблицы без отбора по WHERE, сохраняя саму таблицу. DROP TABLE удаляет и саму таблицу. Ограничения и зависимости могут помешать операции. | DELETE шарты ақиқат жолдарды жояды. WHERE болмаса, ол барлық жолға бағытталады. Қарапайым RETURNING жойылған жолдың мәндерін көрсетеді. TRUNCATE таңдалған кестедегі барлық жолды WHERE арқылы іріктемей тазартады, бірақ кестені сақтайды. DROP TABLE кестенің өзін де жояды. Шектеулер мен тәуелділіктер операцияға кедергі болуы мүмкін. | DELETE removes rows whose condition is true. Without WHERE it targets all rows. Plain RETURNING shows the removed values. TRUNCATE empties the selected table without a WHERE filter and keeps its structure. DROP TABLE removes the table itself. Constraints and dependencies can prevent an operation."),
  plain:t("Удаляем только незакреплённый шаблон month у клиента 11. У клиента 12 такой же код, но другая запись. Для этой задачи не подходит ни очистка всей таблицы, ни удаление таблицы. | Тек 11-клиенттің бекітілмеген month үлгісін жоямыз. 12-клиентте де сол код бар, бірақ ол бөлек жазба. Бұл жерде бүкіл кестені тазарту да, кестенің өзін жою да жарамайды. | Remove only client 11’s unpinned month preset. Client 12 has the same code but a different record. Neither emptying nor dropping the table fits."),
  mistake:t("Строка в RETURNING не осталась в таблице. Повторный SELECT с тем же условием не найдёт ни одной строки. | RETURNING көрсеткен жол кестеде қалмайды. Дәл сол SELECT енді ешбір жол таппайды. | A row returned by DELETE is gone from the table. Running the same SELECT again finds no rows."),
  example:example("У клиента 11 удаляем шаблон с code = 'month', только если pinned = false. Какие client_id, code и title покажет предварительная выборка? Что вернёт DELETE? | 11-клиенттің code = 'month' үлгісін pinned = false болғанда ғана өшіреміз. Алдын ала таңдауда қандай client_id, code және title көрінеді? DELETE не қайтарады? | Delete client 11’s preset with code = 'month' only if pinned = false. Predict the client_id, code and title in the preview and in the result of DELETE.",
   ["presets"],`SELECT client_id, code, title FROM pg_temp.m16_presets
WHERE client_id = 11 AND code = 'month' AND pinned = false;
DELETE FROM pg_temp.m16_presets
WHERE client_id = 11 AND code = 'month' AND pinned = false
RETURNING client_id, code, title;`,
   ["client_id","code","title"],[[11,"month","April"]]),
  taskIds:[crudIds[5]],sourceIds:["m16-delete","m16-returning","m16-truncate","m16-drop"],
 },
 {
  id:'m16-lesson-conflict',
  title:t("Повторная заявка | Қайталанған өтініш | A repeated request"),
  goal:t("Добавить только отсутствующие шаблоны. | Тек жетіспейтін үлгілерді қос. | Add only missing presets."),
  theory:paragraph("ON CONFLICT (client_id, code) DO NOTHING пропускает вставку при совпадении указанного уникального ключа. Пропущенная строка не попадает в RETURNING. Это условие не отменяет другие проверки, например внешний ключ. | ON CONFLICT (client_id, code) DO NOTHING көрсетілген бірегей кілт сәйкес келсе, жаңа жолды қоспайды. Өткізіп жіберілген жол RETURNING нәтижесіне кірмейді. Сыртқы кілт сияқты басқа тексерулер күшінде қалады. | ON CONFLICT (client_id, code) DO NOTHING skips insertion on a conflict with the specified unique key. A skipped row does not appear in RETURNING. Other checks, such as a foreign key, still apply."),
  plain:t("Нам нужно добавить отсутствующие шаблоны, не заменяя прежние названия. У клиента 11 уже есть week, а у 12 ещё нет. Две заявки дают одну новую строку. | Бұрынғы атауларды өзгертпей, жетіспейтін үлгілерді қосу керек. 11-клиентте week бар, ал 12-клиентте жоқ. Екі өтініштен бір жаңа жол шығады. | We want missing presets without replacing existing titles. Client 11 already has week; client 12 does not. Two requests produce one new row."),
  mistake:t("Код week не уникален сам по себе. Совпасть должны оба столбца ключа. | week коды жеке өзі бірегей емес. Кілттің екі бағаны да сәйкес келуі керек. | A code alone is not unique. Both parts of the key must match."),
  example:example("Для клиентов 11 и 12 добавляем шаблон с code = 'week' и title = 'Weekly'. Совпадения по паре (client_id, code) пропускаем. Какие строки попадут в RETURNING? | 11 және 12-клиенттерге code = 'week', title = 'Weekly' үлгісін қосамыз. (client_id, code) жұбы бар болса, оны өткізіп жібереміз. RETURNING қай жолдарды қайтарады? | Offer clients 11 and 12 a preset with code = 'week' and title = 'Weekly'. Skip conflicts on (client_id, code). Which rows appear in RETURNING?",
   ["presets"],`INSERT INTO pg_temp.m16_presets (client_id, code, title)
VALUES (11,'week','Weekly'), (12,'week','Weekly')
ON CONFLICT (client_id, code) DO NOTHING
RETURNING client_id, code, title, pinned;`,
   ["client_id","code","title","pinned"],[[12,"week","Weekly",false]]),
  taskIds:[crudIds[6]],sourceIds:["m16-insert","m16-returning","m16-keys","m16-book"],
  question:quickChecks[3],
 },
 {
  id:'m16-lesson-upsert',
  title:t("Добавить или обновить | Қосу немесе жаңарту | Insert or update"),
  goal:t("Переименовать шаблон, не меняя его закрепления. | Үлгінің бекітілу күйін өзгертпей, атауын ауыстыр. | Rename a preset without losing its pin."),
  theory:paragraph("UPSERT здесь означает INSERT … ON CONFLICT … DO UPDATE. Если ключ свободен, добавляется строка. При конфликте по выбранному ключу обновляются заданные поля существующей строки. EXCLUDED.title означает предложенное название. Это не прежнее название. | Мұнда UPSERT дегеніміз INSERT … ON CONFLICT … DO UPDATE. Кілт бос болса, жол қосылады. Таңдалған кілт сәйкес келсе, бар жолдың көрсетілген өрістері жаңартылады. EXCLUDED.title бұрынғы емес, ұсынылған атауды білдіреді. | Here UPSERT means INSERT … ON CONFLICT … DO UPDATE. An unused key inserts a row. A conflict on the chosen key updates the specified fields of the existing row. EXCLUDED.title is the proposed title, not the old one."),
  plain:t("Теперь клиент явно хочет переименовать week. Меняем только title. У имеющейся записи pinned остаётся true, хотя для нового шаблона было бы false. | Енді клиент week атауын өзгерткісі келеді. Тек title өзгереді. Жаңа үлгіде pinned мәні false болар еді, ал бар жазбада true болып қалады. | This time the client explicitly wants to rename week. Change only title. The existing pinned value stays true, even though a new preset would default to false."),
  mistake:t("Если переписать ещё и pinned значением EXCLUDED.pinned, пропадёт закрепление. В SET нужен только title. | EXCLUDED.pinned мәнін де көшірсең, бұрынғы бекіту жойылады. SET ішінде тек title болсын. | Copying EXCLUDED.pinned would undo this pin. Assign only title."),
  example:example("Для пары (11, 'week') предложено название 'Weekly'. При совпадении ключа обновляем только title. Какими станут поля шаблона (11, 'week', 'Seven', true)? | (11, 'week') жұбына 'Weekly' атауы ұсынылды. Кілт сәйкес келсе, тек title өрісін жаңартамыз. (11, 'week', 'Seven', true) үлгісінің өрістері қандай болады? | The proposed title for (11, 'week') is 'Weekly'. On a key conflict, update only title. What will the row (11, 'week', 'Seven', true) contain afterwards?",
   ["presets"],`INSERT INTO pg_temp.m16_presets (client_id, code, title)
VALUES (11,'week','Weekly')
ON CONFLICT (client_id, code) DO UPDATE SET title = EXCLUDED.title
RETURNING client_id, code, title, pinned;`,
   ["client_id","code","title","pinned"],[[11,"week","Weekly",true]]),
  taskIds:[crudIds[7]],sourceIds:["m16-insert","m16-returning","m16-book"],
 },
 {
  id:'m16-lesson-statement',
  title:t("История после закрытия | Жабылған шоттың тарихы | History after closure"),
  goal:t("Получить выписку по закрытому счёту в однозначном порядке. | Жабық шоттың үзінді көшірмесін нақты ретпен ал. | Read a closed account’s statement in a deterministic order."),
  theory:paragraph("Историю читают через SELECT. Свяжи операции со счётом по account_id, проверь клиента и задай порядок. Одинаковые даты требуют второго ключа для однозначного порядка. RETURNING не заменяет журнал операций. | Тарихты SELECT арқылы оқимыз. Операцияларды account_id бойынша шотпен байланыстыр, клиентті тексер де, ретті белгіле. Күндер бірдей болса, ретті дәл анықтау үшін екінші кілт керек. RETURNING операциялар журналын алмастырмайды. | Read history with SELECT. Join operations to their account by account_id, check the client and specify an order. Tied dates need another key for a deterministic order. RETURNING does not replace an operation log."),
  plain:t("После закрытия счёта 501 остаются три операции. Две пришлись на один день. В нашем отчёте сначала идёт больший op_id. Если требовать только активные счета, история закрытого счёта исчезнет из отчёта, но не из таблицы. | 501-шот жабылса да, үш операция сақталады. Екеуі бір күнде болған. Біздің есепте op_id мәні үлкені алдымен шығады. Тек белсенді шоттарды таңдасаң, жабылған шоттың тарихы есепте көрінбейді, бірақ кестеде қалады. | After account 501 closes, three operations remain. Two share a date. Our report puts the larger op_id first on ties. Filtering for active accounts would hide the closed account’s history from the report, not remove it from the table."),
  mistake:t("Дата одна, операций две. Второй ключ определяет порядок отчёта, а не реальное время события. | Бір күнде екі операция бар. Екінші кілт оқиғаның уақытын емес, есептегі ретін белгілейді. | Two operations share a date. The tie-breaker is a display rule, not proof of event time."),
  example:example("Покажи операции клиента 11 по закрытому счёту 501. Сначала идут более поздние даты, при равных датах — больший op_id. В каком порядке вернутся op_id, d и delta? | 11-клиенттің жабылған 501-шоты бойынша операцияларды көрсет. Алдымен кейінгі күндер, күндері бірдей болса, үлкен op_id бірінші келеді. op_id, d және delta қандай ретпен қайтарылады? | List client 11’s operations for closed account 501. Sort by newest date first, then by descending op_id for ties. Predict the order of the op_id, d and delta rows.",
   ["accounts","ops"],`SELECT o.op_id, o.d, o.delta FROM pg_temp.m16_ops AS o
JOIN pg_temp.m16_accounts AS a ON a.account_id = o.account_id
WHERE a.client_id = 11 AND a.account_id = 501
ORDER BY o.d DESC, o.op_id DESC;`,
   ["op_id","d","delta"],[[43,"2026-04-02",-1500],[42,"2026-04-02",-500],[41,"2026-04-01",2000]],true),
  taskIds:[crudIds[8],crudIds[9]],sourceIds:["m16-sort","m16-keys","m16-practice"],
 },
];
