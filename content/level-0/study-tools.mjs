const t=(ru,kk,en)=>({ru,kk,en});
const step=t('Шаг','Қадам','Step');
const result=t('Результат','Нәтиже','Result');
const before=t('До','Дейін','Before');
const after=t('После','Кейін','After');
const expression=t('Выражение','Өрнек','Expression');
const value=t('Значение','Мән','Value');
const action=t('Действие','Әрекет','Action');
const output=t('Вывод','Шығыс','Output');
const status=t('Состояние','Күй','State');
const item=(why,columns,rows,...recap)=>({why,trace:{columns,rows},recap});
export const studyTools={};
studyTools.start=[
item(t('Разделяй сборку и запуск: ошибка на каждом этапе требует своей проверки.','Құрастыру мен іске қосуды ажырат: әр кезеңдегі қатені бөлек тексеру керек.','Separate compilation from launch: a failure at each step needs a different check.'),[step,result],[
['javac Main.java',t('Компилирует даже class Main {}','class Main {} класын да компиляциялайды','Compiles even class Main {}')],
['java Main',t('Без main запуск отклонён','main болмаса іске қосылмайды','Launch fails without main')],
['java Main',t('С подходящим main выполняется его тело','Сәйкес main болса, оның денесі орындалады','With a valid main, its body runs')]
],t('Имя public class должно совпадать с именем файла без .java.','public class атауы файлдың .java-сыз атауымен сәйкес болуы керек.','A public class name must match the filename without .java.'),t('javac читает .java; java Main ищет класс Main.','javac .java файлын оқиды; java Main командасы Main класын іздейді.','javac reads .java; java Main looks for the Main class.')),
item(t('Представь ввод как очередь токенов: каждый следующий вызов берёт ровно то, что ожидает.','Кірісті токендер кезегі деп елестет: әр келесі шақыру өзі күткен деректі алады.','Think of input as a queue of tokens: each call asks for the next value it expects.'),[action,value,after],[
[t('Начало','Басы','Start'),'—','TEA 3 150'],
['next()','TEA','3 150'],['nextInt()','3','150'],['nextInt()','150','—']
],t('next() читает один токен, а не всю строку.','next() жолды түгел емес, бір токенді оқиды.','next() reads one token, not a whole line.'),t('nextInt() распознаёт целое число; TEA как int не прочитать.','nextInt() бүтін санды таниды; TEA мәнін int ретінде оқу мүмкін емес.','nextInt() parses an integer; it cannot read TEA as an int.')),
item(t('Три ошибки могут выглядеть одинаково снаружи. Сначала определи, успела ли программа начать работу.','Үш қате сырттай ұқсас көрінуі мүмкін. Әуелі бағдарлама жұмысын бастап үлгергенін анықта.','Three kinds of error can look alike from outside. First find out whether the program got as far as running.'),[expression,result],[
['int n = 7',t('Без ; в конце инструкции: ошибка компиляции','Нұсқау соңында ; жоқ: компиляция қатесі','Without the final ;: compilation error')],
['Integer.parseInt("seven")','NumberFormatException'],
['7 + 2 → 9',t('Неверно, если ожидали удвоение: 14','Екі есе арттыру керек болса, қате: 14','Wrong if the task was doubling: 14')]
],t('Сначала исправь первую диагностику компилятора.','Алдымен компилятор көрсеткен алғашқы қатені түзет.','Start with the first compiler diagnostic.'),t('Проверь фактический вывод на одном коротком входе с известным ответом.','Нақты шығысты жауабы белгілі бір қысқа кіріспен тексер.','Check the actual output on one small input with a known answer.'))
];


