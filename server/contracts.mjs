// Private Java harnesses. Only server-selected source is passed to the runner.
const expected = 'CONTRACT_OK';
export const contracts = {
  'methods-a': {
    id: 'method-add', expected,
    source: `import java.lang.reflect.Modifier;
public final class CourseContract {
    public static void main(String[] args) throws Exception {
        java.lang.reflect.Method method;
        try {
            method = Main.class.getDeclaredMethod("add", int.class, int.class);
        } catch (NoSuchMethodException missing) {
            System.exit(43);
            return;
        }
        if (method.getReturnType() != int.class || !Modifier.isStatic(method.getModifiers())) {
            System.exit(43);
        }
        if (Main.add(-13, -8) != -21 || Main.add(47, -26) != 21
                || Main.add(0, 29) != 29 || Main.add(101, -101) != 0
                || Main.add(-34, 49) != 15) {
            System.exit(44);
        }
        System.out.println("${expected}");
    }
}`
  },
  'oop-a': {
    id: 'counter', expected,
    source: `import java.lang.reflect.Modifier;
public final class CourseContract {
    public static void main(String[] args) throws Exception {
        java.lang.reflect.Method increment;
        java.lang.reflect.Method value;
        try {
            Counter.class.getDeclaredConstructor();
            increment = Counter.class.getDeclaredMethod("increment");
            value = Counter.class.getDeclaredMethod("getValue");
        } catch (NoSuchMethodException missing) {
            System.exit(43);
            return;
        }
        if (increment.getReturnType() != void.class || value.getReturnType() != int.class
                || Modifier.isStatic(increment.getModifiers()) || Modifier.isStatic(value.getModifiers())) {
            System.exit(43);
        }
        Counter first = new Counter();
        Counter second = new Counter();
        if (first.getValue() != 0 || second.getValue() != 0) System.exit(44);
        first.increment();
        if (first.getValue() != 1 || second.getValue() != 0) System.exit(44);
        for (int i = 0; i < 5; i++) second.increment();
        if (second.getValue() != 5 || first.getValue() != 1) System.exit(44);
        first.increment();
        if (first.getValue() != 2 || second.getValue() != 5) System.exit(44);
        if (new Counter().getValue() != 0) System.exit(44);
        System.out.println("${expected}");
    }
}`
  }
};

function typed(id, declarations, behavior) {
  return {id,revision:2,expected,source:`import java.lang.reflect.Modifier;
public final class CourseContract {
    static void needs(Class<?> owner, String name, Class<?> returns, boolean isStatic, Class<?>... args)
            throws NoSuchMethodException {
        var method = owner.getDeclaredMethod(name, args);
        if (method.getReturnType() != returns || Modifier.isStatic(method.getModifiers()) != isStatic) {
            System.exit(43);
        }
    }
    static void expect(boolean condition) {
        if (!condition) System.exit(44);
    }
    public static void main(String[] args) throws Exception {
        try {
            ${declarations}
        } catch (NoSuchMethodException missing) {
            System.exit(43);
            return;
        }
        ${behavior}
        System.out.println("${expected}");
    }
}`};
}

