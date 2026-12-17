import {t,literal,designTaskIds} from './design-data.mjs';

const field=(id,label,explain,options)=>({id,label,explain,options:options.map(([id,label])=>({id,label}))});
const task=(i,stage,title,prompt,diagram,fields,solutions)=>({
 id:designTaskIds[i],kind:'schema',stage,independent:stage==='capstone',title,prompt,diagram,fields,solutions
});

export const designTasks=[
 task(0,'A',t("A1. Кому принадлежит факт?", "A1. Дерек кімге тиесілі?", "A1. Who owns the fact?"),
  t("У клиента может быть много заявок или ни одной. Распредели имя, время подачи, текущее состояние, число открытых заявок между клиентом, заявкой и вычисляемым результатом.",
   "Клиентте бірнеше өтінім болуы немесе мүлде болмауы мүмкін. Аты, берілген уақыты, қазіргі күйі және ашық өтінім санын клиент, өтінім және есептелетін нәтиже арасында бөл.",
   "A customer may file several requests or none. Place the name, submission time, current state and open count under customer, request or derived result."),
  `C1  Aliya  →  A/007  10:00+05  OPEN
C2  Aliya  →  —`,[
  field('name',t("Текущее имя клиента", "Клиенттің қазіргі аты", "Current customer name"),
   t("Даже у C2 без заявок есть имя. Одно имя не отличает C2 от C1.",
    "C2 клиентінің өтінімі болмаса да, аты бар. Атынан C2 мен C1-ді ажырата алмайсың.",
    "C2 has a name without a request. The name alone does not distinguish C2 from C1."), [
   ['request',t("Заявка", "Өтінім", "Request")],
   ['customer',t("Клиент", "Клиент", "Customer")],
   ['derived',t("Вычисляемое значение", "Есептелетін мән", "Derived result")]
  ]),
  field('time',t("Момент подачи", "Берілген сәті", "Submission instant"),
   t("Один клиент может обратиться в 10:00 и снова в 11:00. У каждого обращения своё время.",
    "Бір клиент 10:00-де, кейін 11:00-де өтінім бере алады. Әр өтінімнің уақыты бөлек.",
    "The same customer can file at 10:00 and again at 11:00. Each request has its own time."), [
   ['request',t("Заявка", "Өтінім", "Request")],
   ['customer',t("Клиент", "Клиент", "Customer")],
   ['derived',t("Вычисляемое значение", "Есептелетін мән", "Derived result")]
  ]),
  field('state',t("Состояние обращения", "Өтінімнің күйі", "State of the request"),
   t("Открытая и закрытая заявки могут принадлежать одному клиенту одновременно.",
    "Бір клиентте бір мезетте ашық та, жабық та өтінім болуы мүмкін.",
    "One customer can have both open and closed requests."), [
   ['request',t("Заявка", "Өтінім", "Request")],
   ['customer',t("Клиент", "Клиент", "Customer")],
   ['derived',t("Вычисляемое значение", "Есептелетін мән", "Derived result")]
  ]),
  field('count',t("Число открытых заявок клиента", "Клиенттің ашық өтінім саны", "Open count per customer"),
   t("Считай заявки в состоянии OPEN для каждого клиента. После закрытия A/007 число изменится, у C2 оно уже равно 0.",
    "Әр клиенттің OPEN күйіндегі өтінімдерін сана. A/007 жабылғанда саны өзгереді, C2 үшін қазірдің өзінде 0.",
    "Count OPEN requests per customer. Closing A/007 changes the result, while C2 already has zero."), [
   ['request',t("Заявка", "Өтінім", "Request")],
   ['customer',t("Клиент", "Клиент", "Customer")],
   ['derived',t("Вычисляемое значение", "Есептелетін мән", "Derived result")]
  ])
 ],[
  {"name":"customer","time":"request","state":"request","count":"derived"}
 ]),
 task(1,'A',t("A2. Какое обращение примут?", "A2. Қай өтінім қабылданады?", "A2. Which requests are valid?"),
  t("Отделения A и B обслуживают C1 и C2. Принимаются только зарегистрированные клиенты. Номер уникален в пределах отделения. В начале есть лишь A/007 у C1. Оцени каждую новую заявку независимо: время и состояние верны.",
   "A және B бөлімшелерінде C1 мен C2 клиенттеріне қызмет көрсетіледі. Тек тіркелген клиент өтінім бере алады. Нөмір бөлімше ішінде бірегей. Басында тек C1 клиентінің A/007 өтінімі бар. Әр жағдайды бөлек бағала. Уақыт пен күй дұрыс.",
   "Branches A and B serve registered customers C1 and C2 only. Request numbers are unique within a branch. The only initial request is C1’s A/007. Evaluate each proposal independently. Time and state are valid."),
  `Branch:   A, B
Customer: C1, C2
Request:  A/007 → C1`,[
  field('same',literal("A/007 → C2"),
   t("Смена клиента не освобождает занятый в A номер.",
    "Клиенттің ауысуы A бөлімшесіндегі нөмірді босатпайды.",
    "Changing the customer does not free a number taken in A."), [
   ['yes',t("Да", "Иә", "Yes")],
   ['no',t("Нет", "Жоқ", "No")]
  ]),
  field('free',literal("A/008 → C1"),
   t("В A номер 008 свободен. Ограничения на одну заявку для клиента нет.",
    "A бөлімшесінде 008 бос. Бір клиентке бір ғана өтінім деген шектеу жоқ.",
    "008 is free in A. There is no one-request limit for C1."), [
   ['yes',t("Да", "Иә", "Yes")],
   ['no',t("Нет", "Жоқ", "No")]
  ]),
  field('other',literal("B/007 → C2"),
   t("В B номер 007 ещё не выдавали.", "B бөлімшесінде 007 нөмірі әлі берілген жоқ.", "Branch B has not issued 007."), [
   ['yes',t("Да", "Иә", "Yes")],
   ['no',t("Нет", "Жоқ", "No")]
  ]),
  field('unknown',literal("B/008 → C9"),
   t("Номер свободен, но клиента C9 нет в списке.",
    "Нөмір бос, бірақ C9 клиенті тізімде жоқ.",
    "The number is free, but C9 is not registered."), [
   ['yes',t("Да", "Иә", "Yes")],
   ['no',t("Нет", "Жоқ", "No")]
  ])
 ],[
  {"same":"no","free":"yes","other":"yes","unknown":"no"}
 ]),
 task(2,'B',t("B1. Одна связь, две стороны", "B1. Бір байланыстың екі жағы", "B1. Two sides of a relationship"),
  t("Нарисуй две связи через назначение темы. Заявка может иметь несколько разных тем или ни одной. Тема может пока не использоваться или встречаться в разных заявках. Номер уникален внутри отделения. Укажи минимумы и максимумы. Как запретить повтор назначения, не потеряв эти возможности?",
   "Тақырыпты тіркеу жазбасы арқылы екі байланыс сыз. Өтінімнің тақырыбы болмауы да, бірнеше түрлі тақырыбы болуы да мүмкін. Бір тақырып еш жерде кездеспеуі немесе әртүрлі өтінімде қолданылуы мүмкін. Нөмір бөлімше ішінде бірегей. Ең аз және ең көп санды көрсет. Осы мүмкіндіктерді сақтап, тақырыптың бір өтінімде қайталануына қалай тыйым саласың?",
   "Draw two relationships through a topic assignment. A request may have no topics or many distinct ones. A topic can be unused or shared across requests. Numbers are unique within branches. Mark the minimum and maximum at each end. How can you prevent a repeat without losing these possibilities?"),
  `Request  (branch, no)
    ↕
Assignment (branch, no, topic)
    ↕
Topic (topic)`,[
  field('per-request',t("Назначений у одной заявки", "Бір өтінімдегі тақырып саны", "Assignments per request"),
   t("Новая заявка бывает без тем, позже ей можно назначить T1 и T2.",
    "Жаңа өтінімде тақырып болмауы мүмкін. Кейін оған T1 мен T2 тіркей аласың.",
    "A request may start with no topics and later receive both T1 and T2."), [
   ['one',literal("1..1")],
   ['many',literal("0..*")],
   ['some',literal("1..*")]
  ]),
  field('per-topic',t("Назначений у одной темы", "Бір тақырып тіркелген өтінім саны", "Assignments per topic"),
   t("У новой темы пока нет назначений. Потом её можно прикрепить к A/007 и B/007.",
    "Жаңа тақырып еш жерде қолданылмаған. Кейін оны A/007 мен B/007 өтінімдеріне тіркеуге болады.",
    "A new topic can have no assignments. Later it can apply to both A/007 and B/007."), [
   ['one',literal("1..1")],
   ['many',literal("0..*")],
   ['some',literal("1..*")]
  ]),
  field('endpoints',t("Куда ссылается назначение?", "Тіркеу жазбасы неге сілтейді?", "What does an assignment reference?"),
   t("Каждому назначению нужны одна существующая заявка и одна тема. Значения A и 007 по отдельности не доказывают, что существует пара (A,007).",
    "Тіркеу жазбасы бар бір өтінімге және бір тақырыпқа сілтейді. A мен 007 бөлек кездессе, бұл (A,007) жұбы бар деген сөз емес.",
    "Each assignment needs one existing request and one existing topic. Finding A and 007 separately does not prove the pair (A,007) exists."), [
   ['separate',t("branch и no порознь + FK темы", "branch пен no бөлек + тақырып FK", "Separate branch and no checks + topic FK")],
   ['both',literal("FK(branch, no) + FK(topic)")],
   ['no-topic',t("Только FK(branch, no)", "Тек FK(branch, no)", "Only FK(branch, no)")]
  ]),
  field('identity',t("Что защищает полную тройку? Выбери один вариант.",
    "Толық үштікті не қорғайды? Бір нұсқаны таңда.",
    "What protects the full triple? Choose one."),
   t("Годятся PK на тройке или UNIQUE на ней с NOT NULL каждого поля. Иначе (A, NULL, T1) может обойти составную ссылку. Один id не защитит от повтора.",
    "Үштікке PK не үштікке UNIQUE және әр өріске NOT NULL жарайды. Әйтпесе (A, NULL, T1) құрама тексеруден өтіп кетуі мүмкін. id ғана қайталанудан қорғамайды.",
    "Use a triple PK or a triple UNIQUE with NOT NULL on each field. Otherwise (A, NULL, T1) can bypass the composite match. A separate id alone cannot prevent repeats."), [
   ['triple',literal("PK(branch, no, topic)")],
   ['nullable',t("Только UNIQUE, допускается NULL", "Тек UNIQUE, NULL рұқсат", "UNIQUE alone, NULL allowed")],
   ['id',t("Только PK(id)", "Тек PK(id)", "PK(id) only")],
   ['unique',literal("3 × NOT NULL + UNIQUE(branch, no, topic)")]
  ]),
  field('empty',t("Как представить заявку без тем?",
    "Тақырыпсыз өтінімді қалай көрсетесің?",
    "A request has no topics. What represents this?"),
   t("Заявка остаётся, а фактов назначения пока нет. Строка с пустой темой такого факта не описывает.",
    "Өтінім қалады, тіркелген тақырып жоқ. Бос тақырыпты жол нақты тіркеуді білдірмейді.",
    "The request exists, but no assignment has happened. A row with a missing topic would not describe an assignment."), [
   ['null',t("Одна строка с NULL", "NULL бар бір жол", "One assignment with NULL")],
   ['none',t("Ни одного назначения", "Ешбір тіркеу жоқ", "No assignment rows")],
   ['delete',t("Убрать заявку", "Өтінімді алып тастау", "Remove the request")]
  ])
 ],[
  {"per-request":"many","per-topic":"many","endpoints":"both","identity":"triple","empty":"none"},
  {"per-request":"many","per-topic":"many","endpoints":"both","identity":"unique","empty":"none"}
 ]),
 task(3,'B',t("B2. Два способа сослаться на B/007", "B2. B/007 өтініміне сілтеудің екі жолы", "B2. Two ways to reference B/007"),
  t("Один номер может повторяться в разных отделениях, но не внутри одного. Предложи два способа отличить заявки. Покажи, как в каждом случае сослаться именно на B/007, если A/007 уже существует.",
   "Нөмір әртүрлі бөлімшеде қайталана алады, бір бөлімше ішінде қайталанбайды. Өтінімдерді ажыратудың екі жолын ұсын. A/007 бар кезде әр нұсқада дәл B/007-ге қалай сілтеме жасайтыныңды көрсет.",
   "Numbers can repeat across branches, not within one branch. Offer two ways to identify requests. In each, show how to reference B/007 when A/007 also exists."),
  `branch  no   id
A       007  41
B       007  42
B       008  43`,[
  field('natural',t("Ссылка на ключ (branch, no)", "Кілті (branch, no) болғандағы сілтеме", "Reference to key (branch, no)"),
   t("В B больше одной заявки, и 007 есть в двух отделениях. Оба значения вместе выбирают ровно B/007.",
    "B бөлімшесінде бірнеше өтінім бар. 007 екі бөлімшеде де кездеседі. Тек толық жұп B/007 өтінімін ажыратады.",
    "B has several requests and 007 appears in two branches. The pair picks exactly B/007."), [
   ['number',literal("007")],
   ['pair',literal("(B, 007)")],
   ['branch',literal("B")]
  ]),
  field('surrogate',t("Ссылка на ключ id", "Кілті id болғандағы сілтеме", "Reference to key id"),
   t("Именно строка B/007 получила id 42. Значение 41 у A/007.",
    "B/007 жолының id мәні 42, ал A/007 жолынікі 41.",
    "B/007 has id 42. The value 41 refers to A/007."), [
   ['id',literal("42")],
   ['other',literal("41")],
   ['next',literal("43")]
  ]),
  field('guard',t("Что нужно помимо PK(id)?", "PK(id) кілтінен басқа не керек?", "What must accompany PK(id)?"),
   t("Добавление B/007 с новым id 44 нарушило бы правило. Запрети совпадение пары и отсутствие любой её части.",
    "Жаңа 44 нөмірлі id арқылы B/007 қосылса, ереже бұзылады. Жұптың қайталануына және бір бөлігінің болмауына тыйым сал.",
    "Adding B/007 with a fresh id of 44 would break the rule. Forbid both a repeated pair and a missing component."), [
   ['global',literal("UNIQUE(no)")],
   ['nullable',literal("UNIQUE(branch, no), NULL ✓")],
   ['required-pair',literal("2 × NOT NULL + UNIQUE(branch, no)")]
  ])
 ],[
  {"natural":"pair","surrogate":"id","guard":"required-pair"}
 ]),
 task(4,'B',t("B3. Проверь границы и NULL", "B3. Шектер мен NULL мәнін тексер", "B3. Boundaries and NULL"),
  t("У заявки обязательны существующее отделение, клиент, трёхзначный номер, момент подачи и состояние OPEN или CLOSED. Если допустимы несколько решений, выбери одно. Проверь неизвестное отделение X, клиента C9, явный NULL и пропуск поля с DEFAULT.",
   "Өтінімге бар бөлімше мен клиент, үш таңбалы нөмір, берілген сәт және OPEN не CLOSED күйі міндетті. Бірнеше жарамды шешім болса, біреуін таңда. Белгісіз X бөлімшесін, C9 клиентін, анық берілген NULL мәнін және DEFAULT бар өрісті бермеуді тексер.",
   "A request requires an existing branch and customer, a three-digit number, a submission instant, and state OPEN or CLOSED. If more than one design works, choose one. Test unknown branch X, customer C9, explicit NULL and an omitted field with a default."),
  `Branch: A, B    Customer: C1, C2
no: 007 / 7X7
2026-03-15 10:00+05
2026-03-15 05:00+00
state: OPEN / CLOSED
DEFAULT 'OPEN'`,[
  field('number',t("Номер: поле обязательное, показываем 007",
    "Нөмір міндетті, 007 түрінде көрінеді",
    "Required number displayed as 007"),
   t("Три проверенные цифры или целое 0–999 с показом в три позиции сохраняют формат. Одна длина пропустит 7X7.",
    "Үш цифрды тексер немесе 0–999 аралығындағы бүтін санды үш таңбамен көрсет. Ұзындық қана 7X7 мәнін өткізеді.",
    "Require exactly three digits, or store an integer from 0 through 999 with three-digit display. Length alone admits 7X7."), [
   ['length',literal("varchar(3)")],
   ['digits',t("text + ровно 3 цифры", "text + дәл 3 цифр", "text + exactly 3 digits")],
   ['integer',literal("integer 0–999 → 000…999")],
   ['raw',literal("integer → 7")]
  ]),
  field('parents',t("Отделение и клиент", "Бөлімше мен клиент", "Branch and customer"),
   t("Для обеих ссылок нужны NOT NULL против отсутствия и FK против несуществующих значений X и C9.",
    "Екі сілтемеге де NOT NULL керек. FK белгісіз X пен C9 мәндеріне жол бермейді.",
    "Both references need NOT NULL to reject missing values and FKs to reject nonexistent X and C9."), [
   ['required',t("Обоим FK и NOT NULL", "Екеуіне де FK және NOT NULL", "Both: FK and NOT NULL")],
   ['fk',t("Обоим только FK", "Екеуіне де тек FK", "Both: FK alone")],
   ['missing-branch',t("Только клиенту FK и NOT NULL", "Клиентке ғана FK және NOT NULL", "Only customer: FK and NOT NULL")],
   ['present',t("Обоим только NOT NULL", "Екеуіне де тек NOT NULL", "Both: NOT NULL alone")]
  ]),
  field('instant',t("Момент подачи с учётом смещения", "Ығысуды ескеретін өтінім сәті", "Submission instant with input offsets"),
   t("Дата без времени теряет часы. timestamptz хранит момент, а NOT NULL исключает отсутствие времени.",
    "Жай күн сағатты сақтамайды. timestamptz нақты сәтті сақтайды, NOT NULL оны міндеттейді.",
    "A date loses the time. timestamptz stores the instant, and NOT NULL rules out a missing time."), [
   ['nullable',literal("timestamptz, NULL ✓")],
   ['day',literal("date NOT NULL")],
   ['required',literal("timestamptz NOT NULL")]
  ]),
  field('offsets',t("Сравни два момента на схеме", "Сұлбадағы екі сәтті салыстыр", "Compare the two times shown"),
   t("От 10:00 при смещении +05 вычти пять часов. В UTC будет 05:00 в тот же день.",
    "10:00 уақытынан +05 ығысуын шегер. Сол күннің UTC бойынша 05:00 уақыты шығады.",
    "Subtract five hours from 10:00 at +05. That is 05:00 UTC on the same date."), [
   ['same',t("Совпадают", "Бір сәт", "Same instant")],
   ['different',t("Отличаются на 5 часов", "5 сағат айырмасы бар", "Five hours apart")]
  ]),
  field('state',t("Состояние с заданным списком", "Күйдің рұқсат етілген тізімі", "State restricted to the given list"),
   t("Годятся текст с CHECK или тип-перечисление ENUM из этих двух значений. В обоих случаях нужен NOT NULL. DEFAULT не запрещает другие состояния.",
    "CHECK бар мәтін не осы екі мәннен тұратын ENUM типі жарайды. Екеуіне де NOT NULL керек. DEFAULT басқа күйлерге тыйым салмайды.",
    "Use text with a CHECK or an ENUM type listing the two states. Both need NOT NULL. A default does not restrict other states."), [
   ['checked',literal("NOT NULL + CHECK (state IN ('OPEN','CLOSED'))")],
   ['open',literal("text NOT NULL")],
   ['enum',literal("NOT NULL + ENUM ('OPEN','CLOSED')")],
   ['nullable',literal("CHECK (state IN ('OPEN','CLOSED')), NULL ✓")]
  ]),
  field('explicit',t("Явный NULL для state при NOT NULL и DEFAULT",
    "NOT NULL және DEFAULT бар state үшін анық NULL",
    "Explicit NULL for state with NOT NULL and DEFAULT"),
   t("Пропущенное поле получит OPEN. Явный NULL отклоняется, потому что NOT NULL остаётся в силе.",
    "Өріс берілмесе, OPEN жазылады. NULL анық берілсе, NOT NULL оны өткізбейді.",
    "Omitting the field supplies OPEN. An explicit NULL violates NOT NULL instead."), [
   ['default',t("Запишется OPEN", "OPEN жазылады", "Store OPEN")],
   ['reject',t("Отказ", "Қабылданбайды", "Reject")],
   ['empty',t("Запишется NULL", "NULL жазылады", "Store NULL")]
  ])
 ],[
  {"number":"digits","parents":"required","instant":"required","offsets":"same","state":"checked","explicit":"reject"},
  {"number":"digits","parents":"required","instant":"required","offsets":"same","state":"enum","explicit":"reject"},
  {"number":"integer","parents":"required","instant":"required","offsets":"same","state":"checked","explicit":"reject"},
  {"number":"integer","parents":"required","instant":"required","offsets":"same","state":"enum","explicit":"reject"}
 ]),
 task(5,'debug',t("C1. Исправь четыре ошибки", "C1. Төрт қатені түзет", "C1. Repair four broken rules"),
  t("Номер должен быть уникален лишь в отделении. В чужой схеме номер уникален по всему банку, владелец проверяется только FK, состояние — только проверкой списка, у назначения темы есть лишь уникальный id и две обязательные ссылки. Найди четыре ошибочных решения схемы и исправь их. У каждой заявки должен быть клиент и состояние OPEN или CLOSED. Одинаковая тема в заявке не повторяется.",
   "Нөмір тек бөлімше ішінде бірегей болуы керек. Басқа сұлбада нөмір бүкіл банк бойынша бірегей, иесін тек FK, күйін тек тізім шарты тексереді. Тақырыпты тағайындауда тек бірегей id және екі міндетті сілтеме бар. Төрт қате шешімді тауып, түзет. Әр өтінімнің клиенті мен OPEN не CLOSED күйі болуы тиіс. Бір өтінімде бір тақырып қайталанбайды.",
   "A number need only be unique in its branch. A draft makes the number globally unique, checks the owner only by FK and the state only by list membership. An assignment has a unique id and two required references only. Find and repair four bad decisions. Each request must have a customer and state OPEN or CLOSED. A topic cannot repeat on a request."),
  `Request: id [PK], no [NOT NULL, UNIQUE]
branch [FK, NOT NULL], customer [FK]
submitted_at [NOT NULL]
state [CHECK: OPEN / CLOSED]
Assignment: id [PK]
request_id [FK, NOT NULL]
topic_id [FK, NOT NULL]`,[
  field('scope',t("Вместо UNIQUE(no)", "UNIQUE(no) орнына", "Replace UNIQUE(no) with"),
   t("Номер обязателен, но B/007 не повторяет A/007. Нужна уникальность пары, а не номера по всему банку.",
    "Нөмір міндетті, бірақ B/007 мен A/007 екі бөлек өтінім. Тек жұп бірегей болуы керек.",
    "B/007 does not duplicate A/007. Protect the pair, not the number across all branches."), [
   ['one',literal("UNIQUE(branch)")],
   ['branch',literal("UNIQUE(branch, no)")],
   ['weak',literal("UNIQUE(id, no)")]
  ]),
  field('owner',t("Клиент заявки", "Өтінімнің иесі", "Request owner"),
   t("Сам по себе FK допускает NULL. Одно NOT NULL пропустит неизвестного клиента C9.",
    "Жалғыз FK NULL мәнін өткізеді. Тек NOT NULL болса, белгісіз C9 өтеді.",
    "FK alone allows NULL. NOT NULL alone accepts unknown C9."), [
   ['mandatory',literal("NOT NULL + FK")],
   ['same',literal("FK")],
   ['missing',literal("NOT NULL")]
  ]),
  field('state',t("Состояние заявки", "Өтінім күйі", "Request state"),
   t("PENDING не входит в список, а NULL даёт UNKNOWN. Проверь и наличие, и список.",
    "PENDING тізімде жоқ, ал NULL нәтижесі UNKNOWN. Мәннің барын да, тізімге кіретінін де тексер.",
    "PENDING is outside the list. NULL makes the check unknown. Require both presence and membership."), [
   ['same',literal("CHECK")],
   ['default',literal("CHECK + DEFAULT")],
   ['mandatory',literal("CHECK + NOT NULL")]
  ]),
  field('assignment',t("Что добавить к назначению темы?", "Тақырыпты тіркеуге не қосу керек?", "What should be added to an assignment?"),
   t("Новый id позволяет повторно назначить ту же тему той же заявке. Уникальность пары закрывает этот случай и не мешает добавить другую тему.",
    "Жаңа id арқылы сол өтінімге бір тақырыпты қайта тіркеуге болады. Жұптың бірегейлігі бұған тыйым салады, басқа тақырыпқа кедергі емес.",
    "A new id lets the same request repeat a topic. Protecting the pair blocks the repeat but permits a different topic."), [
   ['single',literal("UNIQUE(request_id)")],
   ['pair',literal("UNIQUE(request_id, topic_id)")],
   ['shared',literal("UNIQUE(topic_id)")],
   ['weak',literal("UNIQUE(id, topic_id)")]
  ])
 ],[
  {"scope":"branch","owner":"mandatory","state":"mandatory","assignment":"pair"}
 ]),
 task(6,'capstone',t("C2. Сколько заявок открыто?", "C2. Неше өтінім ашық?", "C2. How many requests are open?"),
  t("У двух клиентов одно имя. У C1 одна открытая заявка с двумя темами и одна закрытая без тем. У C2 нет заявок. Каков отчёт по открытым заявкам для всех клиентов и почему соединение всех таблиц может его исказить? Выбери способ, который сработает и при совпадении номеров в разных отделениях, и для заявок без тем.",
   "Екі клиенттің аты бірдей. C1 клиентінде екі тақырыпты бір ашық өтінім және тақырыпсыз бір жабық өтінім бар. C2 клиентінде өтінім жоқ. Барлық клиенттің ашық өтінімдері бойынша нәтиже қандай? Барлық кестені біріктіру оны қалай бұрмалайды? Әртүрлі бөлімшедегі нөмірлер бірдей болса да, тақырыбы жоқ өтінімдер болса да дұрыс істейтін әдіс таңда.",
   "Both customers have the same name. C1 has one open request with two topics and one closed request without topics. C2 has no requests. What is the open count for every customer? Why might joining everything distort it? Choose a method that also works when numbers recur in different branches and when open requests have no topics."),
  `C1  Aliya  A/007  OPEN    T1, T2
           A/008  CLOSED  —
C2  Aliya  —
Request key: (branch, no)`,[
  field('totals',t("Итог для C1 и C2", "C1 және C2 нәтижесі", "Counts for C1 and C2"),
   t("A/007 открыта и считается один раз независимо от числа тем. A/008 закрыта, у C2 нет заявок.",
    "A/007 ашық, тақырып санына қарамастан бір рет саналады. A/008 жабық, C2 клиентінде өтінім жоқ.",
    "A/007 is open and counts once regardless of topics. A/008 is closed and C2 has no requests."), [
   ['double',literal("C1: 2 · C2: 0")],
   ['one-zero',literal("C1: 1 · C2: 0")],
   ['lost',literal("C1: 1 · C2: —")],
   ['placeholder',literal("C1: 1 · C2: 1")]
  ]),
  field('group',t("Как различить клиентов?", "Клиенттерді қалай ажыратамыз?", "How do we distinguish customers?"),
   t("Группируй по идентификатору клиента. Имя Aliya объединит C1 и C2, номер заявки может повторяться между отделениями.",
    "Клиенттің идентификаторымен топта. Aliya аты C1 мен C2-ні біріктіреді, ал өтінім нөмірі әр бөлімшеде қайталануы мүмкін.",
    "Group by customer ID. Aliya merges C1 and C2, and a request number can recur at another branch."), [
   ['name',literal("Customer.name")],
   ['number',literal("Request.no")],
   ['id',literal("Customer.id")]
  ]),
  field('include',t("Какие строки оставить?", "Қай жолдар қалуы керек?", "Which rows must remain?"),
   t("Сохрани всех клиентов. Отбери OPEN до LEFT JOIN или в условии ON: проверка состояния через WHERE после соединения уберёт строку C2.",
    "Барлық клиентті сақта. OPEN шартын LEFT JOIN алдында не ON ішінде қолдан. Біріктіргеннен кейінгі WHERE шарты C2 жолын алып тастайды.",
    "Keep all customers. Filter for OPEN before the LEFT JOIN or in ON. Filtering by that state in WHERE afterwards removes C2."), [
   ['all',t("Все клиенты, включая тех, у кого 0", "Барлық клиент, саны 0 болса да", "All customers, including zeros")],
   ['matched',t("Только с открытыми заявками", "Тек ашық өтінімі барлар", "Only customers with open requests")],
   ['tagged',t("Только с темами", "Тек тақырыбы барлар", "Only customers with topics")]
  ]),
  field('method',t("Выбери один надёжный способ подсчёта",
    "Санаудың бір сенімді тәсілін таңда",
    "Choose one reliable counting method"),
   t("Не присоединяй темы: после LEFT JOIN с открытыми заявками считай непустые номера. Либо сначала оставь одну строку на полный ключ (branch, no), не теряя заявок без тем. Ещё вариант: заранее подсчитать открытые заявки по клиенту, а отсутствующую группу заменить нулём. Подсчёт непустых ключей после размножения строк всё равно дал бы 2.",
    "Тақырыптарды қоспай, ашық өтінімдермен LEFT JOIN жасаған соң бос емес нөмірлерді сана. Немесе тақырыпсыз өтінімдерді сақтап, толық (branch, no) кілтіне бір жолдан қалдыр. Тағы бір жолы: ашық өтінімдерді клиент бойынша алдын ала санап, тобы жоқ адамға нөл қою. Тақырыптар жолды көбейткеннен кейін бос емес кілттерді санау бәрібір 2 береді.",
    "Skip topics and count non-null numbers after a LEFT JOIN to open requests. Or reduce to one row per full (branch, no) key, keeping requests without topics. Another option is to pre-count open requests per customer, using zero for missing groups. Counting non-null keys after topics multiply the rows would still yield 2."), [
   ['topics',t("Все непустые номера после связи с темами",
    "Тақырыпты қосқан соң бос емес нөмірлер",
    "Every non-null no after joining topics")],
   ['requests',t("Без тем: COUNT(Request.no) после LEFT JOIN",
    "Тақырыпсыз: LEFT JOIN соң COUNT(Request.no)",
    "No topics: COUNT(Request.no) after LEFT JOIN")],
   ['number',t("Только разные no, без отделения", "Бөлімшесіз, тек әртүрлі no", "Distinct no values alone, ignoring branch")],
   ['deduplicate',t("Сначала по одной строке на заявку", "Әуелі әр өтінімге бір жол", "First keep one row per full request key")],
   ['precount',t("До связи с темами: подсчёт по клиенту, иначе 0",
    "Тақырыпқа дейін клиент бойынша санау, болмаса 0",
    "Pre-count per customer without topics; else 0")],
   ['all',t("COUNT(*) после LEFT JOIN", "LEFT JOIN соң COUNT(*)", "COUNT(*) after LEFT JOIN")]
  ])
 ],[
  {"totals":"one-zero","group":"id","include":"all","method":"requests"},
  {"totals":"one-zero","group":"id","include":"all","method":"deduplicate"},
  {"totals":"one-zero","group":"id","include":"all","method":"precount"}
 ]),
];
