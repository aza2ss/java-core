import {initial,normalizationSources,t} from './normalization-data.mjs';
import {normalizationLessons} from './normalization-lessons.mjs';
import {normalizationTasks} from './normalization-tasks.mjs';
import {normalizationCheckpoint} from './normalization-checkpoint.mjs';

export const postgresqlNormalization={
 id:'postgresql-normalization',levelId:'level-1',
 title:t('Нормализация | Қалыпқа келтіру | Normalization'),
 goal:t('Объясни, от чего зависит каждый факт, раздели таблицу и докажи, что ни одна позиция не исчезла и не добавилась. | Әр дерек неге тәуелді екенін түсіндір. Кестені бөліп, бірде-бір тауар жолы жоғалмағанын және артық жол қосылмағанын дәлелде. | Explain what determines each fact. Split the table and show that no order line is missing or invented.'),
 fixture:initial,lessons:normalizationLessons,tasks:normalizationTasks,
 checkpoint:normalizationCheckpoint,sources:normalizationSources,
};
