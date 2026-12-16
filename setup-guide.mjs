const messages = {
 ru: {
  title:'С чего начать: JDK и первый проект',
  intro:'Этот гид для Windows: от установки Java до первой строки в консоли.',
  browser:'Если хочешь только проходить курс, ничего устанавливать на свой компьютер не нужно. Редактор сайта уже запускает Java 21. JDK нужен, чтобы писать и запускать программы у себя.',
  jdkTitle:'Что такое JDK?',
  jdk:'JDK (Java Development Kit) — набор инструментов для разработки на Java. Команда `javac` превращает файл с кодом `Main.java` в файл с байт-кодом `Main.class`. Команда `java` запускает этот байт-код на виртуальной машине Java (JVM). IntelliJ IDEA — редактор и среда разработки, а не замена JDK. Для курса ставь JDK 21, не JRE.',
  installTitle:'Установи Temurin JDK 21',
  install:'На странице Adoptium выбери `21 — LTS` → `Windows` → `x64` → `JDK` и скачай файл `.msi`. Если у тебя Windows на ARM, выбери `AArch64` и вариант для своей системы; шаги с MSI ниже относятся к x64.',
  options:'Открой установщик. В `Custom Setup` оставь добавление в `PATH` включённым. `JAVA_HOME` можно включить: некоторые инструменты используют его для поиска JDK. Заверши установку и открой новое окно PowerShell.',
  verify:'Введи обе команды. В первой строке вывода каждой должна быть версия `21`. Если одна не найдена или показывает другую версию, проверь, что установил именно JDK и что терминал открыт заново. `where.exe java` и `where.exe javac` покажут, откуда Windows берёт команды.',
  ideTitle:'Создай проект в IntelliJ IDEA',
  ide:'Установи IntelliJ IDEA с сайта JetBrains. Платная подписка не нужна для этого проекта. Открой `New Project` → `Java`, назови проект `hello-java`, выбери `IntelliJ` в `Build system` и установленный JDK 21. Если его нет в списке, нажми `Add JDK from Disk` и укажи папку JDK, в которой есть `bin` (не саму папку `bin`). Сними `Add sample code`, если этот пункт выбран, и нажми `Create`.',
  runTitle:'Напиши и запусти Main.java',
  run:'В дереве проекта нажми правой кнопкой на `src` → `New` → `Java Class` и введи `Main`. Замени содержимое файла на код ниже. В этом примере строка `package` не нужна.',
  output:'Нажми ▶ возле `main` и выбери `Run ‘Main.main()’`. Внизу, в окне `Run`, появится `Hello, Java!`. Теперь поменяй текст внутри кавычек, запусти снова и проверь, что изменился вывод.',
  explain1:'`class Main` задаёт класс с тем же именем, что и файл `Main.java`.',
  explain2:'`main` — точка входа: с этого метода начинается работа программы.',
  explain3:'`System.out.println` печатает то, что стоит внутри круглых скобок, и переводит строку.',
  terminal:'Без IntelliJ: запусти из PowerShell', terminalText:'Скачай файл, открой PowerShell в папке, где он лежит, и введи команды по очереди. Если файл сохранён как `Main.java.txt`, включи показ расширений и переименуй его в `Main.java`. После запуска получишь тот же вывод.',
  jdkLink:'Скачать JDK 21 для Windows x64', manual:'Инструкция Adoptium', ideLink:'Скачать IntelliJ IDEA', screenshots:'Официальные скриншоты JetBrains', download:'Скачать Main.java', repo:'Открыть проект на GitHub', finish:'Перейти к первому уроку',
  installCaption:'Схема выбора пакета: версия 21, Windows, x64 и именно JDK.', ideCaption:'Схема окна New Project: Java, IntelliJ и JDK 21.', runCaption:'Схема запуска: кнопка Run возле main, вывод внизу.',
 },

 kk: {
  title:'Неден бастау керек: JDK және алғашқы жоба',
  intro:'Windows жүйесіне арналған нұсқаулық: Java орнатудан консольге алғашқы жолды шығаруға дейін.',
  browser:'Тек курсты өтетін болсаң, өз компьютеріңе ештеңе орнатудың қажеті жоқ. Сайт редакторы Java 21 кодын орындайды. JDK өз компьютеріңде бағдарлама жазып, іске қосу үшін қажет.',
  jdkTitle:'JDK деген не?',
  jdk:'JDK (Java Development Kit) — Java тілінде бағдарлама әзірлеу құралдарының жиынтығы. `javac` командасы `Main.java` код файлын `Main.class` байт-код файлына түрлендіреді. `java` командасы сол байт-кодты Java виртуалды машинасында (JVM) іске қосады. IntelliJ IDEA — редактор және әзірлеу ортасы, ол JDK-ны алмастырмайды. Курс үшін JRE емес, JDK 21 орнат.',
  installTitle:'Temurin JDK 21 орнат',
  install:'Adoptium бетінде `21 — LTS` → `Windows` → `x64` → `JDK` тармақтарын таңдап, `.msi` файлын жүктеп ал. ARM негізіндегі Windows болса, `AArch64` және өз жүйеңе арналған нұсқаны таңда. Төмендегі MSI қадамдары x64 жүйесіне арналған.',
  options:'Орнатқышты аш. `Custom Setup` бөлімінде `PATH` айнымалысына қосу опциясын өшірме. `JAVA_HOME` опциясын да қосуға болады: кейбір құралдар сол арқылы JDK-ны табады. Орнатуды аяқтап, PowerShell-дің жаңа терезесін аш.',
  verify:'Екі команданы да орында. Әр команданың шығысының алғашқы жолында `21` нұсқасы көрсетілуі керек. Бірі табылмаса немесе басқа нұсқаны көрсетсе, JDK орнатқаныңды және терминалды қайта ашқаныңды тексер. `where.exe java` және `where.exe javac` командалардың файлын Windows қай жерден табатынын көрсетеді.',
  ideTitle:'IntelliJ IDEA-да жоба жаса',
  ide:'IntelliJ IDEA-ны JetBrains сайтынан орнат. Бұл жобаға ақылы жазылым қажет емес. `New Project` → `Java` таңда, жоба атауын `hello-java` деп қой. `Build system` ретінде `IntelliJ`, ал JDK ретінде орнатылған JDK 21 таңда. Тізімде жоқ болса, `Add JDK from Disk` түймесін басып, ішінде `bin` бумасы бар JDK бумасын көрсет; `bin` бумасының өзін таңдама. `Add sample code` белгіленіп тұрса, белгіні алып тастап, `Create` түймесін бас.',
  runTitle:'Main.java жазып, іске қос',
  run:'Жоба тізімінде `src` бумасын тінтуірдің оң түймесімен бас → `New` → `Java Class` және `Main` атауын енгіз. Файл мазмұнын төмендегі кодпен ауыстыр. Бұл мысалда `package` жолы керек емес.',
  output:'`main` жанындағы ▶ түймесін басып, `Run ‘Main.main()’` таңда. Төмендегі `Run` терезесінде `Hello, Java!` көрінеді. Тырнақша ішіндегі мәтінді өзгертіп, қайта іске қос та нәтижені тексер.',
  explain1:'`class Main` атауы `Main.java` файл атымен сәйкес келетін класты анықтайды.',
  explain2:'`main` — кіру нүктесі: бағдарлама осы әдістен басталады.',
  explain3:'`System.out.println` дөңгелек жақша ішіндегіні шығарып, жаңа жолға өтеді.',
  terminal:'IntelliJ қолданбай PowerShell арқылы іске қосу', terminalText:'Файлды жүктеп ал, PowerShell-ді сол файл жатқан бумада ашып, командаларды кезекпен орында. Егер файл `Main.java.txt` болып сақталса, кеңейтімдерді көрсетіп, атауын `Main.java` деп өзгерт. Іске қосылғанда сол нәтиже шығады.',
  jdkLink:'Windows x64 үшін JDK 21 жүктеу', manual:'Adoptium нұсқаулығы', ideLink:'IntelliJ IDEA жүктеу', screenshots:'JetBrains ресми скриншоттары', download:'Main.java жүктеу', repo:'GitHub-та жобаны ашу', finish:'Алғашқы сабаққа өту',
  installCaption:'Пакетті таңдау сұлбасы: 21-нұсқа, Windows, x64 және JDK.', ideCaption:'New Project терезесінің сұлбасы: Java, IntelliJ және JDK 21.', runCaption:'Іске қосу сұлбасы: main жанында Run түймесі, төменде нәтиже.',
 },
 en: {
  title:'Getting started: the JDK and your first project',
  intro:'A Windows guide from installing Java to printing your first line.',
  browser:'To use this course, you do not need to install anything on your own computer. The site editor already runs Java 21. Install the JDK if you want to write and run programs locally.',
  jdkTitle:'What is a JDK?',
  jdk:'The JDK (Java Development Kit) contains the tools for developing with Java. `javac` compiles the source file `Main.java` into bytecode in `Main.class`. `java` launches that bytecode on the Java Virtual Machine (JVM). IntelliJ IDEA is an editor and development environment, not a replacement for the JDK. Choose JDK 21 for this course, not a JRE.',
  installTitle:'Install Temurin JDK 21',
  install:'On Adoptium, choose `21 — LTS` → `Windows` → `x64` → `JDK`, then download the `.msi` file. For Windows on ARM, select `AArch64` and the appropriate package; the MSI instructions below are for x64.',
  options:'Open the installer. On `Custom Setup`, leave the option to add the installation to `PATH` enabled. You can also set `JAVA_HOME`; some tools use it to locate the JDK. Finish installing, then open a new PowerShell window.',
  verify:'Run both commands. Each should report version `21` on its first line. If a command is missing or reports a different version, check that you installed the JDK and opened a new terminal. `where.exe java` and `where.exe javac` show where Windows finds those commands.',
  ideTitle:'Create a project in IntelliJ IDEA',
  ide:'Install IntelliJ IDEA from JetBrains. This project does not require a paid subscription. Open `New Project` → `Java`, name the project `hello-java`, select `IntelliJ` as the `Build system` and choose the installed JDK 21. If it is not listed, use `Add JDK from Disk` and select the JDK folder containing `bin`, not `bin` itself. Clear `Add sample code` if selected, then click `Create`.',
  runTitle:'Write and run Main.java',
  run:'In the project tree, right-click `src` → `New` → `Java Class` and enter `Main`. Replace the file contents with the code below. This example does not need a `package` declaration.',
  output:'Click ▶ next to `main` and select `Run ‘Main.main()’`. The `Run` window at the bottom will show `Hello, Java!`. Change the text inside the quotation marks, run again, and check the output.',
  explain1:'`class Main` declares a class whose name matches the file `Main.java`.',
  explain2:'`main` is the entry point: it is where the program starts.',
  explain3:'`System.out.println` prints what is inside the parentheses and ends the line.',
  terminal:'Run in PowerShell without IntelliJ', terminalText:'Download the file, open PowerShell in the folder where it was saved and enter the commands in order. If it was saved as `Main.java.txt`, show file extensions and rename it to `Main.java`. The output is the same.',
  jdkLink:'Download JDK 21 for Windows x64', manual:'Adoptium installation guide', ideLink:'Download IntelliJ IDEA', screenshots:'Official JetBrains screenshots', download:'Download Main.java', repo:'Open the project on GitHub', finish:'Go to the first lesson',
  installCaption:'Download diagram: select version 21, Windows, x64 and JDK.', ideCaption:'New Project diagram: Java, IntelliJ and JDK 21.', runCaption:'Run diagram: the Run button next to main, with output below.',
 }
};

