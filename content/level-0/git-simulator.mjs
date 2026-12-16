// Guided Git sandbox. The saved document contains only accepted action IDs.
// Rebuild all snapshots locally; no command, URL or file is executed or opened.
const tr=(ru,kk,en)=>({ru,kk,en});
const local=lang=>v=>v?.[lang]??v?.ru??'';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const lab=(n,title,route)=>({id:'git-lab-'+n,title,steps:route.split(' ')});
export const gitActivities=[
  lab(1,tr('Новый репозиторий','Жаңа репозиторий','New repository'),'init create status'),
  lab(2,tr('Первый снимок','Алғашқы нұсқа','First snapshot'),'add commit log'),
  lab(3,tr('Две версии файла','Файлдың екі нұсқасы','Two versions of a file'),'edit diff add cached commit'),
  lab(4,tr('Без результатов сборки','Құрастыру нәтижесін қоспау','Ignore build output'),'build ignore stage-ignore commit'),
  lab(5,tr('Отдельная ветка','Бөлек тармақ','A separate branch'),'branch feature add commit main'),
  lab(6,tr('Встречные правки','Қайшы өзгерістер','Diverging edits'),'local add commit merge'),
  lab(7,tr('Разрешение конфликта','Қайшылықты шешу','Resolve a conflict'),'both add commit log'),
  lab(8,tr('Вторая копия','Екінші көшірме','A second copy'),'remote push clone pull')
];
const steps=gitActivities.flatMap(a=>a.steps);
const file='README.md', ignore='.gitignore';
const edits={
  create:'# Bank',edit:'# Banking App',feature:'# Banking App · JDK required',
  local:'# Banking App · Java 21',both:'# Banking App · Java 21 · JDK required'
};
const labels={
  init:'git init -b main',status:'git status --short',add:'git add README.md',
  log:'git log --oneline --graph',diff:'git diff',cached:'git diff --cached',
  'stage-ignore':'git add .gitignore',branch:'git switch -c docs',main:'git switch main',
  merge:'git merge docs',remote:'git remote add origin ../bank.git',
  push:'git push -u origin main',clone:'git clone -b main ../bank.git ../review',
  pull:'git -C ../review pull --ff-only',build:'../build/Main.class → Main.class',
  ignore:'.gitignore → *.class',ours:edits.local,theirs:edits.feature
};
const messages=['Start the README','Name the app','Ignore Java build output','Document JDK requirement','Specify Java 21','Merge docs and keep both requirements'];
const goals={
 init:tr('Начни локальную историю в новой папке. Главная ветка должна называться main.','Жаңа бумада жергілікті тарихты баста. Негізгі тармақты main деп ата.','Start a local history in an empty folder with main as the first branch.'),
 create:tr('Создай файл README.md с коротким заголовком.','Қысқа тақырыбы бар README.md файлын жаса.','Create README.md with a short heading.'),
 status:tr('Какая команда покажет, что README.md ещё не под контролем Git?','README.md файлын Git әлі қадағаламайтынын қай пәрмен көрсетеді?','Which command shows README.md is still untracked?'),
 add:tr('Положи текущую версию README.md в индекс. Коммит заберёт содержимое индекса, а не весь каталог.','README.md файлының қазіргі нұсқасын индекске қос. Коммитке бүкіл бума емес, индекстегі нұсқа кіреді.','Stage the current README.md. A commit records the index, not the whole directory.'),
 commit:tr('Сохрани подготовленную версию в истории с сообщением.','Дайындалған нұсқаны түсініктемемен тарихқа сақта.','Record the staged snapshot in history with a message.'),
 log:tr('Проверь историю текущей ветки, включая связи между коммитами.','Ағымдағы тармақтың тарихын және коммиттер байланысын қара.','Inspect the history of this branch, including parent relationships.'),
 edit:tr('Замени заголовок на Banking App в рабочей копии.','Жұмыс көшірмесіндегі тақырыпты Banking App деп өзгерт.','Change the heading to Banking App in the working copy.'),
 diff:tr('Сравни рабочий файл с индексом до подготовки изменений.','Өзгерісті қоспай тұрып, жұмыс файлын индекспен салыстыр.','Compare the working file with the index before staging.'),
 cached:tr('Сравни уже подготовленную версию с последним коммитом.','Индекстегі нұсқаны соңғы коммитпен салыстыр.','Compare the staged version with the latest commit.'),
 build:tr('Скопируй в рабочую папку результат сборки Main.class.','Құрастыру нәтижесін (Main.class) жұмыс бумасына көшір.','Copy the build output Main.class into your working folder.'),
 ignore:tr('Скрой неотслеживаемые файлы .class от обычного status. Это не удаляет ранее добавленные файлы из истории.','Қадағаланбайтын .class файлдарын әдеттегі status тізімінен жасыр. Бұрынғы коммиттер өзгермейді.','Hide untracked .class files from normal status. This does not erase previously tracked files from history.'),
 'stage-ignore':tr('Подготовь само правило, чтобы оно попало в репозиторий.','Ереженің өзін репозиторийге қосуға дайында.','Stage the rule itself so it travels with the repository.'),
 branch:tr('Создай ветку docs от текущего коммита и перейди в неё.','Осы коммиттен docs тармағын құрып, оған өт.','Create and switch to a docs branch based on this commit.'),
 feature:tr('Добавь в заголовок требование JDK, пока ты в docs.','docs тармағында тақырыпқа JDK талабын қос.','Add the JDK requirement to the heading on docs.'),
 main:tr('Вернись на main. Правка из docs исчезнет из рабочей копии, но останется в своей ветке.','main тармағына қайт. docs өзгерісі жұмыс көшірмесінен кетеді, өз тармағында сақталады.','Switch back to main. The docs edit will disappear from the working copy but stay on its branch.'),
 local:tr('На main укажи в той же строке версию Java 21.','main тармағында сол жолға Java 21 нұсқасын жаз.','Specify Java 21 on the same line on main.'),
 merge:tr('Влей docs в main. Обе ветки изменили одну строку по-разному.','docs тармағын main тармағына біріктір. Екеуі бір жолды әртүрлі өзгертті.','Merge docs into main. The branches changed the same line differently.'),
 both:tr('Конфликт. Выбери итоговую строку без маркеров, сохранив и версию Java, и требование JDK.','Қайшылық туды. Белгілерді алып тастап, Java нұсқасы мен JDK талабын қатар сақтайтын жолды таңда.','Conflict. Choose a line without markers that retains both the Java version and the JDK requirement.'),
 remote:tr('В симуляторе уже есть пустой репозиторий ../bank.git. Свяжи его с именем origin.','Симуляторда бос ../bank.git репозиторийі бар. Оны origin атауымен байланыстыр.','An empty ../bank.git repository exists in the simulation. Give it the name origin.'),
 push:tr('Передай историю main в origin и установи связь с удалённой веткой.','main тарихын origin репозиторийіне жіберіп, қашықтағы тармақпен байланыс орнат.','Send main to origin and set its upstream branch.'),
 clone:tr('Получи независимую рабочую копию в папке review из удалённого репозитория.','Қашықтағы репозиторийден review бумасына тәуелсіз жұмыс көшірмесін ал.','Get an independent working copy from the remote in the review folder.'),
 pull:tr('В папке review запроси обновления с объединением только при перемотке вперёд. Новых коммитов пока нет.','review бумасында өзгерістерді тек алға жылжу арқылы ал. Әзірге жаңа коммит жоқ.','Fetch updates in review and integrate only if no merge commit is needed. There are no new commits yet.')
};
const alternatives={
 init:['clone','status'],create:['add','status'],status:['diff','cached'],
 add:['commit','diff'],commit:['push','log'],log:['status','cached'],edit:['cached','add'],
 diff:['cached','log'],cached:['diff','log'],build:['stage-ignore','status'],
 ignore:['add','stage-ignore'],'stage-ignore':['add','commit'],branch:['main','merge'],
 feature:['main','add'],main:['branch','merge'],local:['merge','add'],
 merge:['main','branch'],both:['ours','theirs'],remote:['push','clone'],
 push:['clone','pull'],clone:['branch','pull'],pull:['push','clone']
};
const heading=x=>x??'∅';
const snapshot=(s,id=s.heads[s.branch])=>s.commits[id-1]?.files??{};
const compare=(before,after)=>before===after?'∅':'- '+heading(before)+'\n+ '+heading(after);
function history(s) {
  const visible=new Set();
  function visit(id){
    if(!id||visible.has(id))return;
    visible.add(id);
    s.commits[id-1].parents.forEach(visit);
  }
  visit(s.heads[s.branch]);
  return s.commits.filter(c=>visible.has(c.id)).reverse().map(c=>
    '● '+c.id+(c.parents.length?' ← '+c.parents.join(', '):'')+'   '+c.message).join('\n');
}
function apply(s,key){
  const head=s.heads[s.branch];
  const before=snapshot(s);
  if(Object.hasOwn(edits,key)){
    s.work[file]=edits[key];
    s.output=s.work[file];
    return;
  }
  switch(key){
    case 'init': s.branch='main'; s.output='HEAD → main';break;
    case 'status': s.output='?? '+file;break;
    case 'add':
      if(s.work[file].startsWith('<<<<<<<'))return false;
      s.index[file]=s.work[file]; s.output=file+' → index';break;
    case 'commit': {
      if(Object.keys(s.index).every(k=>s.index[k]===before[k]))return false;
      const id=s.commits.length+1;
      const parents=[head,s.mergeHead].filter(Boolean);
      s.commits.push({id,files:{...s.index},parents,message:messages[id-1]});
      s.heads[s.branch]=id; s.mergeHead=null;
      s.output=s.branch+' → '+id+'  '+messages[id-1];break;
    }
    case 'log':s.output=history(s);break;
    case 'diff':s.output=compare(s.index[file],s.work[file]);break;
    case 'cached':s.output=compare(before[file],s.index[file]);break;
    case 'build':s.work['Main.class']='binary';s.output='?? Main.class';break;
    case 'ignore':s.work[ignore]='*.class';s.output='?? .gitignore\n!! Main.class';break;
    case 'stage-ignore':s.index[ignore]=s.work[ignore];s.output='A  .gitignore';break;
    case 'branch':
      s.heads.docs=head;s.branch='docs';s.output='HEAD → docs → '+head;break;
    case 'main':
      s.branch='main';s.index={...snapshot(s)};s.work={...s.work,...s.index};
      s.output='HEAD → main → '+s.heads.main;break;
    case 'merge': {
      const ours=before[file],theirs=snapshot(s,s.heads.docs)[file];
      const base=snapshot(s,s.commits[head-1].parents[0])[file];
      if(ours===theirs||ours===base||theirs===base)return false;
      s.mergeHead=s.heads.docs;
      delete s.index[file]; // Unmerged: no single stage-0 entry.
      s.work[file]=['<<<<<<< HEAD',ours,'=======',theirs,'>>>>>>> docs'].join('\n');
      s.output='UU '+file+'\n'+s.work[file]; break;
    }
    case 'remote':s.origin='../bank.git'; s.output='origin → '+s.origin;break;
    case 'push':s.remoteHead=head;s.output='main → origin/main → '+head;break;
    case 'clone':s.cloneHead=s.remoteHead;s.output='review/main → '+s.cloneHead;break;
    case 'pull':s.cloneHead=s.remoteHead;s.output='review/main = origin/main → '+s.cloneHead;break;
    default:return false;
  }
}
export function replayGit(state){
  const s={actions:[],branch:null,heads:{main:0},index:{},work:{},commits:[],output:'∅'};
  if(Array.isArray(state?.actions))for(const key of state.actions.slice(0,steps.length)){
    if(key!==steps[s.actions.length]||apply(s,key)===false)break;
    s.actions.push(key);
  }
  return s;
}
export function gitAction(state,key){
  const s=replayGit(state);
  if(key===steps[s.actions.length]&&key&&apply(s,key)!==false)s.actions.push(key);
  return {actions:s.actions};
}
export function gitSimulationProgress(state){
  let left=replayGit(state).actions.length,done=0;
  for(const a of gitActivities){
    left-=a.steps.length;
    if(left<0)break;
    done++;
  }
  return {done,total:gitActivities.length,complete:done===gitActivities.length};
}
export const gitSimulationComplete=state=>gitSimulationProgress(state).complete;
function label(key,s){
  if(key==='commit')return 'git commit -m "'+(messages[s.commits.length]??'Update docs')+'"';
  return labels[key]??file+' → '+edits[key];
}
function view(lang,state,wrong){
  const t=local(lang),s=replayGit(state),p=gitSimulationProgress(state);
  const index=s.actions.length,key=steps[index],activity=gitActivities[p.done];
  const title=activity?t(activity.title):t(tr('Практикум пройден','Практикум аяқталды','Lab complete'));
  const choices=key?[...alternatives[key]]:[];
  if(key)choices.splice((index*7+Math.floor(index/3)+1)%3,0,key);
  const buttons=choices.map(k=>'<button type="button" class="secondary" data-git-action="'+k+'">'+esc(label(k,s))+'</button>').join('');
  const display=files=>[file,ignore,'Main.class'].filter(k=>files[k]!==undefined)
    .map(k=>k+': '+files[k]).join('\n')||'∅';
  const context=[
    t(tr('Рабочая папка','Жұмыс бумасы','Working tree'))+'\n'+display(s.work),
    t(tr('Индекс','Индекс','Index'))+'\n'+(s.mergeHead&&!s.index[file]?'UU README.md\n':'')+display(s.index),
    'HEAD → '+(s.branch??'∅')+'\n'+display(snapshot(s))
  ].join('\n\n');
  const note=t(tr('Это модель Git в браузере. Команды и файлы условные, номера заменяют хеши. Ничего не отправляется в сеть.','Бұл браузердегі Git үлгісі. Пәрмендер мен файлдар шартты, хеш орнына нөмір берілген. Желіге ештеңе жіберілмейді.','This is a browser simulation. Files and commands are virtual, numbers stand in for hashes and nothing is sent over the network.'));
  const hint=t(tr('Посмотри на цель и три версии файла. Это действие решает другую задачу.','Мақсат пен файлдың үш нұсқасын салыстыр. Бұл әрекеттің мақсаты басқа.','Check the goal and the three file versions. That action serves a different purpose.'));
  const feedback=wrong&&goals[wrong]?t(goals[wrong]):hint;
  const retry=t(tr('Попробуй ещё раз.','Қайта байқап көр.','Try again.'));
  const finish=t(tr('В истории есть коммит с двумя родителями, а копия review совпадает с origin/main.','Тарихта екі ата-анасы бар коммит тұр. review көшірмесі origin/main тармағымен бірдей.','History includes a two-parent commit, and review matches origin/main.'));
  return '<span class="section-label">Git · '+p.done+' / '+p.total+'</span><progress aria-label="Git" max="8" value="'+p.done+'"></progress>'+
    '<h2 tabindex="-1">'+esc(title)+'</h2><p class="quiet">'+note+'</p>'+
    '<p>'+esc(key?t(goals[key]):finish)+'</p>'+
    '<div class="progress-actions">'+buttons+'</div>'+
    '<p role="status">'+(wrong?esc(retry+' '+feedback):'')+'</p>'+
    '<div class="example"><div>'+t(tr('Результат','Нәтиже','Result'))+'</div><pre>'+esc(s.output)+'</pre></div>'+
    '<details class="plain-explanation"'+(!p.complete?' open':'')+'><summary>'+t(tr('Три версии','Үш нұсқа','Three versions'))+'</summary><pre>'+esc(context)+'</pre></details>'+
    (p.complete?'<pre>'+esc(history(s))+'</pre>':'')+
    '<details><summary>'+t(tr('Задания','Тапсырмалар','Activities'))+'</summary><ol>'+
    gitActivities.map((a,i)=>'<li>'+(i<p.done?'✓ ':'')+esc(t(a.title))+'</li>').join('')+
    '</ol></details>';
}
export function renderGitSimulator(lang,state){
  return '<section id="git-simulator" class="card">'+view(lang,state)+'</section>';
}
export function bindGitSimulator(root,lang,state,onChange){
  const panel=root.querySelector('#git-simulator');
  if(!panel)return;
  panel.onclick=event=>{
    const target=event.target.closest('[data-git-action]');
    if(!target||!panel.contains(target))return;
    const key=target.dataset.gitAction;
    const next=gitAction(state,key);
    const valid=next.actions.length>replayGit(state).actions.length;
    state=next;
    panel.innerHTML=view(lang,state,valid?null:key);
    panel.querySelector('h2').focus({preventScroll:true});
    if(valid)onChange(next);
  };
}
