import { foundationNotes } from './foundations-plus.mjs';
// Java 21. Short investigations complement the deep dives accessible by legacy URL.
export const lessonsByTrack = {};
const t = (ru, kk, en) => ({ru, kk, en});
const literal = value => t(value,value,value);
function question(id, prompt, alternatives, why) {
  // Rotate answers reproducibly without tying the correct index to the language.
  const answer = [...id].reduce((n,c) => n + c.charCodeAt(0),0) % alternatives.length;
  const options = alternatives.map(a => typeof a==='string'?literal(a):a);
  options.splice(answer,0,options.shift());
  return {prompt, options, answer, why};
}
function unit(id, title, goal, theory, plain, body, alternatives, investigate, modify, meta={}) {
  const {members='',imports='',command=false,input='',...links}=meta;
  const lines = (source,pad) => source.split('\n').map(line => ' '.repeat(pad)+line).join('\n');
  const code=command?body:(imports ? imports+'\n\n':'')+'public class Main {\n'+
    (members?lines(members,4)+'\n\n':'')+
    '    public static void main(String[] args)'+(meta.throws?' throws Exception':'')+' {\n'+lines(body,8)+'\n    }\n}';
  const prompt=command?t('Что вернёт последняя команда?','Соңғы команда нені қайтарады?','What will the last command report?'):
    t('Что появится в консоли?','Консольде не шығады?','What will appear in the console?');
  const predict=question(id,prompt,alternatives,investigate);
  return {id,title,goal,theory,plain,code,input,output:alternatives[0],predict,investigate,modify,...links};
}
const print = expression => 'System.out.println('+expression+');';
const util = 'import java.util.*;';
const scan = 'Scanner in = new Scanner(System.in);\n';
lessonsByTrack.intro = [
  unit('bytecode',t('От алгоритма до JVM','Алгоритмнен JVM-ге дейін','From algorithm to JVM'),
    t('Проследить путь от исходника до результата','Бастапқы кодтан нәтижеге дейінгі жолды түсіну','Trace a program from source to output'),
    t('Алгоритм задаёт точные шаги решения. Программа записывает их на языке, например Java. Сервер может выполнять такой алгоритм для каждого запроса. JDK 21 содержит компилятор javac и средства запуска. JRE означает среду выполнения: JVM и необходимые библиотеки. Отдельная установка JRE не нужна.',
      'Алгоритм есепті шешудің нақты қадамдарын белгілейді. Бағдарлама оларды Java сияқты тілде жазады. Сервер осындай алгоритмді әр сұрау үшін орындай алады. JDK 21 құрамында javac компиляторы мен іске қосу құралдары бар. JRE — орындау ортасы: JVM және қажетті кітапханалар. JRE-ні бөлек орнатудың қажеті жоқ.',
      'An algorithm specifies precise steps. A program expresses them in a language such as Java. A server might execute those steps for every request. JDK 21 includes the javac compiler and launch tools. JRE means the runtime environment: the JVM and required libraries. You do not need a separate JRE installation.'),
    t('Main.java — рецепт. Компилятор переводит его в байт-код Main.class, который понимает виртуальная машина. Перевести рецепт и приготовить блюдо — разные действия.',
      'Main.java — ас мәзірінің рецепті. Компилятор оны виртуалды машина түсінетін Main.class байт-кодына аударады. Рецептті аудару мен тамақты дайындау екі түрлі әрекет.',
      'Main.java is a recipe. The compiler translates it into Main.class bytecode for the virtual machine. Translating a recipe and cooking it are separate steps.'),
    print('"Ready"'),['Ready','Main.class','"Ready"'],
    t('javac создаёт файл, а java Main запускает класс. В консоль попадает только текст внутри кавычек.',
      'javac файл жасайды, ал java Main класты іске қосады. Консольге тек тырнақша ішіндегі мәтін шығады.',
      'javac creates a file; java Main launches the class. Only the text inside the quotes is printed.'),
    t('Замени Ready на своё имя. Запусти снова. Локально выполни javac --release 21 Main.java и затем java Main.',
      'Ready орнына атыңды жаз. Қайта іске қос. Компьютерде javac --release 21 Main.java, кейін java Main орында.',
      'Change Ready to your name. Run again. Locally, use javac --release 21 Main.java followed by java Main.'),
    {legacy:'start/1'}),
  unit('project',t('Первый проект','Алғашқы жоба','Your first project'),
    t('Выбрать JDK 21 и запустить Main.java','JDK 21 таңдап, Main.java файлын іске қосу','Choose JDK 21 and run Main.java'),
    t('В IntelliJ IDEA выбери New Project → Java, укажи JDK 21. В src создай Java Class с именем Main без пакета. Замени содержимое Main.java целиком. Нажми Run у метода main. В терминале проверь java -version и javac -version: IDE и терминал могут выбирать разные JDK.',
      'IntelliJ IDEA ортасында New Project → Java таңдап, JDK 21 көрсет. src ішінде пакетсіз Main атты Java Class жаса. Main.java файлын толық ауыстыр. main әдісінің жанындағы Run батырмасын бас. Терминалда java -version мен javac -version тексер: орта мен терминал әртүрлі JDK таңдауы мүмкін.',
      'In IntelliJ IDEA choose New Project → Java and select JDK 21. Inside src create a Java Class named Main with no package. Replace the entire Main.java file. Press Run next to main. Check java -version and javac -version in the terminal: the IDE and terminal may select different JDKs.'),
    t('IDE — рабочий стол. JDK — набор инструментов. Редактор курса уже настроен, а локальную копию собираешь сам.',
      'IDE — жұмыс үстелі, JDK — құралдар жинағы. Курс редакторы дайын, жергілікті көшірмені өзің құрастырасың.',
      'The IDE is your desk. The JDK is your toolkit. The course editor is configured; you also learn to build a local copy.'),
    '// First launch\n'+print('"v1"'),['v1','First launch','Main'],
    t('От // до конца строки идёт комментарий. Он не выводится.','// белгісінен жол соңына дейінгі түсініктеме экранға шықпайды.','From // to the end of the line is a comment, not output.'),
    t('Измени только комментарий. Сравни результат с заменой v1 на v2.','Тек түсініктемені өзгерт. Нәтижені v1 орнына v2 жазғандағы нәтижемен салыстыр.','Edit only the comment. Compare this with changing v1 to v2.')),
  unit('entry',t('Анатомия main','main құрылымы','Anatomy of main'),
    t('Прочитать объявление метода слева направо','Әдіс жарияланымын солдан оңға оқу','Read a method declaration from left to right'),
    t('public class Main объявляет открытый класс. В обычном Java 21 public открывает метод, static позволяет вызвать его без экземпляра, void означает отсутствие возвращаемого значения. main — имя метода входа. В круглых скобках String[] args объявляет массив аргументов запуска. Фигурные скобки ограничивают тела класса и метода. Точка с запятой завершает вызов.',
      'public class Main ашық класты жариялайды. Қалыпты Java 21-де public әдісті ашады, static оны объектісіз шақыруға мүмкіндік береді, void мән қайтарылмайтынын білдіреді. main — кіру әдісінің атауы. Жай жақшада String[] args іске қосу аргументтерінің массивін жариялайды. Ирек жақшалар класс пен әдістің шегін белгілейді. Нүктелі үтір шақыруды аяқтайды.',
      'public class Main declares a public class. In ordinary Java 21, public exposes the method, static allows a call without an instance, void means it returns no value. main is the entry method. Inside parentheses, String[] args declares an array of launch arguments. Braces delimit class and method bodies. A semicolon ends the call.'),
    t('Имя Main — адрес здания, main — вход. Выполняются инструкции внутри, не вывеска.','Main — ғимараттың мекенжайы, main — кіреберіс. Маңдайша емес, ішкі нұсқаулар орындалады.','Main is the building address; main is the entrance. You follow instructions inside, not the sign.'),
    print('"main"')+'\n'+print('"Main"'),['main\nMain','Main\nmain','mainMain'],
    t('Строки внутри main выполняются сверху вниз. Регистр текста сохраняется.','main ішіндегі жолдар жоғарыдан төмен орындалады. Әріп регистрі сақталады.','Statements inside main run top to bottom. Letter case is preserved.'),
    t('Поменяй вызовы местами, не меняя имя класса.','Класс атауын өзгертпей шақырулардың орнын ауыстыр.','Swap the calls without renaming the class.')),
  unit('lines',t('Строки чека','Чек жолдары','Receipt lines'),
    t('Управлять пробелами и переносами','Бос орын мен жаңа жолды басқару','Control spaces and line breaks'),
    t('System.out — стандартный поток вывода. print пишет значение, println дополнительно завершает строку. Java не вставляет пробел между вызовами. Двойные кавычки обозначают границы текста.',
      'System.out — стандартты шығыс ағыны. print мәнді шығарады, println оған қоса жолды аяқтайды. Java шақырулар арасына бос орын қоспайды. Қос тырнақша мәтіннің шегін белгілейді.',
      'System.out is the standard output stream. print writes a value; println also ends the line. Java inserts no automatic space between calls. Double quotes delimit text.'),
    t('Представь курсор: print оставляет его рядом, println сдвигает на новую строку.','Меңзерді елестет: print оны қасында қалдырады, println жаңа жолға көшіреді.','Imagine a cursor: print leaves it beside the text; println moves it to the next line.'),
    'System.out.print("Tea ");\n'+print('"250"')+'\n'+print('"KZT"'),['Tea 250\nKZT','Tea250\nKZT','Tea\n250\nKZT'],
    t('Пробел уже входит в "Tea ". Перенос появляется только после 250.','Бос орын "Tea " ішінде бар. Жаңа жол тек 250 санынан кейін басталады.','The space is part of "Tea ". The line ends only after 250.'),
    t('Собери визитку: имя и город на одной строке, профессия на следующей.','Атың мен қалаңды бір жолға, мамандығыңды келесі жолға шығаратын визитка жаса.','Make a business card: name and city on one line, occupation on the next.')),
  unit('diagnostics',t('Ошибка до или после запуска?','Қате іске қосылғанға дейін бе, кейін бе?','Before or after launch?'),
    t('Отличать синтаксическую ошибку от ошибки результата','Синтаксис пен нәтиже қатесін ажырату','Distinguish syntax errors from incorrect results'),
    t('Компилятор отвергает незакрытые кавычки и пропущенную точку с запятой. Читай первую диагностику и проверь предыдущую строку. Исключение возникает уже при выполнении. Третий случай: программа завершается нормально, но печатает не то, что требовалось.',
      'Компилятор жабылмаған тырнақша мен жетіспейтін нүктелі үтірді қабылдамайды. Алғашқы хабарламаны оқып, алдыңғы жолды тексер. Ерекше жағдай орындалу кезінде болады. Үшінші жағдай: бағдарлама дұрыс аяқталып, бірақ талап етілмеген нәтиже шығарады.',
      'The compiler rejects unclosed quotes and missing semicolons. Read the first diagnostic and check the preceding line. Exceptions occur during execution. A third possibility: the program finishes normally but prints the wrong result.'),
    t('Компилятор знает грамматику, но не знает, как должен выглядеть твой билет.','Компилятор тіл ережесін біледі, бірақ билетіңнің пішінін білмейді.','The compiler knows grammar, not what your ticket should look like.'),
    'System.out.print("Gate");\n'+print('"7"'),['Gate7','Gate 7','Gate\n7'],
    t('Обе инструкции верны, но разделитель отсутствует.','Екі нұсқау да дұрыс, бірақ бөлгіш жоқ.','Both statements are legal, but there is no separator.'),
    t('Исправь вывод на Gate 7. Потом удали одну точку с запятой, прочитай сообщение и восстанови код.','Нәтижені Gate 7 етіп түзет. Бір нүктелі үтірді алып, хабарламаны оқы да, кодты қалпына келтір.','Fix the output to Gate 7. Remove a semicolon, read the diagnostic and repair it.'),{legacy:'start/3'})
];