const jdkURL='https://adoptium.net/temurin/releases/?version=21&os=windows&arch=x64&package=jdk';
const msiURL='https://adoptium.net/installation/windows/';
const ideURL='https://www.jetbrains.com/idea/download/?section=windows';
const shotsURL='https://www.jetbrains.com/help/idea/creating-and-running-your-first-java-application.html';
const projectURL='https://github.com/aza2ss/java-core-trainer/tree/main/examples/hello-java';
export const helloJava='public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, Java!");\n    }\n}\n';
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const code=s=>'<pre><code>'+escape(s)+'</code></pre>';
const inline=s=>escape(s).replace(/`([^`]+)`/g,'<code>$1</code>');
const external=(url,label,primary=false)=>'<a '+(primary?'class="secondary" ':'')+'href="'+escape(url)+'" rel="noopener noreferrer" target="_blank">'+escape(label)+'</a>';
function figure(title,rows,caption,terminal=false){
 const width=500, height=56+rows.length*44;
 const frame='<rect x="1" y="1" width="498" height="'+(height-2)+'" rx="11" fill="#ffffff" stroke="#dce0e6" stroke-width="2"/>'+
 '<path d="M2 35H498" stroke="#dce0e6"/><circle cx="18" cy="18" r="3" fill="#7b879c"/><circle cx="29" cy="18" r="3" fill="#a9b3c3"/><circle cx="40" cy="18" r="3" fill="#c6ccd5"/>'+
 '<text x="54" y="23" font-size="14" font-weight="700" fill="#152337">'+escape(title)+'</text>';
 const entries=rows.map(([label,value],i)=>{
  const y=49+i*44, active=i===rows.length-1;
  return '<rect x="16" y="'+y+'" width="468" height="34" rx="5" fill="'+(active?'#edf3ff':'#f4f5f7')+'" stroke="'+(active?'#899fd2':'#dce0e6')+'"/>'+
  '<text x="27" y="'+(y+22)+'" font-size="13" fill="#45546b">'+escape(label)+'</text>'+
  '<text x="210" y="'+(y+22)+'" font-size="14" font-weight="700" fill="'+(active?'#1548c2':'#152337')+'">'+escape(value)+'</text>';
 }).join('');
 const font=terminal?'Consolas, monospace':'Segoe UI, system-ui, sans-serif';
 return '<figure class="setup-figure"><svg viewBox="0 0 '+width+' '+height+'" role="img" aria-label="'+escape(caption)+'" font-family="'+font+'">'+frame+entries+'</svg><figcaption>'+escape(caption)+'</figcaption></figure>';
}
export function setupGuide(lang){
 const m=messages[lang]??messages.ru;
 const p=k=>'<p>'+inline(m[k])+'</p>';
 const heading=(n,key)=>'<h2><span aria-hidden="true" class="setup-number">'+n+'</span>'+escape(m[key])+'</h2>';
 const links=s=>'<div class="setup-links">'+s+'</div>';
 const first=figure('Temurin Downloads',[['Version','21 · LTS'],['Operating system','Windows'],['Architecture','x64'],['Package','JDK · .msi']],m.installCaption);
 const second=figure('New Project',[['Language','Java'],['Name','hello-java'],['Build system','IntelliJ'],['JDK','Eclipse Temurin 21']],m.ideCaption);
 const third=figure('Main.java',[['Editor','public class Main'],['▶ Run','Main.main()'],['Run console','Hello, Java!']],m.runCaption,true);
 return '<div class="setup-guide" data-setup-guide><header class="page-intro"><span class="section-label">Java 21 · Windows</span><h1>'+escape(m.title)+'</h1>'+p('intro')+'</header>'+
  '<section class="card setup-basics"><h2>'+escape(m.jdkTitle)+'</h2>'+p('jdk')+'<p class="setup-note">'+inline(m.browser)+'</p></section>'+
  '<section class="card setup-section">'+heading('1','installTitle')+'<div class="setup-grid"><div>'+p('install')+links(external(jdkURL,m.jdkLink,true)+external(msiURL,m.manual))+p('options')+'</div>'+first+'</div>'+code('java -version\njavac -version')+p('verify')+'</section>'+
  '<section class="card setup-section">'+heading('2','ideTitle')+'<div class="setup-grid"><div>'+p('ide')+links(external(ideURL,m.ideLink,true)+external(shotsURL,m.screenshots))+'</div>'+second+'</div></section>'+
  '<section class="card setup-section">'+heading('3','runTitle')+p('run')+'<div class="setup-grid"><div>'+code(helloJava)+'</div>'+third+'</div>'+
    '<ul class="setup-explain"><li>'+inline(m.explain1)+'</li><li>'+inline(m.explain2)+'</li><li>'+inline(m.explain3)+'</li></ul>'+p('output')+
    links('<a class="secondary" href="/examples/hello-java/Main.java" download="Main.java">'+escape(m.download)+'</a>'+external(projectURL,m.repo))+
    '<details><summary>'+escape(m.terminal)+'</summary>'+p('terminalText')+code('javac --release 21 Main.java\njava -cp . Main')+'</details></section>'+
  '<a class="primary" href="#lesson/start/1">'+escape(m.finish)+'</a></div>';
}
