import {t,transactionFixture,transactionSources} from './transactions-data.mjs';
import {transactionLessons} from './transactions-lessons.mjs';
import {transactionTasks} from './transactions-tasks.mjs';
import {transactionCheckpoint} from './transactions-checkpoint.mjs';

export const postgresqlTransactions={
 id:'postgresql-transactions',levelId:'level-1',
 title:t('Транзакции и ACID','Транзакциялар және ACID','Transactions and ACID'),
 goal:t(
  'Когда можно сказать, что перевод прошёл? Проследи путь от BEGIN до подтверждения и разбери ошибки двух сеансов на вымышленных счетах.',
  'Аударым сәтті аяқталды деп қашан айта аламыз? Ойдан алынған шоттармен BEGIN-нен растауға дейінгі жолды бақылап, екі сеанстағы қателерді талда.',
  'When can you say a transfer succeeded? Trace a request from BEGIN to confirmation and investigate two sessions on fictional accounts.'),
 fixture:transactionFixture,lessons:transactionLessons,tasks:transactionTasks,
 checkpoint:transactionCheckpoint,sources:transactionSources,
};
