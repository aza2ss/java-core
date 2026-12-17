import {initial,expanded,dependencies,normalizationTaskIds,t} from './normalization-data.mjs';

const field=(id,label,explain,options)=>({id,label:t(label),explain:t(explain),
 options:options.map(([id,label])=>({id,label:t(label)}))});
const task=(i,stage,title,prompt,diagram,fields,solutions)=>({
 id:normalizationTaskIds[i],kind:'schema',stage,title:t(title),prompt:t(prompt),
 diagram,fields,solutions,independent:stage==='capstone',
});
const diagram=table=>[table.columns,...table.rows].map(row=>row.join('  ')).join('\n');
const risks=[['update','Изменение | Өзгерту | Update'],['delete','Удаление | Жою | Deletion'],['insert','Вставка | Қосу | Insertion']];
const lines=[['monitor','(8,23,1)'],['less','(8,21,1)'],['more','(8,23,3)'],['laptop','(8,21,3)'],['sum','(8,21,4)']];
const determinant=[['phone','phone'],['product','product_id'],['order','order_id'],['pair','(order_id,product_id)'],['name','customer']];
const location=[['orders','Только orders | Тек orders | orders only'],['customers','Только customers | Тек customers | customers only'],
 ['both','Обе таблицы | Екі кесте де | Both tables']];
const verdict=[['no','Не подходит | Жарамайды | Not valid'],['yes','Подходит | Жарайды | Valid']];
const target=[['w','W'],['p','P'],['s','S'],['wp','W + P'],['ws','W + S'],['ps','P + S'],['wps','W + P + S']];
const stock={w:'ws',warehouse:'w',p:'ps',product:'p',units:'s',refs:'both',result:'three-eleven'};

