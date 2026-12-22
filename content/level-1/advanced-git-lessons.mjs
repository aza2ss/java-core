// Original Module 19 text. Commands and diagrams are inert, authored examples only.
export const intro={
  "id": "M19",
  "src": [
    "ProGit",
    "LearnGit"
  ],
  "title": {
    "ru": "Продвинутый Git",
    "kk": "Git-пен тереңірек жұмыс істеу",
    "en": "Advanced Git"
  },
  "goal": {
    "ru": "По истории коммитов определи, что изменится в ветках и файлах. Объедини две правки, сохрани черновик и исправь опубликованную ошибку без переписывания истории.",
    "kk": "Коммиттер тарихына қарап, тармақтар мен файлдардың қалай өзгеретінін анықта. Екі түзетуді біріктір, аяқталмаған жұмысты сақта және жарияланған қатені тарихты қайта жазбай түзет.",
    "en": "Read a commit graph to predict what will change in branches and files. Integrate two edits, preserve a draft and undo a published mistake without rewriting history."
  },
  "lens": {
    "ru": "Где сейчас HEAD, что изменится и как проверить, что ни одна нужная правка не потерялась?",
    "kk": "HEAD қазір нені көрсетеді? Не өзгереді? Қажетті түзетулердің бәрі сақталғанын қалай тексересің?",
    "en": "Where does HEAD point, what changes, and how will you verify that every required edit survived?"
  },
  "plainLabel": {
    "ru": "Простыми словами",
    "kk": "Қарапайым тілмен",
    "en": "In plain language"
  },
  "notice": {
    "ru": "Это модель вымышленного проекта bank-lab. Пиши ответы здесь, не в терминале. Команды не выполняются. Даже настоящий push с --dry-run может обратиться к серверу.",
    "kk": "Бұл ойдан шығарылған bank-lab жобасының үлгісі. Жауапты терминалға емес, осында жаз. Командалар орындалмайды. Нақты ортада push тіпті --dry-run параметрімен де серверге қосылуы мүмкін.",
    "en": "This is a simulation of a fictional bank-lab project. Type answers here, not in a terminal. No commands run. Even a real push with --dry-run may contact a server."
  },
  "legend": {
    "ru": "A—B читается слева направо: A родитель B. M(B,C) означает, что у M первый родитель B, второй C. Буквы обозначают коммиты на схеме, а не настоящие хеши. В каждой задаче новая история; если не указано иное, индекс и рабочая папка совпадают с HEAD, а явные параметры команд важнее настроек по умолчанию.",
    "kk": "A—B сызбасын солдан оңға оқы: A — B коммитінің ата-анасы. M(B,C) дегенде M коммитінің бірінші ата-анасы B, екіншісі C. Әріптер нақты хеш емес, сызбадағы белгілер. Әр тапсырманың тарихы бөлек. Өзгеше айтылмаса, индекс пен жұмыс қалтасы HEAD күйіне сәйкес, ал команданың нақты параметрлері әдепкі баптаулардан басым.",
    "en": "Read A—B from left to right: A is B’s parent. M(B,C) gives M first parent B and second parent C. Letters are diagram labels, not actual hashes. Each task starts fresh. Unless stated otherwise, the index and working tree match HEAD; explicit command options take precedence over defaults."
  }
};

