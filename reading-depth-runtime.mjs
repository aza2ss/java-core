import { foundationDepth } from './reading-depth-foundations.mjs';
import { objectDepth } from './reading-depth-objects.mjs';

export const readingDepth = { ...foundationDepth, ...objectDepth };

// Keep the original three URLs and saved reading IDs. Prerequisites belong
// *before* the first practice set, even on a bookmarked legacy route.
const tr = (ru, kk, en) => ({ru, kk, en});
const introduction = [
  {
    title: tr('Что именно устанавливаем', 'Нені орнатамыз?', 'What do we install?'),
    text: tr(
      'Алгоритм — последовательность шагов решения, программа — их запись на языке, который можно выполнить. Для разработки выбери JDK 21. В комплект входят компилятор `javac`, средства запуска и библиотеки. JRE — среда выполнения: JVM (виртуальная машина) вместе с библиотеками и другими компонентами для запуска. Второй установщик JRE для этого курса не нужен.\n\nСхема сборки: Main.java → javac → Main.class (байт-код) → JVM → вывод. Если изменишь текст и запустишь старый класс без повторной сборки, увидишь старый результат.',
      'Алгоритм — есепті шешу қадамдарының реті. Бағдарлама — осы қадамдардың орындалатын тілде жазылған нұсқасы. Бағдарлама жасау үшін JDK 21 таңда. Оның құрамында `javac` компиляторы, іске қосу құралдары мен кітапханалар бар. JRE — орындау ортасы: JVM (виртуалды машина), кітапханалар және іске қосуға қажет өзге бөліктер. Курста JRE-ні бөлек орнату қажет емес.\n\nҚұрастыру реті: Main.java → javac → Main.class (байт-код) → JVM → нәтиже. Бастапқы мәтінді өзгертіп, қайта құрастырмай ескі класты іске қоссаң, бұрынғы нәтиже шығады.',
      'An algorithm is a sequence of steps for solving a problem. A program expresses those steps in executable form. Install JDK 21 for development. It includes the `javac` compiler, launch tools and libraries. JRE refers to the runtime environment: the JVM (Java Virtual Machine), libraries and other components needed to run code. No separate JRE installation is necessary for this course.\n\nBuild path: Main.java → javac → Main.class (bytecode) → JVM → output. Edit the source and run the old class without rebuilding: the old output will appear.'
    )
  },
  {
    title: tr('Читаем Main.java по строкам', 'Main.java файлын жолмен талдау', 'Read Main.java line by line'),
    text: tr(
      '1. `public class Main` объявляет общедоступный класс Main. В нашем проекте имя файла совпадает с именем класса. Регистр важен.\n\n2. В обычном Java 21 без экспериментальных возможностей `public` открывает метод для запуска, `static` связывает его с классом, `void` означает отсутствие возвращаемого значения. Имя точки входа — `main`. В круглых скобках объявлен параметр `String[] args`: массив строк из командной строки.\n\n3. Точка в `System.out.println` ведёт к потоку вывода, затем к его методу. В скобках вызова — текст. Точка с запятой завершает инструкцию. Две пары фигурных скобок ограничивают класс и метод.',
      '1. `public class Main` жалпыға қолжетімді Main класын жариялайды. Жобамызда файл мен класс атауы бірдей. Бас және кіші әріптерді ажырат.\n\n2. Тәжірибелік мүмкіндіктері қосылмаған Java 21-де `public` әдісті сырттан іске қосуға мүмкіндік береді, `static` оны класқа байланыстырады, `void` мән қайтарылмайтынын білдіреді. Кіру әдісінің атауы — `main`. Жай жақшада `String[] args` параметрі, яғни командалық жолдан берілген жолдар массиві жарияланған.\n\n3. `System.out.println` жазуындағы нүктелер арқылы шығыс ағынына, одан әдіске өтеміз. Шақыру жақшасының ішінде мәтін бар. Нүктелі үтір нұсқауды аяқтайды. Екі жұп ирек жақша класс пен әдістің шегін белгілейді.',
      '1. `public class Main` declares a publicly accessible class named Main. In this project the filename matches the class name, including case.\n\n2. In standard Java 21 without preview features, `public` makes the method accessible to the launcher, `static` associates it with the class, and `void` means no value is returned. The entry method is named `main`. Parentheses enclose its parameter `String[] args`, an array of command-line strings.\n\n3. The dots in `System.out.println` select the output stream and then its method. The call takes text in parentheses. A semicolon ends the statement. Two pairs of braces enclose the class and method bodies.'
    ),
    code: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, Java!");\n    }\n}'
  },
  {
    title: tr('Что хранит имя', 'Атау нені білдіреді?', 'What a name stands for'),
    text: tr(
      'В `int seats = 4;` тип `int` задаёт целое число, `seats` — имя переменной, а справа от `=` стоит её начальное значение. В следующей строке новое значение заменяет старое: сначала вычисляется правая часть. В отличие от числа, текст `"4"` имеет тип `String`. Знак `+` с текстом соединяет части: `"A" + 4` даёт `A4`.\n\nПредскажи, что изменится, если заменить первый `print` на `println`.',
      '`int seats = 4;` жолында `int` бүтін сан түрін, `seats` айнымалы атауын білдіреді. `=` белгісінің оң жағында бастапқы мән тұр. Келесі жолда алдымен оң жақ есептеледі, содан кейін жаңа мән ескісінің орнына жазылады. Саннан айырмашылығы, `"4"` мәтінінің түрі — `String`. Мәтінмен бірге қолданылған `+` бөліктерді біріктіреді: `"A" + 4` нәтижесі — `A4`.\n\nАлғашқы `print` орнына `println` қойсаң не өзгеретінін болжа.',
      'In `int seats = 4;`, the type `int` specifies an integer, `seats` is the variable name and the value to the right of `=` initializes it. The next line evaluates the right side first and replaces the old value. Unlike a number, the text `"4"` has type `String`. With text, `+` joins parts: `"A" + 4` produces `A4`.\n\nPredict what changes if the first `print` becomes `println`.'
    ),
    code: 'int seats = 4;\nseats = seats - 1;\nSystem.out.print("Seats: ");\nSystem.out.println(seats);'
  }
];
const arithmetic = {
  title: tr('Целые группы и остаток', 'Толық топтар мен қалдық', 'Whole groups and the remainder'),
  text: tr(
    'Пусть `Scanner` прочитал два целых: 17 билетов, по 5 на листе. Сложение `+` и вычитание `-` меняют количество, умножение `*` даёт число билетов на полных листах. В выражении `17 / 5` оба числа целые: результат 3, дробная часть отбрасывается к нулю. `17 % 5` даёт 2 билета вне полных листов. Проверка: `3 * 5 + 2 == 17`, где `==` сравнивает значения.\n\nДля отрицательного числа `-17 / 5` даёт −3, а `-17 % 5` даёт −2. Если целочисленный делитель равен нулю, обе операции при выполнении вызывают `ArithmeticException`. Проверь пример на 15, 16 и 0 билетах: ожидай `3 0`, `3 1` и `0 0`.',
    '`Scanner` екі бүтін сан оқыды: 17 билет, әр параққа 5 билеттен сыяды. Қосу `+` мен азайту `-` санды өзгертеді, көбейту `*` толық парақтардағы билет санын береді. `17 / 5` өрнегіндегі екі сан да бүтін: бөлшек бөлігі нөлге қарай алынып тасталып, 3 шығады. `17 % 5` толық парақтарға кірмеген 2 билетті береді. Тексеру: `3 * 5 + 2 == 17`. Мұндағы `==` мәндерді салыстырады.\n\nТеріс сан үшін `-17 / 5` нәтижесі −3, ал `-17 % 5` нәтижесі −2. Бүтін бөлгіш нөл болса, екі амал да орындалу кезінде `ArithmeticException` туғызады. 15, 16 және 0 билетпен тексер: `3 0`, `3 1` және `0 0` шығуы керек.',
    'Suppose a `Scanner` read two integers: 17 tickets, 5 per sheet. Addition `+` and subtraction `-` change a quantity; multiplication `*` recovers the tickets on full sheets. Both operands in `17 / 5` are integers. The result is 3: the quotient is truncated toward zero. `17 % 5` gives the 2 tickets left over. Check: `3 * 5 + 2 == 17`, where `==` compares values.\n\nFor negative input, `-17 / 5` gives −3 and `-17 % 5` gives −2. A zero integer divisor causes `ArithmeticException` at run time for either operator. Try 15, 16 and 0 tickets. Expect `3 0`, `3 1` and `0 0`.'
  ),
  code: 'int tickets = 17;\nint perSheet = 5;\nint full = tickets / perSheet;\nint rest = tickets % perSheet;\nSystem.out.println(full + " " + rest);'
};
readingDepth.start = [
  [...introduction, ...foundationDepth.start[0]],
  [arithmetic, ...foundationDepth.start[1]],
  foundationDepth.start[2]
];
