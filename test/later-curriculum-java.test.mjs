import {test} from 'node:test';
import assert from 'node:assert/strict';
import {curriculum} from '../content/level-0/curriculum.mjs';
import {extrasCases} from '../server/cases/graded-practice.mjs';
import {gradeSubmission} from '../server/grade.mjs';
import {runJava} from '../runner.mjs';

const containers=curriculum.find(track=>track.id==='containers');
const extras=curriculum.find(track=>track.id==='extras');
test('collections and advanced-foundation lessons are linked and taught in three languages',()=>{
 assert.equal(containers.lessons.length,9);
 assert.equal(extras.lessons.length,6);
 assert.equal(extras.lessons.filter(l=>l.check).length,6);
 assert.equal(containers.lessons.filter(l=>l.check).length,9);
 for(const lesson of [...containers.lessons,...extras.lessons]){
  for(const field of ['theory','plain','investigate','modify']){
   for(const lang of ['ru','kk','en'])assert.ok(lesson[field][lang]?.length>25,lesson.id+': '+field+' '+lang);
  }
  assert.equal(lesson.predict.options[lesson.predict.answer].en,lesson.output);
  assert.match(lesson.code,/public static void main\(String\[\] args\)/);
 }
 assert.deepEqual(extrasCases['graded-extras-renewal-date'][0],['2024-02-28 1','2024-02-29']);
});

test('all 15 later lesson examples run on Java 21, and real date assessment accepts calendar logic',
 {skip:process.env.CHECK_LATER_JAVA!=='1',timeout:120000},async()=>{
 const lessons=[...containers.lessons,...extras.lessons];
 assert.equal(lessons.length,15);
 for(const lesson of lessons){
  const r=await runJava(lesson.code,lesson.input);
  assert.equal(r.status,'ok',lesson.id+': '+r.stderr);
  assert.equal(r.stdout.trimEnd(),lesson.output,lesson.id);
 }
 const solution=`import java.time.LocalDate;
import java.util.Scanner;
public class Main {
 public static void main(String[] args) {
  Scanner input = new Scanner(System.in);
  var date = LocalDate.parse(input.next());
  System.out.println(date.plusDays(input.nextInt()));
 }
}`;
 const result=await gradeSubmission(solution,extrasCases['graded-extras-renewal-date'],null);
 assert.deepEqual(result,{status:'passed',count:7});
});
