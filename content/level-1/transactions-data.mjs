// Shared, synthetic values. Monetary amounts here are whole training units.
export const t=(ru,kk=ru,en=ru)=>({ru,kk,en});
export const taskIds=['boundary','threshold','duplicate','zero-credit','note','snapshots','waiting','design'].map(id=>'pg-tx-'+id);
export const transactionFixture={name:'accounts',columns:['id','balance'],rows:[[17,1000],[42,200]]};
export const simulation=t('Симуляция на учебных данных. SQL не выполняется','Оқу деректерімен модельдеу. SQL орындалмайды','Simulation with fictional data. No SQL is executed');

const pg=(id,topic,title,relevance)=>({id:'pg18-tx-'+id,url:'https://www.postgresql.org/docs/18/'+topic+'.html',title,relevance});
export const transactionSources=[
 pg('block','tutorial-transactions',t('PostgreSQL 18: транзакции','PostgreSQL 18: транзакциялар','PostgreSQL 18: Transactions'),
  t('Границы блока, автофиксация и откат.','Блоктың шекарасы, автоматты бекіту және кері қайтару.','Block boundaries, autocommit and rollback.')),
 {id:'pg-tx-primer',url:'https://edu.postgrespro.ru/sql_primer.pdf#page=256',
  title:t('Е. П. Моргунов. PostgreSQL. Основы языка SQL, глава 9','Е. П. Моргунов. PostgreSQL. Основы языка SQL, 9-тарау','E. P. Morgunov. PostgreSQL. Fundamentals of SQL, chapter 9 (Russian)'),
  relevance:t('Учебная основа разбора ACID, изоляции и блокировок. Правила версии 18 сверены с документацией.','ACID, оқшаулау мен бұғаттауды талдауға негіз болды. 18-нұсқа ережелері құжаттамамен салыстырылды.','Background for ACID, isolation and locks. PostgreSQL 18 behavior follows the official manual.')},
 pg('durability','wal-async-commit',t('Синхронная и асинхронная фиксация','Синхронды және асинхронды бекіту','Synchronous and asynchronous commit'),
  t('Что гарантирует подтверждение при сбое сервера.','Сервер істен шықса, растау қандай кепілдік береді?','What an acknowledgement guarantees after a crash.')),
 pg('update','sql-update',t('UPDATE: результат','UPDATE нәтижесі','UPDATE outputs'),
  t('Число обновлённых строк и RETURNING.','Жаңартылған жолдар саны және RETURNING.','Row counts and RETURNING.')),
 pg('insert','sql-insert',t('INSERT и ON CONFLICT','INSERT және ON CONFLICT','INSERT and ON CONFLICT'),
  t('Чем пропущенная вставка отличается от ошибки.','Жазбаны қоспай өткізу мен қатенің айырмасы.','Why a skipped insert differs from an error.')),
 pg('lock','explicit-locking',t('Блокировки строк','Жолдарды бұғаттау','Row locks'),
  t('FOR UPDATE, порядок блокировок, откат к точке и циклы ожидания.','FOR UPDATE, бұғаттау реті, нүктеге оралу және тұйық күту.','FOR UPDATE, lock order, rollback to a marker and wait cycles.')),
 pg('rollback','sql-rollback-to',t('ROLLBACK TO SAVEPOINT'),
  t('Как сохранить более ранние изменения и продолжить блок.','Бұрынғы өзгерістерді қалдырып, блокты қалай жалғастыруға болады?','Keeping earlier changes and resuming the block.')),
 pg('release','sql-release-savepoint',t('RELEASE SAVEPOINT'),
  t('Какие точки удаляются и почему это не COMMIT.','Қай нүктелер жойылады және бұл неліктен COMMIT емес?','Which markers disappear and why this is not a commit.')),
 pg('isolation','transaction-iso',t('Изоляция транзакций','Транзакцияларды оқшаулау','Transaction isolation'),
  t('Видимость, снимки и повторная проверка WHERE после ожидания.','Көріну, деректер көрінісі және күткеннен кейін WHERE шартын қайта тексеру.','Visibility, snapshots and rechecking WHERE after a wait.')),
 pg('errors','errcodes-appendix',t('Коды SQLSTATE','SQLSTATE кодтары','SQLSTATE codes'),
  t('08007: результат транзакции неизвестен. Сверка по номеру запроса — правило приложения.','08007: транзакция нәтижесі белгісіз. Сұрау нөмірімен салыстыру — қолданба ережесі.','08007 describes an unknown outcome. Reconciling request IDs is an application policy.')),
 pg('retry','mvcc-serialization-failure-handling',t('Повтор после конфликта','Қайшылықтан кейін қайталау','Retrying conflicts'),
  t('При каких ошибках повторяют всю транзакцию.','Қай қатеден кейін бүкіл транзакцияны қайталаймыз?','Which failures call for retrying the entire transaction.')),
];