export const lessonPacket=[
  {
    "id": "L01",
    "src": [
      "ProGit31",
      "commit-tree",
      "add",
      "ProGit102"
    ],
    "title": {
      "ru": "Что на самом деле записывает коммит?",
      "kk": "Коммитте не сақталады?",
      "en": "What does a commit record?"
    },
    "formal": {
      "ru": "Коммит ссылается на дерево файлов, хранит ссылки на родительские коммиты, данные автора и того, кто оформил коммит, даты и сообщение. Обычный git commit без путей и дополнительных флагов сохраняет подготовленный снимок из индекса. У корневого коммита нет родителей, у обычного один, у коммита слияния два или больше.",
      "kk": "Коммит файлдар ағашына сілтейді. Онда ата-ана коммиттерге сілтемелер, автор мен коммитті жасаған адам туралы деректер, уақыт белгілері және хабарлама сақталады. Қосымша параметрлер мен файл жолдары көрсетілмесе, git commit индексте дайындалған күйді сақтайды. Түбірлік коммиттің ата-анасы жоқ, кәдімгі коммитте біреу, біріктіру коммитінде кемінде екеу болады.",
      "en": "A commit points to a file tree and records parent references, author and committer details, dates and a message. Plain git commit with no paths or extra flags records the snapshot prepared in the index. A root has no parents, an ordinary commit has one, and a merge commit has at least two."
    },
    "plain": {
      "ru": "Индекс хранит отобранную версию, а не обещание взять самую свежую. После git add файл можно менять дальше. Разницу между снимками Git вычисляет при сравнении.",
      "kk": "Индексте файлдың таңдалған нұсқасы тұрады. git add орындалған соң файлды әрі қарай өзгерте аласың. Екі күй арасындағы айырманы Git оларды салыстырғанда есептейді.",
      "en": "The index holds the version you selected, not a promise to take the newest one. You can keep editing after git add. Git computes differences when it compares snapshots."
    },
    "model": "HEAD: fee=1 → edit: fee=2 → git add fees.txt → edit: fee=3 → git commit",
    "example": {
      "ru": "В коммите fee=2, в файле fee=3. Если нужна и последняя правка, файл надо подготовить ещё раз до коммита.",
      "kk": "Коммитте fee=2, файлда fee=3. Соңғы түзетуді де қосқың келсе, коммитке дейін файлды индекске қайта енгізу керек.",
      "en": "The commit has fee=2; the file still has fee=3. To include that last edit, stage the file again before committing."
    }
  },
  {
    "id": "L02",
    "src": [
      "ProGit31",
      "ProGit33",
      "switch",
      "checkout"
    ],
    "title": {
      "ru": "Ветки и HEAD",
      "kk": "Тармақтар мен HEAD",
      "en": "Branches and HEAD"
    },
    "formal": {
      "ru": "Ветка указывает на коммит. Обычно HEAD ссылается на текущую локальную ветку. В состоянии detached HEAD он указывает прямо на коммит. Новый коммит в таком состоянии не сдвигает ни одну локальную ветку.",
      "kk": "Тармақ белгілі бір коммитті көрсетеді. Әдетте HEAD ағымдағы жергілікті тармаққа сілтейді. detached HEAD күйінде ол коммитті тікелей көрсетеді. Сонда жаңа коммит ешбір жергілікті тармақтың орнын өзгертпейді.",
      "en": "A branch points to a commit. HEAD normally refers to the current local branch. In detached HEAD state it points directly to a commit. A commit made in this state advances no local branch."
    },
    "plain": {
      "ru": "Две закладки могут лежать на одной странице. HEAD показывает, какой закладкой ты пользуешься. Если читаешь без закладки и сделал новую запись, дай ей имя ветки, пока не ушёл.",
      "kk": "Екі бетбелгі бір бетте тұра алады. HEAD қазір қай бетбелгіні қолданып отырғаныңды көрсетеді. Бетбелгісіз жаңа коммит жасасаң, басқа жерге ауыспай тұрып оған тармақ атауын бер.",
      "en": "Two bookmarks can mark the same page. HEAD says which one you’re using. If you add a commit without a bookmark, give it a branch name before leaving."
    },
    "model": "A—B (main); HEAD → B; new C(B); git switch -c draft",
    "example": {
      "ru": "Теперь HEAD → draft → C. Ветка main осталась на B. Переход просто на main не перенёс бы туда C.",
      "kk": "Енді HEAD → draft → C. main тармағы B-де қалды. Тек main тармағына ауысу C коммитін оған қоспайды.",
      "en": "Now HEAD → draft → C. The main branch still points to B. Switching straight to main would not bring C along."
    }
  },
  {
    "id": "L03",
    "src": [
      "ProGit33",
      "ProGit34",
      "branch",
      "switch",
      "checkout"
    ],
    "title": {
      "ru": "Как разделить две задачи",
      "kk": "Екі жұмысты бөлек жүргізу",
      "en": "Separating two changes"
    },
    "formal": {
      "ru": "git branch <имя> <база> создаёт ветку, но оставляет HEAD на прежней. git switch <имя> переключается на существующую, а git switch -c <имя> <база> создаёт и выбирает новую. Обычное переключение останавливается, если потеряются конфликтующие изменения отслеживаемых файлов. Это не защита всех файлов: git checkout <ветка> по умолчанию может перезаписать игнорируемый файл. Флаг --no-overwrite-ignore требует остановиться в такой ситуации. Форма checkout с путём меняет файлы, а не выбирает ветку.",
      "kk": "git branch <атау> <негіз> тармақ жасайды, бірақ HEAD бұрынғы орнында қалады. git switch <атау> бар тармаққа ауыстырады, ал git switch -c <атау> <негіз> жаңасын жасап, соған ауыстырады. Бақыланатын файлдағы қайшылық туғызатын жергілікті түзетулер жоғалса, қалыпты ауысу тоқтайды. Бірақ бұл барлық файлды қорғамайды: git checkout <тармақ> әдепкіде еленбейтін файлды қайта жазуы мүмкін. --no-overwrite-ignore мұндай кезде тоқтатуды талап етеді. Файл жолы бар checkout тармақ таңдаудың орнына файлды өзгертеді.",
      "en": "git branch <name> <base> creates a name and leaves HEAD where it is. git switch <name> selects an existing branch; git switch -c <name> <base> creates and selects a new one. An ordinary switch refuses to discard conflicting edits to tracked files. This does not protect every file: git checkout <branch> can overwrite an ignored file by default; --no-overwrite-ignore asks it to stop in that case. The path form of checkout can change files without selecting a branch."
    },
    "plain": {
      "ru": "Начни обе задачи от main, если вторая не должна зависеть от первой. Название ветки само по себе не изолирует незаписанные правки: они могут перейти с тобой.",
      "kk": "Екінші жұмыс біріншіге тәуелді болмасын десең, екеуін де main тармағынан баста. Тармақ атауы коммитке кірмеген түзетулерді оқшауламайды: олар сенімен бірге ауысуы мүмкін.",
      "en": "Start both tasks from main if neither should depend on the other. A branch name does not isolate uncommitted edits: compatible edits can come along when you switch."
    },
    "model": "HEAD → main → A; git switch -c limits main; commit B; git switch -c alerts main; commit C",
    "example": {
      "ru": "У B и C общий родитель A. Без явного main вторая новая ветка началась бы с B. Проверка: git log --oneline --decorate --graph --all.",
      "kk": "B мен C коммиттерінің ортақ ата-анасы A. Екінші рет main деп көрсетпесең, жаңа тармақ B-ден басталар еді. Тексеру: git log --oneline --decorate --graph --all.",
      "en": "B and C have parent A. Without explicit main the second new branch would have started at B. Inspect with git log --oneline --decorate --graph --all."
    }
  },
  {
    "id": "L04",
    "src": [
      "ProGit32",
      "merge"
    ],
    "title": {
      "ru": "Передвинуть ветку или объединить истории?",
      "kk": "Тармақты жылжыту ма, тарихты біріктіру ме?",
      "en": "Move a branch or join two histories?"
    },
    "formal": {
      "ru": "git merge topic включает историю topic в текущую ветку. Если текущая вершина предок topic, возможна простая перемотка, fast-forward, без нового коммита. При расхождении --ff-only откажет, а обычное успешное слияние двух веток с --ff создаст коммит с двумя родителями. Если topic уже предок текущей вершины, добавлять нечего.",
      "kk": "git merge topic ағымдағы тармаққа topic тарихын қосады. Ағымдағы тармақтың соңғы коммиті topic тарихында болса, жаңа коммитсіз алға жылжуға болады. Бұл fast-forward деп аталады. Тармақтар екіге айырылса, --ff-only біріктірмейді, ал --ff арқылы сәтті біріктіргенде екі ата-анасы бар коммит пайда болады. topic ағымдағы тарихқа бұрыннан кірсе, қосатын ештеңе жоқ.",
      "en": "git merge topic integrates topic into the current branch. If the current tip is an ancestor of topic, a fast-forward can move the pointer without a commit. With divergent tips, --ff-only refuses, while a successful two-branch merge with --ff creates a commit with two parents. If topic is already an ancestor of the current tip, there is nothing to add."
    },
    "plain": {
      "ru": "Проверь направление: сначала выбери ветку, которая должна получить результат. Для перемотки до новой вершины должен существовать путь вперёд по уже готовой истории.",
      "kk": "Бағытты тексер: алдымен нәтижені қабылдайтын тармақты таңда. Алға жылжу үшін бұрынғы тарих бойымен жаңа коммитке дейін баратын жол болуы керек.",
      "en": "Check direction first: select the branch that should receive the result. A fast-forward needs an existing path forward to the new tip."
    },
    "model": "A—B (main)—C (topic); HEAD → main; git merge --ff-only topic",
    "example": {
      "ru": "main и topic указывают на C. Если вместо этого main ушла от B к D, после слияния с --ff получится M(D,C), а topic останется на C.",
      "kk": "main мен topic C коммитін көрсетеді. Егер main B-ден D-ге кетсе, --ff арқылы біріктіргенде M(D,C) жасалады, ал topic C-де қалады.",
      "en": "Both main and topic point at C. If main had advanced from B to D instead, a successful merge with --ff would yield M(D,C) while topic stayed at C."
    }
  },
  {
    "id": "L05",
    "src": [
      "ProGit32",
      "merge",
      "add",
      "checkout",
      "status"
    ],
    "title": {
      "ru": "Конфликт: какую строку сохранить?",
      "kk": "Қайшылық туғанда қай жолды қалдыру керек?",
      "en": "Which line should survive a conflict?"
    },
    "formal": {
      "ru": "При трёхстороннем слиянии Git сравнивает общую базу и обе версии. Если совместить их автоматически нельзя, слияние приостанавливается. В обычном текстовом конфликте границы вариантов могут обозначаться <<<<<<<, ======= и >>>>>>>. Состояние файлов показывает git status.",
      "kk": "Үш нұсқаны салыстырып біріктіргенде Git ортақ бастапқы күйді және екі өзгерген нұсқаны қарайды. Оларды автоматты түрде біріктіре алмаса, процесс тоқтайды. Мәтіндік қайшылықтың екі нұсқасын <<<<<<<, ======= және >>>>>>> белгілері бөлуі мүмкін. Файлдардың күйін git status көрсетеді.",
      "en": "A three-way merge compares a common base with both versions. If Git cannot combine them automatically, the merge pauses. In a typical text conflict the alternatives may be marked with <<<<<<<, ======= and >>>>>>>. git status identifies unresolved files."
    },
    "plain": {
      "ru": "Сами строки не говорят, какое правило верно. Выясни смысл обеих правок, собери нужный итог без маркеров, подготовь файл заново, проверь результат и заверши именно начатую операцию. git add не проверяет бизнес-правила.",
      "kk": "Жолдарға қарап, қай ереженің дұрыс екенін әрдайым біле алмайсың. Екі түзетудің мақсатын анықта, қайшылық белгілерін қалдырмай соңғы нұсқаны құрастыр, файлды қайтадан индекске қос, нәтижені тексер де, басталған әрекетті аяқта. git add бизнес ережелерін тексермейді.",
      "en": "The text alone cannot tell you the intended rule. Recover both intentions, write the final version without markers, stage it, test it and finish the operation in progress. git add does not validate business rules."
    },
    "model": "rules.txt: base limit=5,alert=off; main limit=8,alert=off; alerts limit=5,alert=on",
    "example": {
      "ru": "Требуются новый лимит и оповещение. Итог: limit=8,alert=on. После git add rules.txt проверь обе настройки и git status, затем git merge --continue. Если остановлен rebase, его продолжает git rebase --continue.",
      "kk": "Жаңа лимит пен хабарландырудың екеуі де қажет. Нәтиже: limit=8,alert=on. git add rules.txt қадамынан кейін екі баптауды және git status нәтижесін тексер де, git merge --continue арқылы аяқта. Егер rebase тоқтаса, git rebase --continue қолданылады.",
      "en": "Both the new limit and alerts are required. Result: limit=8,alert=on. After git add rules.txt check both settings and git status, then use git merge --continue. A paused rebase calls for git rebase --continue instead."
    }
  },
  {
    "id": "L06",
    "src": [
      "ProGit36",
      "rebase",
      "checkout"
    ],
    "title": {
      "ru": "Один результат, разные истории",
      "kk": "Нәтиже бір, тарихы әртүрлі",
      "en": "Same result, different histories"
    },
    "formal": {
      "ru": "При обычном rebase линейной личной ветки Git заново применяет её собственные изменения поверх новой базы и по завершении перемещает ветку. Изменение родителя меняет идентификатор коммита. Уже применённые эквивалентные изменения могут быть пропущены.",
      "kk": "Жеке тармақтың сызықтық тарихын rebase арқылы жаңа негізге көшіргенде, Git сол тармаққа тән өзгерістерді ретімен қайта қолданып, соңында тармақ сілтемесін жылжытады. Ата-анасы өзгерсе, коммиттің идентификаторы да өзгереді. Бұрыннан бар баламалы өзгерістер өткізіліп жіберілуі мүмкін.",
      "en": "In an ordinary rebase of a private linear branch, Git replays its own changes on a new base, then moves the branch. A different parent changes the commit ID. Equivalent changes already present upstream may be skipped."
    },
    "plain": {
      "ru": "При слиянии остаётся развилка. После переноса в этой задаче правки идут друг за другом. Не переписывай историю, на которую уже опираются другие. При конфликте выясни, какая правка переносится: при rebase обозначения ours и theirs могут оказаться обратными ожидаемым.",
      "kk": "Біріктіруден кейін тарихта екі жол қалады. Ал осы мысалда rebase жасалса, өзгерістер бірінен соң бірі орналасады. Басқалар сүйенген тарихты қайта жазба. Қайшылық кезінде қай түзету көшіріліп жатқанын анықта: rebase барысында ours пен theirs күткеніңе керісінше болуы мүмкін.",
      "en": "A merge preserves the fork. In this example rebasing puts the changes in a single line. Do not rewrite history that others depend on. If a conflict occurs, identify the patch being replayed: ours and theirs can feel reversed during a rebase."
    },
    "model": "A—B (main); A—C—D (draft); HEAD → draft; git rebase main",
    "example": {
      "ru": "Если правки независимы и ещё не применялись, получим A—B—C′—D′. Ветка main всё ещё на B. Для сравнения, слияние исходной draft в main дало бы M(B,D). Файлы могут совпасть при разной истории.",
      "kk": "Егер түзетулер тәуелсіз және бұрын қолданылмаған болса, A—B—C′—D′ шығады. main әлі де B-де. Ал бастапқы draft тармағын main тармағына біріктірсек, M(B,D) жасалар еді. Тарихы әртүрлі болса да, файлдар бірдей болуы мүмкін.",
      "en": "With independent, previously unapplied edits the result is A—B—C′—D′. The main branch still points to B. By contrast, merging the original draft into main would yield M(B,D). The files can match even when the histories differ."
    }
  },
  {
    "id": "L07",
    "src": [
      "ProGit25",
      "ProGit35",
      "fetch",
      "pull"
    ],
    "title": {
      "ru": "Три разных указателя на main",
      "kk": "main атауына қатысты үш сілтеме",
      "en": "Three different pointers to main"
    },
    "formal": {
      "ru": "main — локальная ветка. origin — имя другого репозитория в этом примере. origin/main — локальная ссылка на последнее известное состояние его main, а не прямой доступ к серверу. При обычной настройке git fetch origin получает объекты и обновляет такие ссылки по заданным правилам, не объединяя изменения с текущей веткой.",
      "kk": "main — жергілікті тармақ. Мысалда origin басқа репозиторийдің атауы. origin/main — сол репозиторийдегі main тармағының соңғы белгілі күйіне жергілікті сілтеме, серверге тікелей қосылыс емес. Қалыпты баптауда git fetch origin нысандарды алып, осындай сілтемелерді берілген ережелер бойынша жаңартады, бірақ өзгерістерді ағымдағы тармаққа қоспайды.",
      "en": "main is a local branch. Here origin names another repository. origin/main is a local reference to its last known main, not a live view. Under the usual mapping, git fetch origin downloads objects and updates such references without integrating the changes into the current branch."
    },
    "plain": {
      "ru": "После fetch ты видишь, до какого коммита дошли коллеги на момент получения данных. pull сначала получает данные, а затем пытается включить выбранную историю именно в текущую ветку. Способ зависит от параметров и настроек.",
      "kk": "fetch аяқталғанда әріптестерің деректер алынған сәтте қай коммитке жеткенін көресің. pull алдымен деректерді алады, содан кейін таңдалған тарихты дәл ағымдағы тармаққа қосуға тырысады. Қалай қосатыны параметрлер мен баптауларға байланысты.",
      "en": "After fetch you know how far others had got at fetch time. A pull first fetches and then tries to integrate the selected history into the current branch. The strategy depends on options and configuration."
    },
    "model": "A—B—C; main=B; origin/main=B; remote:main=C; HEAD → main; git fetch origin",
    "example": {
      "ru": "Теперь origin/main=C, но main=B. При неизменном сервере git pull --ff-only origin main сдвинет main на C. Если бы локальная main ушла от B к D, такое объединение было бы отклонено.",
      "kk": "Енді origin/main=C, ал main=B. Сервер өзгермесе, git pull --ff-only origin main жергілікті main тармағын C-ге жылжытады. Жергілікті main B-ден D-ге кетсе, бұлай біріктіру мүмкін болмас еді.",
      "en": "Now origin/main=C but main=B. With no further server change, git pull --ff-only origin main advances main to C. Had local main advanced from B to D instead, this integration would be refused."
    }
  },
  {
    "id": "L08",
    "src": [
      "ProGit25",
      "ProGit35",
      "ProGit51",
      "push",
      "fetch"
    ],
    "title": {
      "ru": "Почему push отклонён?",
      "kk": "Неліктен push қабылданбады?",
      "en": "Why was the push rejected?"
    },
    "formal": {
      "ru": "Push предлагает другому репозиторию обновить определённую ссылку и передаёт необходимые объекты. Для обычного обновления существующей ветки без принуждения её прежняя вершина должна оставаться в новой истории. Права, защита ветки и правила сервера тоже могут запретить обновление.",
      "kk": "Push басқа репозиторийге белгілі бір сілтемені жаңартуды ұсынады және қажет нысандарды береді. Бар тармақты мәжбүрлемей жаңарту үшін бұрынғы соңғы коммит жаңа тарихта қалуы керек. Қол жеткізу құқығы, тармақ қорғанысы немесе сервер ережесі де жаңартуға тыйым салуы мүмкін.",
      "en": "A push proposes a reference update in another repository and transfers required objects. For a normal, non-forced update of an existing branch, the old tip must be in the proposed history. Permissions, protected branches and server policy can also block it."
    },
    "plain": {
      "ru": "Если сервер содержит чужую работу, которой у тебя нет, сначала получи и сравни истории. Не обходи отказ принудительной отправкой. Предпросмотр не публикует правки, но и не обещает успех позже.",
      "kk": "Серверде сенде жоқ өзгерістер болса, алдымен оларды алып, екі тарихты салыстыр. Бас тартуды мәжбүрлі жіберу арқылы айналып өтпе. Алдын ала тексеру түзетулерді жарияламайды әрі кейінгі сәттілікке кепіл болмайды.",
      "en": "If the server has someone else’s work that you lack, fetch and compare first. Do not bypass rejection with a forced update. A preview does not publish changes or guarantee later success."
    },
    "model": "A—B—C (remote:main); B—D (local:main); git push --dry-run origin main:main",
    "example": {
      "ru": "У D нет предка C. Обновление C → D не является fast-forward. В модели можно сохранить обе линии в M(D,C) и снова оценить направление C → M. Сервер при этом не меняется.",
      "kk": "C коммиті D тарихында жоқ. C → D ауысуы fast-forward емес. Үлгіде екі жолды M(D,C) коммитіне біріктіріп, C → M бағытын қайта бағалауға болады. Сервер өзгермейді.",
      "en": "C is not an ancestor of D. Updating C → D is not a fast-forward. In the simulation you can retain both lines in M(D,C) and re-evaluate C → M. The server stays unchanged."
    }
  },
  {
    "id": "L09",
    "src": [
      "stash",
      "status"
    ],
    "title": {
      "ru": "Как не потерять черновик",
      "kk": "Аяқталмаған жұмысты сақтау",
      "en": "Preserving a draft"
    },
    "formal": {
      "ru": "Обычный git stash push сохраняет локальные изменения отслеживаемых файлов, включая состояние индекса, и возвращает эти файлы и индекс к HEAD. Неотслеживаемые файлы по умолчанию не входят; -u включает и их, но не игнорируемые. Stash локален, это не резервная копия на сервере.\n\nОтслеживаемый файл уже известен Git: он есть в снимке или добавлен в индекс. Файл, не известный Git, остаётся неотслеживаемым. Правила игнорирования применяются к неотслеживаемым файлам: добавление правила не снимает уже отслеживаемый файл с учёта.",
      "kk": "Кәдімгі git stash push бақылаудағы файлдардың жергілікті өзгерістерін, соның ішінде индекс күйін сақтайды да, сол файлдар мен индексті HEAD күйіне қайтарады. Бақылауға алынбаған файлдар әдепкіде кірмейді. -u оларды да қамтиды, бірақ еленбейтін файлдарды қоспайды. Stash — жергілікті сақтау орны, сервердегі сақтық көшірме емес.\n\nБақыланатын файл Git-ке белгілі: ол коммиттің суретінде бар не индекске қосылған. Git-ке белгісіз файл бақыланбайды. Елемеу ережесі бақыланбайтын файлдарға қолданылады: ереже қосу бұрыннан бақыланатын файлды бақылаудан шығармайды.",
      "en": "Ordinary git stash push saves local changes to tracked files, including index state, and restores those files and the index to HEAD. Untracked files are excluded by default; -u includes them but not ignored files. A stash is local, not a server backup.\n\nA tracked file is already known to Git, either in the snapshot or added to the index. A file Git does not know is untracked. Ignore rules apply to untracked files: adding an ignore rule does not untrack a file already in Git."
    },
    "plain": {
      "ru": "Перед паузой проверь состав правок. Вернувшись, сначала найди нужную запись: номер меняется при добавлении новых. apply оставляет запись в списке. С --index Git пытается вернуть и прежнее разделение на подготовленные и неподготовленные правки. Возможны конфликты.",
      "kk": "Үзіліс алдында қандай түзетулер барын тексер. Қайтып келгенде қажетті жазбаны ізде: жаңа жазба қосылса, нөмірі өзгереді. apply жазбаны тізімде қалдырады. --index қолданылса, Git индекске қосылған және қосылмаған түзетулерді бұрынғыдай бөлуге тырысады. Қайшылық болуы мүмкін.",
      "en": "Check which edits you have before pausing. When you return, find the right entry: its number can change. apply keeps it in the list. With --index Git attempts to restore which edits were staged and which were not. Conflicts are possible."
    },
    "model": "git stash list → git stash show -p 'stash@{1}' → git stash apply --index 'stash@{1}'",
    "example": {
      "ru": "В этом примере после твоего черновика сохранили ещё один, поэтому твоя запись вторая. После применения сверь git status и содержимое файлов. Не применяй запись повторно вслепую.",
      "kk": "Басқа жұмыс кейінірек сақталғандықтан, мысалда сенің жазбаң екінші тұр. Қолданған соң git status нәтижесін және файлдардың мазмұнын тексер. Жазбаны ойланбай екінші рет қолданба.",
      "en": "A newer draft came in, so yours is second here. After applying it check git status and the files; do not apply the entry again blindly."
    }
  },
  {
    "id": "L10",
    "src": [
      "cherry-pick",
      "ProGit31",
      "gitrevisions",
      "add"
    ],
    "title": {
      "ru": "Как перенести только исправление",
      "kk": "Тек қажетті түзетуді көшіру",
      "en": "Bringing over just one fix"
    },
    "formal": {
      "ru": "Для одного обычного коммита git cherry-pick применяет разницу между ним и его родителем к текущей ветке и при обычном успешном выполнении записывает результат новым коммитом. История исходной ветки целиком не включается.",
      "kk": "Бір кәдімгі коммит үшін git cherry-pick сол коммит пен оның ата-анасының айырмасын ағымдағы тармаққа қолданады. Әдетте сәтті орындалса, нәтиже жаңа коммитке жазылады. Бастапқы тармақтың бүкіл тарихы қосылмайды.",
      "en": "For an ordinary commit, git cherry-pick applies its change relative to its parent to the current branch and normally records a new commit on success. It does not integrate the source branch’s entire history."
    },
    "plain": {
      "ru": "Представь отдельную правку, которую нужно перенести без соседних экспериментов. Сначала убедись, что она от них не зависит: отсутствие конфликта ещё не означает, что программа работает.",
      "kk": "Жанындағы эксперименттерді қоспай бір ғана түзетуді көшіргің келеді. Алдымен түзету оларға тәуелді емес екенін тексер. Қайшылық шықпаса да, бағдарлама дұрыс жұмыс істемеуі мүмкін.",
      "en": "You need one fix without the surrounding experiments. Check that it does not depend on them first: a clean application does not prove that the program works."
    },
    "model": "A—B (main); A—X—Y (lab); HEAD → main; git cherry-pick Y",
    "example": {
      "ru": "X меняет вид отчёта, Y независимо исправляет округление. Получаем A—B—Y′. Родитель Y′ теперь B, а не X. Проверь округление и то, что вид отчёта не изменился.\n\nНа исходной схеме до переноса диапазон X..Y содержит только Y: сам X исключён. Диапазон main..lab содержит X и Y, потому что ни один из них не достижим из B по родительским ссылкам. Чтобы перенести только Y, выбери его явно. Если в модели перенос остановился на конфликте, исправь файл, отметь решение через git add, проверь итог и продолжи через git cherry-pick --continue.",
      "kk": "X есептің көрінісін өзгертеді, ал Y одан тәуелсіз дөңгелектеуді түзетеді. Нәтиже A—B—Y′. Y′ коммитінің ата-анасы X емес, B. Дөңгелектеуді және есеп көрінісінің өзгермегенін тексер.\n\nКөшіруге дейінгі сызбада X..Y ауқымына тек Y кіреді: X-тің өзі кірмейді. main..lab ауқымына X пен Y екеуі де кіреді, себебі B-ден ата-аналар бойымен екеуіне де жету мүмкін емес. Тек Y керек болса, оны жеке таңда. Үлгіде қайшылықтан кейін көшіру тоқтаса, файлды түзетіп, git add арқылы шешімді индекске қос, нәтижені тексер, сосын git cherry-pick --continue арқылы жалғастыр.",
      "en": "X changes the report layout; Y independently fixes rounding. The result is A—B—Y′. The parent of Y′ is B, not X. Test rounding and verify the layout did not change.\n\nOn the original graph, X..Y contains only Y: X itself is excluded. Before copying, main..lab contains both X and Y because neither is reachable from B. Select Y explicitly when you only want its change. If a conflict pauses the simulated operation, edit the file, use git add to stage your resolution, check the result and resume with git cherry-pick --continue."
    }
  },
  {
    "id": "L11",
    "src": [
      "revert",
      "reset"
    ],
    "title": {
      "ru": "Как отменить ошибку, не стирая историю",
      "kk": "Тарихты сақтап, қатені түзету",
      "en": "Undoing an error without rewriting history"
    },
    "formal": {
      "ru": "При успешном git revert для обычного коммита появляется новый коммит с обратной правкой. В форме с целевым коммитом reset перемещает ветку, на которую ссылается HEAD: --soft не меняет индекс и рабочие файлы, --mixed приводит индекс к цели, не меняя рабочие файлы. --hard приводит и индекс, и отслеживаемые рабочие файлы к целевому коммиту: локальные правки могут потеряться, а мешающие неотслеживаемые файлы могут быть перезаписаны или удалены. Форма reset с путём не сдвигает HEAD и меняет записи в индексе. Здесь reset только сравниваем на схемах, не выполняем.",
      "kk": "Кәдімгі коммит үшін git revert сәтті болса, кері түзету жаңа коммитке жазылады. Мақсатты коммит көрсетілген reset HEAD сілтейтін тармақты жылжытады: --soft индекс пен жұмыс файлдарын өзгертпейді, --mixed индексті мақсатқа сәйкестендіріп, жұмыс файлдарын өзгертпейді. --hard индекс пен бақыланатын жұмыс файлдарын мақсатты коммитке сәйкестендіреді: жергілікті түзетулер жоғалуы, кедергі болған бақыланбайтын файлдар қайта жазылуы не жойылуы мүмкін. Файл жолы берілген reset HEAD-ті жылжытпай, индекс жазбаларын ғана өзгертеді. Мұнда reset әрекетін орындамай, тек сызбада салыстырамыз.",
      "en": "A successful git revert of an ordinary commit records the inverse change in a new commit. With HEAD attached, commit-form reset moves the current branch. --soft leaves the index and working files unchanged. --mixed matches the index to the target but leaves working files alone. --hard matches both index and tracked working files to the target: local edits can be lost, and untracked files in the way may be overwritten or removed. Path-form reset updates index entries without moving HEAD. Here we compare reset on diagrams only; nothing is run."
    },
    "plain": {
      "ru": "В общей истории безопаснее добавить исправление, чем переставить указатель назад. Revert отменяет конкретную правку, не возвращает все файлы к прежней дате и может вызвать конфликт с более поздними изменениями.",
      "kk": "Ортақ тарихта сілтемені артқа жылжытқаннан гөрі жаңа түзету қосқан қауіпсіз. Revert белгілі бір түзетуді кері қайтарады, барлық файлды бұрынғы күнге қайтармайды. Кейінгі өзгерістермен қайшылық туындауы мүмкін.",
      "en": "On shared history prefer adding a correction to moving the pointer backwards. Revert reverses one change rather than restoring every file to an earlier date. It may conflict with later edits."
    },
    "model": "A—B—C (main); B: fee 1→9; C: alerts off→on; git revert B",
    "example": {
      "ru": "Если правки независимы, новый R(C) возвращает fee=1, сохраняя alerts=on и оба исходных коммита. Это не способ убрать из старой истории попавший туда секрет.",
      "kk": "Түзетулер тәуелсіз болса, жаңа R(C) коммиті fee=1 мәнін қайтарады. alerts=on және бастапқы екі коммит сақталады. Бұл бұрынғы тарихтан құпия деректі өшіру тәсілі емес.",
      "en": "For independent changes, R(C) restores fee=1 while preserving alerts=on and both original commits. This does not remove a leaked secret from old history."
    }
  }
];

