import { bankingBridges } from './foundations-plus.mjs';
// Student-authored Java. Public examples are formative, never exam credit.
const tr=(ru,kk,en)=>({ru,kk,en});
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const text=lang=>v=>v?.[lang]??v?.ru??'';
const stage=(n,title,brief,review,...examples)=>({
  id:'bank-'+n,title,brief,review,examples:examples.map(([input,output])=>({input,output}))
});
export const bankingStages=[
 stage(1,tr('Приветствие','Сәлемдесу','Welcome'),
  tr('Напиши первую версию консольного банка. В Main.java создай класс Main и метод main. Напечатай Bank ready одной строкой. Ввода пока нет.','Консольдік банктің алғашқы нұсқасын жаз. Main.java файлында Main класын және main әдісін жаса. Бір жолға Bank ready деп шығар. Әзірге ештеңе енгізілмейді.','Start a console bank. Create the Main class and its main method in Main.java. Print Bank ready on one line. There is no input yet.'),
  tr('Что увидит клиент, если дважды вызвать println? Сохрани первую версию и начни историю в тренажёре Git.','println әдісін екі рет шақырсаң, клиент не көреді? Алғашқы нұсқаны сақтап, Git жаттығуында тарихты баста.','What would a customer see if you called println twice? Save this version and start a history in the Git lab.'),
  ['','Bank ready']),
 stage(2,tr('Баланс и заявка','Қалдық пен өтінім','Balance and request'),
  tr('Вместо приветствия выведи данные. Создай Scanner для System.in. Два вызова nextLong() читают начальный баланс и сумму заявки в разные переменные long. Выведи их по одной на строке, не меняя баланс.','Сәлемдесудің орнына деректерді көрсет. System.in үшін Scanner құр. Екі рет nextLong() шақырып, бастапқы қалдық пен өтінім сомасын екі long айнымалысына жаз. Қалдықты өзгертпей, екеуін екі жолға шығар.','Replace the greeting with data. Create a Scanner for System.in. Read the opening balance and request amount with two nextLong() calls into separate long variables. Print each on its own line. Do not change the balance yet.'),
  tr('Почему две суммы пока не складываются? Укажи строку, где ввод попадает в переменную.','Неге екі сома әзірге қосылмайды? Енгізілген мән айнымалыға қай жолда жазылады?','Why are the amounts still separate? Point to the line where the input becomes a stored value.'),
  ['100 30','100\n30'],['0 7','0\n7'],['3000000000 7','3000000000\n7']),
 stage(3,tr('Две операции','Екі операция','Two transactions'),
  tr('Прочитай три числа: баланс, пополнение и снятие. Сначала прибавь пополнение, потом вычти снятие. Выведи только остаток. Здесь денег всегда хватает.','Үш сан оқы: қалдық, салым және алынатын сома. Алдымен салымды қос, содан кейін алынған соманы шегер. Тек соңғы қалдықты шығар. Әзірге ақша әрқашан жеткілікті.','Read the balance, deposit and withdrawal. Add the deposit first, then subtract the withdrawal. Print only the closing balance. Funds are sufficient in this stage.'),
  tr('В чём разница между balance + amount и balance += amount?','balance + amount және balance += amount өрнектерінің айырмасы қандай?','How do balance + amount and balance += amount affect the variable differently?'),
  ['100 25 15','110'],['0 10 10','0']),
 stage(4,tr('Проверка суммы','Соманы тексеру','Guard the balance'),
  tr('Оставь три числа. Пополнение всегда положительно. После него разреши снятие только при сумме больше нуля и не больше остатка. При отказе напечатай INVALID, затем на новой строке баланс после пополнения. При успехе только конечный баланс.','Үш сан қалады. Салым әрқашан оң. Ақша алу үшін сома нөлден үлкен және жаңа қалдықтан аспауы керек. Бас тартсаң, INVALID, келесі жолға салымнан кейінгі қалдықты шығар. Сәтті болса, тек соңғы қалдықты шығар.','Keep the three inputs. Deposits are positive. Allow a withdrawal only if positive and at most the new balance. On refusal print INVALID and then the post-deposit balance on a new line. On success print just the closing balance.'),
  tr('Проверь снятие всей суммы, затем на единицу больше. Что изменит замена <= на <?','Барлық ақшаны, содан кейін одан бір бірлік артық соманы алып көр. <= орнына < жазсаң не өзгереді?','Try the exact balance and one unit more. What changes if you replace <= with <?'),
  ['10 2 12','0'],['10 2 13','INVALID\n12'],['10 2 0','INVALID\n12']),
 stage(5,tr('Меню банкомата','Банкомат мәзірі','ATM menu'),
  tr('Первое число задаёт баланс. Дальше читай команды до 4: 1 выводит баланс, 2 n пополняет, 3 n снимает, 4 завершает без вывода. Неположительная сумма или нехватка денег: выведи INVALID, сохрани баланс и продолжай. Успешные операции ничего не печатают.','Алғашқы сан қалдықты береді. 4-ке дейін пәрмендерді оқы: 1 қалдықты шығарады, 2 n ақша салады, 3 n ақша алады, 4 үнсіз аяқтайды. Сома оң болмаса немесе қаражат жетпесе, INVALID шығар да, қалдықты өзгертпей жалғастыр. Сәтті операцияда ештеңе шығарма.','Read an opening balance, then menu choices: 1 prints the balance, 2 n deposits, 3 n withdraws, 4 exits silently. On a nonpositive amount or insufficient funds print INVALID, leave the balance unchanged and continue. Successful transactions are silent.'),
  tr('Какие команды требуют второго числа? Что случится, если читать сумму даже после 4?','Қай пәрменге екінші сан қажет? 4-тен кейін де соманы оқысаң не болады?','Which choices consume a second number? What happens if you read an amount even after 4?'),
  ['100\n2 15\n3 45\n1\n4','70'],['0\n3 1\n2 0\n1\n4','INVALID\nINVALID\n0']),
 stage(6,tr('Логика вне main','Логиканы main әдісінен бөлу','Move logic out of main'),
  tr('Сохрани меню и формат этапа 5. Раздели чтение команды, пополнение и снятие на методы. Пусть deposit и withdraw получают баланс и сумму и возвращают новый баланс. main управляет циклом.','5-кезеңдегі мәзір мен пішімді сақта. Пәрмен оқу, салу және алу үшін бөлек әдістер жаз. deposit және withdraw қалдық пен соманы қабылдап, жаңа қалдықты қайтарсын. Циклді main басқарсын.','Keep the menu and protocol from stage 5. Extract methods to read a choice, deposit and withdraw. Have deposit and withdraw accept a balance and an amount and return a new balance. Keep the loop in main.'),
  tr('Почему вызов deposit(balance, 2) без присваивания не меняет переменную long в main?','Неге deposit(balance, 2) нәтижесін меншіктемесең, main ішіндегі long мәні өзгермейді?','Why does calling deposit(balance, 2) without assigning its return value leave the long in main unchanged?'),
  ['10\n2 2\n3 12\n1\n4','0'],['20\n3 21\n1\n2 3\n1\n4','INVALID\n20\n23']),
 stage(7,tr('Журнал операций','Операциялар журналы','Transaction history'),
  tr('Добавь команду 5: выведи все успешные изменения баланса по одному на строке, начиная с первого. Снятия отрицательны. Если записей нет, напечатай EMPTY. Используй long[50] и счётчик. Успешных операций не больше 50.','5 пәрменін қос: сәтті өзгерістердің бәрін ең алғашқысынан бастап жеке жолдарға шығар. Алынған сома теріс. Жазба болмаса EMPTY шығар. long[50] мен санауыш қолдан. Сәтті операция саны 50-ден аспайды.','Add choice 5: print all successful changes, oldest first, one per line. Withdrawals are negative. Print EMPTY for no entries. Use long[50] and a counter. At most 50 transactions succeed.'),
  tr('Почему длина массива не равна числу записей? Как отличить отказ от изменения баланса?','Массив ұзындығы неге жазба санына тең емес? Бас тартуды қалдық өзгерісінен қалай ажыратасың?','Why is array length different from entry count? How do you keep rejected requests out of the log?'),
  ['20\n2 3\n3 8\n5\n4','3\n-8'],['0\n3 4\n5\n4','INVALID\nEMPTY']),
 stage(8,tr('Текстовые команды','Мәтіндік пәрмендер','Text commands'),
  tr('Замени команды 1–5 соответственно на BAL, DEP n, WD n, EXIT и HISTORY. Регистр не важен. Неизвестное слово без аргументов даёт INVALID. Читай слова через next(). Остальные правила не меняются.','1–5 пәрмендерін ретімен BAL, DEP n, WD n, EXIT және HISTORY деп ауыстыр. Регистр маңызды емес. Аргументі жоқ белгісіз сөз үшін INVALID шығар. Сөздерді next() арқылы оқы. Басқа ережелер өзгермейді.','Replace choices 1–5 with BAL, DEP n, WD n, EXIT and HISTORY respectively. Ignore case. For an unknown single word with no argument print INVALID. Read words with next(). Other rules stay the same.'),
  tr('Сравни результат equalsIgnoreCase с == на строке из Scanner. Почему это не одна проверка?','Scanner оқыған жол үшін equalsIgnoreCase пен == нәтижесін салыстыр. Бұл тексерулер неге әртүрлі?','Compare equalsIgnoreCase with == on a string read by Scanner. Why are these not the same test?'),
  ['10\ndEp 8\nwd 2\nhistory\nbal\nexit','8\n-2\n16'],['0\nHELP\nBAL\nEXIT','INVALID\n0']),
 stage(9,tr('Два клиента','Екі клиент','Two customers'),
  tr('Вместо одного баланса прочитай два для клиентов A и B. Начни с A. USE A и USE B переключают клиента без вывода. У каждого Customer свой Account с закрытым балансом и журналом. Неизвестный идентификатор даёт INVALID и не меняет выбор. Идентификаторы всегда заглавные.','Бір қалдықтың орнына A мен B клиенттерінің екі қалдығын оқы. Алдымен A таңдалған. USE A мен USE B клиентті үнсіз ауыстырады. Әр Customer үшін қалдығы мен журналы жабық жеке Account болсын. Белгісіз идентификатор үшін INVALID шығар да, таңдауды өзгертпе. Идентификаторлар бас әріппен жазылады.','Read two initial balances instead of one, for customers A and B. Start on A. USE A and USE B switch silently. Give each Customer a separate Account with private balance and history. An unknown ID prints INVALID without changing selection. IDs are uppercase.'),
  tr('Классы можно разместить в Main.java без public. Что сломается, если оба клиента получат ссылку на один Account?','Қосымша кластарды Main.java ішінде public сөзінсіз жазуға болады. Екі клиент бір Account нысанына сілтесе не бұзылады?','Additional classes can go in Main.java without public. What breaks if both customers reference the same Account?'),
  ['10 30\nDEP 5\nUSE B\nHISTORY\nBAL\nUSE A\nBAL\nEXIT','EMPTY\n30\n15'],['0 7\nUSE B\nUSE Z\nBAL\nEXIT','INVALID\n7']),
 stage(10,tr('Оплата через интерфейс','Интерфейс арқылы төлеу','Payments through an interface'),
  tr('Добавь PAY CARD n и PAY CASH n. Определи интерфейс Payment и две реализации. CARD списывает n, CASH списывает n + 1 с комиссией. Для n ≤ 0 или нехватки средств правило INVALID сохраняется. Записывай одно изменение на полную сумму.','PAY CARD n және PAY CASH n қос. Payment интерфейсін және екі іске асырылымын жаса. CARD n мөлшерін, CASH комиссиямен бірге n + 1 мөлшерін алады. n ≤ 0 болса не ақша жетпесе, INVALID ережесі қалады. Журналға толық соманы бір рет жаз.','Add PAY CARD n and PAY CASH n. Define a Payment interface with two implementations. CARD charges n, CASH charges n + 1 including a fee. Keep the INVALID rule for n ≤ 0 or insufficient funds. Record one change for the full charge.'),
  tr('Где проверять остаток: до или после расчёта комиссии? Подумай, какой класс отвечает за сохранность баланса.','Қалдықты комиссияны есептеуден бұрын ба, кейін бе тексересің? Қай класс қалдықтың дұрыстығына жауап береді?','Should you check funds before or after computing the fee? Which class protects the balance?'),
  ['10 0\nPAY CASH 4\nPAY CARD 5\nHISTORY\nBAL\nEXIT','-5\n-5\n0'],['5 8\nPAY CASH 5\nBAL\nEXIT','INVALID\n5']),
 stage(11,tr('Ошибки без остановки','Қатеден кейін жалғастыру','Recover from bad input'),
  tr('В DEP, WD и PAY сумма теперь может быть словом. Прочитай её как строку и разбери через Long.parseLong. Отдельно обработай неверный формат и отказ операции через исключения. В обоих случаях выведи INVALID один раз и перейди к следующей команде.','DEP, WD және PAY сомасы енді сөз болуы мүмкін. Оны жол ретінде оқып, Long.parseLong арқылы талда. Пішім қатесі мен операциядан бас тартуды бөлек ерекшеліктермен өңде. Екі жағдайда да INVALID сөзін бір рет шығарып, келесі пәрменге өт.','DEP, WD and PAY may now receive a word as the amount. Read it as a string and use Long.parseLong. Handle malformed numbers and rejected operations with separate exceptions. In both cases print INVALID once and move on to the next command.'),
  tr('Почему перехват исключения снаружи цикла может завершить весь сеанс?','Неге ерекшелікті цикл сыртында ұстау бүкіл сеансты аяқтауы мүмкін?','Why might catching the exception outside the loop end the session?'),
  ['10 2\nDEP ten\nWD 11\nBAL\nEXIT','INVALID\nINVALID\n10'],['5 7\nPAY CASH ?\nDEP 3\nHISTORY\nEXIT','INVALID\n3']),
 stage(12,tr('Реестр клиентов','Клиенттер тізілімі','Customer registry'),
  tr('Перенеси клиентов в Map<String, Customer>, а журнал каждого счёта в List<Long>. Добавь OPEN X: создать клиента X с нулевым балансом и выбрать его. Повторный идентификатор даёт INVALID без смены клиента. Сохрани USE. Лимит в 50 операций снимается.','Клиенттерді Map<String, Customer> ішіне, әр шот журналын List<Long> ішіне көшір. OPEN X нөлдік қалдықпен X клиентін жасап, оны таңдайды. Қайталанатын идентификатор болса, клиентті ауыстырмай INVALID шығар. USE сақталсын. 50 операция шегі алынады.','Store customers in a Map<String, Customer> and each history in a List<Long>. OPEN X creates and selects customer X with zero balance. A duplicate prints INVALID without switching customers. Keep USE. Remove the limit of 50 transactions.'),
  tr('Чем опасен безусловный put для существующего клиента?','Бар клиентке тексермей put қолданудың қаупі қандай?','Why would an unconditional put be risky for an existing customer?'),
  ['5 9\nOPEN C\nBAL\nDEP 8\nOPEN A\nBAL\nUSE A\nBAL\nEXIT','0\nINVALID\n8\n5'],['5 9\nOPEN C\nDEP 4\nUSE A\nHISTORY\nUSE C\nHISTORY\nEXIT','EMPTY\n4']),
 stage(13,tr('Снимок в файле','Нұсқаны файлға сақтау','A snapshot on disk'),
  tr('SAVE записывает все пары «идентификатор баланс» в accounts.txt через Files. LOAD заменяет реестр данными файла, очищает журналы и выбирает A. Обе команды без вывода. LOAD до первого SAVE в этом запуске даёт INVALID. Файл временный: проверяй обе команды за один запуск.','SAVE барлық «идентификатор қалдық» жұбын Files арқылы accounts.txt файлына жазады. LOAD тізілімді файлдан қайта құрып, журналдарды тазалайды және A клиентін таңдайды. Екеуі де үнсіз. Осы іске қосуда SAVE болмай тұрып LOAD берілсе, INVALID шығар. Файл уақытша: екеуін бірге тексер.','SAVE writes all ID and balance pairs to accounts.txt with Files. LOAD replaces the registry from disk, clears histories and selects A. Both are silent. LOAD before the first SAVE in this run prints INVALID. Storage is temporary: test both commands in one run.'),
  tr('Используй Path.of и Files.write/readAllLines. Почему важно полностью прочесть снимок до замены реестра? Не вводи реальные данные.','Path.of және Files.write/readAllLines қолдан. Неге тізілімді ауыстырмас бұрын бүкіл файлды оқып алу маңызды? Нақты деректерді енгізбе.','Use Path.of and Files.write/readAllLines. Why read the entire snapshot before replacing the registry? Never enter real data.'),
  ['2 9\nOPEN C\nDEP 8\nSAVE\nWD 3\nLOAD\nBAL\nUSE C\nBAL\nHISTORY\nEXIT','2\n8\nEMPTY'],['5 6\nLOAD\nSAVE\nOPEN D\nLOAD\nUSE D\nBAL\nEXIT','INVALID\nINVALID\n5']),
 stage(14,tr('История проекта','Жоба тарихы','Project history'),
  tr('Сохрани Main.java из предыдущего этапа у себя в отдельной учебной папке. Добавь README.md с описанием команд, примером и запуском на JDK 21. В .gitignore внеси *.class и accounts.txt до добавления файлов. Делай отдельный коммит для каждого осмысленного изменения.','Алдыңғы кезеңдегі Main.java файлын жеке оқу бумасына сақта. README.md ішінде пәрмендерді, мысалды және JDK 21 арқылы іске қосуды сипатта. Файлдарды қоспай тұрып .gitignore ішіне *.class және accounts.txt жаз. Әр маңызды өзгерісті бөлек коммитке сақта.','Save Main.java from the previous stage to a separate practice folder. Write a README.md describing commands, an example and how to run on JDK 21. Ignore *.class and accounts.txt before staging. Commit each meaningful change separately.'),
  tr('Проверь git status и git log. Объясни, зачем сделан каждый коммит. Симулятор проверяет отдельную историю, а не файлы на компьютере. «Библиотека» остаётся самостоятельным экзаменом.','git status пен git log нәтижелерін тексер. Әр коммиттің мақсатын түсіндір. Симулятор компьютердегі файлдарды емес, бөлек тарихты тексереді. «Кітапхана» дербес емтихан болып қалады.','Inspect git status and git log. Explain each commit. The simulator checks its own history, not your local files. The Library remains an independent exam.'))
];