studyTools.flow=[
item(t('Тип операндов определяет вычисление раньше, чем результат попадает в переменную.','Өрнек айнымалыға жазылмай тұрып, есептеу тәсілін операнд түрлері анықтайды.','Operand types determine the calculation before the value is assigned.'),[expression,value],[
['double x = 7 / 2','3.0'],['double x = 7 / 2.0','3.5'],['double x = (double) (7 / 2)','3.0'],['int x = (int) -3.9','-3']
],t('Для дробного результата один операнд должен быть вещественным до деления.','Бөлшек нәтиже үшін бөлуге дейін кемінде бір операнд нақты сан болуы керек.','For a fractional result, make one operand floating-point before dividing.'),t('Приведение к int отсекает дробь к нулю, а не округляет вниз.','int түріне келтіру бөлшекті нөлге қарай кеседі, төмен қарай дөңгелектемейді.','Casting to int truncates toward zero, not toward negative infinity.')),
item(t('Проверь границу и по одному значению с каждой стороны: так видно, подходит ли знак сравнения.','Салыстыру таңбасын тексеру үшін шекараны және екі жағындағы бір мәннен сына.','Test the threshold and a value on either side to verify the comparison operator.'),['km',expression,output],[
['29','km > 30 → false','OK'],['30','km > 30 → false','OK'],['31','km > 30 → true','UNAVAILABLE']
],t('В if / else выполняется только одна ветвь.','if / else ішінде тек бір тармақ орындалады.','An if / else runs only one branch.'),t('&& требует истинность обеих частей; || достаточно одной истинной части.','&& екі бөлік те ақиқат болуын талап етеді; || үшін біреуі жеткілікті.','&& needs both sides true; || needs at least one.')),
item(t('Счётчик отвечает за текущий шаг, накопитель за итог уже обработанных шагов.','Санауыш ағымдағы қадамды, жинақтауыш орындалған қадамдардың нәтижесін сақтайды.','The counter tracks the current step; the accumulator summarizes the steps already processed.'),['i',before,after],[
['1','sum = 0','sum = 1'],['2','sum = 1','sum = 3'],['3','sum = 3','sum = 6'],['4 > 3','sum = 6','sum = 6']
],t('В for (int i = 1; i <= 3; i++) проверка идёт до тела, увеличение после.','for (int i = 1; i <= 3; i++) ішінде шарт денеден бұрын, арттыру кейін орындалады.','In for (int i = 1; i <= 3; i++), test before the body and increment afterward.'),t('Накопитель задают до цикла, чтобы не обнулять его на каждом шаге.','Жинақтауышты әр қадамда нөлдемеу үшін циклге дейін инициализацияла.','Initialize the accumulator before the loop so it does not reset each iteration.')),
item(t('У вложенного цикла внутренний счётчик начинает с нуля для каждой новой строки.','Қабаттасқан циклдегі ішкі санауыш әр жаңа жолда нөлден басталады.','In a nested loop, the inner counter starts over for every new row.'),['row','col',output],[
['0','0','0,0'],['0','1','0,1'],['1','0','1,0'],['1','1','1,1']
],t('Здесь два цикла с условиями row < 2 и col < 2 дают 2 × 2 пары.','Мұнда row < 2 және col < 2 шарттары бар циклдер 2 × 2 жұп береді.','Here two loops with row < 2 and col < 2 produce 2 × 2 pairs.'),t('Обычный break выходит только из ближайшего цикла.','Қарапайым break тек ең ішкі қоршаған циклден шығады.','An unlabeled break exits only the nearest enclosing loop.'))
];


