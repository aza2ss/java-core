// Only shared identifiers, tuples, and SQL use a single untranslated string.
export const t=value=>{
 const [ru,kk=ru,en=ru]=value.split(' | ');
 return {ru,kk,en};
};
export const indexSources=[
 {id:'idx-source-intro',url:'https://www.postgresql.org/docs/18/indexes-intro.html',title:t('PostgreSQL 18: Зачем индекс | PostgreSQL 18: Индекс не үшін керек | PostgreSQL 18: Why use an index'),relevance:t('Поиск, место и обновления. | Іздеу, сақтау орны және жаңарту. | Lookup, storage and maintenance.')},
 {id:'idx-source-types',url:'https://www.postgresql.org/docs/18/indexes-types.html',title:t('PostgreSQL 18: Типы индексов | PostgreSQL 18: Индекс түрлері | PostgreSQL 18: Index types'),relevance:t('B-tree для поиска по совпадению и диапазону. | Нақты мән мен аралық бойынша B-tree іздеуі. | B-tree equality and range predicates.')},
 {id:'idx-source-btree',url:'https://www.postgresql.org/docs/18/btree.html',title:t('PostgreSQL 18: Структура B-tree | PostgreSQL 18: B-tree құрылымы | PostgreSQL 18: B-tree structure'),relevance:t('Порядок ключей и ссылки на строки. | Кілт реті және жолға сілтемелер. | Key ordering and row references.')},
 {id:'idx-source-unique',url:'https://www.postgresql.org/docs/18/indexes-unique.html',title:t('PostgreSQL 18: Уникальные индексы | PostgreSQL 18: Бірегей индекстер | PostgreSQL 18: Unique indexes'),relevance:t('Полный составной ключ, NULL и ограничения. | Толық құрама кілт, NULL және шектеулер. | Whole composite keys, NULL and constraints.')},
 {id:'idx-source-multi',url:'https://www.postgresql.org/docs/18/indexes-multicolumn.html',title:t('PostgreSQL 18: Составные индексы | PostgreSQL 18: Құрама индекстер | PostgreSQL 18: Multicolumn indexes'),relevance:t('Первый ключ, диапазон и условный выбор skip scan. | Бірінші кілт, аралық және қолайлы кездегі skip scan. | Leading keys, ranges and when a skip scan may be chosen.')},
 {id:'idx-source-order',url:'https://www.postgresql.org/docs/18/indexes-ordering.html',title:t('PostgreSQL 18: Индексы и ORDER BY | PostgreSQL 18: Индекстер және ORDER BY | PostgreSQL 18: Indexes and ORDER BY'),relevance:t('Направление чтения, явный порядок, LIMIT. | Оқу бағыты, нақты рет және LIMIT. | Scan direction, explicit order and LIMIT.')},
 {id:'idx-source-plans',url:'https://www.postgresql.org/docs/18/using-explain.html',title:t('PostgreSQL 18: Как читать EXPLAIN | PostgreSQL 18: EXPLAIN оқу | PostgreSQL 18: Reading EXPLAIN'),relevance:t('Узлы, оценки, Index Cond, Filter и loops. | Түйіндер, болжам, Index Cond, Filter және loops. | Nodes, estimates, Index Cond, Filter and loops.')},
 {id:'idx-source-stats',url:'https://www.postgresql.org/docs/18/planner-stats.html',title:t('PostgreSQL 18: Статистика планировщика | PostgreSQL 18: Жоспарлаушы статистикасы | PostgreSQL 18: Planner statistics'),relevance:t('Оценка числа подходящих строк. | Сәйкес келетін жол санының болжамы. | Estimating the number of matching rows.')},
 {id:'idx-source-check',url:'https://www.postgresql.org/docs/18/indexes-examine.html',title:t('PostgreSQL 18: Проверка использования индексов | PostgreSQL 18: Индекстің қолданылуын тексеру | PostgreSQL 18: Examining index use'),relevance:t('Сравнение планов на представительных данных. | Жоспарларды жүктемеге сай деректерде салыстыру. | Compare plans on representative data.')},
 {id:'idx-source-explain',url:'https://www.postgresql.org/docs/18/sql-explain.html',title:t('PostgreSQL 18: Команда EXPLAIN | PostgreSQL 18: EXPLAIN командасы | PostgreSQL 18: EXPLAIN command'),relevance:t('Разница между прогнозом и реальным выполнением. | Болжам мен нақты орындаудың айырмасы. | The difference between planning and execution.')},
];
export const paymentPreview={
 name:'payments',
 columns:['payment_id','account_id','paid_on','amount_kzt','receipt_no'],
 rows:[
  [42,42,'2026-06-01',102,null],
  [10042,42,'2026-06-01',202,null],
  [20042,42,'2026-06-02',302,'R20042'],
  [30042,42,'2026-06-02',402,'R30042'],
  [40042,42,'2026-06-03',502,'R40042'],
  [50042,42,'2026-06-03',602,'R50042'],
  [60042,42,'2026-06-04',702,'R60042'],
  [70042,42,'2026-06-04',802,'R70042'],
  [80042,42,'2026-06-05',902,'R80042'],
  [90042,42,'2026-06-05',1002,'R90042'],
 ],
};
export const departures={
 columns:['flight_id','origin','depart_on','gate'],
 rows:[
  [201,'ALA','2026-10-06','G1'],
  [202,'ALA','2026-10-07','G4'],
  [203,'ALA','2026-10-07','G2'],
  [204,'CIT','2026-10-07','G5'],
  [205,'ALA','2026-10-08','G3'],
  [206,'ALA','2026-10-09','G2'],
  [207,'ALA','2026-10-10','G9'],
 ],
};
export const queries={
 Q:`SELECT payment_id, amount_kzt FROM payments WHERE account_id = 42;`,
 T:`SELECT payment_id, paid_on FROM payments
WHERE account_id = 42 AND paid_on >= DATE '2026-06-04'
ORDER BY paid_on DESC, payment_id DESC LIMIT 3;`,
 F:`SELECT payment_id FROM payments WHERE account_id = 42 AND amount_kzt >= 702;`,
};
export const plans={
 A:`Seq Scan on payments  (cost=0.00..1980.00 rows=10 width=8)
  Filter: (account_id = 42)`,
 B:`Index Scan using payments_account_idx on payments  (cost=0.29..44.30 rows=10 width=8)
  Index Cond: (account_id = 42)`,
 C:`Index Scan using payments_account_idx on payments  (cost=0.29..44.33 rows=3 width=4) (actual time=0.027..0.042 rows=4.00 loops=1)
  Index Cond: (account_id = 42)
  Filter: (amount_kzt >= 702)
  Rows Removed by Filter: 6`,
 D:'(actual time=0.020..0.040 rows=2.00 loops=5)',
};
export const illustrative='Условные учебные планы, не реальные замеры. В PostgreSQL результат может отличаться. | Бұл шартты оқу жоспарлары, нақты өлшем емес. PostgreSQL нәтижесі өзгеше болуы мүмкін. | Authored illustrative plans, not measured output. PostgreSQL may produce a different plan.';
export const indexTaskIds=[
 'pg-index-count','pg-index-lookup','pg-index-initial-plan','pg-index-compare','pg-index-filter-plan',
 'pg-index-latest','pg-index-broad-scan','pg-index-airport',
];