// Keep translations side by side. A slash in Java is plain text; only | separates languages.
const words = line => {
  const parts=line.split(/(?<!\|)\|(?!\|)/u);
  if (parts.length !== 3) throw Error('Expected three translations: '+line);
  return t(...parts);
};
function lesson(id,title,goal,theory,plain,body,answers,why,modify,meta={}) {
  return unit(id,words(title),words(goal),words(theory),words(plain),body,answers,words(why),words(modify),meta);
}
const check=(id,prompt,options,why)=>question(id,words(prompt),options,words(why));
lessonsByTrack.variables=[
  lesson('assignment','Объявление и присваивание|Жариялау және меншіктеу|Declaration and assignment',
    'Обновить число мест|Орын санын жаңарту|Update a seat count',
    'Объявление задаёт тип и имя. Локальной переменной до чтения нужно присвоить значение. При присваивании сначала вычисляется правая часть. Запись x + 1 прибавляет единицу, x - 1 вычитает её. Для имени из двух слов удобно camelCase.|Жариялау түр мен атауды анықтайды. Жергілікті айнымалыны оқымас бұрын оған мән бер. Меншіктеу кезінде алдымен оң жақ есептеледі. x + 1 бірге арттырады, x - 1 бірге азайтады. Екі сөзден тұратын атауға camelCase ыңғайлы.|A declaration specifies type and name. Assign a local variable before reading it. Assignment evaluates the right side first. x + 1 adds one and x - 1 subtracts one. Use camelCase for multiword names.',
    'Имя на табло то же, число меняется.|Тақтадағы атау сол күйі, сан өзгереді.|The label on the display stays; its number changes.',
    'int freeSeats = 8;\nint snapshot = freeSeats;\nfreeSeats = 6;\n'+print('snapshot'),['8','6','0'],
    'snapshot получил копию восьмёрки, а не связь с freeSeats.|snapshot сегіз санының көшірмесін алды, freeSeats-пен байланыс орнамайды.|snapshot received a copy of eight, not a link to freeSeats.',
    'Выведи оба числа через пробел. Перенеси копирование после обновления.|Екі санды бос орынмен бөл. Көшіруді жаңартудан кейін жаса.|Print both numbers separated by a space. Move the copy after the update.'),
  lesson('whole','Целые типы|Бүтін сан түрлері|Integer widths',
    'Выбрать тип для большого счётчика|Үлкен санауышқа түр таңдау|Choose a large counter type',
    'byte, short, int и long хранят целые со знаком в 8, 16, 32 и 64 битах соответственно. Максимум int — 2147483647. Суффикс L задаёт литерал long. Переполнение целого не вызывает исключения.|byte, short, int, long таңбалы бүтін сандарды тиісінше 8, 16, 32, 64 битте сақтайды. int ең үлкен мәні — 2147483647. L жұрнағы long литералын көрсетеді. Бүтін санның тасуы ерекше жағдай туғызбайды.|byte, short, int and long hold signed integers in 8, 16, 32 and 64 bits respectively. The int maximum is 2147483647. L marks a long literal. Integer overflow does not throw an exception.',
    'На одометре после последней отметки счёт начинается заново.|Есептегіш соңғы белгіден кейін басына оралады.|An odometer wraps around after its final mark.',
    'long users = 5000000000L;\nint visits = 2147483647;\n'+print('visits + 1'),['-2147483648','2147483648','5000000000'],
    'Оба операнда int, сумма переходит к минимуму int. Тип users не влияет.|Екі операнд та int, қосынды ең кіші int мәніне өтеді. users түрі әсер етпейді.|Both operands are int, so the sum wraps to the int minimum. The type of users is irrelevant.',
    'Замени 1 на 1L. Почему теперь ответ положительный?|1 орнына 1L жаз. Нәтиже неге оң болды?|Replace 1 with 1L. Why is the result positive now?'),
  lesson('fraction','Приближённые числа|Жуық сандар|Approximate numbers',
    'Отличать преобразование от округления|Түрлендіру мен дөңгелектеуді ажырату|Distinguish conversion from rounding',
    'Дробный литерал по умолчанию имеет тип double, суффикс F задаёт float меньшей точности. Приведение к int отбрасывает дробную часть конечного числа в диапазоне int в сторону нуля.|Бөлшек литералдың қалыпты түрі double, F жұрнағы дәлдігі төменірек float түрін береді. int ауқымындағы ақырлы санды int түріне келтіргенде бөлшек бөлік нөлге қарай алынып тасталады.|A decimal literal defaults to double. F selects the lower-precision float. Casting a finite value in int range to int truncates the fraction toward zero.',
    'Убираем цифры после точки, не ищем ближайшее целое.|Нүктеден кейінгі цифрларды алып тастаймыз, ең жақын бүтінді іздемейміз.|Drop digits after the point; do not choose the nearest integer.',
    'double reading = -3.9;\n'+print('(int) reading'),['-3','-4','3'],
    'Отбрасывание дроби приближает отрицательное число к нулю.|Бөлшекті алып тастау теріс санды нөлге жақындатады.|Truncating a negative number moves it toward zero.',
    'Сравни приведение 3.9 и 0.99. Запиши результаты через пробел.|3.9 және 0.99 сандарын түрлендіріп, бос орынмен бөл.|Cast 3.9 and 0.99. Print both results separated by a space.',{legacy:'flow/1'}),
  lesson('literals','Флаг, символ и текст|Белгі, таңба және мәтін|Flags, characters and text',
    'Различать кавычки и типы|Тырнақша мен түрлерді ажырату|Recognize literal types',
    'boolean принимает true или false. char хранит одну кодовую единицу UTF-16 в одинарных кавычках, String — ссылочный тип для текста в двойных кавычках. Переменную final можно присвоить лишь один раз.|boolean true немесе false мәнін алады. char бір тырнақшадағы UTF-16 кодтық бірлігін сақтайды, String — қос тырнақшадағы мәтінге арналған сілтемелік түр. final айнымалысына мән бір рет беріледі.|boolean holds true or false. char stores a single UTF-16 code unit written in single quotes. String is a reference type for double-quoted text. A final variable may be assigned only once.',
    'Короткий код места, подпись и занятость — три разных поля билета.|Орын белгісі, жазу және бос еместік — билеттің үш бөлек өрісі.|A seat letter, label and occupied flag are separate ticket fields.',
    'final char row = \'A\';\nboolean booked = false;\nString place = "Row " + row;\n'+print('place + ": " + booked'),['Row A: false','Row A: 0','Row 65: false'],
    'Текст слева от + превращает операцию в соединение строк. false не заменяется нулём.|+ сол жағындағы мәтін жолдарды біріктіреді. false нөлге айналмайды.|Text on the left makes + concatenate. false is not converted to zero.',
    'Добавь номер 12 сразу после буквы ряда.|Қатар әрпінен кейін бірден 12 санын қос.|Append seat number 12 directly after the row letter.'),
  lesson('tokens','Ввод по словам|Сөзбен енгізу|Token input',
    'Прочитать текст, int и long|Мәтін, int және long оқу|Read text, an int and a long',
    'import позволяет написать короткое имя Scanner. new Scanner(System.in) создаёт читатель стандартного ввода. next() пропускает разделители и читает одно слово; nextInt() ждёт целое. Порядок вызовов задаёт формат.|import Scanner атауын қысқаша жазуға мүмкіндік береді. new Scanner(System.in) стандартты кірісті оқиды. next() бөлгіштерді өткізіп, бір сөз оқиды, nextInt() бүтін сан күтеді. Шақыру реті пішімді анықтайды.|import lets us use the short name Scanner. new Scanner(System.in) creates a standard input reader. next() skips delimiters and takes one token; nextInt() expects an integer. Call order defines the format.',
    'Читатель берёт следующую карточку, а не весь стол.|Оқырман үстелді түгел емес, келесі карточканы алады.|The reader picks up the next card, not the entire pile.',
    scan+'String name = in.next();\nint age = in.nextInt();\nlong balance = in.nextLong();\n'+print('name + ": " + age')+'\n'+print('balance'),['Aida: 18\n3000000000','18: Aida\n3000000000','Aida: 18\n2147483647'],
    'Три вызова читают ровно три токена. Первые два образуют строку Aida: 18. Баланс 3000000000 помещается в long, поэтому он выводится целиком на следующей строке.|Үш шақыру үш токен оқиды. Алғашқы екеуінен Aida: 18 жолы құралады. 3000000000 теңгерімі long түріне сыяды да, келесі жолға түгел шығады.|Three calls read three tokens. The first two produce Aida: 18. The balance 3000000000 fits in long, so it is printed in full on the next line.',
    'Замени nextLong() на nextInt(), не меняя ввод. Посмотри на ошибку чтения и верни nextLong(). Затем прочитай вторую сумму и выведи её отдельно, не прибавляя к балансу.|Кірісті өзгертпей nextLong() орнына nextInt() жаз. Оқу қатесін көріп, nextLong() қайтар. Кейін тағы бір сома оқып, теңгерімге қоспай бөлек шығар.|Replace nextLong() with nextInt() without changing the input. Observe the input error and restore nextLong(). Then read and print a second amount without adding it to the balance.',{imports:util,input:'Aida 18 3000000000',legacy:'start/2'}),
  lesson('read-line','Ввод целой строки|Толық жолды оқу|Whole-line input',
    'Не потерять пробелы в названии|Атаудағы бос орындарды сақтау|Preserve spaces inside a name',
    'nextLine() забирает остаток текущей строки без перевода строки. После nextInt() он может быть пуст. Если по условию название начинается со следующей строки, закончи текущую отдельным вызовом.|nextLine() ағымдағы жолдың қалғанын жол ауыстыру белгісінсіз алады. nextInt() соңында қалдық бос болуы мүмкін. Атау келесі жолдан басталса, ағымдағысын бөлек шақырумен аяқта.|nextLine() consumes the remainder of the current line without its terminator. After nextInt() it may be empty. If the title starts on the next line, consume the current remainder separately.',
    'Чтение слова оставляет закладку перед концом строки.|Сөзді оқу белгіні жол соңының алдында қалдырады.|Reading a token leaves a bookmark before the line ending.',
    scan+'int id = in.nextInt();\nin.nextLine();\nString name = in.nextLine();\n'+print('id + ":" + name'),['2:New Town','2:New','2:'],
    'Первый nextLine завершил строку с 2, второй получил оба слова.|Алғашқы nextLine 2 бар жолды аяқтады, екіншісі екі сөзді де алды.|The first nextLine finishes the line containing 2; the second reads both words.',
    'Убери первый nextLine и объясни пустое название. Верни его.|Бірінші nextLine шақыруын алып, бос атауды түсіндір. Оны қайта қой.|Remove the first nextLine, explain the blank name, then restore it.',{imports:util,input:'2\nNew Town'})
];

lessonsByTrack.operators=[
  lesson('receipt','Цена покупки|Сатып алу құны|Purchase price',
    'Применить приоритет операций|Амалдардың ретін қолдану|Apply operator precedence',
    'Умножение (*) и деление (/) выполняются раньше сложения (+) и вычитания (-). Скобки меняют порядок. Для точной суммы храни целые тиыны, выбирая тип по максимальному итогу.|Көбейту (*) мен бөлу (/) қосу (+) мен азайтудан (-) бұрын орындалады. Жақша ретті өзгертеді. Дәл сома үшін бүтін тиын сақта, түрді ең үлкен нәтижеге сай таңда.|Multiplication (*) and division (/) bind more tightly than addition (+) and subtraction (-). Parentheses change grouping. For exact prices store integer minor units and size the type for the maximum total.',
    'Доставка оплачивается раз за заказ, а не за каждую вещь.|Жеткізу ақысы әр затқа емес, бір тапсырысқа төленеді.|Shipping is charged once per order, not per item.',
    'long price = 150;\nint count = 3;\nlong fee = 50;\n'+print('price * count + fee'),['500','600','7950'],
    'Сначала 150 × 3 = 450, затем плюс 50.|Алдымен 150 × 3 = 450, содан кейін 50 қосылады.|First 150 × 3 = 450, then add 50.',
    'Прими оплату 1000. Выведи стоимость и сдачу на разных строках.|1000 қабылда. Құн мен қайтарымды бөлек жолдарға шығар.|Accept 1000. Print the cost and change on separate lines.'),
  lesson('division','Среднее без потерь|Дәл орташа мән|A fractional average',
    'Выбрать тип до деления|Бөлуге дейін түр таңдау|Choose the type before dividing',
    'Если оба операнда целые, / отбрасывает дробную часть к нулю. При делении целого на ноль возникает ArithmeticException. Присваивание в double после деления потерянные цифры не вернёт.|Екі операнд та бүтін болса, / бөлшекті нөлге қарай алып тастайды. Бүтінді нөлге бөлсең ArithmeticException туады. Кейін double түріне жазу жоғалған цифрларды қайтармайды.|With two integer operands, / truncates toward zero. Integer division by zero throws ArithmeticException. Storing the quotient in a double afterwards cannot recover the fraction.',
    'Разрезать пирог нужно до раздачи, а не после.|Бәлішті таратқаннан кейін емес, оған дейін бөлу керек.|Slice the pie before handing it out, not afterwards.',
    'double mean = (4 + 7) / 2;\n'+print('mean'),['5.0','5.5','6.0'],
    '11 / 2 сначала даёт int 5, затем 5 превращается в 5.0.|11 / 2 алдымен int 5 береді, содан кейін 5.0 болады.|11 / 2 gives int 5 first; conversion then yields 5.0.',
    'Замени 2 на 2.0. Найди среднее трёх оценок 4, 4 и 5.|2 орнына 2.0 жаз. 4, 4, 5 бағаларының орташа мәнін тап.|Change 2 to 2.0. Average the three grades 4, 4 and 5.'),
  lesson('remainder','Деление с остатком|Қалдықпен бөлу|Quotient and remainder',
    'Разложить время на единицы|Уақытты бірліктерге жіктеу|Split a duration into units',
    'Для целых операция % возвращает остаток. Если он не нулевой, знак совпадает со знаком делимого: -17 % 5 равно -2. Делитель не должен быть нулём. Частное даёт число полных групп.|Бүтін сандар үшін % қалдықты береді. Нөлден өзге қалдықтың таңбасы бөлінгіштікімен бірдей: -17 % 5 нәтижесі -2. Бөлгіш нөл болмауы керек. Бөлінді толық топ санын береді.|For integers % returns the remainder. A nonzero remainder has the sign of the dividend: -17 % 5 is -2. The divisor must be nonzero. The quotient counts full groups.',
    'Минуты сверх полных часов — то, что осталось в последней группе.|Толық сағаттан артылған минуттар — соңғы топтағы қалдық.|Minutes beyond the full hours are the partly filled group.',
    'int minutes = 135 - 10;\n'+print('minutes / 60 + " " + minutes % 60'),['2 5','2 15','2.5'],
    '125 = 2 × 60 + 5. Текстовый пробел разделяет числа.|125 = 2 × 60 + 5. Мәтіндік бос орын сандарды бөледі.|125 = 2 × 60 + 5. The space separates the numbers.',
    'Разложи 3725 секунд на часы, минуты и секунды. Проверь: 1 2 5.|3725 секундты сағат, минут, секундқа бөл. Тексер: 1 2 5.|Split 3725 seconds into hours, minutes and seconds. Check: 1 2 5.'),
  lesson('updates','Счётчик и касса|Санауыш пен касса|Counter and till',
    'Отличить значение выражения от нового состояния|Өрнек мәні мен жаңа күйді ажырату|Separate an expression value from updated state',
    'Как отдельные инструкции ++ и -- меняют число на единицу. В выражении x++ отдаёт прежнее значение, ++x — новое. Запись x += n добавляет n с приведением результата к типу x.|Бөлек нұсқау ретінде ++ мен -- санды бірге өзгертеді. Өрнекте x++ бұрынғы, ++x жаңа мәнді береді. x += n жазуы n қосып, нәтижені x түріне келтіреді.|As statements ++ and -- change a number by one. In an expression x++ yields the old value, ++x the new one. x += n adds n and converts the result back to the type of x.',
    'Талон выдали сейчас, следующий номер подготовили сразу после.|Талонды қазір беріп, келесі нөмірді бірден дайындадық.|Issue the current ticket, then prepare the next number.',
    'int number = 9;\nint ticket = number++;\nnumber += 2;\n'+print('ticket + " " + number'),['9 12','10 12','9 11'],
    'ticket получает 9. Затем счётчик становится 10 и 12.|ticket 9 алады. Санауыш 10, кейін 12 болады.|ticket receives 9. The counter advances to 10 and then 12.',
    'Перепиши без ++ внутри присваивания, сохрани вывод.|Меншіктеу ішінде ++ қолданбай, нәтижені сақта.|Keep the output while removing ++ from the assignment.'),
  lesson('rounding','Округление и диапазон|Дөңгелектеу мен ауқым|Rounding and range',
    'Сравнить floor, ceil и round|floor, ceil және round салыстыру|Compare floor, ceil and round',
    'Math.floor выбирает целое не выше аргумента, Math.ceil — не ниже. Math.round для double возвращает long, на середине выбирая соседа в сторону плюса. Для больших произведений расширяй тип до умножения.|Math.floor аргументтен аспайтын, Math.ceil одан кем емес бүтінді таңдайды. Math.round double үшін long қайтарады, тең аралықта үлкенін алады. Үлкен көбейтінді үшін түрді көбейтуге дейін кеңейт.|Math.floor rounds down and Math.ceil up. Math.round on double returns a long; ties go toward positive infinity. Widen operands before large multiplications.',
    'На шкале между -3 и -2 правее стоит -2.|Сан осінде -3 пен -2 арасында оң жақта -2 тұр.|On a number line -2 is to the right of -3.',
    'double t = -2.5;\n'+print('Math.floor(t) + " " + Math.round(t)'),['-3.0 -2','-2.0 -3','-3.0 -3'],
    'Вниз от -2.5 идём к -3, а равное расстояние для round решается в пользу -2.|-2.5 санынан төмен қарай -3, ал round тең аралықта -2 таңдайды.|Down from -2.5 is -3. The tie for round favors -2.',
    'Переведи 77 °F в °C по формуле (F − 32) × 5 / 9. Сравни результаты для 78.|77 °F мәнін (F − 32) × 5 / 9 арқылы °C түріне келтір. 78 үшін салыстыр.|Convert 77 °F to °C with (F − 32) × 5 / 9. Compare rounding for 78.')
];

