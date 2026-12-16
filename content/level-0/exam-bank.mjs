// Java SE 21: https://docs.oracle.com/javase/specs/jls/se21/html/index.html
// API: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/module-summary.html
// Git basics: https://git-scm.com/book/en/v2/Git-Basics-Recording-Changes-to-the-Repository
import {finalQuestions} from '../../assessments-upgrade.mjs';

export const examQuestions = finalQuestions.map(q => ({...q, topicId: q.id.split('-')[1]}));

// As in assessments-upgrade: RU~KK~EN; a single token is a literal common to all languages.
function local(value) {
  const [ru, kk = ru, en = ru] = value.split('~');
  return {ru, kk, en};
}
function domain(topicId) {
  return (slug, kind, code, question, choices, answer, why) => {
    examQuestions.push({
      id: 'exam-' + topicId + '-' + slug, topicId, kind, code,
      question: local(question), options: choices.map(local), answer, why: local(why)
    });
  };
}

// JLS §§3–5, 15.18, 16; Scanner.next(), nextInt(); java and javac launch modes.
const start = domain('start');
start('entry', 'repair', 'public class Main {\n    public void main(String[] args) {}\n}',
  'Какое слово добавить для обычного запуска java Main без preview?~Preview режимінсіз java Main арқылы іске қосу үшін қай сөзді қосу керек?~Which keyword must be added for java Main without preview features?',
  ['final','static','abstract','private'], 1,
  'В Java 21 без preview точку входа вызывают без создания объекта Main. Для этого метод должен быть static.~Java 21-де preview режимінсіз Main нысаны жасалмайды. Сондықтан бастапқы әдіс static болуы керек.~Java 21 without preview invokes the entry point without a Main instance, so main must be static.');
start('leading-zero', 'design', 'Scanner in = new Scanner("007 12");',
  'Как прочитать первый код без потери нулей, оставив 12 во входном потоке?~12 санын оқымай, алғашқы кодты нөлдерін сақтап қалай аламыз?~How do you read the first code with its zeros intact and leave 12 unread?',
  ['in.nextInt()','in.nextLine()','in.next()','in.nextDouble()'], 2,
  'next() возвращает текст одного токена. Числовой ввод потеряет нули, а nextLine() заберёт и 12.~next() бір бөлікті мәтін ретінде қайтарады. Санға түрленсе нөлдер жоғалады, ал nextLine() 12-ні де оқиды.~next() returns one token as text. Numeric parsing loses the zeros; nextLine() also consumes 12.');
start('wide-literal', 'repair', 'long views = 3000000000;',
  'Чем заменить литерал, сохранив точное число и тип переменной?~Сан мен айнымалы түрін өзгертпей, литералды немен алмастырамыз?~Which replacement preserves the exact value and variable type?',
  ['3000000000L','(long) 3000000000','3000000000.0','3000000000F'], 0,
  'Без L целочисленный литерал здесь должен уместиться в int ещё до присваивания или приведения типа.~L болмаса, бүтін литерал түрлендіруге немесе меншіктеуге дейін int ауқымына сыйып тұруы керек.~Without L this integer literal must fit in int before any assignment or cast happens.');
start('signed-byte', 'boundary', 'byte offset = 0;',
  'Какое значение нельзя подставить вместо 0 без приведения типа?~Қай мәнді түрлендірусіз 0 орнына қоюға болмайды?~Which value cannot replace 0 without a cast?',
  ['-128','127','-1','128'], 3,
  'Диапазон byte от −128 до 127 включительно. Для 128 нужен более широкий тип.~byte ауқымы −128-ден 127-ге дейін. 128 үшін кеңірек тип керек.~A byte ranges from −128 to 127 inclusive. Representing 128 requires a wider type.');
start('unassigned', 'diagnose', 'int seats;\nSystem.out.print(seats);',
  'Почему фрагмент внутри main не компилируется?~main ішіндегі үзінді неге компиляцияланбайды?~Why does this fragment inside main fail to compile?',
  ['Нет final~final жоқ~Missing final','Нет значения~Мән берілмеген~No value assigned','Нужен long~long керек~Requires long','Нужен println~println керек~Requires println'], 1,
  'Локальной переменной нужно присвоить значение до чтения. Нулевое значение по умолчанию получают поля int, а не такие переменные.~Жергілікті айнымалыны оқымас бұрын оған мән беру керек. Әдепкі нөл int өрісіне ғана беріледі, мұндай айнымалыға емес.~A local variable must be assigned before use. Unlike int fields, these locals do not default to zero.');
start('ticket-label', 'predict', 'int x = 2;\nSystem.out.print("B" + x + 3 + ":" + (x + 3));',
  'Как выглядит метка?~Белгі қалай көрінеді?~What is the resulting label?',
  ['B5:5','B23:23','B23:5','B5:23'], 2,
  'Слева уже строка, поэтому 2 и 3 дописываются по очереди. В скобках сначала получается сумма 5.~Сол жақта мәтін бар, сондықтан 2 мен 3 ретімен тіркеледі. Жақшаның ішінде алдымен 5 шығады.~The string on the left makes 2 and 3 append in sequence. Inside parentheses the numbers add to 5 first.');
start('whole-count', 'design', '',
  'Какой из этих типов точно хранит любое целое от 0 до 5 000 000 000?~Қай тип 0 мен 5 000 000 000 аралығындағы әр бүтін санды дәл сақтайды?~Which of these types stores every integer from 0 to 5,000,000,000 exactly?',
  ['short','int','float','long'], 3,
  'Предел int меньше 5 миллиардов. У float хватает диапазона, но не точности для всех соседних целых. long подходит.~int шегі 5 миллиардтан аз. float ауқымы жеткенімен, көршілес бүтіндерді түгел ажырата алмайды. long жарайды.~The int limit is too low. A float has the range but not enough precision for every adjacent integer; long does.');
start('input-limit', 'boundary', 'Scanner in = new Scanner("2147483648");',
  'Какой вызов прочитает число целиком как целое без исключения?~Қай шақыру санды ерекше жағдайсыз бүтін сан ретінде толық оқиды?~Which call reads the whole token as an integer without throwing?',
  ['in.nextLong()','in.nextInt()','in.nextShort()','in.nextByte()'], 0,
  'Число на единицу больше максимума int. nextInt() не округлит его, а выбросит InputMismatchException.~Сан int шегінен біреуге артық. nextInt() оны дөңгелектемейді, InputMismatchException тастайды.~The token exceeds the int maximum by one. nextInt() throws InputMismatchException instead of rounding.');
start('single-letter', 'diagnose', 'char section = "A";',
  'Какой тип у выражения справа?~Оң жақтағы өрнектің типі қандай?~What is the type of the expression on the right?',
  ['char','String','Character','char[]'], 1,
  'Двойные кавычки задают строку любой длины. Для одного символа типа char здесь нужны одинарные кавычки: \'A\'.~Қос тырнақша жолды білдіреді. Мұнда char үшін дара тырнақша керек: \'A\'.~Double quotes denote a string even at length one. Use single quotes for this char: \'A\'.');
start('payment-tag', 'repair', 'System.out.print("He said "OK"");',
  'Как записать строковый литерал, чтобы вывести He said "OK" вместе с кавычками?~He said "OK" мәтінін тырнақшаларымен шығару үшін қай литерал қажет?~Which string literal prints He said "OK" including both quotation marks?',
  ['"He said OK"','"He said \'OK\'"','"He said \\"OK\\""','"He said ""OK"""'], 2,
  'Последовательность \\" обозначает кавычку внутри строки и не завершает литерал.~Жол ішіндегі \\" тырнақшаны білдіреді де, литералды аяқтамайды.~Inside a string, \\" represents a quotation mark without ending the literal.');
