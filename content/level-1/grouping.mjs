import {groupingTables, t} from './grouping-data.mjs';
import {groupingLessons, groupingSources} from './grouping-lessons.mjs';
import {groupingExercises} from './grouping-tasks.mjs';
import {groupingCheckpoint} from './grouping-checkpoint.mjs';

export const postgresqlGrouping = {
  id: 'postgresql-grouping', levelId: 'level-1',
  title: t('Группировка и отбор групп: GROUP BY и HAVING | Топтау және топтарды іріктеу: GROUP BY және HAVING | Grouping and filtering groups: GROUP BY and HAVING'),
  goal: t('Составь отчёт по клиентам, товарам и месяцам. Научись отличать условия для строк от условий для групп и проверять, не посчитана ли одна сумма дважды. | Клиенттер, тауарлар және айлар бойынша есеп құрастыр. Жол мен топқа қойылатын шарттарды ажыратып, бір соманың екі рет есептелмегенін тексер. | Report by customer, product and month. Distinguish row filters from group filters and check that no amount was counted twice.'),
  fixture: groupingTables[0], joinTables: groupingTables,
  lessons: groupingLessons, tasks: groupingExercises, checkpoint: groupingCheckpoint, sources: groupingSources,
};
