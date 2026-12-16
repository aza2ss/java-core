import test from 'node:test';
import assert from 'node:assert/strict';
import {bankingStages} from '../content/level-0/banking-project.mjs';
import {runJava} from '../runner.mjs';

// A compact protocol oracle, not exposed through the course server. Exercise
// each demo in a fresh account registry in one isolated Java 21 process.
const oracle=`import java.util.*;
import java.nio.file.*;
public class Main {
  static class Wallet {
    long balance;
    List<Long> changes=new ArrayList<>();
    Wallet(long b){balance=b;}
  }
  static void out(Object value){System.out.println(value);}
  static void run(Scanner in,int stage)throws Exception {
    if(stage==1){out("Bank ready");return;}
    long initial=in.nextLong();
    if(stage==2){out(initial);out(in.nextLong());return;}
    if(stage<=4){
      long available=initial+in.nextLong(), amount=in.nextLong();
      if(amount<=0||amount>available)out("INVALID");
      else available-=amount;
      out(available);
      return;
    }
    var wallets=new LinkedHashMap<String,Wallet>();
    wallets.put("A",new Wallet(initial));
    if(stage>=9)wallets.put("B",new Wallet(in.nextLong()));
    Wallet owner=wallets.get("A");
    Path snapshot=Path.of("accounts.txt");
    Files.deleteIfExists(snapshot);
    while(in.hasNext()){
      String command=in.next().toUpperCase(Locale.ROOT);
      switch(command){
        case "4","EXIT" -> {return;}
        case "1","BAL" -> out(owner.balance);
        case "2","DEP","3","WD","PAY" -> {
          boolean fee=command.equals("PAY")&&in.next().equalsIgnoreCase("CASH");
          try{
            long n=Long.parseLong(in.next());
            long change=(command.equals("2")||command.equals("DEP"))?n:-n-(fee?1:0);
            if(n<=0||owner.balance+change<0)out("INVALID");
            else {owner.balance+=change; owner.changes.add(change);}
          }catch(NumberFormatException e){out("INVALID");}
        }
        case "5","HISTORY" -> {
          if(owner.changes.isEmpty())out("EMPTY");
          else owner.changes.forEach(Main::out);
        }
        case "USE" -> {
          Wallet selected=wallets.get(in.next());
          if(selected==null)out("INVALID");
          else owner=selected;
        }
        case "OPEN" -> {
          String id=in.next();
          if(wallets.containsKey(id))out("INVALID");
          else {owner=new Wallet(0); wallets.put(id,owner);}
        }
        case "SAVE" -> {
          List<String> lines=new ArrayList<>();
          wallets.forEach((key,value)->lines.add(key+" "+value.balance));
          Files.write(snapshot,lines);
        }
        case "LOAD" -> {
          if(!Files.exists(snapshot)){out("INVALID");continue;}
          wallets.clear();
          for(String row:Files.readAllLines(snapshot)){
            String[] pair=row.split(" ");
            wallets.put(pair[0],new Wallet(Long.parseLong(pair[1])));
          }
          owner=wallets.get("A");
        }
        default -> out("INVALID");
      }
    }
  }
  public static void main(String[] args)throws Exception{
    Scanner data=new Scanner(System.in);
    while(data.hasNextLine()){
      String[] parts=data.nextLine().split(":",2);
      run(new Scanner(parts[1]),Integer.parseInt(parts[0]));
      out("---");
    }
  }
}`;
test('All public banking examples agree with Java 21 including temporary-file reload',
  {skip:process.env.CHECK_JAVA_CONTRACTS!=='1',timeout:30000},async()=>{
  const demos=bankingStages.flatMap((s,i)=>s.examples.map(e=>({...e,n:i+1})));
  const stdin=demos.map(e=>e.n+':'+e.input.replaceAll('\n',' ')).join('\n');
  const result=await runJava(oracle,stdin);
  assert.equal(result.status,'ok',result.stderr);
  assert.equal(result.stdout,demos.map(e=>e.output+'\n---\n').join(''));
});
