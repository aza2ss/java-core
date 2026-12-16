// Stage 1 gives direction; stage 2 names the next code step. No exam clues.
const h = (ru, kk, en) => ({ru,kk,en});
const pair = (direction,step)=>[direction,step];
export const taskHints = {
 'start-a':pair(
   h('Эта программа ничего не считывает: ей нужно только напечатать текст в консоли.',
     'Бағдарлама кірістен ештеңе оқымайды: консольге мәтін ғана шығарады.',
     'This program reads nothing. It only prints a line of text.'),
   h('Внутри main вызови System.out.println. Готовый текст запиши в двойных кавычках.',
     'main ішінде System.out.println шақыр. Шығарылатын мәтінді қос тырнақшаға ал.',
     'Call System.out.println inside main. Put the text to print in double quotes.')),
 'flow-a':pair(
   h('Проверь остаток от деления числа на 2. Чётное число делится на 2 без остатка.',
     'Санның 2-ге бөлгендегі қалдығын тексер. Жұп сан 2-ге қалдықсыз бөлінеді.',
     'Check the remainder when dividing by 2. An even number has no remainder.'),
   h('Условие n % 2 == 0 подходит даже для нуля и отрицательных чётных чисел. В каждой ветке выведи одно нужное слово.',
     'n % 2 == 0 шарты нөлге де, теріс жұп сандарға да жарайды. Әр тармақта тиісті бір сөзді шығар.',
     'The condition n % 2 == 0 also recognizes zero and negative even numbers. Print the required word in each branch.')),
 'collections-a':pair(
   h('Здесь нужно преобразовать одно слово в число. Прочитай слово и передай его в Integer.parseInt.',
     'Мұнда бір сөзді санға түрлендіру керек. Сөзді оқып, Integer.parseInt әдісіне бер.',
     'Convert a single token to an integer. Read the token and pass it to Integer.parseInt.'),
   h('В try вызови Integer.parseInt и напечатай результат. В catch (NumberFormatException ...) напечатай ERROR: так обработаются и буквы, и числа вне диапазона int.',
     'try ішінде Integer.parseInt шақырып, нәтижені шығар. catch (NumberFormatException ...) ішінде ERROR шығар: әріптер де, int ауқымынан тыс сандар да осылай өңделеді.',
     'In try, call Integer.parseInt and print the result. Catch NumberFormatException and print ERROR for malformed tokens or values outside int range.'))
};

const add=(id,direction,step)=>{
  taskHints[id]=pair(h(...direction.split(' | ')),h(...step.split(' | ')));
};

add('start-b',
 'Прочитай одно слово; не жди целую строку или несколько слов. | Бір сөзді оқы, толық жол не бірнеше сөз күтпе. | Read one token rather than a whole line or several words.',
 'Scanner.next() даст слово. Соедини его с "Hello, " через +, сохранив пробел после запятой. | Scanner.next() сөзді береді. "Hello, " мәтінімен + арқылы қос, үтірден кейінгі бос орынды сақта. | Scanner.next() gives the word. Join it to "Hello, " with + and keep the space after the comma.');
add('start-receipt',
 'Код товара нужен на выходе без изменений, даже если начинается с нуля. | Тауар коды нөлден басталса да, нәтижеде өзгермеуі керек. | Preserve the product code, even when it starts with zero.',
 'Прочитай код как String, количество и цену как int. Сначала умножь два числа, потом соедини код и итог одним пробелом. | Кодты String, сан мен бағаны int ретінде оқы. Әуелі екі санды көбейт, содан соң код пен нәтижені бір бос орынмен жалға. | Read the code as String and the quantity and price as int. Multiply first, then join the code and total with one space.');
add('start-formatted-trip',
 'Города идут на одной строке, расстояние с единицей измерения — на другой. | Қалалар бір жолда, қашықтық өлшем бірлігімен келесі жолда тұрады. | The cities go on one line and the distance with its unit on the next.',
 'Собери первую строку через разделитель " -> ". Вторым println выведи число с суффиксом " km". | Бірінші жолды " -> " бөлгішімен құрастыр. Екінші println санды " km" жалғауымен шығарсын. | Join the cities with " -> ". Use a second println for the number followed by " km".');
