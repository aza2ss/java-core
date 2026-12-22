import {paymentPreview,indexSources,t} from './indexes-data.mjs';
import {indexLessons} from './indexes-lessons.mjs';
import {indexTasks} from './indexes-tasks.mjs';
import {indexCheckpoint} from './indexes-checkpoint.mjs';

export const postgresqlIndexes={
 id:'postgresql-indexes',levelId:'level-1',
 title:t('Индексы и оптимизация | Индекстер және оңтайландыру | Indexes and optimization'),
 goal:t('Подбери ключ под запрос, прочитай план и обоснуй выбор с учётом цены записи. | Сұрауға сай кілт таңда, жоспарды оқы және дерек жазуға кететін шығынды ескеріп, таңдауыңды түсіндір. | Choose a key for a query, read the plan and justify the choice against the cost of writes.'),
 fixture:paymentPreview,lessons:indexLessons,tasks:indexTasks,checkpoint:indexCheckpoint,sources:indexSources,
};
