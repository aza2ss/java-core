// A finite, browser-neutral paper model. It accepts only authored action IDs.
// No terminal, dynamic command interpretation, user files, remotes or side effects.
const tr=(ru,kk,en)=>({ru,kk,en});
const freeze=value=>{
 if(value&&typeof value==='object'&&!Object.isFrozen(value)){
  for(const child of Object.values(value))freeze(child);
  Object.freeze(value);
 }
 return value;
};
const VERSION=1, MAX_ACTIONS=24;
const action=(id,display,ru,kk,en)=>({id,display,label:tr(ru,kk,en)});
const scenario=(n,actions,focus,success,scope='goal')=>({
 taskId:'git-advanced-t0'+n,mode:'in-memory',scope,actions,focus,success,
});
export const advancedGitSimulations=freeze([
 scenario(1,[
  action('create-fees','git branch fees main','Только создать fees от main','fees тармағын main негізінен жасау','Create fees at main without switching'),
  action('switch-fees','git switch fees','Перейти на fees','fees тармағына ауысу','Switch to fees'),
  action('create-switch-fees','git switch -c fees main','Создать fees от main и перейти','fees тармағын main негізінен жасап, соған ауысу','Create and select fees at main'),
  action('create-alerts','git branch alerts main','Только создать alerts от main','alerts тармағын main негізінен жасау','Create alerts at main without switching'),
  action('switch-alerts','git switch alerts','Перейти на alerts','alerts тармағына ауысу','Switch to alerts'),
  action('create-switch-alerts','git switch -c alerts main','Создать alerts от main и перейти','alerts тармағын main негізінен жасап, соған ауысу','Create and select alerts at main'),
  action('create-switch-alerts-from-head','git switch -c alerts','Создать alerts от текущего коммита и перейти','alerts тармағын ағымдағы коммиттен жасап, соған ауысу','Create and select alerts at current HEAD'),
  action('switch-main','git switch main','Вернуться на main','main тармағына оралу','Switch back to main'),
  action('edit-fee','fees.txt → fee=3','Изменить комиссию на 3','Комиссияны 3-ке өзгерту','Edit the fee to 3'),
  action('stage-fee','git add fees.txt','Подготовить fees.txt в индексе','fees.txt файлын индекске қосу','Stage fees.txt'),
  action('commit-fee','B','Записать подготовленную комиссию в B','Дайын комиссия өзгерісін B-ге жазу','Commit the staged fee to B'),
  action('edit-alert','alerts.txt → alert=on','Включить уведомления','Хабарландыруды қосу','Enable alerts'),
  action('stage-alert','git add alerts.txt','Подготовить alerts.txt в индексе','alerts.txt файлын индекске қосу','Stage alerts.txt'),
  action('commit-alert','C','Записать подготовленные уведомления в C','Дайын хабарландыру өзгерісін C-ге жазу','Commit staged alerts to C'),
 ],tr('Разведи две задачи по веткам от A. Сравни индекс и рабочую копию после изменения файла и после подготовки.','Екі жұмысты A негізінен бөлек тармаққа бөл. Файл өзгергенде және индекске қосылғанда индекс пен жұмыс көшірмесін салыстыр.','Start two branches at A. Compare the index and working tree before and after staging.'),
 tr('B и C имеют родителя A. Правки не попали друг в друга, main всё ещё на A.','B мен C-нің ата-анасы A. Түзетулер араласпады, main әлі A-да.','B and C both have parent A. Neither change leaked into the other branch; main still points to A.')),
 scenario(2,[
  action('integrate-fees-ff-only','git merge --ff-only fees','Принять fees только без нового коммита','fees тармағын тек жаңа коммитсіз біріктіру','Integrate fees only by fast-forward'),
  action('integrate-fees-ff','git merge --ff fees','Принять fees, разрешив коммит слияния','Керек болса, коммит жасап, fees тармағын біріктіру','Integrate fees, allowing a merge commit'),
  action('integrate-alerts-ff-only','git merge --ff-only alerts','Принять alerts только без нового коммита','alerts тармағын тек жаңа коммитсіз біріктіру','Integrate alerts only by fast-forward'),
  action('integrate-alerts-ff','git merge --ff alerts','Принять alerts, разрешив коммит слияния','Керек болса, коммит жасап, alerts тармағын біріктіру','Integrate alerts, allowing a merge commit'),
 ],tr('Сначала включи fees без нового коммита, затем alerts. Посмотри, почему --ff-only отказывается на втором шаге.','Алдымен fees тармағын жаңа коммитсіз, сосын alerts тармағын біріктір. Екінші қадамда --ff-only неліктен тоқтайтынын қара.','Integrate fees without a new commit, then alerts. See why --ff-only refuses the second step.'),
 tr('Первое обновление сдвинуло main на B, второе создало M с родителями B и C. Обе правки на месте.','Бірінші жаңарту main тармағын B-ге жылжытты. Екінші жаңарту ата-аналары B және C болатын M коммитін жасады. Екі түзету де сақталды.','The first update moved main to B. The second made M with parents B and C, preserving both edits.')),
 scenario(3,[
  action('choose-ours','currency=KZT,limit=4','Оставить строку из main','main тармағындағы жолды қалдыру','Keep the line from main'),
  action('choose-theirs','currency=EUR,limit=2','Оставить строку из fx','fx тармағындағы жолды қалдыру','Keep the line from fx'),
  action('resolve-both','currency=EUR,limit=4','Сохранить валюту и лимит','Валюта мен лимитті бірге сақтау','Keep the currency and the limit'),
  action('stage-policy','git add policy.txt','Подготовить текущую строку','Ағымдағы жолды индекске қосу','Stage the current line'),
  action('finish-merge','git merge --continue','Продолжить слияние','Біріктіруді жалғастыру','Continue the merge'),
  action('finish-merge-by-commit','git commit','Записать коммит слияния','Біріктіру коммитін жазу','Record the merge commit'),
 ],tr('Тренажёр показывает конфликт до выбора версии C. Исправь конфликт в policy.txt, подготовь результат, затем закончи слияние. Сравни индекс и файл перед коммитом.','Жаттықтырғыш оқушы C нұсқасын таңдағанға дейінгі күйді көрсетеді. policy.txt қайшылығын түзет. Нәтижені индекске қосып, біріктіруді аяқта. Коммитке дейін индекс пен файлды салыстыр.','The simulation starts before the learner chose C. Resolve policy.txt, stage the result, then finish the merge. Compare the index and the file before committing.'),
 tr('M содержит обе правки и обоих родителей. Рабочий файл совпадает с индексом.','M екі түзетуді және екі ата-ананы да сақтайды. Жұмыс файлы индекспен сәйкес.','M contains both edits and both parents. The working file matches the index.')),
 scenario(6,[
  action('save-split','git stash push -m "split"','Сохранить обе правки в split','Екі түзетуді split жазбасына сақтау','Save both changes as split'),
  action('later-draft','stash@{0}: other','Перейти к моменту, когда появился черновик other','other жазбасы пайда болған сәтке өту','Advance to when the other draft exists'),
  action('apply-other-with-index','git stash apply --index "stash@{0}"','Восстановить other вместе с индексом','other жазбасын индекспен бірге қалпына келтіру','Restore other along with its index'),
  action('apply-split-files-only','git stash apply "stash@{1}"','Восстановить split без восстановления индекса','split жазбасын индексті қалпына келтірмей қолдану','Restore split without reinstating its index'),
  action('apply-split-with-index','git stash apply --index "stash@{1}"','Восстановить split вместе с индексом','split жазбасын индекспен бірге қалпына келтіру','Restore split along with its index'),
 ],tr('Верни именно split. Сохрани исходное разделение на подготовленное и неподготовленное и оставь обе временные записи.','Дәл split жазбасын қайтар. Индекске қосылған және қосылмаған түзетулердің бөлінісін сақта. Екі уақытша жазба да қалсын.','Recover split, preserve its staging, and keep both saved entries.'),
 tr('Комиссия в индексе, уведомления только в рабочем файле. Обе записи остались.','Комиссия индексте, хабарландыру тек жұмыс файлында. Екі жазба да қалды.','The fee is staged and alerts are only in the working tree. Both saved entries remain.')),
 scenario(8,[
  action('revert-b','git revert B','Добавить обратную правку для B','B үшін кері түзету қосу','Add the inverse change for B'),
  action('revert-c','git revert C','Добавить обратную правку для C','C үшін кері түзету қосу','Add the inverse change for C'),
 ],tr('В модели исправь платёжную комиссию новым локальным коммитом. Сравнение режимов reset остаётся отдельным вопросом для самопроверки.','Үлгіде төлем комиссиясын жаңа жергілікті коммитпен түзет. reset режимдерін салыстыру жеке өзін-өзі тексеру сұрағы болып қалады.','In the model, fix the fee with a new local commit. Comparing reset modes remains a separate self-check question.'),
 tr('R сохраняет B и C в истории, отменяет только комиссию и не меняет серверную ветку.','R тарихта B мен C-ні сақтайды, тек комиссия өзгерісін қайтарады және сервер тармағын қозғамайды.','R retains B and C, undoes only the fee change, and leaves the server branch unchanged.'),'partial'),
]);