const stageNumber=n=>Number.isInteger(+n)&&+n>=1&&+n<=14?+n:1;
const sampleState=(s,id)=>Array.isArray(s?.passed)&&s.passed.includes(id);
export function bankDraft(stage,state){
  for(let n=stageNumber(stage);n>0;n--){
    const value=state?.drafts?.['bank-'+n];
    if(typeof value==='string')return value.slice(0,7000);
  }
  return '';
}
const normalize=s=>String(s??'').trim().replace(/\r\n?/g,'\n').replace(/[ \t]+$/gm,'');
export async function checkBankExamples(stage,code,run){
  if(!stage?.examples?.length)return {status:'invalid'};
  for(const [i,example] of stage.examples.entries()){
    const result=await run(code,example.input);
    if(result.status!=='ok')return {...result,i};
    if(normalize(result.stdout)!==normalize(example.output))return {...result,status:'mismatch',i,example};
  }
  return {status:'passed'};
}
function wording(lang){
  const t=text(lang);
  return {
    example:t(tr('Пример','Мысал','Example')),
    input:t(tr('Ввод','Енгізу','Input')),
    output:t(tr('Вывод','Шығару','Output')),
    empty:t(tr('нет ввода','енгізілетін дерек жоқ','no input')),
    git:t(tr('Открыть симулятор Git','Git симуляторын ашу','Open Git simulator')),
    pass:t(tr('Примеры пройдены','Мысалдардан өттің','Examples passed')),
    mismatch:t(tr('Вывод не совпал. Ожидалось:','Нәтиже сәйкес емес. Күтілетіні:','Output differs. Expected:')),
    errors:{
      busy:t(tr('Другой запуск ещё выполняется. Попробуй позже.','Басқа бағдарлама әлі орындалуда. Кейін қайталап көр.','Another run is in progress. Try again shortly.')),
      timeout:t(tr('Время вышло. Проверь условие выхода из цикла.','Уақыт бітті. Циклден шығу шартын тексер.','Time limit reached. Check the loop exit condition.')),
      compile_error:t(tr('Ошибка компиляции.','Компиляция қатесі.','Compilation error.')),
      runtime_error:t(tr('Ошибка при выполнении.','Орындау қатесі.','Runtime error.')),
      invalid:t(tr('Проверь Main.java: нужен код до 7000 символов.','Main.java файлын тексер: код 7000 таңбадан аспауы керек.','Check Main.java: enter code up to 7000 characters.')),
      output_limit:t(tr('Превышен лимит вывода.','Шығару шегінен астың.','Output limit exceeded.')),
      unavailable:t(tr('Запуск недоступен. Проверь локальный сервер и Docker.','Іске қосу мүмкін емес. Жергілікті сервер мен Docker жүйесін тексер.','Runner unavailable. Check the local server and Docker.'))
    }
  };
}
export function renderBankingProject(lang,stage=1,state={}){
  const n=stageNumber(stage),a=bankingStages[n-1],t=text(lang),w=wording(lang);
  const link=i=>'<a href="#banking/'+i+'">'+i+'. '+esc(t(bankingStages[i-1].title))+'</a>';
  const git='<a class="secondary" href="#track/workflow">'+w.git+'</a>';
  const steps=bankingStages.map((item,i)=>'<li>'+(sampleState(state,item.id)?'✓ ':'')+
    (i+1===n?'<strong>'+esc(t(item.title))+'</strong>':link(i+1))+'</li>').join('');
  const example=(v,i)=>'<h3>'+w.example+' '+(i+1)+'</h3><small>'+w.input+'</small><pre>'+esc(v.input||w.empty)+'</pre><small>'+w.output+'</small><pre>'+esc(v.output)+'</pre>';
  const guide=n===2?t(tr('Начальный баланс и сумма запроса неотрицательные, вплоть до максимального значения long. Пример с 3000000000 проверяет, что программа читает long, а не int.','Бастапқы теңгерім мен сұрау сомасы теріс емес, long түрінің ең үлкен мәніне дейін. 3000000000 мысалы бағдарлама int емес, long оқитынын тексереді.','Both the opening balance and request are nonnegative and may be as large as Long.MAX_VALUE. The 3000000000 example checks that the program reads a long, not an int.')):t(tr('Пиши код в Main.java. С этапа 5 правила накапливаются: меняй только то, что указано. На входе целые учебные суммы до 10 000, начальный баланс неотрицательный. Каждый ответ с новой строки, без приглашений.','Кодты Main.java ішінде жаз. 5-кезеңнен бастап ережелер сақталады: тек көрсетілгенін өзгерт. Оқу сомалары 10 000-ға дейінгі бүтін сандар, бастапқы қалдық теріс емес. Әр жауапты қосымша сөзсіз жаңа жолдан шығар.','Write your code in Main.java. From stage 5 onward, retain earlier rules unless changed. Practice amounts are integers up to 10,000 and opening balances are nonnegative. Print each answer on its own line, without prompts.'));
  const previous=bankingStages.slice(4,n-1).map((v,i)=>'<p><strong>'+link(i+5)+'</strong><br>'+esc(t(v.brief))+'</p>').join('');
  const prev=previous?'<details><summary>'+t(tr('Предыдущие правила','Алдыңғы ережелер','Earlier rules'))+'</summary>'+previous+'</details>':'';
  const prep=bankingBridges[n-1];
  const bridge='<details class="plain-explanation" data-banking-bridge="'+n+'"><summary>'+esc(t(tr('Подготовка: что пригодится','Дайындық: не қажет','Preparation: what you need')))+
    '</summary><p><strong>'+esc(t(prep.goal))+'</strong></p><p>'+esc(t(prep.needs))+'</p><ul>'+prep.refs.map(ref=>
      '<li><a href="#'+ref.path+'">'+esc(t(ref.title))+'</a></li>').join('')+'</ul><p>'+esc(t(prep.practice))+'</p></details>';
  const initial=bankDraft(n,state);
  const carry=n>1&&typeof state?.drafts?.[a.id]!=='string'&&initial;
  const editor='<section class="card lab-editor"><div class="editorbar"><h2><label for="bank-source">Main.java</label></h2>'+
    '<span class="status-pill" id="bank-marker">'+(sampleState(state,a.id)?w.pass:'Java 21')+'</span></div>'+
    (carry?'<p class="quiet">'+t(tr('Начни с копии предыдущего черновика. Изменения останутся только здесь.','Алдыңғы нобайдың көшірмесінен баста. Өзгерістер тек осы кезеңде сақталады.','Start from a copy of your last draft. Edits stay in this stage.'))+'</p>':'')+
    '<textarea class="stdin sample" id="bank-source" rows="17" maxlength="7000" spellcheck="false" autocapitalize="off">'+esc(initial)+'</textarea>'+
    '<label for="bank-input">'+w.input+'</label><textarea class="stdin" id="bank-input" rows="4" maxlength="3000" spellcheck="false">'+esc(a.examples[0]?.input)+'</textarea>'+
    '<div class="progress-actions"><button type="button" id="bank-run" class="secondary">'+t(tr('Запустить','Іске қосу','Run'))+'</button>'+
    '<button type="button" class="primary" id="bank-check">'+t(tr('Проверить примеры','Мысалдарды тексеру','Check examples'))+'</button></div>'+
    '<pre role="status" class="out" id="bank-output">'+w.output+'</pre>'+
    '<p class="quiet">'+t(tr('Проверяется только вывод на примерах, не структура кода. Это тренировка, не экзамен. Черновики хранятся в браузере.','Тек мысалдардың нәтижелері тексеріледі, код құрылымы емес. Бұл емтихан емес, жаттығу. Нобайлар браузерде сақталады.','Only the example outputs are checked, not code structure. This is practice, not an exam. Drafts stay in this browser.'))+'</p></section>';
  const conclusion='<section class="card"><h2>README.md</h2><pre>javac Main.java\njava Main</pre><p>'+t(tr('Скопируй последнюю версию кода из редактора этапа 13.','Кодтың соңғы нұсқасын 13-кезең редакторынан көшір.','Copy the last version from the stage 13 editor.'))+'</p>'+git+'</section>';
  return '<div id="banking-project"><div class="page-intro"><span class="section-label">Banking App · '+n+' / 14</span><h1>'+esc(t(a.title))+'</h1>'+
    '<details><summary>'+t(tr('Все этапы','Барлық кезеңдер','All stages'))+'</summary><ul>'+steps+'</ul></details></div>'+
    '<div class="lab-workspace"><section class="card lab-brief"><h2>'+t(tr('Задание','Тапсырма','Assignment'))+'</h2><p>'+esc(t(a.brief))+'</p>'+
    (n<14?'<p class="quiet">'+guide+'</p>':'')+bridge+prev+a.examples.map(example).join('')+
    '<details class="plain-explanation"><summary>'+t(tr('Объясни своё решение','Шешіміңді түсіндір','Explain your solution'))+'</summary><p>'+esc(t(a.review))+'</p></details>'+
    (n===1?git:'')+'</section>'+(n===14?conclusion:editor)+'</div>'+
    '<div class="lesson-footer">'+(n>1?link(n-1):'')+(n<14?link(n+1):'')+'</div></div>';
}

