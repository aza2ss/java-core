import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {cases} from '../cases.mjs';
import {contracts} from '../server/contracts.mjs';
import {runJava} from '../runner.mjs';
test('course server exposes lesson assets but keeps grader fixtures private', {timeout:60000}, async t=>{
  const root=fileURLToPath(new URL('..',import.meta.url));
  const child=spawn(process.execPath,['server.mjs'],{cwd:root,env:{...process.env,PORT:'0'},stdio:['ignore','pipe','pipe'],windowsHide:true});
  t.after(()=>child.kill());
  const base=await new Promise((resolve,reject)=>{
    let output='';
    child.stdout.on('data',chunk=>{
      output+=chunk;
      const match=output.match(/http:\/\/127\.0\.0\.1:\d+/);
      if(match)resolve(match[0]);
    });
    child.once('error',reject);
    child.once('exit',code=>reject(new Error('Course server exited: '+code)));
  });
  for(const route of ['/mastery.mjs','/content/level-0/task-hints.mjs','/content/level-0/glossary.mjs','/content/level-0/graded-practice.mjs','/content/level-0/study-tools.mjs','/content/extension/lessons.mjs']) {
    const response=await fetch(base+route);
    assert.equal(response.status,200,route);
    assert.match(response.headers.get('content-type'),/^text\/javascript/);
    await response.arrayBuffer();
  }
  for(const route of ['/server/contracts.mjs','/server/grade.mjs','/server/cases/graded-practice.mjs','/cases.mjs','/practice-upgrade-cases.mjs']) {
    const response=await fetch(base+route);
    assert.equal(response.status,404,route);
    assert.deepEqual(await response.json(),{status:'not_found'});
  }
  if(process.env.CHECK_JAVA_CONTRACTS!=='1')return;
  async function check(task,code){
    const r=await fetch(base+'/api/check',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({task,code,input:''})});
    assert.equal(r.status,200);
    return r.json();
  }
  assert.deepEqual(await check('methods-a','public class Main { public static void main(String[] args) { System.out.println(3); } }'),{status:'contract_error',contract:'method-add'});
  assert.deepEqual(await check('oop-a','public class Main {public static void main(String[] args){System.out.println(2);}} class Counter {static int value; void increment(){value++;} int getValue(){return value;}}'),{status:'incorrect',hidden:true,diagnostic:'state'});
  assert.deepEqual(await check('oop-a','public class Main {public static void main(String[] args){Counter c=new Counter(); c.increment(); c.increment(); System.out.println(c.getValue());}} class Counter {private int value; void increment(){value++;} int getValue(){return value;}}'),{status:'passed',count:2});
  const resultPrinter='import java.util.Scanner; public class Main { static int add(int a,int b){ int sum=a+b; System.out.println(sum); return sum; } public static void main(String[] args){Scanner in=new Scanner(System.in); add(in.nextInt(),in.nextInt());}}';
  assert.deepEqual(await check('methods-a',resultPrinter),{status:'incorrect',hidden:true,diagnostic:'behavior'});
  const commuter='import java.util.Scanner; public class Main { static int add(int a,int b){ return Integer.sum(a,b); } public static void main(String[] args){Scanner in=new Scanner(System.in); System.out.println(add(in.nextInt(),in.nextInt()));}}';
  assert.deepEqual(await check('methods-a',commuter),{status:'passed',count:6});
  const proceduralCredit=`import java.util.Scanner;
public class Main {
 public static void main(String[] args){
  Scanner in=new Scanner(System.in);
  int a=in.nextInt(),b=in.nextInt(),n=in.nextInt(),rejected=0;
  for(int i=0;i<n;i++){
   String from=in.next(); int amount=in.nextInt();
   if(from.equals("A")){
    if(a<amount)rejected++; else {a-=amount;b+=amount;}
   }else{
    if(b<amount)rejected++; else {b-=amount;a+=amount;}
   }
  }
  System.out.println(a+" "+b+" "+rejected);
 }
}`;
  assert.deepEqual(await check('graded-exam-credit',proceduralCredit),{status:'contract_error',contract:'account-transfer'});
  const typedCredit=`import java.util.Scanner;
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
  assert.deepEqual(await check('graded-exam-credit',typedCredit),{status:'passed',count:7,contractRevision:2});
  const wideParse='import java.util.Scanner; public class Main {public static void main(String[] a){try{System.out.println(Long.parseLong(new Scanner(System.in).next()));}catch(NumberFormatException e){System.out.println("ERROR");}}}';
  assert.deepEqual(await check('collections-a',wideParse),{status:'incorrect',hidden:true,diagnostic:'boundary'});
  assert.deepEqual(await check('graded-start-preview','public class Main {public static void main(String[] args){System.out.println("LOGIN 2026");System.out.println("READY");}}'),{status:'passed',count:1});
});


test('methods-a keeps its sample and covers sign, cancellation and zero',()=>{
  assert.deepEqual(cases['methods-a'][0],['1 2','3']);
  for(const scenario of [['-3 2','-1'],['-7 -8','-15'],['9 -9','0'],['0 17','17']]){
    assert.ok(cases['methods-a'].some(x=>x[0]===scenario[0]&&x[1]===scenario[1]));
  }
  assert.equal(contracts['methods-a'].id,'method-add');
  assert.equal(contracts['oop-a'].id,'counter');
});

test('Java 21 contract checks behavior rather than implementation style',
 {skip:process.env.CHECK_JAVA_CONTRACTS!=='1',timeout:60000},async()=>{
 const inputs=[
  ['methods-a','public class Main { static int add(int a,int b) { return a+b; } }','ok'],
  ['methods-a','public class Main { public static int add(int a,int b) { return Integer.sum(a,b); } }','ok'],
  ['methods-a','public class Main { static int add(int a,int b) { return 3; } }','incorrect'],
  ['methods-a','public class Main { public static void main(String[] args) { System.out.println(3); } }','contract_error'],
  ['methods-a','public class Main { static short add(int a,int b) { return (short)(a+b); } }','contract_error'],
  ['oop-a','public class Main {} class Counter { private int value; void increment() { value++; } int getValue() { return value; } }','ok'],
  ['oop-a','public class Main {} class Counter { private int value; public void increment() { value = Math.incrementExact(value); } public int getValue() { return value; } }','ok'],
  ['oop-a','public class Main {} class Counter { static int value; void increment() { value++; } int getValue() { return value; } }','incorrect'],
  ['oop-a','public class Main {} class Counter { int getValue() { return 2; } }','contract_error'],
  ['oop-a','public class Main {} class Counter { int value; int increment() { return ++value; } int getValue() { return value; } }','contract_error']
 ];
 for(const [id,source,expected] of inputs){
  const actual=await runJava(source,'',contracts[id].source);
  assert.equal(actual.status,expected,id+': '+actual.stderr);
  if(expected==='ok') assert.equal(actual.stdout.trim(),contracts[id].expected);
 }
});