export const advancedGitSimulationNotices=freeze({
 'fast-forward':tr('Указатель передвинулся. Новый коммит не создан.','Сілтеме жылжыды. Жаңа коммит жасалған жоқ.','The pointer moved without a new commit.'),
 'already-integrated':tr('Этот коммит уже входит в историю текущей ветки.','Бұл коммит ағымдағы тармақтың тарихына бұрыннан кіреді.','This commit is already in the current branch history.'),
 'not-fast-forward':tr('Текущая вершина не предок выбранной. --ff-only отказал, состояние не изменилось.','Ағымдағы коммит таңдалған коммиттің ата-тегі емес. --ff-only тоқтады, күй өзгерген жоқ.','The current tip is not an ancestor of the selected tip. --ff-only refused; nothing changed.'),
 'merge-commit':tr('Новый коммит сохранил обе линии истории.','Жаңа коммит екі тарих жолын да сақтады.','The new commit preserves both histories.'),
 'unresolved-conflict':tr('Сначала выбери нужную строку и подготовь её в индексе.','Алдымен қажетті жолды таңдап, оны индекске қос.','Choose a resolution and stage it first.'),
 'ready':tr('Состояние модели обновилось. Проверь историю, индекс и рабочую копию.','Үлгінің күйі жаңарды. Тарихты, индексті және жұмыс көшірмесін тексер.','The model updated. Check history, the index and the working tree.'),
 'goal-not-met':tr('Модель дошла до конца, но не все условия выполнены. Сверь граф и файлы, затем попробуй задание заново.','Үлгі аяқталды, бірақ барлық шарт орындалған жоқ. Сызба мен файлдарды тексеріп, тапсырманы қайта баста.','The run ended without meeting every condition. Compare the graph and files, then try the exercise again.'),
 'not-ready':tr('Действие сейчас недоступно. Проверь текущую ветку и состояние файлов.','Бұл әрекет әзірге қолжетімсіз. Ағымдағы тармақ пен файл күйін тексер.','This action does not apply yet. Check the current branch and file state.'),
 'invalid-action':tr('Модель принимает только кнопки текущего задания.','Үлгі тек ағымдағы тапсырманың батырмаларын қабылдайды.','Use only actions from the current exercise.'),
 'invalid-save':tr('Сохранённое состояние не читается этой моделью.','Үлгі сақталған күйді оқи алмады.','The model cannot read this saved state.'),
 'step-limit':tr('Лимит действий модели. Можно начать это вымышленное задание заново.','Үлгі әрекеттерінің шегіне жетті. Бұл ойдан шығарылған тапсырманы қайта бастауға болады.','This model reached its step limit. You can restart this fictional exercise.'),
});

