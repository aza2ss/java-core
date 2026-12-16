// Optional independent Java writing. Each lesson link uses a stable curriculum ID.
export const targetedPractice = {
  "variables": [
    {
      "id": "tp-long-ledger",
      "grade": "B",
      "optional": true,
      "independent": true,
      "soloOnly": true,
      "title": {
        "ru": "Баланс больше int",
        "kk": "int шегінен үлкен қалдық",
        "en": "A balance beyond int"
      },
      "text": {
        "ru": "Прочитай начальный остаток и два изменения, три целых числа в диапазоне от −10¹² до 10¹². Выведи остаток после первого изменения и после второго, по одному на строке. Отрицательный баланс допустим: это модель журнала, не проверка банкомата.",
        "kk": "Бастапқы қалдық пен екі өзгерісті оқы: −10¹² мен 10¹² аралығындағы үш бүтін сан. Бірінші және екінші өзгерістен кейінгі қалдықты жеке жолдарға шығар. Теріс қалдық жарамды: бұл банкомат емес, журнал үлгісі.",
        "en": "Read an opening balance and two signed changes, all integers from −10¹² to 10¹². Print the balance after each change on its own line. Negative balances are valid here: this models a ledger, not ATM validation."
      },
      "hints": [],
      "sample": [
        "2147483647 2 -3",
        "2147483649\n2147483646"
      ],
      "lessons": [
        "whole",
        "tokens"
      ]
    },
    {
      "id": "tp-truncate-sign",
      "grade": "B",
      "optional": true,
      "independent": true,
      "soloOnly": true,
      "title": {
        "ru": "Метка измерения",
        "kk": "Өлшем белгісі",
        "en": "Measurement label"
      },
      "text": {
        "ru": "Прочитай число с десятичной точкой от −1000 до 1000 (от одной до трёх цифр после точки). Выведи его целую часть, отбросив дробь по направлению к нулю, затем на новой строке WHOLE, если дробной части не было, иначе FRACTION.",
        "kk": "−1000 мен 1000 аралығындағы ондық нүктелі санды оқы (нүктеден кейін бірден үшке дейін цифр бар). Бөлшек бөлігін нөлге қарай алып тастап, бүтін бөлігін шығар. Келесі жолға бөлшегі болмаса WHOLE, әйтпесе FRACTION шығар.",
        "en": "Read one decimal from −1000 to 1000, with a dot and one to three digits after it. Print its integer part by truncating toward zero. On the next line print WHOLE if it had no fractional part, otherwise FRACTION."
      },
      "hints": [],
      "sample": [
        "-3.75",
        "-3\nFRACTION"
      ],
      "lessons": [
        "fraction",
        "literals"
      ]
    }
  ],
  "operators": [
    {
      "id": "tp-scaled-ratio",
      "grade": "B",
      "optional": true,
      "independent": true,
      "soloOnly": true,
      "title": {
        "ru": "Цена сотых долей",
        "kk": "Жүздік үлес бағасы",
        "en": "Price in hundredths"
      },
      "text": {
        "ru": "Прочитай стоимость заказа в целых единицах от 0 до 50 000 000 и число товаров от 1 до 10 000. Выведи среднюю цену в сотых долях единицы, округлённую вниз до целого. 5 единиц за 3 товара дают 166 сотых.",
        "kk": "0-ден 50 000 000-ға дейінгі бүтін тапсырыс құнын және 1-ден 10 000-ға дейінгі тауар санын оқы. Орташа бағаны жүздік үлеспен төмен қарай бүтінге дейін дөңгелектеп шығар. 3 тауар 5 бірлік тұрса, нәтиже 166 жүздік.",
        "en": "Read the order total as a whole number of units from 0 to 50,000,000 and the item count from 1 to 10,000. Print the average price in hundredths of a unit, rounded down to an integer. 5 units for 3 items gives 166 hundredths."
      },
      "hints": [],
      "sample": [
        "5 3",
        "166"
      ],
      "lessons": [
        "division",
        "rounding"
      ]
    }
  ],
  "design": [
    {
      "id": "tp-courier-base",
      "grade": "C",
      "optional": true,
      "independent": true,
      "soloOnly": true,
      "title": {
        "ru": "Срочная доставка",
        "kk": "Жедел жеткізу",
        "en": "Express delivery"
      },
      "text": {
        "ru": "В Main.java объяви классы Delivery и ExpressDelivery extends Delivery. Конструкторы принимают int distance; метод int fee() у Delivery возвращает 100 + 10 × distance. ExpressDelivery переопределяет fee() и добавляет 75. Main читает километры (0–10 000), печатает обычную и срочную цену на разных строках. Проверяются и вызовы методов вне Main.",
        "kk": "Main.java ішінде Delivery және ExpressDelivery extends Delivery кластарын жаз. Конструктор int distance қабылдайды. Delivery класындағы int fee() 100 + 10 × distance қайтарады. ExpressDelivery fee() әдісін қайта анықтап, 75 қосады. Main 0–10 000 км оқып, екі бағаны бөлек жолға шығарады. Main-нен бөлек әдіс шақырулары да тексеріледі.",
        "en": "Declare Delivery and ExpressDelivery extends Delivery in Main.java. Each constructor accepts int distance. Delivery has int fee(), which returns 100 + 10 × distance; ExpressDelivery overrides fee() and adds 75. Main reads 0–10,000 kilometers and prints standard and express fees on separate lines. The grader also invokes the methods directly."
      },
      "hints": [],
      "sample": [
        "4",
        "140\n215"
      ],
      "lessons": [
        "design-extends",
        "design-override"
      ],
      "contract": "courier-inheritance",
      "contractRevision": 1
    },
    {
      "id": "tp-pass-policy",
      "grade": "C",
      "optional": true,
      "independent": true,
      "soloOnly": true,
      "title": {
        "ru": "Тарифы абонемента",
        "kk": "Абонемент тарифтері",
        "en": "Pass pricing policies"
      },
      "text": {
        "ru": "В Main.java объяви интерфейс Pass с методом int price(int visits), классы DayPass и MonthlyPass его реализуют. Для 0–100 визитов дневной тариф берёт 300 за визит, месячный ограничивает стоимость 2000, при 0 стоимость обоих 0. static int cost(Pass pass,int visits) возвращает цену переданного тарифа. Main читает DAY или MONTH и число визитов, печатает стоимость. Проверяется и новая реализация Pass, неизвестная Main.",
        "kk": "Main.java ішінде int price(int visits) әдісі бар Pass интерфейсін жаз. DayPass пен MonthlyPass оны іске асырсын. 0–100 келуде күндік тариф әр келуге 300 алады, айлық тариф 2000-нан аспайды; 0 болса, екеуі де 0. static int cost(Pass pass,int visits) берілген тариф бағасын қайтарады. Main DAY не MONTH және келу санын оқып, бағаны шығарады. Main білмейтін жаңа Pass іске асырылымы да тексеріледі.",
        "en": "In Main.java define a Pass interface with int price(int visits), implemented by DayPass and MonthlyPass. For 0–100 visits, DAY costs 300 per visit; MONTH caps that price at 2000. Both cost 0 for 0 visits. static int cost(Pass pass,int visits) returns the price from the given policy. Main reads DAY or MONTH followed by a visit count and prints the price. The grader supplies a new Pass implementation that Main has never seen."
      },
      "hints": [],
      "sample": [
        "MONTH 10",
        "2000"
      ],
      "lessons": [
        "design-polymorphism",
        "design-interface"
      ],
      "contract": "pass-policy",
      "contractRevision": 1
    },
    {
      "id": "tp-booking-composite",
      "grade": "C",
      "optional": true,
      "independent": true,
      "soloOnly": true,
      "title": {
        "ru": "Бронь с независимым тарифом",
        "kk": "Тәуелсіз тарифпен брондау",
        "en": "Booking with a pricing collaborator"
      },
      "text": {
        "ru": "В Main.java объяви абстрактный класс Rate с abstract int price(int nights), FixedRate extends Rate с ценой 90 за ночь, DiscountRate extends Rate с ценой 60. У Booking есть конструктор Booking(Rate rate) и int total(int nights): он использует переданный тариф. Booking не является Rate. Main читает FIX или DEAL и число ночей 0–100, печатает стоимость. Тренажёр проверяет и неизвестный тариф.",
        "kk": "Main.java ішінде abstract int price(int nights) әдісі бар Rate абстрактілі класын жаз. FixedRate бір түнге 90, DiscountRate 60 алады, екеуі Rate класынан тарайды. Booking(Rate rate) конструкторы мен int total(int nights) әдісі берілген тарифті пайдаланады. Booking Rate түріне жатпайды. Main FIX не DEAL мен 0–100 түн санын оқып, бағаны шығарады. Белгісіз тариф те тексеріледі.",
        "en": "In Main.java define an abstract Rate with abstract int price(int nights), FixedRate extends Rate at 90 per night, and DiscountRate extends Rate at 60. Booking(Rate rate) and int total(int nights) use the collaborator supplied at construction. Booking is not a Rate. Main reads FIX or DEAL and 0–100 nights, prints the total. The grader uses a previously unknown rate."
      },
      "hints": [],
      "sample": [
        "DEAL 3",
        "180"
      ],
      "lessons": [
        "design-composition",
        "design-abstract"
      ],
      "contract": "booking-collaboration",
      "contractRevision": 1
    },
    {
      "id": "tp-key-contract",
      "grade": "C",
      "optional": true,
      "independent": true,
      "soloOnly": true,
      "title": {
        "ru": "Ключ абонента",
        "kk": "Абонент кілті",
        "en": "A subscriber key"
      },
      "text": {
        "ru": "Объяви SubscriberKey(int id) в Main.java. Два ключа равны по id, а не по ссылке. Переопредели equals(Object) и hashCode(), toString() возвращает Key# и id без пробела. Main читает два int, выводит первый ключ и, на новой строке, true или false для их равенства. Проверяются null, посторонний тип, равные хеши и использование в HashSet.",
        "kk": "Main.java ішінде SubscriberKey(int id) анықта. Екі кілт сілтемемен емес, id арқылы салыстырылады. equals(Object), hashCode() әдістерін қайта анықта. toString() Key# пен id мәнін бос орынсыз қайтарады. Main екі int оқып, алғашқы кілтті, келесі жолға теңдік үшін true не false шығарады. null, бөгде түр, тең хештер және HashSet тексеріледі.",
        "en": "Define SubscriberKey(int id) in Main.java. Keys compare by ID, not identity. Override equals(Object) and hashCode(); toString() returns Key# followed by the ID without spaces. Main reads two ints, prints the first key and then true or false on the next line. The grader checks null, unrelated types, equal hashes and use in a HashSet."
      },
      "hints": [],
      "sample": [
        "42 42",
        "Key#42\ntrue"
      ],
      "lessons": [
        "design-equality",
        "design-object"
      ],
      "contract": "subscriber-key",
      "contractRevision": 1
    }
  ],
  "exceptions": [
    {
      "id": "tp-command-recovery",
      "grade": "B",
      "optional": true,
      "independent": true,
      "soloOnly": true,
      "title": {
        "ru": "Импорт без остановки",
        "kk": "Үзілмейтін импорт",
        "en": "Import without stopping"
      },
      "text": {
        "ru": "Прочитай количество N (0–100) и N слов. Слово допустимо, если Java Integer.parseInt принимает его как int. Выведи сумму допустимых значений (тип long) и число отклонённых слов на двух строках. Ошибка одного слова не останавливает обработку. Автопроверка проверяет вывод, а не то, как написан разбор.",
        "kk": "N (0–100) және N сөз оқы. Java Integer.parseInt int ретінде қабылдаған сөз жарамды. Жарамды мәндердің қосындысын (long) және қабылданбаған сөздер санын екі жолға шығар. Бір қате сөз өңдеуді тоқтатпайды. Тексергіш талдау кодын емес, нәтиже мәтінін қарайды.",
        "en": "Read N (0–100), then N tokens. A valid token is one Java Integer.parseInt accepts. Print the long sum of valid values and the rejected-token count, on separate lines. One bad token must not stop processing. The grader checks output, not how parsing is implemented."
      },
      "hints": [],
      "sample": [
        "5 8 peach -3 2.5 7",
        "12\n2"
      ],
      "lessons": [
        "error-trace",
        "error-recover"
      ]
    },
    {
      "id": "tp-domain-debit",
      "grade": "C",
      "optional": true,
      "independent": true,
      "soloOnly": true,
      "title": {
        "ru": "Отказ без изменения остатка",
        "kk": "Қалдықты өзгертпей бас тарту",
        "en": "Refuse without changing the balance"
      },
      "text": {
        "ru": "Объяви DebitAccount(long balance), long balance() и void debit(long amount) throws DebitDenied. DebitDenied наследуется от Exception, но не RuntimeException. При amount ≤ 0 или нехватке денег метод выбрасывает DebitDenied и сохраняет баланс. Main читает начальный остаток, N (0–100) и N сумм. Печатай баланс после каждого успеха, DENIED после отказа, и в конце всегда остаток. Начальный остаток неотрицателен. Остаток и модули сумм не выше 10⁹.",
        "kk": "DebitAccount(long balance), long balance() және void debit(long amount) throws DebitDenied әдістерін жаз. DebitDenied Exception-нан тарайды, бірақ RuntimeException емес. amount ≤ 0 болса не ақша жетпесе, DebitDenied таста да қалдықты сақта. Main бастапқы қалдықты, N (0–100) мен N соманы оқиды. Сәтті болса қалдықты, бас тартса DENIED шығар, соңында қалдықты әрқашан шығар. Бастапқы қалдық теріс емес. Қалдық пен сомалардың абсолют мәндері 10⁹-нан аспайды.",
        "en": "Declare DebitAccount(long balance), long balance() and void debit(long amount) throws DebitDenied. DebitDenied extends Exception but not RuntimeException. For amount ≤ 0 or insufficient funds throw DebitDenied without mutating the balance. Main reads an opening balance, N (0–100), then N amounts. Print the balance on each success, DENIED on refusal, and always print a final balance. Opening balance is nonnegative; balances and absolute amounts are at most 10⁹."
      },
      "hints": [],
      "sample": [
        "10 3 3 8 7",
        "7\nDENIED\n0\n0"
      ],
      "lessons": [
        "error-throw",
        "error-declare"
      ],
      "contract": "debit-checked",
      "contractRevision": 1
    },
    {
      "id": "tp-close-ledger",
      "grade": "C",
      "optional": true,
      "independent": true,
      "soloOnly": true,
      "title": {
        "ru": "Закрытие в обратном порядке",
        "kk": "Кері ретпен жабу",
        "en": "Close in reverse order"
      },
      "text": {
        "ru": "В Main.java объяви JournalSlot(String label, StringBuilder journal) implements AutoCloseable. Метод public void close() дописывает label только при первом вызове этого объекта, без разделителя. Main читает две разные заглавные буквы и открывает соответствующие слоты в указанном порядке с try-with-resources. В теле допиши +. Выведи журнал. Проверяются повторный close и независимость объектов; сам синтаксис try-with-resources проверяется вручную.",
        "kk": "Main.java ішінде JournalSlot(String label, StringBuilder journal) implements AutoCloseable анықта. public void close() әр нысан үшін тек алғашқы шақыруда label мәнін ажыратқышсыз қосады. Main екі түрлі бас әріпті оқып, слоттарды сол ретпен try-with-resources арқылы ашады. Денеде + қос. Журналды шығар. Қайта close пен нысандардың тәуелсіздігі тексеріледі; try-with-resources синтаксисін өзің тексер.",
        "en": "Define JournalSlot(String label, StringBuilder journal) implements AutoCloseable in Main.java. public void close() appends label only the first time that instance is closed, with no separator. Main reads two distinct uppercase letters and opens slots in that order with try-with-resources. Append + in the body. Print the journal. The grader checks repeated close and object independence; inspect your own code for try-with-resources syntax."
      },
      "hints": [],
      "sample": [
        "A B",
        "+BA"
      ],
      "lessons": [
        "error-resources"
      ],
      "contract": "resource-close",
      "contractRevision": 1
    }
  ],
  "containers": [
    {
      "id": "tp-generic-slot",
      "grade": "C",
      "optional": true,
      "independent": true,
      "soloOnly": true,
      "title": {
        "ru": "Контейнер для двух типов",
        "kk": "Екі түрге арналған контейнер",
        "en": "One container, two types"
      },
      "text": {
        "ru": "Объяви Slot<T> без параметров конструктора, с T get() и void put(T value). До записи get() возвращает null. Main читает слово и int, сохраняет их в разных Slot<String> и Slot<Integer> и выводит слово, затем число. Проверяется сигнатура обобщённого класса и независимое чтение других типов.",
        "kk": "Параметрсіз конструкторы, T get() және void put(T value) әдістері бар Slot<T> жаз. Алғашқы жазуға дейін get() null қайтарады. Main сөз бен int оқып, бөлек Slot<String> және Slot<Integer> ішінде сақтайды. Сөзді, кейін санды шығар. Жалпыланған класс сигнатурасы мен басқа түрлердегі тәуелсіз оқу тексеріледі.",
        "en": "Define Slot<T> with a no-arg constructor, T get() and void put(T value). Before the first put, get() returns null. Main reads one word and an int, stores them in separate Slot<String> and Slot<Integer> instances, then prints the word and number on separate lines. The grader checks the generic signature and independent values of other types."
      },
      "hints": [],
      "sample": [
        "pear 72",
        "pear\n72"
      ],
      "lessons": [
        "generic-types",
        "boxing-values"
      ],
      "contract": "generic-slot",
      "contractRevision": 1
    }
  ],
  "extras": [
    {
      "id": "tp-file-roundtrip",
      "grade": "C",
      "optional": true,
      "independent": true,
      "soloOnly": true,
      "title": {
        "ru": "Снимок заметок",
        "kk": "Жазбалар көшірмесі",
        "en": "Notes round trip"
      },
      "text": {
        "ru": "В Main объяви static void save(Path file, List<String> lines) throws IOException и static List<String> load(Path file) throws IOException. save перезаписывает UTF-8 файл строками, load читает файл, сохраняя порядок и пустые строки. Main читает N (0–30) на первой строке, затем N полных строк, сохраняет в notes.txt. Выведи загруженные строки: каждая в квадратных скобках. Файл временный. Проверяется запись и чтение реального учебного файла.",
        "kk": "Main ішінде static void save(Path file, List<String> lines) throws IOException және static List<String> load(Path file) throws IOException анықта. save UTF-8 файлға жолдарды жаңадан жазады, load жол реті мен бос жолдарды сақтап оқиды. Main бірінші жолдан N (0–30), кейін N толық жол оқып, notes.txt ішіне сақтайды. Оқылған әр жолды тік жақшаға алып шығар. Файл уақытша. Нақты оқу файлын жазу мен оқу тексеріледі.",
        "en": "In Main define static void save(Path file, List<String> lines) throws IOException and static List<String> load(Path file) throws IOException. save overwrites a UTF-8 file with the lines. load returns them in order including empty lines. Main reads N (0–30) on the first line and then N complete lines, saves to notes.txt. Print each loaded line surrounded by square brackets. Storage is temporary. The grader verifies a real practice file is written and read."
      },
      "hints": [],
      "sample": [
        "3\nhello world\n\nJava",
        "[hello world]\n[]\n[Java]"
      ],
      "lessons": [
        "files-io"
      ],
      "contract": "file-roundtrip",
      "contractRevision": 1
    },
    {
      "id": "tp-test-cases",
      "grade": "C",
      "optional": true,
      "independent": true,
      "soloOnly": true,
      "title": {
        "ru": "Проверь края диапазона",
        "kk": "Ауқым шектерін тексеру",
        "en": "Test the boundaries"
      },
      "text": {
        "ru": "Напиши static int clamp(int value, int low, int high) в Main: ниже low возвращает low, выше high возвращает high, иначе value. low ≤ high. Main читает value low high, печатает результат. Перед сдачей самостоятельно проверь нижнюю и верхнюю границы и случай low = high. Грейдер вызовет твой метод, но не проверит, запускал ли ты собственные тесты.",
        "kk": "Main ішінде static int clamp(int value, int low, int high) жаз. Мән low-дан кіші болса low, high-дан үлкен болса high, әйтпесе value қайтарылады. low ≤ high. Main value low high мәндерін оқып, нәтижесін шығарады. Тапсырардан бұрын екі шекті және low = high жағдайын өзің тексер. Грейдер әдісті шақырады, бірақ өз сынақтарыңды іске қосқаныңды тексермейді.",
        "en": "Write static int clamp(int value, int low, int high) in Main: below low return low, above high return high, otherwise return value. low ≤ high. Main reads value low high and prints the result. Before submitting, test each edge and the case low = high yourself. The grader calls your method but cannot verify that you ran your own tests."
      },
      "hints": [],
      "sample": [
        "-3 -2 8",
        "-2"
      ],
      "lessons": [
        "trace-and-test"
      ],
      "contract": "clamp-check",
      "contractRevision": 1
    }
  ],
};