start('class-directory', 'design', 'javac -d out Main.java',
  'Main без пакета успешно собран. Как запустить именно этот класс из текущей папки?~Пакетсіз Main компиляцияланды. Ағымдағы қалтадан осы класты қалай іске қосамыз?~Main has no package. After this successful build, how do you launch this class from the current folder?',
  ['java out.Main','java out/Main.class','javac out/Main.class','java -cp out Main'], 3,
  'Параметр -d задаёт папку сборки, а -cp указывает, где искать класс. out не входит в имя класса.~Жинақтау қалтасын -d көрсетеді, ал -cp класты қайдан іздеу керегін білдіреді. out класс атауына кірмейді.~The -d flag sets the output directory. The -cp flag points to the class root; out is not part of its name.');
start('float-token', 'boundary', 'float price = 0.5;',
  'Что нужно подставить вместо 0.5, чтобы получить тип float без явного приведения?~Айқын түрлендірусіз float алу үшін 0.5 орнына не қоямыз?~Which replacement gives a float literal without a cast?',
  ['0.5F','0.5D','0.5L','5e-1'], 0,
  'Без суффикса F или f дробный литерал имеет тип double, даже когда значение точно представимо как float.~F не f жұрнағынсыз бөлшек литералдың типі double, тіпті мән float түрінде дәл сақталса да.~Without the F or f suffix, this floating-point literal has type double even if its value fits a float exactly.');

// JLS §§14.9–16, 15.17, 15.23–24. Arithmetic, conditions, loops.
const flow = domain('flow');
flow('scale', 'repair', 'int k = 50000;\nlong area = k * k;',
  'Какая правая часть даст 2500000000?~Қай өрнек 2500000000 береді?~Which right-hand side yields 2500000000?',
  ['(long)(k * k)','(long) k * k','k * k + 0L','k * k * 1L'], 1,
  'При двух int переполнение происходит до записи в long. Расширь один множитель заранее.~Екі int көбейтілсе, long түріне жазғанға дейін шектен асады. Бір көбейткішті алдын ала long түріне ауыстыр.~Two ints overflow before assignment to long. Widen a factor before multiplication.');
flow('batch', 'design', 'int n = 0; // 0..1000',
  'Сколько коробок по 6 мест нужно для n предметов без пустых коробок?~n затқа алты орындық неше қорап керек? Бос қорапты санама.~How many boxes of capacity 6 are needed for n items, with no empty boxes?',
  ['n / 6','n / 6 + 1','(n + 5) / 6','n % 6'], 2,
  'Для неотрицательного n добавление 5 округляет деление на 6 вверх. При n = 0 ответ 0, при 6 ответ 1.~Теріс емес n үшін 5 қосу бөліндіні жоғары дөңгелектейді. 0 затқа 0 қорап, 6 затқа 1 қорап керек.~For nonnegative n, adding 5 before dividing by 6 rounds up. Zero needs no boxes; six needs one.');
flow('short-circuit', 'repair', 'int n = 0;\nboolean exact = n != 0 & 24 % n == 0;',
  'Как заменить & и избежать деления на ноль, проверяя ненулевой делитель 24?~24-тің нөл емес бөлгішін тексергенде нөлге бөлмеу үшін & орнына не қоямыз?~Which replacement for & safely tests for a nonzero divisor of 24?',
  ['|','||','^','&&'], 3,
  'Если n равен нулю, левая часть ложна. Только && здесь пропустит правую часть и вернёт false.~n нөл болса, сол жақ жалған. Мұнда тек && оң жақты есептемей false қайтарады.~At zero the left side is false. Only && skips the remainder here and returns false.');
flow('interval', 'boundary', 'boolean open = h > 9 && h < 18;',
  'Часы работы [9, 18). Какой час ошибочно отклонён?~Жұмыс уақыты [9, 18). Қай сағат қате қабылданбайды?~Hours are [9, 18). Which hour is wrongly rejected?',
  ['9','10','17','18'], 0,
  'Левая граница включена: нужно h >= 9. Час 18 уже за пределами интервала.~Сол жақ шек кіреді, сондықтан h >= 9 керек. 18 аралыққа кірмейді.~The lower endpoint is included, so use h >= 9. Hour 18 is already outside the interval.');
flow('negative-odd', 'diagnose', 'boolean odd = x % 2 == 1;',
  'Для какого целого x проверка нечётности неверна?~Қай бүтін x үшін тақтық тексерісі қате?~For which integer x does this oddness test fail?',
  ['0','-3','3','-4'], 1,
  'Остаток −3 % 2 равен −1, а не 1. Для обоих знаков подходит x % 2 != 0.~−3 % 2 қалдығы 1 емес, −1. Екі таңбаға да x % 2 != 0 жарайды.~The remainder of −3 % 2 is −1, not 1. Use x % 2 != 0 for both signs.');
flow('range-union', 'design', '',
  'Как отклонить целый балл s вне диапазона 0…100 включительно?~0…100 аралығына кірмейтін бүтін s балын қалай анықтаймыз?~Which condition rejects an integer score s outside the inclusive range 0…100?',
  ['s <= 0 || s >= 100','s < 0 && s > 100','s < 0 || s > 100','0 <= s && s <= 100'], 2,
  'Достаточно нарушить любую из двух границ. Сами 0 и 100 допустимы.~Бір шектен шығу жеткілікті. 0 мен 100 мәндеріне рұқсат етілген.~Crossing either bound is enough to reject a score. Both 0 and 100 are valid.');
flow('sentinel', 'design', 'int x = in.nextInt();\nwhile (?) {\n    sum += x;\n    x = in.nextInt();\n}',
  'Числа могут быть отрицательными. Остановись на первом нуле. Какое условие нужно?~Теріс сандар да кездеседі. Алғашқы нөлде тоқтау үшін қай шарт керек?~Numbers may be negative. Which condition stops at the first zero?',
  ['x > 0','x >= 0','x == 0','x != 0'], 3,
  'Цикл должен принимать оба знака, исключая только ноль. Условие проверяется до сложения.~Цикл екі таңбаны да қабылдап, тек нөлді өткізбейді. Шарт қосуға дейін тексеріледі.~Accept both signs and exclude only zero. The condition is checked before addition.');
flow('zero-trips', 'boundary', 'int k = 0;\ndo { k++; } while (k < n);',
  'Для какого n число повторений не равно n?~Қай n үшін қайталау саны n-ге тең емес?~For which n is the iteration count different from n?',
  ['0','1','2','5'], 0,
  'В do-while тело выполняется до первой проверки. Даже при n = 0 счётчик станет 1.~do-while денесі алғашқы тексеруге дейін орындалады. n = 0 болса да санауыш 1 болады.~A do-while executes before its first check. Even for n = 0 the counter reaches 1.');
flow('inner-break', 'predict', 'int count = 0;\nfor (int i = 0; i < 3; i++) {\n    for (int j = 0; j < 4; j++) {\n        if (j == 2) break;\n        count++;\n    }\n}\nSystem.out.print(count);',
  'Сколько раз выполнится count++?~count++ неше рет орындалады?~How often does count++ execute?',
  ['2','6','9','12'], 1,
  'break завершает только внутренний цикл. Три раза считаются j = 0 и j = 1.~break тек ішкі циклді аяқтайды. j = 0 және j = 1 үш реттен есептеледі.~The break exits only the inner loop. Each of the three passes counts j = 0 and j = 1.');
flow('missed-end', 'diagnose', 'for (int i = 0; i != 5; i += 2) {\n    System.out.println(i);\n}',
  'Какое значение i завершит этот цикл по условию?~Шарт бойынша цикл i-дің қай мәнінде аяқталады?~Which i value will stop this loop via its condition?',
  ['4','6','Никакое~Ешқайсысы~None','-2'], 2,
  'Из нуля с шагом 2 получаются только чётные значения, даже после переполнения int. Используй i < 5.~Нөлден 2 қадаммен тек жұп сандар шығады, int шегінен асса да. i < 5 шартын қолдан.~Starting at zero and adding 2 stays even, including after int overflow. Use i < 5.');
