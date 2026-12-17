import {t,paragraphs,designTaskIds} from './design-data.mjs';
import {designQuick} from './design-checkpoint.mjs';

export const designLessons=[
 {
  id:'design-invariant',title:t("Требование → инвариант", "Талап → инвариант", "Requirement → invariant"),
  goal:t("Отделить точное правило от двусмысленной просьбы.",
   "Екіұшты өтінішті нақты ережеге айналдыр.",
   "Turn a vague request into a testable rule."),
  theory:paragraphs(
   t("Инвариант — условие, которое должно выполняться в каждом допустимом состоянии данных. Запиши область действия правила, что обязательно и что запрещено.",
    "Инвариант — деректердің әрбір жарамды күйінде орындалуға тиіс шарт. Ереженің қайда қолданылатынын, ненің міндетті, ненің тыйым салынғанын жаз.",
    "An invariant must hold in every valid state of the data. State its scope, what is required and what is forbidden."),
   t("В учебном банке клиент может не обращаться за помощью или оставить несколько заявок. У каждой заявки одно существующее отделение, один существующий клиент, время подачи и состояние OPEN или CLOSED. Номер уникален только в пределах отделения. Одну тему из общего справочника можно прикрепить к заявке только один раз; заявка без тем допустима.",
    "Оқу банкіне клиент өтінім бермеуі де, бірнеше өтінім беруі де мүмкін. Әр өтінімнің қолданыстағы бір бөлімшесі, тіркелген бір иесі, берілген уақыты және OPEN не CLOSED күйі бар. Өтінім нөмірі бір бөлімше ішінде ғана бірегей. Ортақ тізімдегі әр тақырыпты бір өтінімге бір рет қана тіркеуге болады. Тақырыпсыз өтінімге де рұқсат.",
    "A customer at a training bank may file no requests or several. Each request has one existing branch, one existing customer, a submission time and a state, OPEN or CLOSED. Its number is unique only within a branch. Each topic from a shared catalogue can be attached to a request at most once. A request may have no topics."),
   t("Отделения A и B существуют. Клиенты C1 и C2 оба носят имя Алия. Заявка A/007 открыта у C1, тем пока нет. Номера состоят из трёх цифр; нули слева значимы для отображения.",
    "A және B бөлімшелері бар. C1 және C2 клиенттерінің екеуінің де аты Әлия. C1 клиентінің A/007 өтінімі ашық, тақырыптары әзірге жоқ. Нөмір үш цифрдан тұрады; көрсеткенде басындағы нөлдер сақталады.",
    "Branches A and B exist. C1 and C2 are both named Aliya. C1 has an open request A/007 with no topics yet. Request numbers are three digits; preserve leading zeros when displaying them.")
  ),
  plain:paragraphs(
   t("«Не должно быть дублей» непонятно без уточнения «где?». Спроси, могут ли два отделения выдать один и тот же номер.",
    "«Қайталанбасын» дегенде, қай жерде екенін нақтыла. Екі бөлімше бірдей нөмір бере ала ма?",
    "“No duplicates” needs a boundary. May two branches issue the same number?"),
   t("Представь два гардероба: жетон 007 в каждом не мешает другому. В одном гардеробе два таких жетона уже создают путаницу.",
    "Екі киім ілетін орынның әрқайсысында 007 нөмірі бар делік. Бір орында сондай екі нөмір болса ғана шатасасың.",
    "Two coat checks can each issue ticket 007. Two such tickets at the same coat check would get mixed up.")
  ),
  mistake:t("Слова «номер уникален» без границы могут запретить допустимую заявку. Не добавляй от себя правило «одна заявка на клиента».",
   "«Нөмір бірегей» дегенде шегін көрсетпесең, жарамды өтінім өтпей қалады. «Бір клиентке бір өтінім» деп өз бетіңше шектеме.",
   "“The number is unique” without a scope can block a valid request. Do not invent a limit of one request per customer."),
  example:{diagram:true,description:t("Если A/007 уже есть, новая A/007 недопустима даже для C2. При этом B/007 допустима. Одного запрета дублей во всём банке было бы слишком много.",
   "A/007 бар болса, C2 үшін де тағы бір A/007 беруге болмайды. Ал B/007 жарайды. Бүкіл банк бойынша тыйым салу тым қатаң болар еді.",
   "With A/007 already issued, another A/007 is invalid even for C2. B/007 is valid. A bank-wide ban would reject too much."),
   code:`A / 007 → C1  OPEN
A / 007 → C2  ✗
B / 007 → C2  ✓`},
  sourceIds:['design-process','design-rules'],
  taskIds:[designTaskIds[1]],question:designQuick[0]
 },
 {
  id:'design-facts',title:t("Одна запись — один факт", "Бір жазба — бір факт", "One record, one fact"),
  goal:t("Решить, что описывает каждая запись, а что можно вычислить.",
   "Әр жазбаның нені сипаттайтынын және нені есептеуге болатынын анықта.",
   "Identify what a record describes and what can be calculated."),
  theory:paragraphs(
   t("Сущность — различимый объект или событие. Атрибут описывает его свойство. До выбора полей закончи фразу «одна запись означает…».",
    "Дерек нысаны — басқаларынан ажыратуға болатын зат, адам не оқиға. Атрибут оның қасиетін сипаттайды. Өрістерді таңдамай тұрып, «бір жазба ... білдіреді» деген сөйлемді аяқта.",
    "An entity is a distinguishable object or event. An attribute describes a property of it. Before choosing fields, finish “one record represents…”."),
   t("Здесь одна запись клиента означает одного человека, а запись заявки — одно обращение. В этом сервисе храним текущее имя, а не имя на дату обращения. Если понадобится второе, это новое требование.",
    "Клиенттің бір жазбасы бір адамды, өтінімнің бір жазбасы бір өтінішті білдіреді. Мұнда өтінім берген кездегі емес, қазіргі аты керек. Бұрынғы аты да қажет болса, бұл бөлек талап.",
    "A customer record stands for one person; a request record stands for one filing. We need the current name, not the name at filing. Keeping that historical name would be another requirement.")
  ),
  plain:t("У клиента может измениться имя, а у заявки — состояние. Если хранить имя только в заявке, где тогда записать клиента, который ещё не обращался?",
   "Клиенттің аты да, өтінімнің күйі де өзгеруі мүмкін. Атты тек өтінімде сақтасаң, әлі өтінім бермеген клиентті қайда тіркейсің?",
   "A customer can change their name and a request can change state. If names live only inside requests, where do customers with no requests go?"),
  mistake:t("Не склеивай людей по имени. Если в отчёте для двух Алий получилась одна строка, проверь, по чему идёт группировка.",
   "Аты бірдей адамдарды біріктірме. Екі Әлия үшін бір ғана жол шықса, қай өріспен топтағаныңды тексер.",
   "Do not merge people by name. If the two Aliyas share one report row, check the grouping key."),
  example:{diagram:true,description:t("C1 и C2 — разные люди. Текущее имя относится к клиенту; время подачи — к заявке. Число открытых заявок можно подсчитать, а не вводить отдельно.",
   "C1 мен C2 — екі бөлек адам. Қазіргі аты клиентке, берілген уақыты өтінімге тиесілі. Ашық өтінім санын бөлек енгізбей, есептеуге болады.",
   "C1 and C2 are different people. A current name belongs to a customer; submission time belongs to a request. The open request count can be calculated rather than entered separately."),
   code:`Customer     Request      OPEN
C1  Aliya    A/007          1
C2  Aliya      —            0`},
  sourceIds:['design-er','design-process'],
  taskIds:[designTaskIds[0]]
 },
 {
  id:'design-cardinality',title:t("Связь в обе стороны", "Байланысты екі бағытта оқу", "Read both directions"),
  goal:t("Прочитать оба конца ER-диаграммы и проверить нулевой случай.",
   "ER-диаграммадағы екі шекті оқып, нөл болатын жағдайды тексер.",
   "Read an ER diagram in both directions and check the zero case."),
  theory:paragraphs(
   t("ER-диаграмма показывает сущности и связи. Кратность у конца связи — минимум и максимум объектов на этом конце для одного объекта на другом.",
    "ER-диаграмма нысандарды және олардың байланысын көрсетеді. Сызық ұшындағы сандар қарсы жақтағы бір нысанға осы жақтан кемінде және ең көбі қанша нысан сәйкес келетінін білдіреді.",
    "An ER diagram shows entities and relationships. The range at one end tells how many objects there can match one object at the opposite end."),
   t("В этой записи * означает «много», а не бесконечный запас номеров. Диапазон 000–999 даёт только 1 000 разных номеров на отделение. Если их не хватает, нужно обсудить формат или область нумерации, а не разрешать дубли.",
    "Мұнда * «көп» дегенді білдіреді, нөмір шексіз емес. 000–999 аралығында әр бөлімшеге 1 000 ғана нөмір бар. Жетпесе, нөмірді қайталамай, оның пішімін не қолданылу аясын қайта қарау керек.",
    "Here * means many, not infinitely many ticket numbers. The range 000–999 provides only 1,000 distinct numbers per branch. If that is too few, revisit the format or scope rather than allow duplicates.")
  ),
  plain:t("Начни с одного клиента: сколько заявок у него бывает? Теперь возьми одну заявку: сколько у неё владельцев? Ответы не обязаны совпадать.",
   "Бір клиентті ал: оның қанша өтінімі болуы мүмкін? Енді бір өтінімді ал: оның неше иесі бар? Жауаптар бірдей болуы шарт емес.",
   "Pick one customer: how many requests can they have? Pick one request: how many owners can it have? These are different questions."),
  mistake:t("Не меняй минимум на 1 только потому, что в примере уже есть заявки. Проверяй клиента сразу после регистрации.",
   "Мысалда өтінім бар екен деп ең аз санды 1 етпе. Клиентті тіркеген сәттегі жағдайды тексер.",
   "Do not infer a minimum of one from a populated example. Consider a newly registered customer."),
  example:{diagram:true,description:t("У заявки ровно один клиент и одно отделение. У каждого из них может быть ноль, одна или много заявок. У заявки может быть несколько тем, а у темы — несколько заявок; с обеих сторон допустим ноль.",
   "Әр өтінімнің бір клиенті және бір бөлімшесі бар. Олардың әрқайсысында өтінім болмауы да, бірнешеу болуы да мүмкін. Бір өтінімде бірнеше тақырып, бір тақырыпта бірнеше өтінім болуы мүмкін. Екі жақта да нөлге рұқсат.",
   "Each request has exactly one customer and one branch. Each customer or branch may have zero, one or many requests. A request can have several topics, and a topic several requests; both minima are zero."),
   code:`Customer [1..1] ─── [0..*] Request
Branch [1..1] ─── [0..*] Request
Request [0..*] ─── [0..*] Topic`},
  sourceIds:['design-er','design-rules','design-relating'],
  taskIds:[],question:designQuick[1]
 },
 {
  id:'design-keys',title:t("Ключ и область уникальности", "Кілт және бірегейлік шегі", "Keys and uniqueness scope"),
  goal:t("Сравнить два способа идентификации и проверить, что оба сохраняют деловое правило.",
   "Сәйкестендірудің екі тәсілін салыстыр. Екеуінде де бастапқы ереже сақталатынын тексер.",
   "Compare two key designs and check the business rule in each."),
  theory:paragraphs(
   t("Потенциальный ключ — минимальный набор обязательных атрибутов, отличающий одну запись от всех остальных. Один выбирают первичным (PK). Уникальность других ключей по-прежнему нужна.",
    "Үміткер кілт — бір жазбаны басқаларынан ажырататын міндетті атрибуттардың ешбір бөлігін алып тастауға болмайтын жиыны. Біреуі бастапқы кілт (PK) болып таңдалады. Басқалары да бірегей болып қалуға тиіс.",
    "A candidate key is a set of required attributes that identifies a record uniquely and loses that property if any attribute is removed. One becomes the primary key (PK). The others must still remain unique."),
   t("Минимальность проверяют на всех допустимых данных, не на текущем примере. В PostgreSQL PRIMARY KEY обеспечивает и уникальность, и NOT NULL. Поле IDENTITY автоматически имеет NOT NULL, но значения генератора могут повториться, например после перезапуска счётчика, или идти с пропусками.",
    "Ең аз жеткіліктілікті бір мысалмен емес, барлық жарамды дерекпен тексереді. PostgreSQL-де PRIMARY KEY бірегейлікті де, NOT NULL талабын да қамтамасыз етеді. IDENTITY бағаны автоматты түрде NOT NULL болады, бірақ санауышты қайта бастағанда мән қайталануы мүмкін. Нөмірлер арасында үзіліс те болады.",
    "Test minimality against all legal data, not just the sample. In PostgreSQL, PRIMARY KEY enforces uniqueness and NOT NULL. An IDENTITY column is automatically NOT NULL, but its generator can repeat values after a restart and may leave gaps.")
  ),
  plain:t("Внутренний id удобен для коротких ссылок. Если другому талону A/007 выдать новый id, на стойке всё равно окажутся два одинаковых талона.",
   "Ішкі id сілтемені қысқартады. Екінші A/007 талонына жаңа id берсең де, бөлімшеде екі бірдей талон қалады.",
   "An internal id makes short references convenient. Give a second A/007 a fresh id and the branch still sees two identical tickets."),
  mistake:t("Не делай branch и no уникальными по отдельности: это ограничит каждое отделение одной заявкой и запретит B/007 после A/007.",
   "branch және no өрістерін жеке-жеке бірегей етпе. Әр бөлімшеде бір ғана өтінім қалады және A/007 барда B/007 өтпейді.",
   "Making branch and no unique separately limits each branch to one request and blocks B/007 after A/007."),
  example:{diagram:true,description:t("Подходят PK(branch, no) или PK(id) с обязательными branch, no и UNIQUE(branch, no). У первого варианта составные ссылки, у второго дополнительно надо защитить деловую пару.",
   "PK(branch, no) да, PK(id) және міндетті branch, no өрістері мен UNIQUE(branch, no) да жарайды. Бірінші нұсқада сілтеме құрама болады, екіншісінде бастапқы жұпты бөлек қорғау керек.",
   "Both PK(branch, no) and PK(id) with mandatory branch, no and UNIQUE(branch, no) work. One makes references composite; the other needs a separate safeguard for the business pair."),
   code:`A/007  →  id 41
B/007  →  id 42
A/007  →  id 43  ✗`},
  sourceIds:['design-er','design-identity','design-sequence','design-constraints'],
  taskIds:[]
 },
 {
  id:'design-junction',title:t("Связь как отдельный факт", "Байланыстың өзі де факт", "A relationship is a fact"),
  goal:t("Развернуть связь многие-ко-многим и закрыть пробел в составной ссылке.",
   "Көптің көпке байланысын ашып, құрама сілтемедегі олқылықты тап.",
   "Expand a many-to-many relationship and close a gap in a composite reference."),
  theory:paragraphs(
   t("Внешний ключ (FK) связывает значения с ключом другой или той же таблицы. Для связи многие-ко-многим одна строка связующей таблицы представляет одну пару.",
    "Сыртқы кілт (FK) мәндерді басқа не сол кестенің кілтімен байланыстырады. Көптің көпке байланысында аралық кестенің бір жолы бір жұпты білдіреді.",
    "A foreign key (FK) links values to a key in another or the same table. For a many-to-many relationship, one row in a junction table represents one pair."),
   t("У самой заявки должны быть существующие отделение и клиент (каждому нужны FK и NOT NULL) и момент подачи NOT NULL. Назначение темы указывает на одну существующую заявку и одну существующую тему.",
    "Өтінімге тіркелген бөлімше мен клиент міндетті (әрқайсысына FK және NOT NULL керек), берілген сәті де NOT NULL. Тақырыпты тіркеу жазбасы бар бір өтінім мен бар бір тақырыпқа сілтейді.",
    "A request requires an existing branch and customer (FK and NOT NULL for each) and a NOT NULL submission instant. Each assignment links one existing request to one existing topic."),
   t("По умолчанию (MATCH SIMPLE) NULL хотя бы в одной части составной ссылки освобождает её от проверки. Для связки (branch, no, topic) задай PK на всю тройку либо NOT NULL на каждом поле и UNIQUE на тройке. В обоих случаях добавь составной FK на заявку и FK на тему.",
    "Әдепкі MATCH SIMPLE кезінде құрама сілтеменің бір бөлігі NULL болса, сілтеме тексерілмейді. (branch, no, topic) үштігіне PK қой немесе әр өріске NOT NULL, үшеуіне бірге UNIQUE қой. Екі жағдайда да өтінімге құрама FK, тақырыпқа жеке FK керек.",
    "Under the default MATCH SIMPLE rule, any NULL component lets a composite reference skip the match. Use a PK on (branch, no, topic), or NOT NULL on each field plus UNIQUE on the triple. In both cases add a composite FK to the request and an FK to the topic.")
  ),
  plain:t("Ярлык «карта» нужен многим заявкам. Список через запятую неудобно сверять со справочником. Удобнее хранить каждое назначение отдельно.",
   "«Карта» тақырыбы көп өтінімге қажет. Үтірмен бөлінген тізімді анықтамалықпен салыстыру қиын. Әр тағайындауды бөлек сақтаған ыңғайлы.",
   "Many requests can have the “card” topic. A comma-separated list is awkward to check against the catalogue. Record each assignment separately."),
  mistake:t("Без NOT NULL вариант (A, NULL, T1) может пройти при существующей теме T1, хотя полной ссылки на заявку нет.",
   "NOT NULL болмаса, T1 бар кезде (A, NULL, T1) өтінімге толық сілтемесіз де өтіп кетуі мүмкін.",
   "Without NOT NULL, (A, NULL, T1) may pass for an existing T1 despite the incomplete request reference."),
  example:{diagram:true,description:t("Для PK(id) у заявки: две обязательные ссылки request_id и topic_id, уникальна их пара. Для PK(branch, no): одна составная ссылка (branch, no) и ссылка на тему; уникальна тройка. Две отдельные ссылки на части пары не проверяют пару.",
   "Өтінімнің кілті PK(id) болса, request_id мен topic_id міндетті, жұбы бірегей. PK(branch, no) болса, (branch, no) құрама сілтемесі мен тақырыпқа сілтеме керек; үшеуі бірге бірегей. Бөлек сілтемелер жұптың өзін тексермейді.",
   "With request PK(id), require both request_id and topic_id and make the pair unique. With PK(branch, no), use one composite reference (branch, no) plus the topic reference; make the triple unique. Separate references to parts do not verify the pair."),
   code:`A/007 ─┬─ T1
       └─ T2
B/007 ─── T1
(A, 007, T1) × 2  ✗`},
  sourceIds:['design-constraints','design-rules','design-primer','design-fk-match'],
  taskIds:[designTaskIds[2],designTaskIds[3]],question:designQuick[2]
 },
 {
  id:'design-domains',title:t("Тип выбирают по смыслу", "Типті мағынасына қарай таңдау", "Choose types by meaning"),
  goal:t("Сохранить ведущие нули, момент события и точность суммы.",
   "Бастапқы нөлдерді, оқиға сәтін және сома дәлдігін сақта.",
   "Preserve leading zeros, instants and exact amounts."),
  theory:paragraphs(
   t("Домен задаёт допустимые значения атрибута. Тип данных определяет представление и операции; не все правила домена следуют из типа.",
    "Домен атрибуттың рұқсат етілген мәндерін анықтайды. Дерек типі мәннің берілуін және амалдарды белгілейді, бірақ доменнің барлық талабын қамтымайды.",
    "A domain sets the allowed values for an attribute. A data type provides a representation and operations; some domain rules require more than the type."),
   t("Для условных цен с двумя знаками подходят целые сотые или numeric с подходящим диапазоном. numeric(8,2) округлит 1.239 до 1.24. Если лишние знаки запрещены, отсекай их до округления.",
    "Екі ондық таңбалы шартты бағаны бүтін жүздікпен немесе ауқымы сәйкес numeric типімен сақтауға болады. numeric(8,2) 1.239 мәнін 1.24-ке дөңгелектейді. Артық таңбаға тыйым салынса, оны дөңгелектеуге дейін тексер.",
    "For two-place toy prices, use integer hundredths or numeric with adequate range. numeric(8,2) rounds 1.239 to 1.24. If extra places are forbidden, reject them before rounding.")
  ),
  plain:t("По номеру 007 не считают сдачу. А для точной суммы важно отличать 1,01 от 1,00. Спроси, что нужно сохранить и что с этим будут делать.",
   "007 нөмірімен есеп жүргізбейсің. Ал нақты сома үшін 1,01 мен 1,00 айырмасы маңызды. Нені сақтау және онымен не істеу керегін анықта.",
   "You don’t make change with ticket number 007. For an exact amount, 1.01 must differ from 1.00. Ask what must survive and what operations are needed."),
  mistake:t("Число 7 не хранит способ написания «007». Без правила вывода человек увидит другой формат. А ограничение длины в три символа само по себе не отсеет 7X7.",
   "7 саны «007» жазылуын сақтамайды. Көрсету пішімі болмаса, адам басқа нұсқаны көреді. Үш таңбамен шектеу 7X7 мәнін өткізеді.",
   "A number stores 7, not the spelling “007”. Without formatting, the user sees a different code. A three-character limit by itself also admits 7X7."),
  example:{diagram:true,description:t("Для 007 подойдут text с проверкой трёх цифр или целое число 0–999 с обязательным форматированием. Момент подачи — timestamptz: 10:00+05 и 05:00+00 в один день совпадают; исходный пояс отдельно не сохраняется.",
   "007 үшін үш цифрды тексеретін text немесе үш таңбамен көрсетілетін 0–999 бүтін саны жарайды. Өтінім берілген сәтке timestamptz сай: бір күндегі 10:00+05 пен 05:00+00 бір сәтті білдіреді. Бастапқы уақыт белдеуі бөлек сақталмайды.",
   "For 007, use text checked for three digits or an integer in 0–999 with three-digit formatting. For the instant of submission use timestamptz: 10:00+05 and 05:00+00 on the same date coincide. The original time zone is not retained."),
   code:`007  ✓    7X7  ✗
2026-03-15 10:00+05
= 2026-03-15 05:00+00
numeric(8,2): 1.239 → 1.24`},
  sourceIds:['design-characters','design-numeric','design-time'],
  taskIds:[]
 },
 {
  id:'design-integrity',title:t("Что гарантирует ограничение", "Шектеу нені қамтамасыз етеді?", "What a constraint actually guarantees"),
  goal:t("Выбрать отдельную проверку для каждого запрета.",
   "Әр тыйымға сай шектеу таңда.",
   "Match each prohibited case to a constraint."),
  theory:paragraphs(
   t("NOT NULL требует значения. CHECK отклоняет ложное условие, но пропускает неизвестный результат. FK проверяет ссылку, а UNIQUE — отсутствие повторов по заданной комбинации. По умолчанию для UNIQUE два NULL не считаются равными.",
    "NOT NULL мәнді міндеттейді. CHECK жалған шартты қабылдамайды, бірақ нәтижесі белгісіз шартты өткізеді. FK сілтемені, UNIQUE көрсетілген тіркестің қайталанбауын тексереді. Әдепкіде UNIQUE екі NULL мәнін тең деп санамайды.",
    "NOT NULL requires a value. CHECK rejects false, but accepts an unknown result. FK validates a reference and UNIQUE guards the chosen combination against repetition. By default UNIQUE does not treat two NULLs as equal."),
   t("Каждой заявке нужны существующие отделение и клиент: обе ссылки обязательны. Момент подачи тоже обязателен. Допустимые состояния можно перечислить в CHECK или задать отдельный тип-перечисление ENUM из значений OPEN и CLOSED. DEFAULT может заполнить пропущенное поле, но не подменяет явно переданный NULL. NOT NULL отклонит его.",
    "Әр өтінімде бар бөлімше мен клиентке міндетті сілтеме және берілген сәті болуы керек. Жарамды күйлерді CHECK ішінде не OPEN және CLOSED мәндерінен тұратын жеке ENUM типімен беруге болады. Мән берілмесе, DEFAULT оны толтыра алады. Ал анық көрсетілген NULL мәнін ауыстырмайды, оны NOT NULL қабылдамайды.",
    "Every request needs required references to an existing branch and customer, plus a required submission time. Restrict states with a CHECK or define an enumerated type (ENUM) listing OPEN and CLOSED. DEFAULT can fill an omitted field but does not replace an explicit NULL. NOT NULL rejects that NULL."),
   t("В одной строке CHECK может сравнить два поля: например, left_id <> right_id для разных обязательных участников. Запрет повтора пары в других строках решает уже UNIQUE.",
    "CHECK бір жолдағы екі өрісті салыстыра алады. Мысалы, екі міндетті қатысушы әртүрлі болса, left_id <> right_id. Жұпты басқа жолда қайталатпау үшін UNIQUE керек.",
    "Within one row, CHECK can compare two fields: left_id <> right_id for two distinct required participants. Preventing the same pair across rows is a job for UNIQUE.")
  ),
  plain:t("«Состояние из списка» и «состояние указано» — два разных требования. Ссылка на клиента тоже может быть пустой, если не потребовать её явно.",
   "«Күй тізімде бар» және «күй көрсетілген» — екі бөлек талап. Клиентке сілтемені міндеттемесең, ол да бос қалуы мүмкін.",
   "“State is on this list” and “state has been supplied” are separate requirements. A customer reference can also be absent unless you require it."),
  mistake:t("Есть только отделения A и B. Для новой заявки X/009 проверка NOT NULL пройдёт, а FK на отделение отвергнет X.",
   "Тек A мен B бөлімшелері бар. Жаңа X/009 өтінімінде NOT NULL орындалады, ал бөлімшеге FK белгісіз X мәнін қабылдамайды.",
   "Only branches A and B exist. X/009 passes NOT NULL for the branch but fails its branch FK."),
  example:{diagram:true,description:t("Проверка state IN ('OPEN','CLOSED') не отвергнет NULL без NOT NULL. Для обязательного владельца нужны и NOT NULL, и FK. Правило «другой заявки с такой же парой нет» проверяют по нескольким строкам: один CHECK строки для этого не годится.",
   "NOT NULL болмаса, state IN ('OPEN','CLOSED') тексеруі NULL мәнін өткізеді. Иесі міндетті болса, NOT NULL және FK екеуі де керек. Бірдей жұптың қайталанбауы бірнеше жолға қатысты: бір жолдың CHECK шарты жеткіліксіз.",
   "Checking state IN ('OPEN','CLOSED') alone will not reject NULL. Require NOT NULL and an FK for the owner. “No other request has this pair” spans rows; a row CHECK is not enough."),
   code:`state: NOT NULL, DEFAULT 'OPEN'
       CHECK (state IN ('OPEN','CLOSED'))

DEFAULT → OPEN
NULL    ✗
PENDING ✗`},
  sourceIds:['design-constraints','design-default','design-primer','design-enum'],
  taskIds:[designTaskIds[4],designTaskIds[5]],question:designQuick[3]
 },
 {
  id:'design-verify',title:t("Защита модели на примерах", "Модельді мысалмен негіздеу", "Defend a model with examples"),
  goal:t("Проверить, что отчёт считает именно заявки. Затем выбрать самостоятельный проект.",
   "Есептің дәл өтінімдерді санайтынын тексер. Соңынан жеке жобаны таңда.",
   "Check that the report really counts requests, then choose an independent project."),
  theory:paragraphs(
   t("Логическая модель задаёт факты, ключи, связи и ограничения. Физический проект определяет хранение и пути доступа к данным. Проверка модели сопоставляет каждому требованию наблюдаемый результат.",
    "Логикалық модель фактілерді, кілттерді, байланыстар мен шектеулерді анықтайды. Физикалық жоба деректердің сақталуын және оларға қатынау жолдарын белгілейді. Әр талапты тексергенде нақты нәтиже күтеміз.",
    "A logical model defines facts, keys, relationships and rules. Physical design concerns storage and access paths. Reviewing a model means tying each requirement to an observable outcome."),
   t("Сформулируй вопрос отчёта до соединения таблиц. Для подсчёта заявок клиента темы не нужны: две темы дадут две строки для одной заявки. Если темы нужны для отбора, вернись к одной строке на полный ключ заявки перед подсчётом. Не теряй и заявки без тем, если они входят в отчёт.",
    "Кестелерді біріктірмей тұрып есептің сұрағын анықта. Клиенттің өтінімдерін санауға тақырыптар керек емес: екі тақырып бір өтінімге екі жол береді. Іріктеу үшін тақырып керек болса, санауға дейін өтінімнің толық кілті бойынша бір жолдан қалдыр. Есепке кіретін тақырыпсыз өтінімдер де жоғалмасын.",
    "Define the report before joining tables. Counting requests needs no topics: two topics yield two rows for one request. If topics are needed to filter, reduce the result to one row per full request key before counting. Retain topicless requests if the report includes them.")
  ),
  plain:paragraphs(
   t("Не начинай с ускорения поиска. Сначала попробуй сломать правило, затем убедись, что схема не мешает похожему, но допустимому случаю.",
    "Іздеуді жеделдетуге асықпа. Алдымен ережені бұзып көр, кейін соған ұқсас, бірақ жарамды жағдайдың өтетініне көз жеткіз.",
    "Don’t start by making searches fast. Try to break a rule first, then check a similar but valid case still works."),
   t("Пусть у Даны два чека, а в каждом по три покупки. Список покупок содержит шесть строк, но чеков по-прежнему два.",
    "Данада екі түбіртек бар, әрқайсысында үш тауардан. Тауар тізімінде алты жол, ал түбіртек саны әлі де екеу.",
    "Dana has two receipts with three items on each. The item list has six rows, but there are still just two receipts.")
  ),
  mistake:t("После LEFT JOIN строка клиента без заявок всё равно остаётся. Поэтому COUNT(*) покажет 1. Считай непустые ключи заявок после устранения повторов, группируй по id клиента, а не по имени.",
   "LEFT JOIN өтінімі жоқ клиенттің де жолын қалдырады. Сондықтан COUNT(*) 1 деген санды береді. Қайталанатын жолдарды алып тастаған соң өтінім кілтінің бос емес мәндерін сана. Атымен емес, клиенттің id мәнімен топта.",
   "A LEFT JOIN keeps a row even for a customer without requests. COUNT(*) then returns 1. Count non-null request keys after removing duplicates. Group by customer id, not name."),
  example:{diagram:true,title:t("Отчёт по заявкам", "Өтінімдер есебі", "A request report"),
   description:t("Пусть у C1 есть A/007, а у C2 нет заявок. Добавь мысленно A/008 для C1. Отчёт по всем клиентам должен вернуть C1 → 2, C2 → 0. Если пропал C2, проверь способ объединения, прежде чем менять схему. Способ ускорить поиск по клиенту — отдельное решение.",
    "C1 клиентінде A/007 бар, C2 клиентінде өтінім жоқ. C1 үшін A/008 өтінімін ойша қос. Барлық клиент бойынша есепте C1 → 2, C2 → 0 шығуы керек. C2 жоғалса, сұлбаны өзгертпей тұрып кестелердің қалай біріктірілгенін тексер. Клиент бойынша іздеуді жеделдету — бөлек шешім.",
    "C1 starts with A/007 and C2 has no requests. Imagine adding A/008 for C1. A report for all customers should give C1 → 2, C2 → 0. If C2 vanishes, check how records were joined before changing the schema. Speeding up customer searches is a separate decision."),
   code:`C1  A/007, A/008  → 2
C2              —  → 0`},
  sourceIds:['design-process','design-model','design-designing','design-aggregate','design-join'],
  taskIds:[designTaskIds[6]]
 },
];
