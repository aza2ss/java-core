import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {cases as legacyCases} from './cases.mjs';
import {upgradeCases} from './practice-upgrade-cases.mjs';
import {gradeSubmission} from './server/grade.mjs';
import {ready,runJava} from './runner.mjs';
import {sqlRequest} from './server/sql/api.mjs';
import {gradedCases,extrasCases} from './server/cases/graded-practice.mjs';
import {contracts as existingContracts} from './server/contracts.mjs';
import {targetedCases} from './server/cases/targeted-practice.mjs';
import {targetedContracts} from './server/contracts/targeted-practice.mjs';
const cases={...legacyCases,...upgradeCases,...gradedCases,...extrasCases,...targetedCases};
const contracts={...existingContracts,...targetedContracts};
const port=Number(process.env.PORT||4173);
const routes={'/':['index.html','text/html'],'/app.mjs':['app.mjs','text/javascript'],'/course.mjs':['course.mjs','text/javascript'],'/learning.mjs':['learning.mjs','text/javascript'],'/style.css':['style.css','text/css'],'/studio.css':['studio.css','text/css'],'/workbook.mjs':['workbook.mjs','text/javascript'],'/drills.mjs':['drills.mjs','text/javascript'],'/english-ui.mjs':['english-ui.mjs','text/javascript'],'/english-workbook.mjs':['english-workbook.mjs','text/javascript'],'/english-course.mjs':['english-course.mjs','text/javascript']};
for (const name of ['src/app/bootstrap.mjs','src/app/router.mjs','src/app/state.mjs','src/app/registry.mjs','src/components/html.mjs','src/components/java-lab.mjs','src/components/backup-panel.mjs','src/components/level-controls.mjs','src/components/database-course.mjs','src/components/advanced-git-practice.mjs','src/components/teamwork-practice.mjs','src/components/schema-practice.mjs','src/components/crud-practice.mjs','src/components/sql-simulation-view.mjs','src/components/transaction-examples.mjs','src/components/join-prediction.mjs','src/components/sql-review.mjs','src/components/course-overview.mjs','content/level-1/database-intro.mjs','content/level-1/catalogue.mjs','content/level-1/postgresql-intro.mjs','content/level-1/postgresql-types.mjs','content/level-1/select.mjs','content/level-1/filter.mjs','content/level-1/sorting.mjs','content/level-1/functions.mjs','content/level-1/functions-data.mjs','content/level-1/functions-lessons.mjs','content/level-1/functions-checkpoint.mjs','content/level-1/relationships.mjs','content/level-1/relationships-data.mjs','content/level-1/relationships-lessons.mjs','content/level-1/relationships-checkpoint.mjs','content/level-1/relationships-tasks.mjs','content/level-1/joins.mjs','content/level-1/joins-data.mjs','content/level-1/joins-tasks.mjs','content/level-1/joins-lessons.mjs','content/level-1/joins-checkpoint.mjs','content/level-1/aggregates.mjs','content/level-1/aggregates-data.mjs','content/level-1/aggregates-lessons.mjs','content/level-1/aggregates-sources.mjs','content/level-1/aggregates-checkpoint.mjs','content/level-1/grouping-checkpoint.mjs','content/level-1/grouping-data.mjs','content/level-1/grouping-lessons.mjs','content/level-1/grouping-tasks.mjs','content/level-1/grouping.mjs','content/level-1/subqueries.mjs','content/level-1/subqueries-data.mjs','content/level-1/subqueries-lessons.mjs','content/level-1/subqueries-tasks.mjs','content/level-1/subqueries-checkpoint.mjs','content/level-1/ddl.mjs','content/level-1/ddl-data.mjs','content/level-1/ddl-lessons.mjs','content/level-1/ddl-checkpoint.mjs','content/level-1/ddl-tasks.mjs','content/level-1/normalization.mjs','content/level-1/normalization-data.mjs','content/level-1/normalization-lessons.mjs','content/level-1/normalization-tasks.mjs','content/level-1/normalization-checkpoint.mjs','content/level-1/design.mjs','content/level-1/design-data.mjs','content/level-1/design-lessons.mjs','content/level-1/design-tasks.mjs','content/level-1/design-checkpoint.mjs','content/level-1/design-studio.mjs','content/level-1/crud.mjs','content/level-1/crud-data.mjs','content/level-1/crud-lessons.mjs','content/level-1/crud-checkpoint.mjs','content/level-1/crud-tasks.mjs','content/level-1/crud-model.mjs','content/level-1/crud-simulator.mjs','content/level-1/transactions.mjs','content/level-1/transactions-data.mjs','content/level-1/transactions-lessons.mjs','content/level-1/transactions-checkpoint.mjs','content/level-1/transactions-tasks.mjs','content/level-1/transactions-model.mjs','content/level-1/indexes.mjs','content/level-1/indexes-data.mjs','content/level-1/indexes-lessons.mjs','content/level-1/indexes-tasks.mjs','content/level-1/indexes-checkpoint.mjs','content/level-1/advanced-git.mjs','content/level-1/advanced-git-course.mjs','content/level-1/advanced-git-lessons.mjs','content/level-1/advanced-git-practice.mjs','content/level-1/advanced-git-checkpoint.mjs','content/level-1/advanced-git-simulator.mjs','content/level-1/teamwork.mjs','content/level-1/teamwork-data.mjs','content/level-1/teamwork-lessons.mjs','content/level-1/teamwork-tasks.mjs','content/level-1/teamwork-checkpoint.mjs','mastery.mjs','src/progress/lesson-evidence.mjs','src/assessments/module-sampling.mjs','src/components/visualizers.mjs','content/level-0/module-assessment.mjs','content/level-0/foundations-plus.mjs','content/level-0/targeted-practice.mjs','content/level-0/solution-reviews.mjs','src/progress/backup.mjs','src/progress/sql-read-marks.mjs','src/progress/mastery-state.mjs','src/assessments/attempt.mjs','src/assessments/schedule.mjs','src/components/study.mjs','src/components/readiness.mjs','content/level-0/curriculum.mjs','content/level-0/curriculum-view.mjs','content/level-0/curriculum-lessons.mjs','content/level-0/curriculum-lessons-12-13.mjs','content/level-0/curriculum-lessons-09-11.mjs','content/level-0/curriculum-lessons-07-08.mjs','content/level-0/exam-bank.mjs','content/level-0/contracts.mjs','content/level-0/task-hints.mjs','content/level-0/glossary.mjs','content/level-0/git-simulator.mjs','content/level-0/banking-project.mjs','content/level-0/graded-practice.mjs','content/level-0/study-tools.mjs','content/extension/lessons.mjs','course-runtime.mjs','practice-upgrade.mjs','assessments-upgrade.mjs','reading-runtime.mjs','reading-foundations.mjs','reading-objects.mjs','reading-depth-runtime.mjs','reading-depth-foundations.mjs','reading-depth-objects.mjs']) {
 routes['/'+name]=[name,'text/javascript'];
}
routes['/favicon.svg']=['favicon.svg','image/svg+xml'];
routes['/setup-guide.mjs']=['setup-guide.mjs','text/javascript'];
routes['/java-core-logo.png']=['java-core-logo.png','image/png'];
routes['/logo-small.png']=['logo-small.png','image/png'];
routes['/java-core-tab.ico']=['java-core-tab.ico','image/x-icon'];
routes['/favicon.ico']=routes['/java-core-tab.ico'];
routes['/examples/hello-java/Main.java']=['examples/hello-java/Main.java','text/plain'];
let running=false;
function json(res,status,data){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(data));}
async function body(req){let size=0;const chunks=[];for await(const s of req){size+=s.length;if(size>32000)throw Error('too_large');chunks.push(s);}return JSON.parse(Buffer.concat(chunks).toString('utf8'));}
const server=http.createServer(async(req,res)=>{
 res.setHeader('Content-Security-Policy',"default-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'");
 res.setHeader('X-Content-Type-Options','nosniff');
 try{
 const path=new URL(req.url,'http://localhost').pathname;
 if(req.method==='GET'&&Object.hasOwn(routes,path)){const [file,type]=routes[path];const b=await readFile(fileURLToPath(new URL(file,import.meta.url)));res.writeHead(200,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store'});return res.end(b);}
 if(req.method!=='POST'||!['/api/run','/api/check','/api/sql/run','/api/sql/check'].includes(path))return json(res,404,{status:'not_found'});
 if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||'')|| req.headers.origin&&!['http://127.0.0.1:'+port,'http://localhost:'+port].includes(req.headers.origin))return json(res,403,{status:'forbidden'});
 const p=await body(req);
 if(path==='/api/sql/run'||path==='/api/sql/check'){
  const result=await sqlRequest({mode:path.endsWith('/run')?'run':'check',query:p?.query,task:p?.task});
  const status={busy:429,unavailable:503,invalid:400}[result.status]??200;
  return json(res,status,result);
 }
 if(typeof p.code!=='string'||p.code.length>7000||!p.code.trim()||typeof p.input!=='string'||p.input.length>3000)return json(res,400,{status:'invalid'});
 if(path==='/api/check'&&(typeof p.task!=='string'||!Object.hasOwn(cases,p.task)))return json(res,400,{status:'invalid'});
 if(running)return json(res,429,{status:'busy'});
 running=true;
 try{
  if(!await ready())return json(res,503,{status:'unavailable'});
  if(path==='/api/run')return json(res,200,await runJava(p.code,p.input));
  const suite=cases[p.task];
  const contract=Object.hasOwn(contracts,p.task)?contracts[p.task]:null;
  return json(res,200,await gradeSubmission(p.code,suite,contract));
 }finally{running=false;}
 }catch{return json(res,400,{status:'invalid'});}
});
server.listen(port,'127.0.0.1',()=>console.log('Java Core: http://127.0.0.1:'+server.address().port));
