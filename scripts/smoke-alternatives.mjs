import assert from 'node:assert/strict';
import {compareOutput} from '../learning.mjs';
import {cases} from '../cases.mjs';
import {ready,runJava} from '../runner.mjs';

assert.ok(await ready(), 'Start the course Docker engine first.');
const wrap=body=>`import java.util.*;
public class Main {
 public static void main(String[] args) {
  Scanner in = new Scanner(System.in);
  ${body}
 }
}`;
const parity=[
 wrap('int n=in.nextInt(), sum=0; for(int i=2;i<=n;i+=2) sum+=i; System.out.println(sum);'),
 wrap('int k=in.nextInt()/2; System.out.println(k*(k+1));')
];
const library=[
 wrap(`Map<String, Boolean> items=new HashMap<>();
 int n=in.nextInt(); for(int i=0;i<n;i++){
  String command=in.next();
  if(command.equals("COUNT")){System.out.println(items.values().stream().filter(Boolean::booleanValue).count());continue;}
  String id=in.next();
  boolean ok=switch(command){
   case "ADD" -> items.putIfAbsent(id,true)==null;
   case "BORROW" -> items.replace(id,true,false);
   case "RETURN" -> items.replace(id,false,true);
   default -> false;
  };
  System.out.println(ok?"OK":"ERROR");
 }`),
 wrap(`Set<String> available=new HashSet<>(), borrowed=new HashSet<>();
 int n=in.nextInt(); for(int i=0;i<n;i++){
  String cmd=in.next();
  if(cmd.equals("COUNT")){System.out.println(available.size());continue;}
  String id=in.next();
  boolean ok=switch(cmd){
   case "ADD" -> !borrowed.contains(id)&&available.add(id);
   case "BORROW" -> available.remove(id)&&borrowed.add(id);
   case "RETURN" -> borrowed.remove(id)&&available.add(id);
   default -> false;
  };
  System.out.println(ok?"OK":"ERROR");
 }`)
];
const base = [['0','0'],['1','0'],['11','30'],['1000','250500']];
const exercises = [['flow-b: loop and formula',parity,base],['library: map and sets',library,cases.library]];
for (const [label,sols,suite] of exercises) for (const [index,source] of sols.entries()){
 for(const [input,expected] of suite){
  const r=await runJava(source,input);
  assert.equal(r.status,'ok',label+': '+r.stderr);
  assert.ok(compareOutput(r.stdout,expected),label+' / '+(index+1)+' / '+JSON.stringify(input));
 }
 console.log(label+' / solution '+(index+1)+' passed '+suite.length+' cases');
}
assert.equal(compareOutput('OK\r\n1\r\n','OK\n1\n'),true);
assert.equal(compareOutput('OK\n1\n\n','OK\n1\n'),false);