add('graded-start-preview',
 'В строке LOGIN2026 потерялся пробел. Слово READY должно оказаться ниже, а не справа. | LOGIN2026 мәтінінде бос орын жоқ. READY оң жақта емес, келесі жолда тұруы керек. | LOGIN2026 is missing a space. READY belongs below it, not beside it.',
 'Добавь пробел внутри первой строковой константы и сделай второй отдельный вызов println. | Бірінші жолдық тұрақтының ішіне бос орын қос та, println әдісін екінші рет бөлек шақыр. | Put a space inside the first string literal and make a separate second println call.');
add('graded-start-time',
 'Найди время, которое осталось, в минутах. Только потом переведи его в часы и минуты. | Әуелі қалған уақытты минутпен тап. Содан кейін сағат пен минутқа айналдыр. | Find the remaining minutes before splitting them into hours and minutes.',
 'Из длительности вычти отработанные минуты. Для одного остатка используй / 60 и % 60; выводи часы первыми. | Ұзақтықтан жұмыс істелген минутты шегер. Қалған мәнге / 60 және % 60 қолдан, сағатты бірінші шығар. | Subtract worked minutes from the duration. Apply / 60 and % 60 to the same remainder and print hours first.');
add('graded-start-packing',
 'Полная коробка вмещает ровно C предметов. Подумай, сколько таких групп помещается в N. | Толық қорапқа дәл C зат сыяды. N заттың ішінде осындай неше топ барын ойлан. | A full box holds exactly C items. Work out how many complete groups fit in N.',
 'Целочисленное N / C считает полные коробки, N % C — оставшиеся предметы. Метку заказа читай как строку. | Бүтін N / C толық қораптарды, N % C артылған заттарды санайды. Тапсырыс белгісін жол ретінде оқы. | Integer N / C counts full boxes and N % C counts loose items. Read the order label as text.');
add('graded-start-mebibytes',
 'Один MiB содержит 1024 × 1024 байта. Удали целые MiB до подсчёта полных KiB. | Бір MiB ішінде 1024 × 1024 байт бар. Толық KiB санамас бұрын бүтін MiB-ты алып таста. | A MiB is 1024 × 1024 bytes. Remove whole MiB before counting whole KiB.',
 'Храни B в long и считай его через nextLong(). Раздели B на размер MiB, а остаток от этого деления обработай делением на 1024 и остатком от него. | B мәнін long түрінде nextLong() арқылы оқы. B-ны MiB өлшеміне бөл, содан қалған байттарды 1024-ке бөліп, қалдығын тап. | Read B with nextLong(). Divide by bytes per MiB, then divide its remainder by 1024 and keep the final remainder.');
add('graded-start-label-duration',
 'Заголовок может содержать пробелы, поэтому первое слово — не весь заголовок. | Атауда бос орын болуы мүмкін, сондықтан бірінші сөз толық атау емес. | A title can contain spaces, so its first word is not the whole title.',
 'Считай заголовок через nextLine() до чтения числа. Преобразуй S с помощью / 60 и % 60, не меняя заголовок. | Санды оқымай тұрып, атауды nextLine() арқылы ал. Атауды өзгертпей, S-ке / 60 және % 60 қолдан. | Read the title with nextLine() before reading the number. Use / 60 and % 60 for S without modifying the title.');

add('flow-b',
 'Накопи сумму чётных значений, не их количество. При N = 0 складывать нечего. | Жұп мәндердің санын емес, қосындысын жина. N = 0 болса, қосатын мән жоқ. | Accumulate the sum of the even values, not their count. With N = 0 there is nothing to add.',
 'Начни с 2, увеличивай число на 2 и добавляй его, пока оно не больше N. | 2-ден баста, санды 2-ге арттыр және N-нен аспағанша қосып жүр. | Start at 2, increase by 2, and add each value through N inclusive.');
add('flow-c',
 'Каждое число должно пройти одну проверку: кратно 3 или кратно 5. | Әр сан бір тексеруден өтсін: 3-ке немесе 5-ке еселік пе? | Give each number one decision: divisible by 3 or divisible by 5.',
 'Внутри цикла поставь обе проверки остатка в один if с логическим ИЛИ. Тогда 15 добавится один раз. | Цикл ішінде екі қалдық тексеруін логикалық НЕМЕСЕ арқылы бір if-ке біріктір. Сонда 15 бір рет қосылады. | Put both remainder checks in one if with logical OR. This adds 15 only once.');
