import type { Module } from "../../catalog";
import { kit, md } from "../kit";

/**
 * Software Engineer track: the full module. Written the way a tech lead would prepare a fresher batch:
 * the concept, the code, the bug you will meet at work, and the exact question interviewers ask.
 */
const { lesson, mod, text, tip, note, warn, points, scenario, quiz, cards, activity, choices } = kit();
const code = (title: string, language: string, body: string) => ({ type: "code" as const, title, language, body: md(body) });
/** A question interviewers really ask, with the answer we would want to hear. */
const iq = (question: string, answer: string) => note(`Interview question: ${question}`, answer);

export const SE_MODULES: Module[] = [
  mod("se-m1", "How IT companies hire, and the first round", [
    lesson("se-l1", "The hiring funnel, round by round", 15, [
      text(`
        Every large IT company in India hires freshers through a funnel. Each round removes people, so you need to clear **every** stage, not just the one you are best at.

        **1. Online test.** Quantitative aptitude, logical reasoning and English, often followed by 1–3 coding problems. TCS NQT, for example, has Foundation sections (numerical, verbal, reasoning) and an Advanced section with harder aptitude and coding for its higher-paying roles. Accenture, Capgemini and Cognizant GenC run similar tests with their own names.

        **2. Communication assessment.** Wipro, Cognizant and Accenture test spoken and written English: a short self-introduction, listening, sentence correction or a short essay. Placement trainers report that **more candidates fail here than in coding**, because few people practise it.

        **3. Technical interview.** Expect your resume projects first, then OOP, Java or your main language, DBMS and SQL, OS and networking basics, and a small coding problem.

        **4. HR interview.** Self-introduction, relocation, shifts, the service agreement (bond) and document checks.

        **Product companies and startups** add a harder coding round (data structures and algorithms on an online judge), sometimes a machine-coding round (build a small working app in 90 minutes) and a design discussion.
      `),
      code("A realistic 4-week preparation plan", "text", `
        Week 1   Aptitude drill daily (30 min) · Java basics and OOP · 2 code-output sets
        Week 2   Collections and Java 8 streams · SQL joins and GROUP BY · 10 easy coding problems
        Week 3   DSA patterns (hashing, two pointers, sliding window, stack) · OS and networks
        Week 4   Spring Boot REST basics · your project story · mock exams · mock interview
      `),
      tip("Read the eligibility line first", "Most mass recruiters ask for 60% (or 6.0 CGPA) in 10th, 12th and graduation, with no active backlogs and at most a one-year gap. Check each company’s current rules before you spend time preparing for its test."),
      quiz("Which round do placement trainers say eliminates the most candidates at several IT companies?", ["The communication (English) round", "The coding round", "Document verification", "The HR round"], "Coding gets the attention, but many candidates are eliminated in the communication round because they never practise speaking or writing under time pressure."),
      points(["Prepare for every round: aptitude, communication, technical and HR", "Product companies add harder DSA and sometimes machine coding", "Your resume projects open most technical interviews", "Check eligibility rules before you prepare"]),
    ]),
    lesson("se-l2", "Aptitude and reasoning: methods that save minutes", 20, [
      text(`
        Aptitude sections give about one minute per question. You don’t need clever tricks. You need a **reliable method** for each common type.

        - **Percentages:** turn changes into multipliers. A 20% rise then a 20% fall is 1.2 × 0.8 = 0.96, a 4% loss.
        - **Profit and loss:** profit % is always on the **cost price**. Bought at ₹400, sold at ₹500: profit 100/400 = 25%.
        - **Time and work:** add work per day. If A takes 12 days and B takes 6, together they do 1/12 + 1/6 = 1/4 a day, so 4 days.
        - **Pipes and cisterns:** same as time and work, but an outlet pipe is negative work.
        - **Average speed:** total distance ÷ total time. Never average the speeds. 60 km/h there and 40 km/h back is 2 × 60 × 40 ÷ 100 = 48 km/h.
        - **Trains:** crossing a pole covers the train’s length; crossing a platform covers train + platform. Convert km/h to m/s by × 5/18.
        - **Ratios:** add the parts first. ₹1,200 in 3 : 5 means 8 parts of ₹150.
        - **Simple and compound interest:** SI = P × R × T ÷ 100. CI for 2 years at 10% on ₹1,000 = 1,000 × 1.1 × 1.1 = ₹1,210.
        - **Series:** write the differences under the numbers. 2, 6, 12, 20, 30 has differences 4, 6, 8, 10, so the next is 42.
        - **Syllogisms:** draw circles. If a conclusion is only possible, it does **not** follow.
        - **Blood relations and directions:** always draw. Never solve them in your head.
      `),
      scenario("Worked example: trains", `
        *A train 200 m long crosses a platform 300 m long in 25 seconds. What is its speed in km/h?*

        Distance = 200 + 300 = 500 m. Speed = 500 ÷ 25 = 20 m/s. Convert: 20 × 18 ÷ 5 = **72 km/h**.
      `),
      scenario("Worked example: time and work", `
        *A can finish a job in 10 days and B in 15 days. They work together for 4 days, then A leaves. How many more days does B need?*

        Together per day: 1/10 + 1/15 = 5/30 = 1/6. In 4 days they finish 4/6 = 2/3. Left: 1/3. B alone: (1/3) ÷ (1/15) = **5 days**.
      `),
      quiz("A shopkeeper marks an item 25% above cost and gives a 10% discount. What is the profit %?", ["12.5%", "15%", "10%", "35%"], "Use multipliers: 1.25 × 0.9 = 1.125, a 12.5% profit on cost."),
      quiz("Statements: Some phones are laptops. All laptops are tablets. Which conclusion definitely follows?", ["Some phones are tablets", "All phones are tablets", "No phone is a tablet", "All tablets are laptops"], "The phones that are laptops are also tablets, so some phones are definitely tablets."),
      quiz("Find the next number: 3, 7, 15, 31, 63, ?", ["127", "95", "126", "131"], "Each term is double the previous plus 1 (or differences 4, 8, 16, 32 double). 63 × 2 + 1 = 127."),
      activity("Your 20-minute daily drill", `
        For the next two weeks, solve 10 aptitude questions a day with a timer set to 12 minutes. Keep a mistake notebook: the question type, what you did, and the method you should have used. Mock exam 1 will show you which types to focus on.
      `),
    ]),
    lesson("se-l3", "Code-output questions: think like the compiler", 20, [
      text(`
        Online tests and first technical rounds love **“What is the output?”** questions. They test whether you really know the language rules, not whether you can memorise programs. These are the traps that appear again and again in Java.

        Work out each answer **before** reading the explanation.
      `),
      code("Trap 1: integer division", "java", `
        int a = 7 / 2;          // both ints: integer division
        double b = 7 / 2;       // still integer division, THEN widened to double
        double c = 7 / 2.0;     // one double: real division
        System.out.println(a + " " + b + " " + c);
        // Output: 3 3.0 3.5
      `),
      code("Trap 2: string concatenation is left to right", "java", `
        System.out.println(1 + 2 + "3" + 4 + 5);
        // 1 + 2 = 3 (numbers), then "3" + "3" = "33", then "334", then "3345"
        // Output: 3345
      `),
      code("Trap 3: == compares references, equals() compares content", "java", `
        String s1 = "java";
        String s2 = "java";              // same literal: reused from the string pool
        String s3 = new String("java");  // a new object on the heap
        System.out.println(s1 == s2);      // true
        System.out.println(s1 == s3);      // false
        System.out.println(s1.equals(s3)); // true
      `),
      code("Trap 4: the Integer cache", "java", `
        Integer a = 127, b = 127;
        Integer c = 128, d = 128;
        System.out.println(a == b);  // true: values -128..127 are cached
        System.out.println(c == d);  // false: two different objects
        System.out.println(c.equals(d)); // true
      `),
      code("Trap 5: pre- and post-increment", "java", `
        int i = 5;
        int j = i++ + ++i;   // i++ gives 5 (i becomes 6), ++i makes i 7 and gives 7
        System.out.println(i + " " + j);
        // Output: 7 12
      `),
      code("Trap 6: strings are immutable", "java", `
        String s = "hello";
        s.toUpperCase();          // returns a NEW string, which we throw away
        System.out.println(s);    // hello
        s = s.toUpperCase();      // now we keep it
        System.out.println(s);    // HELLO
      `),
      code("Trap 7: finally runs even after return", "java", `
        static int f() {
            try {
                return 1;
            } finally {
                System.out.println("finally");
            }
        }
        // Calling f() prints "finally", then returns 1.
      `),
      quiz("What does this print?\nint x = 10;\nx += x++ + ++x;\nSystem.out.println(x);", ["32", "31", "30", "33"], "x += expr means x = x + (expr), with the left x read first as 10. x++ gives 10 (x becomes 11), ++x makes x 12 and gives 12. So x = 10 + (10 + 12) = 32."),
      quiz("What does System.out.println(\"Sum: \" + 2 + 3); print?", ["Sum: 23", "Sum: 5", "Sum: 2 3", "A compile error"], "Left to right: \"Sum: \" + 2 is a String, then + 3 appends \"3\". Write \"Sum: \" + (2 + 3) to get 5."),
      quiz("Which comparison should you use to check whether two Strings have the same text?", ["a.equals(b)", "a == b", "a.compareTo(b) == 1", "a.hashCode() > b.hashCode()"], "equals compares content. == only tells you whether both variables point to the same object, which is why it sometimes appears to work with literals."),
      tip("How to solve these under time pressure", "Write the variables down the side of your rough sheet and update them line by line, exactly like the CPU would. Most mistakes come from doing it in your head."),
    ]),
  ]),

  mod("se-m2", "Java and OOP the way interviewers ask", [
    lesson("se-l4", "OOP with a real design, not textbook animals", 25, [
      text(`
        Interviewers rarely want definitions. They want to know **why** each idea exists and to see you apply it. Here is one small, realistic design used through this lesson: a payments module.

        ## Encapsulation: protect the object’s rules
        Keep fields private and change them only through methods that enforce the rules. A wallet must never go negative, so nothing outside the class may set the balance directly.
      `),
      code("Encapsulation", "java", `
        public class Wallet {
            private long balancePaise;          // private: no one can set it directly

            public void addMoney(long paise) {
                if (paise <= 0) throw new IllegalArgumentException("Amount must be positive");
                balancePaise += paise;
            }

            public void pay(long paise) {
                if (paise > balancePaise) throw new IllegalStateException("Insufficient balance");
                balancePaise -= paise;
            }

            public long getBalancePaise() { return balancePaise; }   // read-only access
        }
      `),
      tip("Why paise, not rupees as double?", "Never store money in float or double: 0.1 + 0.2 is not exactly 0.3 in binary floating point. Use whole paise in a long, or BigDecimal. Saying this in an interview shows real-world sense."),
      text(`
        ## Abstraction and polymorphism: one contract, many forms
        The checkout code should not care **how** a payment happens. It talks to an interface; each payment method supplies its own behaviour. Adding Net Banking later means adding a class, not editing checkout. This is the **Open/Closed principle**: open for extension, closed for modification.
      `),
      code("Interface + runtime polymorphism", "java", `
        public interface PaymentMethod {
            PaymentResult pay(long amountPaise);
        }

        public class UpiPayment implements PaymentMethod {
            private final String vpa;
            public UpiPayment(String vpa) { this.vpa = vpa; }
            @Override
            public PaymentResult pay(long amountPaise) {
                // call the UPI gateway with vpa ...
                return PaymentResult.success("UPI");
            }
        }

        public class CardPayment implements PaymentMethod {
            @Override
            public PaymentResult pay(long amountPaise) {
                // tokenised card charge ...
                return PaymentResult.success("CARD");
            }
        }

        public class Checkout {
            public PaymentResult complete(Order order, PaymentMethod method) {
                return method.pay(order.totalPaise());   // which pay()? decided at RUNTIME
            }
        }
      `),
      text(`
        ## Inheritance vs composition
        Inheritance means **is-a** (a SavingsAccount is an Account). Composition means **has-a** (a Car has an Engine). Prefer composition when the “is-a” is shaky: deep inheritance trees break when a parent changes. A classic interview follow-up: “Why doesn’t Java allow multiple inheritance of classes?” The **diamond problem**: if two parents define the same method, which one does the child get? Java allows multiple **interfaces** instead, and makes you resolve clashes in default methods explicitly.

        ## Overloading vs overriding
        - **Overloading:** same name, different parameter list, in the same class. Chosen by the **compiler** (compile-time polymorphism).
        - **Overriding:** a subclass redefines a parent method with the same signature. Chosen at **runtime** from the actual object (runtime polymorphism). You cannot override static, private or final methods.
      `),
      iq("What is the difference between an abstract class and an interface?", `
        An **abstract class** can hold state (fields), constructors and both abstract and concrete methods; a class can extend only **one**. Use it when related classes share code and state.

        An **interface** is a **contract**. Since Java 8 it can have default and static methods, and since Java 9 private methods, but no instance state. A class can implement **many**. Use it to describe a capability (Comparable, PaymentMethod) that unrelated classes can share.
      `),
      iq("Explain the four pillars of OOP using your own project.", `
        Pick one class from your project and walk through it: what is **encapsulated** in it, what **abstraction** it offers callers, whether anything **inherits** from it (and why), and where **polymorphism** lets you swap one implementation for another. An answer about your own code is worth far more than “a Dog extends Animal”.
      `),
      quiz("Checkout calls method.pay(...) where method is declared as PaymentMethod but holds a UpiPayment. Which pay() runs?", ["UpiPayment’s pay(), chosen at runtime", "PaymentMethod’s pay(), because that is the declared type", "It is a compile error", "Whichever class was compiled first"], "Overridden methods are dispatched on the actual object at runtime: dynamic method dispatch."),
      quiz("Why should money not be stored in a double?", ["Binary floating point can’t represent many decimals exactly, so totals drift", "double is too slow", "double can’t hold large values", "Java doesn’t allow double in classes"], "0.1 + 0.2 = 0.30000000000000004. Use long paise or BigDecimal."),
      quiz("You need to add Net Banking. With the design above, what changes?", ["Add a NetBankingPayment class that implements PaymentMethod; Checkout is untouched", "Edit Checkout with a new if-else branch", "Change the PaymentMethod interface for every class", "Make Wallet extend Checkout"], "That is the Open/Closed principle in action, and the main reason we programme to interfaces."),
    ]),
    lesson("se-l5", "Core Java that is asked in every interview", 25, [
      text(`
        ## String, StringBuilder, StringBuffer
        **String** is immutable: every change creates a new object. That makes it safe to share and to use as a HashMap key. Building a string in a loop with + creates many temporary objects, so use **StringBuilder** (fast, not thread-safe). **StringBuffer** is the older, synchronised version; you rarely need it.
      `),
      code("Building strings in a loop", "java", `
        // Slow: creates a new String object on every iteration
        String csv = "";
        for (String id : ids) csv = csv + id + ",";

        // Fast: one growing buffer
        StringBuilder sb = new StringBuilder();
        for (String id : ids) sb.append(id).append(',');
        String result = sb.toString();

        // Best for this exact job
        String joined = String.join(",", ids);
      `),
      text(`
        ## The equals() and hashCode() contract
        If two objects are **equal**, they **must** return the same hashCode. HashMap and HashSet first use hashCode to pick a bucket, then equals to compare inside it. Override one without the other and your collections silently break.
      `),
      code("The bug, and the fix", "java", `
        class Employee {
            private final String empId;
            Employee(String empId) { this.empId = empId; }
            // BUG: equals() overridden, hashCode() not
            @Override public boolean equals(Object o) {
                return o instanceof Employee e && e.empId.equals(empId);
            }
        }

        Set<Employee> set = new HashSet<>();
        set.add(new Employee("E101"));
        set.add(new Employee("E101"));
        System.out.println(set.size());   // 2 ! (different hashCodes, different buckets)

        // FIX: always override both, using the same fields
        @Override public int hashCode() { return Objects.hash(empId); }

        // Or, from Java 16, let a record generate both:
        record EmployeeId(String empId) {}
      `),
      text(`
        ## Exceptions
        - **Checked** exceptions (IOException, SQLException) must be caught or declared; they represent things a correct program must still expect, like a missing file.
        - **Unchecked** exceptions (NullPointerException, IllegalArgumentException, ArithmeticException) extend RuntimeException; they usually signal a bug or invalid input.
        - **Errors** (OutOfMemoryError, StackOverflowError) are serious JVM problems you normally don’t catch.

        Close resources with **try-with-resources**, which closes them even when an exception is thrown:
      `),
      code("try-with-resources", "java", `
        try (BufferedReader reader = Files.newBufferedReader(Path.of("orders.csv"))) {
            String line;
            while ((line = reader.readLine()) != null) {
                process(line);
            }
        } catch (IOException e) {
            log.error("Could not read orders file", e);   // log it, never swallow it silently
        }
      `),
      text(`
        ## Keywords people mix up
        - **final:** a final variable can’t be reassigned, a final method can’t be overridden, a final class can’t be extended (String is final).
        - **finally:** a block that always runs after try/catch (used for cleanup).
        - **finalize():** an old, deprecated cleanup hook. Don’t use it.
        - **static:** belongs to the class, not to an object. A static method can’t use instance fields directly.

        ## Memory in one picture
        Local variables and method calls live on the **stack** (one per thread). Objects live on the **heap**, shared by all threads. The **garbage collector** frees heap objects that nothing references any more. Infinite recursion fills the stack: StackOverflowError. Keeping references in an ever-growing static list fills the heap: OutOfMemoryError (a memory leak, even in Java).
      `),
      iq("Why is String immutable in Java?", `
        Four reasons, and naming two or three is a strong answer: **security** (file paths, URLs and class names can’t be changed after a check), **the string pool** (literals can be safely shared), **thread safety** (immutable objects need no locking) and **caching the hashCode**, which makes Strings fast HashMap keys.
      `),
      iq("What happens if you override equals() but not hashCode()?", `
        Two “equal” objects can land in different buckets, so a HashSet keeps duplicates and HashMap.get() can’t find a key you just put in. Always override both, based on the same fields, or use a record.
      `),
      quiz("Which exception must be caught or declared with throws?", ["IOException", "NullPointerException", "ArithmeticException", "IllegalArgumentException"], "IOException is checked. The others extend RuntimeException and are unchecked."),
      quiz("A recursive method has no base case. Which error do you get?", ["StackOverflowError", "OutOfMemoryError on the heap", "NullPointerException", "ConcurrentModificationException"], "Each call adds a frame to the thread’s stack until it runs out."),
    ]),
    lesson("se-l6", "Collections and Java 8 streams", 30, [
      text(`
        ## Choosing the right collection
        - **ArrayList:** a resizable array. Fast get(i) (O(1)); inserting in the middle shifts elements (O(n)). Your default list.
        - **LinkedList:** nodes with links. Fast add/remove at the ends; slow get(i) (O(n)). Rarely the right choice in practice.
        - **HashMap / HashSet:** average O(1) put, get and contains. No order.
        - **LinkedHashMap:** keeps insertion order (useful for “first non-repeating” problems and LRU caches).
        - **TreeMap / TreeSet:** sorted keys, O(log n) operations.
        - **ArrayDeque:** use it for both stacks and queues (faster than the old Stack class).

        ## How HashMap works inside (asked constantly)
        1. HashMap keeps an **array of buckets** (16 by default).
        2. put(key, value) computes key.hashCode(), mixes the bits and picks a bucket index.
        3. If the bucket already has entries (a **collision**), it walks them and uses **equals()** to find the same key (replace the value) or appends a new node.
        4. When size passes **capacity × load factor (0.75)**, so 12 entries for 16 buckets, the array **doubles** and entries are redistributed.
        5. Since Java 8, a bucket with many collisions (8 or more, once the table has at least 64 buckets) turns from a linked list into a **red-black tree**, so the worst case becomes O(log n) instead of O(n).

        HashMap allows one null key; Hashtable allows none and is outdated; **ConcurrentHashMap** is the thread-safe choice and doesn’t allow null keys or values.
      `),
      code("Sorting objects: Comparable vs Comparator", "java", `
        record Employee(String name, String dept, double salary) {}

        List<Employee> emps = new ArrayList<>(List.of(
            new Employee("Asha", "IT", 72000),
            new Employee("Ravi", "HR", 48000),
            new Employee("Neha", "IT", 72000),
            new Employee("Imran", "Finance", 65000)));

        // Comparator: sort rules from outside the class, chainable
        emps.sort(Comparator.comparingDouble(Employee::salary).reversed()
                            .thenComparing(Employee::name));
        // Asha 72000, Neha 72000, Imran 65000, Ravi 48000
      `),
      text(`
        **Comparable** is the class’s own natural order (one compareTo method inside the class, like String’s alphabetical order). **Comparator** is an external rule you can create many of (by salary, by name, by department).

        ## The bug every fresher meets: ConcurrentModificationException
      `),
      code("Removing while looping", "java", `
        List<Integer> nums = new ArrayList<>(List.of(1, 2, 3, 4, 5, 6));

        // BUG: throws ConcurrentModificationException
        for (Integer n : nums) {
            if (n % 2 == 0) nums.remove(n);
        }

        // FIX 1: the iterator's own remove()
        Iterator<Integer> it = nums.iterator();
        while (it.hasNext()) {
            if (it.next() % 2 == 0) it.remove();
        }

        // FIX 2 (Java 8+): one line
        nums.removeIf(n -> n % 2 == 0);
      `),
      text(`
        ## Java 8 streams: the questions Indian interviewers love
        Streams let you describe **what** you want from a collection. Expect at least one “do this with streams” question.
      `),
      code("Five stream questions with answers", "java", `
        // 1. Average salary per department
        Map<String, Double> avgByDept = emps.stream()
            .collect(Collectors.groupingBy(Employee::dept,
                     Collectors.averagingDouble(Employee::salary)));

        // 2. Second-highest distinct salary
        Optional<Double> second = emps.stream()
            .map(Employee::salary)
            .distinct()
            .sorted(Comparator.reverseOrder())
            .skip(1)
            .findFirst();

        // 3. Names of IT employees earning over 60,000, sorted
        List<String> names = emps.stream()
            .filter(e -> e.dept().equals("IT") && e.salary() > 60000)
            .map(Employee::name)
            .sorted()
            .toList();

        // 4. Frequency of each character, in order of first appearance
        String s = "programming";
        Map<Character, Long> freq = s.chars()
            .mapToObj(c -> (char) c)
            .collect(Collectors.groupingBy(Function.identity(),
                     LinkedHashMap::new, Collectors.counting()));

        // 5. First non-repeating character, using the map above
        Optional<Character> firstUnique = freq.entrySet().stream()
            .filter(e -> e.getValue() == 1)
            .map(Map.Entry::getKey)
            .findFirst();          // 'p'
      `),
      iq("What is the difference between map() and flatMap()?", `
        **map** turns each element into exactly one new element (a list of employees → a list of names). **flatMap** turns each element into a **stream** and flattens them into one (a list of orders, each with a list of items → one stream of all items).
      `),
      iq("Why is Optional used?", `
        To make “there may be no value” explicit in the return type, so callers must handle it (orElse, orElseThrow, ifPresent) instead of forgetting a null check. Don’t use Optional for fields or method parameters; it is meant for return values.
      `),
      quiz("What is the average time complexity of HashMap.get()?", ["O(1)", "O(n)", "O(log n)", "O(n log n)"], "Hashing jumps straight to a bucket. Since Java 8, a badly collided bucket becomes a tree, so the worst case is O(log n)."),
      quiz("You need a map that remembers the order keys were inserted. Which do you choose?", ["LinkedHashMap", "HashMap", "TreeMap", "Hashtable"], "LinkedHashMap keeps insertion order. TreeMap sorts by key instead."),
      quiz("When does a default HashMap (capacity 16, load factor 0.75) first resize?", ["When it holds more than 12 entries", "When it holds 16 entries", "When a collision happens", "It never resizes"], "16 × 0.75 = 12. Passing that threshold doubles the bucket array to 32."),
    ]),
    lesson("se-l7", "Multithreading: race conditions, locks and deadlocks", 25, [
      text(`
        Servers handle many requests at the same time using threads. Threads in one process **share the heap**, which is fast but dangerous: two threads changing the same data can corrupt it.

        ## A race condition you can reproduce
        count++ looks like one step but is three: read, add, write. Two threads can read the same value and both write back count + 1, losing an update.
      `),
      code("The race, and two fixes", "java", `
        class Counter {
            private int count = 0;
            void increment() { count++; }          // NOT thread-safe
            int get() { return count; }
        }

        Counter c = new Counter();
        Runnable task = () -> { for (int i = 0; i < 10_000; i++) c.increment(); };
        Thread t1 = new Thread(task), t2 = new Thread(task);
        t1.start(); t2.start();
        t1.join(); t2.join();
        System.out.println(c.get());   // often LESS than 20000

        // Fix 1: only one thread at a time may run the method
        synchronized void increment() { count++; }

        // Fix 2: a lock-free atomic counter (usually faster)
        private final AtomicInteger count = new AtomicInteger();
        void increment() { count.incrementAndGet(); }
      `),
      text(`
        ## Deadlock
        Thread A holds lock 1 and waits for lock 2; thread B holds lock 2 and waits for lock 1. Neither can continue. All four **Coffman conditions** must hold for a deadlock: mutual exclusion, hold and wait, no pre-emption and circular wait. Break any one to prevent it. The practical fix: **always take locks in the same order** everywhere in the code, or use tryLock with a timeout.
      `),
      code("Classic deadlock: a bank transfer", "java", `
        void transfer(Account from, Account to, long amount) {
            synchronized (from) {
                synchronized (to) {           // thread 1: A -> B, thread 2: B -> A  => deadlock
                    from.debit(amount);
                    to.credit(amount);
                }
            }
        }

        // FIX: lock in a fixed global order, e.g. by account id
        void transfer(Account from, Account to, long amount) {
            Account first = from.id() < to.id() ? from : to;
            Account second = first == from ? to : from;
            synchronized (first) {
                synchronized (second) {
                    from.debit(amount);
                    to.credit(amount);
                }
            }
        }
      `),
      text(`
        ## Don’t create threads by hand in real code
        Use a **thread pool** through ExecutorService. Creating a thread per request wastes memory and can crash a server under load.
      `),
      code("ExecutorService", "java", `
        ExecutorService pool = Executors.newFixedThreadPool(4);
        List<Future<Report>> futures = new ArrayList<>();
        for (String region : List.of("North", "South", "East", "West")) {
            futures.add(pool.submit(() -> buildReport(region)));   // Callable returns a value
        }
        for (Future<Report> f : futures) save(f.get());            // wait for each result
        pool.shutdown();
      `),
      iq("What is the difference between a process and a thread?", `
        A **process** is a running program with its own memory space; processes are isolated, so one crashing doesn’t take down another. A **thread** is a unit of execution inside a process; threads share the process’s heap, so they are cheap to create and communicate fast, but need synchronisation. Example: a browser runs tabs as separate processes for isolation, and each tab uses many threads.
      `),
      iq("Runnable vs Callable?", `
        **Runnable.run()** returns nothing and can’t throw checked exceptions. **Callable.call()** returns a value and can throw. Submit a Callable to an ExecutorService and you get a **Future** to read the result.
      `),
      quiz("Two threads each run count++ 10,000 times on a shared int without synchronisation. What is the final value?", ["Anything up to 20,000; often less", "Always exactly 20,000", "Always 10,000", "The program won’t compile"], "count++ is read-modify-write, so updates are lost when the threads interleave."),
      quiz("What is the most practical way to prevent deadlock in code you write?", ["Always acquire locks in the same global order", "Add more threads", "Use Thread.sleep() before each lock", "Catch the DeadlockException"], "A fixed lock order removes the circular wait condition. Java has no DeadlockException to catch."),
    ]),
  ]),

  mod("se-m3", "DBMS and SQL, from design to tricky queries", [
    lesson("se-l8", "Design a database: keys, relationships and normalisation", 20, [
      text(`
        Let’s design the database for a college’s course registration system, the way you would at work.

        **Entities:** students, courses and the enrolments that connect them. A student takes many courses, and a course has many students: a **many-to-many** relationship. Relational databases model that with a **junction table**.
      `),
      code("Schema", "sql", `
        CREATE TABLE students (
            student_id   INT PRIMARY KEY,
            name         VARCHAR(100) NOT NULL,
            email        VARCHAR(150) NOT NULL UNIQUE,
            branch       VARCHAR(20)  NOT NULL
        );

        CREATE TABLE courses (
            course_id    INT PRIMARY KEY,
            title        VARCHAR(100) NOT NULL,
            credits      INT NOT NULL CHECK (credits BETWEEN 1 AND 6)
        );

        CREATE TABLE enrolments (
            student_id   INT REFERENCES students(student_id),
            course_id    INT REFERENCES courses(course_id),
            semester     VARCHAR(10) NOT NULL,
            grade        CHAR(2),
            PRIMARY KEY (student_id, course_id, semester)   -- composite key
        );
      `),
      text(`
        ## Keys in one place
        - **Primary key:** uniquely identifies a row; never NULL.
        - **Candidate key:** any column set that could be the primary key (student_id, or email).
        - **Foreign key:** a column that refers to another table’s primary key; the database rejects an enrolment for a student who doesn’t exist (**referential integrity**).
        - **Composite key:** a key made of several columns, like (student_id, course_id, semester).
        - **Super key:** any set of columns that uniquely identifies a row, including extra columns.

        ## Normalisation: remove duplicated facts
        Imagine one big table: student_id, student_name, course_id, course_title, instructor, grade. The course title repeats for every student; rename a course and you must update hundreds of rows, and if you miss one the data contradicts itself (an **update anomaly**).

        - **1NF:** every cell holds one value (no “DBMS, OS” in one column) and there are no repeating groups.
        - **2NF:** 1NF, and no column depends on **only part** of a composite key. course_title depends only on course_id, not on (student_id, course_id), so move it to courses.
        - **3NF:** 2NF, and no non-key column depends on another non-key column (no **transitive** dependency). If instructor_phone depends on instructor, move instructors to their own table.
        - **BCNF:** a stricter 3NF where every determinant is a candidate key.

        **When do we denormalise?** For read-heavy reporting and analytics, copying data to avoid many joins can make queries much faster. It is a deliberate trade-off, not a mistake.
      `),
      iq("What is the difference between DELETE, TRUNCATE and DROP?", `
        **DELETE** removes chosen rows (with WHERE), is logged row by row and can be rolled back inside a transaction. **TRUNCATE** removes all rows quickly, keeps the table structure and usually resets identity counters. **DROP** removes the table itself, structure and all.
      `),
      quiz("A table has columns (order_id, product_id, product_name, qty) with key (order_id, product_id). product_name depends only on product_id. Which normal form does this break?", ["2NF", "1NF", "3NF only", "None; it is fully normalised"], "product_name depends on part of the composite key: a partial dependency, which 2NF removes."),
      quiz("What stops an enrolment row from pointing to a student_id that doesn’t exist?", ["A foreign key constraint", "A primary key on enrolments", "An index", "The UNIQUE constraint on email"], "Foreign keys enforce referential integrity."),
    ]),
    lesson("se-l9", "Joins and GROUP BY, with real data and output", 25, [
      text(`
        Every SQL question in this lesson uses these two tables. Read them once; you’ll reuse them in your head in interviews.
      `),
      code("Sample data", "text", `
        employees
        emp_id | name   | dept_id | manager_id | salary
        -------+--------+---------+------------+-------
        1      | Asha   | 10      | NULL       | 120000
        2      | Ravi   | 10      | 1          |  70000
        3      | Neha   | 20      | 1          |  90000
        4      | Imran  | 20      | 3          |  95000
        5      | Priya  | NULL    | 3          |  50000

        departments
        dept_id | dept_name
        --------+----------
        10      | Engineering
        20      | Data
        30      | Marketing
      `),
      text(`
        ## INNER JOIN: only matches
      `),
      code("INNER JOIN", "sql", `
        SELECT e.name, d.dept_name
        FROM employees e
        INNER JOIN departments d ON e.dept_id = d.dept_id;
        -- Asha Engineering | Ravi Engineering | Neha Data | Imran Data
        -- Priya is missing (no department), and so is Marketing (no employees)
      `),
      text(`
        ## LEFT JOIN: keep everything on the left
        The most useful join at work. It answers “which X have no Y?”
      `),
      code("Departments with no employees", "sql", `
        SELECT d.dept_name
        FROM departments d
        LEFT JOIN employees e ON e.dept_id = d.dept_id
        WHERE e.emp_id IS NULL;
        -- Marketing
      `),
      text(`
        ## SELF JOIN: a table joined to itself
        The classic: **employees who earn more than their manager**.
      `),
      code("Self join", "sql", `
        SELECT e.name AS employee, m.name AS manager
        FROM employees e
        JOIN employees m ON e.manager_id = m.emp_id
        WHERE e.salary > m.salary;
        -- Imran (95000) earns more than Neha (90000)
      `),
      text(`
        ## GROUP BY and HAVING
        GROUP BY makes one row per group. **WHERE filters rows before grouping; HAVING filters groups after.** Every selected column must be either in GROUP BY or inside an aggregate.

        **The order a query really runs in:** FROM → JOIN → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT. That is why you can’t use a SELECT alias inside WHERE.
      `),
      code("Departments with average salary above 80,000", "sql", `
        SELECT d.dept_name, COUNT(*) AS headcount, AVG(e.salary) AS avg_salary
        FROM employees e
        JOIN departments d ON e.dept_id = d.dept_id
        GROUP BY d.dept_name
        HAVING AVG(e.salary) > 80000
        ORDER BY avg_salary DESC;
        -- Engineering 2 95000
        -- Data        2 92500
      `),
      warn("The NULL trap", "NULL means unknown, so salary = NULL is never true. Write IS NULL / IS NOT NULL. Also, COUNT(column) skips NULLs while COUNT of all rows doesn’t, and AVG ignores NULL rows entirely. Interviewers love asking why two counts differ."),
      quiz("How many rows does SELECT e.name, d.dept_name FROM employees e LEFT JOIN departments d ON e.dept_id = d.dept_id return for the sample data?", ["5", "4", "6", "3"], "A LEFT JOIN keeps all 5 employees. Priya appears with NULL for dept_name."),
      quiz("Which query is invalid?", ["SELECT dept_id, name, COUNT(*) FROM employees GROUP BY dept_id", "SELECT dept_id, COUNT(*) FROM employees GROUP BY dept_id", "SELECT dept_id, MAX(salary) FROM employees GROUP BY dept_id HAVING MAX(salary) > 90000", "SELECT COUNT(*) FROM employees WHERE salary > 60000"], "name is neither grouped nor aggregated, so the database can’t know which name to show for a department (strict SQL modes reject it)."),
      quiz("Why can’t you write WHERE avg_salary > 80000 using a SELECT alias?", ["WHERE runs before SELECT, so the alias doesn’t exist yet", "Aliases are not allowed in SQL", "avg_salary is a reserved word", "WHERE only works with numbers"], "Logical order: FROM, WHERE, GROUP BY, HAVING, SELECT. Filter aggregates with HAVING."),
    ]),
    lesson("se-l10", "Interview SQL classics, transactions and indexes", 30, [
      text(`
        These queries come up so often that you should be able to write them without thinking. Each uses the employees table from the last lesson.
      `),
      code("Nth highest salary (here N = 2)", "sql", `
        -- Option 1: works everywhere
        SELECT MAX(salary) FROM employees
        WHERE salary < (SELECT MAX(salary) FROM employees);

        -- Option 2: any N, and handles ties correctly
        SELECT DISTINCT salary FROM (
            SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk
            FROM employees
        ) t
        WHERE rnk = 2;

        -- Option 3: MySQL / PostgreSQL
        SELECT DISTINCT salary FROM employees
        ORDER BY salary DESC
        LIMIT 1 OFFSET 1;
      `),
      code("Highest-paid employee in each department", "sql", `
        SELECT name, dept_id, salary
        FROM (
            SELECT name, dept_id, salary,
                   RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rnk
            FROM employees
            WHERE dept_id IS NOT NULL
        ) ranked
        WHERE rnk = 1;
        -- Asha (10), Imran (20)
      `),
      text(`
        **ROW_NUMBER vs RANK vs DENSE_RANK** for salaries 100, 90, 90, 80:
        - ROW_NUMBER: 1, 2, 3, 4 (always unique)
        - RANK: 1, 2, 2, 4 (gaps after ties)
        - DENSE_RANK: 1, 2, 2, 3 (no gaps)
      `),
      code("Find and delete duplicate rows", "sql", `
        -- Find emails that appear more than once
        SELECT email, COUNT(*) AS copies
        FROM users
        GROUP BY email
        HAVING COUNT(*) > 1;

        -- Delete duplicates, keeping the lowest id (MySQL)
        DELETE u FROM users u
        JOIN users d ON u.email = d.email AND u.id > d.id;

        -- PostgreSQL
        DELETE FROM users u USING users d
        WHERE u.email = d.email AND u.id > d.id;
      `),
      code("Running total of daily sales", "sql", `
        SELECT order_date,
               daily_total,
               SUM(daily_total) OVER (ORDER BY order_date) AS running_total
        FROM daily_sales;
      `),
      text(`
        ## Transactions and ACID
        A transaction groups statements so they succeed or fail together.
        - **Atomicity:** all or nothing. A transfer can’t debit without crediting.
        - **Consistency:** constraints hold before and after.
        - **Isolation:** concurrent transactions don’t see each other’s half-done work.
        - **Durability:** once committed, it survives a crash (it is in the log on disk).
      `),
      code("A money transfer", "sql", `
        BEGIN;
        UPDATE accounts SET balance = balance - 500 WHERE id = 1 AND balance >= 500;
        UPDATE accounts SET balance = balance + 500 WHERE id = 2;
        COMMIT;      -- or ROLLBACK if anything failed
      `),
      text(`
        **Isolation problems** you should name: a **dirty read** (reading uncommitted data), a **non-repeatable read** (the same row changes between two reads) and a **phantom read** (new rows appear in a repeated range query). Isolation levels from weakest to strongest: Read Uncommitted, Read Committed (PostgreSQL’s default), Repeatable Read (MySQL InnoDB’s default) and Serializable.

        ## Indexes: why one query takes 5 ms and another 5 seconds
        An index (usually a **B-tree**) is like a book’s index: the database jumps to matching rows instead of scanning the whole table.
        - Index columns you filter, join or sort on often.
        - A **composite index** on (dept_id, salary) helps queries filtering on dept_id, or dept_id and salary, but **not** salary alone (the leftmost-prefix rule).
        - Indexes speed up reads but slow down inserts and updates, and use storage.
        - Wrapping a column in a function usually stops the index being used.
      `),
      code("A slow query and its fix", "sql", `
        -- Slow: the function on joined_on hides the column from its index
        SELECT * FROM employees WHERE YEAR(joined_on) = 2024;

        -- Fast: a range on the raw column can use the index
        SELECT * FROM employees
        WHERE joined_on >= '2024-01-01' AND joined_on < '2025-01-01';

        -- Always check the plan
        EXPLAIN SELECT * FROM employees WHERE dept_id = 20;
      `),
      iq("Clustered vs non-clustered index?", `
        A **clustered** index decides the physical order of the rows, so a table has only one (in MySQL InnoDB it is the primary key). A **non-clustered** (secondary) index is a separate structure that points back to the rows; a table can have many.
      `),
      quiz("Salaries are 100, 90, 90, 80. What does DENSE_RANK() give the 80?", ["3", "4", "2", "1"], "DENSE_RANK leaves no gaps after ties: 1, 2, 2, 3."),
      quiz("There is an index on (dept_id, salary). Which query can’t use it efficiently?", ["WHERE salary > 50000", "WHERE dept_id = 20", "WHERE dept_id = 20 AND salary > 50000", "WHERE dept_id = 20 ORDER BY salary"], "The leftmost-prefix rule: without dept_id, the index order on salary isn’t usable for a seek."),
      quiz("A transaction reads a row, another transaction updates and commits it, and the first reads it again and sees a different value. What is this?", ["A non-repeatable read", "A dirty read", "A phantom read", "A deadlock"], "Same row, different value within one transaction. Phantoms are about new rows appearing in a range."),
    ]),
  ]),

  mod("se-m4", "Data structures and algorithms for the coding round", [
    lesson("se-l11", "Big-O, arrays, strings and hashing", 30, [
      text(`
        ## Big-O in plain words
        Big-O describes how the work grows as the input grows. For n = 1,00,000 items:
        - **O(1):** constant. A HashMap lookup.
        - **O(log n):** about 17 steps. Binary search.
        - **O(n):** 1 lakh steps. One loop.
        - **O(n log n):** about 17 lakh steps. Good sorting.
        - **O(n²):** 1,000 crore steps. Nested loops: this is what times out on online judges.

        A useful rule: online judges run about 10⁸ simple operations a second. If n is 10⁵, O(n²) is too slow and you need O(n log n) or better.

        ## Pattern: hashing (“have I seen this before?”)
      `),
      code("Two Sum in O(n)", "java", `
        // Return indices of two numbers that add up to target.
        // Brute force checks every pair: O(n^2). A map of value -> index makes it O(n).
        public int[] twoSum(int[] nums, int target) {
            Map<Integer, Integer> seen = new HashMap<>();
            for (int i = 0; i < nums.length; i++) {
                int need = target - nums[i];
                if (seen.containsKey(need)) return new int[] { seen.get(need), i };
                seen.put(nums[i], i);
            }
            return new int[0];   // no pair
        }
        // twoSum([2, 7, 11, 15], 9) -> [0, 1]
      `),
      code("Are two strings anagrams?", "java", `
        public boolean isAnagram(String a, String b) {
            if (a.length() != b.length()) return false;
            int[] count = new int[26];               // lowercase a-z only
            for (int i = 0; i < a.length(); i++) {
                count[a.charAt(i) - 'a']++;
                count[b.charAt(i) - 'a']--;
            }
            for (int c : count) if (c != 0) return false;
            return true;
        }
        // "listen", "silent" -> true.  O(n) time, O(1) extra space
      `),
      code("Reverse the words in a sentence", "java", `
        public String reverseWords(String s) {
            String[] words = s.trim().split("\\\\s+");     // split on one or more spaces
            StringBuilder sb = new StringBuilder();
            for (int i = words.length - 1; i >= 0; i--) {
                sb.append(words[i]);
                if (i > 0) sb.append(' ');
            }
            return sb.toString();
        }
        // "  I love   Java " -> "Java love I"
      `),
      code("Maximum subarray sum (Kadane’s algorithm)", "java", `
        // At each element: either extend the running sum or start fresh here.
        public int maxSubArray(int[] nums) {
            int best = nums[0], current = nums[0];
            for (int i = 1; i < nums.length; i++) {
                current = Math.max(nums[i], current + nums[i]);
                best = Math.max(best, current);
            }
            return best;
        }
        // [-2, 1, -3, 4, -1, 2, 1, -5, 4] -> 6  (the subarray 4, -1, 2, 1)
      `),
      tip("Say the complexity out loud", "After every solution, state the time and space complexity before the interviewer asks: “This is O(n) time and O(n) extra space for the map.” It is one of the clearest signals of a well-prepared candidate."),
      quiz("Your solution has two nested loops over an array of 1,00,000 elements. What will probably happen on an online judge?", ["Time limit exceeded", "It runs in under a millisecond", "A compile error", "A memory error"], "About 10¹⁰ operations, far over the roughly 10⁸ per second a judge allows."),
      quiz("What does maxSubArray return for [-3, -1, -2]?", ["-1", "0", "-6", "-3"], "With all negatives, the best subarray is the single largest element, -1. Starting best at nums[0] (not 0) handles this case."),
    ]),
    lesson("se-l12", "Two pointers and sliding window", 25, [
      text(`
        ## Two pointers
        Use two indexes that move towards each other, or one slow and one fast. It turns many O(n²) problems on **sorted arrays or strings** into O(n).
      `),
      code("Is it a palindrome? (ignore case and non-letters)", "java", `
        public boolean isPalindrome(String s) {
            int left = 0, right = s.length() - 1;
            while (left < right) {
                if (!Character.isLetterOrDigit(s.charAt(left))) { left++; continue; }
                if (!Character.isLetterOrDigit(s.charAt(right))) { right--; continue; }
                if (Character.toLowerCase(s.charAt(left)) != Character.toLowerCase(s.charAt(right)))
                    return false;
                left++;
                right--;
            }
            return true;
        }
        // "A man, a plan, a canal: Panama" -> true
      `),
      code("Remove duplicates from a sorted array, in place", "java", `
        // Returns the count of unique elements; they occupy nums[0..k-1].
        public int removeDuplicates(int[] nums) {
            if (nums.length == 0) return 0;
            int k = 1;                                   // slow pointer: next write position
            for (int i = 1; i < nums.length; i++) {      // fast pointer: reads every element
                if (nums[i] != nums[k - 1]) nums[k++] = nums[i];
            }
            return k;
        }
        // [1, 1, 2, 3, 3] -> 3, array starts 1, 2, 3
      `),
      code("Move all zeros to the end, keeping order", "java", `
        public void moveZeroes(int[] nums) {
            int write = 0;
            for (int x : nums) if (x != 0) nums[write++] = x;
            while (write < nums.length) nums[write++] = 0;
        }
        // [0, 1, 0, 3, 12] -> [1, 3, 12, 0, 0]
      `),
      text(`
        ## Sliding window
        Keep a **window** (a range) over the array or string. Grow it from the right; shrink it from the left when a rule breaks. Each element enters and leaves once, so it is O(n).
      `),
      code("Maximum sum of k consecutive elements", "java", `
        public int maxSumOfK(int[] nums, int k) {
            int window = 0;
            for (int i = 0; i < k; i++) window += nums[i];
            int best = window;
            for (int i = k; i < nums.length; i++) {
                window += nums[i] - nums[i - k];   // add the new element, drop the old one
                best = Math.max(best, window);
            }
            return best;
        }
        // [2, 1, 5, 1, 3, 2], k = 3 -> 9  (5 + 1 + 3)
      `),
      code("Longest substring without repeating characters", "java", `
        public int lengthOfLongestSubstring(String s) {
            Map<Character, Integer> lastSeen = new HashMap<>();
            int best = 0, left = 0;
            for (int right = 0; right < s.length(); right++) {
                char c = s.charAt(right);
                if (lastSeen.containsKey(c) && lastSeen.get(c) >= left) {
                    left = lastSeen.get(c) + 1;          // jump past the previous copy
                }
                lastSeen.put(c, right);
                best = Math.max(best, right - left + 1);
            }
            return best;
        }
        // "abcabcbb" -> 3 ("abc"),  "pwwkew" -> 3 ("wke")
      `),
      choices("In the interview", "You are asked for the longest substring without repeating characters. You can see an O(n³) brute force. What do you do?", [
        ["Explain the brute force in one line, say it is too slow, then derive the sliding window and code it", "best", "This shows your thinking and arrives at a good solution. Interviewers score the journey, not only the final code."],
        ["Stay silent and code the brute force", "risky", "It may pass small tests, but you’ve hidden your reasoning and missed the optimisation they are looking for."],
        ["Say you haven’t seen this problem before and wait for a hint", "risky", "Always offer an approach first. A brute force explained well earns partial marks and often leads you to the better idea."],
      ]),
      quiz("What does maxSumOfK([4, 2, 1, 7, 8, 1, 2, 8, 1, 0], 3) return?", ["16", "17", "18", "15"], "Windows: 7, 10, 16 (1+7+8), 16 (7+8+1), 11, 11, 11, 9. The best is 16."),
      quiz("Which pattern suits “find a pair in a SORTED array that sums to a target” with O(1) extra space?", ["Two pointers from both ends", "A HashMap", "A stack", "Recursion"], "If the sum is too small, move left up; too big, move right down. O(n) time, O(1) space."),
    ]),
    lesson("se-l13", "Stacks, queues and linked lists", 25, [
      text(`
        ## Stack: “the most recent thing”
        Last in, first out. Use it for matching brackets, undo, evaluating expressions and “next greater element”. In Java use **ArrayDeque** (push, pop, peek).
      `),
      code("Balanced brackets", "java", `
        public boolean isValid(String s) {
            Deque<Character> stack = new ArrayDeque<>();
            for (char c : s.toCharArray()) {
                if (c == '(') stack.push(')');
                else if (c == '[') stack.push(']');
                else if (c == '{') stack.push('}');
                else if (stack.isEmpty() || stack.pop() != c) return false;
            }
            return stack.isEmpty();
        }
        // "{[()]}" -> true,  "([)]" -> false,  "((" -> false
      `),
      code("Next greater element (monotonic stack)", "java", `
        // For each element, the first larger element to its right, or -1.
        public int[] nextGreater(int[] nums) {
            int[] result = new int[nums.length];
            Arrays.fill(result, -1);
            Deque<Integer> stack = new ArrayDeque<>();      // holds indexes waiting for an answer
            for (int i = 0; i < nums.length; i++) {
                while (!stack.isEmpty() && nums[i] > nums[stack.peek()]) {
                    result[stack.pop()] = nums[i];
                }
                stack.push(i);
            }
            return result;
        }
        // [4, 5, 2, 25] -> [5, 25, 25, -1]
      `),
      text(`
        ## Queue: “first come, first served”
        First in, first out. Used for breadth-first search, task processing and rate limiting. In Java: Queue<Integer> q = new ArrayDeque<>(); with offer and poll.

        ## Linked lists: pointer manipulation
        Interviewers use linked lists to check you can handle references carefully. Draw boxes and arrows before you code.
      `),
      code("Node, and reversing a list", "java", `
        class ListNode {
            int val;
            ListNode next;
            ListNode(int val) { this.val = val; }
        }

        public ListNode reverse(ListNode head) {
            ListNode prev = null, curr = head;
            while (curr != null) {
                ListNode next = curr.next;   // 1. remember the rest
                curr.next = prev;            // 2. flip the arrow
                prev = curr;                 // 3. move prev forward
                curr = next;                 // 4. move curr forward
            }
            return prev;                     // the old tail is the new head
        }
        // 1 -> 2 -> 3 -> null  becomes  3 -> 2 -> 1 -> null
      `),
      code("Detect a cycle, and find the middle (slow and fast pointers)", "java", `
        public boolean hasCycle(ListNode head) {
            ListNode slow = head, fast = head;
            while (fast != null && fast.next != null) {
                slow = slow.next;           // 1 step
                fast = fast.next.next;      // 2 steps
                if (slow == fast) return true;   // fast lapped slow: a loop
            }
            return false;
        }

        public ListNode middle(ListNode head) {
            ListNode slow = head, fast = head;
            while (fast != null && fast.next != null) {
                slow = slow.next;
                fast = fast.next.next;
            }
            return slow;   // when fast reaches the end, slow is halfway
        }
      `),
      iq("How would you implement an LRU cache?", `
        Use a **HashMap** from key to node for O(1) lookup, plus a **doubly linked list** ordered by recent use: move a node to the front on every get or put, and remove from the tail when the cache is full. Both operations are O(1). In Java, a LinkedHashMap with accessOrder = true and an overridden removeEldestEntry does exactly this, and saying so is a good bonus.
      `),
      quiz("What does isValid(\"(]\") return?", ["false", "true", "It throws an exception", "It loops forever"], "'(' pushes ')'. Then ']' pops ')' and they don’t match, so it returns false."),
      quiz("Why does the slow/fast pointer method detect a cycle?", ["Inside a loop the fast pointer gains one node per step, so it must catch the slow one", "Fast pointers skip null nodes", "It counts nodes and compares with the list size", "It marks visited nodes"], "The gap shrinks by one every step inside the cycle, so they meet. It uses O(1) extra space."),
    ]),
    lesson("se-l14", "Binary search, recursion, sorting and trees", 30, [
      code("Binary search, written safely", "java", `
        public int binarySearch(int[] sorted, int target) {
            int lo = 0, hi = sorted.length - 1;
            while (lo <= hi) {
                int mid = lo + (hi - lo) / 2;      // not (lo + hi) / 2, which can overflow
                if (sorted[mid] == target) return mid;
                if (sorted[mid] < target) lo = mid + 1;
                else hi = mid - 1;
            }
            return -1;
        }
      `),
      text(`
        Binary search works on anything **sorted or monotonic**, not just arrays: “the first day the stock went above ₹500”, “the minimum capacity to ship within D days”. If you can say “everything after some point is yes”, you can binary-search it.

        ## Recursion: a base case and a smaller problem
        Every recursive function needs a **base case** that stops it, and each call must move towards it. Naive recursive Fibonacci recomputes the same values exponentially; **memoisation** stores answers so each is computed once (the start of dynamic programming).
      `),
      code("Fibonacci: from exponential to linear", "java", `
        // O(2^n): fib(40) takes seconds
        int fib(int n) {
            if (n <= 1) return n;
            return fib(n - 1) + fib(n - 2);
        }

        // O(n) with memoisation
        long fibMemo(int n, long[] memo) {
            if (n <= 1) return n;
            if (memo[n] != 0) return memo[n];
            return memo[n] = fibMemo(n - 1, memo) + fibMemo(n - 2, memo);
        }

        // O(n) time, O(1) space: just keep the last two
        long fibIter(int n) {
            long a = 0, b = 1;
            for (int i = 0; i < n; i++) { long t = a + b; a = b; b = t; }
            return a;
        }
      `),
      text(`
        ## Sorting you must be able to explain
        - **Bubble, selection, insertion:** O(n²). Insertion sort is fast on nearly sorted data.
        - **Merge sort:** split in half, sort each, merge. O(n log n) always, needs O(n) extra space, **stable**.
        - **Quick sort:** pick a pivot, partition, recurse. O(n log n) on average, O(n²) worst case (bad pivots), in place.
        - Java’s Arrays.sort uses a dual-pivot quicksort for primitives and a merge-sort variant (TimSort) for objects, which is why sorting objects is stable.
      `),
      code("Merge two sorted arrays (the heart of merge sort)", "java", `
        public int[] merge(int[] a, int[] b) {
            int[] out = new int[a.length + b.length];
            int i = 0, j = 0, k = 0;
            while (i < a.length && j < b.length) out[k++] = a[i] <= b[j] ? a[i++] : b[j++];
            while (i < a.length) out[k++] = a[i++];
            while (j < b.length) out[k++] = b[j++];
            return out;
        }
      `),
      text(`
        ## Trees
        A **binary search tree** keeps smaller values on the left and larger on the right, so an **in-order** traversal visits values in sorted order. Know the three depth-first orders and breadth-first (level order).
      `),
      code("Tree basics", "java", `
        class TreeNode { int val; TreeNode left, right; TreeNode(int v) { val = v; } }

        // In-order: left, root, right (sorted order for a BST)
        void inorder(TreeNode node, List<Integer> out) {
            if (node == null) return;
            inorder(node.left, out);
            out.add(node.val);
            inorder(node.right, out);
        }

        // Height of a tree
        int height(TreeNode node) {
            if (node == null) return 0;
            return 1 + Math.max(height(node.left), height(node.right));
        }

        // Level-order (BFS) with a queue
        List<List<Integer>> levels(TreeNode root) {
            List<List<Integer>> result = new ArrayList<>();
            if (root == null) return result;
            Queue<TreeNode> q = new ArrayDeque<>();
            q.offer(root);
            while (!q.isEmpty()) {
                int size = q.size();
                List<Integer> level = new ArrayList<>();
                for (int i = 0; i < size; i++) {
                    TreeNode n = q.poll();
                    level.add(n.val);
                    if (n.left != null) q.offer(n.left);
                    if (n.right != null) q.offer(n.right);
                }
                result.add(level);
            }
            return result;
        }
      `),
      cards("Complexities to remember", [
        ["Binary search", "O(log n) time"],
        ["Merge sort", "O(n log n) always; O(n) extra space; stable"],
        ["Quick sort", "O(n log n) average; O(n²) worst; in place"],
        ["BST search", "O(log n) if balanced; O(n) if it degrades into a line"],
        ["BFS / DFS on a tree", "O(n): every node visited once"],
        ["HashMap get/put", "O(1) average"],
      ]),
      quiz("Why write mid = lo + (hi - lo) / 2?", ["(lo + hi) can overflow int for very large indexes", "It is faster to compute", "It rounds up instead of down", "Java requires it"], "lo + hi can exceed Integer.MAX_VALUE; the subtraction form can’t."),
      quiz("In-order traversal of a binary search tree gives the values in which order?", ["Sorted ascending", "Level by level", "Reverse insertion order", "Random"], "Left subtree (smaller), node, right subtree (larger)."),
      quiz("Which sort is guaranteed O(n log n) in the worst case?", ["Merge sort", "Quick sort", "Insertion sort", "Bubble sort"], "Quick sort degrades to O(n²) with bad pivots; merge sort never does."),
    ]),
  ]),

  mod("se-m5", "OS, networks and building a backend", [
    lesson("se-l15", "Operating systems: scheduling, memory and synchronisation", 25, [
      text(`
        ## CPU scheduling, with numbers
        Three processes arrive at time 0 in the order P1, P2, P3, needing 24, 3 and 3 ms of CPU.
      `),
      code("Average waiting time", "text", `
        FCFS (first come, first served): order P1, P2, P3
          P1 waits 0, P2 waits 24, P3 waits 27      average = 51 / 3 = 17 ms

        SJF (shortest job first): order P2, P3, P1
          P2 waits 0, P3 waits 3, P1 waits 6        average =  9 / 3 =  3 ms
      `),
      text(`
        SJF gives the lowest average waiting time but needs to know job lengths and can **starve** long jobs. **Round Robin** gives each process a fixed time slice (quantum) in turn: fair and responsive, the basis of time-sharing systems. **Priority scheduling** can starve low-priority work; **ageing** (slowly raising priority while waiting) fixes that.

        ## Memory
        - **Virtual memory:** each process sees its own large address space; the OS maps it to physical RAM in fixed-size **pages** (often 4 KB).
        - **Page fault:** the page isn’t in RAM yet, so the OS loads it from disk. Normal, but slow if it happens constantly.
        - **Thrashing:** too many processes for the RAM, so the system spends its time swapping pages instead of working.
        - **Paging vs segmentation:** paging uses fixed-size blocks (no external fragmentation); segmentation uses variable-size logical units (code, stack, heap).

        ## Synchronisation tools
        - **Mutex:** a lock that one thread owns; only the owner unlocks it. Protects a critical section.
        - **Semaphore:** a counter. A counting semaphore of 5 lets up to 5 threads use a pool of 5 database connections; a binary semaphore behaves like a lock but can be signalled by another thread.
        - The **producer–consumer** problem (a bounded buffer) is the classic semaphore question.
      `),
      iq("What happens when you run a program?", `
        The OS loader reads the executable, creates a **process** with its own virtual address space, maps the code and data, sets up a stack and a heap, and creates the main **thread**. The scheduler then gives it CPU time. For Java, the process is the JVM, which loads your classes, interprets the bytecode and compiles hot code to machine code with the JIT compiler.
      `),
      quiz("Which scheduling algorithm gives the lowest average waiting time but can starve long jobs?", ["Shortest Job First", "First Come First Served", "Round Robin", "Priority with ageing"], "Short jobs always jump ahead, so a long job may wait indefinitely."),
      quiz("A server allows at most 10 simultaneous database connections. Which tool limits threads to 10?", ["A counting semaphore initialised to 10", "A mutex", "A deadlock", "A page table"], "Each thread acquires a permit before using a connection and releases it afterwards."),
    ]),
    lesson("se-l16", "Networks: from typing a URL to seeing the page", 25, [
      text(`
        ## The question asked in almost every interview: what happens when you type a URL?
        1. **DNS lookup:** the browser checks its cache, then the OS, then asks a DNS resolver, which asks the root, the .com servers and the domain’s own name server, and returns an IP address.
        2. **TCP connection:** a three-way handshake. The client sends SYN, the server replies SYN-ACK, the client sends ACK.
        3. **TLS handshake (for HTTPS):** the server proves its identity with a certificate, and both sides agree on encryption keys.
        4. **HTTP request:** GET /index.html with headers (cookies, accepted formats).
        5. **Server side:** a load balancer picks a server; the app reads from caches and databases and builds a response.
        6. **Response:** a status code (200 OK), headers and the HTML.
        7. **Rendering:** the browser parses HTML, fetches CSS, JavaScript and images, builds the page and runs scripts.

        ## Layers
      `),
      code("OSI and TCP/IP, with examples", "text", `
        OSI layer        TCP/IP layer    Examples
        7 Application    Application     HTTP, HTTPS, DNS, SMTP, FTP
        6 Presentation   Application     TLS encryption, JSON, compression
        5 Session        Application     session set-up and resumption
        4 Transport      Transport       TCP, UDP (ports)
        3 Network        Internet        IP, ICMP (ping), routers
        2 Data link      Link            Ethernet, Wi-Fi, MAC addresses, switches
        1 Physical       Link            cables, radio signals
      `),
      text(`
        ## TCP vs UDP
        **TCP** is connection-based, reliable and ordered: lost packets are re-sent. Used for web pages, APIs, payments and email. **UDP** sends packets with no guarantee: faster, less overhead. Used for video calls, live streaming, online games and DNS queries, where a late packet is useless anyway.

        ## HTTP essentials
        - **Methods:** GET reads, POST creates, PUT replaces, PATCH updates part, DELETE removes. GET, PUT and DELETE are **idempotent** (doing them twice has the same effect as once); POST isn’t.
        - **Status codes:** 200 OK, 201 Created, 204 No Content; 301/302 redirects; 400 Bad Request, 401 Unauthorized (not logged in), 403 Forbidden (logged in, not allowed), 404 Not Found, 409 Conflict, 429 Too Many Requests; 500 Internal Server Error, 502 Bad Gateway, 503 Service Unavailable.
        - **HTTP is stateless.** Login state travels with each request, either as a **session cookie** (the server stores the session) or a **token** such as a JWT (signed data the server can verify).
        - **HTTPS** is HTTP over TLS: encrypted and authenticated, so nobody on the café Wi-Fi can read or change your traffic.

        ## IP addressing in two minutes
        IPv4 addresses are 32 bits (192.168.1.10). Private ranges such as 10.x.x.x and 192.168.x.x are used inside networks and translated by **NAT** at the router. A /24 network has 256 addresses, 254 usable for hosts.
      `),
      quiz("A logged-in user tries to open another user’s invoice. Which status code fits?", ["403 Forbidden", "401 Unauthorized", "404 Not Found only", "500 Internal Server Error"], "They are authenticated (so not 401) but not allowed. Some APIs return 404 to avoid revealing the invoice exists; 403 is the textbook answer."),
      quiz("Which is idempotent?", ["PUT /users/42 with the full user", "POST /orders", "Both", "Neither"], "Repeating the same PUT leaves the same state. Repeating POST /orders creates duplicate orders."),
      quiz("Why do video calls usually use UDP?", ["A late packet is useless, so retransmission only adds delay", "UDP is encrypted and TCP isn’t", "TCP can’t carry audio", "UDP guarantees order"], "Real-time media prefers fresh data over complete data."),
    ]),
    lesson("se-l17", "Build a REST API with Spring Boot", 30, [
      text(`
        Most Java fresher roles in Indian IT work on **Spring Boot** services. You should be able to explain, and write, a small API. A typical service has three layers:
        - **Controller:** HTTP in and out. Validates input and maps errors to status codes.
        - **Service:** business rules. No HTTP details here.
        - **Repository:** database access, usually Spring Data JPA.

        Spring creates these objects and **injects** them into each other (dependency injection), so classes don’t build their own dependencies, which also makes them easy to test.
      `),
      code("Entity and repository", "java", `
        @Entity
        public class Student {
            @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
            private Long id;
            private String name;
            @Column(unique = true) private String email;
            // getters and setters ...
        }

        public interface StudentRepository extends JpaRepository<Student, Long> {
            Optional<Student> findByEmail(String email);   // Spring writes the query from the name
        }
      `),
      code("Request validation and the service", "java", `
        public record CreateStudentRequest(
            @NotBlank String name,
            @Email @NotBlank String email) {}

        @Service
        public class StudentService {
            private final StudentRepository repo;
            public StudentService(StudentRepository repo) { this.repo = repo; }   // constructor injection

            @Transactional
            public Student create(CreateStudentRequest req) {
                if (repo.findByEmail(req.email()).isPresent())
                    throw new DuplicateEmailException(req.email());
                Student s = new Student();
                s.setName(req.name());
                s.setEmail(req.email());
                return repo.save(s);
            }

            public Optional<Student> find(Long id) { return repo.findById(id); }
        }
      `),
      code("Controller and error handling", "java", `
        @RestController
        @RequestMapping("/api/students")
        public class StudentController {
            private final StudentService service;
            public StudentController(StudentService service) { this.service = service; }

            @GetMapping("/{id}")
            public ResponseEntity<Student> get(@PathVariable Long id) {
                return service.find(id)
                    .map(ResponseEntity::ok)                       // 200 with the body
                    .orElse(ResponseEntity.notFound().build());    // 404
            }

            @PostMapping
            public ResponseEntity<Student> create(@Valid @RequestBody CreateStudentRequest req) {
                Student saved = service.create(req);               // invalid body -> 400 automatically
                return ResponseEntity.created(URI.create("/api/students/" + saved.getId())).body(saved);   // 201
            }
        }

        @RestControllerAdvice
        class ApiErrors {
            @ExceptionHandler(DuplicateEmailException.class)
            ResponseEntity<Map<String, String>> duplicate(DuplicateEmailException e) {
                return ResponseEntity.status(HttpStatus.CONFLICT)              // 409
                    .body(Map.of("error", "A student with this email already exists"));
            }
        }
      `),
      scenario("A production bug: customers charged twice", `
        Customers on slow mobile networks tap **Pay** again when the screen hangs, and some are charged twice. POST is not idempotent, so each tap creates a new payment.

        **The fix used by real payment systems:** the app generates an **idempotency key** (a UUID) once per checkout and sends it in a header. The server stores the key with the result of the first request; a repeat with the same key returns the stored result instead of charging again. A unique constraint on the key in the database protects against two requests racing each other.
      `),
      iq("What is the N+1 query problem?", `
        You load 100 orders with one query, then the code touches order.getCustomer() for each, firing 100 more queries: 101 in total. It happens with lazy-loaded JPA relationships. Fix it with a **join fetch** (or an entity graph) that loads orders and customers in one query, and watch the SQL logs while developing.
      `),
      iq("@Component, @Service, @Repository and @Controller: what is the difference?", `
        All four make a class a Spring bean. **@Service** and **@Controller/@RestController** mainly document the layer; **@RestController** also writes return values as JSON. **@Repository** additionally translates database exceptions into Spring’s DataAccessException hierarchy.
      `),
      quiz("A POST arrives with an invalid email and the controller uses @Valid. What does the client get by default?", ["400 Bad Request", "500 Internal Server Error", "201 Created", "404 Not Found"], "Bean validation fails before your method runs, and Spring returns 400."),
      quiz("Where should the rule “an email can’t be registered twice” live?", ["The service layer, backed by a unique constraint in the database", "Only in the controller", "Only in the frontend", "In the JPA entity’s getter"], "Business rules belong in the service; the database constraint is the final guard against races."),
    ]),
    lesson("se-l18", "Git, testing and debugging like a working engineer", 25, [
      code("The team workflow, every day", "bash", `
        git switch main && git pull               # start from the latest main
        git switch -c feature/student-search      # one branch per task
        # ...make a small change...
        git add -p                                # review each change before staging
        git commit -m "Add search by email to StudentRepository"
        git pull --rebase origin main             # replay your work on top of the latest main
        git push -u origin feature/student-search
        # open a pull request; respond to review; it gets merged
      `),
      text(`
        **Merge conflicts** happen when two branches change the same lines. Git marks the region with <<<<<<<, ======= and >>>>>>>; you decide the correct final code, delete the markers, test, then add and commit.

        **Undoing safely:** git revert creates a new commit that undoes an old one, which is safe on shared branches. git reset moves the branch pointer and rewrites history: fine on your own unpushed work, dangerous on shared branches. Never force-push to main.

        **Never commit secrets.** Passwords and API keys go in environment variables, and files like .env go in .gitignore. A leaked key in Git history must be rotated, because deleting the file later doesn’t remove it from history.

        ## Unit tests with JUnit 5
        A test proves your code works now and keeps working after other people change it.
      `),
      code("Testing the Wallet from lesson 4", "java", `
        class WalletTest {
            @Test
            void addMoneyIncreasesBalance() {
                Wallet w = new Wallet();
                w.addMoney(50_000);
                assertEquals(50_000, w.getBalancePaise());
            }

            @Test
            void payingMoreThanBalanceIsRejected() {
                Wallet w = new Wallet();
                w.addMoney(10_000);
                assertThrows(IllegalStateException.class, () -> w.pay(20_000));
                assertEquals(10_000, w.getBalancePaise());   // and nothing changed
            }
        }
      `),
      text(`
        ## Reading a stack trace
        Start at the **first line** (the exception and message), then find the **first line from your own code** (your package name). That is usually where to look.
      `),
      code("A real-looking production error", "text", `
        java.lang.NullPointerException: Cannot invoke "String.toLowerCase()" because "email" is null
            at com.college.portal.StudentService.normalise(StudentService.java:58)
            at com.college.portal.StudentService.create(StudentService.java:31)
            at com.college.portal.StudentController.create(StudentController.java:24)
            at java.base/jdk.internal.reflect...
      `),
      scenario("Debugging it like a professional", `
        1. **Read:** email was null at StudentService line 58, called from create() at line 31.
        2. **Reproduce:** send the same request locally; the mobile app sends no email field for guest sign-ups.
        3. **Fix the root cause:** validate the request (@NotBlank on email) so bad input gets a 400, instead of wrapping line 58 in try–catch.
        4. **Prevent it returning:** add a test that posts a request without an email and expects 400.
        5. **Tell the team:** a one-line note in the pull request about why it happened.
      `),
      quiz("You pushed a bad commit to the shared main branch. What is the safe way to undo it?", ["git revert <commit>", "git reset --hard HEAD~1 then git push --force", "Delete the repository and re-clone", "Edit the commit on GitHub"], "revert adds a new commit that undoes the change without rewriting shared history."),
      quiz("Your API key was committed and pushed last week. What must you do?", ["Rotate (revoke and replace) the key, then remove it from the code", "Delete the file in a new commit; that is enough", "Make the repository private", "Nothing if nobody noticed"], "The key is still in Git history and may already be copied. Rotating it is the only real fix."),
    ]),
  ]),

  mod("se-m6", "Interviews in the AI era", [
    lesson("se-l19", "AI coding tools: use them, own the code", 20, [
      text(`
        Employers now expect freshers to work well with AI coding assistants, and many job posts mention them. At the same time, **online tests usually ban AI tools**, and interviewers check that you understand what you submit.

        A healthy workflow:
        1. Ask the assistant for an approach or a first draft, not a finished answer you won’t read.
        2. Read every line. If you can’t explain a line, don’t submit it.
        3. Test edge cases yourself: empty input, very large input, nulls, duplicates.
        4. Never paste company code, passwords or customer data into a public AI tool.

        ## Review this AI-generated code
        An assistant wrote this login lookup. It compiles and works for normal emails. Find the problem before reading on.
      `),
      code("AI draft", "java", `
        public User findByEmail(String email) throws SQLException {
            String sql = "SELECT * FROM users WHERE email = '" + email + "'";
            try (Statement st = connection.createStatement()) {
                ResultSet rs = st.executeQuery(sql);
                return rs.next() ? map(rs) : null;
            }
        }
      `),
      text(`
        **SQL injection.** If someone enters x' OR '1'='1 as the email, the query becomes WHERE email = 'x' OR '1'='1' and returns every user. Always use **parameterised queries**:
      `),
      code("The fix", "java", `
        public Optional<User> findByEmail(String email) throws SQLException {
            String sql = "SELECT id, name, email FROM users WHERE email = ?";
            try (PreparedStatement ps = connection.prepareStatement(sql)) {
                ps.setString(1, email);                 // data, never SQL
                try (ResultSet rs = ps.executeQuery()) {
                    return rs.next() ? Optional.of(map(rs)) : Optional.empty();
                }
            }
        }
      `),
      text("Notice the other improvements a good reviewer makes: the ResultSet is now closed too, it selects only the needed columns, and it returns Optional instead of null."),
      warn("Proctored tests", "Using AI tools, a second device or outside help in a proctored online test can get you disqualified, sometimes for future drives too. Practise without help so the real test feels familiar."),
      iq("How do you use AI tools in your work?", `
        Be specific and honest: “I use an assistant to draft boilerplate and explain unfamiliar APIs. I read every line, write or run tests for edge cases, and I never paste credentials or private code. In my project, it suggested a query built with string concatenation, and I replaced it with a prepared statement.” A concrete story beats a general claim.
      `),
      quiz("An assistant’s function passes your one test. What next?", ["Read it, test edge cases and make sure you can explain it", "Submit it", "Ask the AI if it is correct and submit if it says yes", "Rename variables so it looks original"], "You are responsible for every line you submit."),
      quiz("Which input exploits the AI draft above?", ["x' OR '1'='1", "asha@example.com", "an empty string", "a very long valid email"], "The quote closes the string and OR '1'='1' makes the condition always true."),
    ]),
    lesson("se-l20", "Your project and a first system design", 25, [
      text(`
        ## The project deep-dive
        Your resume project is usually the **first** technical question, and the one you control completely. Prepare a 2-minute story for each project:
        - **Problem:** what it does and for whom.
        - **Architecture:** frontend, backend, database, where it runs. Be able to sketch it.
        - **Your part:** be precise. “I built the login and payment APIs,” not “we made an app.”
        - **One hard problem:** what broke, how you found it, how you fixed it.
        - **Numbers:** users, records, response time, anything real.
        - **What you’d change:** shows maturity.

        Expect follow-ups such as: Why this database? What happens if two users book the last seat at once? How would you handle 100 times more users? Where are passwords stored? (Answer: hashed with a slow algorithm like bcrypt, never encrypted or plain.)

        ## System design for freshers: a URL shortener
        Product companies sometimes ask a light design question. Use this structure.
      `),
      code("Design walk-through", "text", `
        1. Requirements    Shorten a long URL; redirect short -> long; custom aliases (optional);
                           links can expire. Reads (redirects) are ~100x more than writes.
        2. API             POST /api/links {longUrl}  -> 201 {shortCode}
                           GET  /{shortCode}          -> 302 redirect to longUrl
        3. Data            links(id BIGINT PK, short_code VARCHAR(10) UNIQUE, long_url TEXT,
                                 created_at, expires_at)
        4. Short code      Encode the numeric id in base62 (0-9, a-z, A-Z):
                           7 characters = 62^7 = about 3.5 lakh crore codes
        5. Scale           Cache hot codes in Redis (read-heavy); read replicas for the database;
                           rate-limit link creation to stop spam
        6. Trade-offs      301 is cached by browsers (fewer hits, but no click analytics);
                           302 lets you count clicks
      `),
      tip("Think out loud", "In design questions there is no single right answer. Interviewers score how you clarify requirements, make a simple design first, and explain trade-offs. Start simple and add a cache or a queue only when you can say what problem it solves."),
      quiz("Which project answer is strongest?", ["“I built the payment API in Spring Boot. Duplicate payments were happening, so I added an idempotency key and the problem stopped.”", "“We made an e-commerce app with many features.”", "“It was a group project, so I am not sure about the backend.”", "“I mostly used tutorials.”"], "Specific ownership, a real problem and a result is what interviewers remember."),
      quiz("How should user passwords be stored?", ["Hashed with a slow, salted algorithm such as bcrypt", "Encrypted with AES so admins can read them", "In plain text in a protected table", "Base64-encoded"], "Hashing is one-way; a slow, salted hash makes stolen hashes expensive to crack. Base64 is not security at all."),
    ]),
    lesson("se-l21", "Real interview questions: rapid fire and HR", 25, [
      text(`
        These are questions freshers report again and again from technical and HR rounds at Indian IT companies. Go through the cards until you can answer each in two or three sentences without looking.
      `),
      cards("Technical rapid fire", [
        ["JDK vs JRE vs JVM", "JVM runs bytecode; JRE = JVM + libraries to run programs; JDK = JRE + compiler and tools to build them"],
        ["Why is Java platform-independent?", "It compiles to bytecode, which any OS’s JVM can run"],
        ["== vs equals()", "== compares references (or primitive values); equals() compares content"],
        ["ArrayList vs LinkedList", "ArrayList: fast random access; LinkedList: fast insert/remove at the ends, slow access by index"],
        ["HashMap vs ConcurrentHashMap", "HashMap is not thread-safe; ConcurrentHashMap is, with fine-grained locking, and allows no nulls"],
        ["final vs finally vs finalize", "Can’t change/extend; block that always runs; deprecated GC hook"],
        ["Checked vs unchecked", "Checked must be handled or declared (IOException); unchecked extend RuntimeException"],
        ["Primary vs unique key", "Both unique; a table has one primary key (not null) and can have many unique keys (may allow NULL)"],
        ["WHERE vs HAVING", "WHERE filters rows before grouping; HAVING filters groups after"],
        ["Process vs thread", "Process: own memory; threads: share the process’s memory"],
        ["TCP vs UDP", "TCP reliable and ordered; UDP fast with no guarantees"],
        ["GET vs POST", "GET reads, has no body, is cacheable and idempotent; POST sends data and creates"],
        ["401 vs 403", "401: not authenticated; 403: authenticated but not allowed"],
        ["Stack vs heap memory", "Stack: method frames and locals, per thread; heap: objects, shared, garbage collected"],
        ["Deadlock conditions", "Mutual exclusion, hold and wait, no pre-emption, circular wait"],
        ["Normalisation", "Removing redundancy so each fact is stored once (1NF, 2NF, 3NF)"],
      ]),
      text(`
        ## HR questions, with answers that work
        **“Tell me about yourself.”** 60–90 seconds: name, degree and college; your strongest project with one result; the skill you are proudest of; why this role. Skip family details and don’t recite your CV.
      `),
      code("A sample self-introduction (adapt it, don’t memorise it)", "text", `
        I'm Rohan, a final-year B.Tech Computer Science student from Pune, with a CGPA of 7.8.
        My main project is a hostel-booking web app in Spring Boot and React. I built the booking
        API and fixed a bug where two students could book the same bed, using a database
        constraint and a transaction. About 200 students in my hostel used it last semester.
        I enjoy backend work and SQL, and I've practised DSA on about 150 problems.
        I'm applying for this role because I want to work on large systems used by real customers,
        and your training programme would help me grow quickly.
      `),
      text(`
        - **“Why should we hire you?”** Give proof, not adjectives: a project, a score, something you learned fast.
        - **“Are you willing to relocate / work in shifts?”** Answer honestly. If you have a real constraint, say it calmly; a false yes causes trouble later.
        - **“There is a service agreement (bond). Are you okay with it?”** Ask for the exact terms (duration and amount) and read the offer letter before you agree.
        - **“What is your weakness?”** A real one with what you are doing about it: “I used to freeze when speaking in groups, so I joined my college’s debate club.”
        - **“Where do you see yourself in five years?”** Growth in the company: “a strong engineer who has led a module and mentors new joiners.”
        - **Gap in education?** One honest sentence and what you did during it.

        **Always ask one good question at the end:** “What does a new joiner’s first three months look like on this team?” or “Which technologies would I work with in training?”
      `),
      tip("Practise out loud", "Record your self-introduction on your phone three times. Listen back for filler words and speed. Your live mock interview starts with exactly this."),
      quiz("The interviewer asks, “Why should we hire you?” Which answer is strongest?", ["“I built a booking app that 200 students used, and I fixed a double-booking bug with a transaction. I learn fast and finish what I start.”", "“I am hard-working, sincere and a quick learner.”", "“Because I really need this job.”", "“I am better than the other candidates.”"], "Evidence beats adjectives. One real example makes every other claim believable."),
      points(["Know your project end to end", "Answer technical questions in two or three clear sentences, then an example", "Be honest about relocation, shifts and the bond", "Ask one thoughtful question at the end"]),
    ]),
  ]),
];
