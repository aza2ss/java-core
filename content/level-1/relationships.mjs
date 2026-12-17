import {relationshipFixture,relationshipSources,t} from './relationships-data.mjs';
import {relationshipLessons} from './relationships-lessons.mjs';
import {relationshipTasks} from './relationships-tasks.mjs';
import {relationshipCheckpoint} from './relationships-checkpoint.mjs';

export const postgresqlRelationships={
 id:'postgresql-relationships',levelId:'level-1',
 title:t('Связи между таблицами | Кестелер арасындағы байланыстар | Relationships between tables'),
 goal:t('Читай схемы, находи ошибки в ключах и проектируй связи для учебных банковских и торговых данных. | Сызбаларды оқы, кілт қателерін тап және оқу банкі мен дүкен деректеріне байланыс жобала. | Read diagrams, find key errors and design relationships for training bank and store data.'),
 fixture:relationshipFixture,lessons:relationshipLessons,tasks:relationshipTasks,
 checkpoint:relationshipCheckpoint,sources:relationshipSources,
};