Object.assign(contracts,{
  'graded-exam-credit':typed('account-transfer',`
    Account.class.getDeclaredConstructor(int.class);
    needs(Account.class, "getBalance", int.class, false);
    needs(Account.class, "transferTo", boolean.class, false, Account.class, int.class);
`,`
    Account a = new Account(700013);
    Account b = new Account(109);
    Account c = new Account(0);
    expect(a.getBalance()==700013 && b.getBalance()==109 && c.getBalance()==0);
    expect(!c.transferTo(b, 1) && c.getBalance()==0 && b.getBalance()==109);
    expect(a.transferTo(b, 713) && a.getBalance()==699300 && b.getBalance()==822 && c.getBalance()==0);
    expect(!b.transferTo(a, 823) && a.getBalance()==699300 && b.getBalance()==822);
    expect(!b.transferTo(a, 0) && a.getBalance()==699300 && b.getBalance()==822);
    expect(!a.transferTo(c, -11) && a.getBalance()==699300 && c.getBalance()==0);
    expect(b.transferTo(c, 822) && b.getBalance()==0 && c.getBalance()==822);
    expect(c.transferTo(a, 822) && c.getBalance()==0 && a.getBalance()==700122);
    Account d = new Account(1000000);
    Account e = new Account(1000000);
    expect(e.transferTo(d,1000000) && d.getBalance()==2000000 && e.getBalance()==0);
    expect(a.getBalance()==700122 && b.getBalance()==0 && c.getBalance()==0);
`),
  'methods-b':typed('max-of-three',`
    needs(Main.class,"maxOfThree",int.class,true,int.class,int.class,int.class);
`,`
    expect(Main.maxOfThree(19,-6,3)==19);
    expect(Main.maxOfThree(-6,-2,-3)==-2);
    expect(Main.maxOfThree(-1000,0,1000)==1000);
    expect(Main.maxOfThree(53,53,-53)==53);
    expect(Main.maxOfThree(-8,-8,-8)==-8);
`),
  'arrays-b':typed('int-array-sum',`
    needs(Main.class,"sum",int.class,true,int[].class);
`,`
    expect(Main.sum(new int[]{})==0);
    expect(Main.sum(new int[]{-19})==-19);
    expect(Main.sum(new int[]{1000,-800,-200,19})==19);
    int[] bounds = new int[100];
    java.util.Arrays.fill(bounds,-1000);
    expect(Main.sum(bounds)==-100000);
`),
  'oop-b':typed('account-deposit',`
    Account.class.getDeclaredConstructor();
    needs(Account.class,"deposit",void.class,false,int.class);
    needs(Account.class,"getBalance",int.class,false);
`,`
    Account a = new Account();
    Account b = new Account();
    expect(a.getBalance()==0 && b.getBalance()==0);
    a.deposit(-17);
    b.deposit(0);
    expect(a.getBalance()==0 && b.getBalance()==0);
    a.deposit(1000);
    b.deposit(313);
    a.deposit(17);
    a.deposit(-1);
    expect(a.getBalance()==1017 && b.getBalance()==313);
    expect(new Account().getBalance()==0);
`),
  'oop-workshop-delivery-policy':typed('delivery-policy',`
    if (!Delivery.class.isInterface()) System.exit(43);
    needs(Delivery.class,"cost",int.class,false,int.class);
    needs(Main.class,"pickup",Delivery.class,true);
    needs(Main.class,"courier",Delivery.class,true);
`,`
    Delivery pickup=Main.pickup();
    Delivery courier=Main.courier();
    expect(pickup!=null && courier!=null);
    expect(pickup.cost(0)==0 && courier.cost(0)==500);
    expect(pickup.cost(13)==0 && courier.cost(13)==1150);
    expect(courier.cost(30)==2000 && pickup.cost(30)==0);
`),
  'graded-oop-lockers':typed('locker',`
    Locker.class.getDeclaredConstructor();
    needs(Locker.class,"lock",boolean.class,false);
    needs(Locker.class,"open",boolean.class,false);
    needs(Locker.class,"isLocked",boolean.class,false);
`,`
    Locker a=new Locker();
    Locker b=new Locker();
    expect(!a.isLocked() && !b.isLocked());
    expect(!a.open() && a.lock() && a.isLocked() && !b.isLocked());
    expect(!a.lock() && b.lock() && b.isLocked());
    expect(a.open() && !a.isLocked() && b.isLocked());
    expect(!a.open() && b.open() && !b.isLocked());
    expect(a.lock() && !new Locker().isLocked());
`),
  'library':typed('library',`
    Library.class.getDeclaredConstructor();
    needs(Library.class,"add",boolean.class,false,String.class);
    needs(Library.class,"borrow",boolean.class,false,String.class);
    needs(Library.class,"giveBack",boolean.class,false,String.class);
    needs(Library.class,"countAvailable",int.class,false);
`,`
    Library a=new Library();
    Library b=new Library();
    expect(a.countAvailable()==0 && !a.borrow("a14") && !a.giveBack("a14"));
    expect(a.add("a14") && a.add("b23") && a.countAvailable()==2);
    expect(!a.giveBack("a14") && a.borrow("a14") && a.countAvailable()==1);
    expect(!a.borrow("a14") && !a.add("a14") && a.countAvailable()==1);
    expect(a.giveBack("a14") && !a.giveBack("a14") && a.countAvailable()==2);
    expect(b.countAvailable()==0 && b.add("a14") && b.borrow("a14"));
    expect(b.countAvailable()==0 && a.countAvailable()==2 && a.borrow("b23") && a.countAvailable()==1);
`)
});