const choices=new Map(advancedGitSimulations.map(lab=>[lab.taskId,new Set(lab.actions.map(x=>x.id))]));
const fee='fees.txt',alert='alerts.txt',policy='policy.txt';
const account=(f,a)=>({[fee]:'fee='+f,[alert]:'alert='+a});
const line=(currency,limit)=>({[policy]:'currency='+currency+',limit='+limit});
const filesEqual=(a,b)=>Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(key=>a[key]===b[key]);
const commit=(parents,files)=>({parents,files});
const snapshot=s=>s.commits[s.refs[s.current]].files;
const slots=(index,work)=>({index:{...index},work:{...work}});
const defaultFiles=s=>slots(snapshot(s),snapshot(s));
const compare=(a,b)=>Array.from(new Set([...Object.keys(a),...Object.keys(b)]))
 .filter(file=>a[file]!==b[file]).map(file=>({file,before:a[file]??null,after:b[file]??null}));

function initial(taskId){
 const s={taskId,current:'main',refs:{main:'A'},commits:{},mergeHead:null,conflict:null,stashes:[],
  remoteMain:null,notice:null,last:null};
 if(taskId==='git-advanced-t01')s.commits.A=commit([],account(2,'off'));
 if(taskId==='git-advanced-t02'){
  s.refs={main:'A',fees:'B',alerts:'C'};
  s.commits={A:commit([],account(2,'off')),B:commit(['A'],account(3,'off')),C:commit(['A'],account(2,'on'))};
 }
 if(taskId==='git-advanced-t03'){
  s.refs={main:'B',fx:'C'};
  s.commits={A:commit([],line('KZT',2)),B:commit(['A'],line('KZT',4)),C:commit(['A'],line('EUR',2))};
  s.mergeHead='C';s.conflict=policy;
  return {...s,index:{},work:{
   [policy]:'<<<<<<< main\ncurrency=KZT,limit=4\n=======\ncurrency=EUR,limit=2\n>>>>>>> fx',
  }};
 }
 if(taskId==='git-advanced-t06'){
  s.refs={demo:'A'};s.current='demo';s.commits.A=commit([],account(1,'off'));
  return {...s,...slots(account(2,'off'),account(2,'on'))};
 }
 if(taskId==='git-advanced-t08'){
  s.refs.main='C';s.remoteMain='C';
  s.commits={A:commit([],account(2,'off')),B:commit(['A'],account(20,'off')),C:commit(['B'],account(20,'on'))};
 }
 return {...s,...defaultFiles(s)};
}

