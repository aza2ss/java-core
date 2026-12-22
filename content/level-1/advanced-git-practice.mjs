// Original Module 19 text. Commands and diagrams are inert, authored examples only.
export const predictionsPacket=[
  {
    "id": "P01",
    "src": [
      "L01"
    ],
    "prompt": {
      "ru": "После подготовки версии 40 файл изменили на 41 и сделали обычный коммит без повторного git add. Какие числа в коммите и в файле?",
      "kk": "40 нұсқасын индекске қосқан соң файлда 41 деп өзгертіп, қайталай git add жасамай кәдімгі коммит жасады. Коммит пен файлдағы сандар қандай?",
      "en": "Version 40 was staged, then the file was edited to 41 and committed normally without staging again. Which numbers are in the commit and in the file?"
    },
    "key": "40;41",
    "why": {
      "ru": "Индекс сохранил 40, а новая правка 41 осталась только в рабочей папке.",
      "kk": "Индексте 40 сақталды, ал 41 тек жұмыс қалтасында қалды.",
      "en": "The index still had 40. Only the working file had 41."
    }
  },
  {
    "id": "P02",
    "src": [
      "L03"
    ],
    "prompt": {
      "ru": "HEAD → main → A. Создали git branch fees, но не переключились. Где окажется новый коммит B и где останется fees?",
      "kk": "HEAD → main → A. git branch fees арқылы тармақ жасалды, бірақ оған ауыспады. Жаңа B қай тармақта болады, fees қайда қалады?",
      "en": "HEAD → main → A. You ran git branch fees without switching. Which branch gets B, and where does fees stay?"
    },
    "key": "main=B;fees=A",
    "why": {
      "ru": "Создание имени не переключает HEAD.",
      "kk": "Атау беру HEAD сілтемесін ауыстырмайды.",
      "en": "Creating a branch name does not switch HEAD."
    }
  },
  {
    "id": "P03",
    "src": [
      "L06"
    ],
    "prompt": {
      "ru": "Ветки начинались от A. main добавила B, личная draft добавила C. Изменения независимы. После rebase ветки draft на main куда указывает сама main?",
      "kk": "Екі тармақ A-дан басталды. main тармағына B, жеке draft тармағына C қосылды. Түзетулер тәуелсіз. draft тармағын main негізіне көшірген соң main қайда сілтейді?",
      "en": "Both branches started at A. main added B, private draft added an independent C. After rebasing draft onto main, where does main point?"
    },
    "key": "B",
    "why": {
      "ru": "Перенесли draft, поэтому она указывает на C′ с родителем B. Ветка, которую взяли за основу, не сдвинулась.",
      "kk": "draft көшірілді, енді ол ата-анасы B болатын C′ коммитіне сілтейді. Негіз болған тармақ жылжымады.",
      "en": "Only draft was rebased, to C′ with parent B. The base branch did not move."
    }
  },
  {
    "id": "P04",
    "src": [
      "L07"
    ],
    "prompt": {
      "ru": "Локальная main и origin/main на A. Сервер перешёл к B. Какая из двух локальных ссылок изменится после обычного git fetch origin?",
      "kk": "Жергілікті main мен origin/main A-да тұр. Сервер B-ге өтті. Қалыпты git fetch origin әрекетінен кейін екі жергілікті сілтеменің қайсысы өзгереді?",
      "en": "Local main and origin/main are at A. The server advanced to B. Which local reference changes after an ordinary git fetch origin?"
    },
    "key": "origin/main",
    "why": {
      "ru": "Получение данных не присоединяет их к локальной main.",
      "kk": "Деректерді алу оларды жергілікті main тармағына қоспайды.",
      "en": "Fetching does not integrate the changes into local main."
    }
  }
];