add('flow-delivery-zone',
 'Сначала проверь, возможна ли доставка. Бесплатный заказ не отменяет ограничение расстояния. | Әуелі жеткізу мүмкін бе, соны тексер. Тегін тапсырыс қашықтық шегін алып тастамайды. | Check that delivery is available first. A free order does not override the distance limit.',
 'После проверки > 30 обработай сумму от 10000. Для остальных заказов сравни расстояние с 5 включительно. | > 30 тексерісінен соң 10000-нан басталатын соманы қара. Қалған тапсырыстарда 5 км шегін қоса есепте. | After the > 30 check, handle amounts of at least 10000. For the others, compare the distance with 5 inclusively.');
add('flow-daily-balance',
 'Текущий баланс и самый низкий из увиденных балансов — разные величины. | Ағымдағы қалдық пен кездескен ең аз қалдық екі бөлек мән. | The current balance and the lowest balance seen are different values.',
 'Инициализируй оба начальным балансом. С каждой операцией обновляй текущий баланс, затем сравнивай его с минимумом. | Екі айнымалыға да бастапқы қалдықты бер. Әр амалдан кейін ағымдағы қалдықты жаңартып, минимуммен салыстыр. | Initialize both to the starting balance. Apply each transaction, then compare the new balance with the minimum.');
add('graded-flow-last-stop',
 'При N = 3 последней строкой должна быть именно 3. | N = 3 болса, соңғы жолда дәл 3 шығуы керек. | With N = 3, the final line must be 3.',
 'Начни счётчик с 1. Проверь условие i <= N: оно включает N и не запускает цикл при N = 0. | Санауышты 1-ден баста. i <= N шартын тексер: ол N-ді қосады және N = 0 болса, цикл басталмайды. | Start at 1. Check i <= N: it includes N and makes no iterations when N is zero.');
add('graded-flow-transit',
 'Одна пара — одно изменение. Не меняй число пассажиров, пока не проверишь оба действия. | Бір жұп бір өзгеріс. Екі әрекетті де тексермей, жолаушылар санын өзгертпе. | Treat a pair as one change. Do not update occupancy before checking both actions.',
 'Сначала проверь допустимость выхода. Затем вычисли возможное число после выхода и входа; запиши его только если оно не больше C. | Әуелі шығу мүмкіндігін тексер. Кейін шыққан және кірген соңғы санды есепте. Ол C-ден аспаса ғана сақта. | First check that enough people can exit. Compute the proposed new occupancy and commit it only if it fits within C.');
add('graded-flow-switch-count',
 'Нули не должны менять запомненный знак предыдущего ненулевого значения. | Нөлдер алдыңғы нөл емес мәннің сақталған таңбасын өзгертпеуі керек. | Zeroes must not replace the sign of the last nonzero value.',
 'Пропускай ноль через continue. Для остальных сравни признак x > 0 с предыдущим, но не считай первый ненулевой элемент сменой знака. | Нөлді continue арқылы өткізіп жібер. Қалғанында x > 0 мәнін алдыңғысымен салыстыр, алғашқы нөл емес мәнді ауысу деп санама. | Continue past zeroes. Compare x > 0 with the previous sign, but do not count the first nonzero value as a change.');
add('graded-flow-limit',
 'Проверь отдельно три суммы: меньше порога, равна порогу и больше порога. | Шектен аз, шекке тең және шектен көп үш соманы бөлек тексер. | Try an amount below the threshold, exactly at it, and above it.',
 'Выражение «не меньше» включает равенство: используй >= и выводи только YES либо NO. | «Кемінде» тең мәнді де қосады: >= қолдан да, тек YES не NO шығар. | “At least” includes equality: use >= and print only YES or NO.');

