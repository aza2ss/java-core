// Private Java grading harnesses. No harness or hidden input is an HTTP asset.
export const targetedContracts = {
  "tp-courier-base": {
    "id": "courier-inheritance",
    "revision": 1,
    "expected": "CONTRACT_OK",
    "source": "import java.util.*;\nimport java.nio.file.*;\nimport java.io.*;\nimport java.lang.reflect.*;\npublic class CourseContract {\n    public static void main(String[] args) throws Exception {\n        try {\n            if(ExpressDelivery.class.getSuperclass()!=Delivery.class) System.exit(43);\n            ExpressDelivery.class.getDeclaredMethod(\"fee\");\n            for(int n:new int[]{0,17,95}){\n                Delivery standard = new Delivery(n), express = new ExpressDelivery(n);\n                if(standard.fee()!=100+10*n||express.fee()!=175+10*n)System.exit(44);\n            }\n        } catch (NoSuchMethodException missing) { System.exit(43); }\n        System.out.print(\"CONTRACT_OK\");\n    }\n}\n"
  },
  "tp-pass-policy": {
    "id": "pass-policy",
    "revision": 1,
    "expected": "CONTRACT_OK",
    "source": "import java.util.*;\nimport java.nio.file.*;\nimport java.io.*;\nimport java.lang.reflect.*;\npublic class CourseContract {\n    public static void main(String[] args) throws Exception {\n        {\n            if(!Pass.class.isInterface())System.exit(43);\n            Pass unknown = n -> n*7+11;\n            if(Main.cost(unknown,6)!=53||Main.cost(unknown,0)!=11)System.exit(44);\n            if(new DayPass().price(12)!=3600||new MonthlyPass().price(12)!=2000)System.exit(44);\n        }\n        System.out.print(\"CONTRACT_OK\");\n    }\n}\n"
  },
  "tp-booking-composite": {
    "id": "booking-collaboration",
    "revision": 1,
    "expected": "CONTRACT_OK",
    "source": "import java.util.*;\nimport java.nio.file.*;\nimport java.io.*;\nimport java.lang.reflect.*;\npublic class CourseContract {\n    public static void main(String[] args) throws Exception {\n        {\n            if(!Modifier.isAbstract(Rate.class.getModifiers())||Rate.class.isAssignableFrom(Booking.class))System.exit(43);\n            Rate r=new Rate(){int price(int n){return 20+n*2;}};\n            Booking one=new Booking(r), two=new Booking(new FixedRate());\n            if(one.total(3)!=26||two.total(3)!=270||one.total(8)!=36)System.exit(44);\n        }\n        System.out.print(\"CONTRACT_OK\");\n    }\n}\n"
  },
  "tp-key-contract": {
    "id": "subscriber-key",
    "revision": 1,
    "expected": "CONTRACT_OK",
    "source": "import java.util.*;\nimport java.nio.file.*;\nimport java.io.*;\nimport java.lang.reflect.*;\npublic class CourseContract {\n    public static void main(String[] args) throws Exception {\n        try {\n            SubscriberKey.class.getDeclaredMethod(\"equals\",Object.class);\n            SubscriberKey.class.getDeclaredMethod(\"hashCode\");\n            SubscriberKey.class.getDeclaredMethod(\"toString\");\n            var a=new SubscriberKey(-71);var b=new SubscriberKey(-71);var c=new SubscriberKey(71);\n            if(!a.equals(b)||!b.equals(a)||a.hashCode()!=b.hashCode()||a.equals(null)||a.equals(-71)||a.equals(c)\n              ||!new HashSet<>(List.of(a)).contains(b)||!a.toString().equals(\"Key#-71\"))System.exit(44);\n        } catch (NoSuchMethodException missing) { System.exit(43); }\n        System.out.print(\"CONTRACT_OK\");\n    }\n}\n"
  },
  "tp-domain-debit": {
    "id": "debit-checked",
    "revision": 1,
    "expected": "CONTRACT_OK",
    "source": "import java.util.*;\nimport java.nio.file.*;\nimport java.io.*;\nimport java.lang.reflect.*;\npublic class CourseContract {\n    public static void main(String[] args) throws Exception {\n        try {\n            if(!Exception.class.isAssignableFrom(DebitDenied.class)||RuntimeException.class.isAssignableFrom(DebitDenied.class)\n             ||!Arrays.asList(DebitAccount.class.getDeclaredMethod(\"debit\",long.class).getExceptionTypes()).contains(DebitDenied.class))System.exit(43);\n            DebitAccount a=new DebitAccount(13),b=new DebitAccount(30);\n            a.debit(11);\n            for(long n:new long[]{-3,0,3}) {\n                try { a.debit(n); System.exit(44); } catch(DebitDenied e) {}\n                if(a.balance()!=2||b.balance()!=30)System.exit(44);\n            }\n            a.debit(2);\n            if(a.balance()!=0)System.exit(44);\n        } catch (NoSuchMethodException missing) { System.exit(43); }\n        System.out.print(\"CONTRACT_OK\");\n    }\n}\n"
  },
  "tp-close-ledger": {
    "id": "resource-close",
    "revision": 1,
    "expected": "CONTRACT_OK",
    "source": "import java.util.*;\nimport java.nio.file.*;\nimport java.io.*;\nimport java.lang.reflect.*;\npublic class CourseContract {\n    public static void main(String[] args) throws Exception {\n        {\n            if(!AutoCloseable.class.isAssignableFrom(JournalSlot.class))System.exit(43);\n            var log=new StringBuilder();\n            var a=new JournalSlot(\"tea\",log);var b=new JournalSlot(\"tea\",log);\n            a.close();a.close();b.close();\n            if(!log.toString().equals(\"teatea\"))System.exit(44);\n        }\n        System.out.print(\"CONTRACT_OK\");\n    }\n}\n"
  },
  "tp-generic-slot": {
    "id": "generic-slot",
    "revision": 1,
    "expected": "CONTRACT_OK",
    "source": "import java.util.*;\nimport java.nio.file.*;\nimport java.io.*;\nimport java.lang.reflect.*;\npublic class CourseContract {\n    public static void main(String[] args) throws Exception {\n        try {\n            var vars=Slot.class.getTypeParameters();\n            if(vars.length!=1||!Slot.class.getDeclaredMethod(\"get\").getGenericReturnType().equals(vars[0])\n             ||!Slot.class.getDeclaredMethod(\"put\",Object.class).getGenericParameterTypes()[0].equals(vars[0]))System.exit(43);\n            Slot<Long> a=new Slot<>();Slot<Character> b=new Slot<>();\n            if(a.get()!=null||b.get()!=null)System.exit(44);\n            a.put(620L);b.put('K');a.put(-83L);\n            if(a.get()!=-83L||b.get()!='K')System.exit(44);\n        } catch (NoSuchMethodException missing) { System.exit(43); }\n        System.out.print(\"CONTRACT_OK\");\n    }\n}\n"
  },
  "tp-file-roundtrip": {
    "id": "file-roundtrip",
    "revision": 1,
    "expected": "CONTRACT_OK",
    "source": "import java.util.*;\nimport java.nio.file.*;\nimport java.io.*;\nimport java.lang.reflect.*;\npublic class CourseContract {\n    public static void main(String[] args) throws Exception {\n        {\n            Path p=Path.of(\"notes-contract.txt\");\n            Main.save(p,List.of(\"naïve\",\"\",\"  spaced  \"));\n            if(!Files.readAllLines(p).equals(List.of(\"naïve\",\"\",\"  spaced  \")))System.exit(44);\n            Files.write(p,List.of(\"Жол\",\"\"));\n            if(!Main.load(p).equals(List.of(\"Жол\",\"\")))System.exit(44);\n            Main.save(p,List.of());\n            if(!Files.readAllLines(p).isEmpty())System.exit(44);\n        }\n        System.out.print(\"CONTRACT_OK\");\n    }\n}\n"
  },
  "tp-test-cases": {
    "id": "clamp-check",
    "revision": 1,
    "expected": "CONTRACT_OK",
    "source": "import java.util.*;\nimport java.nio.file.*;\nimport java.io.*;\nimport java.lang.reflect.*;\npublic class CourseContract {\n    public static void main(String[] args) throws Exception {\n        {\n            int[][] rows={{-4,-3,3,-3},{-3,-3,3,-3},{-2,-3,3,-2},{3,-3,3,3},{4,-3,3,3},{0,2,2,2},{Integer.MAX_VALUE,Integer.MIN_VALUE,0,0}};\n            for(int[] r:rows)if(Main.clamp(r[0],r[1],r[2])!=r[3])System.exit(44);\n        }\n        System.out.print(\"CONTRACT_OK\");\n    }\n}\n"
  },
};