studyTools.methods=[
item(t('Контракт говорит, что метод принимает и возвращает; вызывающему коду не нужно знать все его шаги.','Келісімшарт әдістің не қабылдап, не қайтаратынын айтады; шақыратын кодқа оның барлық қадамын білу қажет емес.','A contract says what a method accepts and returns; callers do not need every implementation detail.'),[step,value],[
['int total = add(4, 7);','4, 7'],['static int add(int a, int b)','a = 4; b = 7'],['return a + b;','11'],['System.out.println(total);','11']
],t('Параметры объявляются, аргументы передаются при вызове.','Параметрлер жарияланады, аргументтер шақыру кезінде беріледі.','Parameters are declared; arguments are passed at the call.'),t('return передаёт результат, println пишет его в консоль.','return нәтижені қайтарады, println оны консольге жазады.','return sends a result back; println writes to the console.')),
item(t('Изменение переменной-параметра не меняет переменную, переданную при вызове.','Параметр айнымалысын өзгерту шақыруда берілген айнымалыны өзгертпейді.','Assigning to a parameter does not change the variable passed by the caller.'),[step,'main: x','bump(int n): n'],[
['int x = 5','5','—'],['bump(x)','5','5'],['n++','5','6'],['return;','5','—']
],t('Локальная переменная видна только в своей области.','Жергілікті айнымалы тек өз көріну аймағында қолжетімді.','A local variable is accessible only within its scope.'),t('Java передаёт значение, в том числе копию ссылки для объектов.','Java мәнді, ал объекті үшін сілтеменің көшірмесін береді.','Java passes values, including a copy of the reference for objects.')),
item(t('Перегрузка позволяет оставить одно имя, если входы различаются и операция остаётся узнаваемой.','Кірістер бөлек, бірақ амал мәндес болса, асыра жүктеу бір атауды сақтауға мүмкіндік береді.','Overloading lets you keep one name when inputs differ but the operation stays recognizable.'),[expression,result],[
['price(4)','price(int)'],['price(4.5)','price(double)'],['price(4, 2)','price(int, int)']
],t('Перегрузки должны различаться списками типов параметров.','Асыра жүктелген әдістер параметр түрлерінің тізімімен ажыратылуы тиіс.','Overloads must differ in their parameter type lists.'),t('Один лишь тип результата новой перегрузки не создаёт.','Қайтарылатын түрді ғана өзгерту жаңа асыра жүктеу жасамайды.','Changing only the return type does not create an overload.'))
];
studyTools.arrays=[
item(t('Проследи сумму по ячейкам: значение массива и номер ячейки выполняют разные роли.','Қосындыны ұяшықтар бойынша бақыла: массив мәні мен ұяшық нөмірі әртүрлі қызмет атқарады.','Trace the sum one slot at a time: the array value and the slot number play different roles.'),['i','a[i]',before,after],[
['0','4','sum = 0','sum = 4'],['1','7','sum = 4','sum = 11'],['2','2','sum = 11','sum = 13'],['3','—','sum = 13','sum = 13']
],t('Для [4, 7, 2] условие i < a.length останавливает цикл до чтения a[3].','[4, 7, 2] үшін i < a.length шарты циклді a[3] оқылғанға дейін тоқтатады.','For [4, 7, 2], i < a.length stops the loop before a[3] is read.'),t('a.length — число ячеек; последний индекс непустого массива — a.length - 1.','a.length — ұяшық саны; бос емес массивтің соңғы индексі — a.length - 1.','a.length is the slot count; the last index of a nonempty array is a.length - 1.')),
item(t('Содержимое строки и ссылка на объект — не одно и то же.','Жолдың мазмұны мен объектіге сілтеме бір нәрсе емес.','A string’s contents and its object identity are different things.'),[expression,value],[
['String a = "java";','java'],['String b = new String("java");','java'],['a == b','false'],['a.equals(b)','true'],['a.toUpperCase()','JAVA'],['a','java']
],t('equals сравнивает содержимое строк, == сравнивает ссылки.','equals жолдардың мазмұнын, == сілтемелерді салыстырады.','equals compares string contents; == compares references.'),t('Методы String не изменяют исходную строку.','String әдістері бастапқы жолды өзгертпейді.','String methods do not modify the original string.')),
item(t('Короткий тест помогает заметить первую неверную переменную вместо попытки угадать причину по финальному ответу.','Қысқа сынақ соңғы жауапқа қарап себепті болжаудың орнына алғашқы қате мәнді табуға көмектеседі.','A tiny test helps find the first incorrect variable instead of guessing from the final answer.'),['i','a[i]',result],[
['0','4','sum = 4'],['1','7','sum = 11'],['2','2','sum = 13'],['3','—','ArrayIndexOutOfBoundsException']
],t('На [4, 7, 2] условие i <= a.length ошибочно разрешает i = 3.','[4, 7, 2] үшін i <= a.length шарты i = 3 мәніне қателесіп рұқсат береді.','On [4, 7, 2], i <= a.length incorrectly allows i = 3.'),t('Выводи индекс перед обращением к элементу; тогда увидишь ошибочный индекс.','Қате индексті көру үшін элементке жүгінбей тұрып индексті шығар.','Log the index before accessing the element so you can see the bad index.'))
];