flow('tier-order', 'repair', 'if (score >= 50) return "PASS";\nif (score >= 90) return "A";\nreturn "FAIL";',
  'Что поставить вместо первого условия, чтобы 90 и выше получали A, а 50…89 получали PASS?~90 және одан жоғарыға A, 50…89 аралығына PASS беру үшін бірінші шартты немен алмастырамыз?~Which first condition gives A from 90 and PASS for 50…89?',
  ['score < 90','score > 50','score >= 50 || score < 90','score >= 50 && score < 90'], 3,
  'После return вторая проверка не выполняется. Из первой ветки нужно исключить баллы от 90.~return орындалса, екінші шарт тексерілмейді. Бірінші тармаққа 90 және одан жоғары балдар кірмеуі керек.~After return the second check never runs. Exclude scores of 90 and above from the first branch.');
flow('empty-body', 'diagnose', 'for (int i = 0; i < 3; i++);\n    System.out.print("X");',
  'Что заставляет программу вывести только одну X?~Бағдарлама неге X таңбасын бір рет қана шығарады?~Why is just one X printed?',
  ['; после for~for соңындағы ;~; after for','i++','i < 3','print вместо println~println орнына print~print instead of println'], 0,
  'Точка с запятой образует пустое тело цикла. Печать находится за ним, несмотря на отступ.~Нүктелі үтір циклдің бос денесін құрайды. Шегініске қарамастан, шығару циклден тыс.~The semicolon is an empty loop body. Despite the indentation, printing happens after the loop.');

// JLS §§8.4, 14.17, 15.12; LocalDate.plusDays.
const methods = domain('methods');
methods('copy', 'predict', 'static int inc(int x) { return ++x; }\n// main:\nint n = 4;\nSystem.out.print(inc(n) + ":" + n);',
  'Как изменятся результат и исходная переменная?~Нәтиже мен бастапқы айнымалы қалай өзгереді?~Which result and original value are printed?',
  ['4:5','4:4','5:4','5:5'], 2,
  'Параметр x получает копию числа. Увеличение копии не меняет n в main.~x параметрі санның көшірмесін алады. Көшірмені арттыру main ішіндегі n-ді өзгертпейді.~The parameter x gets a copy of the number. Incrementing it leaves n in main unchanged.');
methods('return-path', 'repair', 'static boolean paid(int due) {\n    if (due == 0) return true;\n    // ?\n}',
  'Оплачено только при due == 0. Чем завершить метод?~Тек due == 0 болса төленген. Әдісті қалай аяқтаймыз?~Only due == 0 means paid. How should the method end?',
  ['return;','break;','return true;','return false;'], 3,
  'При любом ненулевом долге метод обязан вернуть boolean. Пустой return годится только для void.~Қарыз нөлден өзгеше болса, әдіс boolean қайтаруы керек. Бос return тек void үшін жарайды.~A nonzero due still needs a boolean result. An empty return only works in a void method.');
methods('same-parameters', 'diagnose', 'static int read(int a) { return a; }\nstatic long read(int b) { return b; }',
  'Что мешает перегрузке?~Әдісті қайта жүктеуге не кедергі?~What prevents this overload?',
  ['Одинаковые сигнатуры~Сигнатуралары бірдей~Identical signatures','Оба static~Екеуі де static~Both static','int вместо long в return~return ішінде long орнына int~Returning int instead of long','Имена a и b разные~a мен b атаулары бөлек~Different names a and b'], 0,
  'Оба объявления задают read(int). Ни имя параметра, ни тип результата здесь не различают сигнатуры.~Екі әдіс те read(int). Параметр атауы мен нәтиже типі бұл сигнатураларды ажыратпайды.~Both declare read(int). Neither the parameter name nor the return type distinguishes these signatures.');
methods('date', 'boundary', 'static LocalDate tomorrow(LocalDate d) {\n    return d.plusDays(1);\n}',
  'Что вернётся для 2024-02-28?~2024-02-28 үшін не қайтады?~What is returned for 2024-02-28?',
  ['2024-03-01','2024-02-29','2024-02-28','2024-03-02'], 1,
  '2024 год високосный. plusDays учитывает длину месяца и возвращает новую дату.~2024 жыл кібісе жыл. plusDays ай ұзақтығын ескеріп, жаңа күнді қайтарады.~2024 is a leap year. plusDays accounts for month length and returns a new date.');
methods('repeatable-date', 'design', 'static boolean expired(LocalDate end) {\n    return end.isBefore(LocalDate.now());\n}',
  'Как сделать дату проверки явным входом для воспроизводимого теста?~Қайталанатын тест үшін тексеру күнін қалай жеке параметр қыламыз?~How can a repeatable test supply the reference date explicitly?',
  ['end.isBefore(end)','end.isBefore(LocalDate.now())','expired(LocalDate end, LocalDate today) → end.isBefore(today)','expired() → false'], 2,
  'Передай обе даты. Тогда один набор входов даёт тот же результат независимо от дня запуска.~Екі күнді де бер. Сонда нәтиже тесттің қай күні іске қосылғанына тәуелсіз болады.~Pass both dates so identical inputs give the same result regardless of when the test runs.');
methods('max-negative', 'boundary', 'static int bigger(int a, int b) {\n    return Math.max(0, Math.max(a, b));\n}',
  'Какая пара выявит ошибку поиска большего аргумента?~Қай жұп үлкен аргументті табудағы қатені көрсетеді?~Which pair exposes the bug in finding the larger argument?',
  ['0, 0','-5, 1','4, 4','-5, -2'], 3,
  'Настоящий максимум −2, но внешний Math.max подменяет его нулём. Нужны два отрицательных входа.~Дұрыс максимум −2, бірақ сыртқы Math.max оны нөлге ауыстырады. Екі теріс сан керек.~The actual maximum is −2, but the outer Math.max replaces it with zero. Both inputs must be negative.');
methods('scope', 'repair', 'static int points(boolean win) {\n    if (win) { int p = 3; }\n    return p;\n}',
  'Победа даёт 3 очка, иначе 0. Как заменить всё тело метода?~Жеңіске 3 ұпай, әйтпесе 0. Әдістің бүкіл денесін немен ауыстырамыз?~A win earns 3 points, otherwise 0. Which method body works?',
  ['return win ? 3 : 0;','if (win) return 3;','return win ? 0 : 3;','return win * 3;'], 0,
  'Переменная p видна только внутри блока if. Тернарный оператор возвращает нужное число в обоих случаях.~p тек if блогында көрінеді. Шартты өрнек екі жағдайда да керекті санды қайтарады.~The variable p is visible only in the if block. The conditional expression supplies a number on both paths.');
methods('void-result', 'diagnose', 'static void show(int n) { System.out.print(n); }\n// main:\nint count = show(3);',
  'Почему присваивание запрещено?~Неліктен меншіктеу мүмкін емес?~Why is the assignment illegal?',
  ['3 не int~3 int емес~3 is not int','void не даёт значения~void мән бермейді~void provides no value','Нужен println~println қажет~Needs println','Нужен long~long керек~Needs long'], 1,
  'Печать видна в консоли, но не передаёт число вызывающему коду. Для этого нужны int и return.~Басып шығару санды шақырған кодқа бермейді. Ол үшін int және return қажет.~Printing is observable in the console but does not supply a number to the caller. That needs int and return.');
methods('int-order', 'design', 'static int remaining(int capacity, int booked) { return capacity - booked; }',
  'Какой вызов проверит порядок параметров для 12 мест и 5 броней?~12 орын мен 5 бронь үшін параметрлер ретін қай тексеріс растайды?~Which check verifies argument order for 12 seats and 5 reservations?',
  ['remaining(5, 12) == 7','remaining(12, 12) == 0','remaining(12, 5) == 7','remaining(5, 5) == 0'], 2,
  'При равных значениях перестановку не заметить. Сначала передают вместимость, затем число броней.~Тең мәндер орын ауыстырса, қате байқалмайды. Алдымен сыйымдылық, одан кейін бронь саны беріледі.~Equal values hide a parameter swap. Supply capacity first, then the number reserved.');
