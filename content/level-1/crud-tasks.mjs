import {crudIds,t} from './crud-data.mjs';
import {columns,freshFor} from './crud-model.mjs';

const copy=[
 {
  title:t("Расставь значения | Мәндерді орналастыр | Match the values"),
  prompt:t("Зарегистрируй Mira из Oral с ключом 15. Расставь три значения под нужными столбцами и укажи ожидаемую запись. | Oral қаласынан келген Mira есімді клиентті 15 кілтімен тірке. Үш мәнді тиісті бағанға қойып, күтілетін жазбаны көрсет. | Register Mira from Oral with key 15. Match the three values to their columns and predict the resulting record."),
  hint:t("Смотри на порядок в списке, не в таблице. | Кестедегі емес, тізімдегі ретке қара. | Follow the list order, not the table order."),
 },
 {
  title:t("Два счёта за один раз | Бірден екі шот | Two accounts in one batch"),
  prompt:t("Добавь за один раз два новых счёта: 507 для клиента 12, 508 для клиента 11. Используй начальные значения модели. Предскажи обе записи. | Бір әрекетте екі жаңа шот қос: 507-шотты 12-клиентке, 508-шотты 11-клиентке. Үлгінің бастапқы мәндерін қолдан. Екі жазбаны да болжа. | Add two accounts in one batch: 507 for client 12 and 508 for client 11. Use the model’s defaults. Predict both records."),
  hint:t("Для каждого счёта нужна своя пара ключей. | Әр шоттың өз кілт жұбы бар. | Each account needs its own pair of keys."),
 },
 {
  title:t("Проверь прежний город | Бұрынғы қаланы тексер | Check the previous city"),
  prompt:t("Клиент 12 сообщил о переезде из Taraz в Shymkent. Измени только его город и только если прежний город совпадает. Сначала покажи подходящую карточку, затем результат. | 12-клиент Taraz қаласынан Shymkent қаласына көшті. Бұрынғы қала сәйкес келгенде ғана осы клиенттің қаласын өзгерт. Алдымен сәйкес профильді, содан кейін нәтижені көрсет. | Client 12 moved from Taraz to Shymkent. Change only this client’s city, only if the old city matches. Show the qualifying profile first, then the result."),
  hint:t("Имя не уникально. Заявка содержит два условия. | Ат бірегей емес. Өтініште екі шарт бар. | The name is not unique. The request has two conditions."),
 },
 {
  title:t("Повторная активация | Қайта іске қосу | A repeated activation"),
  prompt:t("Активируй ожидающий счёт 503 клиента 12. Повтори ту же заявку на полученном результате. Для каждой попытки укажи число строк и состояние счёта. Повтор не должен затронуть запись. | 12-клиенттің іске қосуды күтіп тұрған 503-шотын белсендір. Сол өтінішті алынған нәтиже үшін қайтала. Әр әрекетте жол санын және шот күйін көрсет. Қайталанған әрекет жазбаны жаңартпауы керек. | Activate pending account 503 for client 12. Repeat the request on the result. Give each affected count and account state. The repeat must not update the row."),
  hint:t("Какое исходное состояние разрешено? | Қай бастапқы күйге рұқсат берілген? | Which starting state is allowed?"),
 },
 {
  title:t("Найди лишний счёт | Артық шотты тап | Find the extra account"),
  prompt:t("Клиент 11 хочет закрыть только счёт 501. Черновик выбирает все активные счета с нулевым остатком. Укажи лишний счёт и исправь условия так, чтобы действовали все правила закрытия. | 11-клиент тек 501-шотты жапқысы келеді. Бастапқы жоспар қалдығы нөлге тең белсенді шоттардың бәрін таңдайды. Артық шотты тауып, шот жабудың барлық ережесі сақталатындай шарттарды түзет. | Client 11 wants to close only account 501. The draft selects every active account with zero balance. Identify the extra account and repair the conditions so every closure rule holds."),
  hint:t("Условие «можно закрыть» ещё не отвечает на вопрос «чей и какой». | «Жабуға болады» шарты «кімнің қай шоты» деген сұраққа жауап бермейді. | “Eligible to close” does not identify whose account or which one."),
 },
 {
  title:t("Удали один шаблон | Бір үлгіні жой | Remove one preset"),
  prompt:t("У клиента 12 убери только незакреплённый шаблон month. Проверь, какая строка исчезла и какой шаблон с тем же кодом сохранился у другого клиента. | Тек 12-клиенттің бекітілмеген month үлгісін жой. Қай жол жойылғанын және басқа клиентте сол кодпен қай үлгі сақталғанын тексер. | Remove only client 12’s unpinned month preset. Identify the removed row and the surviving preset with the same code for the other client."),
  hint:t("У шаблона составной ключ. Закреплённое удалять нельзя. | Үлгінің кілті құрама. Бекітілген үлгіні жоюға болмайды. | A preset has a composite key. Pinned presets must stay."),
 },
 {
  title:t("Сохрани прежние названия | Бұрынғы атауларды сақта | Keep the saved titles"),
  prompt:t("Для клиентов 11 и 12 предложен шаблон week с названием Digest. Добавь только недостающие шаблоны в одном пакете. Не заменяй ни одного сохранённого названия. | 11 және 12-клиентке Digest деп аталатын week үлгісі ұсынылды. Бір топтамада тек жетіспейтін үлгілерді қос. Сақталған атауларды өзгертпе. | Both clients 11 and 12 are offered a week preset titled Digest. Add only missing presets in one batch. Do not overwrite any saved title."),
  hint:t("Отличай число предложенных записей от числа вставленных. | Ұсынылған жазбалар мен қосылған жазбалар санын ажырат. | Distinguish proposed rows from inserted rows."),
 },
 {
  title:t("Одна заявка, два исхода | Бір өтініш, екі нәтиже | One request, two outcomes"),
  prompt:t("Для каждого из клиентов 11 и 12 сохрани week под названием Review. Если шаблона ещё нет, создай его. Если есть, измени только название. Прежнее закрепление сохрани. | 11 және 12-клиенттің әрқайсысына week үлгісін Review атауымен сақта. Жоқ болса, жаңасын қос. Бар болса, тек атауын өзгерт. Бұрын бекітілген үлгі бекітілген күйінде қалсын. | Save week as Review for each of clients 11 and 12. Create it if absent. If present, update only its title. Preserve the existing pin setting."),
  hint:t("На одной ветке важен DEFAULT, на другой прежнее значение. | Бір тармақта DEFAULT, екіншісінде бұрынғы мән маңызды. | One branch needs the default, the other needs the stored value."),
 },
 {
  title:t("От регистрации до выписки | Тіркеуден үзінді көшірмеге дейін | From registration to statement"),
  prompt:t("Зарегистрируй клиента 21, Ali из Kokshetau. Исправь город с Kokshetau на Aktobe. Создай для него счёт 701, активируй и затем закрой по правилам модели. Получи историю счёта от новых дат к старым, при равенстве сначала больший op_id. Никаких операций по этому счёту не было. Докажи, что пустая история не означает удалённый счёт. | Kokshetau қаласынан келген Ali есімді клиентті 21 кілтімен тірке. Қаласын Kokshetau мәнінен Aktobe мәніне түзет. Оған 701-шотты аш, іске қос және үлгі ережелеріне сай жап. Шот тарихын жаңа күннен ескі күнге қарай көрсет, бір күндегі жазбаларда op_id мәні үлкені бірінші тұрсын. Бұл шотта операция болмаған. Бос тарих шоттың жойылғанын білдірмейтінін дәлелде. | Register client 21, Ali from Kokshetau. Correct the city from Kokshetau to Aktobe. Create account 701 for that client, activate it, then close it under the model rules. Fetch its history newest date first, larger op_id first on ties. This account has had no operations. Prove that empty history does not mean the account was removed."),
  hint:t("Счёт и его операции находятся в разных таблицах. | Шот пен оның операциялары бөлек кестелерде. | An account and its operations live in different tables."),
 },
 {
  title:t("Самостоятельная задача: архив | Дербес тапсырма: мұрағат | Independent task: the archive"),
  prompt:t("В отдельном учебном архиве клиент 31 запросил закрытие счёта 801 и выписку по нему. Соблюдай правила закрытия. Выведи ключ, дату и сумму каждой операции от новых дат к старым, при равенстве сначала больший ключ операции. Объясни, почему итога «одна строка» недостаточно и как убедиться, что история осталась. | Бөлек оқу мұрағатында 31-клиент 801-шотты жауып, сол шоттың үзінді көшірмесін алғысы келеді. Жабу ережелерін сақта. Әр операцияның кілтін, күнін және сомасын жаңа күннен ескі күнге қарай шығар. Күні бірдей болса, операция кілті үлкені бірінші тұрсын. Неліктен «бір жол» деген нәтиже жеткіліксіз екенін және тарих сақталғанын қалай тексеретініңді түсіндір. | In a separate practice archive, client 31 asks to close account 801 and receive its statement. Respect the closure rules. Return each operation’s key, date and signed amount, newest date first and larger operation key first on ties. Explain why “one row” is insufficient and how to confirm the history survived."),
  hint:t("Другой счёт того же клиента тоже подходит по остатку. | Осы клиенттің тағы бір шоты да қалдық шартына сай. | A second account belonging to the same client also meets the balance condition."),
 },
];