function ancestor(s,oldTip,newTip){
 const visited=new Set(), todo=[newTip];
 while(todo.length){
  const tip=todo.pop();
  if(tip===oldTip)return true;
  if(!visited.has(tip)){
   visited.add(tip);
   todo.push(...s.commits[tip].parents);
  }
 }
 return false;
}
function setTip(s,id,parents,files,replaceFiles=true){
 s.commits[id]=commit(parents,{...files});
 s.refs[s.current]=id;
 if(replaceFiles)Object.assign(s,defaultFiles(s));
}
const clean=s=>filesEqual(s.index,s.work)&&filesEqual(s.index,snapshot(s));

function branchWork(s,id){
 const create=(name,checkout,fromHead=false)=>{
  if(s.refs[name]||checkout&&!clean(s))return 'not-ready';
  s.refs[name]=s.refs[fromHead?s.current:'main'];
  return checkout?switchTo(name):true;
 };
 const switchTo=name=>{
  // This fixture starts each branch operation from a clean snapshot; it
  // deliberately does not simulate carrying compatible uncommitted edits.
  if(!s.refs[name]||!clean(s)||s.current===name)return 'not-ready';
  s.current=name;Object.assign(s,defaultFiles(s));
  return true;
 };
 const edit=(branch,file,text)=>{
  if(s.current!==branch||s.work[file]===text)return 'not-ready';
  s.work[file]=text;return true;
 };
 const stage=(branch,file)=>{
  if(s.current!==branch||s.index[file]===s.work[file])return 'not-ready';
  s.index[file]=s.work[file];return true;
 };
 const record=(branch,file,key)=>{
  if(s.current!==branch||s.commits[key]||s.index[file]===snapshot(s)[file])return 'not-ready';
  setTip(s,key,[s.refs[s.current]],s.index,false);return true;
 };
 switch(id){
  case 'create-fees':return create('fees',false);
  case 'switch-fees':return switchTo('fees');
  case 'create-switch-fees':return create('fees',true);
  case 'create-alerts':return create('alerts',false);
  case 'switch-alerts':return switchTo('alerts');
  case 'create-switch-alerts':return create('alerts',true);
  case 'create-switch-alerts-from-head':return create('alerts',true,true);
  case 'switch-main':return switchTo('main');
  case 'edit-fee':return edit('fees',fee,'fee=3');
  case 'stage-fee':return stage('fees',fee);
  case 'commit-fee':return record('fees',fee,'B');
  case 'edit-alert':return edit('alerts',alert,'alert=on');
  case 'stage-alert':return stage('alerts',alert);
  case 'commit-alert':return record('alerts',alert,'C');
  default:return 'invalid-action';
 }
}
const integrations=new Map([
 ['integrate-fees-ff-only',['B',true]],['integrate-fees-ff',['B',false]],
 ['integrate-alerts-ff-only',['C',true]],['integrate-alerts-ff',['C',false]],
]);
function mergeSeparateFiles(s,id){
 const [other,ffOnly]=integrations.get(id),old=s.refs.main;
 if(ancestor(s,other,old))return 'already-integrated';
 if(ancestor(s,old,other)){
  s.refs.main=other;
  Object.assign(s,defaultFiles(s));
  s.notice='fast-forward';
  return true;
 }
 if(ffOnly)return 'not-fast-forward';
 // The authored fixture has a single common root and disjoint edits.
 const base=s.commits.A.files,theirs=s.commits[other].files;
 const patch=Object.fromEntries(Object.entries(theirs).filter(([k,v])=>base[k]!==v));
 setTip(s,'M',[old,other],{...snapshot(s),...patch});
 s.notice='merge-commit';
 return true;
}
const resolutions=new Map([
 ['choose-ours','currency=KZT,limit=4'],
 ['choose-theirs','currency=EUR,limit=2'],
 ['resolve-both','currency=EUR,limit=4'],
]);
function mergeConflict(s,id){
 if(!s.mergeHead)return 'not-ready';
 if(resolutions.has(id)){
  const text=resolutions.get(id);
  if(s.work[policy]===text)return 'not-ready';
  s.work[policy]=text;
  return true;
 }
 if(id==='stage-policy'){
  if(![...resolutions.values()].includes(s.work[policy]))return 'unresolved-conflict';
  if(s.index[policy]===s.work[policy])return 'not-ready';
  s.index[policy]=s.work[policy];s.conflict=null;
  return true;
 }
 if(s.conflict)return 'unresolved-conflict';
 setTip(s,'M',[s.refs.main,s.mergeHead],s.index,false);
 s.mergeHead=null;
 s.notice='merge-commit';
 return true;
}
function stash(s,id){
 if(id==='save-split'){
  if(s.stashes.length||clean(s))return 'not-ready';
  s.stashes.push({id:'split',...slots(s.index,s.work)});
  Object.assign(s,defaultFiles(s));
  return true;
 }
 if(id==='later-draft'){
  if(s.stashes.length!==1)return 'not-ready';
  s.stashes.unshift({id:'other',...slots(account(9,'off'),account(9,'off'))});
  return true;
 }
 if(s.stashes.length!==2||!clean(s))return 'not-ready';
 const entry=s.stashes[id==='apply-other-with-index'?0:1];
 s.work={...entry.work};
 if(id!=='apply-split-files-only')s.index={...entry.index};
 return true;
}
function revertIndependent(s,id){
 if(s.refs.main!=='C')return 'not-ready';
 const key=id==='revert-b'?'B':'C',selected=s.commits[key],before=s.commits[selected.parents[0]].files;
 const inverse=Object.fromEntries(Object.entries(before).filter(([k,v])=>selected.files[k]!==v));
 setTip(s,'R',['C'],{...snapshot(s),...inverse});
 return true;
}

