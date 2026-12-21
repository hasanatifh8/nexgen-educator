import type { Course, Program } from "../../catalog";
import { kit, md } from "../kit";
import { HR_PREP, aptitudeSet, questions } from "./shared";

const { lesson, mod, text, tip, warn, points, scenario, quiz, cards, activity, choices } = kit();
const code = (title: string, language: string, body: string) => ({ type: "code" as const, title, language, body: md(body) });
const q = questions("se");

export const SE_PROGRAM: Program = {
  id: "role-ready-software-engineer",
  title: "Role-Ready: Software Engineer (IT Services & Product)",
  category: "Role-Ready Tracks",
  level: "Intermediate",
  price: 0,
  description:
    "Get ready for fresher Software Engineer hiring at Indian IT companies: the aptitude round, core CS (OOP, DBMS/SQL, OS, networks), the coding round and the technical and HR interviews, with two mock exams and a live mock interview.",
  exam: {
    minutes: 40,
    passPercent: 70,
    questions: [
      q("m2-01", "What is the time complexity of finding an element in a sorted array of n elements using binary search?", ["O(log n)", "O(n)", "O(n log n)", "O(1)"], "Binary search halves the search space each step, so it needs about log₂ n steps."),
      q("m2-02", "You need to check quickly whether a username is already taken among 10 lakh users. Which structure gives average O(1) lookups?", ["A hash set", "A sorted linked list", "An unsorted array", "A stack"], "Hash-based sets and maps give average constant-time lookups. A sorted array would need binary search (O(log n)); lists and stacks need a scan."),
      q("m2-03", "Which approach finds whether an array has two numbers adding up to a target in O(n) time?", ["Walk the array once, storing seen numbers in a hash set and checking for target − current", "Check every pair with two nested loops", "Sort the array and pick the first two elements", "Use recursion on every subset"], "Storing what you have seen lets you answer “have I seen the complement?” in O(1), giving O(n) overall. Nested loops are O(n²)."),
      q("m2-04", "Which data structure is the natural fit for checking whether brackets in “{[()]}” are balanced?", ["Stack", "Queue", "Heap", "Graph"], "Push each opening bracket and pop when a closing one arrives; the last opened must close first, which is LIFO."),
      q("m2-05", "What does this pseudocode print?\nsum = 0\nfor i = 1 to 5:\n  if i % 2 == 0: continue\n  sum = sum + i\nprint sum", ["9", "15", "6", "5"], "Even values are skipped, so sum = 1 + 3 + 5 = 9."),
      q("m2-06", "A function calls itself without a base case. What happens when it runs?", ["It keeps calling itself until the call stack overflows", "It returns 0", "The compiler fixes it automatically", "It runs once and stops"], "Every recursive function needs a base case; without one, each call adds a stack frame until a stack overflow error."),
      q("m2-07", "In Java, a class Dog extends Animal and both define speak(). Calling speak() on an Animal reference that holds a Dog runs Dog’s version. This is…", ["Runtime polymorphism (method overriding)", "Method overloading", "Encapsulation", "Multiple inheritance"], "The method chosen depends on the actual object at runtime: overriding gives runtime (dynamic) polymorphism. Overloading is resolved at compile time."),
      q("m2-08", "Which statement about an abstract class and an interface in Java (8 and later) is correct?", ["An abstract class can hold instance state and constructors; an interface cannot hold instance state", "An interface can have constructors", "A class can extend many abstract classes", "Interfaces cannot have any method bodies at all"], "Interfaces can have default and static methods since Java 8 but no instance fields or constructors. A class extends one class but can implement many interfaces."),
      q("m2-09", "Making a class’s fields private and exposing them only through methods is called…", ["Encapsulation", "Abstraction", "Inheritance", "Polymorphism"], "Encapsulation hides internal state and controls access through methods, so the object can protect its own rules."),
      q("m2-10", "Table Employee(id, name, dept, salary). Which query returns departments with more than 5 employees?", ["SELECT dept FROM Employee GROUP BY dept HAVING COUNT(*) > 5", "SELECT dept FROM Employee WHERE COUNT(*) > 5 GROUP BY dept", "SELECT dept FROM Employee GROUP BY dept WHERE COUNT(*) > 5", "SELECT COUNT(dept) > 5 FROM Employee"], "WHERE filters rows before grouping and cannot use aggregates; HAVING filters groups after GROUP BY."),
      q("m2-11", "Which query returns the second-highest salary from Employee?", ["SELECT MAX(salary) FROM Employee WHERE salary < (SELECT MAX(salary) FROM Employee)", "SELECT salary FROM Employee ORDER BY salary LIMIT 2", "SELECT MAX(salary) - 1 FROM Employee", "SELECT TOP 2 salary FROM Employee"], "Take the maximum of all salaries below the overall maximum. This also handles ties at the top. (Window functions like DENSE_RANK are another accepted answer.)"),
      q("m2-12", "An INNER JOIN between Orders and Customers on customer_id returns…", ["Only orders that have a matching customer", "All customers, even with no orders", "All orders, even without a matching customer", "Every combination of rows from both tables"], "INNER JOIN keeps matching rows only. LEFT JOIN keeps all rows from the left table; a CROSS JOIN gives every combination."),
      q("m2-13", "A bank transfer debits one account, then the server crashes before crediting the other. Which ACID property makes the database undo the debit?", ["Atomicity", "Isolation", "Durability", "Consistency of the schema"], "Atomicity means a transaction happens fully or not at all, so a half-done transfer is rolled back."),
      q("m2-14", "Why do we normalise a database to 3NF?", ["To remove duplicated data so updates don’t leave copies out of sync", "To make every query faster", "To store everything in one table", "To encrypt the data"], "Normalisation removes redundancy and update anomalies. It can make some reads need joins, which is why reporting systems sometimes denormalise."),
      q("m2-15", "What is the key difference between a process and a thread?", ["Threads of the same process share its memory; separate processes have their own memory", "Threads cannot run at the same time", "A process is always faster than a thread", "Threads cannot share data"], "Threads are lighter and share the process’s address space, which is fast but needs care (locks) to avoid race conditions."),
      q("m2-16", "Two threads each hold one lock and wait forever for the other’s lock. This is a…", ["Deadlock", "Race condition", "Memory leak", "Page fault"], "A deadlock is a cycle of waiting. A common fix is to always take locks in the same order."),
      q("m2-17", "A video call app prefers speed over guaranteed delivery of every packet. Which transport protocol suits it?", ["UDP", "TCP", "FTP", "SMTP"], "UDP has no handshake or retransmission, so it is faster; a dropped video frame is better than a late one. TCP guarantees ordered, reliable delivery."),
      q("m2-18", "A REST API call to create a new order succeeds. Which response is most appropriate?", ["201 Created", "200 OK with an empty body", "204 No Content", "302 Found"], "201 Created signals a new resource, usually with its location or body. 4xx means a client error; 5xx a server error."),
      q("m2-19", "Which HTTP method should be idempotent and is used to fully replace a resource?", ["PUT", "POST", "PATCH", "CONNECT"], "Sending the same PUT twice leaves the resource in the same state. POST typically creates something new on every call."),
      q("m2-20", "You committed to the wrong branch and haven’t pushed. Which is the safe way to start a new feature branch from your current work?", ["git switch -c feature-login (or git checkout -b feature-login)", "git push --force", "Delete the .git folder", "git reset --hard origin/main"], "Creating a branch keeps your commits. Force-pushing or hard resets can destroy work."),
      q("m2-21", "An AI coding assistant suggests a function that passes your one test case. What should you do before raising the pull request?", ["Read every line, test edge cases (empty input, large input, nulls) and make sure you can explain it", "Merge it, because the test passed", "Ask the AI if it is correct and merge if it says yes", "Rename the variables so it looks like your code"], "You own any code you submit. Interviewers increasingly ask candidates to explain or extend code; AI-written code you can’t explain is a red flag."),
      q("m2-22", "Which is a SQL injection risk?", ["Building a query by joining user input into the SQL string", "Using prepared statements with parameters", "Using an ORM with bound parameters", "Validating input length"], "Parameterised queries keep data separate from SQL code. Concatenating input lets an attacker change the query."),
      q("m2-23", "Your Java program throws a NullPointerException in production. What is the best first step?", ["Read the stack trace to find the exact line and check which reference was null", "Wrap the whole program in try–catch and ignore errors", "Restart the server until it goes away", "Rewrite the module in another language"], "The stack trace points to the failing line. Fix the root cause (a missing check or a value that should never be null) rather than hiding the error."),
      q("m2-24", "Which sorting algorithm has O(n log n) time in the worst case?", ["Merge sort", "Quick sort", "Bubble sort", "Insertion sort"], "Merge sort is O(n log n) in every case. Quick sort is O(n log n) on average but O(n²) in its worst case."),
      q("m2-25", "In an interview you are given a problem you have never seen. What do interviewers at IT companies want to see first?", ["You restate the problem, ask about edge cases and explain a simple approach before coding", "Silence while you type the final answer", "An immediate optimal solution or nothing", "You say you will look it up later"], "Interviewers score your thinking: clarify, start with a brute-force idea, then improve it, talking as you go."),
    ],
  },
  track: {
    role: "Software Engineer",
    demand:
      "Software Engineer is #3 on LinkedIn’s Jobs on the Rise India 2026 list (January 2026), and it is the main fresher role at India’s large IT services companies.",
    hiringProcess: [
      "Online test: quantitative aptitude, logical reasoning and English, often with 1–3 coding problems (for example TCS NQT, Infosys, Accenture, Cognizant GenC).",
      "Communication round at several companies (spoken and written English). Many candidates are eliminated here, not in coding.",
      "Technical interview: your resume projects, OOP, DBMS and SQL, OS and networking basics, and a small coding problem.",
      "HR interview: self-introduction, relocation, shifts, the service agreement and document checks.",
      "Typical eligibility: 60% (or 6.0 CGPA) in 10th, 12th and graduation, and no active backlogs. Check each company’s own rules.",
    ],
    practice: {
      minutes: 30,
      passPercent: 60,
      questions: [
        ...aptitudeSet("se"),
        q("m1-01", "What does this pseudocode print?\nx = 5\nfor i = 1 to 3:\n  x = x + i\nprint x", ["11", "8", "6", "14"], "x becomes 5 + 1 = 6, then 6 + 2 = 8, then 8 + 3 = 11."),
        q("m1-02", "Which data structure works Last-In, First-Out?", ["Stack", "Queue", "Array", "Tree"], "A stack is LIFO, like a pile of plates. A queue is First-In, First-Out."),
        q("m1-03", "What is the time complexity of binary search?", ["O(log n)", "O(n)", "O(n²)", "O(1)"], "Each step halves the remaining elements."),
        q("m1-04", "Which SQL clause filters groups after GROUP BY?", ["HAVING", "WHERE", "ORDER BY", "LIMIT"], "WHERE filters rows before grouping; HAVING filters the grouped results."),
        q("m1-05", "Two methods in a class share a name but take different parameters. This is…", ["Method overloading", "Method overriding", "Inheritance", "Abstraction"], "Overloading: same name, different parameter lists, chosen at compile time."),
        q("m1-06", "Which protocol guarantees that data arrives complete and in order?", ["TCP", "UDP", "IP", "HTTP/3 only"], "TCP uses acknowledgements and retransmission for reliable, ordered delivery."),
        q("m1-07", "Which Git command creates a new branch and switches to it?", ["git checkout -b new-branch", "git commit -m new-branch", "git merge new-branch", "git clone new-branch"], "git checkout -b (or the newer git switch -c) creates and switches in one step."),
        q("m1-08", "What does a primary key guarantee in a table?", ["Each row is uniquely identified and the value is never NULL", "The column is encrypted", "The table is sorted alphabetically", "The column can repeat values"], "A primary key is unique and not null; it is how other tables refer to a row through foreign keys."),
      ],
    },
    interview: {
      minutes: 30,
      format: [
        "Introduce yourself (3 min)",
        "Your project deep-dive: what you built, your part, one hard problem you solved (7 min)",
        "Core CS questions: OOP, DBMS and SQL, OS and networks (8 min)",
        "A small coding problem, explained aloud or written in a shared editor (7 min)",
        "HR round and your questions (5 min)",
      ],
      rubric: [
        { skill: "Communication", lookFor: "Clear, structured answers in simple English; listens and answers the question asked" },
        { skill: "Core CS fundamentals", lookFor: "Explains OOP, DBMS/SQL, OS and networking basics correctly with examples" },
        { skill: "Problem solving and coding", lookFor: "Clarifies the problem, starts simple, improves the approach and talks through it" },
        { skill: "Project ownership", lookFor: "Knows their own project end to end, including trade-offs and what they would change" },
        { skill: "HR readiness", lookFor: "Confident self-introduction, honest answers on relocation, shifts and bond, good questions" },
      ],
      prep: [
        { q: "Explain the four pillars of OOP with an example from your own project.", hint: "Encapsulation, abstraction, inheritance, polymorphism. Use your project’s classes, not textbook animals, if you can." },
        { q: "What is the difference between an abstract class and an interface?", hint: "State (fields, constructors) vs a contract; one superclass vs many interfaces; default methods since Java 8." },
        { q: "Write a query to find the second-highest salary.", hint: "MAX below MAX, or DENSE_RANK() = 2. Mention how you handle ties." },
        { q: "What is normalisation? Why might a reporting system denormalise?", hint: "Remove redundancy and update anomalies; denormalise to avoid joins for fast reads." },
        { q: "Process vs thread, and what is a deadlock?", hint: "Shared memory; four conditions of deadlock; prevention by ordering locks." },
        { q: "Reverse a string, or check if it is a palindrome, without built-in reverse.", hint: "Two pointers from both ends. State the time (O(n)) and space complexity." },
        { q: "Walk me through what happens when you type a URL in a browser.", hint: "DNS lookup, TCP (and TLS) handshake, HTTP request, server response, rendering." },
        { q: "How do you use AI coding tools, and how do you check their output?", hint: "Be honest: drafts and explanations, then tests, edge cases and reading every line. Mention tests where AI is not allowed." },
        ...HR_PREP,
      ],
    },
  },
};