function field(phase,id,label,explain,choices){
 return {phase,id,label:t(label),explain:t(explain),options:Object.entries(choices).map(([id,name])=>({id,label:t(name)}))};
}
const plan=(...args)=>field('plan',...args);
const predict=(...args)=>field('prediction',...args);
function count(explain){
 return predict('count','Обработано строк | Өңделген жол саны | Rows processed',explain,{n0:'0',n1:'1',n2:'2'});
}
function task(i,stage,relations,output,fields,solutions,starter=''){
 const id=crudIds[i],seed=freshFor(id);
 const diagram=relations.map(key=>['m16_'+key+' ('+columns[key].join(', ')+')',
  ...seed[key].map(r=>r.join(' · '))].join('\n')).concat(starter?[starter]:[]).join('\n\n');
 return {id,...copy[i],kind:'schema',simulation:'crud',stage,diagram,fields,solutions,relations,output,
  independent:stage==='capstone',hintAfterAttempt:i>=8,snapshot:i===9?'G':'F'};
}

const identity='Проверяй и владельца, и ключ счёта. Состояние и остаток отвечают за возможность закрытия. | Иесін де, шот кілтін де тексер. Күйі мен қалдығы жабуға болатынын анықтайды. | Check owner and account together. State and balance determine eligibility.';
function closeGuard(account,owner){
 const a='account_id = '+account,c='client_id = '+owner,e="state = 'active' AND balance = 0";
 return plan('guard','Условие закрытия | Жабу шарты | Closure guard',identity,{
  eligible:e,'key-only':a,full:[a,c,e].join(' AND '),owner:[c,e].join(' AND '),
  reordered:[e,c,a].join(' AND '),unfunded:[a,c,"state = 'active'"].join(' AND '),
 });
}
const conflictKey=()=>plan('key','ON CONFLICT',
 'Один код встречается у разных клиентов. Нужны обе части ключа. | Бір код бірнеше клиентте бар. Кілттің екі бөлігі де керек. | The same code can belong to multiple clients. Use both key columns.',
 {code:'(code)',pair:'(client_id, code)',client:'(client_id)',reverse:'(code, client_id)'});
