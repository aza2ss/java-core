const l=(ru,kk,en)=>({ru,kk,en});
export const solutionReviews={
 'flow-b':{
  approaches:[
   {title:l('Проверить каждое число','Әр санды тексеру','Test each number'),
    why:l('Пройди от 1 до N и добавляй только числа с остатком 0 при делении на 2. Удобно переносить на другие условия.','1-ден N-ге дейін өтіп, 2-ге бөлінгенде қалдығы 0 болатын сандарды ғана қос. Тәсілді басқа шартқа бейімдеу оңай.','Walk from 1 to N and add only numbers with remainder 0 modulo 2. Easy to adapt to a different predicate.'),
    cost:l('Время O(N), память O(1).','Уақыт O(N), жад O(1).','O(N) time, O(1) space.'),
    code:'int sum = 0;\nfor (int i = 1; i <= n; i++) {\n    if (i % 2 == 0) sum += i;\n}\nSystem.out.println(sum);'},
   {title:l('Посетить только чётные','Тек жұп сандармен жүру','Visit only the evens'),
    why:l('Начни с 2 и увеличивай счётчик на 2. Нечётное число в цикл не попадёт.','2-ден бастап, санауышты 2-ге арттыр. Тақ сан циклге кірмейді.','Start at 2 and add 2 to the counter. Odd values never enter the body.'),
    cost:l('O(N) по времени, но около половины итераций; память O(1).','Уақыт O(N), бірақ қайталану саны шамамен екі есе аз. Жад O(1).','O(N) time but roughly half as many iterations; O(1) space.'),
    code:'int sum = 0;\nfor (int i = 2; i <= n; i += 2) {\n    sum += i;\n}\nSystem.out.println(sum);'},
   {title:l('Посчитать по формуле','Формула арқылы есептеу','Use the formula'),
    why:l('Чётных чисел k = N / 2. Их сумма равна 2 × (1 + … + k) = k × (k + 1). При N ≤ 1000 произведение не выше 250500 и помещается в int.','Жұп сандар саны k = N / 2. Қосындысы 2 × (1 + … + k) = k × (k + 1). N ≤ 1000 болса, көбейтінді 250500-ден аспайды және int түріне сыяды.','There are k = N / 2 even numbers. Their sum is 2 × (1 + … + k) = k × (k + 1). For N ≤ 1000 the product is at most 250500, which fits in int.'),
    cost:l('Время O(1), память O(1).','Уақыт O(1), жад O(1).','O(1) time and space.'),
    code:'int k = n / 2;\nSystem.out.println(k * (k + 1));'}
  ],
  edge:l('Сравни N = 0, 1, 7 и 1000. При N = 7 ответ 12: верхняя граница входит в диапазон, но 7 нечётно. Во фрагментах n уже прочитано из ввода.','N = 0, 1, 7 және 1000 мәндерін салыстыр. N = 7 болса, нәтиже 12: жоғарғы шек кіреді, бірақ 7 тақ. Үзінділерде n алдын ала оқылған.','Compare N = 0, 1, 7, and 1000. With N = 7 the result is 12: the upper bound is included but 7 is odd. In these snippets, n has already been read.')
 },
   "tp-long-ledger": {
    "approaches": [
      {
        "title": {
          "ru": "Подход для сравнения",
          "kk": "Салыстыру тәсілі",
          "en": "One way to solve it"
        },
        "why": {
          "ru": "nextLong сразу читает в диапазоне long. Промежуточная сумма тоже должна иметь тип long.",
          "kk": "nextLong мәнді бірден long ауқымында оқиды. Аралық қосынды да long болуы керек.",
          "en": "nextLong reads values directly in the long range. The intermediate sum must also be a long."
        },
        "code": "import java.util.*;\nimport java.nio.file.*;\nimport java.io.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Scanner sc = new Scanner(System.in);\n        long balance = sc.nextLong();\n        balance += sc.nextLong();\n        System.out.println(balance);\n        balance += sc.nextLong();\n        System.out.println(balance);\n    }\n}\n"
      }
    ],
    "edge": {
      "ru": "Проверяй границу int и отрицательные изменения. Приведение после переполнения не восстановит число.",
      "kk": "int шегін және теріс өзгерістерді тексер. Толып кетуден кейін түрді өзгерту санды қалпына келтірмейді.",
      "en": "Test the int boundary and negative changes. Casting after an overflow cannot restore lost data."
    }
  },
  "tp-truncate-sign": {
    "approaches": [
      {
        "title": {
          "ru": "Подход для сравнения",
          "kk": "Салыстыру тәсілі",
          "en": "One way to solve it"
        },
        "why": {
          "ru": "Приведение к int отбрасывает дробь в указанном диапазоне. Math.floor у отрицательных значений работает иначе.",
          "kk": "Осы ауқымда int түріне келтіру бөлшекті алып тастайды. Теріс сандарға Math.floor басқаша жұмыс істейді.",
          "en": "Casting to int discards the fraction in this range. Math.floor behaves differently for negatives."
        },
        "code": "import java.util.*;\nimport java.nio.file.*;\nimport java.io.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Scanner sc = new Scanner(System.in).useLocale(Locale.ROOT);\n        double value = sc.nextDouble();\n        int whole = (int) value;\n        System.out.println(whole);\n        System.out.println(value == whole ? \"WHOLE\" : \"FRACTION\");\n    }\n}\n"
      }
    ],
    "edge": {
      "ru": "−0.0 численно равно 0. Для формата с точкой установи Locale.ROOT.",
      "kk": "−0.0 сан жағынан 0-ге тең. Нүктелі пішім үшін Locale.ROOT орнат.",
      "en": "Negative zero is numerically equal to zero. Set Locale.ROOT for dot-decimal input."
    }
  },
  "tp-scaled-ratio": {
    "approaches": [
      {
        "title": {
          "ru": "Подход для сравнения",
          "kk": "Салыстыру тәсілі",
          "en": "One way to solve it"
        },
        "why": {
          "ru": "Сначала переведи единицы в сотые, затем дели. Для неотрицательных чисел целочисленное деление отбрасывает дробь, то есть округляет вниз.",
          "kk": "Алдымен бірлікті жүздікке ауыстыр, содан кейін бөл. Теріс емес сандарда бүтін бөлу бөлшекті тастап, төмен дөңгелектейді.",
          "en": "Convert units to hundredths before dividing. Nonnegative integer division truncates, which rounds down."
        },
        "code": "import java.util.*;\nimport java.nio.file.*;\nimport java.io.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Scanner sc = new Scanner(System.in);\n        long total = sc.nextLong();\n        int count = sc.nextInt();\n        System.out.println(total * 100 / count);\n    }\n}\n"
      },
      {
        "title": {
          "ru": "Деление с остатком",
          "kk": "Қалдықпен бөлу",
          "en": "Quotient and remainder"
        },
        "why": {
          "ru": "Целая цена за товар даёт сотни, остаток даёт недостающие сотые. Перед умножением обе части остаются long.",
          "kk": "Бір тауардың бүтін бағасы жүздіктерді, қалдық жетпеген жүздік үлестерді береді. Көбейткенге дейін екі бөлік те long.",
          "en": "The whole units supply the hundreds, and the remainder supplies the missing hundredths. Keep both terms long before multiplying."
        },
        "code": "import java.util.*;\nimport java.nio.file.*;\nimport java.io.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Scanner in=new Scanner(System.in);\n        long total=in.nextLong(), count=in.nextInt();\n        long whole=total/count;\n        long remainder=total%count;\n        System.out.println(whole*100 + remainder*100/count);\n    }\n}\n"
      }
    ],
    "edge": {
      "ru": "При максимальном входе произведение больше int. Достаточно хотя бы одного long-операнда до умножения.",
      "kk": "Ең үлкен кірісте көбейтінді int шегінен асады. Көбейту басталғанда кемінде бір операнд long болсын.",
      "en": "The largest product exceeds int. At least one operand must already be long when multiplying."
    }
  },
  "tp-courier-base": {
    "approaches": [
      {
        "title": {
          "ru": "Подход для сравнения",
          "kk": "Салыстыру тәсілі",
          "en": "One way to solve it"
        },
        "why": {
          "ru": "Конструктор базового класса хранит расстояние; super.fee() переиспользует единственное правило обычного тарифа.",
          "kk": "Ата-класс конструкторы қашықтықты сақтайды, super.fee() негізгі баға ережесін қайта қолданады.",
          "en": "Store distance in the base constructor; super.fee() reuses one source of truth for pricing."
        },
        "code": "import java.util.*;\nimport java.nio.file.*;\nimport java.io.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        int n = new Scanner(System.in).nextInt();\n        System.out.println(new Delivery(n).fee());\n        System.out.println(new ExpressDelivery(n).fee());\n    }\n}\n\nclass Delivery {\n    private final int distance;\n    Delivery(int distance) { this.distance=distance; }\n    int fee() { return 100 + 10 * distance; }\n}\nclass ExpressDelivery extends Delivery {\n    ExpressDelivery(int distance) { super(distance); }\n    @Override int fee() { return super.fee()+75; }\n}\n"
      }
    ],
    "edge": {
      "ru": "Разница всегда 75, даже при нулевом расстоянии. Две доставки на разные расстояния не должны делиться одним полем distance.",
      "kk": "Қашықтық нөл болса да айырма 75. Екі жеткізу нысаны бір distance өрісін ортақ қолданбауы тиіс.",
      "en": "The difference is 75 even at zero. Deliveries with different distances must not share mutable distance state."
    }
  },
  "tp-pass-policy": {
    "approaches": [
      {
        "title": {
          "ru": "Подход для сравнения",
          "kk": "Салыстыру тәсілі",
          "en": "One way to solve it"
        },
        "why": {
          "ru": "Main выбирает объект, а cost не узнаёт тип, а вызывает его price. Так новый тариф не меняет cost.",
          "kk": "Main нысанды таңдайды. cost түрін тексермей price шақырады. Жаңа тариф cost әдісін өзгертпейді.",
          "en": "Select the object in Main and call price through Pass in cost. A new tariff then needs no changes to cost."
        },
        "code": "import java.util.*;\nimport java.nio.file.*;\nimport java.io.*;\n\npublic class Main {\n    static int cost(Pass pass,int visits) { return pass.price(visits); }\n\n    public static void main(String[] args) throws Exception {\n        Scanner in = new Scanner(System.in);\n        Pass pass = in.next().equals(\"DAY\") ? new DayPass() : new MonthlyPass();\n        System.out.println(cost(pass,in.nextInt()));\n    }\n}\n\ninterface Pass { int price(int visits); }\nclass DayPass implements Pass {\n    public int price(int visits) { return visits*300; }\n}\nclass MonthlyPass implements Pass {\n    public int price(int visits) { return Math.min(2000,visits*300); }\n}\n"
      }
    ],
    "edge": {
      "ru": "На шестом визите потолок ещё не действует, на седьмом уже действует.",
      "kk": "Алтыншы келуде шекке жетпейді, жетіншіде шек іске қосылады.",
      "en": "The cap has no effect at six visits and applies at seven."
    }
  },
  "tp-booking-composite": {
    "approaches": [
      {
        "title": {
          "ru": "Подход для сравнения",
          "kk": "Салыстыру тәсілі",
          "en": "One way to solve it"
        },
        "why": {
          "ru": "Храни ссылку на Rate в поле Booking. Бронь передаёт расчёт тарифу, а сама не становится тарифом.",
          "kk": "Rate сілтемесін Booking өрісінде сақта. Бронь есепті тарифке береді, өзі тарифке айналмайды.",
          "en": "Keep a Rate reference in Booking. The booking delegates price calculation without becoming a Rate."
        },
        "code": "import java.util.*;\nimport java.nio.file.*;\nimport java.io.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Scanner in = new Scanner(System.in);\n        Rate rate = in.next().equals(\"DEAL\") ? new DiscountRate() : new FixedRate();\n        System.out.println(new Booking(rate).total(in.nextInt()));\n    }\n}\n\nabstract class Rate { abstract int price(int nights); }\nclass FixedRate extends Rate { int price(int nights) { return nights*90; } }\nclass DiscountRate extends Rate { int price(int nights) { return nights*60; } }\nclass Booking {\n    private final Rate rate;\n    Booking(Rate rate) { this.rate=rate; }\n    int total(int nights) { return rate.price(nights); }\n}\n"
      }
    ],
    "edge": {
      "ru": "Создай две брони с разными тарифами одновременно. Тариф не должен меняться при создании второй брони.",
      "kk": "Екі түрлі тарифпен екі броньды қатар жаса. Екінші бронь алғашқы тарифті өзгертпеуі керек.",
      "en": "Keep two bookings with different rates alive at once. Creating the second must not change the first."
    }
  },
  "tp-key-contract": {
    "approaches": [
      {
        "title": {
          "ru": "Подход для сравнения",
          "kk": "Салыстыру тәсілі",
          "en": "One way to solve it"
        },
        "why": {
          "ru": "Сравнивай значение неизменяемого id. Разные объекты с одинаковым id дают одинаковый хеш, и коллекция рассматривает их как один ключ.",
          "kk": "Өзгермейтін id мәнін салыстыр. id бірдей бөлек нысандар бірдей хеш береді, жинақ оларды бір кілт санайды.",
          "en": "Compare the immutable ID. Distinct instances with equal IDs have equal hashes and act as one key in a collection."
        },
        "code": "import java.util.*;\nimport java.nio.file.*;\nimport java.io.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Scanner in = new Scanner(System.in);\n        var a = new SubscriberKey(in.nextInt());\n        var b = new SubscriberKey(in.nextInt());\n        System.out.println(a);\n        System.out.println(a.equals(b));\n    }\n}\n\nfinal class SubscriberKey {\n    private final int id;\n    SubscriberKey(int id){this.id=id;}\n    public boolean equals(Object o){return o instanceof SubscriberKey k && id==k.id;}\n    public int hashCode(){return id;}\n    public String toString(){return \"Key#\"+id;}\n}\n"
      }
    ],
    "edge": {
      "ru": "equals(null) и equals с числом того же значения дают false: ID не заменяет тип ключа.",
      "kk": "equals(null) және сол мәнді бүтін санмен салыстыру false береді: ID кілт түрін алмастырмайды.",
      "en": "equals(null) and equals against a boxed integer both return false: the ID does not replace the key type."
    }
  },
  "tp-command-recovery": {
    "approaches": [
      {
        "title": {
          "ru": "Подход для сравнения",
          "kk": "Салыстыру тәсілі",
          "en": "One way to solve it"
        },
        "why": {
          "ru": "Считывай токен один раз на итерацию и обрабатывай NumberFormatException внутри цикла. В корректном решении необязательно повторять этот код, если совпадают правила разбора.",
          "kk": "Әр қайталауда сөзді бір рет оқып, NumberFormatException қатесін цикл ішінде өңде. Талдау ережесі бірдей болса, дәл осы код міндетті емес.",
          "en": "Consume one token per iteration and recover inside the loop. A different parser is equally valid if it preserves the parsing rules."
        },
        "code": "import java.util.*;\nimport java.nio.file.*;\nimport java.io.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Scanner in = new Scanner(System.in);\n        int n = in.nextInt(), rejects = 0;\n        long sum = 0;\n        for (int i = 0; i < n; i++) {\n            String next = in.next();\n            try { sum += Integer.parseInt(next); }\n            catch (NumberFormatException ex) { rejects++; }\n        }\n        System.out.println(sum);\n        System.out.println(rejects);\n    }\n}\n"
      }
    ],
    "edge": {
      "ru": "Строка 2147483648 выглядит числом, но не входит в int. Зато +2147483647 и 010 допустимы.",
      "kk": "2147483648 санға ұқсайды, бірақ int ауқымына кірмейді. +2147483647 мен 010 жарамды.",
      "en": "2147483648 looks numeric but is out of int range. +2147483647 and 010 are valid."
    }
  },
  "tp-domain-debit": {
    "approaches": [
      {
        "title": {
          "ru": "Подход для сравнения",
          "kk": "Салыстыру тәсілі",
          "en": "One way to solve it"
        },
        "why": {
          "ru": "Сначала проверь условия операции, затем меняй поле. Обработчик должен охватывать одну операцию, а не весь импорт.",
          "kk": "Алдымен операция шарттарын тексер, содан кейін өрісті өзгерт. Өңдегіш бүкіл енгізуді емес, бір операцияны қамтысын.",
          "en": "Validate before changing the field. The handler covers one operation, not the entire import."
        },
        "code": "import java.util.*;\nimport java.nio.file.*;\nimport java.io.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Scanner in = new Scanner(System.in);\n        DebitAccount account = new DebitAccount(in.nextLong());\n        int n = in.nextInt();\n        for(int i=0;i<n;i++){\n            long amount = in.nextLong();\n            try { account.debit(amount); System.out.println(account.balance()); }\n            catch(DebitDenied e){ System.out.println(\"DENIED\"); }\n        }\n        System.out.println(account.balance());\n    }\n}\n\nclass DebitDenied extends Exception {}\nclass DebitAccount {\n    private long balance;\n    DebitAccount(long balance){this.balance=balance;}\n    long balance(){return balance;}\n    void debit(long amount) throws DebitDenied {\n        if(amount<=0||amount>balance)throw new DebitDenied();\n        balance-=amount;\n    }\n}\n"
      }
    ],
    "edge": {
      "ru": "При снятии ровно всего остатка баланс становится 0. Отказ не должен менять другую учётную запись.",
      "kk": "Бүкіл қалдықты алғанда 0 қалады. Бас тарту басқа шотқа әсер етпеуі керек.",
      "en": "Withdrawing exactly the balance succeeds. A refusal must not affect another account."
    }
  },
  "tp-close-ledger": {
    "approaches": [
      {
        "title": {
          "ru": "Подход для сравнения",
          "kk": "Салыстыру тәсілі",
          "en": "One way to solve it"
        },
        "why": {
          "ru": "У каждого слота свой флаг closed. Конструкция try-with-resources выполняет close в обратном порядке и после ошибки тоже.",
          "kk": "Әр слотта бөлек closed белгісі бар. try-with-resources қате болса да close әдісін кері ретпен орындайды.",
          "en": "Each slot has its own closed flag. try-with-resources closes in reverse order, even after an exception."
        },
        "code": "import java.util.*;\nimport java.nio.file.*;\nimport java.io.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Scanner in = new Scanner(System.in);\n        var journal=new StringBuilder();\n        try(JournalSlot a=new JournalSlot(in.next(),journal);\n            JournalSlot b=new JournalSlot(in.next(),journal)){\n            journal.append(\"+\");\n        }\n        System.out.println(journal);\n    }\n}\n\nclass JournalSlot implements AutoCloseable {\n    private final String label;\n    private final StringBuilder journal;\n    private boolean closed;\n    JournalSlot(String label, StringBuilder journal){this.label=label;this.journal=journal;}\n    public void close(){ if(!closed){journal.append(label);closed=true;} }\n}\n"
      }
    ],
    "edge": {
      "ru": "Закрой один и тот же объект дважды, затем второй объект с такой же меткой. Две записи ожидаемы, три нет.",
      "kk": "Бір нысанды екі рет, содан кейін белгісі бірдей екінші нысанды жап. Екі жазба дұрыс, үшеу емес.",
      "en": "Close one object twice, then another with the same label. Expect two entries, not three."
    }
  },
  "tp-generic-slot": {
    "approaches": [
      {
        "title": {
          "ru": "Подход для сравнения",
          "kk": "Салыстыру тәсілі",
          "en": "One way to solve it"
        },
        "why": {
          "ru": "Параметр типа T связывает get и put. Для примитивного int аргумент типа здесь Integer, а упаковка происходит при put.",
          "kk": "T түр параметрі get пен put әдістерін байланыстырады. int үшін түр аргументі Integer болады, put кезінде орау автоматты жүреді.",
          "en": "The type parameter T ties get to put. Use Integer, not int, as a type argument. Passing an int to put boxes it."
        },
        "code": "import java.util.*;\nimport java.nio.file.*;\nimport java.io.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Scanner in=new Scanner(System.in);\n        Slot<String> text=new Slot<>();\n        Slot<Integer> count=new Slot<>();\n        text.put(in.next());\n        count.put(in.nextInt());\n        System.out.println(text.get());\n        System.out.println(count.get());\n    }\n}\n\nclass Slot<T> {\n    private T value;\n    T get(){return value;}\n    void put(T value){this.value=value;}\n}\n"
      }
    ],
    "edge": {
      "ru": "null до первой записи не является нулём. Не распаковывай null в int.",
      "kk": "Алғашқы жазуға дейінгі null нөл емес. null мәнін int түріне ашпа.",
      "en": "null before the first put is not zero. Do not unbox it to int."
    }
  },
  "tp-file-roundtrip": {
    "approaches": [
      {
        "title": {
          "ru": "Подход для сравнения",
          "kk": "Салыстыру тәсілі",
          "en": "One way to solve it"
        },
        "why": {
          "ru": "Читай полные строки без trim. Files.write и readAllLines работают с UTF-8 по умолчанию. Без режима APPEND запись заменяет старое содержимое.",
          "kk": "Толық жолды trim қолданбай оқы. Files.write пен readAllLines әдепкіде UTF-8 қолданады. APPEND режимі болмаса ескі мазмұн ауысады.",
          "en": "Read full lines without trimming. Files.write and readAllLines use UTF-8 by default. Without APPEND the new write replaces old contents."
        },
        "code": "import java.util.*;\nimport java.nio.file.*;\nimport java.io.*;\n\npublic class Main {\n    static void save(Path p,List<String> data)throws IOException { Files.write(p,data); }\n    static List<String> load(Path p)throws IOException { return Files.readAllLines(p); }\n\n    public static void main(String[] args) throws Exception {\n        Scanner in=new Scanner(System.in);\n        int n=Integer.parseInt(in.nextLine());\n        List<String> lines=new ArrayList<>();\n        for(int i=0;i<n;i++)lines.add(in.nextLine());\n        Path p=Path.of(\"notes.txt\");\n        save(p,lines);\n        for(String line:load(p))System.out.println(\"[\"+line+\"]\");\n    }\n}\n"
      },
      {
        "title": {
          "ru": "Буферизованные потоки",
          "kk": "Буферлі ағындар",
          "en": "Buffered readers and writers"
        },
        "why": {
          "ru": "Контролируй каждую запись и закрой поток через try-with-resources. Пустую строку сохраняй как перевод строки.",
          "kk": "Әр жазбаны басқарып, ағынды try-with-resources арқылы жап. Бос жолды жол ауысымымен сақта.",
          "en": "Write lines explicitly and close each resource with try-with-resources. An empty line still gets a line separator."
        },
        "code": "import java.util.*;\nimport java.nio.file.*;\nimport java.io.*;\n\npublic class Main {\n    static void save(Path p,List<String> input) throws IOException {\n        try(BufferedWriter out=Files.newBufferedWriter(p)){\n            for(String line:input){out.write(line);out.newLine();}\n        }\n    }\n    static List<String> load(Path p) throws IOException {\n        List<String> lines=new ArrayList<>();\n        try(BufferedReader in=Files.newBufferedReader(p)){\n            String line;\n            while((line=in.readLine())!=null)lines.add(line);\n        }\n        return lines;\n    }\n\n    public static void main(String[] args) throws Exception {\n        Scanner in=new Scanner(System.in);\n        int n=Integer.parseInt(in.nextLine());\n        List<String> lines=new ArrayList<>();\n        for(int i=0;i<n;i++)lines.add(in.nextLine());\n        Path p=Path.of(\"notes.txt\");\n        save(p,lines);\n        for(String line:load(p))System.out.println(\"[\"+line+\"]\");\n    }\n}\n"
      }
    ],
    "edge": {
      "ru": "Проверь пустой список и список с пустой строкой: это два разных содержимого.",
      "kk": "Бос тізім мен бос жолы бар тізімді тексер: мазмұндары әртүрлі.",
      "en": "Test an empty list and a list containing an empty line: these are different."
    }
  },
  "tp-test-cases": {
    "approaches": [
      {
        "title": {
          "ru": "Подход для сравнения",
          "kk": "Салыстыру тәсілі",
          "en": "One way to solve it"
        },
        "why": {
          "ru": "Раздели входы на три области: ниже, внутри и выше. Для каждой границы проверь точное значение и соседей. Сам метод можно написать проверками или через Math.min и Math.max.",
          "kk": "Кірістерді үш аймаққа бөл: төмен, ішінде, жоғары. Әр шектің өзін және көршілерін тексер. Әдісті шарттармен немесе Math.min және Math.max арқылы жазуға болады.",
          "en": "Partition inputs into below, inside and above. Test each edge and adjacent values. The implementation may use conditions or compose Math.min and Math.max."
        },
        "code": "import java.util.*;\nimport java.nio.file.*;\nimport java.io.*;\n\npublic class Main {\n    static int clamp(int value,int low,int high){\n        if(value<low)return low;if(value>high)return high;return value;\n    }\n\n    public static void main(String[] args) throws Exception {\n        Scanner in=new Scanner(System.in);\n        System.out.println(clamp(in.nextInt(),in.nextInt(),in.nextInt()));\n    }\n}\n"
      },
      {
        "title": {
          "ru": "Через min и max",
          "kk": "min және max арқылы",
          "en": "Compose min and max"
        },
        "why": {
          "ru": "Сначала не дай значению упасть ниже low, потом срежь максимум до high. Это работает при low ≤ high.",
          "kk": "Алдымен мәнді low-дан төмен түсірме, кейін high-дан асырма. Бұл low ≤ high кезінде дұрыс.",
          "en": "Raise the value to at least low, then cap it at high. This is valid when low ≤ high."
        },
        "code": "import java.util.*;\nimport java.nio.file.*;\nimport java.io.*;\n\npublic class Main {\n    static int clamp(int v,int low,int high){return Math.min(high,Math.max(low,v));}\n\n    public static void main(String[] args) throws Exception {\n        Scanner in=new Scanner(System.in);\n        System.out.println(clamp(in.nextInt(),in.nextInt(),in.nextInt()));\n    }\n}\n"
      }
    ],
    "edge": {
      "ru": "int MIN и MAX не требуют вычитания. Сравни напрямую, чтобы не создавать переполнение.",
      "kk": "int MIN және MAX үшін азайту қажет емес. Толып кетпеу үшін тікелей салыстыр.",
      "en": "Do not subtract to compare int MIN and MAX; direct comparisons avoid overflow."
    }
  },
};
