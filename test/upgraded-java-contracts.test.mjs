import {test} from 'node:test';
import assert from 'node:assert/strict';
import {runJava} from '../runner.mjs';
import {contracts} from '../server/contracts.mjs';
import {taskContracts} from '../content/level-0/contracts.mjs';

test('every upgraded contract is published and needs revision 2 credit',()=>{
 assert.equal(Object.keys(taskContracts).length,7);
 assert.equal(Object.keys(contracts).length,9);
 for(const [task,{id,revision,spec}] of Object.entries(taskContracts)){
  assert.equal(contracts[task]?.id,id);
  assert.equal(revision,2);
  assert.equal(contracts[task]?.revision,revision);
  for(const lang of ['ru','kk','en'])assert.ok(spec[lang]?.length>40,task+': '+lang);
 }
});

const simpleAccount=`class Account {
  private int balance;
  Account(int balance){this.balance=balance;}
  int getBalance(){return balance;}
  boolean transferTo(Account target,int amount) {
   if(amount<=0 || balance<amount)return false;
   balance-=amount; target.balance+=amount; return true;
  }
}`;
const alternateAccount=`class Account {
  private int value;
  Account(int initial){value=initial;}
  int getBalance(){return value;}
  boolean transferTo(Account other,int amount) {
   boolean allowed=amount>0 && amount<=value;
   if(allowed){
    value=Math.subtractExact(value,amount);
    other.value=Math.addExact(other.value,amount);
   }
   return allowed;
  }
}`;
const scenarios=[
 ['graded-exam-credit',simpleAccount,'ok'],
 ['graded-exam-credit',alternateAccount,'ok'],
 ['graded-exam-credit','', 'contract_error'],
 ['graded-exam-credit',simpleAccount.replace('private int balance;','private static int balance;'),'incorrect'],
 ['graded-exam-credit',simpleAccount.replace('return false;','{ target.balance+=amount; return false; }'),'incorrect'],
 ['graded-exam-credit',simpleAccount.replace('amount<=0 || ',''),'incorrect'],
 ['methods-b','public class Main { static int maxOfThree(int a,int b,int c){return Math.max(a,Math.max(b,c));} }','ok'],
 ['arrays-b','public class Main { static int sum(int[] xs){return java.util.Arrays.stream(xs).sum();} }','ok'],
 ['oop-b','class Account { int balance; void deposit(int n){ if(n>0)balance+=n; } int getBalance(){return balance;} }','ok'],
 ['oop-workshop-delivery-policy','interface Delivery{ int cost(int n); } public class Main { static Delivery pickup(){return n->0;} static Delivery courier(){return n->500+50*n;} }','ok'],
 ['graded-oop-lockers','class Locker { boolean locked; boolean isLocked(){return locked;} boolean lock(){if(locked)return false;locked=true;return true;} boolean open(){if(!locked)return false;locked=false;return true;} }','ok'],
 ['library','class Library { java.util.Map<String,Boolean> books=new java.util.HashMap<>(); boolean add(String id){return books.putIfAbsent(id,true)==null;} boolean borrow(String id){return books.replace(id,true,false);} boolean giveBack(String id){return books.replace(id,false,true);} int countAvailable(){int n=0;for(boolean v:books.values())if(v)n++;return n;} }','ok']
];
test('Java 21 successfully grades upgraded contracts, not just stdout',
 {skip:process.env.CHECK_JAVA_CONTRACTS!=='1',timeout:90000},async()=>{
 for(const [id,body,expected] of scenarios){
  const source=body.includes('class Main')?body:'public class Main {}\n'+body;
  const r=await runJava(source,'',contracts[id].source);
  assert.equal(r.status,expected,id+': '+r.stderr);
  if(expected==='ok')assert.equal(r.stdout.trim(),contracts[id].expected);
 }
});