studyTools.oop=[
item(t('Два вызова new создают два отдельных объекта: изменение одного не затрагивает поле другого.','Екі new шақыруы екі бөлек объект жасайды: біреуін өзгерту екіншісінің өрісіне әсер етпейді.','Two calls to new create separate objects: changing one does not change the other’s field.'),[action,'a.on','b.on'],[
['Lamp a = new Lamp(); Lamp b = new Lamp();','false','false'],['a.toggle()','true','false'],['b.toggle()','true','true'],['a.toggle()','false','true']
],t('Класс описывает общую структуру, объект хранит свои значения.','Класс ортақ құрылымды сипаттайды, объект өз мәндерін сақтайды.','A class declares shared structure; each object has its own field values.'),t('Lamp b = a копирует ссылку и не создаёт новую лампу.','Lamp b = a сілтемені көшіреді, жаңа шам жасамайды.','Lamp b = a copies a reference; it does not create another lamp.')),
item(t('Закрытое поле полезно, если все открытые операции сохраняют правило состояния.','Жабық өріс барлық ашық амалдар күй ережесін сақтағанда пайдалы.','A private field helps when every public operation preserves the state invariant.'),[action,before,after,result],[
['setTemperature(28)','20','28','OK'],['setTemperature(29)','28','28','ERROR'],['setTemperature(10)','28','10','OK']
],t('Сначала проверь диапазон 10–28; меняй поле только при успехе.','Алдымен 10–28 аралығын тексер; өрісті тек сәтті болса өзгерт.','Validate the 10–28 range before updating the field.'),t('Композиция: контроллер хранит ссылку на термостат, но сам не является термостатом.','Композиция: контроллер термостатқа сілтеме сақтайды, бірақ өзі термостат емес.','Composition: a controller holds a thermostat reference but is not itself a thermostat.')),
item(t('Тип ссылки определяет разрешённые вызовы; фактический класс определяет, какое переопределение сработает.','Сілтеме түрі қандай әдіс шақыруға болатынын, нақты класс қай қайта анықталған әдіс орындалатынын анықтайды.','The reference type determines which calls are allowed; the actual object determines which override runs.'),[action,output],[
['Notifier n = new EmailNotifier();','—'],['n.send("Hi")','EMAIL: Hi'],['n = new SmsNotifier();','—'],['n.send("Hi")','SMS: Hi']
],t('Здесь Notifier объявляет send(String), а классы по-разному реализуют этот метод.','Мұнда Notifier send(String) әдісін жариялайды, кластар оны әртүрлі іске асырады.','Here Notifier declares send(String), and the classes implement it differently.'),t('Ставь @Override при переопределении: компилятор проверит, что метод действительно переопределён.','Әдісті қайта анықтағанда @Override қой: компилятор оның шынымен қайта анықталғанын тексереді.','Use @Override so the compiler checks that you really overrode a method.'))
];
studyTools.collections=[
item(t('Обрабатывай ожидаемый сбой там, где можно выбрать понятный дальнейший шаг.','Күтілетін қатені келесі түсінікті әрекетті таңдай алатын жерде өңде.','Catch an expected failure where you can choose a useful next step.'),[expression,result,output],[
['Integer.parseInt("18")','18','18'],['Integer.parseInt("18x")','NumberFormatException','ERROR'],['Integer.parseInt("2147483648")','NumberFormatException','ERROR']
],t('Выход за пределы int тоже вызывает NumberFormatException.','int ауқымынан шығу да NumberFormatException тудырады.','A number outside the int range also causes NumberFormatException.'),t('В try держи преобразование; не скрывай посторонние ошибки широким catch.','try ішінде түрлендіруді жаса; басқа қателерді кең catch арқылы жасырма.','Keep the conversion in try; do not hide unrelated failures with a broad catch.')),
item(t('Выбирай коллекцию по требованиям к порядку и повторам, а не по тому, какую первой выучил.','Жинақты бірінші үйренгеніңе емес, рет пен қайталануға қойылған талапқа қарай таңда.','Choose a collection by its order and duplicate requirements, not by which one you learned first.'),[action,'ArrayList','LinkedHashSet'],[
['add("A")','[A]','[A]'],['add("B")','[A, B]','[A, B]'],['add("A")','[A, B, A]','[A, B]']
],t('List допускает повторы; LinkedHashSet хранит уникальные элементы в порядке первого добавления.','List қайталауға рұқсат береді; LinkedHashSet бірінші қосу ретімен бірегей элементтерді сақтайды.','List allows duplicates; LinkedHashSet keeps distinct elements in first-insertion order.'),t('У HashSet не предполагай конкретный порядок обхода.','HashSet үшін белгілі бір аралау ретін болжама.','Do not assume an iteration order for HashSet.')),
item(t('Map хранит одну запись на ключ: счётчик обновляется, а не создаёт вторую запись с тем же ключом.','Map бір кілтке бір жазба сақтайды: санауыш жаңарады, сол кілтпен екінші жазба жасалмайды.','Map keeps one entry per key: incrementing updates that entry instead of adding a duplicate key.'),[value,'getOrDefault(word, 0)','put(word, old + 1)'],[
['tea','0','tea → 1'],['coffee','0','coffee → 1'],['tea','1','tea → 2']
],t('getOrDefault читает запасное значение, но сам ключ не добавляет.','getOrDefault әдепкі мәнді оқиды, бірақ кілтті өзі қоспайды.','getOrDefault returns a fallback without inserting a key.'),t('У String ключи "tea" и "Tea" различны; HashMap не гарантирует порядок обхода.','String кілттері "tea" мен "Tea" әртүрлі; HashMap аралау ретіне кепілдік бермейді.','The String keys "tea" and "Tea" differ; HashMap does not guarantee iteration order.'))
];


