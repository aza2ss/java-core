import {databaseIntro} from './database-intro.mjs';
import {postgresqlIntro} from './postgresql-intro.mjs';
import {postgresqlTypes} from './postgresql-types.mjs';
import {postgresqlSelect} from './select.mjs';
import {postgresqlFilter} from './filter.mjs';
import {postgresqlFunctions} from './functions.mjs';
import {postgresqlSorting} from './sorting.mjs';
import {postgresqlRelationships} from './relationships.mjs';
import {postgresqlJoins} from './joins.mjs';
import {postgresqlAggregates} from './aggregates.mjs';
import {postgresqlGrouping} from './grouping.mjs';
import {postgresqlSubqueries} from './subqueries.mjs';
import {postgresqlDdl} from './ddl.mjs';
import {postgresqlNormalization} from './normalization.mjs';
import {postgresqlDesign} from './design.mjs';
import {postgresqlCrud} from './crud.mjs';
import {postgresqlTransactions} from './transactions.mjs';
import {postgresqlIndexes} from './indexes.mjs';
import {advancedGitCourse} from './advanced-git-course.mjs';
import {teamwork} from './teamwork.mjs';
import {sqlCourseRoot} from '../../src/app/router.mjs';

const entry=(module,order,marker)=>Object.freeze({root:sqlCourseRoot(module.id),module,order,marker});
// Teaching order is distinct from stable route roots and backup IDs.
export const sqlCatalogue=Object.freeze([
 entry(databaseIntro,1,'db-intro-v1'),
 entry(postgresqlIntro,2,'pg-intro-v1'),
 entry(postgresqlTypes,3,'pg-types-v1'),
 entry(postgresqlSelect,4,'pg-select-v1'),
 entry(postgresqlFilter,5,'pg-filter-v1'),
 entry(postgresqlSorting,6,'pg-sorting-v1'),
 entry(postgresqlFunctions,7,'pg-functions-v1'),
 entry(postgresqlRelationships,8,'pg-relationships-v1'),
 entry(postgresqlJoins,9,'pg-joins-v1'),
 entry(postgresqlAggregates,10,'pg-aggregates-v1'),
 entry(postgresqlGrouping,11,'pg-grouping-v1'),
 entry(postgresqlSubqueries,12,'pg-subqueries-v1'),
 entry(postgresqlDdl,13,'pg-ddl-v1'),
 entry(postgresqlNormalization,14,'pg-normalization-v1'),
 entry(postgresqlDesign,15,'pg-design-v1'),
 entry(postgresqlCrud,16,'pg-crud-v1'),
 entry(postgresqlTransactions,17,'pg-transactions-v1'),
 entry(postgresqlIndexes,18,'pg-indexes-v1'),
 entry(advancedGitCourse,19,'git-advanced-v1'),
 entry(teamwork,20,'git-teamwork-v1'),
]);