export const practicePacket=[
  {
    "id": "T01",
    "src": [
      "L01",
      "L02",
      "L03"
    ],
    "level": "guided",
    "title": {
      "ru": "Две заявки от одной версии",
      "kk": "Бір нұсқадан екі жұмыс бастау",
      "en": "Two tasks from one version"
    },
    "model": "HEAD → main → A; fees.txt: fee=2; alerts.txt: alert=off",
    "prompt": {
      "ru": "Запиши действия для двух независимых веток от main. В fees измени только комиссию на 3 и сохрани B. В alerts включи только оповещение и сохрани C. Укажи родителей и значения обоих файлов в каждой ветке.",
      "kk": "main негізінде екі тәуелсіз тармақ жасау қадамдарын жаз. fees тармағында тек комиссияны 3-ке өзгертіп, B коммитін жаса. alerts тармағында тек хабарландыруды қосып, C коммитін жаса. Әр тармақ үшін ата-ана коммитті және екі файлдың мәндерін көрсет.",
      "en": "Write the actions for two independent branches from main. In fees change only the fee to 3 and record B. In alerts enable only alerts and record C. Give each parent and both files’ values on each branch."
    },
    "hint": {
      "ru": "После первого коммита явно укажи основу второго ответвления.",
      "kk": "Бірінші коммиттен кейін екінші тармақтың негізін нақты көрсет.",
      "en": "Name the second starting point explicitly after the first commit."
    },
    "solution": "git switch -c fees main → fees.txt: fee=3 → git add fees.txt → git commit -m \"Set fee to 3\" [B] → git switch -c alerts main → alerts.txt: alert=on → git add alerts.txt → git commit -m \"Enable alerts\" [C]",
    "answer": "B(A): fee=3,alert=off; C(A): fee=2,alert=on; main=A",
    "feedback": {
      "ru": "Если у C родитель B, оповещения зависят от комиссии. Проверь, что в alerts комиссия по-прежнему 2. Создание через branch и отдельный switch тоже подходит.",
      "kk": "Егер C коммитінің ата-анасы B болса, хабарландыру комиссияға тәуелді болып қалады. alerts тармағындағы комиссия әлі 2 екеніне көз жеткіз. branch пен switch қадамдарын бөлек қолдануға да болады.",
      "en": "If C has parent B, the alert change now depends on the fee change. Verify that alerts still has fee 2. Separate branch and switch operations work too."
    }
  },
  {
    "id": "T02",
    "src": [
      "L04"
    ],
    "level": "guided",
    "title": {
      "ru": "Два слияния, один новый коммит",
      "kk": "Екі біріктіру, бір жаңа коммит",
      "en": "Two merges, one new commit"
    },
    "model": "A—B (fees: fee=3); A—C (alerts: alert=on); HEAD → main → A; A: fee=2,alert=off",
    "prompt": {
      "ru": "Правки в разных файлах. Сначала включи fees в main перемоткой вперёд, без коммита слияния. Флаг --ff-only гарантирует отсутствие нового коммита. Затем включи alerts, сохранив обе исходные вершины в истории main. Почему на втором шаге --ff-only откажет, а --ff может создать коммит слияния?",
      "kk": "Түзетулер бөлек файлдарда. Алдымен fees тармағын main тармағына fast-forward арқылы, біріктіру коммитінсіз қос. --ff-only жаңа коммиттің жасалмауын қамтамасыз етеді. Содан кейін alerts тармағын қосып, екі бастапқы коммитті main тарихында сақта. Неліктен екінші қадамда --ff-only тоқтайды, ал --ff біріктіру коммитін жасай алады?",
      "en": "The edits are in separate files. First fast-forward main to fees without a merge commit. --ff-only enforces that; --ff also fast-forwards here. Then integrate alerts, retaining both original tips in main’s history. Why would --ff-only refuse the second step while --ff can create a merge commit?"
    },
    "hint": {
      "ru": "Сначала отметь новую позицию main. Достижим ли этот коммит из C по родителям?",
      "kk": "Алдымен main тармағының жаңа орнын белгіле. C-ден ата-аналар бойымен сол коммитке жетуге бола ма?",
      "en": "Mark the new main tip first. Can you reach it by following parents from C?"
    },
    "solution": "git merge --ff-only fees → git merge --ff alerts",
    "answer": "main=A→B→M(B,C); fees=B; alerts=C; fee=3,alert=on",
    "feedback": {
      "ru": "После первого шага main указывает на B. B и C имеют общего родителя A, но B не предок C. Поэтому --ff-only откажет, а --ff допускает M с родителями B и C. В M сохранились обе правки.",
      "kk": "Бірінші қадамнан кейін main B-ге сілтейді. B мен C-нің ортақ ата-анасы A, бірақ B — C-нің ата-тегі емес. Сондықтан --ff-only бас тартады, ал --ff ата-аналары B және C болатын M коммитіне мүмкіндік береді. M-де екі түзету де сақталады.",
      "en": "After step one, main points to B. B and C share parent A, but B is not an ancestor of C. So --ff-only refuses and --ff allows M with parents B and C. M preserves both edits."
    }
  },
  {
    "id": "T03",
    "src": [
      "L05"
    ],
    "level": "debug",
    "title": {
      "ru": "В файле нет маркеров, а ошибка осталась",
      "kk": "Белгілер жоқ, бірақ қате қалды",
      "en": "No markers, still wrong"
    },
    "model": "A: currency=KZT,limit=2 → B(main): currency=KZT,limit=4; A → C(fx): currency=EUR,limit=2; HEAD → main; MERGE_HEAD=C; policy.txt",
    "prompt": {
      "ru": "Начато обычное слияние fx в main. Конфликт в единственной строке. Ученик оставил версию C. Требования: сохранить новую валюту и новый лимит. Напиши итоговую строку и план завершения с проверкой.",
      "kk": "fx тармағын main тармағына біріктіру басталды. Жалғыз жолда қайшылық бар. Оқушы C нұсқасын қалдырды. Жаңа валюта мен жаңа лимиттің екеуі де қажет. Соңғы жолды және тексеріп аяқтау жоспарын жаз.",
      "en": "A regular merge of fx into main is paused on a one-line conflict. A learner kept C. Both the new currency and the new limit are required. Write the final line and a plan to verify and complete the merge."
    },
    "hint": {
      "ru": "Сравни каждую версию с A, а не только с соседней строкой.",
      "kk": "Әр нұсқаны екіншісімен ғана емес, A-мен салыстыр.",
      "en": "Compare each version to A, not just to its neighbour."
    },
    "solution": "policy.txt: currency=EUR,limit=4 → git add policy.txt → git status → [currency=EUR ∧ limit=4] → git merge --continue",
    "answer": "currency=EUR,limit=4; main=M(B,C); fx=C",
    "feedback": {
      "ru": "Версия C теряет лимит 4. Даже после git add можно подготовить ошибочную строку: проверь оба значения. Для начатого слияния после разрешения всех конфликтов подходит и git commit.",
      "kk": "C нұсқасында 4 лимиті жоғалады. git add қате жолды да индекске қоса алады, сондықтан екі мәнді де тексер. Барлық қайшылық шешілсе, басталған біріктіруді git commit арқылы да аяқтауға болады.",
      "en": "C loses the limit of 4. Even git add can stage a wrong line, so verify both values. Once all conflicts are resolved, git commit can also finish a pending merge."
    }
  },
  {
    "id": "T04",
    "src": [
      "L04",
      "L06"
    ],
    "level": "compare",
    "title": {
      "ru": "Две копии одного графа",
      "kk": "Бір сызбаның екі көшірмесі",
      "en": "Two copies of one graph"
    },
    "model": "A—B (main: audit=on); A—C (fee=4)—D (draft: alert=on); A: audit=off,fee=2,alert=off",
    "prompt": {
      "ru": "Возьми две независимые копии схемы. В первой влей draft в main с сохранением развилки. Во второй перенеси личную draft на main и перемотай main до результата. Правки независимы, все применимы. Укажи родителей, обе ветки и итоговые настройки. А если от C уже работает коллега?",
      "kk": "Сызбаның екі тәуелсіз көшірмесін ал. Біріншісінде тармақталуды сақтап, draft тармағын main тармағына біріктір. Екіншісінде жеке draft тармағын main негізіне көшір де, main тармағын нәтижеге дейін жылжыт. Өзгерістер тәуелсіз, бәрі қолданылады. Ата-аналарды, екі тармақты және соңғы баптауларды көрсет. Әріптесің C-ге сүйеніп жұмыс істеп жүрсе ше?",
      "en": "Use two fresh copies. On one, merge draft into main preserving the fork. On the other, rebase private draft onto main and fast-forward main to it. Independent edits all apply. Show the parents, both tips and final settings. What changes if a colleague already relies on C?"
    },
    "hint": {
      "ru": "В каком варианте C остаётся предком main под прежним идентификатором?",
      "kk": "Қай нұсқада C бастапқы идентификаторымен main тарихында қалады?",
      "en": "In which result is the original C still an ancestor of main?"
    },
    "solution": "1: git switch main → git merge --ff draft; 2: git switch draft → git rebase main → git switch main → git merge --ff-only draft",
    "answer": "1: main=M(B,D),draft=D; 2: C′(B),D′(C′),main=draft=D′; audit=on,fee=4,alert=on",
    "feedback": {
      "ru": "Файлы одинаковые, но во втором варианте C′ и D′ имеют новых родителей. При зависимости коллеги сохрани исходные коммиты через слияние и не переписывай общую ветку.",
      "kk": "Файлдар бірдей, бірақ екінші нұсқада C′ пен D′ коммиттерінің ата-аналары басқа. Әріптесің бастапқы коммитке сүйенсе, оларды біріктіру арқылы сақта, ортақ тармақ тарихын қайта жазба.",
      "en": "Files match but C′ and D′ have different parents. If someone relies on C, preserve the original commits through a merge rather than rewriting a shared branch."
    }
  },
  {
    "id": "T05",
    "src": [
      "L07",
      "L08"
    ],
    "level": "debug",
    "title": {
      "ru": "Отказ без конфликта файлов",
      "kk": "Файл қайшылығы жоқ, бірақ жаңарту қабылданбады",
      "en": "Rejection without a file conflict"
    },
    "model": "A—B—L (main); B—R (remote:main); origin/main=B; HEAD → main; L: docs.txt; R: fees.txt",
    "prompt": {
      "ru": "В модели предскажи результат fetch, затем pull с --ff-only. Объясни отказ обычной отправки L вместо R, даже если файлы разные. Составь безопасный план для общей истории, ничего не отправляя.",
      "kk": "Үлгіде алдымен fetch, одан кейін --ff-only параметрімен pull нәтижесін болжа. Файлдар бөлек болса да, R орнына L жіберу неліктен қабылданбайды? Ештеңе жібермей, ортақ тарихты сақтау жоспарын құр.",
      "en": "Predict fetch, then pull with --ff-only. Explain why proposing L in place of R would be refused even though different files changed. Plan a safe integration of shared history without publishing anything."
    },
    "hint": {
      "ru": "Условие fast-forward проверяется по предкам, а не по именам файлов.",
      "kk": "Fast-forward шарты файл атауларына емес, коммиттердің ата-аналарына байланысты.",
      "en": "A fast-forward depends on ancestry, not filenames."
    },
    "solution": "git fetch origin → git pull --ff-only origin main [refused] → git log --oneline --graph --decorate --all → git merge --ff origin/main → [L ∧ R]",
    "answer": "fetch: origin/main=R,main=L; pull: origin/main=R,main=L; merge: main=M(L,R),remote:main=R",
    "feedback": {
      "ru": "R и L разошлись от B. Отказ перемотки не отменяет fetch. Слияние сохраняет обе правки. До настоящей публикации сервер остаётся на R, а право на запись не гарантируется.",
      "kk": "R мен L тармақтары B-ден ажыраған. Алға жылжу қабылданбаса да, fetch нәтижесі сақталады. Біріктіру екі түзетуді де сақтайды. Нақты жариялауға дейін сервер R-де қалады, жазуға рұқсат берілетіні белгісіз.",
      "en": "R and L diverged at B. A refused fast-forward does not undo fetch. Merging preserves both edits. The server stays at R until an actual update, and write access is not assured."
    }
  },
  {
    "id": "T06",
    "src": [
      "L09"
    ],
    "level": "recovery",
    "title": {
      "ru": "Не тот черновик",
      "kk": "Басқа жұмыс нұсқасы",
      "en": "The wrong draft"
    },
    "model": "HEAD → demo → A; A: fee=1,alert=off; index: fee=2,alert=off; work: fee=2,alert=on; fees.txt,alerts.txt",
    "prompt": {
      "ru": "Оба файла отслеживаются. Сохрани черновик с именем split. Позже появился другой черновик. При возврате на чистую demo в списке stash@{0}: other, stash@{1}: split. Восстанови оба изменения с прежним распределением по индексу, сохрани обе записи.",
      "kk": "Екі файл да бақылауда. Өзгерістерді split атауымен уақытша сақта. Кейін басқа жазба қосылды. Таза demo тармағына оралғанда тізімде stash@{0}: other, stash@{1}: split тұр. Индекстегі бастапқы бөліністі сақтап, екі түзетуді де қалпына келтір. Тізімде екі жазба да қалсын.",
      "en": "Both files are tracked. Save a draft named split. Another draft arrives later. On returning to clean demo the list shows stash@{0}: other, stash@{1}: split. Recover both edits with their staging intact and retain both entries."
    },
    "hint": {
      "ru": "Найди запись по имени и проверь её содержимое до применения.",
      "kk": "Қолданар алдында жазбаны атауы бойынша тауып, ішін тексер.",
      "en": "Locate the entry by description and inspect it before applying."
    },
    "solution": "git stash push -m \"split\" → [later] → git stash list → git stash show -p 'stash@{1}' → git stash apply --index 'stash@{1}' → git status",
    "answer": "demo=A; index: fee=2,alert=off; work: fee=2,alert=on; stash: [other,split]",
    "feedback": {
      "ru": "Самая свежая запись здесь чужая по смыслу. Нужна split. Применение без требования восстановить индекс не гарантирует нужное разделение. При конфликте остановись и проверь файлы, не повторяй операцию автоматически.",
      "kk": "Ең жаңа жазба басқа жұмысқа арналған. Қажеттісі — split. Индексті қалпына келтіруді көрсетпесең, түзетулердің бұрынғыдай бөлінуіне кепілдік жоқ. Қайшылық болса, тоқтап, файлдарды тексер. Әрекетті автоматты түрде қайталама.",
      "en": "The newest entry is unrelated. You need split. Applying without requesting index restoration does not guarantee the original staging split. If a conflict appears, stop and inspect rather than retrying automatically."
    }
  },
  {
    "id": "T07",
    "src": [
      "L10"
    ],
    "level": "selective",
    "title": {
      "ru": "Исправление без эксперимента",
      "kk": "Экспериментсіз түзету",
      "en": "A fix without the experiment"
    },
    "model": "A—B (main: audit=on); A—X—Y (lab); X: theme=dark; Y: allowZero=false; A: theme=light,allowZero=true,audit=off",
    "prompt": {
      "ru": "Y меняет только проверку нулевого платежа и не зависит от X. На main перенеси ровно эту правку отдельным коммитом. Нарисуй граф и придумай две проверки, отличающие правильный результат от ошибочного слияния или пропуска Y.",
      "kk": "Y тек нөлдік төлемді тексеруді өзгертеді, X-ке тәуелді емес. Тек осы түзетуді main тармағына бөлек коммитпен көшір. Сызбаны сал да, дұрыс нәтижені артық біріктіруден немесе Y-ді өткізіп жіберуден ажырататын екі тексеру ойлап тап.",
      "en": "Y only changes the zero-payment check and does not depend on X. Bring just that fix to main as a separate commit. Draw the graph and design two checks that distinguish the right result from merging too much or missing Y."
    },
    "hint": {
      "ru": "Проверь и то, что изменилось, и то, что измениться не должно.",
      "kk": "Не өзгергенін де, не өзгермеуі керек екенін де тексер.",
      "en": "Check what must change and what must not."
    },
    "solution": "git switch main → git cherry-pick Y",
    "answer": "main=Y′(B); lab=Y(X); allowZero=false; theme=light; audit=on",
    "feedback": {
      "ru": "Нулевой платёж отклонён, тема остаётся светлой. Слияние всей lab поменяло бы тему. Если Y зависела бы от X, сначала пришлось бы изучить эту зависимость.",
      "kk": "Нөлдік төлем қабылданбайды, ашық тақырып сақталады. lab тармағын түгел біріктірсең, тақырып та өзгерер еді. Y түзетуі X-ке тәуелді болса, алдымен сол тәуелділікті зерттеу керек.",
      "en": "Zero is rejected and the light theme remains. Merging all of lab would change the theme. If Y depended on X, investigate that dependency first."
    }
  },
  {
    "id": "T08",
    "src": [
      "L11"
    ],
    "level": "debug",
    "title": {
      "ru": "Ошибка уже опубликована",
      "kk": "Жарияланған қате",
      "en": "A published mistake"
    },
    "model": "A—B—C (main, remote:main); A: fee=2,alert=off; B: fee=20; C: alert=on; HEAD → main",
    "prompt": {
      "ru": "Исправь только комиссию новым локальным коммитом, сохрани оповещение и всю общую историю. Объясни, почему переместить main назад на A недостаточно. Сравни теоретически, где окажутся файлы и индекс при режимах soft и mixed для A из исходного состояния C.",
      "kk": "Тек комиссияны жаңа жергілікті коммитпен түзет. Хабарландыруды және бүкіл ортақ тарихты сақта. Неліктен main тармағын A-ға жылжыту жеткіліксіз? Бастапқы C күйінен A-ға soft және mixed режимдерін таңдаса, файлдар мен индекс қандай болатынын теория жүзінде салыстыр.",
      "en": "Correct just the fee with a new local commit, preserving the alert and all shared history. Explain why moving main back to A is insufficient. Compare file and index states for hypothetical soft and mixed resets to A from the original C."
    },
    "hint": {
      "ru": "Три слоя: указатель, индекс, файлы. Какая операция оставит C предком новой вершины?",
      "kk": "Үш қабат бар: сілтеме, индекс және файлдар. Қай әрекеттен кейін C жаңа соңғы коммиттің тарихында қалады?",
      "en": "Separate the pointer, index and files. Which operation keeps C in the new tip’s ancestry?"
    },
    "solution": "git revert B → [fee=2 ∧ alert=on]",
    "answer": "main=R(C); remote:main=C; fee=2,alert=on; soft: (main=A,index=C,work=C); mixed: (main=A,index=A,work=C)",
    "feedback": {
      "ru": "Оба гипотетических reset убрали бы B и C из истории, видимой от main, без обратного коммита. Содержимое рабочих файлов осталось бы как в C. Верная коррекция сохраняет родителей и меняет только комиссию.",
      "kk": "Екі reset нұсқасында да B мен C main тарихынан көрінбей қалар еді, кері коммит жасалмайды. Жұмыс файлдары C күйін сақтайды. Дұрыс түзету тарихты сақтап, тек комиссияны өзгертеді.",
      "en": "Both hypothetical resets would move B and C out of main’s ancestry without adding an inverse commit. Work files would still match C. The right correction preserves history and changes only the fee."
    }
  },
  {
    "id": "T09",
    "src": [
      "L01",
      "L02",
      "L03",
      "L04",
      "L05",
      "L06",
      "L07",
      "L08",
      "L09",
      "L10",
      "L11"
    ],
    "level": "independent",
    "title": {
      "ru": "Банк готовит выпуск",
      "kk": "Банк жаңа нұсқа дайындауда",
      "en": "Bank release rehearsal"
    },
    "model": "A—B—C (main, remote:main); C—D (limits); C—E (alerts); C—X—Y (lab); HEAD → main; A: fee=2,audit=off; B: fee=9; C: audit=on",
    "fixtures": "C: policy.txt [limit=5,alert=off], theme=light, allowZero=true, notes.txt=\"\"; stash=[]; D: [limit=7,alert=off]; E: [limit=5,alert=on]; X: theme=dark; Y: allowZero=false; work: notes.txt=review",
    "prompt": {
      "ru": "В общей истории B — ошибка. Все правки в разных файлах, кроме единственной строки policy.txt в D и E. Y независима от X. В notes.txt есть только локальный неподготовленный черновик отслеживаемого файла. Самостоятельно опиши действия, нарисуй граф и предложи проверки. Сохрани B и C в истории. Включи D и E как предков, возьми только исправление Y из lab, верни прежнюю комиссию. Восстанови черновик вне коммитов и оставь его временную копию. Не публикуй.",
      "kk": "Ортақ тарихтағы B — қате. D мен E өзгертетін policy.txt файлының жалғыз жолынан басқа өзгерістер бөлек файлдарда. Y түзетуі X-ке тәуелсіз. Бақылаудағы notes.txt файлында индекске қосылмаған жергілікті жұмыс бар. Қадамдарды өзің жазып, сызба сал және тексерулер ұсын. Тарихта B мен C сақталсын. D мен E тарихқа кірсін. lab тармағынан тек Y түзетуін ал, бұрынғы комиссияны қайтар. Аяқталмаған жұмысты коммитке қоспай қайтарып, уақытша көшірмесін де сақта. Ештеңе жариялама.",
      "en": "Shared commit B is a mistake. All edits touch different files except D and E, which modify the sole line of policy.txt. Y is independent of X. Tracked notes.txt has only an unstaged local draft. Write your own actions, graph and checks. Retain B and C in history, include D and E as ancestors, take only fix Y from lab and restore the old fee. Recover the draft outside the commits and keep its saved copy. Do not publish."
    },
    "solution": "git status → git stash push -m \"review\" → git merge --ff-only limits → git merge --ff alerts → policy.txt: limit=7,alert=on → git add policy.txt → [limit=7 ∧ alert=on] → git merge --continue [M] → git cherry-pick Y [F] → git revert B [R] → [verify] → git stash list → git stash show -p 'stash@{0}' → git stash apply 'stash@{0}' → git status",
    "answer": "M(D,E); F(M); R(F); main=R; remote:main=C; fee=2,audit=on,limit=7,alert=on,theme=light,allowZero=false; notes.txt=review [unstaged]; stash=[review]",
    "feedback": {
      "ru": "Проверь, что в истории main видны B, C, D, E, но нет X и исходного Y. Платёж 0 отклоняется, оформление не изменилось, комиссия 2, аудит включён. Лимит 7 и оповещения проверяй вместе. Черновик виден в рабочем файле и во временной записи, но не попал в выпуск. Другой порядок верен, если соблюдены все эти условия.",
      "kk": "main тарихында B, C, D, E барын, X пен бастапқы Y жоқ екенін тексер. Нөлдік төлем қабылданбайды, безендіру өзгермеді, комиссия 2, аудит қосулы. 7 лимиті мен хабарландыруды бірге тексер. Аяқталмаған жұмыс файлда және уақытша жазбада бар, бірақ шығарылымға кірмеген. Осы шарттардың бәрін орындайтын өзге реттілік те дұрыс.",
      "en": "Check that B, C, D and E are ancestors of main but X and original Y are not. Zero is rejected, styling unchanged, fee 2 and auditing enabled. Test limit 7 and alerts together. The draft is in the work file and saved entry but not in the release. Another order is correct if it satisfies every condition."
    }
  }
];