function result(s){
 switch(s.taskId){
  case 'git-advanced-t01':{
   const b=s.commits.B,c=s.commits.C;
   if(!b||!c)return 'practice';
   return s.refs.main==='A'&&s.refs.fees==='B'&&s.refs.alerts==='C'&&b.parents[0]==='A'&&
    c.parents[0]==='A'&&filesEqual(b.files,account(3,'off'))&&filesEqual(c.files,account(2,'on'))?'complete':'retry';
  }
  case 'git-advanced-t02':{
   const m=s.commits.M;
   if(!m)return 'practice';
   return m.parents[0]==='B'&&m.parents[1]==='C'&&filesEqual(m.files,account(3,'on'))?'complete':'retry';
  }
  case 'git-advanced-t03':
   if(s.mergeHead)return 'practice';
   return filesEqual(s.commits.M.files,line('EUR',4))&&clean(s)?'complete':'retry';
  case 'git-advanced-t06':
   if(!s.last?.startsWith('apply-'))return 'practice';
   return filesEqual(s.index,account(2,'off'))&&filesEqual(s.work,account(2,'on'))&&
    s.stashes[0].id==='other'&&s.stashes[1].id==='split'&&s.refs.demo==='A'?'complete':'retry';
  case 'git-advanced-t08':
   if(s.refs.main!=='R')return 'practice';
   return s.remoteMain==='C'&&filesEqual(s.commits.R.files,account(2,'on'))?'complete':'retry';
 }
}

