import {crudFixture,crudSources,crudLabels,t} from './crud-data.mjs';
import {crudLessons} from './crud-lessons.mjs';
import {crudTasks} from './crud-tasks.mjs';
import {crudCheckpoint} from './crud-checkpoint.mjs';

export const postgresqlCrud={
 id:'postgresql-crud',levelId:'level-1',
 title:t('CRUD: жизненный цикл клиента | CRUD: клиентпен жұмыс кезеңдері | CRUD: the client lifecycle'),
 goal:t("Как проверить, что изменилась именно нужная запись, а не просто «какая-то одна»? | Кез келген бір жазба емес, дәл керекті жазба өзгергенін қалай тексереміз? | How do you know the right record changed, rather than just one record?"),
 fixture:crudFixture,lessons:crudLessons,tasks:crudTasks,checkpoint:crudCheckpoint,
 sources:crudSources,simulation:'crud',labels:crudLabels,
};
