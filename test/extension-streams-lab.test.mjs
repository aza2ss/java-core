import {test} from 'node:test';
import assert from 'node:assert/strict';
import {extrasCases} from '../server/cases/graded-practice.mjs';
import {gradeSubmission} from '../server/grade.mjs';
const rows=extrasCases['extension-streams-lab'];

test('optional Streams lab keeps the public sample, empty input, and category order',()=>{
 assert.deepEqual(rows[0],[
  '6 A dev 2 A dev 5 B dev 0 A qa 4 C qa 7 B ops 1',
  'dev 7 1\nops 1 1\nqa 11 2'
 ]);
 assert.deepEqual(rows.find(x=>x[0]==='0').slice(0,2),['0','EMPTY']);
 assert.ok(rows.some(x=>x[0].startsWith('100 ')));
 assert.ok(rows.length>=6);
});

test('regular loops and Stream collectors both pass the optional lab on Java 21',{
 skip:process.env.CHECK_JAVA_CONTRACTS!=='1',timeout:90000
},async()=>{
 const loops=`import java.util.*;
public class Main {
 public static void main(String[] args){
  Scanner in=new Scanner(System.in);
  Map<String,Integer> totals=new TreeMap<>();
  Map<String,Set<String>> ids=new HashMap<>();
  for(int n=in.nextInt();n>0;n--){
   String id=in.next(), category=in.next();
   int minutes=in.nextInt();
   if(minutes<=0)continue;
   totals.merge(category,minutes,Integer::sum);
   ids.computeIfAbsent(category, key->new HashSet<>()).add(id);
  }
  if(totals.isEmpty())System.out.println("EMPTY");
  for(var e:totals.entrySet()){
   System.out.println(e.getKey()+" "+e.getValue()+" "+ids.get(e.getKey()).size());
  }
 }
}`;
 const streams=`import java.util.*;
import java.util.stream.Collectors;
public class Main {
 record Entry(String id,String category,int minutes) {}
 public static void main(String[] args){
  Scanner in=new Scanner(System.in);
  var entries=new ArrayList<Entry>();
  for(int n=in.nextInt();n>0;n--){
   entries.add(new Entry(in.next(),in.next(),in.nextInt()));
  }
  var categories=entries.stream().filter(e->e.minutes()>0)
   .collect(Collectors.groupingBy(Entry::category,TreeMap::new,Collectors.toList()));
  if(categories.isEmpty())System.out.println("EMPTY");
  categories.forEach((category,items)->{
   int total=items.stream().mapToInt(Entry::minutes).sum();
   long unique=items.stream().map(Entry::id).distinct().count();
   System.out.println(category+" "+total+" "+unique);
  });
 }
}`;
 for(const source of [loops,streams]){
  assert.deepEqual(await gradeSubmission(source,rows,null),{status:'passed',count:rows.length});
 }
});