methods('ignored-return', 'repair', 'static int apply(int n) { return n * 2; }\n// main:\nint amount = 7;\napply(amount);',
  'Чем заменить последнюю строку, чтобы в amount остался результат вызова?~Шақыру нәтижесін amount ішінде сақтау үшін соңғы жолды қалай өзгертеміз?~Which replacement keeps the call result in amount?',
  ['apply(14);','System.out.print(apply(amount));','int amount = apply(amount);','amount = apply(amount);'], 3,
  'Сам вызов не перезаписывает аргумент. Присвой результат уже объявленной переменной, не объявляй её повторно.~Шақыру аргументті өзгертпейді. Нәтижені бұрын жарияланған айнымалыға қайта жарияламай жаз.~Calling the method does not overwrite the argument. Assign to the existing variable; do not redeclare it.');
methods('overload-cast', 'diagnose', 'static int label(int n) { return 1; }\nstatic int label(double n) { return 2; }',
  'Какой вызов вернёт 1, а не 2?~Қай шақыру 2 орнына 1 қайтарады?~Which call returns 1 rather than 2?',
  ['label(5 / 2)','label(5 / 2.0)','label(2.0)','label((double) 2)'], 0,
  'Два операнда int дают целый результат деления. Перегрузку выбирают по типу аргумента, а не по его величине.~Екі int бөлінсе, бүтін нәтиже шығады. Әдіс мәніне емес, аргумент типіне қарай таңдалады.~Two int operands give an int quotient. Overload selection depends on argument type, not magnitude.');
methods('trace', 'design', 'static int total(int qty, int unit) {\n    int cost = qty * unit;\n    return cost;\n}',
  'Где поставить точку останова, чтобы увидеть и входы, и уже вычисленный cost в этом вызове?~Осы шақыруда аргументтер мен есептелген cost мәнін көру үшін тоқтау нүктесін қайда қоямыз?~Where should a breakpoint inspect both inputs and the computed cost in this call?',
  ['int cost = qty * unit;','return cost;','До вызова~Шақыруға дейін~Before the call','После выхода~Әдістен шыққан соң~After it returns'], 1,
  'Перед выполнением return произведение уже записано, а локальные переменные метода ещё доступны.~return орындалмай тұрып, көбейтінді жазылған және жергілікті айнымалылар әлі көрінеді.~At the return line multiplication is complete and the method’s local variables are still in scope.');

// JLS §§10, 14.14.2; String.substring, equals, isBlank, indexOf, length.
const arrays = domain('arrays');
arrays('snapshot', 'design', 'int[] scores = {4, 8};\nint[] saved = ?;\nscores[0] = 0;',
  'Как сохранить независимый снимок обеих оценок?~Екі бағаның тәуелсіз көшірмесін қалай сақтаймыз?~How can you keep an independent snapshot of both scores?',
  ['scores','new int[scores.length]','scores.clone()','new int[]{scores[0]}'], 2,
  'clone() копирует все элементы в новый массив. Простое присваивание ссылки оставит общий массив.~clone() барлық элементті жаңа массивке көшіреді. Сілтемені меншіктесең, массив ортақ болады.~clone() copies every int into a separate array. Assigning the reference would share the same array.');
arrays('end-index', 'repair', 'int sum = 0;\nfor (int i = 0; i <= a.length; i++) sum += a[i];',
  'Какое условие обходит весь массив и безопасно даже при длине ноль?~Қай шарт бүкіл массивті аралайды әрі бос массивке де қауіпсіз?~Which condition traverses the entire array safely even at length zero?',
  ['i <= a.length + 1','i < a.length - 1','i > 0','i < a.length'], 3,
  'Первый индекс равен 0, а последний на один меньше длины. При длине ноль тело не выполнится.~Бірінші индекс 0, соңғысы ұзындықтан бірге кем. Ұзындық нөл болса, цикл денесі орындалмайды.~Indexes run from zero to one less than length. For length zero the loop body never runs.');
arrays('loop-copy', 'diagnose', 'int[] a = {1, 2};\nfor (int x : a) x *= 2;',
  'Почему элементы остались прежними?~Неге элементтер өзгермеді?~Why did the elements stay unchanged?',
  ['x хранит копию~x көшірмені сақтайды~x holds a copy','Массив неизменяем~Массив өзгермейді~Arrays are immutable','Нужен double~double керек~Requires double','Цикл пуст~Цикл бос~No iterations'], 0,
  'x получает значение очередного элемента. Чтобы изменить сам массив, запиши результат в a[i].~x кезекті элементтің мәнін алады. Массивті өзгерту үшін нәтижені a[i] ұяшығына жаз.~Each x receives the current element value. To update the array, write the result to a[i].');
arrays('half-open', 'boundary', 'String id = "KZ-205-A";',
  'Как извлечь ровно 205?~Тек 205 бөлігін қалай аламыз?~How do you extract exactly 205?',
  ['id.substring(3, 5)','id.substring(3, 6)','id.substring(2, 6)','id.substring(3)'], 1,
  'Нужны индексы 3, 4, 5. Начало включается, а конечный индекс 6 уже нет.~3, 4, 5 индекстері қажет. Бастапқы индекс кіреді, соңғы 6 кірмейді.~Take indexes 3, 4 and 5. The start is included and the end index 6 is excluded.');
arrays('missing-colon', 'repair', 'int pos = line.indexOf(":");\nreturn line.substring(0, pos);',
  'Если двоеточия нет, верни всю строку. Что вставить после первой строки?~Қос нүкте болмаса, бүкіл жолды қайтар. Бірінші жолдан кейін не қосамыз?~Return the whole string if there is no colon. What belongs after the first line?',
  ['if (pos == 0) return line;','if (pos <= 0) return "";','if (pos < 0) return line;','if (pos > 0) return line;'], 2,
  'indexOf возвращает −1 при отсутствии символа. Ноль означает двоеточие в начале, и префикс тогда пуст.~Таңба жоқ болса, indexOf −1 қайтарады. Нөл қос нүктенің басында екенін білдіреді, демек префикс бос.~A missing character gives −1. Zero means a leading colon and therefore an empty prefix.');
arrays('blank', 'boundary', 'String s = " \\t";',
  'Чему равна пара s.isEmpty() и s.isBlank()?~s.isEmpty() және s.isBlank() не қайтарады?~Which pair does s.isEmpty() and s.isBlank() yield?',
  ['true, true','true, false','false, false','false, true'], 3,
  'Пробел и табуляция занимают место, поэтому строка не пуста. Оба символа пробельные.~Бос орын мен табуляция жолда екі орын алады. Жол бос емес, бірақ тек бос орын таңбаларынан тұрады.~The space and tab give a nonzero length, but both characters are whitespace.');
arrays('fresh-string', 'diagnose', 'String a = new String("ID");\nString b = new String("ID");',
  'Какая проверка истинна?~Қай тексеріс ақиқат?~Which check is true?',
  ['a.equals(b)','a == b','a.length() != b.length()','!b.equals(a)'], 0,
  'Созданы два разных объекта с одинаковым содержимым. == сравнивает ссылки, а String.equals сравнивает текст.~Мәтіні бірдей екі бөлек нысан жасалды. == сілтемелерді, String.equals мәтінді салыстырады.~These are distinct objects containing identical text. The == operator compares references; String.equals compares content.');
