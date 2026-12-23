// Fictional snapshots only. Values are data, never commands or external IDs.
export const t=s=>{
 const [ru,kk=ru,en=ru]=s.split(' | ');
 return {ru,kk,en};
};
export const teamworkSources=[
 {id:'tw-source-flow',title:t('GitHub Flow'),url:'https://docs.github.com/ru/get-started/using-github/github-flow',relevance:t('Короткие ветки и цикл PR. | Қысқа мерзімді тармақтар мен PR айналымы. | Short-lived branches and the PR cycle.')},
 {id:'tw-source-progit',title:t('Pro Git · 2nd ed.'),url:'https://git-scm.com/book/ru/v2',relevance:t('Коммиты, удалённые ссылки и работа в команде. | Коммиттер, қашықтағы сілтемелер және топпен жұмыс. | Commits, remote-tracking references and working in a team.')},
 {id:'tw-source-gitflow',title:t('Vincent Driessen · A successful Git branching model'),url:'https://nvie.com/posts/a-successful-git-branching-model/',relevance:t('Исходная схема, hotfix при активном выпуске и оговорка 2020 года. | Бастапқы үлгі, белсенді шығарылым кезіндегі hotfix және 2020 жылғы ескерту. | The original model, the active-release hotfix rule and the 2020 caveat.')},
 {id:'tw-source-review',title:t('Ревью PR | PR-ды тексеру | Requesting PR reviews'),url:'https://docs.github.com/en/pull-requests/how-tos/create-pull-requests/requesting-a-pull-request-review',relevance:t('Как попросить обычную или повторную проверку. | Алғашқы немесе қайта тексеруді сұрау. | Requesting a review or re-review.')},
 {id:'tw-source-verdicts',title:t('Решения проверяющего | Тексеруші шешімдері | Review verdicts'),url:'https://docs.github.com/en/pull-requests/reference/pull-request-reviews',relevance:t('Comment, Approve и Request changes. | Comment, Approve және Request changes. | Comment, Approve and Request changes.')},
 {id:'tw-source-pr',title:t('Pull requests и Draft | Pull request және Draft | Pull requests and Draft'),url:'https://docs.github.com/en/pull-requests/reference/pull-requests',relevance:t('Что предлагает PR и зачем нужен черновик. | PR нені ұсынады және Draft не үшін керек? | What a PR proposes and why a draft helps.')},
 {id:'tw-source-issues',title:t('Issues | Issues | Issues'),url:'https://docs.github.com/en/issues/tracking-your-work-with-issues/learning-about-issues/about-issues',relevance:t('Задачи и обсуждения в репозитории. | Репозиторийдегі тапсырмалар мен талқылаулар. | Tasks and discussions in a repository.')},
 {id:'tw-source-linking',title:t('Ссылка PR на Issue | PR-ды Issue тапсырмасымен байланыстыру | Linking a PR to an issue'),url:'https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/linking-a-pull-request-to-an-issue',relevance:t('Где работает Closes #44 в описании PR. | PR сипаттамасындағы Closes #44 қайда жұмыс істейді? | When Closes #44 works in a PR description.')},
 {id:'tw-source-readme',title:t('О README | README туралы | About READMEs'),url:'https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes',relevance:t('Назначение README и инструкция по запуску. | README мақсаты және іске қосу нұсқаулығы. | README purpose and setup guidance.')},
 {id:'tw-source-conflicts',title:t('Pro Git: ветвление и конфликты | Pro Git: тармақтар мен қайшылықтар | Pro Git: Branching and conflicts'),url:'https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging',relevance:t('Остановка слияния и завершение после проверки. | Біріктірудің тоқтауы және тексерістен кейін аяқтау. | How a merge pauses and how to finish it after checking.')},
 {id:'tw-source-rebase',title:t('Pro Git: rebase | Pro Git: rebase | Pro Git: Rebasing'),url:'https://git-scm.com/book/en/v2/Git-Branching-Rebasing',relevance:t('Почему нельзя молча переписывать общую историю. | Ортақ тарихты неге келісімсіз қайта жазбау керек? | Why not to rewrite shared history without coordination.')},
 {id:'tw-source-fetch',title:t('Git: git fetch'),url:'https://git-scm.com/docs/git-fetch#_configured_remote_tracking_branches',relevance:t('Как fetch обновляет настроенные ссылки origin. | Fetch бапталған origin сілтемелерін қалай жаңартады. | How fetch updates configured remote-tracking refs.')},
 {id:'tw-source-fast-forward',title:t('Git: git merge'),url:'https://git-scm.com/docs/git-merge',relevance:t('Быстрое продвижение и режим --ff-only. | Жылдам алға жылжу және --ff-only. | Fast-forward and --ff-only behavior.')},
 {id:'tw-source-protection',title:t('Защищённые ветки | Қорғалған тармақтар | Protected branches'),url:'https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches',relevance:t('Обязательные проверки и политика актуальности одобрений. | Міндетті тексерулер және мақұлдаудың өзекті болуы. | Required checks and stale approval settings.')},
 {id:'tw-source-merges',title:t('Стратегии слияния PR | PR біріктіру тәсілдері | PR merge methods'),url:'https://docs.github.com/en/pull-requests/reference/pull-request-merges',relevance:t('Merge commit, squash и повторное использование ветки. | Merge commit, squash және тармақты қайта пайдалану. | Merge commits, squash and branch reuse.')},
];
export const teamworkTaskIds=[
 'tw-customers','tw-accounts','tw-transfers','tw-report','tw-readme-review','tw-header-conflict','tw-hotfix',
];
export const bankPolicy='В учебном банке одна действующая версия. Основная ветка по умолчанию — `main`. Команда выбрала GitHub Flow. Для слияния нужны актуальная база, готовый PR без конфликтов и нерешённых замечаний, успешные проверки и одобрение последней версии другим участником. Сопровождающий выбирает Squash and merge. Это договорённость команды, а не правила любого репозитория. | Оқу банкінде бір ғана нұсқа қолданылады. Әдепкі негізгі тармақ — `main`. Команда GitHub Flow үлгісін таңдады. Біріктіру үшін PR негізгі тармақтағы соңғы өзгерістерді қамтуы, тексеруге дайын болуы және онда қайшылықтар мен шешілмеген ескертулер болмауы керек. Тексерулер сәтті өтіп, соңғы нұсқаны басқа қатысушы мақұлдауы қажет. Жобаға жауапты маман Squash and merge тәсілін таңдайды. Бұл барлық репозиторийге ортақ ереже емес, осы команданың келісімі. | The practice bank runs one version. Its default branch is `main`. The team uses GitHub Flow. Merging requires an up-to-date base, a ready PR with no conflicts or unresolved comments, passing checks and approval of the latest revision by another team member. The maintainer uses Squash and merge. These are this team’s rules, not universal requirements.';
export const ledger=[
 ['t1','2026-05-01','completed',40],
 ['t2','2026-05-02','cancelled',10],
 ['t3','2026-06-01','completed',7],
];
export const teamworkFixture={name:'training_transfers',columns:['id','date','status','KZT'],rows:ledger};
export const transferCases=[
 {from:11,to:22,amount:20,start:[100,30],expected:[80,50]},
 {from:11,to:22,amount:101,start:[100,30],expected:[100,30],faulty:[100,131]},
];
export const reportExamples=[{month:'2026-05',total:40},{month:'2026-06',total:7},{month:'2026-07',total:0}];
export const graphs={
 squash:{A:[],B:['A'],C:['B'],D:['C'],S:['B']},
 merge:{A:[],B:['A'],C:['B'],D:['C'],M:['B','D']},
};
export const reviewExample={
 base:'main@S42',head:'feature/account-transfer',pr:'training-pr-43',
 revisions:[
  {id:'T1',checks:'failed',approval:false},
  {id:'T2',checks:'passed',approval:true},
  {id:'T3',checks:'pending',approval:false},
 ],
};
export const hotfixExample={start:'main@1.9.0',targets:['main','release/2.0'],noRelease:'develop',tagAt:'main@1.9.1'};
