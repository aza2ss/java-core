import {t,designSources} from './design-data.mjs';
import {designLessons} from './design-lessons.mjs';
import {designTasks} from './design-tasks.mjs';
import {designCheckpoint} from './design-checkpoint.mjs';
import {designStudio} from './design-studio.mjs';

export const postgresqlDesign={
 id:'postgresql-design',levelId:'level-1',
 title:t("Самостоятельное проектирование базы данных", "Дерекқорды өз бетіңше жобалау", "Design a database from scratch"),
 goal:t("Преврати описание сервиса в схему и докажи на примерах, что она разрешает нужные действия и запрещает ошибки.",
   "Қызмет сипаттамасы бойынша сұлба құр. Оның дұрыс әрекеттерді қабылдап, қателерге жол бермейтінін мысалдармен дәлелде.",
   "Turn a service brief into a schema. Use examples to show that it allows valid actions and blocks mistakes."),
 fixture:{name:'customers',columns:['id','name'],rows:[['C1','Aliya'],['C2','Aliya']]},
 lessons:designLessons,tasks:designTasks,checkpoint:designCheckpoint,
 sources:designSources,studio:designStudio
};