add('methods-a',
 'Пусть main читает числа и печатает ответ. Метод add только выполняет вычисление. | main сандарды оқып, нәтижені шығарсын. add тек есептейді. | Let main handle input and output. add only performs the calculation.',
 'Передай add два считанных int. Внутри метода используй return с суммой параметров. | add әдісіне оқылған екі int мәнін бер. Әдіс ішінде параметрлер қосындысын return арқылы қайтар. | Pass the two int values to add and return the sum of its parameters.');
add('methods-b',
 'Сравни сами аргументы метода, не повторяй чтение внутри него. | Әдістің аргументтерін салыстыр, ішінде деректерді қайта оқыма. | Compare the method arguments rather than reading the input again inside the method.',
 'Возьми первый аргумент за временный максимум. Замени его, если второй или третий больше; проверь три отрицательных числа. | Бірінші аргументті уақытша максимум деп ал. Екінші не үшінші сан үлкен болса, оны жаңарт. Үш теріс санмен тексер. | Use the first argument as the initial maximum. Update it for larger values and test three negative inputs.');
add('methods-parking',
 'Округляй длительность вверх до блока в 30 минут и применяй потолок отдельно к каждой машине. | Ұзақтықты 30 минуттық блокқа дейін жоғары дөңгелекте және шекті әр көлікке бөлек қолдан. | Round up to a 30-minute block and apply the cap separately to each vehicle.',
 'Для положительных минут (minutes + 29) / 30 даёт число блоков. Метод возвращает меньшую из начисленной платы и 1200. | Оң минуттар үшін (minutes + 29) / 30 блоктар санын береді. Әдіс есептелген ақы мен 1200-дің кішісін қайтарады. | For positive durations, (minutes + 29) / 30 counts started blocks. Return the lower of the charge and 1200.');
add('methods-sum-digits',
 'Можно взять одну цифру с конца, не переводя число в строку. | Санды жолға айналдырмай-ақ соңғы цифрын алуға болады. | You can extract the last digit without turning the number into a string.',
 'В методе прибавляй n % 10 к накопителю и сокращай n через n / 10. Для нуля накопитель останется нулём. | Әдісте n % 10 мәнін қосындыға қос та, n / 10 арқылы n-ды қысқарт. Нөлде қосынды нөл болып қалады. | Inside the method, add n % 10 to a running total and shorten n using n / 10. For zero the total stays zero.');
add('graded-methods-triple',
 'Печать и возвращаемое значение выполняют разные задачи. | Басып шығару мен мәнді қайтару екі бөлек жұмыс. | Printing and returning a value are different operations.',
 'У метода должен быть возвращаемый тип int. Пусть он вернёт произведение на 3; единственный println остаётся в main. | Әдістің қайтару түрі int болсын. 3-ке көбейтіндіні қайтар да, жалғыз println-ды main ішінде қалдыр. | Give the method an int return type. Return the product by 3 and leave the only println in main.');
add('graded-methods-passes',
 'Решение о проездном принимай заново для каждого дня, а не по сумме поездок за все дни. | Жол жүру билетін әр күнге бөлек таңда, барлық күн сапарын қоспа. | Choose the fare again each day, not from the combined trip count.',
 'Сравни 120 × поездки с 700. Метод возвращает меньшую стоимость; счётчик проездных растёт только когда 700 строго меньше. | 120 × сапар санын 700-мен салыстыр. Әдіс арзан бағаны қайтарады, ал билет саны 700 қатаң түрде аз болса ғана өседі. | Compare 120 × trips with 700. Return the smaller cost and increment the pass count only when 700 is strictly cheaper.');
add('graded-methods-gcd',
 'Общий делитель не меняется, если заменить большее число остатком от деления на другое. | Бір санды екіншісіне бөлгендегі қалдықпен ауыстырып, жұпты (b, a % b) түріне келтірсең, ортақ бөлгіштер сақталады. | Replacing the pair (a, b) with (b, a % b) preserves the common divisors.',
 'Пока b не равно нулю, сохрани a % b во временную переменную, передвинь b в a и остаток в b. Метод возвращает последнее ненулевое a. | b нөл емес кезде a % b мәнін уақытша сақта, b-ны a-ға, қалдықты b-ға қой. Соңғы нөл емес a-ны қайтар. | While b is nonzero, save a % b, move b into a and move the remainder into b. Return the final nonzero a.');