arrays('first-hit', 'design', 'for (int i = 0; i < tags.length; i++) {\n    if ("OK".equals(tags[i])) return i;\n}\nreturn ?;',
  'Какой результат однозначно обозначит отсутствие OK при любой длине массива?~Массив ұзындығына қарамастан OK табылмағанын қай нәтиже нақты көрсетеді?~Which result unambiguously signals no OK for every array length?',
  ['0','-1','tags.length - 1','1'], 1,
  'Индекс не бывает отрицательным. Ноль может быть первым совпадением, а length − 1 последним.~Индекс теріс болмайды. Нөл алғашқы, ал length − 1 соңғы сәйкестікті білдіруі мүмкін.~An index is never negative. Zero could be the first hit, and length − 1 could be the last.');
arrays('ragged', 'repair', 'int[][] grid = {{2}, {}, {3, 4}};\nfor (int r = 0; r < grid.length; r++)\n    for (int c = 0; ?; c++) sum += grid[r][c];',
  'Какое условие позволит сложить все три числа?~Қай шарт үш санның барлығын қосуға мүмкіндік береді?~Which condition includes all three numbers safely?',
  ['c < grid.length','c < grid[0].length','c < grid[r].length','c <= grid[r].length'], 2,
  'У строк разная длина. Проверяй текущую строку: для пустой внутренний цикл сразу завершится.~Жолдардың ұзындығы әртүрлі. Ағымдағы жолды тексер: бос жолда ішкі цикл бірден аяқталады.~Rows have different lengths. Check the current row; the inner loop skips an empty one.');
arrays('last-char', 'boundary', 'return s.charAt(s.length() - 1);',
  'Какая из строк вызовет ошибку индекса?~Қай жол индекс қатесін тудырады?~Which string triggers an index error?',
  ['"0"','"  "','"-"','""'], 3,
  'Для пустой строки индекс равен −1. Даже одиночный пробел имеет допустимый индекс 0.~Бос жол үшін индекс −1 болады. Бір бос орынның да жарамды 0 индексі бар.~An empty string gives index −1. Even a single space has a valid index zero.');
arrays('shift', 'predict', 'int[] a = {1, 2, 3};\nfor (int i = 1; i < a.length; i++) a[i] = a[i - 1];\nSystem.out.print(Arrays.toString(a));',
  'Каким станет массив после прохода слева направо?~Солдан оңға өткен соң массив қандай болады?~What is the array after this left-to-right pass?',
  ['[1, 1, 1]','[1, 1, 2]','[2, 3, 3]','[1, 2, 3]'], 0,
  'На втором шаге читается уже изменённый a[1]. Чтобы сдвинуть исходные значения вправо, иди с конца.~Екінші қадамда өзгерген a[1] оқылады. Бастапқы мәндерді оңға жылжыту үшін соңынан баста.~At the second step a[1] was already overwritten. To shift the original values right, start at the end.');
arrays('join', 'design', 'String[] parts = {"A", "B", "C"};',
  'Как собрать A/B/C без завершающего слеша?~Соңында қиғаш сызықсыз A/B/C қалай құралады?~How do you build A/B/C without a trailing slash?',
  ['Arrays.toString(parts)','String.join("/", parts)','parts.toString()','String.join("", parts)'], 1,
  'String.join помещает разделитель только между соседними элементами. Arrays.toString добавит скобки и запятые.~String.join бөлгішті тек көрші элементтер арасына қояды. Arrays.toString жақшалар мен үтірлер қосады.~String.join puts the separator only between elements. Arrays.toString would add brackets and commas.');

// JLS §§8.3–4, 8.8–10, 15.12.4.4. Object state, inheritance and data modeling.
const oop = domain('oop');
oop('shadow', 'repair', 'class Box {\n    private int size;\n    Box(int size) { size = size; }\n}',
  'Какая замена передаст полю значение параметра?~Қай өрнек параметр мәнін өріске жазады?~Which replacement assigns the parameter to the field?',
  ['size = this.size;','size = 0;','this.size = size;','this.size = this.size;'], 2,
  'Параметр скрывает одноимённое поле. this.size слева указывает на поле создаваемого объекта.~Параметр аттас өрісті көлегейлейді. Сол жақтағы this.size жаңа нысанның өрісін көрсетеді.~The parameter shadows the field of the same name. On the left, this.size selects the new object’s field.');
oop('shared', 'diagnose', 'class Meter {\n    static int value;\n    void tick() { value++; }\n}',
  'Почему два новых Meter делят один счётчик?~Екі жаңа Meter неге бір санауышты бөліседі?~Why do two new Meter instances share a counter?',
  ['int','tick()','Нет конструктора~Конструктор жоқ~No constructor declared','static'], 3,
  'Поле static принадлежит классу. Убери static, если каждому экземпляру нужен отдельный счётчик.~static өрісі класқа тиесілі. Әр нысанның өз санауышы болсын десең, static сөзін алып таста.~A static field belongs to the class. Remove static for a separate counter per instance.');
oop('dispatch', 'predict', 'class Plan { int fee() { return 10; } }\nclass Student extends Plan {\n    @Override int fee() { return 4; }\n}\n// main:\nPlan p = new Student();\nSystem.out.print(p.fee());',
  'Сколько начислят по фактическому тарифу?~Нақты тариф бойынша қанша есептеледі?~Which fee is actually charged?',
  ['4','10','14','0'], 0,
  'Ссылка имеет тип Plan, но объект создан как Student. Вызывается переопределённый метод экземпляра.~Сілтеме типі Plan, ал нысан Student. Нысанның қайта анықталған әдісі шақырылады.~The reference type is Plan but the object is a Student. The overridden instance method runs.');
oop('enum-state', 'design', '',
  'Как ограничить тип статуса тремя именованными вариантами NEW, PAID и SENT?~Күй типін NEW, PAID және SENT деген үш атаулы нұсқамен қалай шектейміз?~Which type defines just three named status constants NEW, PAID and SENT?',
  ['String','enum Status { NEW, PAID, SENT }','boolean','int'], 1,
  'enum перечисляет допустимые константы в самом типе. Если null недопустим, его нужно отклонять отдельно.~enum рұқсат етілген тұрақтыларды типтің өзінде тізеді. null жарамсыз болса, оны бөлек тексер.~An enum defines the named constants in the type itself. Reject null separately if it is not allowed.');
oop('overridden', 'repair', 'class Base { void pay(int n) {} }\nclass Card extends Base {\n    @Override void pay(long n) {}\n}',
  'Как исправить Card, сохранив именно переопределение?~Card ішінде әдісті қайта анықтауды қалай сақтаймыз?~How do you fix Card while keeping an actual override?',
  ['void pay() {}','void pay(long n) {}','void pay(int n) {}','static void pay(int n) {}'], 2,
  'Параметр long создаёт другую сигнатуру. Для переопределения здесь нужен тот же параметр int и нестатический метод.~long параметрі басқа сигнатура жасайды. Мұнда int параметрі бар статикалық емес әдіс керек.~A long parameter gives a different signature. This override requires an int parameter and an instance method.');
oop('withdraw-limit', 'boundary', 'boolean canPay(int fee) {\n    return fee > 0 && fee < balance;\n}',
  'Баланс 30. Какой платёж выявит ошибку, если разрешено потратить весь остаток, но не больше?~Қалдық 30. Барлығын жұмсауға болады, бірақ одан артық емес. Қай төлем қатені ашады?~Balance is 30. Which payment exposes the bug if spending exactly the balance is allowed?',
  ['1','29','31','30'], 3,
  'Равенство ошибочно запрещено строгим сравнением. Верхняя граница должна быть fee <= balance.~Қатаң салыстыру теңдікті өткізбейді. Жоғарғы шек fee <= balance болуы керек.~The strict comparison wrongly rejects equality. Use fee <= balance at the upper bound.');