lessonsByTrack.conditions=[
  lesson('threshold','Граница условия|Шарт шегі|Boundary values',
    'Включить порог в проверку|Шекті тексеруге қосу|Include a threshold',
    'Операторы <, <=, >, >=, == и != дают boolean. if выполняет блок при true, иначе выполняется else, если он есть. Одиночный = присваивает значение.|<, <=, >, >=, == және != амалдары boolean береді. if блогы true кезінде, әйтпесе бар болса else орындалады. Жалғыз = мән меншіктейді.|The operators <, <=, >, >=, == and != produce a boolean. if runs its block when true; otherwise an optional else runs. A single = assigns a value.',
    'Фраза «от 18» включает сам день совершеннолетия.|«18 жастан бастап» дегенге 18-дің өзі кіреді.|An “18 and up” rule includes 18 itself.',
    'int age = 18;\nif (age >= 18) {\n    System.out.println("YES");\n} else {\n    System.out.println("NO");\n}', ['YES','NO','true'],
    'Оба числа равны, поэтому >= даёт true. Печатается выбранная строка, не сам флаг.|Сандар тең, сондықтан >= true береді. Белгі емес, таңдалған жол шығады.|The numbers are equal, so >= yields true. The branch prints its text, not the flag.',
    'Проверь 17, 18, 19 с > и >=. Какой вход выявляет разницу?|17, 18, 19 үшін > және >= тексер. Айырма қай жерде?|Try 17, 18 and 19 with > and >=. Which input exposes the difference?',
    {legacy:'flow/2',check:check('even','Как проверить чётность и для отрицательных n?|Теріс n үшін де жұптықты қалай тексересің?|Which test works for even numbers including negative n?',['n % 2 == 0','n / 2 == 0','n % 2 == 1'],'Остаток ноль при делимости без остатка, включая 0 и −2.|0 мен −2 үшін де қалдықсыз бөлінгенде қалдық нөл.|Exact divisibility leaves remainder zero, including for 0 and −2.')}),
  lesson('branches','Первая подходящая ветка|Алғашқы сәйкес тармақ|First matching branch',
    'Упорядочить тарифы|Тарифтерді реттеу|Order pricing rules',
    'Цепочка if / else if / else заканчивается на первом верном условии. Независимые if проверяются по очереди даже после успеха. Внутри ветки можно поставить ещё один if.|if / else if / else тізбегі бірінші ақиқат шартта тоқтайды. Тәуелсіз if шарттары сәтті тексерістен кейін де қаралады. Тармаққа тағы бір if енгізуге болады.|An if / else if / else chain stops at the first true condition. Separate if statements still run after a match. A branch may contain another if.',
    'Сначала проверь самую большую скидку, иначе её перекроет маленькая.|Ең үлкен жеңілдікті бірінші тексер, әйтпесе оны кіші жеңілдік жауып қояды.|Check the largest discount first or a smaller one can hide it.',
    'int total = 12000;\nif (total >= 5000) System.out.println(5);\nelse if (total >= 10000) System.out.println(10);\nelse System.out.println(0);',['5','10','5\n10'],
    '12000 уже проходит первый порог. Вторая проверка недостижима для всех подходящих ей сумм.|12000 алғашқы шектен өтеді. Екінші шартқа сай сомаларға ол тексеріс жетпейді.|12000 clears the first threshold. Every amount eligible for the second rule is intercepted.',
    'Исправь порядок. Проверь 4999, 5000, 9999 и 10000.|Ретін түзет. 4999, 5000, 9999 және 10000 тексер.|Fix the order. Test 4999, 5000, 9999 and 10000.'),
  lesson('short-circuit','Короткое замыкание|Қысқа тұйықталу|Short-circuit evaluation',
    'Защитить деление от нуля|Нөлге бөлуді болдырмау|Guard division by zero',
    'Для && нужны оба условия, для || (ИЛИ) достаточно одного, ! меняет истину на ложь и наоборот. Правый операнд пропускается, когда левый уже определил итог.|&& үшін екі шарт та, || (НЕМЕСЕ) үшін біреуі жеткілікті. ! ақиқат пен жалғанды ауыстырады. Сол жақ нәтижені анықтаса, оң жақ орындалмайды.|&& needs both conditions, || needs either, and ! negates a boolean. The right operand is skipped if the left already determines the result.',
    'Сначала выясни, есть ли группа. Только потом считай долю на человека.|Алдымен топтың барын анықта. Содан кейін ғана адам басына есепте.|Check that a group exists before calculating a per-person share.',
    'int size = 0;\nboolean enough = size != 0 && 12 / size >= 2;\n'+print('enough'),['false','true','ArithmeticException'],
    'Левая часть ложна; деление не выполняется.|Сол бөлік жалған, сондықтан бөлу орындалмайды.|The left side is false, so the division is never evaluated.',
    'Поменяй операнды местами и изучи ошибку. Верни защиту для 0, 6 и 7.|Орындарын ауыстырып, қатені зертте. 0, 6 және 7 үшін қорғанысты қайтар.|Swap the operands and examine the error. Restore the guard for 0, 6 and 7.',
    {check:check('leap','Какой год делится на 100, но не на 400 и не високосный?|Қай жыл 100-ге бөлінеді, бірақ 400-ге бөлінбейтін жай жыл?|Which year is divisible by 100, but not 400, and is not a leap year?',['1900','2000','2024'],'В григорианском календаре кратные 4 годы високосны, кроме кратных 100, если они не кратны 400.|Григориан күнтізбесінде 4-ке еселі жыл кібісе, бірақ 100-ге еселі болса, 400-ге де бөлінуі керек.|Gregorian years divisible by 4 are leap years, except centuries unless divisible by 400.')}),
  lesson('ternary','Выбор значения|Мәнді таңдау|Choosing a value',
    'Найти максимум без повторного вывода|Қайта шығармай ең үлкенін табу|Find a maximum without duplicate output',
    'Условие ? a : b — выражение. Если условие истинно, вычисляется только a, иначе только b. Для сложной последовательности действий удобнее блоки if.|Шарт ? a : b — өрнек. Шарт ақиқат болса тек a, әйтпесе тек b есептеледі. Күрделі әрекеттерге if блоктары ыңғайлы.|Condition ? a : b is an expression. Only a is evaluated when true; otherwise only b. Prefer if blocks for complex actions.',
    'Два кандидата, одно место в переменной.|Екі үміткер, бір айнымалыдағы жалғыз орын.|Two candidates compete for one variable.',
    'int a = -4, b = -7;\nint max = a > b ? a : b;\n'+print('max'),['-4','-7','4'],
    'На числовой оси −4 правее −7. Знак не меняется.|Сан осінде −4 саны −7-ден оң жақта. Таңба өзгермейді.|On a number line −4 is to the right of −7. The sign stays negative.',
    'Сравни победителя с третьим числом. Проверь три отрицательных числа и ничью.|Жеңімпазды үшінші санмен салыстыр. Үш теріс санды және теңдікті тексер.|Compare the winner with a third number. Test all negatives and a tie.'),
  lesson('switch','Выбор по коду|Код арқылы таңдау|Dispatch by code',
    'Преобразовать код в тариф|Кодты тарифке айналдыру|Map a code to a fee',
    'switch как выражение возвращает значение. После стрелки выполняется только выбранная ветка. Для произвольного int укажи default: результат нужен для любого входа.|Өрнек түріндегі switch мән қайтарады. Көрсеткіден кейін тек таңдалған тармақ орындалады. Кез келген int үшін default жаз: барлық кіріске нәтиже керек.|A switch expression yields a value. Arrow cases run only the selected arm. Include default for an arbitrary int because every input needs a result.',
    'Номер зоны — ключ к одной строке тарифа.|Аймақ нөмірі тарифтің бір жолын таңдайды.|A zone number selects a single row in a tariff.',
    'int zone = 2;\nint fee = switch (zone) {\n    case 1, 2 -> 300;\n    case 3 -> 600;\n    default -> -1;\n};\n'+print('fee'),['300','600','-1'],
    'Оба значения 1 и 2 ведут к 300. Точка с запятой завершает присваивание.|1 мен 2 екеуі де 300 береді. Нүктелі үтір меншіктеуді аяқтайды.|Both 1 and 2 map to 300. The semicolon ends the assignment.',
    'Добавь зону 4 за 900. Сделай доставку бесплатной для известных зон при заказе от 10000.|4-аймаққа 900 қос. Белгілі аймақтарда 10000-нан бастап тегін жеткіз.|Add zone 4 at 900. Make known zones free for orders of at least 10000.',
    {check:check('month','Какое число дней выбрать для апреля?|Сәуірге неше күн таңдайсың?|How many days should April map to?',['30','31','28'],'Вместе с апрелем 30 дней у июня, сентября и ноября. Для февраля проверь год отдельно.|Сәуір, маусым, қыркүйек және қараша 30 күннен тұрады. Ақпан үшін жылды тексер.|April, June, September and November have 30 days. February needs a separate year check.')})
];

