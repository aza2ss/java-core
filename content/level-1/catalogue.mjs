import {databaseIntro} from './database-intro.mjs';
import {postgresqlIntro} from './postgresql-intro.mjs';

// Teaching order is distinct from stable route roots and backup IDs.
export const sqlCatalogue=Object.freeze([
 Object.freeze({root:'sql', module:databaseIntro,order:1}),
 Object.freeze({root:'sql/postgresql',module:postgresqlIntro,order:2}),
]);