add('graded-methods-swapped',
 'Оба параметра имеют тип int, поэтому компилятор не заметит неверный порядок. | Екі параметр де int, сондықтан компилятор қате ретті байқамайды. | Both parameters are int, so the compiler cannot spot swapped arguments.',
 'Сохрани числа в переменные capacity и occupied. Передай их в таком порядке, затем вычти занятое из вместимости. | Сандарды capacity және occupied айнымалыларына сақта. Оларды сол ретпен бер де, сыйымдылықтан бос емес орын санын азайт. | Name the values capacity and occupied. Pass them in that order and subtract occupied seats from capacity.');

add('arrays-a',
 'Требуется длина одного слова, а не длина массива. | Массив емес, бір сөздің ұзындығы керек. | The task asks for the length of one word, not an array.',
 'Считай слово с next() в String. Вызови у строки length() со скобками. | Сөзді next() арқылы String түрінде оқы. Жолдың length() әдісін жақшамен шақыр. | Read the word into a String with next(). Call its length() method, including parentheses.');
add('arrays-b',
 'Раздели заполнение массива и вычисление суммы. Так можно передать готовый массив отдельному методу. | Массивті толтыру мен қосындыны есептеуді бөл. Дайын массивті бөлек әдіске беруге болады. | Separate filling the array from summing it, so the finished array can go to its own method.',
 'Создай int[] длины N и заполни позиции 0…N−1. В sum пройди по значениям с начальным итогом 0. | Ұзындығы N болатын int[] жаса да, 0…N−1 орындарын толтыр. sum ішінде мәндерді аралап, қосындыны 0-ден баста. | Create an int[] of length N and fill indexes 0 through N−1. In sum, loop over its values with a total starting at zero.');
add('arrays-longest-rise',
 'Храни длину текущей серии и максимум за весь обход отдельно. | Ағымдағы серия ұзындығы мен барлық уақыттағы ең ұзын мәнді бөлек сақта. | Track the current run length separately from the longest run.',
 'Для непустого ввода начни обе длины с 1. Если новое число больше предыдущего, увеличь текущую; при равенстве или падении верни её к 1. | Бос емес енгізуде екі ұзындықты 1-ден баста. Жаңа сан алдыңғысынан үлкен болса ағымдағы ұзындықты арттыр, тең не кіші болса 1-ге түсір. | For nonempty input initialize both lengths to 1. Extend only when the current value is strictly larger; otherwise restart the run at 1.');
add('arrays-asset-label',
 'Поделить код на позиции можно только после проверки общей длины. | Кодты орындарға бөлмей тұрып, жалпы ұзындығын тексер. | Check the total length before inspecting any positions.',
 'Нужны 6 символов. Проверь первые три через диапазон A–Z, индекс 3 на дефис и два последних через 0–9. | 6 таңба керек. Алғашқы үшеуін A–Z аралығымен, 3-индексті дефиске, соңғы екеуін 0–9 аралығымен тексер. | Require 6 characters. Check the first three against A–Z, index 3 for the hyphen, and the last two against 0–9.');
add('graded-arrays-endpoints',
 'Позиции начинаются с нуля. У строки из одного символа начало и конец совпадают. | Орындар нөлден басталады. Бір таңбалы жолда басы да, соңы да сол таңба. | Indexes are zero-based. A one-letter string has the same first and last character.',
 'Для первого charAt передай 0. Для последнего вычти 1 из length(); индекс length() уже за строкой. | Алғашқы charAt шақыруына 0 бер. Соңғысы үшін length()-нен 1 шегер. length() индексі жолдан тыс. | Call charAt with 0 for the first character and length() minus 1 for the last. Index length() is outside the string.');
add('graded-arrays-range',
 'Границы приходят после измерений, значит, сначала их нужно сохранить. | Шектер өлшемдерден кейін келеді, сондықтан өлшемдерді алдымен сақта. | The bounds arrive after the readings, so store the readings first.',
 'Когда L и R считаны, проверь каждый элемент на обе включённые границы. Добавляй пробел только между найденными числами. | L мен R оқылған соң екі шекті де қоса тексер. Бос орынды табылған сандардың арасына ғана қос. | After reading L and R, check both inclusive bounds for each value. Put spaces only between matches.');
