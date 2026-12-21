import type { Course, Program } from "../../catalog";
import { md } from "../kit";
import { SE_MODULES } from "./seModules";
import { HR_PREP, aptitudeSet, questions } from "./shared";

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
  hours: 9,
  level: "Intermediate",
  instructor: { name: "NextGen Engineering Faculty", title: "Software engineers and campus interviewers" },
  blurb:
    "Prepare for fresher Software Engineer hiring at IT companies: aptitude, OOP, DBMS and SQL, OS and networks, the coding round and interviews. Two mock exams and a live mock interview with our team.",
  overview: md(`
    **Applications per job in India have more than doubled since 2022 (LinkedIn, January 2026). The candidates who get through are the ones who have practised the exact rounds.**

    This track prepares you for the way Indian IT companies actually hire freshers for Software Engineer roles: an online aptitude and coding test, a communication round, a technical interview and an HR interview.

    **What you get**
    - **The module:** 21 lessons in 6 modules, about 9 hours, with working Java and SQL code in every lesson: aptitude methods and code-output traps; OOP with a real payments design; core Java, collections, Java 8 streams and multithreading; database design and SQL from joins to window functions and indexes; the DSA patterns behind most coding rounds; OS, networks, a Spring Boot REST API, Git, unit tests and debugging; reviewing AI-written code; your project, a first system design, and real technical and HR questions with model answers.
    - **Mock exam 1 (practice):** 20 questions in 30 minutes, like a first-round online test. Every answer is explained.
    - **Mock exam 2 (role assessment):** 25 scenario questions in 40 minutes. Passing it unlocks your live mock interview.
    - **A live mock interview:** 30 minutes on video with our interviewer, with a written scorecard on 5 skills.

    **Who it’s for:** B.E./B.Tech, BCA, MCA and B.Sc (CS/IT) final-year students, freshers and career switchers who know the basics of one programming language.

    *This track prepares you for tests and interviews. It does not promise a job, an interview call or a salary.*
  `),
  outcomes: [
    "Clear aptitude and code-output questions with reliable methods",
    "Explain Java, OOP, collections and multithreading with working code",
    "Design a database and write SQL from joins to window functions and indexes",
    "Solve common coding-round problems with the right pattern, and state their complexity",
    "Build, test and debug a small Spring Boot REST API with Git",
    "Present your project and answer technical and HR questions with confidence",
  ],
  modules: SE_MODULES,
};