lessonsByTrack.loops=[
  lesson('while-loop','Цикл while|while циклі|The while loop',
    'Повторять до достижения цели|Мақсатқа жеткенше қайталау|Repeat until a target is met',
    'while проверяет условие перед каждым проходом. При false с самого начала тело не запустится. Для завершения нужен путь к ложному условию или явному выходу.|while әр айналым алдында шартты тексереді. Бастапқыда false болса, дене орындалмайды. Аяқтау үшін шарт жалған болуы не циклден шығу керек.|while checks its condition before each pass. If initially false, the body never runs. Termination needs a path to a false condition or an explicit exit.',
    'Пока коробка не заполнена, кладём ещё одну пару.|Қорап толғанша тағы бір жұп саламыз.|Add another pair while the box is not full.',
    'int count = 1;\nwhile (count < 6) {\n    count += 2;\n}\n'+print('count'),['7','5','6'],
    'Проверяются 1, 3, 5 и 7. Только последняя проверка ложна.|1, 3, 5 және 7 тексеріледі. Тек соңғы шарт жалған.|Tests see 1, 3, 5 and 7. Only the last fails.',
    'Сделай начальное значение 6. Затем найди число цифр 507, деля на 10.|Бастапқы мәнді 6 ет. Содан кейін 507 санын 10-ға бөліп, цифр санын тап.|Start at 6. Then count the digits in 507 using division by 10.'),
  lesson('for-loop','Трассировка for|for циклін қадағалау|Trace a for loop',
    'Проследить условие, тело и шаг|Шартты, денені және қадамды бақылау|Trace test, body and update',
    'В for инициализация выполняется один раз. Перед каждой итерацией проверяется условие. После обычного завершения тела выполняется шаг, затем условие проверяется снова. Локальный счётчик из заголовка за циклом не виден.|for басында бастапқы мән бір рет беріледі. Әр айналым алдында шарт тексеріледі. Дене қалыпты аяқталғанда қадам жасалып, шарт қайта тексеріледі. Тақырыптағы жергілікті санауыш цикл сыртынан көрінбейді.|A for loop initializes once and tests before every iteration. After normal completion of the body it performs the update and tests again. A counter declared in the header is not visible after the loop.',
    'Счётчик показывает день, накопитель — сколько уже собрано.|Санауыш күнді, жинақтауыш жиналған соманы көрсетеді.|The counter marks the day. The accumulator records the total so far.',
    'int sum = 0;\nfor (int i = 1; i <= 4; i++) {\n    sum += i;\n}\n'+print('sum'),['10','6','15'],
    'После проходов сумма равна 1, 3, 6, 10. При i = 5 условие ложно, пятый проход не происходит.|Айналымдардан кейін қосынды 1, 3, 6, 10. i = 5 кезінде шарт жалған, бесінші айналым жоқ.|Totals are 1, 3, 6, 10. When i is 5, the test fails and no fifth pass runs.',
    'Печатай сумму внутри цикла. Затем откладывай 1000 ежедневно пять дней: последняя строка 5000.|Қосындыны цикл ішінде шығар. Сосын бес күн бойы 1000 жина: соңғы жол 5000.|Print the total inside the loop. Then save 1000 daily for five days: the last line should be 5000.',
    {legacy:'flow/3',check:check('stride','Что выведет for (int i=2; i<=8; i+=2) System.out.print(i);?|for (int i=2; i<=8; i+=2) System.out.print(i); не шығарады?|What does for (int i=2; i<=8; i+=2) System.out.print(i); print?',['2468','246','02468'],'Начало 2, шаг 2, граница 8 включена. Следующая проверка 10 провалится.|Басталуы 2, қадамы 2, 8 кіреді. Келесі 10 шарттан өтпейді.|Start at 2 and add 2. The bound includes 8. The next test at 10 fails.')}),
  lesson('do-while','Первый проход обязателен|Міндетті алғашқы айналым|A guaranteed first pass',
    'Учесть число ноль|Нөл санын ескеру|Handle zero correctly',
    'do-while проверяет условие после тела. Блок сработает хотя бы раз. После while (...) нужна точка с запятой. Для неотрицательного числа % 10 извлекает последнюю цифру, / 10 удаляет её.|do-while шартты денеден кейін тексереді. Блок кемінде бір рет орындалады. while (...) соңында нүктелі үтір керек. Теріс емес сан үшін % 10 соңғы цифрды береді, / 10 оны алып тастайды.|do-while tests after the body. The block runs at least once. End while (...) with a semicolon. For nonnegative integers % 10 extracts the last digit; / 10 drops it.',
    'Даже ноль записан одной цифрой.|Нөлдің өзі бір цифрмен жазылады.|Even zero takes one digit to write.',
    'int n = 0, digits = 0;\ndo {\n    digits++;\n    n /= 10;\n} while (n > 0);\n'+print('digits'),['1','0','10'],
    'Сначала digits увеличивается, только затем проверяется n.|Алдымен digits өседі, содан кейін ғана n тексеріледі.|digits increases before the first test of n.',
    'Для 507 подсчитай сумму цифр и разверни число. Проверь 12 и 705.|507 цифрларының қосындысын тауып, санды кері жаз. Тексер: 12 және 705.|Sum the digits of 507 and reverse it. Check for 12 and 705.'),
  lesson('skip-stop','Пропуск и остановка|Өткізу және тоқтау|Skip or stop',
    'Пропускать нули и останавливаться по сигналу|Нөлді өткізіп, белгі бойынша тоқтау|Skip zeroes and stop on a signal',
    'break завершает ближайший цикл. continue пропускает остаток текущей итерации; в обычном for затем выполняется шаг. В while не забудь обновить состояние до continue.|break ең жақын циклді тоқтатады. continue ағымдағы айналымның қалғанын өткізеді; for ішінде кейін қадам орындалады. while ішінде continue алдында күйді жаңарт.|break leaves the nearest loop. continue skips the rest of this iteration; an ordinary for then runs its update. In while update the state before continue.',
    'Пропустить посетителя и закрыть кассу — разные решения.|Келушіні өткізіп жіберу мен кассаны жабу екі түрлі шешім.|Skipping one visitor is not the same as closing the desk.',
    scan+'int sum = 0;\nwhile (in.hasNextInt()) {\n    int x = in.nextInt();\n    if (x < 0) break;\n    if (x == 0) continue;\n    sum += x;\n}\n'+print('sum'),['7','16','6'],
    'Считываем 3, пропускаем 0, добавляем 4. После −1 число 9 уже не читается.|3 оқып, 0 өткіземіз, 4 қосамыз. −1 кейін 9 оқылмайды.|Read 3, skip 0 and add 4. After −1 the 9 is not read.',
    'Замени сумму числом положительных значений. Для того же ввода ожидай 2.|Қосынды орнына оң сандардың санын тап. Сол кірісте 2 күт.|Count positive values instead of summing. Expect 2 for the same input.',
    {input:'3 0 4 -1 9',imports:util,legacy:'flow/4'}),
  lesson('extremes','Минимум и максимум|Ең кіші және ең үлкен|Minimum and maximum',
    'Правильно выбрать начальное значение|Бастапқы мәнді дұрыс таңдау|Choose the initial value',
    'Для непустой последовательности начни с первого элемента и сравни с остальными. Если ввод может быть пуст, отдельно определи поведение без данных. Нулевой максимум неверен для полностью отрицательного набора.|Бос емес тізбектің бірінші элементінен бастап, қалғанымен салыстыр. Бос кіріске жеке ереже қажет. Барлығы теріс болғанда бастапқы максимум нөл болмауы керек.|For a nonempty sequence start with its first item and compare the rest. Specify the empty case separately. Starting the maximum at zero fails on all-negative data.',
    'Рекордсмен должен быть участником соревнования.|Рекорд иесі жарысқа қатысуы керек.|The record holder must be a participant.',
    scan+'int best = in.nextInt();\nwhile (in.hasNextInt()) {\n    int x = in.nextInt();\n    if (x > best) best = x;\n}\n'+print('best'),['-2','0','-9'],
    '−2 заменяет −9, затем −5 рекорд не меняет.|−2 саны −9 орнына келеді, кейін −5 рекордты өзгертпейді.|−2 replaces −9; −5 does not beat it.',
    'За тот же проход найди минимум. Выведи сначала минимум, затем максимум.|Сол айналымда минимумды тап. Алдымен минимумды, кейін максимумды шығар.|Also track the minimum in the same pass. Print the minimum first.',
    {input:'-9 -2 -5',imports:util,check:check('factorial','С какого значения начинать произведение для 0! и 5!?|0! және 5! үшін көбейтіндіні қандай мәннен бастау керек?|What initial product works for both 0! and 5!?',['1','0','5'],'Пустое произведение равно 1; умножение на ноль обнулит любой результат.|Бос көбейтінді 1-ге тең; нөлге көбейту нәтижені нөл етеді.|An empty product is 1; multiplying by zero would erase any result.')}),
  lesson('nested','Вложенные циклы|Кірістірілген циклдер|Nested loops',
    'Разделить строки и столбцы|Жолдар мен бағандарды бөлу|Separate rows and columns',
    'Каждый проход внешнего цикла заново запускает внутренний. При постоянных границах общее число шагов тела равно произведению размеров. При зависимой границе считай по строкам.|Сыртқы циклдің әр айналымында ішкі цикл қайта басталады. Тұрақты шектерде дене орындалу саны өлшемдер көбейтіндісіне тең. Тәуелді шекте жолмен сана.|Every outer pass restarts the inner loop. With fixed bounds the body count is the product of dimensions. For dependent bounds count each row separately.',
    'Внешний цикл выбирает полку, внутренний — книги на ней.|Сыртқы цикл сөрені, ішкісі сол сөредегі кітаптарды таңдайды.|The outer loop chooses a shelf; the inner one chooses its books.',
    'for (int r = 1; r <= 2; r++) {\n    for (int c = 1; c <= 3; c++) {\n        System.out.print(r * c);\n    }\n    System.out.println();\n}', ['123\n246','123246','123\n123'],
    'Для r = 2 счётчик c снова начинается с 1. Пустой println завершает каждую строку.|r = 2 кезінде c қайтадан 1-ден басталады. Бос println әр жолды аяқтайды.|At r = 2, c restarts at 1. An empty println ends each row.',
    'Напечатай треугольную таблицу: c идёт до r включительно, r до 4.|Үшбұрыш кесте шығар: c мәні r-ге дейін, r мәні 4-ке дейін қоса жүреді.|Print a triangular table: run c through r and r through 4.')
];

lessonsByTrack.functions=[
  lesson('call','От объявления к вызову|Жариялаудан шақыруға дейін|From declaration to call',
    'Проследить передачу аргументов|Аргументтердің берілуін бақылау|Trace argument passing',
    'Метод — именованная часть программы. В объявлении static int left(int seats, int taken) первый int задаёт тип результата, а переменные в скобках — параметры. При вызове подставляем аргументы по порядку. return передаёт результат вызывающему коду.|Әдіс — бағдарламаның атаулы бөлігі. static int left(int seats, int taken) жарияланымында алғашқы int нәтиже түрін, жақшадағы айнымалылар параметрлерді білдіреді. Шақырғанда аргументтер ретімен беріледі. return нәтижені шақырған кодқа қайтарады.|A method is a named part of a program. In static int left(int seats, int taken), the first int is the return type. Variables in parentheses are parameters. A call supplies arguments in order. return hands a value back to the caller.',
    'Два окна калькулятора похожи, но поменяй их местами — знак разности изменится.|Калькулятордың екі өрісі ұқсас, бірақ орнын ауыстырсаң айырманың таңбасы өзгереді.|A calculator has two input boxes; swap them and the difference changes sign.',
    'int free = left(12, 7);\n'+print('free'),['5','-5','19'],
    'seats получает 12, taken получает 7. Метод не печатает: 5 возвращается в main, затем выводится.|seats 12 алады, taken 7 алады. Әдіс басып шығармайды: 5 main ішіне қайтып, содан кейін шығарылады.|seats receives 12 and taken gets 7. The method does not print: 5 returns to main and is printed there.',
    'Вызови метод повторно с 20 и 4. Выведи сумму свободных мест в двух залах.|Әдісті 20 және 4 сандарымен қайта шақыр. Екі залдағы бос орындар қосындысын шығар.|Call the method again with 20 and 4. Print the combined number of free seats.',
    {legacy:'methods/1',members:'static int left(int seats, int taken) {\n    return seats - taken;\n}',
      check:check('call','Какой вызов даст 6 для left(a, b) = a − b?|left(a, b) = a − b болса, қай шақыру 6 береді?|Which call yields 6 for left(a, b) = a − b?',['left(10, 4)','left(4, 10)','left(6, 6)'],'Аргументы передаются в указанном порядке: 10 − 4 = 6.|Аргументтер көрсетілген ретпен беріледі: 10 − 4 = 6.|Arguments are positional: 10 − 4 = 6.')}),
  lesson('guard-return','Ранний выход|Ерте қайтару|Early return',
    'Отклонить недопустимую операцию|Жарамсыз операцияны қабылдамау|Reject an invalid operation',
    'return сразу завершает текущий вызов. Метод с типом результата обязан вернуть совместимое значение на каждом пути, который завершится нормально. В void допустим пустой return; он не возвращает значения.|return ағымдағы шақыруды дереу аяқтайды. Нәтиже түрі бар әдіс қалыпты аяқталатын әр жолда сәйкес мән қайтаруы тиіс. void ішінде бос return; мән қайтармайды.|return ends the current invocation immediately. A value-returning method must supply a compatible value on every normally returning path. An empty return; in a void method carries no value.',
    'Сначала отсекаем неподходящие заявки. Дальше остаётся обычный расчёт.|Алдымен жарамсыз өтінімдерді алып тастаймыз. Сосын тек қалыпты есеп қалады.|Reject invalid requests first. The rest of the method handles the normal case.',
    print('withdraw(100, -20)'),['100','120','80'],
    'Отрицательная сумма остановлена первой проверкой. Вычитания не было.|Теріс соманы алғашқы тексеріс тоқтатты. Азайту орындалмады.|The first guard rejects the negative amount before subtraction.',
    'Проверь снятие 0, 100 и 101. Какой случай отличает > от >=?|0, 100 және 101 алуды тексер. Қайсысы > мен >= айырмасын көрсетеді?|Try withdrawals of 0, 100 and 101. Which distinguishes > from >=?',
    {members:'static int withdraw(int balance, int amount) {\n    if (amount <= 0) return balance;\n    if (amount > balance) return balance;\n    return balance - amount;\n}'}),
  lesson('scope','Локальные значения|Жергілікті мәндер|Local values',
    'Различать изменение и побочный эффект|Өзгеріс пен жанама әсерді ажырату|Distinguish reassignment from a side effect',
    'Java передаёт аргументы по значению. Параметр — новая локальная переменная. Её переназначение не меняет переменную вызывающего кода. Локальное имя действует в своём блоке. Печать — наблюдаемый побочный эффект даже у void-метода.|Java аргументті мән бойынша береді. Параметр — жаңа жергілікті айнымалы. Оны қайта меншіктеу шақырушының айнымалысын өзгертпейді. Жергілікті атау өз блогында көрінеді. Мәтін шығару void әдісінде де байқалатын жанама әсер.|Java passes arguments by value. A parameter is a new local variable. Reassigning it does not change the caller’s variable. A local name is scoped to its block. Printing is an observable side effect even in a void method.',
    'Запись на копии квитанции не исправляет оригинал.|Түбіртек көшірмесіне жазу түпнұсқаны өзгертпейді.|Writing on a copy of a receipt leaves the original unchanged.',
    'int n = 4;\nshowNext(n);\n'+print('n'),['5\n4','5\n5','4\n4'],
    'В методе растёт локальный n. После выхода main читает свой n со значением 4.|Әдісте жергілікті n өседі. Одан шыққанда main 4 мәні бар өз n айнымалысын оқиды.|Only the method’s n increases. Back in main its own n is still 4.',
    'Сделай next чистым вычислением. Верни число вместо печати, присвой результат в main.|next тек есептесін. Шығармай мән қайтар да, оны main ішінде меншікте.|Make next a pure calculation. Return instead of printing and assign the result in main.',
    {legacy:'methods/2',members:'static void showNext(int n) {\n    n++;\n    System.out.println(n);\n}'}),
  lesson('overload','Перегрузка методов|Әдістерді қайта жүктеу|Method overloading',
    'Найти выбранную сигнатуру|Таңдалған сигнатураны табу|Identify the selected signature',
    'Методы одного класса могут иметь общее имя и разные списки типов параметров. Одних различий в типе результата или именах параметров недостаточно. Компилятор рассматривает доступные перегрузки по типам аргументов.|Бір кластың әдістері бір атаумен және параметр түрлерінің әртүрлі тізімімен беріле алады. Тек нәтиже түрін не параметр атауын өзгерту жеткіліксіз. Компилятор аргумент түрлері бойынша нұсқаны таңдайды.|Methods in one class can share a name if their parameter type lists differ. Changing only return type or parameter names is insufficient. The compiler considers available overloads using argument types.',
    'Один ярлык на двух дверях; тип билета определяет нужную.|Екі есіктегі атау бірдей, керегін билет түрі анықтайды.|Two doors share a label; the ticket type selects the door.',
    print('half(5)')+'\n'+print('half(5.0)'),['2\n2.5','2.5\n2.5','2\n2'],
    '5 выбирает int, поэтому дробь отбрасывается. 5.0 выбирает double.|5 үшін int таңдалып, бөлшек алынып тасталады. 5.0 үшін double таңдалады.|5 selects int and loses the fraction. 5.0 selects double.',
    'Вызови half с (double) 5 и сравни с (double) half(5). Объясни разницу.|half әдісіне (double) 5 бер. (double) half(5) нәтижесімен салыстырып, түсіндір.|Pass (double) 5 to half, then compare with (double) half(5). Explain the difference.',
    {legacy:'methods/3',members:'static int half(int n) { return n / 2; }\nstatic double half(double n) { return n / 2; }'}),
  lesson('decompose','Разделение ответственности|Міндеттерді бөлу|Separate responsibilities',
    'Вынести повторяющийся расчёт|Қайталанатын есепті бөлу|Extract a repeated calculation',
    'Раздели ввод, правила расчёта и вывод. Метод с понятными входами и результатом можно проверить без клавиатуры. Переделывая рабочий код, сначала запиши ожидаемые ответы для обычного случая и границы, затем сравни их после изменений.|Кірісті, есептеу ережелерін және шығысты бөл. Кірісі мен нәтижесі анық әдісті пернетақтасыз тексеруге болады. Дайын кодты өзгертерде қалыпты және шектік нәтижелерді жазып ал, кейін салыстыр.|Separate input, calculation and output. A method with explicit inputs and a result is testable without a keyboard. Before refactoring record normal and boundary outputs, then compare them after the change.',
    'Если тариф поменяется, нужна одна правка, а не поиск по всем кассам.|Тариф өзгерсе, әр кассадан іздемей бір жерде түзетесің.|Changing a tariff should require one edit, not a search across tills.',
    'int first = cost(2);\nint second = cost(4);\n'+print('first + second'),['500','600','300'],
    'Две поездки стоят 200, четыре ограничены суммой 300. Ограничение действует отдельно для каждого дня.|Екі сапар 200, төрт сапар 300-мен шектеледі. Шек әр күнге бөлек қолданылады.|Two rides cost 200, four are capped at 300. The cap applies to each day separately.',
    'Раздели банкомат на showMenu, readChoice, deposit и withdraw. Расчёт не должен печатать. Проверь снятие всего остатка.|Банкоматты showMenu, readChoice, deposit, withdraw әдістеріне бөл. Есептеу мәтін шығармайды. Толық балансты алуды тексер.|Split an ATM into showMenu, readChoice, deposit and withdraw. Keep calculations silent. Test withdrawal of the entire balance.',
    {members:'static int cost(int rides) {\n    return Math.min(rides * 100, 300);\n}'}),
  lesson('frames','Стек вызовов и рекурсия|Шақырулар стегі және рекурсия|Call stack and recursion',
    'Отследить возврат вложенного вызова|Ішкі шақырудың нәтижесін бақылау|Trace a nested return',
    'При вызове создаётся отдельный кадр стека с параметрами и локальными переменными. Рекурсивный метод вызывает себя. Нужны базовый случай и шаг к нему. Для длинных последовательностей обычный цикл часто безопаснее: глубина стека ограничена.|Шақыру кезінде параметрлер мен жергілікті айнымалылары бар бөлек стек кадры жасалады. Рекурсивті әдіс өзін шақырады. Тоқтау шарты мен соған жақындайтын қадам қажет. Ұзын тізбекке цикл жиі қауіпсіздеу: стек тереңдігі шектеулі.|A call gets a stack frame with parameters and local variables. A recursive method calls itself. It needs a base case and progress toward it. For long sequences a loop is often safer because stack depth is limited.',
    'Каждый ожидающий вызов помнит своё n, пока младший возвращает ответ.|Әр күткен шақыру келесісінің жауабына дейін өз n мәнін сақтайды.|Each waiting call remembers its own n until the inner call returns.',
    print('sum(3)'),['6','3','0'],
    'sum(0) возвращает 0. Затем возвращаются 1, 3 и 6 в обратном порядке вызовов.|sum(0) 0 қайтарады. Содан кейін кері ретпен 1, 3 және 6 қайтады.|sum(0) returns 0. The waiting frames return 1, 3 and 6 in reverse call order.',
    'Для n от 0 до 10 сравни с циклом. Запиши первые шесть чисел Фибоначчи без рекурсии, начиная с 0 и 1.|0-ден 10-ға дейін циклмен салыстыр. 0 мен 1-ден бастап Фибоначчидің алғашқы алты санын рекурсиясыз жаз.|Compare with a loop for n from 0 to 10. Generate the first six Fibonacci numbers iteratively from 0 and 1.',
    {members:'static int sum(int n) {\n    if (n <= 0) return 0;\n    return n + sum(n - 1);\n}'})
];