oop('has-a', 'design', '',
  'У заказа есть адрес доставки, но заказ не является адресом. Как выразить связь?~Тапсырыстың жеткізу мекенжайы бар, бірақ тапсырыс мекенжай емес. Байланысты қалай көрсетеміз?~An order has a delivery address but is not an address. How should you model this?',
  ['class Order { private Address address; }','class Order extends Address {}','class Address extends Order {}','class Order { static Address address; }'], 0,
  'Поле экземпляра хранит адрес конкретного заказа. Наследование означало бы подтип, а static разделил бы адрес между всеми заказами.~Нысан өрісі нақты тапсырыстың мекенжайын сақтайды. Мұрагерлік ішкі типті білдіреді, static мекенжайды бәріне ортақ етеді.~An instance field holds the address for this order. Inheritance describes a subtype; static would share one address.');
oop('empty-name', 'boundary', 'boolean valid(String name) {\n    return !name.isBlank();\n}',
  'Имя должно существовать и содержать непробельный символ. Какой вход вызовет исключение вместо false?~Атау бос болмауы және бос орыннан өзге таңба қамтуы керек. Қай мән false орнына ерекше жағдай тудырады?~A name must exist and contain a non-whitespace character. Which input throws instead of returning false?',
  ['""','null','" "','"\\t"'], 1,
  'У null нельзя вызвать isBlank(). Сначала проверь name != null и соедини условия через &&.~null арқылы isBlank() шақырылмайды. Алдымен name != null деп тексеріп, шарттарды && арқылы біріктір.~You cannot invoke isBlank() on null. Check name != null first and combine the checks with &&.');
oop('record-access', 'repair', 'record Point(int x, int y) {}\n// class View:\nPoint p = new Point(2, 3);',
  'Как в другом классе верхнего уровня получить первую координату?~Басқа жоғарғы деңгейлі кластан бірінші координатаны қалай аламыз?~How can another top-level class read the first coordinate?',
  ['p.getX()','p.x','p.x()','Point.x()'], 2,
  'Запись автоматически получает открытый метод x(). Поле x закрыто, а getX() не создаётся.~record автоматты түрде ашық x() әдісін алады. x өрісі жабық, getX() жасалмайды.~The record generates a public x() accessor. Its field is private and getX() is not generated.');
oop('default-constructor', 'diagnose', 'class User {\n    User(String name) {}\n}\n// main:\nUser u = new User();',
  'Какой конструктор существует в этом классе?~Бұл класта қай конструктор бар?~Which constructors exist in this class?',
  ['User()','User(), User(String)','User(Object)','User(String)'], 3,
  'Конструктор по умолчанию не создаётся, если уже объявлен конструктор. Передай строку или добавь User() явно.~Конструктор жарияланса, әдепкі конструктор жасалмайды. Жол бер немесе User() конструкторын өзің жаз.~Declaring a constructor prevents the default one from being generated. Supply a string or declare User() explicitly.');
oop('defensive', 'design', 'class Results {\n    private final int[] data = {1, 2};\n    int[] scores() { return ?; }\n}',
  'Как вернуть все оценки, не разрешив вызывающему менять внутренний массив через результат?~Нәтиже арқылы ішкі массивті өзгертуге жол бермей, барлық бағаны қалай қайтарамыз?~How do you return all scores without exposing the internal array to writes through the result?',
  ['data.clone()','data','this.data','new int[data.length]'], 0,
  'final защищает ссылку от переназначения, но не элементы. Копия int[] отделяет их от вызывающего кода.~final сілтемені қайта меншіктеуден қорғайды, элементтерді емес. int[] көшірмесі оларды бөлек сақтайды.~final protects the reference against reassignment, not the elements. A copy of int[] isolates the caller.');
oop('super-call', 'repair', 'class Item { Item(int id) {} }\nclass Book extends Item {\n    Book(int id) { /* ? */ }\n}',
  'Какую первую инструкцию вставить, чтобы передать id родителю?~id мәнін ата-класқа беру үшін қандай бірінші нұсқау қажет?~Which first statement passes id to the parent constructor?',
  ['this(id);','super(id);','Item(id);','super();'], 1,
  'У Item нет конструктора без параметров. super(id) вызывает имеющийся, а this(id) здесь зациклил бы вызов конструктора и не скомпилируется.~Item параметрсіз конструкторға ие емес. super(id) бар конструкторды шақырады. this(id) өзіне жүгінеді де, компиляцияланбайды.~Item has no no-argument constructor. super(id) invokes the existing one; this(id) would be a recursive constructor call and fail to compile.');

// JLS §§4.5, 11, 14.20; Files.readString; List.remove; Set.add; Map.getOrDefault.
const collections = domain('collections');
collections('catch-order', 'repair', 'try { Integer.parseInt(s); }\ncatch (RuntimeException e) { log(e); }\ncatch (NumberFormatException e) { retry(); }',
  'Как сохранить отдельную обработку ошибки формата и других RuntimeException?~Пішім қатесі мен өзге RuntimeException жағдайларын бөлек өңдеу үшін не істейміз?~Which order handles format errors separately from other runtime exceptions?',
  ['Exception → NumberFormatException','RuntimeException → Exception','NumberFormatException → RuntimeException','RuntimeException → NumberFormatException'], 2,
  'NumberFormatException является подтипом RuntimeException. Общий обработчик первым сделал бы второй недостижимым.~NumberFormatException дегеніміз RuntimeException ішкі типі. Жалпы өңдегіш бірінші тұрса, екіншісіне кезек жетпейді.~NumberFormatException is a subtype of RuntimeException. Catching the broader type first makes the later handler unreachable.');
collections('file', 'diagnose', 'static String load(Path path) {\n    return Files.readString(path);\n}',
  'Какое проверяемое исключение нужно обработать или объявить?~Қай тексерілетін ерекше жағдайды өңдеу немесе жариялау керек?~Which checked exception must be handled or declared?',
  ['NumberFormatException','NullPointerException','IllegalArgumentException','IOException'], 3,
  'Чтение файла может завершиться IOException. Добавь throws IOException к объявлению метода или обработай ошибку внутри.~Файлды оқығанда IOException болуы мүмкін. Әдіске throws IOException қос немесе қатені ішінде өңде.~A file read may throw IOException. Add throws IOException to the method declaration or handle it inside.');
collections('order', 'design', '',
  'Как хранить уникальные теги, перебирая их в порядке первого добавления?~Бірегей тегтерді алғаш қосылған ретімен аралау үшін қалай сақтаймыз?~Which collection stores unique tags and iterates in first-insertion order?',
  ['LinkedHashSet<String>','HashSet<String>','ArrayList<String>','TreeSet<String>'], 0,
  'LinkedHashSet убирает повторы и помнит порядок вставки. TreeSet сортирует, а HashSet не обещает порядок.~LinkedHashSet қайталануды жояды әрі қосылу ретін сақтайды. TreeSet сұрыптайды, HashSet ретке кепілдік бермейді.~LinkedHashSet enforces uniqueness and insertion order. TreeSet sorts instead; HashSet gives no such order guarantee.');
collections('remove-value', 'repair', 'List<Integer> ids = new ArrayList<>(List.of(9, 1, 7, 1));',
  'Как удалить первую единицу по значению независимо от её позиции?~Алғашқы 1 санын орнына тәуелсіз, мәні бойынша қалай жоямыз?~Which call removes the first 1 by value regardless of position?',
  ['ids.remove(1)','ids.remove(Integer.valueOf(1))','ids.removeAll(List.of(1))','ids.remove("1")'], 1,
  'Аргумент int выбирает индекс, даже если он случайно совпал. Integer включает remove(Object), удаляющий первое совпадение.~int аргументі индексті көрсетеді, бұл жерде тек кездейсоқ сәйкес келеді. Integer алғашқы сәйкестікті жоятын remove(Object) әдісін таңдайды.~An int selects an index, which only coincidentally works here. Integer selects remove(Object) for the first equal value.');
