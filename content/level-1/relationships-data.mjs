export const t=value=>{
 const [ru,kk,en]=value.split(' | ');
 return {ru,kk,en};
};
export const constraints='pg18-key-constraints';
export const relating='cs50-relating';
export const practical='practical-sql-design';
export const relationshipSources=[
 {id:constraints,title:t('PostgreSQL 18: ограничения | PostgreSQL 18: шектеулер | PostgreSQL 18: Constraints'),
  url:'https://www.postgresql.org/docs/18/ddl-constraints.html',
  relevance:t('Официальный источник для PRIMARY KEY, UNIQUE, FOREIGN KEY и NULL. | PRIMARY KEY, UNIQUE, FOREIGN KEY және NULL туралы ресми дереккөз. | The technical reference for PRIMARY KEY, UNIQUE, FOREIGN KEY and NULL.')},
 {id:relating,title:t('Harvard CS50 SQL: связи | Harvard CS50 SQL: байланыстар | Harvard CS50 SQL: Relating'),
  url:'https://cs50.harvard.edu/sql/notes/1/',
  relevance:t('Ориентир для схем и чтения связей на примерах. Курс использует SQLite; правила PostgreSQL сверены отдельно. | Сызбалар мен мысалдағы байланыстарды оқуға үлгі. Курста SQLite қолданылады; PostgreSQL ережелері бөлек тексерілген. | A model for reading relationships from diagrams and examples. CS50 uses SQLite; PostgreSQL-specific rules were verified separately.')},
 {id:practical,title:t('Энтони Дебаррос: Practical SQL | Энтони Дебаррос: Practical SQL | Anthony DeBarros: Practical SQL'),
  url:'https://nostarch.com/practical-sql-2nd-edition/',
  relevance:t('Главы 7–8: практический подход к связанным таблицам и проектированию; покупать книгу не нужно. | 7–8-тараулар: байланысты кестелер мен жобалауға практикалық көзқарас; кітапты сатып алу міндетті емес. | Chapters 7–8 inform the practical approach to related tables and design. The book is not required.')},
];
export const bankDiagram=`customers
  id [PK]
  name
     │ 1 : N
     ▼
accounts
  id [PK]
  customer_id [FK → customers.id]
  balance`;
export const relationshipFixture={
 name:'customers',
 columns:['id','name'],
 rows:[[11,'Dana'],[12,'Miras'],[13,'Aida']],
};
export const relationshipTaskIds=['pg-rel-trace-bank','pg-rel-author-books','pg-rel-user-profile',
 'pg-rel-optional-reviewer','pg-rel-enrollment-pair','pg-rel-repair-import','pg-rel-order-design'];