add('graded-arrays-rotate',
 'Поворот на N позиций ничего не меняет. Сократи большой K до одного неполного круга. | N орынға бұру ештеңені өзгертпейді. Үлкен K-ны бір толық емес айналымға қысқарт. | Rotating by N changes nothing. Reduce a large K to a partial turn.',
 'Возьми shift = K % N. Исходный элемент с индексом i перемещается в новый индекс (i + shift) % N. | shift = K % N ал. Бастапқы i индексі бар элемент (i + shift) % N деген жаңа индекске өтеді. | Set shift = K % N. The element originally at i moves to the new index (i + shift) % N.');
add('graded-arrays-reverse',
 'Сначала прочитай все коды, чтобы к последнему можно было обратиться первым. | Соңғы кодты бірінші оқу үшін әуелі барлық кодты сақта. | Store all the codes so you can access the last one first.',
 'Заполни String[] в исходном порядке. Для вывода пройди от N−1 к 0 и вставляй пробел только между кодами. | String[] массивін бастапқы ретпен толтыр. Шығарғанда N−1-ден 0-ге дейін жүріп, кодтар арасына ғана бос орын сал. | Fill a String[] in input order. Print from N−1 down to 0 with spaces only between codes.');

add('oop-a',
 'У каждого Counter своё значение, поэтому оно должно быть полем экземпляра. | Әр Counter-дің жеке мәні бар, сондықтан ол нысан өрісі болуы керек. | Each Counter owns its value, so use an instance field.',
 'increment меняет поле на 1, getValue только возвращает поле. В main дважды вызывай increment у одного и того же объекта. | increment өрісті 1-ге арттырады, getValue тек өріс мәнін қайтарады. main ішінде бір нысанға increment-ті екі рет шақыр. | increment adds 1 to the field and getValue just returns it. Call increment twice on the same object in main.');
add('oop-b',
 'Правило проверки суммы принадлежит счёту, а не коду чтения. | Соманы тексеру ережесі дерек оқитын кодқа емес, шотқа тиесілі. | The account owns the deposit rule; input code only reads amounts.',
 'В deposit измени приватный баланс только при amount > 0. Передай обе суммы в один объект и выведи его getBalance(). | deposit ішінде amount > 0 болғанда ғана жеке қалдықты өзгерт. Екі соманы бір нысанға бер де, getBalance() нәтижесін шығар. | Inside deposit, update the private balance only for amount > 0. Send both amounts to one object and print its getBalance().');
add('oop-two-lamps',
 'У каждой лампы свой признак включения. Единственное общее поле связало бы лампы. | Әр шамның қосулы күйі жеке. Ортақ өріс екі шамды байланыстырып қояр еді. | Each lamp has its own on/off state. A shared field would tie them together.',
 'Храни boolean в каждом Lamp. Команда 1 выбирает первый объект, команда 2 — второй; toggle переворачивает только выбранное состояние. | Әр Lamp ішінде boolean сақта. 1 пәрмені бірінші нысанды, 2 екіншісін таңдайды; toggle тек таңдалған күйді аударады. | Keep a boolean in each Lamp. Commands 1 and 2 select an object, and toggle flips only that object’s state.');
add('oop-thermostat',
 'Проверяй новую температуру до изменения поля. При ошибке температура остаётся прежней. | Өрісті өзгертпей тұрып жаңа температураны тексер. Қате болса, температура өзгермейді. | Validate a proposed temperature before writing the field. A rejected request leaves it unchanged.',
 'Метод может вернуть boolean: true после записи значения от 10 до 28, false без записи. main превращает результат в OK или ERROR. | Әдіс 10 мен 28 аралығындағы мәнді сақтағанда true, өзгертпегенде false қайтара алады. main нәтижені OK не ERROR етіп шығарады. | A method can return true after storing a value from 10 through 28, or false without storing it. main prints OK or ERROR.');
