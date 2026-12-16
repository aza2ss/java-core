import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {cases as legacyCases} from './cases.mjs';
import {upgradeCases} from './practice-upgrade-cases.mjs';
import {compareOutput} from './learning.mjs';
import {ready,runJava} from './runner.mjs';
import {gradedCases} from './server/cases/graded-practice.mjs';
import {contracts} from './server/contracts.mjs';
const cases={...legacyCases,...upgradeCases,...gradedCases};
const port=Number(process.env.PORT||4173);
const routes={'/':['index.html','text/html'],'/app.mjs':['app.mjs','text/javascript'],'/course.mjs':['course.mjs','text/javascript'],'/learning.mjs':['learning.mjs','text/javascript'],'/style.css':['style.css','text/css'],'/studio.css':['studio.css','text/css'],'/workbook.mjs':['workbook.mjs','text/javascript'],'/drills.mjs':['drills.mjs','text/javascript'],'/english-ui.mjs':['english-ui.mjs','text/javascript'],'/english-workbook.mjs':['english-workbook.mjs','text/javascript'],'/english-course.mjs':['english-course.mjs','text/javascript']};
for (const name of ['mastery.mjs','content/level-0/graded-practice.mjs','content/level-0/study-tools.mjs','content/extension/lessons.mjs','course-runtime.mjs','practice-upgrade.mjs','assessments-upgrade.mjs','reading-runtime.mjs','reading-foundations.mjs','reading-objects.mjs','reading-depth-runtime.mjs','reading-depth-foundations.mjs','reading-depth-objects.mjs']) {
 routes['/'+name]=[name,'text/javascript'];
}
routes['/favicon.svg']=['favicon.svg','image/svg+xml'];
routes['/setup-guide.mjs']=['setup-guide.mjs','text/javascript'];
routes['/java-core-logo.png']=['java-core-logo.png','image/png'];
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
 if(req.method!=='POST'||!['/api/run','/api/check'].includes(path))return json(res,404,{status:'not_found'});
 if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||'')|| req.headers.origin&&!['http://127.0.0.1:'+port,'http://localhost:'+port].includes(req.headers.origin))return json(res,403,{status:'forbidden'});
 const p=await body(req);
 if(typeof p.code!=='string'||p.code.length>7000||!p.code.trim()||typeof p.input!=='string'||p.input.length>3000)return json(res,400,{status:'invalid'});
 if(path==='/api/check'&&(typeof p.task!=='string'||!Object.hasOwn(cases,p.task)))return json(res,400,{status:'invalid'});
 if(running)return json(res,429,{status:'busy'});
 running=true;
 try{
  if(!await ready())return json(res,503,{status:'unavailable'});
  if(path==='/api/run')return json(res,200,await runJava(p.code,p.input));
  const suite=cases[p.task];
  const contract=Object.hasOwn(contracts,p.task)?contracts[p.task]:null;
  for(let i=0;i<suite.length;i++){
   const [input,expected]=suite[i];const r=await runJava(p.code,input);
   if(r.status!=='ok')return json(res,200,{status:r.status,...(i===0||r.status==='compile_error'?{stderr:r.stderr}:{})});
   if(!compareOutput(r.stdout,expected))return json(res,200,{status:'incorrect',...(i===0?{sample:{input,expected,actual:r.stdout}}:{hidden:true})});
   if(i===0&&contract){
    const check=await runJava(p.code,'',contract.source);
    if(check.status==='contract_error')return json(res,200,{status:'contract_error',contract:contract.id});
    if(check.status!=='ok')return json(res,200,{status:check.status,hidden:true});
    if(!compareOutput(check.stdout,contract.expected))return json(res,200,{status:'incorrect',hidden:true});
   }
  }
  return json(res,200,{status:'passed',count:suite.length+Number(Boolean(contract))});
 }finally{running=false;}
 }catch{return json(res,400,{status:'invalid'});}
});
server.listen(port,'127.0.0.1',()=>console.log('Java Core: http://127.0.0.1:'+server.address().port));
