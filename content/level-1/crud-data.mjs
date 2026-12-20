import {columns,snapshot} from './crud-model.mjs';

export const t=value=>{
 const [ru,kk,en]=value.split(' | ');
 return {ru,kk:kk??ru,en:en??ru};
};
export const crudFixture={name:'m16_clients',columns:columns.clients,rows:snapshot().clients};
export const crudIds=['register','batch','city','activation','close-debug','preset-delete','skip','upsert','lifecycle','archive']
 .map(name=>'m16-'+name);

const source=(id,title,url,relevance)=>({id:'m16-'+id,title:t(title),url,relevance:t(relevance)});
const doc=(id,title,page,relevance)=>source(id,'PostgreSQL 18: '+title,'https://www.postgresql.org/docs/18/'+page+'.html',relevance);
export const crudSources=[
 doc('insert','INSERT','sql-insert',
  'Порядок столбцов, DEFAULT, пакетная вставка, ON CONFLICT и EXCLUDED. | Баған реті, DEFAULT, бірнеше жол қосу, ON CONFLICT және EXCLUDED. | Column order, DEFAULT, batch inserts, ON CONFLICT and EXCLUDED.'),
 doc('update','UPDATE','sql-update',
  'Фильтр, SET и число обновлённых строк, даже если значение совпало. | Іріктеу, SET және бұрынғы мән қайталанғандағы жол саны. | Matching, assignment and counts when the value stays the same.'),
 doc('delete','DELETE','sql-delete',
  'Как отобрать строки и увидеть удалённые данные. | Жолдарды іріктеу және жойылған мәндерді көру. | Selecting rows and inspecting removed data.'),
 doc('returning','RETURNING','dml-returning',
  'Какие значения вернёт каждая команда по умолчанию. | Әр команданың әдепкіде қайтаратын мәндері. | Which row values each command returns by default.'),
 doc('truncate','TRUNCATE','sql-truncate',
  'Очистка всей таблицы без удаления её структуры. | Кестенің құрылымын сақтап, барлық жолын тазарту. | Emptying a table while keeping its structure.'),
 doc('drop','DROP TABLE','sql-droptable',
  'Удаление таблицы и зависимые объекты. | Кестені жою және тәуелді нысандар. | Removing a table and dependent objects.'),
 doc('keys','PRIMARY KEY, FOREIGN KEY, NOT NULL','ddl-constraints',
  'Уникальные пары, обязательные значения и ссылки. | Бірегей жұптар, міндетті мәндер мен сілтемелер. | Unique pairs, required values and references.'),
 doc('sort','ORDER BY','queries-order',
  'Дополнительный ключ для одинаковых дат. | Күндер бірдей болса, қосымша кілт қолданылады. | A second key resolves date ties.'),
 doc('tables','CREATE TEMP TABLE','sql-createtable',
  'Временные таблицы и значения по умолчанию. | Уақытша кестелер мен әдепкі мәндер. | Temporary tables and default values.'),
 doc('namespace','pg_temp','runtime-config-client',
  'Схема временных таблиц сеанса. | Сеанстың уақытша кестелер сұлбасы. | The temporary schema of a session.'),
 source('book','Е. П. Моргунов · PostgreSQL. Основы языка SQL','https://edu.postgrespro.ru/sql_primer.pdf',
  'Глава 7: учебные примеры конфликтов. Синтаксис уточнён по PostgreSQL 18. | 7-тарау: қайшылық мысалдары. Синтаксис PostgreSQL 18 бойынша тексерілген. | Chapter 7: teaching examples of conflicts. Syntax follows PostgreSQL 18.'),
 source('writing','Harvard CS50 SQL · Writing','https://cs50.harvard.edu/sql/notes/3/',
  'Методика: сначала выбрать объект, затем проверить изменение. Не справочник PostgreSQL. | Әдіс: нысанды таңдап, өзгерісін тексеру. PostgreSQL анықтамалығы емес. | Teaching sequence: identify the object, then check the change. Not a PostgreSQL reference.'),
 source('practice','PostgreSQL Exercises · Modifying data','https://pgexercises.com/questions/updates/',
  'Идея постепенного усложнения практики. Сценарии модуля самостоятельные. | Тапсырманы біртіндеп күрделендіру тәсілі. Модульдің оқиғалары бөлек құрастырылған. | Practice progression only. The scenarios here are original.'),
];
export const crudLabels={
 plan:t("План | Жоспар | Plan"),
 preview:t("Проверить выбор | Таңдауды тексеру | Preview selection"),
 hint:t("Показать подсказку | Кеңесті көрсету | Show hint"),
 repeat:t("Ещё раз | Қайталау | Repeat"),
 skip:t("Пропустить | Өткізіп жіберу | Skip"),
 count:t("Ожидаемое число строк | Күтілетін жол саны | Expected row count"),
 compare:t("Сравнить с моделью | Үлгімен салыстыру | Compare with simulation"),
 before:t("До | Бұрын | Before"),
 after:t("После | Кейін | After"),
 reset:t("Начать пример заново | Мысалды қайта бастау | Reset example"),
 overreach:t("Затронуты другие строки. Сверь ключ и владельца. | Басқа жолдар да таңдалды. Кілт пен иесін тексер. | The selection includes other rows. Check the key and owner."),
 empty:t("Ни одна строка не подошла. Сверь состояние и условия. | Бірде-бір жол сәйкес келмеді. Күй мен шарттарды тексер. | No row matched. Check the state and conditions."),
 matched:t("Верно. Нужные строки изменились, остальные остались прежними. | Дұрыс. Қажетті жолдар өзгерді, қалғандары сол күйінде. | Correct. The intended records changed and the rest stayed untouched."),
 unchanged:t("Верно. Здесь не должно быть изменений. | Дұрыс. Мұнда ештеңе өзгермеуі керек. | Correct. Nothing should change in this case."),
};