const order=()=>plan('sort','ORDER BY',
 'Сначала более поздняя дата. Внутри дня первым идёт больший ключ. | Алдымен кейінгі күн, бір күнде алдымен үлкен кілт келеді. | Sort by date first. Use the larger key first within each day.',
 {date:'d DESC',ascending:'d DESC, op_id ASC',both:'d DESC, op_id DESC',id:'op_id DESC'});
function history(owner,account){
 const a='account_id = '+account,c='client_id = '+owner;
 return plan('history','Выписка: отбор счетов для связи с операциями по account_id | Үзінді: операциялармен account_id арқылы байланысатын шоттарды таңдау | Statement: select accounts to join to operations by account_id',
 'Проверь владельца и ключ счёта, не отбрасывай закрытые счета. | Иесі мен шот кілтін тексер, жабық шоттарды алып тастама. | Require both owner and account. Do not exclude closed accounts.',
 {'owner-only':c,owned:c+' AND '+a,active:c+' AND '+a+" AND state = 'active'",account:a,reordered:a+' AND '+c});
}
const historyOutput=()=>plan('projection','Столбцы выписки | Үзінді бағандары | Statement columns',
 'Выведи ключ операции, дату и изменение суммы, не остаток. | Операция кілтін, күнін және қалдық емес, сома өзгерісін шығар. | Return the operation key, date and signed change, not the balance.',
 {balance:'account_id, d, balance',operation:'op_id, d, delta',partial:'op_id, delta'});
