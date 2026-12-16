// Explicit opt-in: run actual lessons inside the same Java 21 sandbox as the editor.
// node scripts/check-lesson-programs.mjs [intro variables ...]
import {curriculum} from '../content/level-0/curriculum.mjs';
import {ready, runJava} from '../runner.mjs';
const targets=process.argv.slice(2);
const modules=curriculum.filter(m=>m.id!=='workflow'&&(!targets.length||targets.includes(m.id)));
for(const id of targets) if(!modules.some(m=>m.id===id)) throw Error('Unknown Java track: '+id);
if(!modules.length||modules.some(m=>!m.lessons.length)) throw Error('Missing lesson data');
if(!await ready()) throw Error('Start Docker and install the project Java 21 image first.');
let total=0, failed=0;
for(const m of modules) {
  for(const l of m.lessons) {
    const result=await runJava(l.code,l.input);
    const output=result.stdout.replaceAll('\r\n','\n').replace(/\n$/,'');
    total++;
    if(result.status!=='ok'||output!==l.output) {
      failed++;
      console.error(m.id,l.id,result.status,{output,expected:l.output,diagnostic:result.stderr});
    }
  }
  console.log(m.id,m.lessons.length,'programs checked');
}
console.log(total-failed+'/'+total+' Java 21 predictions verified.');
if(failed) process.exitCode=1;