export const sourceURLs={
  "ProGit": "https://git-scm.com/book/ru/v2",
  "LearnGit": "https://learngitbranching.js.org/?locale=ru_RU",
  "ProGit25": "https://git-scm.com/book/en/v2/Git-Basics-Working-with-Remotes",
  "ProGit31": "https://git-scm.com/book/en/v2/Git-Branching-Branches-in-a-Nutshell",
  "ProGit32": "https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging",
  "ProGit33": "https://git-scm.com/book/en/v2/Git-Branching-Branch-Management",
  "ProGit34": "https://git-scm.com/book/en/v2/Git-Branching-Branching-Workflows",
  "ProGit35": "https://git-scm.com/book/en/v2/Git-Branching-Remote-Branches",
  "ProGit36": "https://git-scm.com/book/en/v2/Git-Branching-Rebasing",
  "ProGit51": "https://git-scm.com/book/en/v2/Distributed-Git-Distributed-Workflows",
  "ProGit102": "https://git-scm.com/book/en/v2/Git-Internals-Git-Objects",
  "commit-tree": "https://git-scm.com/docs/git-commit-tree",
  "add": "https://git-scm.com/docs/git-add",
  "branch": "https://git-scm.com/docs/git-branch",
  "switch": "https://git-scm.com/docs/git-switch",
  "checkout": "https://git-scm.com/docs/git-checkout",
  "merge": "https://git-scm.com/docs/git-merge",
  "rebase": "https://git-scm.com/docs/git-rebase",
  "fetch": "https://git-scm.com/docs/git-fetch",
  "pull": "https://git-scm.com/docs/git-pull",
  "push": "https://git-scm.com/docs/git-push",
  "stash": "https://git-scm.com/docs/git-stash",
  "cherry-pick": "https://git-scm.com/docs/git-cherry-pick",
  "revert": "https://git-scm.com/docs/git-revert",
  "reset": "https://git-scm.com/docs/git-reset",
  "status": "https://git-scm.com/docs/git-status",
  "gitrevisions": "https://git-scm.com/docs/gitrevisions"
};