export const normalizationTasks=[
 task(0,'A','Сопоставь риск с действием | Әр әрекетке тиісті қатерді таңда | Match each risk to a change',
  'Выбери тип аномалии для каждого события. Начинай каждый раз с исходных трёх позиций одной клиентки. Это единственная таблица; в ней разрешены только реальные покупки, все поля обязательны. | Әр оқиға үшін аномалия түрін таңда. Әр жолы бір клиенттің бастапқы үш тауар жолынан баста. Жалғыз кестеге тек нақты сатып алуды жазуға болады, барлық өріс міндетті. | Classify each event. Start each time from the same three lines for one customer. This is the only table. Every field is required and every row must represent an actual purchase.',
  diagram(initial),[
   field('catalog','Записать новый товар до продажи | Жаңа тауарды сатпай тұрып тіркеу | Record a product before its first sale',
    'Это аномалия вставки: пока товар не купили, нет настоящего заказа, к которому можно его приписать. | Бұл қосу аномалиясы: тауар сатылғанша оны тіркеуге болатын нақты тапсырыс жоқ. | This is an insertion anomaly: a new product has no real order yet.',risks),
   field('phone','Заменить телефон лишь в заказе 2 | Нөмірді тек 2-тапсырыста ауыстыру | Change the number on order 2 only',
    'Это аномалия изменения: в заказе 1 останутся две устаревшие копии текущего номера. | Бұл өзгерту аномалиясы: 1-тапсырыста нөмірдің ескі екі көшірмесі қалады. | This is an update anomaly: order 1 keeps two stale copies of the same phone number.',risks),
   field('laptop','Убрать строку Laptop и потерять название | Laptop жолын өшіріп, атауын жоғалту | Remove the Laptop line and lose its label',
    'Это аномалия удаления: вместе с позицией исчезнет единственная запись о товаре. | Бұл жою аномалиясы: тауар жолымен бірге ол туралы жалғыз жазба жоғалады. | This is a deletion anomaly: removing a purchase removes the only record of the product.',risks),
  ],[{catalog:'insert',phone:'update',laptop:'delete'}]),

 task(1,'A','Распакуй заказ 8 | 8-тапсырысты жолдарға бөл | Unpack order 8',
  'В записи сначала идёт ID товара, затем его количество. Собери ровно две позиции заказа 8 без повторов. Порядок не важен. | Жазбада алдымен тауардың ID мәні, кейін саны берілген. 8-тапсырыс үшін қайталанбайтын екі жолды таңда. Реті маңызды емес. | Each entry gives a product ID followed by its quantity. Select exactly two distinct lines for order 8, in either order.',
  '8: «21:3, 23:1»\n(order_id, product_id, quantity)',[
   field('first','Первая позиция | Бірінші жол | First line',
    'Нужны (8,21,3) и (8,23,1). Число после двоеточия относится к товару перед ним. | (8,21,3) және (8,23,1) керек. Қос нүктеден кейінгі сан алдындағы тауарға тиесілі. | Use (8,21,3) and (8,23,1). The count belongs to the product just before its colon.',lines),
   field('second','Вторая позиция | Екінші жол | Second line',
    'В заказе три единицы товара 21 и одна товара 23. Не объединяй их в четыре единицы одного товара. | Тапсырыста 21-тауардың үш данасы мен 23-тауардың бір данасы бар. Оларды бір тауардың төрт данасы деп қоспа. | The order has three units of 21 and one of 23. Do not collapse them into four of the same product.',lines),
  ],[{first:'laptop',second:'monitor'},{first:'monitor',second:'laptop'}]),

 task(2,'B','Найди минимальный определитель | Артық өрісі жоқ анықтауышты тап | Find a minimal determinant',
  'Для каждого поля R выбери набор, который его определяет и из которого нельзя убрать ни одного поля. Действуют только указанные правила и их следствия. | R кестесіндегі әр өрісті анықтайтын, бір де бір өрісін алып тастауға болмайтын жиынды таңда. Тек көрсетілген ережелер мен олардың салдары қолданылады. | For each field in R, choose a determinant from which no field can be removed. Only the given rules and their consequences apply.',
  dependencies,[
   field('customer','customer_id',
    'Каждый заказ принадлежит одному клиенту. К order_id незачем добавлять product_id. | Әр тапсырыс бір клиентке тиесілі. order_id өрісіне product_id қосудың қажеті жоқ. | Each order has one customer. Adding product_id to order_id is unnecessary.',determinant),
   field('product','product',
    'У товара одно текущее название независимо от заказа. Достаточно product_id. | Тауардың қазіргі атауы тапсырысқа тәуелді емес. product_id жеткілікті. | A product has one current label, independent of the order. product_id is enough.',determinant),
   field('quantity','quantity',
    'В заказе 1 разные количества, и товар 22 купили то по две, то по четыре штуки. Нужны и order_id, и product_id. | 1-тапсырыста сандар әртүрлі, ал 22-тауар бірде екі, бірде төрт данадан алынған. order_id де, product_id де қажет. | Order 1 has different quantities, and product 22 appears with counts 2 and 4. Both order_id and product_id are needed.',determinant),
  ],[{customer:'order',product:'product',quantity:'pair'}]),

 task(3,'B','Перенеси поля из orders_wide | orders_wide өрістерін бөл | Split orders_wide',
  'Раздели orders_wide на orders и customers в 3НФ без новых полей. Выбери, где оставить каждый столбец, и укажи обязательную ссылку. У клиента бывает несколько заказов. | orders_wide кестесін жаңа өріс қоспай, 3ҚФ-дағы orders және customers кестелеріне бөл. Әр бағанның орнын және міндетті сілтемені таңда. Бір клиент бірнеше тапсырыс бере алады. | Split orders_wide into orders and customers in 3NF without new fields. Place each column and choose the required reference. A customer may have multiple orders.',
  'orders_wide(order_id PK, customer_id, customer, phone)\norder_id → customer_id\ncustomer_id → customer, phone',[
   field('order','order_id','Один клиент может сделать несколько заказов. order_id нужен только в orders. | Бір клиент бірнеше тапсырыс бере алады. order_id тек orders кестесіне керек. | A customer can place multiple orders. Keep order_id only in orders.',location),
   field('id','customer_id','Это ключ клиента в customers и ссылка в orders. | Бұл customers кестесінде клиент кілті, orders кестесінде сілтеме. | This is the key in customers and a reference in orders.',location),
   field('name','customer','Имя зависит от клиента, не от покупки. Оставь его в customers. | Аты сатып алуға емес, клиентке тәуелді. Оны customers кестесінде қалдыр. | The name belongs to the customer, not the purchase. Keep it in customers.',location),
   field('phone','phone','Текущий номер меняем один раз в customers. | Қазіргі нөмірді customers кестесінде бір рет өзгертеміз. | Update the current number once in customers.',location),
   field('fk','Внешний ключ | Сыртқы кілт | Foreign key',
    'orders.customer_id ссылается на уникальный customers.customer_id. Обратная ссылка не подходит: в заказах ID клиента может повторяться. | orders.customer_id бірегей customers.customer_id мәніне сілтейді. Кері бағыт жарамайды: тапсырыстарда клиенттің ID мәні қайталанады. | orders.customer_id references unique customers.customer_id. The reverse fails because a customer ID can recur in orders.',
    [['back','customers.customer_id → orders.customer_id'],['forward','orders.customer_id → customers.customer_id'],['wrong','orders.order_id → customers.customer_id']]),
  ],[{order:'orders',id:'both',name:'customers',phone:'customers',fk:'forward'}]),

 task(4,'debug','Отладка: лишние строки | Қатені тап: артық жолдар | Debug: extra rows',
  'В R четыре позиции. К ним присоединили клиентов по имени. Сколько строк даст соединение до DISTINCT и LIMIT? Какое исправление вернёт правильный customers.phone для каждой позиции при любых допустимых данных? | R кестесінде төрт тауар жолы бар. Клиенттерді аты бойынша біріктірдік. DISTINCT пен LIMIT қолданғанға дейін неше жол шығады? Ережеге сай кез келген дерек үшін әр жолға дұрыс customers.phone мәнін қалай табамыз? | R has four lines. Customers were joined by name. How many rows match before DISTINCT or LIMIT? Which repair returns the right customers.phone for each line on all valid data?',
  `R
${diagram(expanded)}

customers(customer_id, customer, phone)
(10,Aida,111) (11,Aida,222)

SELECT R.order_id, R.product_id, customers.phone
FROM R JOIN customers ON R.customer = customers.customer`,[
   field('rows','Число строк: COUNT(*) | Жол саны: COUNT(*) | Row count: COUNT(*)',
    'Каждая из четырёх позиций совпадает с двумя Aida. Из 8 строк 4 лишние: например, заказ 1 с товаром 21 ошибочно получает и номер 222. | Төрт жолдың әрқайсысына екі Aida сәйкес келеді. 8 жолдың 4-еуі артық: мысалы, 1-тапсырыстағы 21-тауарға 222 нөмірі де қате қосылады. | Each of four lines matches both Aidas. Four of the eight rows are spurious: order 1, product 21 is wrongly paired with phone 222 as well.',
    [['two','2'],['four','4'],['six','6'],['eight','8']]),
   field('repair','Что изменить? | Нені өзгерту керек? | Which fix?',
    'В ON сравни customer_id. DISTINCT не склеит разные номера, LIMIT не проверит, кому они принадлежат. Если потерять ID и оставить у позиции только имя, надёжно восстановить связь уже нельзя. | ON шартында customer_id мәндерін салыстыр. DISTINCT әртүрлі нөмірлерді біріктірмейді, LIMIT олардың иесін тексермейді. Жолда ID орнына тек есім қалса, байланысты сенімді түрде қайта құру мүмкін емес. | Match customer_id in ON. DISTINCT cannot merge different phones, and LIMIT does not verify ownership. If a split kept only the name and discarded the customer ID from each line, no reliable repair would remain.',
    [['distinct','SELECT DISTINCT'],['id','ON R.customer_id = customers.customer_id'],['limit','LIMIT 4'],['product','ON R.product_id = customers.customer_id']]),
  ],[{rows:'eight',repair:'id'}]),

 task(5,'C','Какие ключи защищают позицию? | Қай кілттер тауар жолын қорғайды? | Which keys protect a line?',
  'Обе ссылки обязательны, quantity > 0. Для каждой схемы реши: можно ли сохранить все четыре позиции и гарантированно запретить повтор пары? Варианты проверяются отдельно. Для line_id доступны разные значения. | Екі сілтеме де міндетті, quantity > 0. Әр сызбаны бөлек тексер: төрт жолдың бәрін сақтап, жұптың қайталануына тыйым сала аламыз ба? line_id үшін әртүрлі мән беруге болады. | Both references are required; quantity > 0. Judge each policy separately: can it store all four lines and guarantee the pair cannot repeat? Distinct line_id values are available.',
  'order_items(order_id, product_id, quantity)\n(1,21,1) (1,22,2) (2,23,1) (3,22,4)',[
   field('pair','PRIMARY KEY(order_id, product_id)',
    'Составной ключ запрещает повтор пары, но не запрещает повтор одного из ID. | Құрама кілт жұптың қайталануына тыйым салады, ал жеке ID қайталана алады. | The composite key blocks duplicate pairs without prohibiting repeated individual IDs.',verdict),
   field('combined','line_id PRIMARY KEY; UNIQUE(product_id, order_id)',
    'Оба ID обязательны. Перестановка столбцов в UNIQUE не меняет правило уникальности пары. | Екі ID де міндетті. UNIQUE ішіндегі бағандардың ретін ауыстыру жұптың бірегейлік шартын өзгертпейді. | Both IDs are required. Reversing the columns in UNIQUE does not change pair uniqueness.',verdict),
   field('single','line_id PRIMARY KEY',
    'Новый line_id позволяет повторно записать (1,22). Уникальность самой пары не проверяется. | Басқа line_id беріп, (1,22) жұбын қайта жазуға болады. Жұптың бірегейлігі тексерілмейді. | A fresh line_id permits a second (1,22). Nothing checks the pair itself.',verdict),
   field('separate','UNIQUE(order_id); UNIQUE(product_id)',
    'Не пройдут две позиции заказа 1 и две покупки товара 22. Такие ограничения слишком строгие. | 1-тапсырыстағы екі тауарды да, 22-тауардың екі сатып алуын да сақтай алмаймыз. Шектеулер тым қатаң. | This rejects the two lines in order 1 and the two purchases of product 22. The constraints are too strict.',verdict),
  ],[{pair:'yes',combined:'yes',single:'no',separate:'no'}]),

 task(6,'capstone','Самостоятельно: остаток на складе | Өз бетіңше: қоймадағы қор | Independent: warehouse stock',
  'Одна пара «склад и товар» имеет один остаток. У склада и товара по одному текущему названию; названия могут повторяться. Других зависимостей, кроме вытекающих из этих правил, нет. Разнеси пять полей без лишних копий по трём таблицам в 3НФ: W (склады, PK w), P (товары, PK p), S (остатки). Все поля обязательны. Для S выбери ключ и обе ссылки. Допускается дополнительный stock_id. После соединения по ключам найди число строк и сумму units. | Әр қойма мен тауар жұбына бір қалдық тиесілі. Қойма мен тауардың әрқайсысында бір қазіргі атау бар. Атаулар қайталануы мүмкін. Осы ережелер мен олардың салдарынан басқа тәуелділік жоқ. Бес өрісті артық көшірмесіз 3ҚФ-дағы үш кестеге бөл: W (қоймалар, PK w), P (тауарлар, PK p), S (қалдықтар). Барлық өріс міндетті. S кестесіне кілт пен екі сілтемені таңда. Қосымша stock_id өрісін қолдануға болады. Кілттер бойынша біріктірген соң жол саны мен units қосындысын тап. | Each warehouse–product pair has one stock count. Each warehouse and product has one current label; labels may repeat. No other dependencies hold except those implied by these rules. Place all five fields without redundant copies in three 3NF tables: W (warehouses, PK w), P (products, PK p), S (stock). All fields are required. Choose a key and both references for S. An extra stock_id is allowed. After joining by key find the row count and sum of units.',
  'w  warehouse  p   product  units\n5  East       21  Laptop   2\n5  East       22  Mouse    8\n6  East       22  Mouse    1',[
   field('w','w','Уникальный w в W связывает склад с его остатками в S. | W кестесіндегі бірегей w қойманы S кестесіндегі қалдықтарымен байланыстырады. | The unique w in W connects the warehouse to its counts in S.',target),
   field('warehouse','warehouse','Название зависит от w и хранится только в W. Два склада называются East. | Атау w мәніне тәуелді және тек W кестесінде сақталады. Екі қойманың да атауы East. | The name depends on w and belongs only in W. Two warehouses are named East.',target),
   field('p','p','Ключ товара p в P нужен и в S как ссылка. | P кестесіндегі тауар кілті p сыртқы сілтеме ретінде S кестесіне де керек. | The product key p in P is also needed as a reference in S.',target),
   field('product','product','Название зависит от p. Копия в S снова создаст частичную зависимость. | Атау p мәніне тәуелді. S кестесіндегі көшірме қайтадан ішінара тәуелділік тудырады. | The label depends on p. Copying it into S restores a partial dependency.',target),
   field('units','units','Товар 22 есть на двух складах в количествах 8 и 1. Количество зависит от пары (w,p) и хранится только в S. | 22-тауардың бір қоймада 8, екіншісінде 1 данасы бар. Сан (w,p) жұбына тәуелді және тек S кестесінде сақталады. | Product 22 has counts 8 and 1 in different warehouses. The count depends on (w,p) and belongs in S alone.',target),
   field('key','Ключи S | S кілттері | Keys for S',
    'Защити пару составным PK или UNIQUE вместе с PK stock_id. Порядок двух полей для уникальности не важен. Один stock_id допускает дубль (5,22). | Жұпты құрама PK арқылы немесе stock_id бастапқы кілтімен бірге UNIQUE арқылы қорға. Бірегейлік үшін екі өрістің реті маңызды емес. Жалғыз stock_id (5,22) жұбының қайталануына жол береді. | Enforce the pair with a composite PK or UNIQUE alongside a stock_id PK. Either column order works for uniqueness. A stock_id alone permits a duplicate (5,22).',
    [['id','PK(stock_id)'],['wp','PK(w,p)'],['separate','UNIQUE(w); UNIQUE(p)'],['id-pw','PK(stock_id); UNIQUE(p,w)'],
     ['pw','PK(p,w)'],['triple','PK(w,p,units)'],['id-wp','PK(stock_id); UNIQUE(w,p)']]),
   field('refs','Внешние ключи S | S сыртқы кілттері | Foreign keys of S',
    'Из S ссылайся по w на W и по p на P. Нужны обе ссылки, каждая на свой справочник. | S кестесінен w арқылы W кестесіне, p арқылы P кестесіне сілтеме жаса. Екі сілтеме де керек, әрқайсысы өз кестесіне бағытталады. | Reference W by w and P by p from S. Both links must point to the right parent.',
    [['crossed','S.w → P.p; S.p → W.w'],['w','S.w → W.w'],['both','S.w → W.w; S.p → P.p'],['p','S.p → P.p']]),
   field('result','Число строк и сумма units | Жол саны және units қосындысы | Row count and sum of units',
    'Каждая пара даёт одну строку: (5,21), (5,22), (6,22). Итого 3 строки и 2 + 8 + 1 = 11 единиц. | Әр жұп бір жол береді: (5,21), (5,22), (6,22). Барлығы 3 жол, 2 + 8 + 1 = 11 дана. | Each pair produces one row: (5,21), (5,22), (6,22). That is 3 rows and 2 + 8 + 1 = 11 units.',
    [['two-nine','2; 9'],['three-ten','3; 10'],['six-twelve','6; 12'],['four-eleven','4; 11'],
     ['three-eleven','3; 11'],['two-eleven','2; 11'],['three-twelve','3; 12'],['four-ten','4; 10']]),
  ],['wp','pw','id-wp','id-pw'].map(key=>({...stock,key}))),
];