import {extend as extend1213} from './curriculum-lessons-12-13.mjs';
const toolkit={lessonsByTrack,unit,t,lesson,words,check,print,scan,util};
extend1213(toolkit);

lessonsByTrack.workflow=[
  lesson('repository','Локальная история|Жергілікті тарих|Local history',
    'Отделить Git от GitHub|Git пен GitHub айырмасын білу|Distinguish Git from GitHub',
    'Git хранит историю версий локально. GitHub размещает репозитории в сети. Начинай с пустой учебной папки. В симуляторе файлы условные: команды не меняют твой компьютер. В этом примере инициализируй main и создай README.md с заголовком # Bank.|Git нұсқалар тарихын жергілікті сақтайды. GitHub репозиторийлерді желіде орналастырады. Бос оқу бумасынан баста. Симуляторда файлдар шартты: пәрмендер компьютеріңді өзгертпейді. Мысалда main жасап, # Bank тақырыбымен README.md файлын қос.|Git keeps local version history. GitHub hosts repositories online. Begin with an empty practice folder. Simulator files are virtual: commands do not change your computer. In this example initialize main and create README.md with the heading # Bank.',
    'Историю можно вести в тетради до того, как кому-то покажешь её копию.|Дәптерді біреуге көрсетпей-ақ өзің жүргізе аласың.|You can keep a notebook before sharing a copy with anyone.',
    'git init -b main\n# README.md: # Bank\ngit status --short',['?? README.md','A  README.md','M  README.md'],
    'Два вопросительных знака означают новый неотслеживаемый файл. Создание файла ещё не добавляет его в индекс.|Екі сұрақ белгісі жаңа, бақыланбайтын файлды көрсетеді. Файл жасау оны индекске қоспайды.|Two question marks mean an untracked file. Creating it does not stage it.',
    'В симуляторе создай репозиторий и README. Сравни статус до и после git add README.md.|Симуляторда репозиторий мен README жаса. git add README.md алдында және кейін күйді салыстыр.|In the simulator create a repository and README. Compare status before and after git add README.md.',
    {command:true,legacy:'git/1',check:check('init','Что создаёт локальную историю без сети?|Желісіз жергілікті тарихты не бастайды?|Which starts a local repository offline?',['git init','git push','git pull'],'init создаёт репозиторий; push и pull обмениваются данными с другой копией.|init репозиторий жасайды, push және pull басқа көшірмемен дерек алмасады.|init creates a repository; push and pull exchange data with another copy.')}),
  lesson('index','Рабочая копия и индекс|Жұмыс көшірмесі және индекс|Working tree and index',
    'Определить, что попадёт в коммит|Коммитке не кіретінін анықтау|Predict the next snapshot',
    'Есть рабочие файлы, индекс будущего снимка и история коммитов. git add копирует текущую версию в индекс. В новом репозитории подготовь README.md с заголовком # Bank, затем поменяй текст на # Banking App, не повторяя add.|Жұмыс файлдары, келесі нұсқаның индексі және коммиттер тарихы бар. git add ағымдағы нұсқаны индекске көшіреді. Жаңа репозиторийде # Bank жазылған README.md дайында да, add қайталамай мәтінді # Banking App деп ауыстыр.|There are working files, the index for the next snapshot and committed history. git add copies the current version into the index. In a new repository stage a README.md containing # Bank. Change it to # Banking App without staging again.',
    'Индекс похож на фотографию: изменения предмета после съёмки на ней не появятся.|Индекс фотосурет сияқты: түсіргеннен кейінгі өзгеріс суретке түспейді.|The index is a photograph. Later edits do not appear in that photo.',
    'git add README.md\n# README.md: # Banking App\ngit show :README.md',['# Bank','# Banking App','README.md'],
    'Двоеточие перед именем выбирает версию из индекса. Новый заголовок пока только в рабочем файле.|Атау алдындағы қос нүкте индекстегі нұсқаны таңдайды. Жаңа тақырып әзірге жұмыс файлында.|The colon selects the indexed version. The new heading is only in the working file.',
    'Обнови индекс ещё раз. Сравни git diff и git diff --cached.|Индексті тағы жаңарт. git diff пен git diff --cached салыстыр.|Stage the file again. Compare git diff with git diff --cached.',
    {command:true}),
  lesson('snapshot','Осмысленный коммит|Мағыналы коммит|An intentional commit',
    'Проверить снимок и сообщение|Нұсқа мен хабарламаны тексеру|Check a snapshot and its message',
    'git diff обычно сравнивает рабочие файлы с индексом. git diff --cached показывает подготовленные изменения относительно последнего коммита. Без предыдущего коммита показывает всё подготовленное. Если README.md уже в индексе, проверь его и сохрани один осмысленный шаг.|git diff әдетте жұмыс файлдарын индекспен салыстырады. git diff --cached соңғы коммитке қатысты дайын өзгерістерді көрсетеді. Алдыңғы коммит жоқ болса, барлық дайын өзгерісті көрсетеді. README.md индексте болса, тексеріп, бір мағыналы қадамды сақта.|git diff normally compares working files with the index. git diff --cached compares staged changes with the last commit, or shows everything staged before the first commit. With README.md already staged, review it and record one meaningful change.',
    'Запись в журнале должна объяснять, зачем менялся проект.|Журналдағы жазба жобаның не үшін өзгергенін түсіндірсін.|A log entry should explain the purpose of the change.',
    'git diff --cached\ngit commit -m "Document Java 21"\ngit log -1 --format=%s',['Document Java 21','README.md','main'],
    'После успешного коммита -1 выбирает последнюю запись, %s показывает её заголовок. Коммит не отправляет код в сеть.|Сәтті коммиттен кейін -1 соңғы жазбаны, %s оның тақырыбын көрсетеді. Коммит кодты желіге жібермейді.|After a successful commit, -1 selects the latest entry and %s prints its subject. A commit does not publish anything.',
    'Проверь git log --oneline. Напиши в README требования, команды запуска и пример входа с результатом.|git log --oneline тексер. README ішіне талаптар, іске қосу пәрмендері мен кіріс-шығыс мысалын жаз.|Review git log --oneline. Write prerequisites, launch commands and sample input/output in your README.',
    {command:true,legacy:'git/2'}),
  lesson('ignore','Исходник и сборка|Бастапқы код пен құрастыру|Sources and build output',
    'Исключить результаты компиляции|Компиляция нәтижелерін елемеу|Ignore build artifacts',
    'Строка *.class в корневом .gitignore исключает неотслеживаемые файлы с этим расширением. Уже отслеживаемые файлы от этого не исчезнут. Предположим, до сборки в репозитории уже сохранены Main.java и .gitignore. Компилятор создал новый Main.class.|Түбірдегі .gitignore файлының *.class жолы осы кеңейтімді бақыланбайтын файлдарды елемейді. Бұрыннан бақыланатын файлдар жоғалмайды. Құрастыруға дейін Main.java мен .gitignore сақталған. Компилятор жаңа Main.class жасады.|The pattern *.class in the root .gitignore excludes untracked files with that suffix. Already tracked files do not disappear. Assume Main.java and .gitignore are committed before the compiler produces a new Main.class.',
    'Храним рецепт и правила сборки, а не каждую полученную копию.|Әр көшірмені емес, бастапқы код пен құрастыру ережесін сақтаймыз.|Keep the recipe and build rules, not every generated copy.',
    '# .gitignore: *.class\ngit check-ignore Main.class',['Main.class','Main.java','*.class'],
    'check-ignore без подробного режима печатает совпавший путь, а не сам шаблон.|check-ignore толық режимсіз үлгіні емес, сәйкес жолды шығарады.|Without verbose mode check-ignore prints the matching path, not the pattern.',
    'В симуляторе сохрани .gitignore отдельным коммитом. Объясни, почему Main.java не должен исчезнуть.|Симуляторда .gitignore файлын бөлек коммитпен сақта. Main.java неге жоғалмауы керегін түсіндір.|Commit .gitignore separately in the simulator. Explain why Main.java must stay visible.',
    {command:true}),
  lesson('merge','Ветки и конфликт|Тармақтар және қайшылық|Branches and conflicts',
    'Объединить две версии README|README екі нұсқасын біріктіру|Merge two README versions',
    'Ветка — подвижная ссылка на коммит. Сначала создай docs от main. Две ветки меняют одну строку по-разному и сохраняют изменения разными коммитами. Из main вызови git merge docs. При конфликте выбери итоговый текст, убери метки конфликта, проверь файл, выполни add и commit.|Тармақ — коммитке жылжымалы сілтеме. main ішінен docs жаса. Екі тармақ бір жолды әртүрлі өзгертіп, жеке коммиттер сақтайды. main ішінен git merge docs шақыр. Қайшылықта соңғы мәтінді таңдап, белгілерді алып таста, файлды тексеріп, add және commit орында.|A branch is a movable reference to a commit. Create docs from main. Each branch changes the same line differently and records a separate commit. Run git merge docs from main. On conflict, choose the final text, remove conflict markers, inspect the file, stage it and commit.',
    'Два редактора исправили один заголовок. Нужно согласовать смысл, а не автоматически оставить последний текст.|Екі редактор бір тақырыпты өзгертті. Соңғы мәтінді ғана қалдырмай, мағынасын келісу керек.|Two editors revised one heading. Reconcile the meaning instead of blindly choosing the latest text.',
    'git switch -c docs\n# commit: docs\ngit switch main\n# commit: main\ngit merge docs\ngit branch --show-current',['main','docs','HEAD'],
    'Слияние направлено в текущую ветку. Даже при конфликте мы остаёмся в main.|Біріктіру ағымдағы тармаққа бағытталған. Қайшылық болса да main ішінде қаламыз.|A merge targets the current branch. Even during a conflict we remain on main.',
    'В симуляторе объедини требования JDK и Java 21. Проверь историю с git log --oneline --graph.|Симуляторда JDK мен Java 21 талаптарын біріктір. git log --oneline --graph арқылы тарихты тексер.|In the simulator keep both JDK and Java 21 requirements. Review git log --oneline --graph.',
    {command:true}),
  lesson('remote','Вторая копия проекта|Жобаның екінші көшірмесі|A second project copy',
    'Различать clone, pull и push|clone, pull және push ажырату|Distinguish clone, pull and push',
    'clone создаёт локальную копию репозитория. По умолчанию источник получает имя origin. push предлагает обновление другой копии, pull получает изменения и интегрирует их. Флаг --ff-only запрещает pull создавать коммит слияния при расхождении. Здесь bank.git — готовый учебный репозиторий по соседству, review ещё не существует.|clone репозиторийдің жергілікті көшірмесін жасайды. Дереккөз әдетте origin деп аталады. push басқа көшірмені жаңартуды ұсынады, pull өзгерістерді алып біріктіреді. --ff-only тарих ажыраса, pull арқылы біріктіру коммитін жасауға жол бермейді. Мұнда bank.git — көрші дайын оқу репозиторийі, review әлі жоқ.|clone creates a local copy. By default the source is called origin. push proposes updates to another copy; pull fetches and integrates changes. --ff-only prevents pull from creating a merge commit when histories diverge. Assume bank.git is an existing nearby training repository and review does not exist yet.',
    'clone даёт тетрадь целиком, pull обновляет её, push передаёт твои записи обратно.|clone толық дәптер береді, pull оны жаңартады, push өз жазбаларыңды кері жібереді.|clone gets the notebook, pull updates it, push sends your entries back.',
    'git clone ../bank.git ../review\ngit -C ../review remote',['origin','main','review'],
    'remote перечисляет имена подключений. main — ветка, review — папка.|remote байланыс атауларын көрсетеді. main — тармақ, review — бума.|remote lists remote names. main is a branch; review is a folder.',
    'Заверши восьмую лабораторию. Проверь запуск банковского проекта по README в чистой копии без готовых .class и объясни каждый коммит.|Сегізінші жұмысты аяқта. Дайын .class файлдарынсыз таза көшірмеде README арқылы банк жобасын іске қосып, әр коммитті түсіндір.|Finish lab eight. Follow your README in a clean copy of the banking project without prebuilt .class files. Explain each commit.',
    {command:true})
];

