// Original Module 19 text. Commands and diagrams are inert, authored examples only.
export const checkpointPacket=[
  {
    "id": "Q01",
    "src": [
      "L01"
    ],
    "prompt": {
      "ru": "У двух коммитов один снимок файлов. Может ли у них быть разный идентификатор?",
      "kk": "Екі коммиттегі файлдар бірдей. Олардың идентификаторлары әртүрлі болуы мүмкін бе?",
      "en": "Two commits have identical file snapshots. Can their IDs differ?"
    },
    "key": "Q01.b",
    "why": {
      "ru": "Идентификатор зависит от содержимого объекта коммита, включая ссылки на родителей. Имя ветки не часть этого объекта.",
      "kk": "Идентификатор коммит нысанының мазмұнына, соның ішінде ата-аналарына сілтемелерге тәуелді. Тармақ атауы ол нысанға кірмейді.",
      "en": "The ID depends on the commit object, including parent references. A branch name is not part of that object."
    },
    "choices": [
      {
        "id": "Q01.a",
        "text": {
          "ru": "Нет, важны только файлы.",
          "kk": "Жоқ, тек файлдар маңызды.",
          "en": "No, only files count."
        }
      },
      {
        "id": "Q01.b",
        "text": {
          "ru": "Да, например из-за разных родителей.",
          "kk": "Иә, мысалы ата-аналары әртүрлі болса.",
          "en": "Yes, for instance if their parents differ."
        }
      },
      {
        "id": "Q01.c",
        "text": {
          "ru": "Только при смене названия ветки.",
          "kk": "Тек тармақ атауы өзгерсе.",
          "en": "Only when the branch is renamed."
        }
      }
    ]
  },
  {
    "id": "Q02",
    "src": [
      "L02"
    ],
    "prompt": {
      "ru": "HEAD указывает прямо на коммит D, созданный без ветки. Как закрепить D именем и сразу работать в этой ветке? Имя save свободно.",
      "kk": "HEAD тармақсыз жасалған D коммитін тікелей көрсетеді. D-ге атау беріп, сол тармақта бірден жұмысты қалай бастайсың? save атауы бос.",
      "en": "HEAD points directly to D, made while detached. How do you name D and immediately work on that branch? The name save is free."
    },
    "key": "Q02.a",
    "why": {
      "ru": "Вариант с branch создаст имя, но оставит HEAD отсоединённым. switch -c и создаёт ветку на D, и выбирает её.",
      "kk": "branch атау жасайды, бірақ HEAD тармаққа қосылмайды. switch -c D-де жаңа тармақ құрып, бірден оған ауысады.",
      "en": "branch creates the name but leaves HEAD detached. switch -c both creates the branch at D and selects it."
    },
    "choices": [
      {
        "id": "Q02.a",
        "text": {
          "ru": "git switch -c save",
          "kk": "git switch -c save",
          "en": "git switch -c save"
        }
      },
      {
        "id": "Q02.b",
        "text": {
          "ru": "git switch main",
          "kk": "git switch main",
          "en": "git switch main"
        }
      },
      {
        "id": "Q02.c",
        "text": {
          "ru": "git branch save",
          "kk": "git branch save",
          "en": "git branch save"
        }
      }
    ]
  },
  {
    "id": "Q03",
    "src": [
      "L03"
    ],
    "prompt": {
      "ru": "Проверь совет: «Для перехода на ветку передай checkout путь к изменённому файлу». Что не так?",
      "kk": "«Тармаққа ауысу үшін checkout командасына өзгерген файлдың жолын бер» деген кеңестің қатесі неде?",
      "en": "What is wrong with “To switch branches, give checkout the path of a modified file”?"
    },
    "key": "Q03.c",
    "why": {
      "ru": "Для существующей локальной ветки укажи её имя в switch. В старых инструкциях checkout с именем ветки тоже используется для переключения, но путь означает другую операцию.",
      "kk": "Бар жергілікті тармақты таңдау үшін switch командасына оның атауын бер. Бұрынғы нұсқауларда checkout та тармақ атауымен қолданылады, ал файл жолы басқа әрекетке жатады.",
      "en": "Give switch an existing local branch name. Older instructions use checkout with a branch name too; the path form is a different operation."
    },
    "choices": [
      {
        "id": "Q03.a",
        "text": {
          "ru": "checkout никогда не меняет файлы.",
          "kk": "checkout файлдарды ешқашан өзгертпейді.",
          "en": "checkout never changes files."
        }
      },
      {
        "id": "Q03.b",
        "text": {
          "ru": "Путь создаст ветку с именем файла.",
          "kk": "Файл жолы сол атпен тармақ жасайды.",
          "en": "The path creates a branch named after the file."
        }
      },
      {
        "id": "Q03.c",
        "text": {
          "ru": "Форма с путём может заменить содержимое файла без переключения.",
          "kk": "Файл жолы көрсетілген түрі тармақ ауыстырмай, файл мазмұнын ауыстыруы мүмкін.",
          "en": "The path form can replace file contents without switching."
        }
      }
    ]
  },
  {
    "id": "Q04",
    "src": [
      "L04"
    ],
    "prompt": {
      "ru": "A—B—C, main=A, fixes=C. На main выполнено успешное git merge --ff-only fixes. Сколько создано новых коммитов?",
      "kk": "A—B—C, main=A, fixes=C. main тармағында git merge --ff-only fixes сәтті орындалды. Неше жаңа коммит жасалды?",
      "en": "A—B—C, main=A, fixes=C. On main, git merge --ff-only fixes succeeded. How many new commits were created?"
    },
    "key": "Q04.b",
    "why": {
      "ru": "B и C уже существовали. Переместилась ссылка main с A на C.",
      "kk": "B және C бұрыннан бар еді. main сілтемесі A-дан C-ге жылжыды.",
      "en": "B and C already existed. Only main advanced from A to C."
    },
    "choices": [
      {
        "id": "Q04.a",
        "text": {
          "ru": "2",
          "kk": "2",
          "en": "2"
        }
      },
      {
        "id": "Q04.b",
        "text": {
          "ru": "0",
          "kk": "0",
          "en": "0"
        }
      },
      {
        "id": "Q04.c",
        "text": {
          "ru": "1",
          "kk": "1",
          "en": "1"
        }
      }
    ]
  },
  {
    "id": "Q05",
    "src": [
      "L04"
    ],
    "prompt": {
      "ru": "Ветки x=B и y=C разошлись от A. Стоя на y, успешно выполнили git merge --ff x. Какой результат?",
      "kk": "x=B және y=C тармақтары A-дан ажырады. y тармағында git merge --ff x сәтті аяқталды. Нәтиже қандай?",
      "en": "x=B and y=C diverged from A. While on y, git merge --ff x succeeded. What results?"
    },
    "key": "Q05.c",
    "why": {
      "ru": "Получатель — текущая y. Первый родитель слияния её прежняя вершина C, второй — B. Аргумент x не перемещается.",
      "kk": "Қабылдаушы — ағымдағы y. Бірінші ата-ана оның бұрынғы соңғы коммиті C, екіншісі B. x сілтемесі өзгермейді.",
      "en": "Current branch y receives the result. Its old tip C is first parent, then B. The argument branch x does not move."
    },
    "choices": [
      {
        "id": "Q05.a",
        "text": {
          "ru": "x=M(B,C); y=C",
          "kk": "x=M(B,C); y=C",
          "en": "x=M(B,C); y=C"
        }
      },
      {
        "id": "Q05.b",
        "text": {
          "ru": "x=B; y=B",
          "kk": "x=B; y=B",
          "en": "x=B; y=B"
        }
      },
      {
        "id": "Q05.c",
        "text": {
          "ru": "x=B; y=M(C,B)",
          "kk": "x=B; y=M(C,B)",
          "en": "x=B; y=M(C,B)"
        }
      }
    ]
  },
  {
    "id": "Q06",
    "src": [
      "L05"
    ],
    "prompt": {
      "ru": "В конфликте при слиянии надо было сохранить две правки. Маркеры убрали, git status сообщает, что конфликтов нет, но сохранили только одну правку. Что делать до завершения слияния?",
      "kk": "Біріктіру қайшылығында екі түзету де сақталуы керек еді. Белгілер алынды, git status қайшылық жоқ дейді, бірақ бір түзету ғана қалды. Біріктіру аяқталмай тұрып не істеу керек?",
      "en": "Two edits were required in a merge conflict. Markers are gone and git status reports no conflicts, but only one edit survived. What should happen before finishing?"
    },
    "key": "Q06.a",
    "why": {
      "ru": "Статус описывает состояние индекса, не смысл строк. После новой правки индекс снова нужно обновить. Продолжать надо слияние, а не rebase.",
      "kk": "Күй жолдардың мағынасын емес, индекс күйін көрсетеді. Түзетуден соң индексті қайта жаңарту қажет. rebase емес, біріктіруді жалғастыру керек.",
      "en": "Status describes index state, not semantics. Stage the new edit too. The operation in progress is merge, not rebase."
    },
    "choices": [
      {
        "id": "Q06.a",
        "text": {
          "ru": "Исправить файл, заново подготовить и проверить обе правки.",
          "kk": "Файлды түзетіп, индекске қайта қосу және екі өзгерісті де тексеру.",
          "en": "Fix the file, stage it again and verify both edits."
        }
      },
      {
        "id": "Q06.b",
        "text": {
          "ru": "Завершить, потому что статус верный.",
          "kk": "Күй дұрыс болғандықтан, аяқтау.",
          "en": "Finish because status looks good."
        }
      },
      {
        "id": "Q06.c",
        "text": {
          "ru": "Выполнить rebase --continue.",
          "kk": "rebase --continue орындау.",
          "en": "Use rebase --continue."
        }
      }
    ]
  },
  {
    "id": "Q07",
    "src": [
      "L06"
    ],
    "prompt": {
      "ru": "Коллега продолжает работу от опубликованного C. Что сохраняет исходный C в истории при объединении разошедшихся веток?",
      "kk": "Әріптес жарияланған C-ге сүйеніп жұмыс істеп жүр. Ажыраған тармақтарды қосқанда қай тәсіл бастапқы C-ні тарихта сақтайды?",
      "en": "A teammate builds on published C. Which integration of divergent branches keeps original C in the combined history?"
    },
    "key": "Q07.b",
    "why": {
      "ru": "Новая копия с другим родителем не тот же коммит. Слияние оставляет обе исходные линии доступными по родителям.",
      "kk": "Басқа ата-анасы бар көшірме бастапқы коммиттің өзі емес. Біріктіргенде ата-аналар арқылы екі бастапқы тарихқа да жетуге болады.",
      "en": "A copy with a different parent is not C. A merge keeps both original lines reachable via parent edges."
    },
    "choices": [
      {
        "id": "Q07.a",
        "text": {
          "ru": "Перенос C на нового родителя вместо исходного C.",
          "kk": "C орнына оны басқа ата-анаға көшіру.",
          "en": "Replacing C by a replay on a different parent."
        }
      },
      {
        "id": "Q07.b",
        "text": {
          "ru": "Слияние обеих вершин без переписывания.",
          "kk": "Екі тармақты тарихты қайта жазбай біріктіру.",
          "en": "Merging the two tips without rewriting."
        }
      },
      {
        "id": "Q07.c",
        "text": {
          "ru": "Копирование одной правки C на другую основу.",
          "kk": "C түзетуін ғана басқа негізге көшіру.",
          "en": "Copying just C’s patch onto a different base."
        }
      }
    ]
  },
  {
    "id": "Q08",
    "src": [
      "L07"
    ],
    "prompt": {
      "ru": "После успешного fetch сервер сдвинул main ещё раз. Что показывает локальная origin/main до следующего обмена?",
      "kk": "Сәтті fetch аяқталған соң сервер main тармағын тағы жылжытты. Келесі дерек алмасуға дейін жергілікті origin/main нені көрсетеді?",
      "en": "After a successful fetch the server advances main again. What does local origin/main show before the next exchange?"
    },
    "key": "Q08.c",
    "why": {
      "ru": "Это локальная ссылка, обновляемая при обмене, а не постоянно открытое соединение с сервером.",
      "kk": "Бұл сервермен тұрақты байланыс емес, дерек алмасқанда жаңаратын жергілікті сілтеме.",
      "en": "It is a local ref updated during exchanges, not a live connection."
    },
    "choices": [
      {
        "id": "Q08.a",
        "text": {
          "ru": "Всегда актуальную вершину сервера.",
          "kk": "Әрдайым сервердің ең жаңа коммитін.",
          "en": "Always the live server tip."
        }
      },
      {
        "id": "Q08.b",
        "text": {
          "ru": "Обязательно то же, что HEAD.",
          "kk": "Міндетті түрде HEAD көрсеткенді.",
          "en": "Necessarily the same commit as HEAD."
        }
      },
      {
        "id": "Q08.c",
        "text": {
          "ru": "Последнюю известную локально вершину ветки сервера.",
          "kk": "Сервер тармағының жергілікті жерде соңғы белгілі коммитін.",
          "en": "The last locally known tip of the server branch."
        }
      }
    ]
  },
  {
    "id": "Q09",
    "src": [
      "L07",
      "L08"
    ],
    "prompt": {
      "ru": "B и C — разные прямые потомки A. HEAD указывает через локальную main на B, а серверная main указывает на C. Получение данных прошло успешно. Что верно для pull с --ff-only и обычного предложения заменить C на B?",
      "kk": "B мен C — A-ның екі бөлек тікелей ұрпағы. HEAD жергілікті main арқылы B-ге сілтейді, ал сервердегі main C-ге сілтейді. Дерек сәтті алынды. --ff-only параметрі бар pull және C орнына B ұсыну туралы қай тұжырым дұрыс?",
      "en": "B and C are different direct children of A. HEAD refers to local main at B, and server main points to C. Fetching succeeded. Which statement is true for pull with --ff-only and a normal proposal to replace C with B?"
    },
    "key": "Q09.a",
    "why": {
      "ru": "B не предок C, а C не предок B. Получение данных не меняет этого: --ff-only не сдвинет локальную main к C, а обычное предложение сдвинуть серверную main с C на B сервер отклонит.",
      "kk": "B — C-нің ата-тегі емес, C де B-нің ата-тегі емес. Дерек алу мұны өзгертпейді: --ff-only жергілікті main тармағын C-ге жылжытпайды, сервер де main тармағын C-ден B-ге жылжыту туралы әдеттегі ұсынысты қабылдамайды.",
      "en": "B is not an ancestor of C, and C is not an ancestor of B. Fetching does not change that. --ff-only will not advance local main to C, and a normal proposal to move server main from C to B will be refused."
    },
    "choices": [
      {
        "id": "Q09.a",
        "text": {
          "ru": "Обе перемотки невозможны: ни одна вершина не предок другой.",
          "kk": "Екі бағытта да алға жылжу мүмкін емес: біреуі екіншісінің тарихында жоқ.",
          "en": "Neither direction is a fast-forward: neither tip is an ancestor of the other."
        }
      },
      {
        "id": "Q09.b",
        "text": {
          "ru": "Разные файлы гарантируют успех обоих действий.",
          "kk": "Бөлек файлдар екі әрекетті де сәтті етеді.",
          "en": "Different files guarantee both operations succeed."
        }
      },
      {
        "id": "Q09.c",
        "text": {
          "ru": "--ff-only автоматически создаст слияние с двумя родителями.",
          "kk": "--ff-only автоматты түрде екі ата-анасы бар коммит жасайды.",
          "en": "--ff-only automatically creates a two-parent merge."
        }
      }
    ],
    "diagram": "A──B   HEAD → main → B\n ╲\n  └─C  remote:main → C"
  },
  {
    "id": "Q10",
    "src": [
      "L09"
    ],
    "prompt": {
      "ru": "Изменён отслеживаемый файл; добавлены новый неигнорируемый файл и игнорируемый кэш. Два новых файла ни разу не добавляли в индекс. Что сохранит обычный stash без дополнительных параметров?",
      "kk": "Бақыланатын файл өзгерді. Жаңа файлды елемеу ережесі қамтымайды, ал жаңа кэшті қамтиды. Жаңа файлдар индекске қосылған жоқ. Қосымша параметрсіз кәдімгі stash нені сақтайды?",
      "en": "There is a modified tracked file, a new untracked file that is not ignored, and a new ignored cache file. Neither new file has been staged. What does ordinary stash save with no extra flags?"
    },
    "key": "Q10.b",
    "why": {
      "ru": "Обычный stash сохраняет правку отслеживаемого файла. С -u в запись попал бы ещё новый неигнорируемый файл, но игнорируемый кэш всё равно остался бы вне записи.",
      "kk": "Әдеттегі stash бақыланатын файлдағы өзгерісті сақтайды. -u қолданылса, еленетін жаңа файл да жазбаға кірер еді, бірақ еленбейтін кэш жазбадан тыс қалар еді.",
      "en": "Ordinary stash saves the tracked edit. With -u it would also save the new non-ignored file, but the ignored cache would still stay out."
    },
    "choices": [
      {
        "id": "Q10.a",
        "text": {
          "ru": "Изменения во всех трёх файлах.",
          "kk": "Үш файлдағы өзгерістердің бәрін.",
          "en": "Changes in all three files."
        }
      },
      {
        "id": "Q10.b",
        "text": {
          "ru": "Только изменение отслеживаемого файла.",
          "kk": "Тек бақылаудағы файлдың өзгерісін.",
          "en": "Only the tracked file change."
        }
      },
      {
        "id": "Q10.c",
        "text": {
          "ru": "Только два новых файла.",
          "kk": "Тек екі жаңа файлды.",
          "en": "Only the two new files."
        }
      }
    ]
  },
  {
    "id": "Q11",
    "src": [
      "L10"
    ],
    "prompt": {
      "ru": "У коммита Y родитель X. На другой ветке успешно применили только Y через cherry-pick. Почему проверка всё равно нужна?",
      "kk": "Y коммитінің ата-анасы X. Басқа тармаққа cherry-pick арқылы тек Y сәтті көшірілді. Неліктен тексеру әлі де қажет?",
      "en": "Y has parent X. Only Y was successfully cherry-picked onto another branch. Why are tests still needed?"
    },
    "key": "Q11.c",
    "why": {
      "ru": "Успех применения означает, что правку удалось перенести. Это не проверка зависимостей программы.",
      "kk": "Өзгерісті сәтті көшіру бағдарламаның тәуелділіктерін тексермейді.",
      "en": "Successfully applying a patch does not validate program dependencies."
    },
    "choices": [
      {
        "id": "Q11.a",
        "text": {
          "ru": "Git всегда переносит X тоже.",
          "kk": "Git X-ті де әрқашан көшіреді.",
          "en": "Git always brings X too."
        }
      },
      {
        "id": "Q11.b",
        "text": {
          "ru": "Все имена веток меняются.",
          "kk": "Барлық тармақ атаулары өзгереді.",
          "en": "All branches get renamed."
        }
      },
      {
        "id": "Q11.c",
        "text": {
          "ru": "Правка Y может зависеть от функциональности X, которой нет в целевой ветке.",
          "kk": "Y түзетуіне қабылдаушы тармақта жоқ X мүмкіндігі қажет болуы мүмкін.",
          "en": "Y can depend on behaviour introduced by X that the target lacks."
        }
      }
    ]
  },
  {
    "id": "Q12",
    "src": [
      "L11"
    ],
    "prompt": {
      "ru": "На общей ветке после ошибочного B добавили независимый полезный C. Как убрать эффект B, оставив оба коммита в истории и эффект C на месте?",
      "kk": "Ортақ тармақта қате B коммитінен кейін оған тәуелсіз пайдалы C қосылды. Екі коммитті де тарихта және C нәтижесін сақтап, B әсерін қалай қайтарасың?",
      "en": "An independent useful C follows faulty B on a shared branch. How do you undo B’s effect while retaining both commits and C’s effect?"
    },
    "key": "Q12.a",
    "why": {
      "ru": "Обратная правка для B добавляется после C. Перемещение ветки назад не создаст такой правки, а отмена C затронет нужный результат.",
      "kk": "B-ге кері түзету C-ден кейін қосылады. Тармақты артқа жылжыту кері түзету жасамайды. C-ні қайтару қажетті нәтижені бұзады.",
      "en": "Reverting B appends an inverse change after C. Moving the branch back adds no correction, and reverting C would undo the desired change."
    },
    "choices": [
      {
        "id": "Q12.a",
        "text": {
          "ru": "Создать обратный коммит для B.",
          "kk": "B өзгерісін кері қайтаратын жаңа коммит жасау.",
          "en": "Add a revert of B."
        }
      },
      {
        "id": "Q12.b",
        "text": {
          "ru": "Переместить ветку на родителя B.",
          "kk": "Тармақты B коммитінің ата-анасына жылжыту.",
          "en": "Move the branch to B’s parent."
        }
      },
      {
        "id": "Q12.c",
        "text": {
          "ru": "Создать обратный коммит для C.",
          "kk": "C өзгерісін кері қайтаратын коммит жасау.",
          "en": "Add a revert of C."
        }
      }
    ]
  }
];