export function bindBankingProject(root,lang,stage,state,onChange){
  const panel=root.querySelector('#banking-project');
  const n=stageNumber(stage),a=bankingStages[n-1];
  if(!panel||n===14)return;
  const get=id=>panel.querySelector('#bank-'+id);
  const code=get('source'),input=get('input'),output=get('output'),marker=get('marker');
  const run=get('run'),check=get('check'),w=wording(lang);
  function save(passed){
    const marks=new Set(Array.isArray(state?.passed)?state.passed:[]);
    if(passed)marks.add(a.id);else marks.delete(a.id);
    state={drafts:{...state?.drafts,[a.id]:code.value},passed:[...marks]};
    marker.textContent=passed?w.pass:'Java 21';
    onChange(state);
  }
  code.oninput=()=>{save(false);output.textContent=w.output;};
  async function launch(source,stdin){
    if(!panel.isConnected)throw new Error('closed');
    const response=await fetch('/api/run',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({code:source,input:stdin})});
    return response.json();
  }
  async function perform(checkAll){
    if(run.disabled)return;
    if(!code.value.trim()){output.textContent=w.errors.invalid;return;}
    check.disabled=run.disabled=code.readOnly=input.readOnly=true;
    output.textContent='…';
    try{
      const res=checkAll?await checkBankExamples(a,code.value,launch):await launch(code.value,input.value);
      if(!panel.isConnected)return;
      const prefix=Number.isInteger(res.i)?w.example+' '+(res.i+1)+'\n':'';
      if(res.status==='passed'){
        save(true);
        output.textContent=w.pass+': '+a.examples.length+' / '+a.examples.length;
      }else if(res.status==='ok')output.textContent=res.stdout||'∅';
      else if(res.status==='mismatch'){
        save(false);
        output.textContent=prefix+w.mismatch+'\n'+res.example.output+'\n'+w.output+':\n'+(res.stdout||'∅');
      }else output.textContent=prefix+(w.errors[res.status]??w.errors.unavailable)+'\n'+(res.stderr??'');
    }catch{output.textContent=w.errors.unavailable;}
    finally{check.disabled=run.disabled=code.readOnly=input.readOnly=false;}
  }
  run.onclick=()=>perform(false);
  check.onclick=()=>perform(true);
}