add('graded-oop-separate',
 'Создай два объекта с помощью двух вызовов new, а не две ссылки на один объект. | Бір нысанға екі сілтеме емес, екі new шақыруымен екі нысан жаса. | Create two objects with two new calls, not two references to one object.',
 'Убери static у поля значения. Прибавь A к первому экземпляру и проверь, что второй до прибавления B всё ещё равен нулю. | Мән өрісінен static сөзін алып таста. Бірінші нысанға A-ны қосып, B қосылмай тұрып екінші нысан 0 екенін тексер. | Remove static from the value field. After adding A to the first counter, check that the second is still zero before adding B.');
add('graded-oop-lockers',
 'LOCK и OPEN меняют состояние только при переходе в другое состояние. | LOCK және OPEN күйді ол басқа күйге ауысқанда ғана өзгертеді. | LOCK and OPEN succeed only when they change the state.',
 'lock возвращает false, если locked уже true. У open обратная проверка. В main печатай OK по возвращённому true, а не по текущему состоянию. | locked бұрыннан true болса, lock false қайтарады. open керісінше тексереді. main ішінде ағымдағы күйге емес, қайтқан true мәніне қарап OK шығар. | lock returns false when already locked; open uses the opposite check. In main, print OK from the returned true, not from the current state.');
add('graded-oop-membership',
 'Оба плана отвечают на один запрос: сколько стоят V посещений? | Екі жоспар да бір сұраққа жауап береді: V келу қанша тұрады? | Both plans answer the same question: what do V visits cost?',
 'Объяви один метод в интерфейсе. Для PLUS начисляй доплату только за посещения после пятого, затем вызывай общий метод через переменную интерфейсного типа. | Интерфейсте бір әдіс жарияла. PLUS үшін бесіншіден кейінгі келулерге ғана қосымша ақы есепте. Ортақ әдісті интерфейс түріндегі айнымалы арқылы шақыр. | Declare one interface method. PLUS charges extra only for visits beyond five. Call that method through an interface-typed variable.');
add('graded-oop-battery',
 'Предел заряда относится к объекту Battery, а не к чтению чисел в main. | Қуат шегі main ішіндегі оқу амалына емес, Battery нысанына тиесілі. | The charge cap belongs to Battery, not the input code in main.',
 'В методе зарядки вычисли новый заряд и присвой меньшую из двух величин: расчётный результат или 100. | Қуаттау әдісінде жаңа қуатты есептеп, екі мәннің кішісін сақта: есеп нәтижесі не 100. | In the charging method, calculate the new level and store the smaller of that level and 100.');

add('collections-b',
 'Храни каждое слово только один раз. Порядок слов для ответа не важен. | Әр сөзді бір рет сақта. Жауап үшін сөздердің реті маңызды емес. | Keep each word once. The answer does not depend on their order.',
 'Добавляй каждое прочитанное слово в HashSet<String> без изменения регистра. После N слов выведи размер множества. | Оқылған сөздерді регистрін өзгертпей HashSet<String> ішіне қос. N сөзден кейін жиынның өлшемін шығар. | Add each word unchanged to a HashSet<String>. After N reads, print the size of the set.');
add('collections-c',
 'Искомое слово читается последним, так что первые N слов надо запомнить или заранее посчитать по ним частоты. | Ізделетін сөз соңында келеді, сондықтан алғашқы N сөзді сақта не жиілігін алдын ала есепте. | The query comes last, so store the first N words or count their frequencies as you read.',
 'Вариант с Map: увеличивай частоту через getOrDefault(word, 0). Запрос обработай только после N слов; не добавляй его как ещё одно вхождение. | Map нұсқасында жиілікті getOrDefault(word, 0) арқылы арттыр. Сұрауды N сөзден кейін өңде, оны жаңа кездесу ретінде қоспа. | With a Map, increase each count using getOrDefault(word, 0). Handle the query after N words without counting it as an occurrence.');
add('collections-route-unique',
 'Тебе нужны одновременно уникальность и порядок первого появления. | Бірегейлік те, алғаш пайда болу реті де керек. | You need both uniqueness and the order of first appearance.',
 'LinkedHashSet сохранит нужный порядок без сортировки. Для пустого множества выводи EMPTY, для остальных объединяй коды пробелами. | LinkedHashSet сұрыптамай-ақ қажетті ретті сақтайды. Бос жиында EMPTY шығар, әйтпесе кодтарды бос орынмен біріктір. | LinkedHashSet preserves first insertion order without sorting. Print EMPTY for an empty set and join other codes with spaces.');
