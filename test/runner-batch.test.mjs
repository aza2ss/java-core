import {test} from 'node:test';
import assert from 'node:assert/strict';
import {runJavaBatch} from '../runner.mjs';
import {cases} from '../cases.mjs';
import {gradedCases} from '../server/cases/graded-practice.mjs';

test('private edge inputs preserve old samples and published grammar',()=>{
 assert.deepEqual(cases['collections-a'][0],['17','17']);
 for(const token of ['0','+27','007','2147483647','2147483648','-2147483648','-2147483649','12.5','12a'])
  assert.ok(cases['collections-a'].some(c=>c[0]===token));
 const longest=cases.library.find(c=>c[0].startsWith('100\n'));
 assert.equal(longest[0].split('\n').length,101);
 assert.equal(longest[1].split('\n').length,100);
 assert.equal(gradedCases['graded-exam-credit'][0][0],'10 2 4 A 4 B 6 A 13 B 1');
});

test('batch preserves stdin, private harness separation, JVM/filesystem isolation, and stopping',
 {skip:process.env.CHECK_JAVA_CONTRACTS!=='1',timeout:90000},async()=>{
  const source=`import java.nio.file.*;
public class Main {
 static int started=0;
 public static void main(String[] args)throws Exception {
  Path scratch=Path.of("last-case");
  System.out.print(Files.exists(scratch)?"retained":"fresh");
  Files.writeString(scratch,"only this case");
  System.out.println(" "+ ++started+" "+Files.exists(Path.of("classes","CourseContract.class")));
  System.out.write(System.in.readAllBytes());
 }
}`;
  const harness=`public class CourseContract {
 public static void main(String[] args){System.out.print("contract "+Main.started);}
}`;
  const seen=[];
  const testInputs=['\nKazakh text: Қазақша\n','\t123 no final newline',''];
  const r=await runJavaBatch(source,harness,function*(report){
   for(const input of testInputs){
    const result=yield {input};
    report.push(result);
   }
   report.push(yield {contract:true});
   return 'complete';
  }(seen));
  assert.equal(r,'complete');
  assert.deepEqual(seen.map(x=>x.status),['ok','ok','ok','ok']);
  assert.deepEqual(seen.slice(0,3).map(x=>x.stdout),testInputs.map(input=>'fresh 1 false\n'+input));
  assert.equal(seen[3].stdout,'contract 0');
  const invalid=await runJavaBatch('public class Main{ this is not Java; }','',[][Symbol.iterator]());
  assert.equal(invalid.status,'compile_error');
  const stalled=await runJavaBatch('public class Main { public static void main(String[] a) throws Exception { Thread.sleep(10000); } }','',function*(){
   return yield {input:''};
  }());
  assert.equal(stalled.status,'timeout');
  const capped=await runJavaBatch('public class Main { public static void main(String[] a){ System.out.print("x".repeat(50000)); } }','',function*(){
   return yield {input:''};
  }());
  assert.equal(capped.status,'output_limit');
});
