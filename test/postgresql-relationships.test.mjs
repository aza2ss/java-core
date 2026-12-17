import assert from 'node:assert/strict';
import test from 'node:test';
import {sqlCatalogue} from '../content/level-1/catalogue.mjs';

test('Module 08 publishes a schema course without turning structured tasks into arbitrary SQL',()=>{
 const module=sqlCatalogue.find(entry=>entry.root==='sql/relationships')?.module;
 assert.ok(module,'publish Module 08 at its separate stable route');
 assert.equal(module.lessons.length,8);
 assert.equal(module.tasks.length,7);
 assert.ok(module.tasks.every(t=>t.kind==='schema'));
 assert.equal(module.checkpoint.length,10);
});

test('structured design grading accepts valid equivalents and rejects missing, duplicate-prone, or orphan-prone designs',async()=>{
 const {checkSchemaChoices}=await import('../src/components/schema-practice.mjs');
 const module=sqlCatalogue.find(entry=>entry.root==='sql/relationships')?.module;
 const capstone=module.tasks.find(t=>t.id==='pg-rel-order-design');
 assert.equal(typeof checkSchemaChoices,'function');
 assert.equal(checkSchemaChoices(capstone,{}).status,'incomplete');
 const answer={parents:'both',required:'both',identity:'pair',quantity:'line'};
 assert.equal(checkSchemaChoices(capstone,answer).status,'passed');
 assert.equal(checkSchemaChoices(capstone,{...answer,identity:'id-plus-pair'}).status,'passed');
 assert.equal(checkSchemaChoices(capstone,{...answer,identity:'id-only'}).status,'incorrect');
 assert.equal(checkSchemaChoices(capstone,{...answer,parents:'order-only'}).status,'incorrect');
 assert.equal(checkSchemaChoices(capstone,{...answer,required:'order-only'}).status,'incorrect');
 assert.equal(checkSchemaChoices(capstone,{...answer,quantity:'free form input'}).status,'incomplete');
 for(const task of module.tasks){
  for(const expected of task.solutions)assert.equal(checkSchemaChoices(task,expected).status,'passed',task.id);
  for(const field of task.fields){
   const unsupported=field.options.find(option=>task.solutions.every(s=>s[field.id]!==option.id));
   assert.ok(unsupported,task.id+' must test a meaningful wrong rule');
   assert.equal(checkSchemaChoices(task,{...task.solutions[0],[field.id]:unsupported.id}).status,'incorrect',task.id+' '+field.id);
  }
 }
});

test('all relationship lessons, tasks and explained choices are original, localized and well linked',()=>{
 const {module}=sqlCatalogue.find(entry=>entry.root==='sql/relationships');
 const {lessons,tasks,checkpoint,sources}=module;
 const languages=['ru','kk','en'];
 const localized=value=>languages.every(lang=>typeof value?.[lang]==='string'&&value[lang].trim());
 const quick=lessons.flatMap(l=>l.question?[l.question]:[]);
 const items=[...lessons,...tasks,...checkpoint,...quick];
 assert.equal(quick.length,3);
 assert.equal(new Set(items.map(x=>x.id)).size,items.length);
 const theory=lessons.map(l=>l.theory.en).join(' ');
 for(const term of ['unique','NULL','0..N','PRIMARY KEY','FOREIGN KEY','1:N','M:N','referential integrity','junction table','NOT NULL'])
  assert.ok(theory.toLowerCase().includes(term.toLowerCase()),term);
 const bank=lessons.find(l=>l.id==='bank-one-to-many');
 assert.match(bank.example.code,/customers[\s\S]*id \[PK\][\s\S]*1 : N[\s\S]*accounts[\s\S]*customer_id \[FK → customers.id\]/);
 assert.ok(lessons.every(l=>localized(l.theory)&&localized(l.plain)&&localized(l.mistake)&&localized(l.example.description)&&l.example.diagram&&
  l.sourceIds.every(id=>sources.some(s=>s.id===id))&&l.taskIds.every(id=>tasks.some(task=>task.id===id))));
 assert.ok(tasks.every(task=>localized(task.prompt)&&task.fields.every(field=>localized(field.label)&&localized(field.explain)&&
  field.options.every(option=>localized(option.label)))&&task.starter===undefined));
 assert.deepEqual(tasks.map(t=>t.stage),['A','B','B','B','C','debug','capstone']);
 assert.ok(checkpoint.every(q=>localized(q.prompt)&&localized(q.why)&&q.options.every(localized)&&q.feedback.length===4&&q.feedback.every(localized)));
 assert.equal(new Set(checkpoint.map(q=>q.answer)).size,4);
 assert.ok(sources.some(s=>s.url==='https://www.postgresql.org/docs/18/ddl-constraints.html'));
 assert.equal(lessons.some(l=>/\b(?:JOIN|CREATE TABLE|INSERT INTO)\b/i.test(l.theory.en)),false);
});