const presetColumns=['client_id','code','title','pinned'];

export const crudTasks=[
 task(0,'A',['clients'],columns.clients,[
  plan('command','Команда для m16_clients | m16_clients командасы | Statement for m16_clients',
   'Новая запись не требует новой таблицы. | Жаңа жазба үшін жаңа кесте қажет емес. | A new record does not need a new table.',
   {update:'UPDATE',insert:'INSERT',select:'SELECT'}),
  ...['city','client_id','name'].map(key=>plan(key.replace('_','-'),key,
   'Сверь каждое значение со столбцом в списке, а не с порядком полей таблицы. | Әр мәнді кесте ретімен емес, тізімдегі бағанмен салыстыр. | Match the value to its column in the list, not the table layout.',
   {mira:"'Mira'",key:'15',oral:"'Oral'"})),
  count('Регистрируется один клиент. | Бір клиент тіркеледі. | One client is registered.'),
  predict('row','RETURNING client_id, name, city',
   'В результате имя предшествует городу. | Нәтижеде ат қаладан бұрын келеді. | The output puts the name before the city.',
   {input:'Oral · 15 · Mira',swapped:'15 · Oral · Mira',profile:'15 · Mira · Oral'}),
 ],[{command:'insert',city:'oral','client-id':'key',name:'mira',count:'n1',row:'profile'}],
 '(city, client_id, name) ← [___, ___, ___]'),

 task(1,'A',['clients','accounts'],columns.accounts,[
  plan('batch','INSERT · m16_accounts (account_id, client_id) · VALUES',
   'Одна пара на каждый счёт. Пары можно переставить целиком. | Әр шотқа бір жұп. Жұптардың өзара орнын ауыстыруға болады. | One pair per account. Whole pairs may trade places.',
   {reverse:'(508,11), (507,12)',swapped:'(507,11), (508,12)',forward:'(507,12), (508,11)',one:'(507,12)'}),
  count('В одном пакете добавляются две строки. | Бір топтамамен екі жол қосылады. | A single batch inserts two rows.'),
  predict('rows','RETURNING account_id, client_id, state, balance',
   'У обеих записей начальное состояние pending и остаток 0. Сверяй пары по ключу. | Екі жазба да pending күйінде, қалдығы 0. Жұптарды кілтпен салыстыр. | Both rows default to pending and 0. Compare pairs by key.',
   {active:'507 · 12 · active · 0; 508 · 11 · active · 0',pending:'507 · 12 · pending · 0; 508 · 11 · pending · 0',wrong:'507 · 11 · pending · 0; 508 · 12 · pending · 0'}),
 ],['forward','reverse'].map(batch=>({batch,count:'n2',rows:'pending'}))),

 task(2,'A',['clients'],['client_id','city'],[
  plan('guard','Условие для SELECT и UPDATE | SELECT пен UPDATE шарты | Guard for SELECT and UPDATE',
   'Ключ исключает тёзок, а старый город защищает от устаревшей заявки. | Кілт аттас клиенттерді ажыратады. Бұрынғы қала ескірген өтініштен қорғайды. | The key distinguishes namesakes. The old city protects against stale requests.',
   {city:"city = 'Taraz'",full:"client_id = 12 AND city = 'Taraz'",key:'client_id = 12',name:"name = 'Aida'",reordered:"city = 'Taraz' AND client_id = 12"}),
  plan('set','UPDATE m16_clients · SET',
   'Меняется только город, имя остаётся Aida. | Тек қала өзгереді, аты Aida болып қалады. | Change the city only. The name remains Aida.',
   {name:"name = 'Shymkent'",original:"city = 'Taraz'",new:"city = 'Shymkent'"}),
  predict('before','SELECT client_id, city',
   'До изменения нужен профиль 12 со старым городом. | Өзгеріске дейін бұрынғы қаласы бар 12-профиль керек. | Preview profile 12 with its old city.',
   {old:'12 · Taraz',new:'12 · Shymkent',other:'11 · Almaty'}),
  count('Подошла только карточка 12. | Тек 12-профиль сәйкес. | Only profile 12 matched.'),
  predict('row','RETURNING client_id, city',
   'Обычный RETURNING у UPDATE показывает новое значение. | UPDATE ішіндегі қарапайым RETURNING жаңа мәнді көрсетеді. | For UPDATE, plain RETURNING gives the new value.',
   {old:'12 · Taraz',new:'12 · Shymkent',other:'11 · Shymkent'}),
 ],['full','reordered'].map(guard=>({guard,set:'new',before:'old',count:'n1',row:'new'}))),
 task(3,'B',['accounts'],['account_id','state'],[
  plan('guard',"UPDATE m16_accounts · SET state = 'active' · WHERE",
   'Состояние pending проверяется до каждой попытки вместе с ключом и владельцем. | Әр әрекет алдында pending күйін, кілтін және иесін бірге тексер. | Match pending together with key and owner on every attempt.',
   {key:'account_id = 503',full:"client_id = 12 AND account_id = 503 AND state = 'pending'",owner:"client_id = 12 AND state = 'pending'",unguarded:'client_id = 12 AND account_id = 503',reordered:"state = 'pending' AND account_id = 503 AND client_id = 12"}),
  predict('first','Первый UPDATE: число строк и RETURNING | Бірінші UPDATE: жол саны және RETURNING | First UPDATE: count and RETURNING',
   'Переход pending → active разрешён один раз. | pending → active ауысуына бір рет рұқсат берілген. | The pending → active transition is allowed once.',
   {none:'0 · ∅',old:'1 · (503, pending)',one:'1 · (503, active)'}),
  predict('repeat','Повтор: число строк и RETURNING | Қайталау: жол саны және RETURNING | Repeat: count and RETURNING',
   'При повторе условие pending ложно: UPDATE 0 и пустой RETURNING. | Қайталағанда pending шарты жалған: UPDATE 0, RETURNING бос. | On repeat, pending is false: UPDATE 0 and empty RETURNING.',
   {empty:'0 · ∅',one:'1 · (503, active)',null:'0 · NULL'}),
  predict('final','Итоговое состояние | Соңғы күй | Final state',
   'Пустой результат второго UPDATE не отменяет первый. | Екінші UPDATE бос болса да, бірінші нәтиже сақталады. | An empty second result does not undo the first update.',
   {pending:'pending',active:'active',none:'∅'}),
 ],['full','reordered'].map(guard=>({guard,first:'one',repeat:'empty',final:'active'}))),

 task(4,'B',['accounts','ops'],['account_id','client_id','state'],[
  closeGuard(501,11),
  predict('extra','Лишний счёт в черновике | Алғашқы нұсқадағы артық шот | Extra account in the draft',
   '504 тоже активен и пуст, но принадлежит клиенту 12. | 504 те белсенді және бос, бірақ иесі 12-клиент. | 504 is also active and empty, but belongs to client 12.',
   {a:'502',b:'504',c:'503'}),
  count('Закрывается только счёт 501. | Тек 501-шот жабылады. | Only account 501 closes.'),
  predict('row','RETURNING account_id, client_id, state',
   'У 501 меняется только состояние. Все четыре операции сохраняются. | 501-шоттың тек күйі өзгереді. Төрт операция да сақталады. | Only the state of 501 changes. All four operations remain.',
   {target:'501 · 11 · closed',other:'504 · 12 · closed',gone:'∅'}),
 ],['full','reordered'].map(guard=>({guard,extra:'b',count:'n1',row:'target'})),
 "SELECT account_id FROM pg_temp.m16_accounts\nWHERE state = 'active' AND balance = 0;\n→ {501, 504}"),

 task(5,'B',['presets'],['client_id','code','title'],[
  plan('guard','DELETE · m16_presets · WHERE',
   'Проверь пару ключей и признак закрепления. | Кілт жұбы мен бекіту белгісін тексер. | Check the key pair and the pin flag.',
   {code:"code = 'month'",owner:'client_id = 12 AND pinned = false',pair:"client_id = 12 AND code = 'month'",full:"client_id = 12 AND code = 'month' AND pinned = false",reordered:"pinned = false AND code = 'month' AND client_id = 12"}),
  count('Нужен один шаблон одного владельца. | Бір иенің бір үлгісі керек. | Remove one owner’s single preset.'),
  predict('row','RETURNING client_id, code, title',
   'DELETE возвращает поля удалённой записи. | DELETE жойылған жазбаның өрістерін қайтарады. | DELETE returns the removed row’s fields.',
   {none:'∅',spring:'12 · month · Spring',april:'11 · month · April'}),
  predict('survivor','Какой month остался? | Қай month қалды? | Which month remains?',
   'У второго клиента тот же код образует другую пару. | Екінші клиентте сол код басқа жұп құрайды. | The same code forms another pair for the other client.',
   {april:'11 · month · April',spring:'12 · month · Spring',none:'∅'}),
 ],['full','reordered'].map(guard=>({guard,count:'n1',row:'spring',survivor:'april'}))),

 task(6,'B',['clients','presets'],presetColumns,[
  conflictKey(),
  plan('action','При совпадении | Сәйкес келсе | On conflict',
   'Старый шаблон не нужно перезаписывать. | Бұрынғы үлгі қайта жазылмайды. | Keep the existing preset untouched.',
   {rename:'DO UPDATE SET title = EXCLUDED.title',skip:'DO NOTHING'}),
  count('Один из двух ключей уже занят и пропускается. | Екі кілттің бірі бар, ол өткізіледі. | One of the two keys is already present and is skipped.'),
  predict('row','RETURNING client_id, code, title, pinned',
   'Клиент 12 получает новый шаблон. Сохранённый Seven не возвращается. | Жаңа үлгі 12-клиентке қосылады. Бұрынғы Seven қайтарылмайды. | Client 12 gets the new preset. Existing Seven is not returned.',
   {old:'11 · week · Seven · true',both:'11 · week · Digest · true; 12 · week · Digest · false',added:'12 · week · Digest · false'}),
 ],['pair','reverse'].map(key=>({key,action:'skip',count:'n1',row:'added'})),
 "(client_id, code, title)\n(11, 'week', 'Digest') · (12, 'week', 'Digest')"),

 task(7,'B',['clients','presets'],presetColumns,[
  conflictKey(),
  plan('action','При совпадении | Сәйкес келсе | On conflict',
   'Предложенное название берётся из EXCLUDED, но pinned не входит в SET. | Жаңа атау EXCLUDED ішінен алынады, pinned SET ішіне кірмейді. | Read the incoming title from EXCLUDED. Leave pinned out of SET.',
   {skip:'DO NOTHING',rename:'DO UPDATE SET title = EXCLUDED.title',overwrite:'DO UPDATE SET title = EXCLUDED.title, pinned = false'}),
  count('Обработано две строки: обновление и вставка. Даже при прежнем названии Review обновление засчиталось бы. | Екі жол өңделді: біреуі жаңартылды, біреуі қосылды. Атау бұрыннан Review болса да, жаңарту саналады. | Two rows are processed: one update and one insert. An existing Review would still count as updated.'),
  predict('rows','RETURNING client_id, code, title, pinned',
   'У 11 сохраняется true, у нового шаблона 12 по умолчанию false. | 11-де true сақталады, 12-нің жаңа үлгісі әдепкіде false. | Client 11 keeps true. Client 12’s new preset defaults to false.',
   {kept:'11 · week · Review · true; 12 · week · Review · false',lost:'11 · week · Review · false; 12 · week · Review · false',new:'12 · week · Review · false'}),
 ],['pair','reverse'].map(key=>({key,action:'rename',count:'n2',rows:'kept'})),
 "(client_id, code, title)\n(11, 'week', 'Review') · (12, 'week', 'Review')"),
 task(8,'C',['clients','accounts','ops'],['op_id','d','delta'],[
  plan('profile','Порядок действий с профилем 21 | 21-профильдегі әрекет реті | Steps for profile 21',
   'Создай профиль, затем проверь ключ и предыдущий город перед правкой. | Профиль қосып, түзетерде кілті мен бұрынғы қаласын тексер. | Create the profile, then match its key and previous city before correcting it.',
   {unguarded:'INSERT 21 · Ali · Kokshetau → UPDATE 21 → Aktobe',guarded:'INSERT 21 · Ali · Kokshetau → UPDATE 21 + Kokshetau → Aktobe',reverse:'UPDATE 21 → Aktobe → INSERT 21 · Ali · Kokshetau'}),
  plan('account','Счёт 701: создание и активация | 701-шотты ашу және іске қосу | Account 701: creation and activation',
   'Создай счёт клиента 21. Активируй его по ключу, владельцу и состоянию pending. | 21-клиентке шот аш. Кілті, иесі және pending күйі сәйкес болса, іске қос. | Create the account for client 21. Match key, owner and pending state before activation.',
   {jump:'INSERT (701, 21, active, 0)',any:'INSERT (701, 21) → UPDATE 701 → active',step:'INSERT (701, 21) → UPDATE 701 + 21 + pending → active'}),
  closeGuard(701,21),history(21,701),order(),
  predict('counts','Число строк пяти команд до чтения | Оқуға дейінгі бес команданың жол саны | Counts for the five changes before reading',
   'У каждой из пяти команд одна целевая строка. | Бес команданың әрқайсысына бір жол сәйкес. | Each of the five commands affects one row.',
   {five:'1 · 1 · 1 · 1 · 1',four:'1 · 1 · 1 · 1 · 0',skip:'1 · 0 · 1 · 1 · 1'}),
  predict('rows','Выписка: op_id, d, delta | Үзінді: op_id, d, delta | Statement: op_id, d, delta',
   'Переходы состояния здесь не создают операции. | Күй өзгерісі бұл жерде операция қоспайды. | State transitions do not create operation records here.',
   {empty:'∅',zero:'701 · NULL · 0',one:'701 · closed · 0'}),
  predict('proof','Проверка в m16_accounts: account_id, client_id, state, balance | m16_accounts кестесін тексер: account_id, client_id, state, balance | Verify in m16_accounts: account_id, client_id, state, balance',
   'Проверь счёт отдельно: история пуста, а строка счёта остаётся. | Шотты бөлек тексер: тарихы бос, бірақ шот жазбасы бар. | Check the account separately. No operations exist, but the account does.',
   {gone:'∅',closed:'701 · 21 · closed · 0',opened:'701 · 21 · active · 0'}),
 ],['full','reordered'].flatMap(guard=>['owned','reordered'].map(history=>({
  profile:'guarded',account:'step',guard,history,sort:'both',counts:'five',rows:'empty',proof:'closed',
 })))),

 task(9,'capstone',['clients','accounts','ops'],['op_id','d','delta'],[
  closeGuard(801,31),history(31,801),historyOutput(),order(),
  predict('preview','Ключи для закрытия | Жабылатын шот кілттері | Keys selected for closure',
   'Счёт 802 принадлежит тому же клиенту, а 803 другому. Ни один из них не указан в заявке. | 802-шот сол клиенттікі, 803 басқа клиенттікі. Екеуі де өтініште жоқ. | 802 has the same owner, 803 a different one. Neither is requested.',
   {pair:'801, 802',target:'801',all:'801, 802, 803'}),
  count('Одна заявка на один конкретный счёт. | Өтініш нақты бір шотқа берілген. | The request names one specific account.'),
  predict('rows','Ключи операций по порядку | Операция кілттерінің реті | Operation IDs in order',
   'Исключи чужие операции. Дата у 92 и 93 одна, поэтому порядок определяет op_id. | Басқа шоттың операцияларын алып таста. 92 мен 93 күні бірдей, сондықтан ретті op_id анықтайды. | Exclude other accounts. 92 and 93 tie on date, so op_id breaks the tie.',
   {asc:'92, 93, 91',all:'95, 94, 93, 92, 91',proper:'93, 92, 91',empty:'∅'}),
  predict('proof','Чем подтвердить результат? | Нәтижені қалай дәлелдейсің? | What proves the outcome?',
   "Одна строка могла относиться к 802. Сверь 801, владельца 31, состояние closed и три прежние операции. | Бір жол 802-шотқа да тиесілі болуы мүмкін. 801 кілтін, 31 иесін, closed күйін және бұрынғы үш операцияны тексер. | One row might have referred to 802. Match key 801, owner 31, state closed and the three original operations.",
   {one:'Только UPDATE 1 | Тек UPDATE 1 | UPDATE 1 only',state:'Только состояние closed | Тек closed күйі | Just state closed',
    evidence:'Ключ, владелец, состояние и сверка прежних операций | Кілт, ие, күй және бұрынғы операцияларды салыстыру | Key, owner, state and comparison with the original operations'}),
 ],['full','reordered'].flatMap(guard=>['owned','reordered'].map(history=>({
  guard,history,projection:'operation',sort:'both',preview:'target',count:'n1',rows:'proper',proof:'evidence',
 })))),
];
