// Content-only, scoped to the DDL module. SQL fragments below are reading material.
export function t(text){
 const parts=text.split(' | ');
 if(parts.length!==3||parts.some(part=>!part.trim()))throw new Error('DDL translation needs RU, KK and EN');
 const [ru,kk,en]=parts;
 return {ru,kk,en};
}
export const literal=code=>({ru:code,kk:code,en:code});
export const paragraphs=(...parts)=>Object.fromEntries(['ru','kk','en'].map(lang=>
 [lang,parts.map(part=>t(part)[lang]).join('\n\n')]));
export const ddlTaskIds=['pg-ddl-labels','pg-ddl-tickets','pg-ddl-branches','pg-ddl-balance',
 'pg-ddl-account-link','pg-ddl-old-rows','pg-ddl-library'];

const pg=(slug,title,relevance)=>({
 id:'pg-ddl-'+slug,title:t(title),url:'https://www.postgresql.org/docs/18/'+slug+'.html',relevance:t(relevance),
});
const pedagogy=(slug,url,title,relevance)=>({id:'pg-ddl-'+slug,url,title:t(title),relevance:t(relevance)});
export const ddlSources=[
 pg('sql-createdatabase','PostgreSQL 18: создание базы | PostgreSQL 18: дерекқор құру | PostgreSQL 18: CREATE DATABASE',
  'Права и ограничение на запуск в транзакции. | Құқықтар және транзакцияда орындау шектеуі. | Permissions and the transaction-block restriction.'),
 pg('ddl-schemas','PostgreSQL 18: схемы | PostgreSQL 18: схемалар | PostgreSQL 18: Schemas',
  'Как найти таблицу по имени схемы в текущей базе. | Ағымдағы дерекқордағы кестені схема атауымен табу. | Locating a table within the connected database.'),
 pg('ddl-basics','PostgreSQL 18: таблицы | PostgreSQL 18: кестелер | PostgreSQL 18: Table basics',
  'Как читать список столбцов и типов. | Бағандар мен түрлер тізімін оқу. | Reading a list of columns and types.'),
 pg('sql-createtable','PostgreSQL 18: создание таблицы | PostgreSQL 18: кесте құру | PostgreSQL 18: CREATE TABLE',
  'Запись правил для столбца и всей таблицы. | Баған мен кестеге ереже жазу. | Column-level and table-level rules.'),
 pg('ddl-constraints','PostgreSQL 18: ограничения | PostgreSQL 18: шектеулер | PostgreSQL 18: Constraints',
  'Разделы 5.5.1–5.5.5: от CHECK до связей между таблицами. | 5.5.1–5.5.5 бөлімдері: CHECK пен кестеаралық байланыстар. | Sections 5.5.1–5.5.5: from CHECK to references between tables.'),
 pg('ddl-identity-columns','PostgreSQL 18: нумерация строк | PostgreSQL 18: жолдарды нөмірлеу | PostgreSQL 18: Identity columns',
  'Что генерирует последовательность и что проверяет ключ. | Тізбек не жасайды, кілт нені тексереді. | What a sequence generates versus what a key guarantees.'),
 pg('ddl-default','PostgreSQL 18: значения по умолчанию | PostgreSQL 18: әдепкі мәндер | PostgreSQL 18: Default values',
  'Подстановка пропущенных значений. | Берілмеген мәндерді толтыру. | Supplying omitted values.'),
 pg('datatype-numeric','PostgreSQL 18: числовые типы | PostgreSQL 18: сандық түрлер | PostgreSQL 18: Numeric types',
  'Точность numeric, округление и особые значения. | numeric дәлдігі, дөңгелектеу және арнайы мәндер. | Precision, rounding and special values of numeric.'),
 pg('functions-string','PostgreSQL 18: текстовые функции | PostgreSQL 18: мәтін функциялары | PostgreSQL 18: String functions',
  'Как btrim убирает пробелы по краям. | btrim шеткі бос орындарды қалай алып тастайды. | How btrim strips surrounding spaces.'),
 pg('ddl-alter','PostgreSQL 18: изменение таблиц | PostgreSQL 18: кестелерді өзгерту | PostgreSQL 18: Modifying tables',
  'Что меняется в существующих строках, а что нет. | Бұрынғы жолдарда не өзгереді, не өзгермейді. | How changes affect existing rows.'),
 pg('sql-altertable','PostgreSQL 18: команда ALTER TABLE | PostgreSQL 18: ALTER TABLE командасы | PostgreSQL 18: ALTER TABLE',
  'Правила ADD COLUMN и SET NOT NULL. | ADD COLUMN және SET NOT NULL ережелері. | Rules for ADD COLUMN and SET NOT NULL.'),
 pg('sql-droptable','PostgreSQL 18: удаление таблиц | PostgreSQL 18: кестелерді жою | PostgreSQL 18: DROP TABLE',
  'Только теория: зависимости и отличие RESTRICT от CASCADE. | Тек теория: тәуелділік, RESTRICT пен CASCADE айырмасы. | Concept only: dependencies and RESTRICT versus CASCADE.'),
 pedagogy('designing','https://cs50.harvard.edu/sql/notes/2/',
  'Harvard CS50 SQL: проектирование | Harvard CS50 SQL: жобалау | Harvard CS50 SQL: Designing',
  'Методика: как превратить требование в правило. Синтаксис PostgreSQL сверяй с документацией выше. | Әдіс: талаптан ереже шығару. PostgreSQL синтаксисі үшін жоғарыдағы құжаттаманы қара. | Method only: turning requirements into rules. Use the PostgreSQL references above for syntax.'),
 pedagogy('primer','https://edu.postgrespro.ru/sql_primer.pdf',
  'Е. Моргунов: самоучитель SQL | Е. Моргунов: SQL оқулығы | E. Morgunov: SQL primer',
  'Дополнительное чтение на русском: § 5.1, ограничения и значения по умолчанию. | Орысша қосымша оқу: § 5.1, шектеулер мен әдепкі мәндер. | Further reading in Russian: § 5.1 on constraints and defaults.'),
 pedagogy('exercise-design','https://pgexercises.com/questions/basic/',
  'PGExercises: базовые задачи | PGExercises: негізгі есептер | PGExercises: Basic exercises',
  'Пример постепенного роста сложности, не справочник по DDL. Задачи модуля оригинальные. | Күрделілікті арттыру үлгісі, DDL анықтамалығы емес. Модуль есептері арнайы жасалған. | A model of gradual progression, not a DDL reference. The module exercises are original.'),
];