test('schema exercises never enter the PostgreSQL runner, and draft plus credit use the existing backup shape',async()=>{
 const {createSqlRequest}=await import('../server/sql/api.mjs');
 const {newLearnerState}=await import('../src/app/state.mjs');
 const {portfolioBackupText,parsePortfolioBackup}=await import('../src/progress/backup.mjs');
 let executed=0;
 const request=createSqlRequest(async()=>{executed++;return {status:'ok',sets:[]};});
 for(const mode of ['check','run'])assert.deepEqual(await request({mode,task:'pg-rel-order-design',query:'SELECT id FROM clients'}),{status:'invalid'});
 assert.equal(executed,0);
 const {lang,theme,sidebarCollapsed,...space}=newLearnerState();
 const model={parents:'both',required:'both',identity:'id-plus-pair',quantity:'line'};
 const key='postgresql-relationships',task='pg-rel-order-design';
 const state={version:2,activeLevelId:'level-1',preferences:{lang,theme,sidebarCollapsed},levels:{
  'level-0':{...structuredClone(space),resume:'lesson/start/2'},
  'level-1':{...structuredClone(space),last:'',resume:'sql/relationships/task/'+task,
   progress:{[key]:{readLessonIds:['bank-one-to-many'],passedTasks:[task]}},
   drafts:{[task]:{code:JSON.stringify(model),input:''}}}
 }};
 const restored=parsePortfolioBackup(portfolioBackupText(state));
 assert.equal(restored.levels['level-1'].resume,state.levels['level-1'].resume);
 assert.deepEqual(restored.levels['level-1'].drafts,state.levels['level-1'].drafts);
 assert.deepEqual(restored.levels['level-1'].progress,state.levels['level-1'].progress);
 assert.equal(restored.levels['level-0'].resume,'lesson/start/2');
});

