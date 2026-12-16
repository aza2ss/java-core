import assert from 'node:assert/strict';
const java=(body,classes='')=>'import java.util.*; public class Main { public static void main(String[] a){ Scanner in=new Scanner(System.in); '+body+' }} '+classes;
const solutions={
 'flow-daily-balance':java('int n=in.nextInt(),cash=in.nextInt(),min=cash; for(int i=0;i<n;i++){ cash+=in.nextInt(); min=Math.min(cash,min); } System.out.println(cash+" "+min);'),
 'arrays-longest-rise':java('int n=in.nextInt(); if(n==0){System.out.println(0);return;} int last=in.nextInt(),length=1,best=1; for(int i=1;i<n;i++){int v=in.nextInt();length=v>last?length+1:1;best=Math.max(best,length);last=v;}System.out.println(best);'),
 'oop-thermostat':java('Thermostat t=new Thermostat(); int n=in.nextInt(); for(int i=0;i<n;i++)System.out.println(t.set(in.nextInt())?"OK":"ERROR");System.out.println(t.value());','class Thermostat {private int temp=20; boolean set(int v){if(v<10||v>28)return false;temp=v;return true;} int value(){return temp;} }'),
 'collections-inventory':java('Map<String,Integer> stock=new HashMap<>(); int n=in.nextInt(); while(n-->0){String cmd=in.next(),id=in.next();int old=stock.getOrDefault(id,0);if(cmd.equals("GET")){System.out.println(old);continue;}int q=in.nextInt();if(cmd.equals("IN")){stock.put(id,old+q);System.out.println("OK");}else if(q<=old){stock.put(id,old-q);System.out.println("OK");}else System.out.println("ERROR");}')
};
for(const [task,code] of Object.entries(solutions)){
 const r=await fetch('http://127.0.0.1:4173/api/check',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({task,code,input:''})});
 const result=await r.json();
 assert.equal(result.status,'passed',task+': '+JSON.stringify(result));
 console.log('PASS',task,result.count);
}