function step(s,id){
 s.notice='ready';
 const handlers={
  'git-advanced-t01':branchWork,'git-advanced-t02':mergeSeparateFiles,'git-advanced-t03':mergeConflict,
  'git-advanced-t06':stash,'git-advanced-t08':revertIndependent,
 };
 const status=handlers[s.taskId](s,id);
 if(status===true)s.last=id;
 return status;
}
function display(s){
 const status=result(s);
 const onlyMerged=rows=>rows.filter(({file})=>file!==s.conflict);
 return freeze({...s,status,notice:status==='retry'?'goal-not-met':s.notice,complete:status==='complete',
  diff:{staged:onlyMerged(compare(snapshot(s),s.index)),unstaged:onlyMerged(compare(s.index,s.work)),
   unmerged:s.conflict?[s.conflict]:[]}});
}
const makeSave=(taskId,actions)=>freeze({version:VERSION,taskId,actions:[...actions]});

export function startAdvancedGitSimulation(taskId){
 return choices.has(taskId)?makeSave(taskId,[]):null;
}
function replay(taskId,saved){
 if(!choices.has(taskId))return null;
 if(saved===undefined)saved=startAdvancedGitSimulation(taskId);
 if(saved?.taskId!==taskId||saved.version!==VERSION||!Array.isArray(saved.actions)||saved.actions.length>MAX_ACTIONS)return null;
 const s=initial(taskId);
 for(const id of saved.actions){
  if(!choices.get(taskId).has(id)||result(s)!=='practice'||step(s,id)!==true)return null;
 }
 return {s,save:makeSave(taskId,saved.actions)};
}
export function replayAdvancedGitSimulation(taskId,saved){
 const data=replay(taskId,saved);
 return data?display(data.s):null;
}

// All state is derived from a bounded, versioned list of approved IDs.
// Refusals do not alter it. No saved grading flag is trusted.
export function applyAdvancedGitSimulationAction(taskId,saved,actionId){
 const data=replay(taskId,saved);
 if(!data)return {status:'invalid',reason:'invalid-save',save:null,view:null};
 const {s,save}=data;
 const reply=(status,reason)=>({status,reason,save,view:display(s)});
 if(!choices.get(taskId).has(actionId))return reply('invalid','invalid-action');
 if(result(s)==='complete')return reply('complete',null);
 if(result(s)==='retry')return reply('refused','not-ready');
 if(save.actions.length===MAX_ACTIONS)return reply('limit','step-limit');
 const notice=s.notice;
 const status=step(s,actionId);
 if(status!==true){s.notice=notice;return reply('refused',status);}
 return {status:'applied',reason:null,save:makeSave(taskId,[...save.actions,actionId]),view:display(s)};
}
