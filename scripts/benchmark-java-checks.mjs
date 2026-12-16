// Local opt-in benchmark: node scripts/benchmark-java-checks.mjs
// Compares the legacy compile-per-case workflow and the batched workflow on
// identical grading data and authored solutions, both inside Docker.
import assert from 'node:assert/strict';
import {cases} from '../cases.mjs';
import {gradedCases} from '../server/cases/graded-practice.mjs';
import {contracts} from '../server/contracts.mjs';
import {compareOutput} from '../learning.mjs';
import {ready,runJava} from '../runner.mjs';
import {gradeSubmission} from '../server/grade.mjs';

assert.ok(await ready(),'Start Docker and make the course Java 21 image available first.');
const transfer=`import java.util.Scanner;
class Account {
   private int balance;
   Account(int balance){this.balance=balance;}
   int getBalance(){return balance;}
   boolean transferTo(Account other,int amount){
     if(amount<=0 || amount>balance)return false;
     balance-=amount;
     other.balance+=amount;
     return true;
   }
}
public class Main {
 public static void main(String[] args){
  Scanner in=new Scanner(System.in);
  Account a=new Account(in.nextInt()),b=new Account(in.nextInt());
  int n=in.nextInt(),rejected=0;
  for(int i=0;i<n;i++){
   String from=in.next(); int amount=in.nextInt();
   if(!(from.equals("A")?a.transferTo(b,amount):b.transferTo(a,amount)))rejected++;
  }
  System.out.println(a.getBalance()+" "+b.getBalance()+" "+rejected);
 }
}`;
const parse=`import java.util.Scanner;
public class Main {
 public static void main(String[] args){
  String token=new Scanner(System.in).next();
  try{ System.out.println(Integer.parseInt(token)); }
  catch(NumberFormatException ex){ System.out.println("ERROR"); }
 }
}`;
const library=`import java.util.*;
class Library{
 private final Map<String,Boolean> availability=new HashMap<>();
 boolean add(String id){return availability.putIfAbsent(id,true)==null;}
 boolean borrow(String id){return availability.replace(id,true,false);}
 boolean giveBack(String id){return availability.replace(id,false,true);}
 int countAvailable(){return Collections.frequency(availability.values(),true);}
}
public class Main {
 public static void main(String[] args){
  Scanner in=new Scanner(System.in); Library books=new Library();
  for(int n=in.nextInt();n>0;n--){
   String cmd=in.next();
   switch(cmd){
    case "ADD":System.out.println(books.add(in.next())?"OK":"ERROR");break;
    case "BORROW":System.out.println(books.borrow(in.next())?"OK":"ERROR");break;
    case "RETURN":System.out.println(books.giveBack(in.next())?"OK":"ERROR");break;
    case "COUNT":System.out.println(books.countAvailable());break;
   }
  }
 }
}`;
const tasks=[
 ['graded-exam-credit',transfer,gradedCases['graded-exam-credit']],
 ['collections-a',parse,cases['collections-a']],
 ['library',library,cases.library]
];
const timing=async fn=>{const start=performance.now();await fn();return Math.round(performance.now()-start);};
for(const [task,code,suite] of tasks){
 const contract=Object.hasOwn(contracts,task)?contracts[task]:null;
 const legacyMs=await timing(async()=>{
  for(const [input,expected] of suite){
   const result=await runJava(code,input);
   assert.equal(result.status,'ok',result.stderr);
   assert.ok(compareOutput(result.stdout,expected),task);
  }
  if(contract){
   const result=await runJava(code,'',contract.source);
   assert.equal(result.status,'ok',result.stderr);
   assert.ok(compareOutput(result.stdout,contract.expected));
  }
 });
 const count=suite.length+Number(Boolean(contract));
 const batchMs=await timing(async()=>{
  assert.deepEqual(await gradeSubmission(code,suite,contract),{status:'passed',count,...(contract?.revision?{contractRevision:contract.revision}:{})},task);
 });
 console.log(JSON.stringify({task,count,legacyMs,batchMs,speedup:Number((legacyMs/batchMs).toFixed(2))}));
}
