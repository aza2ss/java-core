// Only identifiers, tuples, formulas and numbers are shared verbatim across languages.
export const t=value=>{
 const [ru,kk=ru,en=ru]=value.split(' | ');
 return {ru,kk,en};
};
const source=(id,url,title,relevance)=>({id,url,title:t(title),relevance:t(relevance)});
export const normalizationSources=[
 source('norm-dependencies','https://opentextbc.ca/dbdesign01/chapter/chapter-11-functional-dependencies/',
  'Database Design, 2-е изд.: функциональные зависимости | Database Design, 2-басылым: функционалдық тәуелділіктер | Database Design, 2nd ed.: Functional Dependencies',
  'Глава 11. Как установить, какие значения зависят друг от друга. | 11-тарау. Қай мәндер бір-біріне тәуелді екенін анықтау. | Chapter 11. Identifying dependencies between values.'),
 source('norm-design-anomalies','https://opentextbc.ca/dbdesign01/chapter/chapter-12-normalization/',
  'Database Design, 2-е изд.: нормализация | Database Design, 2-басылым: қалыпқа келтіру | Database Design, 2nd ed.: Normalization',
  'Глава 12. Примеры аномалий и разбиения таблиц. Для точных условий нормальных форм см. также Database System Concepts. | 12-тарау. Аномалиялар мен кестелерді бөлу мысалдары. Қалыпты формалардың нақты шарттарын Database System Concepts оқулығынан да қара. | Chapter 12. Examples of anomalies and table decomposition. See also Database System Concepts for the formal criteria.'),
 source('norm-relations','https://www.db-book.com/slides-dir/PDF-dir/ch7.pdf',
  'Database System Concepts: проектирование отношений | Database System Concepts: қатынастарды жобалау | Database System Concepts: Relational Database Design',
  'Глава 7. Ключи, 3НФ и соединение без потерь. | 7-тарау. Кілттер, 3ҚФ және шығынсыз біріктіру. | Chapter 7. Keys, 3NF and lossless joins.'),
 source('norm-partial','https://www.db-book.com/db6/practice-exer-dir/8s.pdf#page=9',
  'Database System Concepts: упражнение 8.17 | Database System Concepts: 8.17-жаттығу | Database System Concepts: Exercise 8.17',
  '6-е издание, с. 9 PDF. Для 2НФ учитывают все потенциальные ключи, а не только первичный. | 6-басылым, PDF файлының 9-беті. 2ҚФ үшін бастапқы кілтпен шектелмей, барлық үміткер кілтті ескереміз. | Sixth edition, PDF p. 9. The 2NF test considers all candidate keys, not just the primary key.'),
 source('norm-lossless','https://www.cs.toronto.edu/~avaisman/csc343summer/tutorials/tut_3NF.pdf#page=2',
  'Университет Торонто: разбиение в 3НФ | Торонто университеті: 3ҚФ-ға келтіру | University of Toronto: 3NF decomposition',
  'CSC343. Почему сохранение зависимостей и восстановление строк проверяют отдельно. | CSC343. Тәуелділіктердің сақталуы мен жолдардың қалпына келуін неге бөлек тексереді? | CSC343. Why dependency preservation and lossless reconstruction are distinct checks.'),
 source('norm-constraints','https://www.postgresql.org/docs/18/ddl-constraints.html',
  'PostgreSQL 18: ограничения | PostgreSQL 18: шектеулер | PostgreSQL 18: Constraints',
  'Раздел 5.5. Составные ключи, уникальность, обязательные ссылки. | 5.5-бөлім. Құрама кілттер, бірегейлік және міндетті сілтемелер. | Section 5.5. Composite keys, uniqueness and required references.'),
 source('norm-identity','https://www.postgresql.org/docs/18/ddl-identity-columns.html',
  'PostgreSQL 18: столбцы IDENTITY | PostgreSQL 18: IDENTITY бағандары | PostgreSQL 18: Identity Columns',
  'Раздел 5.3. Почему генерация значения не гарантирует уникальность. | 5.3-бөлім. Мәнді автоматты түрде беру неліктен бірегейлікті кепілдемейді? | Section 5.3. Why generating a value does not guarantee uniqueness.'),
 source('norm-snapshot','https://www.postgresql.org/docs/18/rules-materializedviews.html',
  'PostgreSQL 18: материализованные представления | PostgreSQL 18: материалданған көріністер | PostgreSQL 18: Materialized Views',
  'Раздел 39.3. Пример сохранённого результата, который может устареть. | 39.3-бөлім. Сақталған нәтиженің ескіруі туралы мысал. | Section 39.3. An example of a stored result becoming stale.'),
];

// The first three lines belong to a single customer. The store supplies the IDs;
// never derive an ID from a name or phone number.
export const initial={
 name:'order_lines',
 columns:['order_id','customer','phone','product','quantity'],
 rows:[[1,'Aida','111','Laptop',1],[1,'Aida','111','Mouse',2],[2,'Aida','111','Monitor',1]],
};
export const expanded={
 columns:['order_id','customer_id','customer','phone','product_id','product','quantity'],
 rows:[[1,10,'Aida','111',21,'Laptop',1],[1,10,'Aida','111',22,'Mouse',2],
       [2,10,'Aida','111',23,'Monitor',1],[3,11,'Aida','222',22,'Mouse',4]],
};
export const dependencies=`order_id → customer_id
customer_id → customer, phone
product_id → product
(order_id, product_id) → quantity`;

export const normalizationTaskIds=[
 'pg-norm-anomalies','pg-norm-unpack','pg-norm-determinants','pg-norm-split-orders',
 'pg-norm-repair-join','pg-norm-pair-policy','pg-norm-stock',
];