import {fillData} from './curriculum-lessons-07-08.mjs';
import {fillObjects} from './curriculum-lessons-09-11.mjs';
fillData(toolkit);
fillObjects(toolkit);

// Transfer prompts use different data from the worked example. They also keep the
// checkpoint independent of the learner's editor contents and custom stdin.
function transfer(track,id,prompt,values,why){
  const item=lessonsByTrack[track].find(x=>x.id===id);
  if (!item || item.check) throw Error('Check target missing or already assigned: '+id);
  item.check=check(id+'-transfer',prompt,values,why);
}
transfer('intro','bytecode',
  'После изменения Main.java запускаешь java Main и видишь старый текст. Какая команда обновит класс?|Main.java өзгерткеннен кейін java Main ескі мәтінді көрсетеді. Қай пәрмен класты жаңартады?|After editing Main.java, java Main still prints old text. What rebuilds the class?',
  ['javac --release 21 Main.java','java -version','java Main.class'],
  'В режиме классов запускается результат предыдущей компиляции. Запусти javac, а после успешной сборки java Main.|Класс режимінде алдыңғы компиляция нәтижесі іске қосылады. javac орындап, сәтті құрастырған соң java Main іске қос.|Class mode runs the previous build. Run javac and, after a successful compilation, java Main.');
transfer('intro','project',
  'Какая команда проверяет именно версию компилятора?|Қай пәрмен дәл компилятор нұсқасын тексереді?|Which command checks the compiler version specifically?',
  ['javac -version','java -version','java Main'],
  'javac — компилятор. java запускает приложение или показывает версию среды выполнения.|javac — компилятор. java бағдарламаны іске қосады немесе орындау ортасының нұсқасын көрсетеді.|javac is the compiler. java launches a program or reports the runtime version.');
transfer('intro','entry',
  'Что позволяет вызвать main без создания объекта Main?|Main объектісін жасамай main шақыруға не мүмкіндік береді?|Which modifier allows calling main without creating a Main instance?',
  ['static','void','public'],
  'static связывает метод с классом. void относится к результату, public — к доступу.|static әдісті класқа байланыстырады. void нәтижеге, public қолжетімділікке қатысты.|static associates the method with the class. void describes the result and public controls access.');
transfer('intro','lines',
  'Как вывести A и B на двух строках, если второй вызов — System.out.println("B");?|Екінші шақыру System.out.println("B"); болса, A мен B екі жолға шығу үшін алдымен не жазасың?|What first statement puts A and B on separate lines if the next is System.out.println("B");?',
  ['System.out.println("A");','System.out.print("A");','System.out.print("A ");'],
  'Перенос должен произойти сразу после A. Пробел не завершает строку.|Жаңа жол A кейін бірден басталуы керек. Бос орын жолды аяқтамайды.|The line break must occur after A. A space does not end the line.');
transfer('intro','diagnostics',
  'В какой инструкции пропущен обязательный знак в конце?|Қай нұсқаудың соңында міндетті белгі жоқ?|Which statement omits its required final punctuation?',
  ['System.out.println("A")','System.out.println("B");','System.out.print("C");'],
  'Вызов как отдельная инструкция завершается точкой с запятой после закрывающей скобки.|Бөлек нұсқау ретіндегі шақыру жабылған жақшадан кейін нүктелі үтірмен аяқталады.|A method invocation used as a statement needs a semicolon after the closing parenthesis.');
transfer('variables','whole',
  'Число 3 000 000 000 нужно сохранить точно. Что скомпилируется?|3 000 000 000 санын дәл сақтау қажет. Қайсысы компиляциядан өтеді?|Store 3,000,000,000 exactly. Which declaration compiles?',
  ['long n = 3000000000L;','int n = 3000000000L;','short n = 3000000000;'],
  'Число больше максимума int. Нужен длинный литерал и подходящий тип переменной.|Сан int шегінен үлкен. long литералы мен оған сәйкес айнымалы түрі қажет.|The value exceeds the int maximum. Both the literal and the receiving variable need a suitable type.');
transfer('variables','tokens',
  'Какая пара вызовов прочитает код товара и целую цену из TEA 450?|TEA 450 ішінен тауар кодын және бүтін бағаны қай жұп оқиды?|Which pair reads a product code and an integer price from TEA 450?',
  ['in.next(); in.nextInt();','in.nextInt(); in.next();','in.nextLine(); in.nextInt();'],
  'Сначала идёт слово, затем число. nextLine сразу забрал бы всю строку.|Алдымен сөз, содан кейін сан. nextLine бүкіл жолды бірден алып қояр еді.|The word comes first, then the number. nextLine would consume the whole line at once.');
transfer('variables','read-line',
  'Как прочитать название New Town целиком с начала строки?|Жол басынан New Town атауын толық қалай оқисың?|How do you read the entire title New Town from the beginning of a line?',
  ['in.nextLine()','in.nextInt()','in.next()'],
  'nextLine читает до конца строки. next остановился бы на пробеле после New.|nextLine жол соңына дейін оқиды. next New сөзінен кейінгі бос орында тоқтайды.|nextLine reads to the end of the line. next would stop at the space after New.');
transfer('operators','division',
  'Как сохранить дробную часть при делении 9 на 4?|9 санын 4-ке бөлгенде бөлшек бөлігін қалай сақтайсың?|Which expression preserves the fraction in nine divided by four?',
  ['9 / 4.0','(double) (9 / 4)','9 / 4'],
  'С 4.0 операция сразу дробная и даёт 2.25. Приведение после деления даст лишь 2.0.|4.0 арқылы бөлу бірден бөлшек болып, 2.25 береді. Бөлуден кейін түрлендіру тек 2.0 береді.|With 4.0 the operation is floating-point and gives 2.25. Converting after division yields only 2.0.');
transfer('operators','remainder',
  'Раскладываем 27 деталей по ящикам вместимостью 8. Сколько деталей останется в неполном ящике?|Жәшікке 8 бөлшек сыяды. 27 бөлшек үшін толық емес жәшікте неше орын толады?|A box holds 8 parts. How many parts are in the partial box when packing 27?',
  ['3','4','5'],
  '27 = 3 × 8 + 3. Вопрос про остаток, а не про свободные места.|27 = 3 × 8 + 3. Сұрақ бос орын туралы емес, қалдық туралы.|27 = 3 × 8 + 3. The question asks for the remainder, not the unused capacity.');
transfer('loops','skip-stop',
  'В цикле нужно пропустить один неверный замер, но прочитать остальные. Что выбрать?|Циклде бір қате өлшемді өткізіп, қалғанын оқу керек. Нені таңдайсың?|Skip one bad measurement but keep reading the rest. Which statement fits?',
  ['continue;','break;','return;'],
  'continue переходит к следующей итерации. break завершает цикл, return завершает метод.|continue келесі айналымға өткізеді. break циклді, return әдісті аяқтайды.|continue advances to the next iteration. break leaves the loop and return exits the method.');

// Reference tables are data, not HTML: the UI escapes every header and cell.
function table(track,id,headers,rows){
  const item=lessonsByTrack[track].find(x=>x.id===id);
  item.table={headers:headers.map(words),rows:rows.map(row=>row.map(cell=>cell.includes('|')?words(cell):literal(cell)))};
}
table('intro','bytecode',['Этап|Кезең|Stage','Роль|Міндеті|Role'],[
  ['Main.java','Исходный текст|Бастапқы мәтін|Source text'],
  ['javac --release 21 Main.java','Проверка и компиляция|Тексеру және компиляция|Check and compile'],
  ['Main.class','Байт-код и сведения о классе|Байт-код және класс туралы дерек|Bytecode and class metadata'],
  ['java Main','Запуск класса в JVM|Класты JVM ішінде іске қосу|Launch the class on the JVM'],
  ['System.out','Стандартный вывод программы|Бағдарламаның стандартты шығысы|Standard program output']
]);
table('intro','entry',['Часть|Бөлік|Part','Что означает|Мағынасы|Meaning'],[
  ['class Main','Объявление класса Main|Main класын жариялау|Declare the class Main'],
  ['public','Открытый доступ|Ашық қолжетімділік|Public access'],
  ['static','Вызов без экземпляра|Данасыз шақыру|Call without an instance'],
  ['void','Нет возвращаемого значения|Қайтарылатын мән жоқ|No return value'],
  ['main','Имя метода запуска|Іске қосу әдісінің атауы|Entry method name'],
  ['(String[] args)','Параметр для аргументов запуска|Іске қосу аргументтерінің параметрі|Parameter for launch arguments'],
  ['{ }','Границы тела|Дене шекаралары|Body boundaries'],
  [';','Конец инструкции вызова|Шақыру нұсқауының соңы|End of a call statement']
]);
table('variables','literals',['Тип|Түр|Type','Пример|Мысал|Example','Где применять|Қолданысы|Typical use'],[
  ['byte','12','Небольшое целое от −128 до 127|−128 бен 127 аралығындағы бүтін сан|Small integer from −128 to 127'],
  ['short','1200','16-битное целое со знаком|Таңбалы 16 биттік бүтін сан|Signed 16-bit integer'],
  ['int','25','Количество|Саны|Count'],
  ['long','5000000000L','Большой счётчик|Үлкен санауыш|Large counter'],
  ['float','1.5F','Приближённые данные, 32 бита|Жуық деректер, 32 бит|Approximate data, 32 bits'],
  ['double','36.6','Приближённые вычисления, 64 бита|Жуық есеп, 64 бит|Approximate calculations, 64 bits'],
  ['boolean','true','Логический признак|Логикалық белгі|Logical flag'],
  ['char',"'A'",'Одна кодовая единица UTF-16|Бір UTF-16 кодтық бірлігі|One UTF-16 code unit'],
  ['String','"Almaty"','Текст, ссылочный тип|Мәтін, сілтемелік түр|Text, a reference type']
]);
table('loops','for-loop',['Шаг|Қадам|Step','i','i <= 4','sum после шага|Қадамнан кейінгі sum|sum after step'].map(x=>x.includes('|')?x:[x,x,x].join('|')),[
  ['1','1','true','1'],['2','2','true','3'],['3','3','true','6'],['4','4','true','10'],['5','5','false','10']
]);
table('containers','collection-cost',['Задача|Міндет|Goal','Структура|Құрылым|Structure','Причина|Себебі|Reason'],[
  ['Хранить пользователей|Пайдаланушыларды сақтау|Store users','ArrayList','Доступ по индексу|Индекс арқылы қол жеткізу|Indexed access'],
  ['Исключить повторы|Қайталануды жою|Remove duplicates','HashSet','Без гарантии порядка|Ретке кепілдік жоқ|No order guarantee'],
  ['Найти пользователя по ID|ID арқылы пайдаланушыны табу|Find a user by ID','HashMap','Ключ → значение|Кілт → мән|Key → value'],
  ['Уникальные остановки маршрута|Бірегей аялдамалар|Unique stops','LinkedHashSet','Порядок первого появления|Бірінші кездесу реті|First-seen order'],
  ['Уникальные оценки по возрастанию|Өсу ретімен бірегей бағалар|Distinct grades in ascending order','TreeSet','Сортировка|Сұрыптау|Sorted iteration'],
  ['Очередь клиентов|Клиенттер кезегі|Customer queue','ArrayDeque','Добавить в конец, взять из начала|Соңына қосу, басынан алу|Add at tail, remove at head']
]);

