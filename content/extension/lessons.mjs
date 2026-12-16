// A separate Java 21 path after Level 0. No prerequisites for the database track.
const t = (ru, kk, en) => ({ ru, kk, en });
const literal = value => t(value, value, value);
const api = path => ({
  title: 'Java SE 21 · ' + path.replaceAll('/', '.'),
  url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/' + path + '.html'
});
const jls = (section, title) => ({
  title: 'JLS 21 §' + section + ' · ' + title,
  url: 'https://docs.oracle.com/javase/specs/jls/se21/html/jls-' +
    section.split('.')[0] + '.html#jls-' + section
});

export const extensionLessons = [
  {
    id: 'identity',
    title: t('Один объект или равные значения?', 'Бір нысан ба, әлде тең мәндер ме?', 'Same object or equal values?'),
    goal: t('Предскажи, найдёт ли HashSet билет по его номеру.', 'HashSet билетті нөмірі арқылы таба ма? Алдын ала болжа.', 'Predict whether a HashSet will find a ticket by its number.'),
    sections: [
      {
        title: t('Что именно сравниваем', 'Нені салыстырамыз?', 'What are you comparing?'),
        text: t(
          'Для ссылок == проверяет, указывают ли они на один объект (или обе равны null). Метод equals у Object работает так же, пока класс его не переопределит. У нас два распечатанных билета с одним номером дают право на одно место. Поэтому Ticket сравнивает номера, а не ссылки.',
          'Сілтемелер үшін == екеуі бір нысанды көрсететінін немесе екеуі де null екенін тексереді. Класс equals әдісін қайта анықтамаса, Object те солай салыстырады. Нөмірі бірдей екі билет бір орынға ғана жарайды. Сондықтан Ticket сілтемелерді емес, нөмірлерді салыстырады.',
          'For references, == checks whether both point to one object or both are null. Object.equals does the same unless overridden. Two printouts of the same ticket admit one person, so Ticket compares numbers, not references.'
        )
      },
      {
        title: t('Как множество ищет билет', 'Жиын билетті қалай іздейді?', 'How the set finds a ticket'),
        text: t(
          'Хеш помогает сузить поиск, а equals проверяет совпадение. У равных объектов хеши обязаны совпадать. Обратное неверно: разные билеты могут иметь одинаковый хеш. Поле number сделано final: если изменить ключ после добавления, поиск может пойти не туда.',
          'Хеш іздеу аясын тарылтады, ал equals сәйкестікті тексереді. Тең нысандардың хештері бірдей болуы шарт, бірақ хештері бірдей екі билет әртүрлі болуы мүмкін. number өрісін final деп белгіледік: жиынға қосылған кілт өзгерсе, іздеу қате жерден басталуы мүмкін.',
          'A hash narrows the search; equals checks a match. Equal objects must have equal hashes. The reverse is false: distinct tickets may share a hash. The number field is final because changing a stored key could send a lookup to the wrong place.'
        )
      }
    ],
    code: `import java.util.HashSet;

public class Main {
    static final class Ticket {
        private final int number;
        Ticket(int number) { this.number = number; }

        @Override public boolean equals(Object other) {
            return other instanceof Ticket t && number == t.number;
        }

        @Override public int hashCode() {
            return Integer.hashCode(number);
        }
    }

    public static void main(String[] args) {
        Ticket first = new Ticket(7);
        Ticket copy = new Ticket(7);
        var used = new HashSet<Ticket>();
        used.add(first);
        System.out.println(first == copy);
        System.out.println(first.equals(copy));
        System.out.println(used.add(copy));
        System.out.println(used.size());
    }
}`,
    exampleOutput: 'false\ntrue\nfalse\n1',
    practice: t(
      'Теперь у билета есть ещё и ряд. Напиши класс заново: места 2:7, 3:7, 2:7 должны дать два уникальных билета. Удали 2:7 новым объектом и проверь, что остался 3:7.',
      'Билетке қатарды қосып, класты қайта жаз. 2:7, 3:7, 2:7 орындарынан екі бөлек билет шығуы тиіс. Жаңа нысанмен 2:7 билетін өшіріп, 3:7 қалғанын тексер.',
      'Add a row and rewrite the class. Seats 2:7, 3:7, 2:7 must produce two distinct tickets. Remove 2:7 with a new object and check that 3:7 remains.'
    ),
    question: {
      prompt: t('Если hashCode всегда возвращает 0, сколько разных номеров 7 и 8 сохранит HashSet?', 'hashCode үнемі 0 қайтарса, HashSet 7 және 8 нөмірлерінің қаншасын сақтайды?', 'If hashCode always returns 0, how many distinct tickets will a HashSet keep for numbers 7 and 8?'),
      options: [literal('0'), literal('1'), literal('2'), t('Ошибка компиляции', 'Компиляция қатесі', 'Compilation error')],
      answer: 2,
      why: t('Совпадение хешей не делает билеты равными. equals различит номера, хотя поиск может замедлиться.', 'Бірдей хеш билеттерді тең етпейді. equals нөмірлерді ажыратады, бірақ іздеу баяулауы мүмкін.', 'A collision does not make tickets equal. equals distinguishes the numbers, although lookup may slow down.')
    },
    sources: [api('java/lang/Object'), api('java/util/HashSet'), jls('15.21.3', 'Reference Equality Operators')]
  },
  {
    id: 'dispatch',
    title: t('Наследование и выбор метода', 'Мұрагерлік және әдісті таңдау', 'Inheritance and method dispatch'),
    goal: t('Различай перегрузку и переопределение на одном вызове.', 'Бір шақырудан әдісті асыра жүктеу мен қайта анықтаудың айырмасын көр.', 'Distinguish overloading from overriding in one call.'),
    sections: [
      {
        title: t('Сначала компилятор', 'Алдымен компилятор', 'First, the compiler'),
        text: t(
          'Перегрузка означает несколько методов с одним именем и разными списками параметров. Компилятор выбирает подходящую сигнатуру по типам выражений. У переменной p объявлен тип Parcel, поэтому для print(p) выбран print(Parcel), хотя справа от new написано Express.',
          'Асыра жүктелген әдістердің аты бір, параметрлер тізімі әртүрлі. Компилятор өрнек типіне сай сигнатураны таңдайды. p айнымалысы Parcel типімен жарияланған. Сондықтан new арқылы Express жасалса да, print(p) үшін print(Parcel) таңдалады.',
          'Overloads have the same name and different parameter lists. The compiler selects a signature using expression types. The variable p is declared as Parcel, so print(p) selects print(Parcel), even though new created an Express.'
        )
      },
      {
        title: t('Затем выполняется программа', 'Содан соң бағдарлама орындалады', 'Then the program runs'),
        text: t(
          'Внутри print вызывается метод экземпляра fee(). Express унаследовал Parcel и переопределил этот метод. При запуске выбор реализации зависит от реального объекта, поэтому стоимость равна 900. Аннотация @Override помогает поймать опечатку: компилятор проверит, что такой метод у предка есть.',
          'print ішінде нысанның fee() әдісі шақырылады. Express класы Parcel класынан мұра алып, осы әдісті қайта анықтады. Орындалу кезінде нақты нысанның әдісі таңдалып, баға 900 болады. @Override қате жазылған әдіс атауын табуға көмектеседі: компилятор оның ата-анада барын тексереді.',
          'Inside print, fee() is an instance method. Express extends Parcel and overrides fee(). At runtime the actual object determines which implementation runs, so the fee is 900. With @Override the compiler catches a misspelt method name instead of accepting an unrelated method.'
        )
      }
    ],
    code: `public class Main {
    static class Parcel {
        int fee() { return 500; }
    }
    static class Express extends Parcel {
        @Override int fee() { return 900; }
    }
    static void print(Parcel p) {
        System.out.println("parcel " + p.fee());
    }
    static void print(Express p) {
        System.out.println("express " + p.fee());
    }
    public static void main(String[] args) {
        Parcel p = new Express();
        print(p);
        print(new Express());
    }
}`,
    exampleOutput: 'parcel 900\nexpress 900',
    practice: t(
      'Добавь Pickup с нулевой стоимостью и посчитай сумму для Parcel, Express и Pickup в одном цикле без instanceof. Ожидается 1400. Как изменится первая строка примера, если объявить p как var?',
      'Бағасы нөл болатын Pickup класын қос. Parcel, Express, Pickup құнын instanceof қолданбай бір циклде есепте. Нәтиже 1400 болсын. p айнымалысын var арқылы жарияласаң, бірінші жол қалай өзгереді?',
      'Add a free Pickup and total Parcel, Express and Pickup in one loop without instanceof. Expect 1400. How does the first line change if p is declared with var?'
    ),
    question: {
      prompt: t('Что выведет print(p), если убрать только переопределение fee() в Express?', 'Тек Express ішіндегі fee() әдісін алып тастасаң, print(p) не шығарады?', 'What will print(p) print if only the override of fee() in Express is removed?'),
      options: [literal('parcel 500'), literal('express 500'), literal('parcel 900'), literal('express 900')],
      answer: 0,
      why: t('Тип переменной остался Parcel. Теперь Express наследует реализацию fee() с ценой 500.', 'Айнымалының типі Parcel болып қалды. Енді Express бағасы 500 болатын fee() әдісін мұраға алады.', 'The variable type is still Parcel. Express now inherits the fee() implementation that returns 500.')
    },
    sources: [jls('8.4.8', 'Inheritance, Overriding, and Hiding'), jls('15.12', 'Method Invocation Expressions')]
  },
  {
    id: 'composition',
    title: t('Интерфейсы и композиция', 'Интерфейстер және композиция', 'Interfaces and composition'),
    goal: t('Меняй способ расчёта скидки, не меняя кассу.', 'Кассаны өзгертпей, жеңілдікті есептеу тәсілін ауыстыр.', 'Swap discount rules without rewriting checkout.'),
    sections: [
      {
        title: t('Договор важнее формулы', 'Есептеу шарты', 'Define the contract'),
        text: t(
          'Интерфейс Discount задаёт операцию, а не конкретную скидку. Уточним договор: входом служит неотрицательная цена в тенге, выходом служит сумма скидки от нуля до цены. Касса сама вычитает её. Если вернуть итоговую цену вместо скидки, типы совпадут, но расчёт будет неверным.',
          'Discount интерфейсі нақты жеңілдікті емес, амалды белгілейді. Кіріс мәні теңгемен берілген теріс емес баға. Нәтиже нөлден бағаға дейінгі жеңілдік сомасы. Оны касса шегереді. Жеңілдік орнына соңғы бағаны қайтарсаң, тип дұрыс болса да, есеп қате шығады.',
          'Discount declares an operation, not a particular discount. Its input is a nonnegative price in tenge; its result is the amount to deduct, between zero and the price. Checkout performs the subtraction. Returning the final price would type-check but break the calculation.'
        )
      },
      {
        title: t('Кому поручить расчёт', 'Есепті кім орындайды?', 'Delegate the calculation'),
        text: t(
          'Касса не является скидкой, поэтому ей не нужно наследовать скидку. При композиции Checkout хранит ссылку на объект Discount и поручает ему расчёт. Конструктор принимает любую реализацию. Для суммы 81 купон ограничен ценой, а десятая часть округляется вниз при делении целых.',
          'Касса жеңілдік емес, сондықтан оған жеңілдіктен мұра алудың қажеті жоқ. Композицияда Checkout ішінде Discount нысанына сілтеме сақталады. Конструктор оның кез келген іске асырылуын қабылдайды. Баға 81 болса, купон 81-ден аспайды, ал оннан бірі бүтін бөлу нәтижесінде 8 болады.',
          'A checkout is not a discount, so it should not extend one. In composition, Checkout holds a reference to a Discount and delegates the calculation. Its constructor accepts any implementation. For 81, the coupon is capped at 81 and integer division rounds one tenth down to 8.'
        )
      }
    ],
    code: `public class Main {
    interface Discount {
        int amount(int price);
    }
    static class Coupon implements Discount {
        @Override public int amount(int price) {
            return Math.min(100, price);
        }
    }
    static class Tenth implements Discount {
        @Override public int amount(int price) { return price / 10; }
    }
    static class Checkout {
        private final Discount rule;
        Checkout(Discount rule) { this.rule = rule; }
        int due(int price) { return price - rule.amount(price); }
    }
    public static void main(String[] args) {
        System.out.println(new Checkout(new Coupon()).due(81));
        System.out.println(new Checkout(new Tenth()).due(81));
    }
}`,
    exampleOutput: '0\n73',
    practice: t(
      'Реализуй скидку 200 при покупке от 1000 включительно. Не меняй Checkout. Проверь итоговые суммы для 0, 999, 1000 и 1001: 0, 999, 800, 801.',
      '1000 теңгеден бастап 200 теңге жеңілдік беретін класс жаз. Checkout өзгермесін. 0, 999, 1000, 1001 үшін соңғы баға 0, 999, 800, 801 болсын.',
      'Implement a 200 discount for purchases of at least 1000 without changing Checkout. For 0, 999, 1000 and 1001 expect 0, 999, 800 and 801.'
    ),
    question: {
      prompt: t('Что должен вернуть amount(500) для скидки 20%?', '20% жеңілдік үшін amount(500) не қайтарады?', 'What should amount(500) return for 20% off?'),
      options: [literal('20'), literal('400'), literal('500'), literal('100')],
      answer: 3,
      why: t('Метод возвращает размер скидки, то есть 100. Итог 400 вычисляет due.', 'Әдіс жеңілдік сомасын, яғни 100 қайтарады. Соңғы 400 теңгені due есептейді.', 'The method returns the deduction, 100. The due method computes the final 400.')
    },
    sources: [jls('9.1', 'Interface Declarations'), jls('8.1.5', 'Superinterfaces')]
  },
  {
    id: 'records',
    title: t('enum и record: состояние заказа', 'enum және record: тапсырыс күйі', 'Order state with enum and record'),
    goal: t('Отдели набор допустимых статусов от данных заказа.', 'Тапсырыс деректерін рұқсат етілген күйлерден ажырат.', 'Separate allowed statuses from order data.'),
    sections: [
      {
        title: t('Когда вариантов немного', 'Нұсқалар шектеулі болса', 'A finite set of choices'),
        text: t(
          'enum перечисляет допустимые константы. Вместо строки с возможной опечаткой передаём Status.PAID. В выражении switch указаны все варианты без default: при добавлении нового статуса компилятор потребует пересмотреть этот код. Ссылку null всё ещё нужно исключить отдельно.',
          'enum рұқсат етілген тұрақтыларды тізеді. Қате жазылуы мүмкін мәтін орнына Status.PAID береміз. switch өрнегінде default жоқ, барлық күй көрсетілген. Күй қосылса, компилятор өрнекті толықтыруды талап етеді. null мәнін бөлек тексеру керек.',
          'An enum lists the allowed constants. Use Status.PAID instead of an easily misspelt string. The switch expression covers every constant without a default, so adding another status forces a compiler check. We still need to reject a null reference separately.'
        )
      },
      {
        title: t('Что гарантирует запись', 'Жазба нені қамтамасыз етеді?', 'What a record guarantees'),
        text: t(
          'У record автоматически появляются методы доступа, equals и hashCode по компонентам. В компактном конструкторе можно проверить параметры до присваивания полям. Ссылки в полях заменить нельзя, но содержимое изменяемого списка можно поменять. List.copyOf сохраняет неизменяемый снимок списка, не копируя сами элементы.',
          'record компоненттер үшін оқу әдістерін, equals пен hashCode әдістерін автоматты түрде алады. Ықшам конструктор параметрлерді өрістерге жазбай тұрып тексереді. Өрістегі сілтеме тұрақты болғанмен, тізімнің ішін өзгертуге болады. List.copyOf элементтерді терең көшірмей, өзгермейтін тізім жасайды.',
          'A record gets accessors, equals and hashCode based on its components. A compact constructor checks parameters before field assignment. Final references do not freeze a mutable list. List.copyOf takes an unmodifiable snapshot of the list, not a deep copy of its elements.'
        )
      }
    ],
    code: `import java.util.*;

public class Main {
    enum Status { NEW, PAID, SENT }

    record Order(Status status, List<String> items) {
        Order {
            Objects.requireNonNull(status);
            items = List.copyOf(items);
        }

        String action() {
            return switch (status) {
                case NEW -> "pay";
                case PAID -> "ship";
                case SENT -> "track";
            };
        }
    }

    public static void main(String[] args) {
        var cart = new ArrayList<>(List.of("tea"));
        var order = new Order(Status.PAID, cart);
        cart.add("milk");
        System.out.println(order.items());
        System.out.println(order.action());
    }
}`,
    exampleOutput: '[tea]\nship',
    practice: t(
      'Добавь статус CANCELLED с действием refund. Запрети создавать заказ без товаров через IllegalArgumentException. Проверь пустой список и отменённый заказ из одного товара.',
      'CANCELLED күйін және refund әрекетін қос. Тауарсыз тапсырысқа IllegalArgumentException таста. Бос тізімді және бір тауары бар тоқтатылған тапсырысты тексер.',
      'Add CANCELLED with action refund. Reject an order with no items using IllegalArgumentException. Test an empty list and a cancelled order with one item.'
    ),
    question: {
      prompt: t('Что напечатает order.items(), если убрать строку с List.copyOf?', 'List.copyOf жолын алып тастасаң, order.items() не шығарады?', 'What will order.items() print if you remove the List.copyOf line?'),
      options: [literal('[tea]'), literal('[tea, milk]'), literal('[]'), literal('null')],
      answer: 1,
      why: t('Без копии cart и поле записи ссылаются на один изменяемый список.', 'Көшірмесіз cart пен жазба өрісі бір өзгермелі тізімді көрсетеді.', 'Without the copy, cart and the record field reference the same mutable list.')
    },
    sources: [jls('8.9', 'Enum Classes'), jls('8.10', 'Record Classes'), api('java/util/List')]
  },
  {
    id: 'generics',
    title: t('Обобщения: откуда читать и куда писать', 'Жалпылау: қайдан оқып, қайда жазамыз?', 'Generics: producers and consumers'),
    goal: t('Спроектируй метод для переноса целых чисел в список чисел.', 'Бүтін сандарды сандар тізіміне көшіретін әдіс құрастыр.', 'Design a method to copy integers into a list of numbers.'),
    sections: [
      {
        title: t('Почему типы списков инвариантны', 'Тізім типтері неге инвариантты?', 'Why list types are invariant'),
        text: t(
          'Integer является подтипом Number, но List<Integer> не является подтипом List<Number>. Иначе через вторую ссылку можно было бы положить 1.5 в список целых. Параметр типа T связывает типы в сигнатуре, а не заставляет все аргументы иметь один и тот же класс.',
          'Integer типі Number типіне жатады, бірақ List<Integer> типі List<Number> ішкі типі емес. Әйтпесе екінші сілтеме арқылы бүтін сандар тізіміне 1.5 қосуға болар еді. T параметрі сигнатурадағы типтерді байланыстырады, аргументтердің бір класс болуын талап етпейді.',
          'Integer is a subtype of Number, but List<Integer> is not a subtype of List<Number>. Otherwise a second reference could insert 1.5 into a list of integers. A type parameter T relates types across a signature without forcing every argument to have the same class.'
        )
      },
      {
        title: t('Правило PECS', 'PECS ережесі', 'The PECS rule'),
        text: t(
          'Источник производит значения: из List<? extends T> безопасно читать T, но нельзя просто добавить произвольное T. Приёмник потребляет значения: в изменяемый List<? super T> можно добавлять T, но при чтении гарантирован лишь Object. Границы задают типы, а не разрешение менять сам список.',
          'Дереккөзден, яғни List<? extends T> тізімінен T оқуға болады, бірақ кез келген T қоса алмайсың. Қабылдаушы өзгермелі List<? super T> тізіміне T қосуға болады, ал оқығанда тек Object типіне кепілдік бар. Шектер тізімді өзгерту құқығын емес, типтерді анықтайды.',
          'A producer supplies values: read T from List<? extends T>, but do not add an arbitrary T. A consumer receives values: add T to a mutable List<? super T>, but reads guarantee only Object. Type bounds do not grant permission to mutate the list itself.'
        )
      }
    ],
    code: `import java.util.*;

public class Main {
    static <T> void append(List<? extends T> from, List<? super T> to) {
        for (T item : from) {
            to.add(item);
        }
    }

    public static void main(String[] args) {
        List<Integer> scores = List.of(4, 5);
        List<Number> results = new ArrayList<>();
        results.add(2.5);
        append(scores, results);
        System.out.println(results);
    }
}`,
    exampleOutput: '[2.5, 4, 5]',
    practice: t(
      'Напиши copyFirst с такими же границами. Если источник пуст, верни false без изменений, иначе добавь только первый элемент и верни true. Проверь перенос из List<Integer> в List<Object>.',
      'Осы шектермен copyFirst әдісін жаз. Дереккөз бос болса, ештеңені өзгертпей false қайтар. Әйтпесе бірінші элементті ғана қосып, true қайтар. List<Integer> тізімінен List<Object> тізіміне көшіруді тексер.',
      'Write copyFirst with the same bounds. For an empty source, return false without changes. Otherwise append just the first element and return true. Test List<Integer> to List<Object>.'
    ),
    question: {
      prompt: t('Какая переменная может принять List<Integer> и позволяет вызвать add(3) по типу?', 'Қай айнымалы List<Integer> қабылдап, тип бойынша add(3) шақыруға мүмкіндік береді?', 'Which variable type accepts a List<Integer> and type-checks a call to add(3)?'),
      options: [literal('List<Number>'), literal('List<?>'), literal('List<? super Integer>'), literal('List<? extends Number>')],
      answer: 2,
      why: t('Нижняя граница гарантирует, что Integer подходит. Но для List.of попытка добавления всё равно вызовет UnsupportedOperationException.', 'Төменгі шек Integer жарайтынына кепілдік береді. Бірақ List.of тізіміне қосу кезінде UnsupportedOperationException шығады.', 'The lower bound accepts Integer. Trying to mutate a List.of result would still throw UnsupportedOperationException.')
    },
    sources: [jls('4.5.1', 'Type Arguments of Parameterized Types'), jls('4.10.2', 'Subtyping among Class and Interface Types')]
  },
  {
    id: 'sorting',
    title: t('Comparator и цена операций', 'Comparator және амалдардың құны', 'Comparator and operation costs'),
    goal: t('Составь рейтинг без потери участников с равными баллами.', 'Балл саны бірдей қатысушыларды жоғалтпай рейтинг жаса.', 'Build a ranking without losing players who tie.'),
    sections: [
      {
        title: t('Два критерия вместо вычитания', 'Азайтудың орнына екі өлшем', 'Two keys instead of subtraction'),
        text: t(
          'Comparator возвращает отрицательное число, ноль или положительное число для порядка «раньше, наравне, позже». Вычитание двух int может переполниться. comparingInt сравнивает баллы безопасно. Player::score указывает метод чтения баллов. reversed() меняет их порядок, затем thenComparing разбирает ничьи по имени.',
          'Comparator ретке қарай теріс сан, нөл немесе оң сан қайтарады. Екі int айырмасы рұқсат етілген ауқымнан асып кетуі мүмкін. comparingInt балдарды қауіпсіз салыстырады. Player::score балды оқитын әдісті көрсетеді. reversed() ретті кері аударады, thenComparing тең балл кезінде атты салыстырады.',
          'A Comparator returns a negative number, zero or a positive number for before, tied or after. Subtracting two ints can overflow. comparingInt compares scores safely. Player::score refers to the score accessor. reversed() flips that order; thenComparing breaks ties by name.'
        )
      },
      {
        title: t('Как часто нужен ответ?', 'Жауап қаншалықты жиі керек?', 'How often do you need the answer?'),
        text: t(
          'При n участниках ArrayList.get по индексу занимает O(1), поиск по имени обходом требует до n проверок, то есть O(n). Для частого поиска по уникальному имени HashMap даёт в среднем O(1) при хорошем распределении хешей, но не хранит рейтинг. Чтобы найти только победителя, достаточно одного прохода вместо сортировки.',
          'n қатысушы болса, ArrayList.get индекс бойынша O(1) уақыт алады. Атты тізімнен іздеу үшін n ретке дейін тексереміз, яғни O(n). Хештер жақсы таралса, HashMap бірегей атпен орташа O(1) уақытта табады, бірақ рейтинг ретін сақтамайды. Тек жеңімпаз керек болса, сұрыптамай бір рет өту жеткілікті.',
          'For n players, ArrayList.get by index costs O(1). A name scan may check n entries: O(n). For frequent lookup by unique name, HashMap averages O(1) with well-distributed hashes but does not maintain a ranking. To find just the winner, scan once instead of sorting.'
        )
      }
    ],
    code: `import java.util.*;

public class Main {
    record Player(String name, int score) {}

    public static void main(String[] args) {
        var players = new ArrayList<>(List.of(
            new Player("Zara", 8), new Player("Ali", 8),
            new Player("Dana", 9)
        ));
        var ranking = Comparator.comparingInt(Player::score)
                .reversed().thenComparing(Player::name);
        players.sort(ranking);
        for (Player p : players) {
            System.out.println(p.name() + " " + p.score());
        }
    }
}`,
    exampleOutput: 'Dana 9\nAli 8\nZara 8',
    practice: t(
      'Добавь число попыток. При равных баллах выше тот, у кого меньше попыток, затем сравни имена. Проверь крайние баллы Integer.MIN_VALUE и Integer.MAX_VALUE и ничью по обоим числам.',
      'Әр қатысушыға талпыныс санын қос. Балл тең болса, талпынысы аз ойыншы жоғары тұрсын, содан кейін атын салыстыр. Integer.MIN_VALUE, Integer.MAX_VALUE шектерін және екі сан да тең жағдайды тексер.',
      'Add an attempt count. For a tied score, fewer attempts win, then compare names. Test Integer.MIN_VALUE and Integer.MAX_VALUE scores and a tie on both numbers.'
    ),
    question: {
      prompt: t('Каким станет порядок, если перенести reversed() в самый конец цепочки?', 'reversed() әдісін тізбектің соңына көшірсең, рет қандай болады?', 'What order results if reversed() moves to the very end of the chain?'),
      options: [literal('Dana, Zara, Ali'), literal('Ali, Zara, Dana'), literal('Zara, Ali, Dana'), literal('Dana, Ali, Zara')],
      answer: 0,
      why: t('В конце reversed() разворачивает оба критерия. Баллы по-прежнему убывают, но при равенстве Zara теперь идёт до Ali.', 'Соңындағы reversed() екі өлшемді де кері аударады. Балл кему ретімен қалады, ал тең балда Zara енді Ali алдында тұрады.', 'At the end, reversed() reverses both keys. Scores are still descending, but Zara now precedes Ali on a tie.')
    },
    sources: [api('java/util/Comparator'), api('java/util/ArrayList'), api('java/util/HashMap')]
  },
  {
    id: 'lambdas',
    title: t('Лямбда как правило отбора', 'Лямбда арқылы іріктеу', 'A lambda as a selection rule'),
    goal: t('Вынеси условие из цикла, не копируя сам цикл.', 'Циклді қайталамай, шартты бөлек жаз.', 'Extract a condition without duplicating the loop.'),
    sections: [
      {
        title: t('Какой метод заменяет стрелка?', 'Көрсеткі қай әдісті сипаттайды?', 'What does the arrow implement?'),
        text: t(
          'Лямбда задаёт реализацию единственного абстрактного метода функционального интерфейса. У IntPredicate это boolean test(int value). В записи n -> n >= pass слева параметр, справа выражение типа boolean. Передача правила в count ещё не проверяет числа. Проверка происходит при каждом вызове test.',
          'Лямбда функционалдық интерфейстің жалғыз абстрактілі әдісін іске асырады. IntPredicate үшін ол boolean test(int value). n -> n >= pass жазбасында сол жақта параметр, оң жақта boolean өрнегі тұр. Ережені count әдісіне беру сандарды тексермейді. Тексеру test шақырылғанда орындалады.',
          'A lambda implements the single abstract method of a functional interface. For IntPredicate that is boolean test(int value). In n -> n >= pass, the parameter is on the left and a boolean expression is on the right. Passing the rule to count checks nothing yet. Each call to test checks one number.'
        )
      },
      {
        title: t('Граница и захват переменной', 'Шек және айнымалыны пайдалану', 'Thresholds and captured variables'),
        text: t(
          'Лямбда читает локальную переменную pass из окружающего метода. Такая переменная должна быть final или фактически не меняться после инициализации. Если нужны два порога, создай два правила. Метод and объединяет проверки: вторую он запускает, только если первая прошла.',
          'Лямбда сыртқы әдістегі pass жергілікті айнымалысын оқиды. Ол final болуы немесе бастапқы мәні берілгеннен кейін қайта тағайындалмауы керек. Екі шек қажет болса, екі ереже жаса. and тек бірінші шарт орындалғанда екінші шартты тексереді.',
          'The lambda reads the local variable pass from its enclosing method. It must be final or effectively final: do not reassign it after initialization. For two thresholds, make two rules. The and method combines predicates and runs the second only if the first passes.'
        )
      }
    ],
    code: `import java.util.function.IntPredicate;

public class Main {
    static int count(int[] values, IntPredicate rule) {
        int total = 0;
        for (int n : values) {
            if (rule.test(n)) total++;
        }
        return total;
    }

    public static void main(String[] args) {
        int[] scores = {49, 50, 79, 80, 100};
        int pass = 50;
        IntPredicate passed = n -> n >= pass;
        System.out.println(count(scores, passed));
        System.out.println(count(scores, passed.and(n -> n < 80)));
    }
}`,
    exampleOutput: '4\n2',
    practice: t(
      'Напиши метод between(int low, int high), который возвращает IntPredicate для замкнутого отрезка. Для [50, 80] ожидается 3 оценки. Отдельно проверь отрезок [80, 80] и пустой массив.',
      'Екі шегі де кіретін аралық үшін IntPredicate қайтаратын between(int low, int high) әдісін жаз. [50, 80] аралығына 3 баға кіреді. [80, 80] аралығын және бос массивті жеке тексер.',
      'Write between(int low, int high) returning an inclusive IntPredicate. Expect 3 scores in [50, 80]. Test [80, 80] and an empty array separately.'
    ),
    question: {
      prompt: t('Что будет, если после создания passed написать pass++;?', 'passed жасалғаннан кейін pass++; деп жазсақ не болады?', 'What happens if you insert pass++; after declaring passed?'),
      options: [literal('4, 2'), literal('3, 1'), literal('4, 1'), t('Код не скомпилируется', 'Код компиляциядан өтпейді', 'Compilation fails')],
      answer: 3,
      why: t('Операция ++ присваивает новое значение. Захваченная локальная переменная pass больше не является фактически неизменяемой.', '++ жаңа мән тағайындайды. Лямбда қолданатын pass жергілікті айнымалысы енді өзгермейтін айнымалы емес.', 'Increment reassigns pass. The captured local variable is no longer effectively final.')
    },
    sources: [jls('15.27', 'Lambda Expressions'), api('java/util/function/IntPredicate')]
  },
  {
    id: 'streams',
    title: t('Stream и Optional: когда ответа нет', 'Stream және Optional: нәтиже табылмаса', 'Stream and Optional: no match'),
    goal: t('Найди первый подходящий элемент и обработай пустой результат.', 'Шартқа сай алғашқы элементті тап және бос нәтижені ескер.', 'Find the first match and handle an empty result.'),
    sections: [
      {
        title: t('Источник и цепочка действий', 'Дереккөз және амалдар тізбегі', 'Source and pipeline'),
        text: t(
          'Список хранит данные, а Stream описывает их обработку. Промежуточный map преобразует элемент, filter оставляет подходящие. Они ленивы: здесь работу запускает конечный findFirst. Для списка важен порядок, поэтому поиск может остановиться на первом совпадении. Для нового запроса создай новый поток.',
          'Тізім деректерді сақтайды, ал Stream оларды өңдеуді сипаттайды. Аралық map элементті өзгертеді, filter шартқа сай келетінін қалдырады. Олар бірден орындалмайды: жұмысты соңғы findFirst амалы бастайды. Тізім реті сақталғандықтан, іздеу алғашқы сәйкестікте тоқтай алады. Келесі сұрауға жаңа ағын жаса.',
          'A list stores data; a Stream describes processing. Intermediate map transforms each element and filter retains matches. Both are lazy: here the terminal findFirst starts the work. A list has encounter order, so the search can stop at the first match. Start a fresh stream for another query.'
        )
      },
      {
        title: t('Пустая строка и отсутствие значения', 'Бос жол және мәннің болмауы', 'Empty string versus missing value'),
        text: t(
          'Optional<String> хранит строку, отличную от null, либо не содержит значения. Строка "" всё ещё является значением. Поэтому сначала strip убирает пробелы по краям, затем filter исключает пустые строки. orElse даёт запасной ответ, а get без проверки при отсутствии значения бросил бы исключение.',
          'Optional<String> ішінде null емес бір сілтеме болады немесе мән болмайды. "" бос жолы да мән болып саналады. Сондықтан strip шеткі бос орындарды алып тастайды, содан кейін filter бос жолдарды өткізбейді. orElse балама жауап береді, ал мән жоқ кезде get шақырылса, ерекше жағдай туындайды.',
          'Optional<String> either holds a non-null string or has no value. The empty string "" still counts as a value. First strip removes surrounding whitespace, then filter excludes empty strings. orElse supplies a fallback; calling get on an empty result would throw an exception.'
        )
      }
    ],
    code: `import java.util.List;
import java.util.Optional;

public class Main {
    static Optional<String> firstName(List<String> names) {
        return names.stream()
                .map(String::strip)
                .filter(name -> !name.isEmpty())
                .findFirst();
    }

    public static void main(String[] args) {
        var names = List.of(" ", " Aida ", "Ali");
        System.out.println(firstName(names).orElse("guest"));
        System.out.println(firstName(List.of(" ", "")).orElse("guest"));
        System.out.println(names.size());
    }
}`,
    exampleOutput: 'Aida\nguest\n3',
    practice: t(
      'Найди первое имя длиной от четырёх после strip. Проверь [" Al ", " Dana ", "Aida"] и пустой список: Dana и guest. Напиши второй вариант с циклом и сравни результаты.',
      'strip қолданғаннан кейін ұзындығы кемінде төрт болатын алғашқы атты тап. [" Al ", " Dana ", "Aida"] және бос тізім үшін Dana және guest шығуы керек. Цикл арқылы екінші нұсқасын жазып, нәтижелерді салыстыр.',
      'Find the first name of length at least four after strip. For [" Al ", " Dana ", "Aida"] and an empty list, expect Dana and guest. Implement a second version with a loop and compare results.'
    ),
    question: {
      prompt: t('Для [" ", "Ali"] что вернёт orElse("guest"), если убрать только filter?', '[" ", "Ali"] тізімінен тек filter амалын алып тастасаң, orElse("guest") не қайтарады?', 'For [" ", "Ali"], what will orElse("guest") return if you remove only filter?'),
      options: [literal('"guest"'), literal('""'), literal('"Ali"'), literal('null')],
      answer: 1,
      why: t('strip превратит первый пробел в пустую строку. findFirst найдёт её, поэтому запасное значение не понадобится.', 'strip бірінші бос орынды бос жолға айналдырады. findFirst сол жолды табады, сондықтан балама мән қажет емес.', 'strip turns the first space into an empty string. findFirst finds that string, so the fallback is not used.')
    },
    sources: [api('java/util/stream/Stream'), api('java/util/Optional'), api('java/lang/String')]
  }
];
