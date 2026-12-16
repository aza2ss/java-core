import assert from 'node:assert/strict';
import {modules} from '../course.mjs';
const base='http://127.0.0.1:'+(process.env.PORT||4173);
async function api(path,body){
 const r=await fetch(base+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({input:'',...body})});
 return r.json();
}
const java=(s)=>'import java.util.*; public class Main {public static void main(String[] a){'+s+'}}';
const cases=[
 ['loop','/api/check',{task:'flow-b',code:java('int n=new Scanner(System.in).nextInt();int s=0;for(int i=2;i<=n;i+=2)s+=i;System.out.println(s);')},'passed'],
 ['formula','/api/check',{task:'flow-b',code:java('int k=new Scanner(System.in).nextInt()/2;System.out.println(k*(k+1));')},'passed'],
 ['bad answer','/api/check',{task:'methods-b',code:java('Scanner s=new Scanner(System.in);s.nextInt();System.out.println(s.nextInt());')},'incorrect'],
 ['compile error','/api/run',{code:'public class Main { nope }'},'compile_error'],
 ['runtime error','/api/run',{code:java('throw new IllegalArgumentException();')},'runtime_error'],
 ['time limit','/api/run',{code:java('while(true){}')},'timeout']
];
for(const [name,path,req,expected] of cases){const r=await api(path,req);assert.equal(r.status,expected,name+': '+JSON.stringify(r));console.log('OK',name);}
const expected=[
 ['Java','4'],['1\n2\n3','3'],['7','5'],['2','true'],['5','3'],['1','ERROR']
];
for(const [i,m] of modules.entries())if(m.example){for(const [idx,code] of [m.example,m.simpleExample].entries()){const r=await api('/api/run',{code,input:m.id==='start'&&idx===1?'Java\n':''});assert.equal(r.status,'ok',m.id);assert.equal(r.stdout.trim(),expected[i][idx],m.id);console.log('OK lesson sample',m.id,idx);}}
const r=await fetch(base+'/cases.mjs');assert.equal(r.status,404);console.log('OK grading fixtures are not served');
