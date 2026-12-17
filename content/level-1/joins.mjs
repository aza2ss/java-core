import {joinTables,t} from './joins-data.mjs';
import {joinsLessons,joinSources} from './joins-lessons.mjs';
import {joinExercises} from './joins-tasks.mjs';
import {joinsCheckpoint} from './joins-checkpoint.mjs';

export const postgresqlJoins={
 id:'postgresql-joins',levelId:'level-1',
 title:t('Соединение таблиц: JOIN | Кестелерді біріктіру: JOIN | Joining tables: JOIN'),
 goal:t('Соедини клиентов, счета и операции, сохрани нужные строки и объясни, откуда взялись повторы. | Клиент, шот пен операцияны біріктір, керек жолды сақта және қайталаудың себебін түсіндір. | Join customers, accounts and operations, keep the right rows, and explain repeated results.'),
 fixture:joinTables[0],joinTables,lessons:joinsLessons,tasks:joinExercises,checkpoint:joinsCheckpoint,sources:joinSources,
};