export const SE_COURSE: Course = {
  id: "role-ready-software-engineer-track",
  programId: SE_PROGRAM.id,
  price: 999,
  launch: {},
  title: "Role-Ready Track: Software Engineer",
  category: "Role-Ready Tracks",
  subject: "computer",
  hours: 4,
  level: "Intermediate",
  instructor: { name: "NextGen Engineering Faculty", title: "Software engineers and campus interviewers" },
  blurb:
    "Prepare for fresher Software Engineer hiring at IT companies: aptitude, OOP, DBMS and SQL, OS and networks, the coding round and interviews. Two mock exams and a live mock interview with our team.",
  overview: md(`
    **Applications per job in India have more than doubled since 2022 (LinkedIn, January 2026). The candidates who get through are the ones who have practised the exact rounds.**

    This track prepares you for the way Indian IT companies actually hire freshers for Software Engineer roles: an online aptitude and coding test, a communication round, a technical interview and an HR interview.

    **What you get**
    - **The module:** 8 short lessons on what the tests and interviews ask: aptitude shortcuts, OOP, DBMS and SQL, the coding patterns that come up again and again, OS and networks, Git and REST, using AI coding tools the right way, and answering technical and HR questions.
    - **Mock exam 1 (practice):** 20 questions in 30 minutes, like a first-round online test. Every answer is explained.
    - **Mock exam 2 (role assessment):** 25 scenario questions in 40 minutes. Passing it unlocks your live mock interview.
    - **A live mock interview:** 30 minutes on video with our interviewer, with a written scorecard on 5 skills.

    **Who it’s for:** B.E./B.Tech, BCA, MCA and B.Sc (CS/IT) final-year students, freshers and career switchers who know the basics of one programming language.

    *This track prepares you for tests and interviews. It does not promise a job, an interview call or a salary.*
  `),
  outcomes: [
    "Know each round of fresher hiring at IT companies and what it tests",
    "Solve common aptitude and reasoning questions quickly with reliable methods",
    "Explain OOP, DBMS and SQL, OS and networking basics in clear interview answers",
    "Recognise the coding patterns behind most fresher coding questions",
    "Use AI coding assistants responsibly and explain every line you submit",
    "Present your project and answer HR questions with confidence",
  ],
  modules: [
    mod("se-m1", "Module 1 · How IT companies hire freshers", [
      lesson("se-l1", "The hiring funnel, round by round", 12, [
        text(`
          Every large IT company in India hires freshers through a funnel. Each round removes people, so you need to clear **every** stage, not just the one you are best at.

          **1. Online test.** Quantitative aptitude, logical reasoning and English, often followed by 1–3 coding problems. TCS NQT, for example, has Foundation sections (numerical, verbal, reasoning) and an Advanced section with harder aptitude and coding for its higher-paying roles.

          **2. Communication assessment.** Wipro, Cognizant and Accenture test spoken and written English: a short self-introduction, listening, sentence correction or a short essay. Placement trainers report that **more candidates fail here than in coding**, because few people practise it.

          **3. Technical interview.** Expect your resume projects first, then OOP, DBMS and SQL, OS and networking basics, and a small coding problem.

          **4. HR interview.** Self-introduction, relocation, shifts, the service agreement (bond) and document checks.
        `),
        tip("Read the eligibility line first", "Most mass recruiters ask for 60% (or 6.0 CGPA) in 10th, 12th and graduation, with no active backlogs and at most a one-year gap. Check each company’s current rules before you spend time preparing for its test."),
        quiz("Which round do placement trainers say eliminates the most candidates at several IT companies?", ["The communication (English) round", "The coding round", "Document verification", "The HR round"], "Coding gets the attention, but many candidates are eliminated in the communication round because they never practise speaking or writing under time pressure."),
        points(["Prepare for every round: aptitude, communication, technical and HR", "Communication rounds are a common elimination point", "Your resume projects open most technical interviews", "Check eligibility rules before you prepare"]),
      ]),
      lesson("se-l2", "Aptitude and reasoning: methods that save minutes", 15, [
        text(`
          Aptitude sections give about one minute per question. You don’t need clever tricks. You need a **reliable method** for each common type.

          - **Percentages:** turn changes into multipliers. A 20% rise then a 20% fall is 1.2 × 0.8 = 0.96, a 4% loss.
          - **Profit and loss:** profit % is always on the **cost price**.
          - **Time and work:** add work per day. If A takes 12 days and B takes 6, together they do 1/12 + 1/6 = 1/4 a day, so 4 days.
          - **Average speed:** total distance ÷ total time. Never average the speeds.
          - **Ratios:** add the parts first. ₹1,200 in 3 : 5 means 8 parts of ₹150.
          - **Series:** write the differences under the numbers. 2, 6, 12, 20, 30 has differences 4, 6, 8, 10.
          - **Syllogisms:** draw circles. If a conclusion is only possible, it does **not** follow.
        `),
        scenario("Worked example", `
          *A train 200 m long crosses a pole in 10 seconds. What is its speed in km/h?*

          The train covers its own length: 200 m in 10 s = 20 m/s. To convert m/s to km/h, multiply by 18/5: 20 × 18 ÷ 5 = **72 km/h**.
        `),
        quiz("A train 200 m long crosses a pole in 10 seconds. What is its speed in km/h?", ["72 km/h", "20 km/h", "36 km/h", "54 km/h"], "200 m ÷ 10 s = 20 m/s, and 20 × 18/5 = 72 km/h."),
        quiz("Statements: Some phones are laptops. All laptops are tablets. Which conclusion definitely follows?", ["Some phones are tablets", "All phones are tablets", "No phone is a tablet", "All tablets are laptops"], "The phones that are laptops are also tablets, so some phones are definitely tablets."),
        activity("Your 20-minute daily drill", `
          For the next two weeks, solve 10 aptitude questions a day with a timer set to 12 minutes. Write down every mistake with the method you should have used. Mock exam 1 will show you which types to focus on.
        `),
      ]),
    ]),
    mod("se-m2", "Module 2 · Core CS that interviews ask", [
      lesson("se-l3", "OOP in plain words", 14, [
        text(`
          Interviewers rarely want textbook definitions. They want you to explain **why** each idea exists, ideally with your own project.

          - **Encapsulation:** keep data private and change it only through methods, so the object can protect its rules (a BankAccount never lets its balance go negative).
          - **Abstraction:** show what an object does, hide how. You call sendEmail() without knowing about SMTP.
          - **Inheritance:** reuse and extend behaviour (SavingsAccount extends Account). Prefer composition when “is-a” doesn’t really hold.
          - **Polymorphism:** one interface, many forms. **Overloading** (same name, different parameters) is decided at compile time; **overriding** (a subclass replaces a method) is decided at runtime.

          **Abstract class vs interface (Java):** an abstract class can hold fields and constructors and you extend only one; an interface is a contract, can have default methods since Java 8, and a class can implement many.
        `),
        cards("Quick revision", [
          ["Overloading", "Same method name, different parameters; compile-time polymorphism"],
          ["Overriding", "Subclass redefines a parent method; runtime polymorphism"],
          ["Encapsulation", "Private data plus controlled access through methods"],
          ["Interface", "A contract; a class can implement many"],
        ]),
        quiz("Which is decided at runtime?", ["Method overriding", "Method overloading", "Choosing a constructor by its parameters", "Static method calls"], "Overriding depends on the actual object at runtime. Overloading is resolved by the compiler."),
      ]),
      lesson("se-l4", "DBMS and SQL: the questions that always come", 16, [
        text(`
          Almost every technical interview includes SQL. These are the ideas to know cold:

          - **Keys:** a primary key is unique and not null; a foreign key points to another table’s primary key.
          - **Joins:** INNER keeps matches only; LEFT keeps every row from the left table; FULL keeps everything.
          - **WHERE vs HAVING:** WHERE filters rows before grouping; HAVING filters groups after GROUP BY.
          - **Normalisation:** remove duplicated data so updates can’t leave copies out of sync. 1NF: atomic values; 2NF: no partial dependency on part of a key; 3NF: no column depends on another non-key column.
          - **ACID:** Atomicity (all or nothing), Consistency, Isolation, Durability.
        `),
        text("**The classic question: find the second-highest salary.** Two accepted answers, and say why DENSE_RANK handles ties better than ROW_NUMBER:"),
        code("Answer 1: MAX below MAX", "sql", `
          SELECT MAX(salary)
          FROM Employee
          WHERE salary < (SELECT MAX(salary) FROM Employee);
        `),
        code("Answer 2: a window function", "sql", `
          SELECT DISTINCT salary FROM (
            SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS r
            FROM Employee
          ) t
          WHERE r = 2;
        `),
        quiz("Which query lists departments with an average salary above ₹50,000?", ["SELECT dept FROM Employee GROUP BY dept HAVING AVG(salary) > 50000", "SELECT dept FROM Employee WHERE AVG(salary) > 50000", "SELECT dept, AVG(salary) > 50000 FROM Employee", "SELECT dept FROM Employee ORDER BY AVG(salary)"], "Aggregates in a condition belong in HAVING, after GROUP BY."),
        quiz("A transfer debits one account and crashes before crediting the other. Which property rolls it back?", ["Atomicity", "Durability", "Isolation", "Normalisation"], "Atomicity: the whole transaction happens, or none of it does."),
      ]),
    ]),
    mod("se-m3", "Module 3 · The coding round", [
      lesson("se-l5", "Six patterns behind most fresher coding questions", 18, [
        text(`
          Fresher coding rounds draw on a small set of topics: arrays, strings, searching and sorting, stacks and queues, linked lists, simple trees, hashing and recursion. Learn the **pattern**, not 500 individual problems.

          1. **Hashing:** “have I seen this before?” in O(1). Two-sum, first non-repeating character, anagrams.
          2. **Two pointers:** one from each end, or slow and fast. Palindromes, reversing, removing duplicates from a sorted array.
          3. **Sliding window:** a moving range over an array or string. Maximum sum of k consecutive elements, longest substring without repeats.
          4. **Stack:** matching and “most recent” problems. Balanced brackets, next greater element.
          5. **Sorting first:** many problems become easy after sorting (O(n log n)). Merging intervals, finding pairs.
          6. **Recursion with a base case:** factorial, Fibonacci, tree traversals.

          Always state the **time and space complexity** of your answer. Interviewers ask.
        `),
        choices("In the interview", "You are asked to find the first non-repeating character in a string. You know a nested-loop solution. What do you do?", [
          ["Explain the O(n²) idea first, then improve it with a count map to O(n), and code that", "best", "This shows your thinking and arrives at a good solution. Interviewers score the journey, not only the final code."],
          ["Stay silent and code the nested loops", "risky", "It may work, but you’ve hidden your reasoning and missed the chance to optimise."],
          ["Say you need to look it up", "risky", "Try a simple approach first. Even a brute-force answer, explained well, earns marks."],
        ]),
        quiz("Which pattern fits “find the longest substring without repeating characters”?", ["Sliding window with a set or map", "Binary search", "A stack", "Sorting the string"], "Expand the window to the right and shrink it from the left when a character repeats."),
        quiz("What is the time complexity of checking every pair in an array of n elements?", ["O(n²)", "O(n)", "O(log n)", "O(n log n)"], "n × (n − 1) / 2 pairs grows with n²."),
      ]),
      lesson("se-l6", "OS, networks, Git and REST in one sitting", 14, [
        text(`
          **Operating systems.** A process has its own memory; threads inside it share memory, which is fast but needs locks to avoid race conditions. A **deadlock** is a cycle of threads each waiting for a lock another holds; take locks in a fixed order to prevent it.

          **Networks.** TCP is reliable and ordered (web pages, payments); UDP is fast with no guarantee (video calls, games). When you type a URL: DNS lookup → TCP (and TLS) handshake → HTTP request → response → the browser renders.

          **REST.** GET reads, POST creates, PUT replaces (idempotent), PATCH updates part, DELETE removes. Status codes: 2xx success (201 Created), 4xx your mistake (400, 401, 404), 5xx the server’s mistake.

          **Git.** *git switch -c feature* (or *git checkout -b feature*) creates a branch; commit small, clear changes; open a pull request; never force-push to a shared branch.
        `),
        quiz("An API receives a request with a missing required field. Which status fits best?", ["400 Bad Request", "500 Internal Server Error", "201 Created", "301 Moved Permanently"], "The client sent invalid input, so it is a 4xx error, not a server failure."),
        quiz("Which is true of threads in the same process?", ["They share the process’s memory", "Each has completely separate memory", "They cannot run at the same time", "They communicate only over the network"], "Shared memory makes threads light but needs synchronisation."),
      ]),
    ]),
    mod("se-m4", "Module 4 · Interviews in the AI era", [
      lesson("se-l7", "AI coding tools: use them, own the code", 12, [
        text(`
          Employers now expect freshers to work well with AI coding assistants, and many job posts mention them. At the same time, **online tests usually ban AI tools**, and interviewers check that you understand what you submit.

          A healthy workflow:
          1. Ask the assistant for an approach or a first draft, not a finished answer you won’t read.
          2. Read every line. If you can’t explain a line, don’t submit it.
          3. Test edge cases yourself: empty input, very large input, nulls, duplicates.
          4. Never paste company code, passwords or customer data into a public AI tool.
        `),
        warn("Proctored tests", "Using AI tools, a second device or outside help in a proctored online test can get you disqualified, sometimes for future drives too. Practise without help so the real test feels familiar."),
        quiz("An assistant’s function passes your one test. What next?", ["Read it, test edge cases and make sure you can explain it", "Submit it", "Ask the AI if it is correct and submit if it says yes", "Rename variables so it looks original"], "You are responsible for every line you submit."),
      ]),
      lesson("se-l8", "Technical and HR interviews: answers that land", 15, [
        text(`
          **Your project deep-dive.** Prepare a 2-minute story for each project on your resume:
          - **Problem:** what it does and for whom.
          - **Your part:** be precise. “I built the login and payment APIs,” not “we made an app.”
          - **One hard problem:** what broke, how you found it, how you fixed it.
          - **What you’d change:** shows maturity.

          **Self-introduction (60–90 seconds):** name, degree and college; one project with a result; why this role. Skip family details and don’t recite your CV.

          **HR questions** are about honesty and fit: relocation, night shifts, the service agreement, gaps in education. Read the offer letter’s bond terms before agreeing to them.
        `),
        tip("Practise out loud", "Record your self-introduction on your phone three times. Listen back for filler words and speed. Your live mock interview starts with exactly this."),
        quiz("Which project answer is strongest?", ["“I built the payment API in Spring Boot. Duplicate payments were happening, so I added an idempotency key and the problem stopped.”", "“We made an e-commerce app with many features.”", "“It was a group project, so I am not sure about the backend.”", "“I mostly used tutorials.”"], "Specific ownership, a real problem and a result is what interviewers remember."),
        points(["Own one hard problem per project", "Keep your self-introduction to 90 seconds", "Answer HR questions honestly", "Ask the interviewer one thoughtful question at the end"]),
      ]),
    ]),
  ],
};
