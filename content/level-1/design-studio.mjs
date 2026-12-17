import {t,paragraphs} from './design-data.mjs';

// Local reflection, never a grading contract or an extra completion gate.
// Keep the post-attempt comparison out of lesson text and all task prompts.
export const designStudio={
 lessonId:'design-verify',optional:true,graded:false,
 title:t("Самостоятельная работа по выбору", "Өз бетіңше орындауға арналған жобалар", "Optional independent projects"),
 instructions:paragraphs(
  t("Выбери один проект. Работай на бумаге или в заметках. Сайт не оценивает проект, он не влияет на зачёт.",
   "Бір жобаны таңда. Қағазға не өз жазбаңа орында. Сайт жобаны бағаламайды, ол модуль нәтижесіне әсер етпейді.",
   "Choose one project. Work on paper or in your own notes. The site does not grade it and it does not affect completion."),
  t("Начни с чистого листа. Сам выбери сущности, поля, типы, ключи и связи. Нарисуй ER-диаграмму или опиши связи в обе стороны. Обоснуй ограничения примерами, объясни один компромисс и укажи, что не проверяется одной строкой.",
   "Бос парақтан баста. Нысандарды, өрістерді, типтерді, кілттер мен байланыстарды өзің таңда. ER-диаграмма сыз немесе байланыстарды екі бағытта сипатта. Шектеулерді мысалдармен негізде, бір шешімнің артықшылығы мен кемшілігін түсіндір. Бір жолды тексеру қай жерде жеткіліксіз екенін айт.",
   "Start from a blank page. Choose entities, fields, types, keys and relationships. Draw an ER diagram or describe both directions. Support rules with examples, explain one trade-off and identify what a single row cannot verify.")
 ),
 projects:[
  {id:'pg-design-studio-library',title:t("Библиотека", "Кітапхана", "Library"),
   brief:t("У книги может быть несколько авторов, у автора — несколько книг. Одинаковые названия допустимы. Библиотека выдаёт конкретный экземпляр одному читателю за раз. После возврата его можно выдать снова. Нужно видеть историю и число свободных экземпляров.",
    "Кітаптың бірнеше авторы, автордың бірнеше кітабы болуы мүмкін. Атаулары қайталана береді. Кітапхана бір дананы бір мезетте бір оқырманға ғана береді. Қайтарылған соң қайта беруге болады. Тарихы мен бос дана саны көрінуі керек.",
    "A book may have several authors and an author several books. Titles may repeat. One physical copy can be on loan to only one reader at a time. It can be lent again after return. Show loan history and available copies."),
   selfCheck:t("У одного издания две копии K1 и K2. K1 выдана: свободна только K2. Вторая одновременная выдача K1 запрещена. Возврат и новая выдача K1 дают две записи о выдаче книги. Два соавтора не удваивают число экземпляров.",
    "Бір басылымның K1 және K2 даналары бар. K1 берілсе, тек K2 бос. K1-ді сол мезетте басқаға беруге болмайды. Қайтарып, қайта бергенде тарихта екі рет кітап беру туралы жазба қалады. Екі автор дана санын екі еселемейді.",
    "An edition has copies K1 and K2. K1 is lent, so only K2 is available. A concurrent second loan of K1 is invalid. Return then reissue K1: two loans remain in history. Two co-authors do not double the copy count.")},
  {id:'pg-design-studio-shop',title:t("Интернет-магазин", "Интернет-дүкен", "Online shop"),
   brief:t("Покупатель может пока ничего не заказать. В одном заказе количество одинакового товара складывается; оно целое и положительное. Каталожная цена меняется, но сумма старого заказа остаётся прежней. Все цены положительны, в одной валюте, с точностью до сотых.",
    "Сатып алушының әлі тапсырысы болмауы мүмкін. Бір тапсырыста бірдей тауар саны қосылады; саны оң бүтін сан. Каталогтағы баға өзгерсе де, бұрынғы тапсырыс сомасы өзгермейді. Бағалар бір валютада, нөлден жоғары және жүздікке дейін дәл.",
    "A customer may have no orders. Repeated items in one order combine into one positive whole quantity. Catalogue prices can change without changing old order totals. Prices are positive, in one currency, exact to hundredths."),
   selfCheck:t("Один заказ: 2 и ещё 1 штука по 12.30. После изменения цены в каталоге на 15.00 должны остаться 3 штуки и 36.90. Отвергни 0 и 1.5 до округления. Сохранить сумму можно разными способами: зафиксировать цену за штуку при покупке или её неизменяемую версию, сумму позиции или итог заказа. Объясни, почему старое значение не изменится.",
    "Бір тапсырысқа бағасы 12.30 болатын тауардан 2 дана, кейін тағы 1 дана қосылды. Каталогтағы баға 15.00 болса да, нәтиже 3 дана және 36.90 болып қалады. 0 мен 1.5 санын дөңгелектемей тұрып қабылдама. Сатып алу кезіндегі бірлік бағасын не оның өзгермейтін нұсқасын, тауардың жалпы сомасын немесе тапсырыстың қорытынды сомасын бекітуге болады. Бұрынғы сома неге өзгермейтінін түсіндір.",
    "One order: 2 plus 1 of one item at 12.30. After a price change to 15.00 the order still shows 3 and 36.90. Reject quantities 0 and 1.5 before rounding. A frozen unit price, a reference to an immutable price version, a frozen line total or a frozen order total can all work. Explain why the old amount stays unchanged.")},
  {id:'pg-design-studio-university',title:t("Университет", "Университет", "University"),
   brief:t("Несколько студентов изучают одну дисциплину, а студент может выбрать несколько дисциплин. В одном семестре записаться на одну дисциплину дважды нельзя. В следующем семестре можно пройти её снова. Оценка от 0 до 100 включительно; «не выставлена» не означает ноль.",
    "Бір пәнді бірнеше студент оқиды, бір студент бірнеше пән таңдай алады. Бір семестрде бір пәнге екі рет жазылуға болмайды. Келесі семестрде сол пәнді қайта оқуға болады. Баға 0-ден 100-ге дейін, екі шегі де кіреді. «Қойылмаған» деген нөл емес.",
    "Several students can take the same subject, and a student several subjects. No student can enrol in a subject twice in one term. A later term allows a repeat. Grades run from 0 through 100; not yet graded is distinct from zero."),
   selfCheck:t("Студент S, курс D, семестр T1: дубль отклони, T2 прими. Различай отсутствие оценки и 0. Принимай 100, отклоняй −1 и 101. Учитывай и год, если названия семестров повторяются.",
    "S студенті, D пәні, T1 семестрі: қайталауды қабылдама, T2-де қабылда. Бағасы жоқ пен 0-ді ажырат. 100 жарайды, −1 мен 101 жарамайды. Семестр атауы қайталанса, жылды да ескер.",
    "Student S, course D, term T1: reject a duplicate, accept T2. Keep no grade distinct from 0. Accept 100, reject −1 and 101. Include the year if term labels repeat.")},
  {id:'pg-design-studio-equipment',title:t("Бронирование оборудования", "Жабдықты брондау", "Equipment booking"),
   brief:t("Сегодня в лаборатории два проектора и два фиксированных сеанса: 09:00 и 11:00. Студент может забронировать проектор на сеанс. Одним проектором на одном сеансе пользуется только один студент. Покажи, кто каким проектором пользуется на каждом сеансе.",
    "Бүгін зертханада екі проектор бар. Екі сеанс 09:00 және 11:00-де басталады. Студент бір сеансқа проекторды брондай алады. Бір сеанста бір проекторды тек бір студент қолданады. Әр сеанста кім қай проекторды қолданатынын көрсет.",
    "The lab has two projectors and two fixed sessions today: 09:00 and 11:00. A student can book a projector for one session. Only one student can use a given projector in a given session. Show who uses which projector in each session."),
   selfCheck:t("В 09:00 Дана занимает P1. Для Мираса в это время P1 недоступен, а P2 свободен. В 11:00 Мирас может взять P1. Проверь, что запись Даны на 09:00 сохранилась.",
    "Сағат 09:00-де Дананың P1 броні бар. Сол кезде Мирас P1-ді ала алмайды, ал P2 бос. Сағат 11:00-де Мирас P1-ді ала алады. Дананың 09:00-дегі жазбасы сақталғанын тексер.",
    "Dana books P1 at 09:00. At that time Miras cannot use P1, but P2 is free. At 11:00 Miras can use P1. Check that Dana’s 09:00 record remains.")},
  {id:'pg-design-studio-bank',title:t("Учебный банк", "Оқу банкі", "Training bank"),
   brief:t("Проектируй только историю, без выполнения переводов. У клиента может не быть счетов или их может быть несколько. Каждый счёт принадлежит ровно одному клиенту. Перевод связывает два разных существующих счёта, в том числе одного владельца. Сумма — от 1 до 1 000 000 целых сотых условной единицы. Два перевода на ту же сумму могут быть разными событиями. Нужна история по каждому счёту с направлением и временем.",
    "Тек тарихты модельде, аударым жасама. Клиенттің шоты болмауы немесе бірнеше шоты болуы мүмкін. Әр шот бір ғана клиентке тиесілі. Аударым бар екі түрлі шот арасында жасалады, иесі бір адам болуы да мүмкін. Сома шартты бірліктің жүздік үлесімен берілген 1 мен 1 000 000 арасындағы бүтін сан, шектері де кіреді. Бірдей сомалы екі аударым бөлек оқиға болуы мүмкін. Әр шоттың тарихында бағыт пен уақыт көрінуі керек.",
    "Model history only; do not execute transfers. A customer may have no accounts or several. Each account belongs to exactly one customer. A transfer links two different existing accounts, possibly of the same owner. Amounts are whole hundredths of a toy unit from 1 to 1,000,000 inclusive. Two transfers of the same amount may be separate events. Show direction and time in each account’s history."),
   selfCheck:t("Счета A и B одного владельца. Два разных перевода A → B по 150 допустимы: в истории A два исходящих, у B два входящих. A → A, отсутствующий счёт, 0, дробные сотые и 1 000 001 недопустимы; 1 и 1 000 000 допустимы. Отдельно проверь клиента без счетов. Это модель истории, а не выполнение перевода.",
    "A және B шоттарының иесі бір. 150-ден A → B екі бөлек аударым жарайды: A тарихында екі шығыс, B тарихында екі кіріс. A → A, жоқ шот, 0, жүздіктің бөлшегі және 1 000 001 жарамайды; 1 және 1 000 000 жарайды. Шоты жоқ клиентті де тексер. Бұл аударымды орындау емес, оның тарихын модельдеу.",
    "A and B share an owner. Two distinct A → B transfers of 150 are valid: A has two outgoing and B two incoming. Reject A → A, missing accounts, 0, fractional hundredths and 1,000,001. Accept 1 and 1,000,000. Also test a customer with no accounts. Model the history, not the execution of a transfer.")},
 ]
};
