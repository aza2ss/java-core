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