studyTools.git=[
item(t('У файла могут одновременно быть две версии изменений: одна подготовлена к коммиту, другая пока только на диске.','Файл өзгерісінің екі нұсқасы қатар болуы мүмкін: біреуі коммитке дайын, екіншісі әзірше тек дискіде.','A file can have two versions of a change at once: one staged for commit and one only on disk.'),[action,'HEAD → Notes.txt',t('Индекс','Индекс','Index'),t('Файл на диске','Дискідегі файл','File on disk')],[
[t('После первого коммита','Бірінші коммиттен кейін','After first commit'),'A','A','A'],
[t('Записали B; git add Notes.txt','B жазылды; git add Notes.txt','Write B; git add Notes.txt'),'A','B','B'],
[t('Записали C без git add','git add жасамай C жазылды','Write C without git add'),'A','B','C'],
['git commit -m "Update notes"','B','B','C']
],t('git add сохраняет в индексе версию файла на момент команды.','git add пәрмен орындалған сәттегі файл нұсқасын индексте сақтайды.','git add stages the version present when you run it.'),t('Обычный git commit записывает индекс локально; новые правки C остаются на диске.','Қарапайым git commit индексті жергілікті жазады; жаңа C түзетуі дискіде қалады.','A plain git commit records the index locally; the newer C edit remains on disk.')),
item(t('Перед коммитом проверь снимок, после — сам коммит. Это разные проверки.','Коммитке дейін дайын нұсқаны, кейін коммиттің өзін тексер. Бұл екі бөлек тексеру.','Check the staged snapshot before committing, then inspect the commit itself. They are different checks.'),[action,result],[
['git status --short','MM Notes.txt'],['git diff --staged','A → B'],['git diff','B → C'],['git commit -m "Update notes"','HEAD → B'],['git show HEAD -- Notes.txt','A → B']
],t('В MM первая M означает изменение в индексе, вторая — дополнительное изменение на диске.','MM ішіндегі бірінші M индекстегі, екінші M дискідегі қосымша өзгерісті білдіреді.','In MM, the first M means staged modification; the second means additional unstaged modification.'),t('git show HEAD -- Notes.txt показывает изменение этого файла в последнем коммите.','git show HEAD -- Notes.txt соңғы коммитте осы файлдың қалай өзгергенін көрсетеді.','git show HEAD -- Notes.txt shows what that commit changed in this file.'))
];