collections('empty-list', 'boundary', 'List<String> names = new ArrayList<>();\nnames.set(0, "Ada");',
  'Что произойдёт при первой записи в этот пустой список?~Осы бос тізімге алғаш жазғанда не болады?~What happens on the first write to this empty list?',
  ['[Ada]','[]','IndexOutOfBoundsException','UnsupportedOperationException'], 2,
  'set заменяет существующий элемент, а размер пока ноль. Для первого элемента вызови add.~set бар элементті ауыстырады, ал өлшем әзірге нөл. Бірінші элемент үшін add қолдан.~set replaces an existing element, but size is zero. Use add for the first element.');
collections('nullable-map', 'boundary', 'Map<String, Integer> points = new HashMap<>();\npoints.put("A", null);\nSystem.out.print(points.getOrDefault("A", 0));',
  'Что напечатается при существующем ключе с пустым значением null?~Бар кілттің мәні null болса, не шығады?~What is printed when the key exists with a null value?',
  ['0','A','NullPointerException','null'], 3,
  'Значение по умолчанию используется при отсутствии ключа. Ключ A существует, а возвращаемый Integer здесь не распаковывается.~Әдепкі мән кілт жоқ кезде ғана алынады. A кілті бар, мұнда Integer типі int түріне ауыспайды.~The fallback applies only to a missing key. A exists, and the returned Integer is not unboxed here.');
collections('generic-primitive', 'repair', 'List<int> ages = new ArrayList<>();',
  'Какой тип элементов позволит добавлять значения int и читать их обратно как int без явных приведений?~int мәндерін қосып, айқын түрлендірусіз қайтадан int ретінде оқу үшін қандай тип керек?~Which element type allows adding int values and reading them as int without explicit casts?',
  ['Integer','Object','Number','Long'], 0,
  'Аргумент типа должен быть ссылочным. Integer позволяет автоматически упаковать int и распаковать ненулевое значение обратно.~Тип аргументі сілтемелік болуы керек. Integer арқылы int автоматты түрде оралады, ал null емес мән қайта ашылады.~A type argument must be a reference type. Integer supports boxing int and unboxing non-null values.');
collections('fixed-list', 'diagnose', 'List<String> names = List.of("A");\nnames.add("B");',
  'Почему add завершится ошибкой?~add неге қатемен аяқталады?~Why does add fail?',
  ['String~String типінен~String elements','List.of не допускает изменений~List.of өзгертуге жол бермейді~List.of is unmodifiable','Индекс 1 занят~1 индексі бос емес~Index 1 is occupied','Нужен final~final керек~Missing final'], 1,
  'List.of создаёт неизменяемый по составу список. Для добавления элементов скопируй его в новый ArrayList.~List.of құрамы өзгермейтін тізім жасайды. Элементтер қосу үшін оны жаңа ArrayList ішіне көшір.~List.of returns an unmodifiable list. Copy it to a new ArrayList before adding elements.');
collections('duplicates', 'predict', 'Set<String> ids = new HashSet<>();\nids.add("AA");\nboolean changed = ids.add(new String("AA"));\nSystem.out.print(changed + ":" + ids.size());',
  'Что сообщит повторная регистрация того же кода?~Бір кодты қайта тіркегенде не шығады?~What does registering an equal code again report?',
  ['true:2','true:1','false:1','false:2'], 2,
  'Для строк с одинаковым содержимым множество не создаёт вторую запись. add возвращает false, потому что состав не изменился.~Мәтіні бірдей жолдар жиынға бір рет кіреді. Құрамы өзгермегендіктен add false қайтарады.~Equal strings share a single set entry. add returns false because the set did not change.');
collections('queue', 'design', '',
  'Как обработать заявки в порядке поступления и получить null при пустой очереди?~Өтінімдерді келу ретімен өңдеп, бос кезекте null алу үшін не істейміз?~Which ArrayDeque operations process arrivals in FIFO order and return null when empty?',
  ['addLast / removeFirst','addFirst / pollFirst','addLast / pollLast','addLast / pollFirst'], 3,
  'Вставка в конец и извлечение из начала сохраняют очередь. В отличие от removeFirst, pollFirst на пустой очереди вернёт null.~Соңына қосып, басынан алу кезек ретін сақтайды. Бос кезекте removeFirst емес, pollFirst null қайтарады.~Insert at the back and take from the front. Unlike removeFirst, pollFirst returns null on an empty deque.');
collections('finally', 'diagnose', 'try {\n    Integer.parseInt("x");\n    System.out.print("A");\n} catch (NumberFormatException e) {\n    System.out.print("B");\n} finally {\n    System.out.print("C");\n}',
  'Какой след оставит ошибка формата?~Пішім қатесінен кейін қандай тізбек шығады?~Which trace results from the format error?',
  ['BC','ABC','AC','B'], 0,
  'Преобразование прерывает блок до A. Подходящий catch выводит B, после чего finally выводит C.~Түрлендіру A-ға дейін үзіледі. Сәйкес catch B шығарады, содан кейін finally C шығарады.~Parsing interrupts the try block before A. The matching catch prints B, then finally prints C.');
collections('throw', 'design', 'static void checkAge(int age) {\n    if (age < 0) { /* ? */ }\n}',
  'Как явно отклонить неверный аргумент непроверяемым исключением?~Жарамсыз аргументті тексерілмейтін ерекше жағдаймен қалай қабылдамаймыз?~How can this method explicitly reject an invalid argument with an unchecked exception?',
  ['throws IllegalArgumentException;','throw new IllegalArgumentException();','return;','new IllegalArgumentException();'], 1,
  'new только создаёт объект. throw передаёт исключение вызывающему коду, а throws применяется в объявлении метода.~new тек нысан жасайды. throw ерекше жағдай тастайды, ал throws әдіс жариялауында қолданылады.~new only constructs an object. throw raises the exception; throws belongs in a method declaration.');

// Pro Git ch. 2; https://git-scm.com/docs/gitignore and git-status.
const git = domain('git');
git('tracked-output', 'diagnose', 'git ls-files -- out/Main.class\nout/Main.class\n# .gitignore:\n*.class',
  'Почему изменения Main.class по-прежнему видны в git status?~Main.class өзгерістері неге git status ішінде әлі көрінеді?~Why do changes to Main.class still show in git status?',
  ['Нужен **.class~**.class керек~Needs **.class','Мешает out/~out/ кедергі~Because it is in out/','Файл уже отслеживается~Файл бұрыннан бақылауда~Already tracked','Нужен push~push керек~Needs a push'], 2,
  'git ls-files показывает файл в индексе. Правила игнорирования сами по себе не прекращают отслеживание.~git ls-files файлдың индексте барын көрсетеді. Елемеу ережесі бұрынғы бақылауды өздігінен тоқтатпайды.~git ls-files shows the file in the index. Ignore rules alone do not stop tracking a file.');
git('local-only', 'diagnose', 'git add -- README.md\ngit commit -m "Document Java version"',
  'Коммит сохранился локально. Какого шага не хватает для отправки ветки в уже настроенный GitHub-репозиторий?~Коммит жергілікті сақталды. Бапталған GitHub репозиторийіне тармақты жіберу үшін қай қадам жетіспейді?~The commit succeeded locally. Which step publishes the branch to the configured GitHub remote?',
  ['git fetch','git pull','git log','git push'], 3,
  'commit записывает локальную историю. push передаёт коммиты на удалённый сервер при наличии прав.~commit жергілікті тарихты сақтайды. Рұқсат болса, push коммиттерді қашықтағы серверге жібереді.~commit records local history. With appropriate permissions, push sends commits to the remote.');
