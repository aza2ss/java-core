import {spawn} from 'node:child_process';
import {randomUUID} from 'node:crypto';
export const image='eclipse-temurin:21-jdk';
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
export async function runJava(code,input,harnessSource=''){
 const name='javacore-'+randomUUID();
 const script='cd /work && printf %s "$1" | base64 -d > Main.java && javac -encoding UTF-8 --release 21 Main.java || exit 42; entry=Main; if [ -n "$2" ]; then printf %s "$2" | base64 -d > CourseContract.java && javac -encoding UTF-8 --release 21 -cp /work CourseContract.java || exit 43; entry=CourseContract; fi; exec timeout 3s java -Xmx72m -XX:ActiveProcessorCount=1 -cp /work "$entry"';
 const args=['run','--pull','never','--rm','--name',name,'-i','--network','none','--read-only','--cap-drop','ALL','--security-opt','no-new-privileges','--user','10001:10001','--memory','256m','--memory-swap','256m','--cpus','1','--pids-limit','48','--tmpfs','/work:rw,nosuid,nodev,size=16m,mode=1777','--tmpfs','/tmp:rw,nosuid,nodev,size=8m,mode=1777','--log-driver','none','--entrypoint','/bin/sh',image,'-c',script,'runner',Buffer.from(code).toString('base64'),Buffer.from(harnessSource).toString('base64')];
 const r=await docker(args,input,18000);
 if(r.status==='timeout'||r.status==='output_limit'){await docker(['rm','-f',name]);return r;}
 const kind=r.status===0?'ok':r.status===42?'compile_error':harnessSource&&r.status===43?'contract_error':harnessSource&&r.status===44?'incorrect':r.status===124||r.status===137?'timeout':r.status===125||r.status===126||r.status===127||r.status==='unavailable'?'unavailable':'runtime_error';
 return {...r,status:kind};
}