// Separate unseen situations for module checkpoints. Keep prediction data stable.
function checkpoint(track, rows) {
  for (const row of rows) transfer(track,...row);
}
checkpoint('variables',[
 ['assignment','Какая строка обновит уже объявленный int count?|Жарияланған int count мәнін қай жол жаңартады?|Which line updates an already declared int count?',
 ['count = 7;','int count = 7;','count == 7;'],'В том же блоке тип повторно не пишут. Присваивание обозначают одним =.|Сол блокта түрді қайта жазбайды. Меншіктеу үшін бір = қолданылады.|Do not redeclare a local in the same block. A single = assigns.'],
 ['fraction','Чему равно (int) 9.99?| (int) 9.99 нешеге тең?|What is (int) 9.99?',
 ['9','10','9.99'],'Приведение к int убирает дробную часть, а не округляет к ближайшему.|int түріне келтіру бөлшек бөлікті алып тастайды, ең жақын санға дөңгелектемейді.|Casting to int drops the fraction instead of rounding to the nearest integer.'],
 ['literals','Как объявить неизменяемый флаг готовности?|Өзгермейтін дайындық белгісін қалай жариялайсың?|Which declaration makes a readiness flag non-reassignable?',
 ['final boolean ready = true;','boolean ready = true;','final boolean ready = 1;'],'final запрещает повторное присваивание. Число 1 не является boolean.|final қайта меншіктеуге тыйым салады. 1 саны boolean емес.|final prevents reassignment and 1 is not a Java boolean.']
]);
checkpoint('operators',[
 ['receipt','Как записать стоимость трёх товаров по 40 с общей скидкой 5?|Әрқайсысы 40 тұратын үш тауарға жалпы 5 жеңілдік қалай есептеледі?|Which expression buys three items at 40 and subtracts one discount of 5?',
 ['3 * 40 - 5','3 * (40 - 5)','40 - 3 * 5'],'Скидку вычитаем из общей стоимости 120 один раз. Получается 115.|Жалпы құн 120-дан жеңілдік бір рет алынады. Қалады 115.|Subtract the discount once from 120 to obtain 115.'],
 ['updates','После int a=4; int b=++a; чему равно b?|int a=4; int b=++a; соңында b нешеге тең?|After int a=4; int b=++a; what is b?',
 ['5','4','3'],'Префиксная форма увеличивает число до получения значения выражения.|Префикстік түр өрнек мәнін алғанға дейін санды арттырады.|Prefix increment changes the number before yielding the value.'],
 ['rounding','Какая функция округлит 2.1 вверх до 3.0?|2.1 мәнін жоғары қарай 3.0-ге қайсысы дөңгелектейді?|Which rounds 2.1 upward to 3.0?',
 ['Math.ceil(2.1)','Math.floor(2.1)','Math.round(2.1)'],'ceil выбирает наименьшее целое не меньше аргумента.|ceil аргументтен кем емес ең кіші бүтінді таңдайды.|ceil selects the least integer not less than the argument.']
]);
checkpoint('conditions',[
 ['branches','Если цена 8000, какая скидка сработает первой: от 10000 — 15%, иначе от 7000 — 8%, иначе 0%?|Баға 8000. 10000-нан 15%, әйтпесе 7000-нан 8%, қалғаны 0%. Қайсысы орындалады?|Price 8000: 15% from 10000, else 8% from 7000, otherwise 0%. Which applies?',
 ['8%','15%','0%'],'Первый порог не достигнут, но второй пройден.|Бірінші шекке жетпейді, екінші шектен өтеді.|The first condition fails and the second succeeds.'],
 ['ternary','Как выбрать меньшее из x и y?|x пен y ішінен кішісін қалай таңдайсың?|Which expression selects the smaller of x and y?',
 ['x < y ? x : y','x < y ? y : x','x == y ? x : y'],'При x < y нужен x, иначе y. Для равных значений выбор неважен.|x < y болса x, әйтпесе y керек. Тең болғанда айырма жоқ.|Choose x if x is smaller; otherwise choose y. Either value works for a tie.']
]);
checkpoint('loops',[
 ['while-loop','Сколько раз выполнится тело while (x < 2), если сначала x = 2?|Басында x = 2 болса, while (x < 2) денесі неше рет орындалады?|How often does the body of while (x < 2) run when x starts at 2?',
 ['0','1','2'],'Проверка до входа сразу даёт false.|Кірер алдындағы тексеріс бірден false береді.|The first precondition test is already false.'],
 ['do-while','Сколько раз выполнится do { n++; } while (false); при n = 9?|n = 9 болса, do { n++; } while (false); неше рет орындалады?|How many iterations of do { n++; } while (false); occur when n starts at 9?',
 ['1','0','10'],'Условие проверяется только после первого прохода. 10 — значение n, а не число повторений.|Шарт алғашқы айналымнан соң тексеріледі. 10 — n мәні, айналым саны емес.|The test comes after the first iteration. Ten is the final n, not the iteration count.'],
 ['nested','Внешний цикл идёт 4 раза, внутренний каждый раз 3 раза. Сколько вызовов внутри без выходов?|Сыртқы цикл 4 рет, ішкісі әр жолы 3 рет жүреді. Үзіліссіз ішкі шақыру саны қандай?|An outer loop runs 4 times, the inner one 3 times per pass. How many inner calls without early exits?',
 ['12','7','4'],'Каждому внешнему проходу соответствуют три внутренних: 4 × 3.|Әр сыртқы айналымға үш ішкі айналымнан: 4 × 3.|Each outer iteration triggers three inner calls: 4 × 3.']
]);
checkpoint('functions',[
 ['guard-return','Как завершить void-метод досрочно?|void әдісін қалай ерте аяқтайсың?|How do you exit a void method early?',
 ['return;','return 0;','continue;'],'void не допускает возвращаемого значения; continue относится к циклам.|void мән қайтармайды, continue циклге қатысты.|A void method returns no value; continue applies to loops.'],
 ['scope','Значение x в main равно 6. Метод void f(int n) присваивает n = 2. Чему равен x после f(x)?|main ішінде x = 6. void f(int n) әдісінде n = 2. f(x) соңында x нешеге тең?|In main x is 6. A void f(int n) method assigns n = 2. What is x after f(x)?',
 ['6','2','8'],'n — локальная копия аргумента. Меняется только эта копия.|n — аргументтің жергілікті көшірмесі. Тек көшірме өзгереді.|n is a local copy of the argument. Only that copy changes.'],
 ['overload','Какую перегрузку можно добавить рядом со static int f(int x)?|static int f(int x) жанына қандай әдіс қосуға болады?|Which overload can coexist with static int f(int x)?',
 ['static int f(long x)','static double f(int x)','static int f(int y)'],'Замена типа параметра меняет сигнатуру. Имя параметра и тип результата её не меняют.|Параметр түрі сигнатураны өзгертеді. Атау мен нәтиже түрі өзгертпейді.|Changing the parameter type changes the signature; a rename or return type alone does not.'],
 ['decompose','Какую сигнатуру выбрать для расчёта цены без ввода и вывода?|Енгізусіз және шығармай баға есептеуге қай сигнатура сай?|Which signature models a price calculation with explicit inputs and a returned result?',
 ['static int price(int count, int rate)','static void showPrice()','static void readCount()'],'Параметры дают исходные данные, int возвращает результат для проверки.|Параметрлер дерек береді, int тексерілетін нәтиже қайтарады.|Parameters supply the data. The returned int can be checked independently.'],
 ['frames','Сколько вызовов f при f(2), если f(0) возвращает 1, а f(n) при n > 0 вызывает f(n-1) один раз?|f(0) 1 қайтарады, n > 0 болса f(n) бір рет f(n-1) шақырады. f(2) үшін барлығы неше шақыру?|How many calls including f(2) if each positive f(n) calls f(n-1) once and f(0) returns 1?',
 ['3','2','1'],'В стек попадают f(2), f(1) и базовый f(0).|Стекке f(2), f(1) және негізгі f(0) кіреді.|The stack receives f(2), f(1) and the base call f(0).']
]);

checkpoint('vectors',[
 ['grade-count','В массиве 20 мест, записаны 3 оценки, включая ноль. На что делить сумму?|Массивте 20 орын, нөлді қоса 3 баға бар. Қосындыны нешеге бөлесің?|An array has 20 slots and 3 actual grades including zero. What is the averaging divisor?',
 ['3','20','2'],'Учитывай все записанные оценки, а не ёмкость и не число ненулевых ячеек.|Сыйымдылықты не нөлден өзгелерін емес, барлық жазылған бағаны сана.|Count recorded grades, not capacity or nonzero cells.'],
 ['each-grade','В for (int x : a) выполняется x = 0. Какие элементы массива изменены?|for (int x : a) ішінде x = 0 орындалады. Массивтің қай элементтері өзгереді?|How many array elements does for (int x : a) x = 0; change?',
 ['0','1','a.length'],'x получает копию int. Для изменения ячейки присвой значение a[i].|x int көшірмесін алады. Ұяшықты өзгерту үшін a[i] мәнін меншікте.|x holds an int copy. Assign to a[i] to change a cell.'],
 ['alias','Как получить независимую копию int[] a?|int[] a массивінің тәуелсіз көшірмесін қалай аласың?|Which makes a separate copy of int[] a?',
 ['int[] b = a.clone();','int[] b = a;','int[] b = new int[a.length];'],'clone копирует значения. Простое присваивание разделяет массив, new создаёт нули.|clone мәндерді көшіреді. Жай меншіктеу массивті ортақ етеді, new нөлдер жасайды.|clone copies the values. Assignment shares storage; new alone creates zeroes.'],
 ['sorted-copy','Как сравнить содержимое двух int[]?|Екі int[] мазмұнын қалай салыстырасың?|Which compares the contents of two int arrays?',
 ['Arrays.equals(a, b)','a == b','a.length == b.length'],'Arrays.equals сравнивает длину и элементы по позициям.|Arrays.equals ұзындық пен элементтерді ретімен салыстырады.|Arrays.equals compares length and corresponding elements.'],
 ['jagged-rows','В int[][] a = {{1}, {2,3,4}} сколько мест во второй строке?|int[][] a = {{1}, {2,3,4}} екінші жолы қанша орыннан тұрады?|For int[][] a = {{1}, {2,3,4}}, how long is the second row?',
 ['3','2','1'],'a[1].length равно 3. Само a.length считает строки.|a[1].length 3-ке тең. a.length жолдарды санайды.|a[1].length is 3. The outer length counts rows.']
]);
checkpoint('strings',[
 ['text-equality','Как сравнить две непустые строки по содержимому?|Екі бос емес жолды мазмұны бойынша қалай салыстырасың?|Which compares the contents of two nonempty strings?',
 ['a.equals(b)','a == b','a.length() == b.length()'],'equals сравнивает текст, == сравнивает ссылки. Одинаковой длины недостаточно.|equals мәтінді, == сілтемені салыстырады. Ұзындық жеткіліксіз.|equals checks text, == checks references. Equal length alone is insufficient.'],
 ['clean-label','Чему равно "  A B  ".strip() с сохранением внутреннего пробела?|Ішкі бос орынды сақтаса, "  A B  ".strip() нәтижесі қандай?|What is the result of "  A B  ".strip()?',
 ['"A B"','"AB"','"A  B"'],'strip удаляет пробельные символы только по краям.|strip тек екі шеттегі бос таңбаларды жояды.|strip removes whitespace only at the two ends.'],
 ['word-groups','Какой шаблон разделяет слова по одному или нескольким обычным пробелам?|Бір немесе бірнеше қарапайым бос орын бойынша сөздерді қай үлгі бөледі?|Which pattern matches one or more ordinary spaces?',
 ['" +"','" *"','" "'],'Плюс требует хотя бы одно совпадение. Звёздочка допускает и пустое.|Плюс кемінде бір сәйкестікті талап етеді. Жұлдызша бос мәнге де рұқсат етеді.|Plus requires at least one match. Star also permits an empty match.'],
 ['palindrome-builder','Как получить String из StringBuilder b?|StringBuilder b ішінен String қалай аласың?|How do you get a String from StringBuilder b?',
 ['b.toString()','b.length()','b.reverse()'],'toString возвращает строку. reverse изменяет порядок в самом построителе.|toString жол қайтарады. reverse құрастырушының ішіндегі ретті өзгертеді.|toString returns a String. reverse changes the builder itself.']
]);
checkpoint('objects',[
 ['object-class','Сколько экземпляров создаёт запись Lamp lamp; внутри метода?|Әдіс ішіндегі Lamp lamp; қанша дана жасайды?|How many instances does the local declaration Lamp lamp; create?',
 ['0','1','2'],'Объявлена переменная. Выражения new здесь нет.|Айнымалы жарияланды. Мұнда new өрнегі жоқ.|A variable is declared but no construction takes place.'],
 ['object-method','Как вызвать метод экземпляра open() у объекта door?|door объектісінің open() әдісін қалай шақырасың?|How do you call the instance method open() on door?',
 ['door.open();','open.door();','door.open;'],'До точки стоит получатель, после неё имя метода и скобки.|Нүктеге дейін қабылдаушы, одан кейін әдіс атауы мен жақшалар тұр.|The receiver comes before the dot; the method name and parentheses follow.'],
 ['object-init','Как объявить конструктор класса Box с параметром int n?|Box класының int n параметрі бар конструкторын қалай жариялайсың?|Which declares a constructor for Box taking int n?',
 ['Box(int n) {}','void Box(int n) {}','int Box() { return 1; }'],'Имя конструктора совпадает с классом. У него нет типа результата.|Конструктор атауы класспен бірдей, нәтиже түрі жазылмайды.|A constructor shares the class name and has no return type.'],
 ['object-alias','Box b = a; затем b = new Box();. Если a не null, чему равно a == b?|Box b = a; кейін b = new Box();. a null емес болса, a == b неге тең?|After Box b = a; then b = new Box(); what is a == b for a non-null a?',
 ['false','true','null'],'Вторая строка перенаправляет только b на новый объект.|Екінші жол тек b сілтемесін жаңа объектіге бағыттайды.|The second assignment redirects b alone to a fresh object.'],
 ['object-null','Что проверить перед вызовом a.run(), если a может отсутствовать?|a болмауы мүмкін болса, a.run() алдында нені тексересің?|What condition guards a.run() when a might be absent?',
 ['a != null','a == null','a.equals(null)'],'Проверка ссылки не требует вызова метода у отсутствующего объекта.|Сілтемені тексеру үшін жоқ объектінің әдісін шақырмаймыз.|The reference comparison does not call a method on a missing receiver.'],
 ['object-static','Как хранить отдельный баланс каждого счёта?|Әр шоттың жеке балансын қалай сақтайсың?|Which field keeps a separate mutable balance per account?',
 ['private long balance;','private static long balance;','private static final long balance = 0;'],'Поле без static принадлежит экземпляру, а не всему классу.|static жоқ өріс бүкіл класқа емес, данаға тиесілі.|A non-static field belongs to each instance, not the entire class.'],
 ['object-final','Что допустимо после final int[] a = {1};?|final int[] a = {1}; соңында не істеуге болады?|What is legal after final int[] a = {1};?',
 ['a[0] = 3;','a = null;','a = new int[2];'],'final фиксирует ссылку, не содержимое массива.|final сілтемені бекітеді, массив мазмұнын емес.|final fixes the reference, not the array contents.']
]);
checkpoint('design',[
 ['design-extends','Как объявить класс Cat, наследующий Animal?|Animal класынан туындайтын Cat қалай жарияланады?|How does Cat subclass the class Animal?',
 ['class Cat extends Animal {}','class Cat implements Animal {}','class Animal extends Cat {}'],'extends указывает базовый класс после имени наследника.|extends мұрагер атауынан кейін базалық класты көрсетеді.|extends names the base class after the subclass.'],
 ['design-override','Какая аннотация проверит переопределение?|Қай аннотация әдістің қайта анықталуын тексереді?|Which annotation checks an intended override?',
 ['@Override','@Deprecated','@SuppressWarnings("all")'],'Компилятор обнаружит несовпадение сигнатуры при @Override.|@Override қойылса, компилятор сигнатура сәйкес еместігін табады.|With @Override a signature mismatch becomes a compile error.'],
 ['design-abstract','Как объявить метод без реализации в абстрактном классе?|Абстрактілі класта іске асырусыз әдіс қалай жарияланады?|How can an abstract class declare a method without a body?',
 ['abstract int fee();','abstract int fee() {}','int fee();'],'abstract оставляет реализацию конкретному наследнику, тело здесь не пишут.|abstract іске асыруды нақты мұрагерге қалдырады, дене жазылмайды.|An abstract method leaves the body to a concrete subclass.'],
 ['design-interface','Как подключить интерфейс Payment к классу Card?|Payment интерфейсін Card класына қалай қосасың?|How does class Card adopt interface Payment?',
 ['class Card implements Payment','class Card extends Payment','interface Card implements Payment'],'Класс реализует интерфейс через implements.|Класс интерфейсті implements арқылы жүзеге асырады.|A class uses implements to adopt an interface.'],
 ['design-composition','Заказ содержит адрес. Какая запись выражает эту связь?|Тапсырыста мекенжай бар. Бұл байланысты қай жазу білдіреді?|An order has an address. Which declaration represents that relationship?',
 ['class Order { Address address; }','class Order extends Address {}','class Address extends Order {}'],'Поле выражает связь «содержит». Заказ не является видом адреса.|Өріс құрамды көрсетеді. Тапсырыс мекенжайдың түрі емес.|A field expresses a has-a relationship. An order is not a kind of address.'],
 ['design-object','Какой метод переопределить для понятного вывода объекта в println?|println объектіні түсінікті шығаруы үшін қай әдісті қайта анықтайсың?|Which method controls an object’s readable representation in println?',
 ['public String toString()','public int hashCode()','public boolean equals(Object o)'],'toString задаёт текстовое представление объекта.|toString объектінің мәтіндік көрінісін береді.|toString supplies the object’s textual representation.']
]);

