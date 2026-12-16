import { readingFoundations } from './reading-foundations.mjs';
import { readingObjects } from './reading-objects.mjs';
export const readingByModule = { ...readingFoundations, ...readingObjects };


const oopPrograms = [`
public class Main {
    static class Lamp {
        private boolean on;
        void turnOn() { on = true; }
        boolean isOn() { return on; }
    }

    public static void main(String[] args) {
        Lamp left = new Lamp();
        Lamp right = new Lamp();
        left.turnOn();
        System.out.println(left.isOn());
        System.out.println(right.isOn());
        Lamp alias = left;
        alias.turnOn();
        System.out.println(alias == left);
    }
}
`, `
public class Main {
    static class Thermostat {
        private int temperature = 20;

        boolean setTemperature(int next) {
            if (next < 10 || next > 28) {
                return false;
            }
            temperature = next;
            return true;
        }

        int temperature() { return temperature; }
    }

    public static void main(String[] args) {
        Thermostat room = new Thermostat();
        System.out.println(room.setTemperature(28));
        System.out.println(room.setTemperature(29));
        System.out.println(room.temperature());
    }
}
`, `
public class Main {
    interface Delivery {
        int fee(int itemCount);
    }

    static class Pickup implements Delivery {
        @Override public int fee(int itemCount) { return 0; }
    }

    static class Courier implements Delivery {
        @Override public int fee(int itemCount) {
            return 500 + itemCount * 50;
        }
    }

    public static void main(String[] args) {
        Delivery delivery = new Pickup();
        System.out.println(delivery.fee(3));
        delivery = new Courier();
        System.out.println(delivery.fee(3));
    }
}
`];
readingByModule.oop = readingByModule.oop.map((entry, index) => ({
  ...entry,
  code: oopPrograms[index].trim()
}));