add('collections-inventory',
 'У каждого ID собственный остаток. Неизвестная позиция имеет остаток 0. | Әр ID-дің жеке қалдығы бар. Белгісіз позицияның қалдығы 0. | Each ID has its own stock. An unknown item has zero stock.',
 'Прочитай команду и ID; количество считывай только для IN и OUT. Для OUT проверь остаток до записи значения в Map. | Пәрмен мен ID-ді оқы. Санды тек IN және OUT үшін ал. OUT кезінде Map-ке жазбай тұрып қалдықты тексер. | Read the command and ID; read quantity only for IN and OUT. For OUT, check stock before replacing the map value.');
add('graded-collections-safe-total',
 'Ошибка в одном токене не должна отменять обработку второго. | Бір токендегі қате екіншісін өңдеуге кедергі болмауы керек. | Failure on one token must not prevent the other from being processed.',
 'Сделай parseOrZero(String), которая ловит NumberFormatException и возвращает 0. Приведи хотя бы одно число к long до сложения. | NumberFormatException ұстап, 0 қайтаратын parseOrZero(String) жаз. Қоспай тұрып кемінде бір санды long түріне келтір. | Write parseOrZero(String), catching NumberFormatException and returning 0. Widen at least one operand to long before adding.');
add('graded-collections-waiting',
 'Один ID может ждать только в одном месте очереди; после NEXT или CANCEL он может прийти снова. | Бір ID кезекте бір рет қана тұрады. NEXT не CANCEL-ден соң қайта қосыла алады. | An ID occupies at most one place in the queue and may rejoin after NEXT or CANCEL.',
 'Можно взять LinkedHashSet: добавление дубликата ничего не переставляет. Для NEXT возьми первый элемент итератором и удали его только после next(). | LinkedHashSet қолдануға болады: көшірме қосылса, рет өзгермейді. NEXT үшін итератормен бірінші элементті алып, тек next()-тен кейін өшір. | One option is LinkedHashSet: duplicate adds do not reorder it. For NEXT, get the first item with an iterator and remove it after next().');
add('graded-collections-top',
 'Одинаковые частоты сравнивай по первому появлению кода, а не по алфавиту. | Жиіліктер тең болса, алфавитті емес, кодтың алғаш кездескен ретін қолдан. | Break frequency ties by first appearance, not by alphabetical order.',
 'Подсчитай частоты в LinkedHashMap, затем в порядке ключей меняй победителя только при строго большем счётчике. | Жиілікті LinkedHashMap ішінде сана. Кілттерді ретімен қарап, санауыш қатаң түрде үлкен болса ғана жеңімпазды өзгерт. | Count with LinkedHashMap, then scan keys in order and replace the winner only on a strictly larger count.');
add('graded-collections-contains',
 'Тебе нужно проверить присутствие кода, а не число его повторений. | Кодтың бар-жоғын анықта, неше рет кездесетінін санаудың қажеті жоқ. | Check whether the code is present, not how often it occurs.',
 'Прочитай N кодов в Set, затем один запрос. Вызови contains для запроса без изменения регистра. | N кодты Set ішіне, кейін бір сұрауды оқы. Регистрді өзгертпей, сұрауға contains шақыр. | Read N codes into a Set and then read the query. Call contains with the query unchanged.');
add('library',
 'Состояния книги: ID отсутствует, книга доступна или книга выдана. Дубликат ADD не должен менять имеющееся состояние. | Кітап күйлері: ID жоқ, кітап қолжетімді не берілген. Қайталанған ADD бар күйді өзгертпеуі керек. | A book can be missing, available, or borrowed. A duplicate ADD must preserve the current state.',
 'В Library храни состояние по ID. borrow и giveBack меняют его только при допустимом переходе; countAvailable считает только доступные книги. | Library ішінде күйді ID бойынша сақта. borrow мен giveBack рұқсат етілген ауысуда ғана өзгертсін, countAvailable тек қолжетімді кітаптарды санасын. | Store state by ID in Library. Let borrow and giveBack change only valid transitions; countAvailable counts available books only.');
