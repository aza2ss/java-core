import {spawn} from 'node:child_process';
import {randomUUID} from 'node:crypto';
// Eclipse Temurin JDK 21. Refresh the digest when adopting JDK updates.
export const image='eclipse-temurin@sha256:a23dfdaf46f0fed2a5332565fe504fc02cfe0149ca68f6a58722ab96020cf68d';
const trim=s=>s.toString('utf8');
function docker(args,input='',timeout=3500,limit=20480){
 return new Promise(resolve=>{
  const child=spawn('docker',args,{windowsHide:true,stdio:['pipe','pipe','pipe']});
  let bytes=0, out=[], err=[], ended=false, stopped='';
  function done(status){if(ended)return;ended=true;clearTimeout(timer);resolve({status,stdout:trim(Buffer.concat(out)),stderr:trim(Buffer.concat(err))});}
  const timer=setTimeout(()=>{stopped='timeout';child.kill();done(stopped);},timeout);
  const collect=list=>x=>{bytes+=x.length;if(bytes>limit){stopped='output_limit';child.kill();done(stopped);}else list.push(x);};
  child.stdout.on('data',collect(out));child.stderr.on('data',collect(err));
  child.on('error',()=>done('unavailable'));child.on('close',code=>done(stopped||code));
  child.stdin.on('error',()=>{});child.stdin.end(input);
 });
}
export async function ready(){return (await docker(['image','inspect','--format','{{.Id}}',image])).status===0;}
function isolatedArgs(name,script,scriptArgs=[]){
 return ['run','--pull','never','--rm','--name',name,'-i','--network','none','--read-only','--cap-drop','ALL','--security-opt','no-new-privileges','--user','10001:10001','--memory','256m','--memory-swap','256m','--cpus','1','--pids-limit','48','--tmpfs','/work:rw,nosuid,nodev,size=16m,mode=1777','--tmpfs','/tmp:rw,nosuid,nodev,size=8m,mode=1777','--log-driver','none','--entrypoint','/bin/sh',image,'-c',script,'runner',...scriptArgs];
}
async function isolated(script,scriptArgs,input,timeLimit=18000,outputLimit=20480){
 if(timeLimit<=0)return {status:'timeout',stdout:'',stderr:''};
 const name='javacore-'+randomUUID();
 const result=await docker(isolatedArgs(name,script,scriptArgs),input,timeLimit,outputLimit);
 if(result.status==='timeout'||result.status==='output_limit')await docker(['rm','-f',name]);
 return result;
}
function javaStatus(status,harness){
 if(status===0)return 'ok';
 if(status===42)return 'compile_error';
 if(harness&&status===43)return 'contract_error';
 if(harness&&status===44)return 'incorrect';
 if(status===124||status===137)return 'timeout';
 if(status===125||status===126||status===127||status==='unavailable')return 'unavailable';
 if(status==='timeout'||status==='output_limit')return status;
 return 'runtime_error';
}
const runScript='cd /work && printf %s "$1" | base64 -d > Main.java && javac -proc:none -encoding UTF-8 --release 21 Main.java || exit 42; entry=Main; if [ -n "$2" ]; then printf %s "$2" | base64 -d > CourseContract.java && javac -proc:none -encoding UTF-8 --release 21 -cp /work CourseContract.java || exit 43; entry=CourseContract; fi; exec timeout 3s java -Xmx72m -XX:ActiveProcessorCount=1 -cp /work "$entry"';
const encode=source=>Buffer.from(source,'utf8').toString('base64');

export async function runJava(code,input,harnessSource=''){
 const result=await isolated(runScript,[encode(code),encode(harnessSource)],input);
 return {...result,status:javaStatus(result.status,harnessSource)};
}

// Capture only javac-produced classes; the host never unpacks this bounded archive.
// Compile and runtime containers share no mount. Each JVM sees only its own input,
// its own writable directories and the classes explicitly needed by that job.
const compileScript=`cd /work && mkdir student grader || exit 125
printf '%s' "$1" | base64 -d > Main.java || exit 125
javac -proc:none -encoding UTF-8 --release 21 -d student Main.java || exit 42
if [ -n "$2" ]; then
  printf '%s' "$2" | base64 -d > CourseContract.java || exit 125
  javac -proc:none -encoding UTF-8 --release 21 -cp student -d grader CourseContract.java || exit 43
fi
tar -cf student.tar -C student . || exit 125
base64 -w0 student.tar || exit 125
printf '\\n'
if [ -n "$2" ]; then
  tar -cf grader.tar -C grader . || exit 125
  base64 -w0 grader.tar || exit 125
  printf '\\n'
fi`;
const caseScript=`cd /work && mkdir classes contract || exit 125
IFS= read -r student || exit 125
IFS= read -r grader || exit 125
printf '%s' "$student" | base64 -d > student.tar || exit 125
tar --no-same-owner --no-same-permissions -xf student.tar -C classes || exit 125
if [ -n "$grader" ]; then
  printf '%s' "$grader" | base64 -d > grader.tar || exit 125
  tar --no-same-owner --no-same-permissions -xf grader.tar -C contract || exit 125
  exec timeout 3s java -Xmx72m -XX:ActiveProcessorCount=1 -cp contract:classes CourseContract
fi
exec timeout 3s java -Xmx72m -XX:ActiveProcessorCount=1 -cp classes Main`;

export async function runJavaBatch(code,harnessSource,jobs,{budgetMs=24000}={}){
 const deadline=performance.now()+budgetMs;
 const remaining=ceiling=>Math.min(ceiling,Math.max(0,Math.floor(deadline-performance.now())));
 const comp=await isolated(compileScript,[encode(code),encode(harnessSource)],'',remaining(14000),262144);
 if(comp.status!==0)return {...comp,status:javaStatus(comp.status,harnessSource)};
 const bundles=comp.stdout.trimEnd().split('\n');
 if(bundles.length!==(harnessSource?2:1)||bundles.some(x=>!/^[A-Za-z0-9+/]+=*$/.test(x)))
  return {status:'unavailable',stdout:'',stderr:''};
 let step=jobs.next();
 while(!step.done){
  const {contract=false,input=''}=step.value;
  const result=await isolated(caseScript,[],bundles[0]+'\n'+(contract?bundles[1]:'')+'\n'+input,remaining(8500));
  step=jobs.next({...result,status:javaStatus(result.status,contract)});
 }
 return step.value;
}
