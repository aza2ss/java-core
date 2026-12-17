import {t, subqueryTables} from './subqueries-data.mjs';
import {subqueryLessons, subquerySources} from './subqueries-lessons.mjs';
import {subqueryExercises} from './subqueries-tasks.mjs';
import {subqueryCheckpoint} from './subqueries-checkpoint.mjs';

export const postgresqlSubqueries = {
  id:'postgresql-subqueries', levelId:'level-1',
  title:t('Подзапросы и CTE | Ішкі сұраулар мен CTE | Subqueries and CTEs'),
  goal:t('Научись выбирать между одним значением, набором строк и ответом «да» или «нет». Составь отчёт о клиентах банка, не потеряв важные повторы. | Бір мән, жолдар жиыны және «иә» не «жоқ» жауабының қайсысы керек екенін анықта. Маңызды қайталауларды сақтап, банк клиенттері туралы есеп құрастыр. | Decide whether you need a single value, a set of rows or a yes/no answer. Build a customer report without losing meaningful duplicates.'),
  practiceNotice:t('В примерах использованы вымышленные данные. Суммы на счетах указаны в тенге. Примеры можно целиком скопировать в PostgreSQL 18. Если редактор не поддерживает конструкцию, это не ошибка SQL: выполни необязательную самопроверку у себя, без автоматического зачёта. | Мысалдарда ойдан құрастырылған деректер берілген. Шоттағы сома теңгемен көрсетілген. Мысалды тұтас PostgreSQL 18 ортасына көшіруге болады. Редактор белгілі бір құрылымды қолдамаса, бұл SQL қатесі емес. Оны өз ортаңда тексеру міндетті емес әрі автоматты түрде есептелмейді. | The examples use fictional data. Balances are in tenge. Copy a whole example into PostgreSQL 18 to try it. If the editor does not support a construct, that does not make the SQL wrong. Checking it locally is optional and earns no automatic credit.'),
  nativeInstructions:t('Для самопроверки в PostgreSQL возьми блок данных этого задания и ниже напиши свой SELECT. Если начинаешь с WITH, замени это первое слово запятой после блока данных. Запусти всё вместе как одну команду. В редакторе сайта блок данных не нужен. | PostgreSQL ортасында өзіңді тексеру үшін осы есептің деректер блогын алып, астына өз SELECT сұрауыңды жаз. Сұрауың WITH сөзінен басталса, оны деректер блогынан кейінгі үтірмен алмастыр. Бәрін бір команда ретінде орында. Сайт редакторына деректер блогын қосудың қажеті жоқ. | For a local PostgreSQL self-check, use this task’s data block followed by your SELECT. If your query starts with WITH, replace that first word with a comma after the data block. Run everything together as one statement. Do not paste the data block into the site editor.'),
  fixture:subqueryTables[0], joinTables:subqueryTables,
  lessons:subqueryLessons, tasks:subqueryExercises,
  checkpoint:subqueryCheckpoint, sources:subquerySources,
};
