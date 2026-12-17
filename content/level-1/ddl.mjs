import {ddlSources,t} from './ddl-data.mjs';
import {ddlLessons} from './ddl-lessons.mjs';
import {ddlTasks} from './ddl-tasks.mjs';
import {ddlCheckpoint} from './ddl-checkpoint.mjs';

export const postgresqlDdl={
 id:'postgresql-ddl',levelId:'level-1',
 title:t('Создание и изменение структуры таблиц | Кесте құрылымын құру және өзгерту | Creating and changing table structures'),
 goal:t('Какую ошибку остановит сама база? Прочитай определения таблиц и собери правила из блоков. Это модель в браузере: SQL не выполняется. | Қай қатені дерекқордың өзі тоқтатады? Кесте анықтамаларын оқып, блоктардан ереже құрастыр. Бұл браузердегі үлгі: SQL орындалмайды. | Which mistake will the database itself prevent? Read table definitions and assemble rules from blocks. This browser model does not run SQL.'),
 fixture:{name:'demo13_scratch',columns:['id'],rows:[[1],[2]]},
 lessons:ddlLessons,tasks:ddlTasks,checkpoint:ddlCheckpoint,sources:ddlSources,
 localPractice:{
  graded:false,
  title:t('DEFAULT и старая строка · необязательно | DEFAULT және бұрынғы жол · міндетті емес | DEFAULT and an old row · optional'),
  instructions:t('Этот готовый пример только для отдельной одноразовой базы PostgreSQL 18 с вымышленными данными. Выполни блок в одном сеансе только в своей учебной базе, если она уже есть. Не выполняй фрагменты из уроков целиком: некоторые показывают схемы или предполагают заранее созданную таблицу. | Бұл дайын мысал ойдан құрастырылған деректері бар бөлек, бір реттік PostgreSQL 18 дерекқорына ғана арналған. Оқу дерекқорың бұрыннан бар болса, толық блокты соның бір сеансында орында. Сабақтағы үзінділерді тұтас іске қоспа: олардың кейбірі сұлбаны көрсетеді немесе дайын кестені қажет етеді. | This complete example is only for a separate, disposable PostgreSQL 18 database with fictional data. Run it in one session on your own practice database if you already have one. Do not run lesson snippets wholesale: some are diagrams or assume a table already exists.'),
  explanation:t("У первой строки label остаётся NULL. Вторая получает 'new', потому что добавлена после DEFAULT без значения label. ROLLBACK в конце отменяет изменения примера. | Бірінші жолдың label мәні NULL болып қалады. Екінші жол DEFAULT қойылған соң label мәнін бермей қосылғандықтан, 'new' мәнін алады. Соңындағы ROLLBACK мысалдағы өзгерістерді қайтарады. | The first label stays NULL. The second is 'new' because no label was supplied after DEFAULT was set. The final ROLLBACK undoes the practice changes."),
  code:`BEGIN;
CREATE TEMP TABLE ddl13_labels (id integer PRIMARY KEY);
INSERT INTO ddl13_labels (id) VALUES (1);
ALTER TABLE ddl13_labels ADD COLUMN label text;
ALTER TABLE ddl13_labels ALTER COLUMN label SET DEFAULT 'new';
INSERT INTO ddl13_labels (id) VALUES (2);
SELECT id, label FROM ddl13_labels ORDER BY id;
ROLLBACK;`,
  columns:['id','label'],rows:[[1,null],[2,'new']]
 },
};