test('PostgreSQL 18 verifies the fixed banking/cardinality and equivalent order design examples privately',{
 skip:process.env.CHECK_POSTGRES_SQL!=='1',timeout:30000
},async()=>{
 const {spawnSync}=await import('node:child_process');
 const {POSTGRES_IMAGE}=await import('../server/sql/runner.mjs');
 // These are authored, fixed fixtures only. Nothing from the browser or learner is read.
 const setup=[
  'set -eu','umask 077',
  'export PGDATA=/var/lib/postgresql/lab PGHOST=/tmp/lab-socket LC_ALL=C.UTF-8',
  'mkdir -p "$PGHOST"',
  'initdb --username=example_owner --auth-local=trust --auth-host=reject --locale=C --encoding=UTF8 --no-sync >/dev/null',
  'pg_ctl -w -t 5 -l /tmp/postgres.log -o "-c listen_addresses=\'\' -c unix_socket_directories=$PGHOST -c shared_buffers=16MB -c max_connections=5 -c fsync=off" start >/dev/null',
  "trap 'pg_ctl -m immediate -W stop >/dev/null 2>&1 || true' EXIT",
  'psql -X -q --csv --no-password -v ON_ERROR_STOP=1 -U example_owner -d postgres'
 ].join('\n');
 const sql=`
 BEGIN;
 CREATE TEMP TABLE customers (id integer PRIMARY KEY, name text);
 CREATE TEMP TABLE accounts (id integer PRIMARY KEY, customer_id integer NOT NULL REFERENCES customers(id));
 INSERT INTO customers VALUES (11,'Dana'),(12,'Miras'),(13,'Aida');
 INSERT INTO accounts VALUES (501,11),(502,12),(503,11);
 CREATE TEMP TABLE employees (id integer PRIMARY KEY);
 CREATE TEMP TABLE applications (id integer PRIMARY KEY, reviewer_id integer REFERENCES employees(id));
 INSERT INTO employees VALUES (21);
 INSERT INTO applications VALUES (1,NULL),(2,21);
 CREATE TEMP TABLE users (id integer PRIMARY KEY);
 CREATE TEMP TABLE profiles (user_id integer PRIMARY KEY REFERENCES users(id), bio text);
 INSERT INTO users VALUES (61),(62);
 INSERT INTO profiles VALUES (61,'Test biography');
 CREATE TEMP TABLE students (id integer PRIMARY KEY);
 CREATE TEMP TABLE courses (id integer PRIMARY KEY);
 CREATE TEMP TABLE enrollments (student_id integer REFERENCES students(id), course_id integer REFERENCES courses(id), PRIMARY KEY (student_id,course_id));
 INSERT INTO students VALUES (4),(7);
 INSERT INTO courses VALUES (31),(32);
 INSERT INTO enrollments VALUES (4,31),(4,32),(7,31);
 CREATE TEMP TABLE orders (id integer PRIMARY KEY);
 CREATE TEMP TABLE products (id integer PRIMARY KEY);
 CREATE TEMP TABLE items_pair (order_id integer REFERENCES orders(id), product_id integer REFERENCES products(id), quantity integer, PRIMARY KEY (order_id,product_id));
 CREATE TEMP TABLE items_surrogate (id integer PRIMARY KEY, order_id integer NOT NULL REFERENCES orders(id), product_id integer NOT NULL REFERENCES products(id), quantity integer, UNIQUE (order_id,product_id));
 INSERT INTO orders VALUES (84),(98),(99);
 INSERT INTO products VALUES (23),(35);
 INSERT INTO items_pair VALUES (84,23,3),(84,35,1),(98,23,2);
 INSERT INTO items_surrogate VALUES (1,84,23,3),(2,84,35,1),(3,98,23,2);
 DO $fixed$
 BEGIN
  BEGIN INSERT INTO accounts VALUES (501,12); RAISE EXCEPTION 'duplicate account accepted';
   EXCEPTION WHEN unique_violation THEN NULL; END;
  BEGIN INSERT INTO accounts VALUES (504,99); RAISE EXCEPTION 'orphan account accepted';
   EXCEPTION WHEN foreign_key_violation THEN NULL; END;
  BEGIN INSERT INTO accounts VALUES (504,NULL); RAISE EXCEPTION 'ownerless account accepted';
   EXCEPTION WHEN not_null_violation THEN NULL; END;
  BEGIN INSERT INTO applications VALUES (3,99); RAISE EXCEPTION 'unknown non-null reviewer accepted';
   EXCEPTION WHEN foreign_key_violation THEN NULL; END;
  BEGIN INSERT INTO profiles VALUES (61,'Duplicate'); RAISE EXCEPTION 'second profile accepted';
   EXCEPTION WHEN unique_violation THEN NULL; END;
  BEGIN INSERT INTO profiles VALUES (99,'Orphan'); RAISE EXCEPTION 'orphan profile accepted';
   EXCEPTION WHEN foreign_key_violation THEN NULL; END;
  BEGIN INSERT INTO enrollments VALUES (4,31); RAISE EXCEPTION 'duplicate enrollment accepted';
   EXCEPTION WHEN unique_violation THEN NULL; END;
  BEGIN INSERT INTO items_pair VALUES (84,23,2); RAISE EXCEPTION 'duplicate composite line accepted';
   EXCEPTION WHEN unique_violation THEN NULL; END;
  BEGIN INSERT INTO items_surrogate VALUES (4,84,23,2); RAISE EXCEPTION 'duplicate alternate line accepted';
   EXCEPTION WHEN unique_violation THEN NULL; END;
  BEGIN INSERT INTO items_surrogate VALUES (4,84,NULL,1); RAISE EXCEPTION 'productless line accepted';
   EXCEPTION WHEN not_null_violation THEN NULL; END;
  BEGIN INSERT INTO items_pair VALUES (84,99,1); RAISE EXCEPTION 'orphan product accepted';
   EXCEPTION WHEN foreign_key_violation THEN NULL; END;
 END
 $fixed$;
 SELECT (SELECT customer_id FROM accounts WHERE id=502) AS owner,
 (SELECT count(*) FROM accounts WHERE customer_id=11) AS dana_accounts,
 (SELECT count(*) FROM profiles WHERE user_id=62) AS absent_profile,
 (SELECT count(*) FROM applications WHERE reviewer_id IS NULL) AS unassigned,
 (SELECT count(*) FROM enrollments) AS enrollments,
 (SELECT count(*) FROM items_pair WHERE order_id=99) AS empty_draft,
 (SELECT count(*) FROM items_surrogate) AS alternate_lines;
 ROLLBACK;
`;
 const args=['run','--rm','--pull=never','-i','--init','--network=none','--read-only',
  '--cap-drop=ALL','--security-opt=no-new-privileges','--user=999:999','--memory=256m','--memory-swap=256m',
  '--cpus=1','--pids-limit=32','--shm-size=16m','--log-driver=none',
  '--tmpfs','/var/lib/postgresql:rw,nosuid,nodev,noexec,size=96m,mode=1777',
  '--tmpfs','/tmp:rw,nosuid,nodev,noexec,size=8m,mode=1777',
  '--entrypoint','/usr/bin/timeout',POSTGRES_IMAGE,'-k','2','12','/bin/sh','-c',setup];
 const result=spawnSync('docker',args,{input:sql,encoding:'utf8',windowsHide:true,timeout:17000,maxBuffer:32768});
 assert.equal(result.error?.code,undefined);
 assert.equal(result.status,0,result.stderr?.slice(0,700));
 assert.deepEqual(result.stdout.trim().split(/\r?\n/),[
  'owner,dana_accounts,absent_profile,unassigned,enrollments,empty_draft,alternate_lines','12,2,0,1,3,0,3'
 ]);
});