checkpoint('exceptions',[
 ['error-trace','Какая строка стека указывает на место сбоя в твоём коде, если исключение возникло в Integer.parseInt?|Integer.parseInt ішінде қате болса, стектің қай жолы өз кодыңдағы шақыруды көрсетеді?|If Integer.parseInt fails, which stack frame points to its caller in your own code?',
 ['at Main.read(Main.java:12)','at java.lang.Integer.parseInt(Integer.java:...)','NumberFormatException'],
 'Ищи первый кадр своего класса. Main.java:12 означает строку 12 в Main.java.|Өз класыңның алғашқы кадрын тап. Main.java:12 — Main.java ішіндегі 12-жол.|Find your own first stack frame. Main.java:12 identifies line 12 in Main.java.'],
 ['error-recover','Какое исключение обработать при Integer.parseInt("7.5")?|Integer.parseInt("7.5") кезінде қай ерекше жағдайды өңдеу керек?|Which exception should handle Integer.parseInt("7.5")?',
 ['NumberFormatException','ArithmeticException','NullPointerException'],'Точка недопустима в записи целого числа для parseInt.|parseInt бүтін сан жазылымында нүктеге жол бермейді.|A decimal point is not part of an integer accepted by parseInt.'],
 ['error-throw','Какая инструкция создаёт и выбрасывает исключение для неверного аргумента?|Қай нұсқау қате аргументке ерекше жағдай жасап, оны тастайды?|Which statement constructs and throws an exception for an invalid argument?',
 ['throw new IllegalArgumentException();','throws IllegalArgumentException;','new IllegalArgumentException();'],'throw выбрасывает объект. Одно new лишь создаёт экземпляр.|throw объектіні тастайды. Жеке new тек дана жасайды.|throw raises the exception; new by itself only constructs it.'],
 ['error-resources','В каком порядке закрываются успешно открытые ресурсы A, B, C в try-with-resources?|try-with-resources ішінде A, B, C ретімен ашылған ресурстар қалай жабылады?|In what order does try-with-resources close resources opened successfully as A, B, C?',
 ['C B A','A B C','B A C'],'Автоматическое закрытие идёт в обратном порядке объявления.|Автоматты жабу жариялау ретіне кері жүреді.|Automatic cleanup closes resources in reverse declaration order.']
]);
checkpoint('containers',[
 ['ordered-list','Как из ArrayList<Integer> убрать первое вхождение числа 3, а не четвёртый элемент?|ArrayList<Integer> ішінен төртінші элементті емес, алғашқы 3 санын қалай өшіресің?|How do you remove the first value 3 rather than the fourth element in an ArrayList<Integer>?',
 ['list.remove(Integer.valueOf(3))','list.remove(3)','list.get(3)'],'Аргумент Integer выбирает удаление по значению. Аргумент int означает индекс.|Integer аргументі мәнді өшіреді, int индексті білдіреді.|An Integer argument selects value removal; a primitive int selects an index.'],
 ['unique-sets','Какая структура вернёт уникальные числа в естественном порядке?|Бірегей сандарды табиғи ретпен қай құрылым береді?|Which collection keeps distinct integers in natural order?',
 ['TreeSet<Integer>','HashSet<Integer>','ArrayList<Integer>'],'TreeSet сортирует элементы и не хранит повторы.|TreeSet элементтерді сұрыптайды және қайталауды сақтамайды.|TreeSet orders elements and excludes duplicates.'],
 ['double-ended-queue','Какая пара операций реализует FIFO в ArrayDeque?|ArrayDeque ішінде FIFO қағидасын қай жұп орындайды?|Which pair implements FIFO in ArrayDeque?',
 ['addLast / pollFirst','addLast / pollLast','addFirst / pollFirst'],'Вход с хвоста, выход с головы: первым уйдёт самый ранний элемент.|Соңынан қосып, басынан алсақ, алғаш келген бірінші кетеді.|Append at the tail and take from the head so the oldest item leaves first.'],
 ['iterating-safely','Как удалить последний прочитанный элемент при обходе изменяемого ArrayList через Iterator it?|Өзгеретін ArrayList ішінде Iterator it арқылы соңғы оқылған элементті қалай өшіресің?|During iteration over a mutable ArrayList, how should Iterator it remove the item just returned?',
 ['it.remove()','it.next()','it.hasNext()'],'remove вызывают после next и не более одного раза для этого элемента.|remove әдісін next соңында осы элементке бір рет қана шақыр.|Call remove after next and at most once for that returned element.'],
 ['generic-types','Как объявить список целых в Java 21?|Java 21 ішінде бүтін сандар тізімі қалай жарияланады?|How do you declare an integer list in Java 21?',
 ['List<Integer> ids;','List<int> ids;','List<42> ids;'],'Параметр типа должен быть ссылочным. Integer — обёртка для int.|Түр параметрі сілтемелік болуы керек. Integer — int орауышы.|A type argument must be a reference type. Integer wraps int.'],
 ['boxing-values','Что произойдёт при Integer n = null; int x = n;?|Integer n = null; int x = n; орындалғанда не болады?|What occurs with Integer n = null; int x = n;?',
 ['NullPointerException','x = 0','x = -1'],'Распаковка требует объект Integer. У null нет значения int.|Мәнді ашуға Integer объектісі қажет. null ішінде int мәні жоқ.|Unboxing needs an Integer object. A null reference has no int value.'],
 ['comparing-records','Какой метод Comparator задаёт второе правило при равенстве первого?|Comparator алғашқы рет тең болғанда екінші ережені қалай қосады?|Which Comparator method supplies a secondary ordering for ties?',
 ['thenComparing','reversed','equals'],'thenComparing используется при равном результате основного сравнения.|thenComparing бірінші салыстыру тең болса қолданылады.|thenComparing applies when the primary comparison is tied.'],
 ['collection-cost','Какая операция ArrayList обычно требует сдвинуть остальные элементы?|ArrayList ішінде қай амал әдетте қалған элементтерді жылжытады?|Which ArrayList operation normally shifts the remaining elements?',
 ['list.remove(0)','list.get(0)','list.size()'],'При удалении первого элемента массив уплотняется. Обращение по индексу не требует сдвига.|Алғашқы элементті өшіргенде қалғандары жылжиды. Индекспен оқу жылжытпайды.|Removing the first item shifts later entries; indexed reads do not.']
]);
checkpoint('extras',[
 ['status-record','Как получить компонент id у record Ticket(int id) через переменную t?|record Ticket(int id) ішіндегі id мәнін t арқылы қалай аласың?|How do you read the generated id component accessor on record Ticket(int id) through t?',
 ['t.id()','t.getId()','t.id(3)'],'Имя автоматически созданного метода совпадает с именем компонента.|Автоматты жасалған әдіс атауы компонент атауымен бірдей.|The generated accessor has the same name as the component.'],
 ['files-io','Какой метод читает весь небольшой текстовый файл по Path p?|Path p бойынша шағын мәтіндік файлды толық қай әдіс оқиды?|Which method reads an entire small text file at Path p?',
 ['Files.readString(p)','p.toString()','Files.exists(p)'],'readString читает содержимое. toString у пути возвращает его запись, не текст файла.|readString мазмұнды оқиды. Жолдың toString әдісі файл мәтінін емес, жолды береді.|readString returns the contents; a path’s toString represents the path itself.'],
 ['trace-and-test','Какой ввод различит n >= 100 и n > 100?|n >= 100 және n > 100 айырмасын қай кіріс көрсетеді?|Which input distinguishes n >= 100 from n > 100?',
 ['100','99','101'],'Ровно на границе первое условие истинно, второе ложно.|Дәл шекте бірінші шарт ақиқат, екіншісі жалған.|At the exact threshold the first test is true and the second false.'],
 ['lambda-filter','Какая лямбда отбирает строго положительные числа?|Қай лямбда тек оң сандарды таңдайды?|Which lambda accepts strictly positive integers?',
 ['x -> x > 0','x -> x >= 0','x -> x < 0'],'Строгое сравнение исключает ноль и все отрицательные числа.|Қатаң салыстыру нөлді және барлық теріс санды алып тастайды.|A strict greater-than test excludes zero and every negative value.'],
 ['stream-match','Чему равен Optional.<String>empty().orElse("none")?|Optional.<String>empty().orElse("none") нәтижесі қандай?|What is Optional.<String>empty().orElse("none")?',
 ['"none"','null','"empty"'],'У пустого Optional нет значения, поэтому используется запасная строка.|Бос Optional ішінде мән жоқ, сол себепті қосалқы жол алынады.|An empty Optional has no value, so the fallback string is returned.']
]);
checkpoint('workflow',[
 ['index','Как сравнить рабочие изменения с индексом для отслеживаемых файлов?|Бақыланатын файлдар үшін жұмыс өзгерістері мен индексті қалай салыстырасың?|Which command compares tracked working-tree changes with the index?',
 ['git diff','git diff --cached','git log'],'Обычный diff показывает незаписанные в индекс изменения отслеживаемых файлов.|Қалыпты diff бақыланатын файлдардың индекске енбеген өзгерісін көрсетеді.|Plain diff shows unstaged changes to tracked files.'],
 ['snapshot','Какая команда покажет список коммитов одной строкой на коммит?|Әр коммитті бір жолмен қай пәрмен көрсетеді?|Which command lists one line per commit?',
 ['git log --oneline','git status --short','git add README.md'],'log читает историю, а status показывает состояние текущей работы.|log тарихты оқиды, status ағымдағы жұмысты көрсетеді.|log reads history; status describes the current working state.'],
 ['ignore','Какое правило исключит новые файлы байт-кода из обычного git add .?|Жаңа байт-код файлдарын қалыпты git add . пәрменінен қандай ереже шығарады?|Which ignore rule excludes newly generated bytecode files from ordinary git add .?',
 ['*.class','*.java','README.md'],'Компиляция создаёт .class. Исходные .java нужно оставить под контролем версий.|Компиляция .class жасайды. Бастапқы .java файлдарын нұсқа бақылауында сақта.|Compilation creates .class files. Keep the .java sources under version control.'],
 ['merge','Находясь в main, как включить изменения ветки docs в main?|main ішінде docs өзгерістерін main тармағына қалай біріктіресің?|While on main, which command integrates changes from docs into main?',
 ['git merge docs','git switch docs','git branch docs'],'merge принимает названную ветку в текущую. switch просто меняет активную ветку.|merge аталған тармақты ағымдағыға біріктіреді. switch тек белсенді тармақты ауыстырады.|merge integrates the named branch into the current one. switch only changes branches.'],
 ['remote','Какая команда предлагает отправить локальную ветку main в origin?|Жергілікті main тармағын origin бағытына қай пәрмен жібереді?|Which command offers your local main branch to origin?',
 ['git push origin main','git pull origin main','git remote -v'],'push передаёт коммиты другой копии при наличии прав. pull получает изменения.|push рұқсат болса коммиттерді басқа көшірмеге жібереді. pull өзгерістерді алады.|push sends commits to another repository if permitted. pull brings updates in.']
]);

// Merge only instructional notes; routes, predictions and exit-ticket IDs stay stable.
for (const lesson of Object.values(lessonsByTrack).flat()){
  const note=foundationNotes[lesson.id];
  if(!note)continue;
  lesson.depth=note.sections;
  for(const key of ['theory','plain','table','sample']) if(note[key]) lesson[key]=note[key];
}