git('clone', 'design', '',
  'Проект уже существует на сервере. Что скопирует репозиторий с историей в новую папку?~Жоба серверде бар. Репозиторийді тарихымен бірге жаңа қалтаға не көшіреді?~A project already exists on the server. How do you copy the repository and its history into a new folder?',
  ['git clone <url>','git init','git add <url>','git status'], 0,
  'clone создаёт локальную копию существующего репозитория. init в пустой папке начинает новую историю без загрузки проекта.~clone бар репозиторийді жергілікті жерге көшіреді. Бос қалтадағы init жобаны жүктемей жаңа тарих бастайды.~clone creates a local copy of an existing repository. In an empty directory, init starts one without downloading the project.');
git('short-history', 'design', '',
  'Как увидеть до трёх последних коммитов текущей ветки по одной строке без патчей?~Ағымдағы тармақтың соңғы үш коммитін өзгеріс мәтінінсіз бір-бір жолдан қалай көреміз?~How do you list up to three recent commits on this branch, one line per commit without patches?',
  ['git status --short','git log -3 --oneline','git diff --stat','git log -3 -p'], 1,
  'Опция -3 ограничивает число коммитов, а --oneline выбирает короткое представление. Флаг -p добавляет патчи.~Жазба санын -3 шектейді, --oneline қысқа пішімді таңдайды. Ал -p өзгерістер мәтінін қосады.~The -3 limit selects up to three commits and --oneline shortens each entry. The -p flag adds patches.');
git('root-ignore', 'boundary', '# .gitignore\n/out/',
  'В корневом .gitignore только это правило. Какой новый файл оно скроет?~Түбірдегі .gitignore ішінде тек осы ереже бар. Ол қай жаңа файлды жасырады?~This is the only rule in the root .gitignore. Which new file does it ignore?',
  ['src/out/A.class','output/A.class','out/A.class','src/out.txt'], 2,
  'Начальный слеш привязывает шаблон к корню проекта, конечный обозначает каталог. Вложенный src/out не подходит.~Бастапқы қиғаш сызық үлгіні түбірге бекітеді, соңғысы қалтаны білдіреді. Ішкі src/out сәйкес келмейді.~The initial slash anchors this pattern at the root, and the trailing slash requires a directory. Nested src/out does not match.');
git('unstage', 'repair', 'git status --short\nM  Main.java',
  'HEAD уже существует. Как убрать только Main.java из подготовленных изменений, сохранив правку на диске?~HEAD бар. Дискідегі түзетуді сақтап, тек Main.java файлын индекстен қалай шығарамыз?~HEAD exists. How do you unstage just the Main.java change while preserving the edit on disk?',
  ['git diff -- Main.java','git add -- Main.java','git show HEAD:Main.java','git restore --staged -- Main.java'], 3,
  'С --staged команда восстанавливает версию в индексе из HEAD. Рабочий файл не меняется.~--staged индекстегі нұсқаны HEAD бойынша қалпына келтіреді. Жұмыс файлы өзгермейді.~With --staged, restore updates the index from HEAD. The working file remains unchanged.');
git('deletion', 'repair', 'git status --short\n D Notes.txt\n M Main.java',
  'Удаление Notes.txt намеренное. Как подготовить только его, не затрагивая Main.java?~Notes.txt әдейі жойылды. Main.java өзгерісін қоспай, тек жоюды қалай дайындаймыз?~Notes.txt was deliberately deleted. How do you stage that deletion alone without including Main.java?',
  ['git add -u -- Notes.txt','git add -A','git add -- Main.java','git diff -- Notes.txt'], 0,
  'Опция -u учитывает изменения и удаления отслеживаемых файлов. Указанный путь ограничивает действие одним файлом.~Алдын ала бақыланатын файлдардың өзгеруі мен жойылуын -u ескереді. Жол әрекетті бір файлмен шектейді.~The -u option stages changes and deletions for tracked files. The path limits it to the named file.');
git('new-file', 'boundary', 'git status --short\n?? Demo.java',
  'В корне только одно изменение. Что покажет обычный git diff до добавления файла в индекс?~Түбірде бір ғана өзгеріс бар. Файлды индекске қоспай тұрып, жай git diff не көрсетеді?~This is the only change. What will plain git diff show before staging the new file?',
  ['+ Demo.java','Ничего~Ештеңе~No output','?? Demo.java','Весь файл~Бүкіл файл~The whole file'], 1,
  'Знак ?? означает новый неотслеживаемый файл. Обычный diff не включает его содержимое.~?? белгісі жаңа файлдың әлі бақыланбайтынын білдіреді. Жай diff оның мазмұнын көрсетпейді.~The ?? marks an untracked file. Plain diff does not include its contents.');
git('reproduce', 'design', '',
  'Что добавить в README консольного приложения, чтобы новичок повторил запуск из чистого клона?~Жаңадан көшірілген консольдік жобаны бастаушы іске қосуы үшін README ішіне не қосамыз?~Which README addition helps a beginner reproduce the console app from a fresh clone?',
  ['git log','Снимок IDE~IDE суреті~IDE screenshot','JDK, команды, ввод и результат~JDK, командалар, кіріс пен нәтиже~JDK, commands, input and output','Список классов~Кластар тізімі~Class list'], 2,
  'Версия JDK и команды задают условия запуска. Пример ввода с ожидаемым выводом позволяет проверить результат.~JDK нұсқасы мен командалар іске қосу жолын көрсетеді. Кіріс пен күтілетін шығыс мысалы нәтижені тексеруге көмектеседі.~The JDK version and commands establish the environment. Sample input and expected output let readers verify the run.');
git('amend-plan', 'repair', 'git status --short\n M README.md\n?? Draft.txt',
  'README.md уже отслеживается. Как записать только его правку в новый коммит, оставив черновик вне истории?~README.md бақылауда. Жобаға нобайды қоспай, тек README.md өзгерісін жаңа коммитке қалай жазамыз?~README.md is tracked. How do you commit only its edit while keeping the draft out of history?',
  ['git add -A && git commit -m "Docs"','git commit -m "Docs"','git add -- Draft.txt && git commit -m "Docs"','git add -- README.md && git commit -m "Docs"'], 3,
  'В индексе пока нет изменений. Добавь только README.md, иначе широкая команда add -A захватит и черновик.~Индексте әзірге өзгеріс жоқ. Тек README.md қос, өйткені add -A нобайды да қамтиды.~Nothing is staged yet. Add only README.md; a broad add -A would include the draft.');
git('compare', 'boundary', 'git status --short\nM  Price.java\n M Tax.java',
  'Для какого файла обычный git diff покажет непроиндексированные изменения?~Жай git diff қай файлдың индекске қосылмаған өзгерісін көрсетеді?~Which file has unstaged changes visible to plain git diff?',
  ['Tax.java','Price.java','Оба~Екеуі де~Both','Ни один~Ешқайсысы~Neither'], 0,
  'Буква M справа показывает отличие рабочего файла от индекса. Для Price.java изменение уже подготовлено.~Оң жақтағы M жұмыс файлының индекстен өзгеше екенін көрсетеді. Price.java өзгерісі дайындалған.~An M in the second column marks a working-tree change relative to the index. Price.java is already staged.');
git('sync', 'diagnose', 'git fetch origin',
  'Получены новые коммиты origin/main. Почему файлы текущей ветки main остались прежними?~origin/main жаңа коммиттері алынды. Неге ағымдағы main тармағындағы файлдар өзгермеді?~New origin/main commits arrived. Why are the current main files unchanged?',
  ['Нет git add~git add жоқ~Missing git add','fetch не объединяет ветки~fetch тармақтарды біріктірмейді~fetch does not integrate changes','Нужен push~push керек~Needs push','Нужен init~init керек~Needs init'], 1,
  'fetch обновляет данные об удалённой ветке, но не сливает её с текущей. Перед объединением можно изучить различия.~fetch қашықтағы тармақ туралы деректі жаңартады, бірақ оны ағымдағы тармақпен біріктірмейді. Алдымен айырмасын көруге болады.~fetch updates remote-tracking information without merging it into the current branch. You can inspect differences before integration.');
