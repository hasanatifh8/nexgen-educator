import type { Course, ExamQuestion, Program } from "../catalog";
import { kit, md } from "./kit";

/**
 * Courses for school students (Classes 6–12): using AI to learn better — safely and honestly.
 * Written for children: short sentences, everyday Indian examples, lots of “try it” moments.
 */

let examIndex = 0;
/** `options[0]` is correct; it is rotated so answers spread evenly across A–D. */
const q = (id: string, prompt: string, options: string[], explanation: string): ExamQuestion => {
  const target = [1, 3, 0, 2][examIndex++ % 4] % options.length;
  const wrong = options.slice(1);
  return { id, prompt, options: [...wrong.slice(0, target), options[0], ...wrong.slice(target)], answer: target, explanation };
};

// ───────────────────────────── Classes 6–8 ─────────────────────────────

const k1 = kit();

export const JUNIOR_PROGRAM: Program = {
  id: "young-ai-explorer",
  title: "Young AI Explorer (Classes 6–8)",
  category: "AI for School Students",
  level: "Beginner",
  price: 0,
  description: "A fun first course on AI for Classes 6–8: what AI is, how to use it as a study buddy, and how to stay safe and honest online.",
  exam: {
    minutes: 20,
    passPercent: 60,
    questions: [
      q("ye01", "What does AI learn from?", ["Lots and lots of examples", "Magic", "Only one book", "Nothing — it already knows everything"], "AI finds patterns in a huge number of examples, the way you learn to spot a ripe mango after seeing many mangoes."),
      q("ye02", "Which of these uses AI?", ["A phone suggesting the next word while you type", "A pencil", "A paper notebook", "A school bell"], "Predictive text learns from how people write — that is AI."),
      q("ye03", "AI gives you an answer for your science homework. What should you do?", ["Check it in your textbook or ask your teacher", "Copy it without reading", "Believe it because computers are never wrong", "Share it with everyone as a fact"], "AI can make mistakes. Your textbook and your teacher are your trusted checks."),
      q("ye04", "Which question will get the most helpful answer from an AI study buddy?", ["“I’m in Class 7. Explain why the Moon has phases in 4 short sentences with an everyday example.”", "“Moon.”", "“Tell me stuff.”", "“Answer.”"], "Say who you are, what you want, and how you want it. Clear questions get clear answers."),
      q("ye05", "Which information should you NEVER type into an AI tool?", ["Your home address, phone number or passwords", "The name of a planet", "A maths word problem from your book", "A question about photosynthesis"], "Keep personal information private. If you are unsure, ask a parent or teacher first."),
      q("ye06", "Your friend says AI wrote their whole essay and they will hand it in as their own. Is that okay?", ["No — work you hand in should be your own; use AI to understand, not to copy", "Yes, if the essay is good", "Yes, if the teacher doesn’t notice", "Yes, AI is allowed to do homework for you"], "Use AI to learn and practise. Copying AI’s work and calling it yours is not honest."),
      q("ye07", "What is a good way to use AI to revise a chapter?", ["Ask it to make a short quiz, then answer the questions yourself", "Ask it to do your homework for you", "Copy its notes without reading", "Use it only to play games"], "Quizzing yourself is one of the best ways to remember what you learned."),
      q("ye08", "An AI tool tells you something surprising about India. What is the smart thing to do?", ["Check it in a trusted source before believing it", "Post it online immediately", "Forget about it", "Argue with the AI"], "Surprising ‘facts’ should always be checked. AI can sound confident and still be wrong."),
      q("ye09", "Before you start using a new AI app or website, you should…", ["Ask a parent or teacher if it is okay to use", "Sign up with a fake age", "Share your password with it", "Download anything it asks you to"], "Many AI tools have age rules. A trusted adult can help you choose safe ones."),
      q("ye10", "What is the best way to use AI when a maths sum is confusing?", ["Ask it to explain the steps, then solve a similar sum on your own", "Ask for only the final answer and copy it", "Skip the sum", "Ask it to write the whole exercise"], "Understanding the steps helps you in the exam, where AI isn’t there to help."),
      q("ye11", "Someone you don’t know messages you online and asks for your photo. What do you do?", ["Don’t reply, and tell a parent or teacher", "Send the photo", "Share your school name", "Keep it a secret"], "Never share personal photos or details with strangers. Always tell a trusted adult."),
      q("ye12", "Which sentence about AI is true?", ["AI is a helpful tool, but people must check and decide", "AI is always right", "AI can replace your teacher completely", "AI has feelings like humans"], "AI is a tool. You stay in charge of your learning."),
    ],
  },
};

export const JUNIOR_COURSE: Course = {
  id: "ai-explorers-classes-6-8",
  programId: JUNIOR_PROGRAM.id,
  price: 0,
  title: "AI Explorers: Learn Smarter and Stay Safe with AI (Classes 6–8)",
  category: "AI for School Students",
  subject: "all",
  hours: 3,
  level: "Beginner",
  blurb: "What AI is, how to use it as a study buddy for any subject, and how to stay safe and honest — made for Classes 6–8.",
  overview: md(`
    AI is everywhere — in your phone, your games and your search results. In this course you will find out what AI really is, use it as a **study buddy** for your subjects, and learn the golden rules for staying **safe** and **honest**.

    Short lessons, quick quizzes and fun activities. No coding needed.
  `),
  outcomes: [
    "Explain what AI is with everyday examples",
    "Ask an AI study buddy clear questions that get helpful answers",
    "Use AI to understand, revise and quiz yourself — not to copy",
    "Spot when AI might be wrong and check facts",
    "Keep your personal information safe online",
    "Use AI honestly in schoolwork",
  ],
  modules: [
    k1.mod("ye-m1", "What is AI?", [
      k1.lesson("ye-l1", "AI is all around you", 5, [
        k1.text(`
          ## Hello, {{name}}! Let’s meet AI

          **AI** stands for **Artificial Intelligence**. It means computers that can do things that usually need human thinking — like recognising faces, understanding speech or answering questions.

          ### You already use AI!
          - Your phone keyboard **guesses your next word**.
          - **YouTube** suggests videos you might like.
          - **Google Maps** finds the fastest way home.
          - A voice assistant answers when you **ask about the weather**.
        `),
        k1.quiz("Which of these is an example of AI?", ["A video app recommending videos you might like", "A chalkboard", "A ruler", "A water bottle"], "Recommendations learn from what you watch — that is AI."),
        k1.activity("AI hunt (5 minutes)", `
          Look around your home. Find **three** things that use AI — a phone, a TV, a smart speaker, an app. For each one, write what it does that seems “smart”.
        `),
      ]),
      k1.lesson("ye-l2", "How does AI learn?", 5, [
        k1.text(`
          ## Learning from examples

          How did you learn to recognise a ripe mango? You saw **many** mangoes — yellow ones, green ones, soft ones, hard ones — and slowly you learned the pattern.

          AI learns the same way, but with **millions** of examples. Show it lots of cat photos and it learns what a cat looks like. Show it lots of sentences and it learns how words usually go together.
        `),
        k1.tip("Remember", "AI does not “know” things the way you do. It finds patterns. That is why it can sometimes be confidently wrong."),
        k1.quiz("How does AI learn to recognise a cat in a photo?", ["By looking at a huge number of cat photos and finding patterns", "By playing with a real cat", "Someone types “cat” into every photo forever", "It is born knowing"], "AI learns patterns from many examples."),
        k1.reflect("What is something you learned by seeing many examples?"),
      ]),
    ]),
    k1.mod("ye-m2", "AI as your study buddy", [
      k1.lesson("ye-l3", "Ask good questions", 6, [
        k1.text(`
          ## The secret: clear questions

          An AI study buddy is like a very well-read friend. The clearer your question, the better its answer.

          ### A good question has three parts
          - **Who you are** — “I’m in Class 7…”
          - **What you want** — “…explain why the Moon has phases…”
          - **How you want it** — “…in 4 short sentences with an everyday example.”
        `),
        k1.prompt(`
          I am in Class 7 in India. Explain why the Moon has phases in 4 short sentences, using an everyday example. Then ask me one question to check I understood.
        `),
        k1.activity("Try it with a parent (5 minutes)", `
          With a parent or teacher’s permission, open a free AI assistant and paste the prompt above. Then change it to a topic from **your** textbook this week.
        `),
        k1.quiz("Which question is clearest?", ["“I’m in Class 6. Explain what a fraction is using a roti, in 3 sentences.”", "“Fractions?”", "“Help me.”", "“Maths.”"], "It says who you are, what you want and how you want it."),
      ]),
      k1.lesson("ye-l4", "Understand, don’t copy", 5, [
        k1.text(`
          ## Use AI to understand

          AI can explain a tricky topic in a new way — but **you** still need to learn it. In the exam hall there is no AI!

          ### Good ways to use AI
          - “Explain this like I’m 12.”
          - “Give me an example from everyday life.”
          - “Show me the steps, not just the answer.”
        `),
        k1.scenario("The tricky sum", `
          {{name}}, you are stuck on a maths word problem. You could ask AI for just the answer — or you could ask it to **explain the steps**, then try a similar sum yourself. Which will help you more in the exam?
        `),
        k1.quiz("Which is the best way to use AI for a confusing sum?", ["Ask for the steps, then solve a similar sum yourself", "Copy only the final answer", "Ask AI to finish the whole exercise", "Skip maths"], "Understanding the steps is what helps you in the exam."),
      ]),
      k1.lesson("ye-l5", "Make your own quiz and flashcards", 5, [
        k1.text(`
          ## Quiz yourself — the best way to remember

          Scientists who study learning say that **testing yourself** helps you remember much better than just reading again.

          AI can make practice questions on any chapter in seconds. You answer them — then check.
        `),
        k1.prompt(`
          I am in Class 8. Make 5 multiple-choice questions on the chapter "Crop Production and Management". Don't show the answers until I reply with mine.
        `),
        k1.activity("Your revision quiz (10 minutes)", `
          Pick one chapter you are studying. Use the prompt above with that chapter’s name. Answer all 5 questions, then ask for the answers and explanations. Note down the ones you got wrong — revise those first.
        `),
        k1.quiz("Why is quizzing yourself a good way to revise?", ["It helps you remember better than just re-reading", "It is faster than learning", "Because AI does the learning for you", "It isn’t — re-reading is always better"], "Practising recall makes memories stronger."),
      ]),
    ]),
    k1.mod("ye-m3", "Smart and safe", [
      k1.lesson("ye-l6", "AI can be wrong — be a fact detective", 5, [
        k1.text(`
          ## AI sounds sure. That doesn’t mean it’s right.

          Sometimes AI makes up an answer that sounds correct but is **wrong**. Grown-ups call this a *hallucination*.

          ### Be a fact detective
          - Check facts in your **textbook**.
          - Ask your **teacher**.
          - Look at a **trusted website** with an adult.
        `),
        k1.scenario("Moon mission mix-up", `
          {{name}}, an AI tells you that India’s Chandrayaan-3 landed on the Moon in 2019. Something feels off. You check a trusted news source and find it actually landed on **23 August 2023**. Good detective work!
        `),
        k1.quiz("AI tells you a surprising fact. What should you do first?", ["Check it in a trusted source", "Share it with all your friends", "Write it in your exam", "Believe it — AI is never wrong"], "Always check surprising facts before you use them."),
      ]),
      k1.lesson("ye-l7", "Stay safe online", 5, [
        k1.text(`
          ## Your personal information is precious

          Never type these into an AI tool or share them online:
          - Your **home address** or **phone number**
          - Your **passwords**
          - **Photos** of yourself or your family
          - Your **school ID** or **Aadhaar** number

          Many AI tools also have **age rules**. Always ask a parent or teacher before using a new app.
        `),
        k1.warn("If something feels wrong", "If anyone online asks for your photos, address or to meet you — don’t reply. Tell a parent or teacher straight away. You will not be in trouble."),
        k1.quiz("Which of these is safe to type into an AI study buddy?", ["“Explain the water cycle for Class 6.”", "Your home address", "Your password", "Your phone number"], "Ask about your studies — keep personal details private."),
      ]),
      k1.lesson("ye-l8", "Be honest with AI", 4, [
        k1.text(`
          ## Your work, your words

          Using AI to **learn** is great. Handing in AI’s work as **your own** is not honest — and you miss the learning.

          ### The honest way
          - Use AI to understand, practise and get feedback.
          - Write your answers **in your own words**.
          - If you used AI to help, **tell your teacher** how you used it.
        `),
        k1.points([
          "AI learns patterns from lots of examples",
          "Clear questions get clear answers",
          "Use AI to understand and quiz yourself — not to copy",
          "Check facts; keep personal information private",
          "Be honest about how you used AI",
        ], "You did it! Remember"),
        k1.reflect("What is one way you will use AI to learn better this week?"),
      ]),
    ]),
  ],
};

// ───────────────────────────── Classes 9–12 ─────────────────────────────

const k2 = kit();

export const SENIOR_PROGRAM: Program = {
  id: "ai-ready-student",
  title: "AI-Ready Student (Classes 9–12)",
  category: "AI for School Students",
  level: "Intermediate",
  price: 0,
  description: "Study smarter for board exams with AI — revision, practice and doubt-solving done right — plus how AI works, deepfakes, careers and academic honesty.",
  exam: {
    minutes: 25,
    passPercent: 70,
    questions: [
      q("ar01", "How do chatbots like ChatGPT or Gemini mainly produce answers?", ["By predicting likely next words from patterns in their training", "By looking up a verified encyclopedia every time", "A human types each reply", "By copying the first search result"], "Language models predict text. That makes them fluent — but not always correct."),
      q("ar02", "An AI gives a confident but false fact. This is called a…", ["Hallucination", "Firewall", "Plug-in", "Cache"], "Always verify facts, dates, formulas and quotations."),
      q("ar03", "Which prompt makes AI work as a tutor rather than an answer machine?", ["“Don’t give me the answer. Ask me one question at a time to help me solve it myself.”", "“Give me all the answers.”", "“Write my assignment.”", "“Solve quickly.”"], "A Socratic prompt makes you do the thinking — that is what builds exam skill."),
      q("ar04", "You want practice for a Class 10 board exam chapter. The most useful request is…", ["Competency-based questions with a marking scheme, which you attempt before seeing answers", "A summary you copy into your notebook", "Only the final answers", "A long essay about the chapter"], "Attempting questions first and then checking against a marking scheme is how you improve."),
      q("ar05", "AI explains a physics derivation, but one step looks odd. You should…", ["Check that step against your NCERT textbook or ask your teacher", "Memorise it anyway", "Assume your textbook is wrong", "Skip the topic"], "Your syllabus textbook is the reference for board exams."),
      q("ar06", "Which use of AI for a school project is honest?", ["Using it to brainstorm and get feedback, then writing in your own words and saying how you used it", "Submitting AI’s report as your own work", "Asking AI to fake survey data", "Copying an AI essay and changing a few words"], "Be transparent; the thinking and writing must be yours."),
      q("ar07", "What is a deepfake?", ["A realistic fake image, video or audio made with AI", "A very deep ocean photo", "A computer virus", "A type of exam"], "Deepfakes can make people appear to say or do things they never did."),
      q("ar08", "A shocking video of a famous person goes viral. The smart response is…", ["Check trusted news sources before believing or sharing it", "Share it fast before it’s deleted", "Comment angrily", "Believe it because it looks real"], "Pause, verify and don’t spread unverified content."),
      q("ar09", "Which detail is safe to include when you ask AI for feedback on an essay?", ["The essay text itself", "Your home address", "Your Aadhaar number", "Your account passwords"], "Share only what is needed for the task — never personal identifiers."),
      q("ar10", "Why might AI-written notes still need your effort?", ["Writing and testing yourself is what builds memory and understanding", "AI notes are always wrong", "Teachers ban all notes", "Notes are useless"], "Active learning — summarising, recalling, practising — is what sticks."),
      q("ar11", "A good way to use AI to improve your English writing is to…", ["Ask for specific feedback on grammar and structure, then revise it yourself", "Ask it to rewrite everything and submit that", "Translate a Hindi essay and submit it unchanged", "Avoid writing practice"], "Feedback plus your own revision builds real skill."),
      q("ar12", "Which statement about AI and careers is most accurate?", ["Many careers now use AI tools, so knowing how to use them well is a useful skill", "AI will do every job, so studying is pointless", "Only computer engineers need to know about AI", "AI skills are only for adults"], "AI is becoming part of many fields — medicine, design, law, business and more."),
      q("ar13", "Your school says AI tools are not allowed in a particular assignment. You should…", ["Follow the rule — it was set for a reason", "Use AI secretly", "Use AI but delete the history", "Ask a friend to use AI for you"], "Each teacher or board sets its own rules. Respect them."),
      q("ar14", "What is the best way to use AI when you have a doubt in maths at night?", ["Ask for a step-by-step explanation, then solve a similar problem on your own", "Copy the full solution into your homework", "Ask it to do the whole exercise", "Ignore the doubt"], "Understanding the method is what you need in the exam."),
      q("ar15", "Which is TRUE about AI tools and age?", ["Many AI tools have minimum age rules and need a parent’s permission for minors", "Anyone of any age can use any AI tool", "Age rules never apply to education", "Only teachers can use AI"], "Check the rules with a parent or teacher before using a new tool."),
    ],
  },
};

export const SENIOR_COURSE: Course = {
  id: "ai-smarter-studying-classes-9-12",
  programId: SENIOR_PROGRAM.id,
  price: 0,
  title: "AI for Smarter Studying & Board Exam Success (Classes 9–12)",
  category: "AI for School Students",
  subject: "all",
  hours: 4,
  level: "Intermediate",
  blurb: "Use AI the right way for revision, practice questions and doubt-solving — and understand deepfakes, careers and academic honesty. For Classes 9–12.",
  overview: md(`
    Board exams, entrance tests, projects — and AI everywhere. This course shows you how to use AI as a **tutor**, not an answer machine: building revision notes you actually remember, practising competency-based questions with marking schemes, and solving doubts step by step.

    You will also learn how generative AI works, how to spot deepfakes, where AI fits into future careers, and how to stay on the right side of academic honesty.
  `),
  outcomes: [
    "Explain how generative AI works and why it can be wrong",
    "Use AI as a Socratic tutor for doubts in maths and science",
    "Turn a chapter into active revision: summaries, recall questions and flashcards",
    "Practise competency-based questions with a marking scheme",
    "Recognise deepfakes and misinformation",
    "Use AI honestly in projects and assignments",
  ],
  modules: [
    k2.mod("ar-m1", "How generative AI works", [
      k2.lesson("ar-l1", "Prediction machines", 6, [
        k2.text(`
          ## What really happens when you ask a chatbot

          Tools like ChatGPT, Gemini, Claude and Copilot are **large language models**. They learned from huge amounts of text and work by **predicting the next likely words**.

          That is why they write so fluently — and why they can produce **confident nonsense** (a *hallucination*). They don’t look facts up unless they are connected to search, and even then they can misread sources.
        `),
        k2.tip("The golden rule", "For board exams, your **NCERT / board textbook** and your teacher are the reference. Use AI to understand and practise; check anything you will write in the exam."),
        k2.quiz("Why can a chatbot give a fluent answer that is wrong?", ["It predicts likely words rather than checking facts", "It is designed to trick students", "It only works in English", "It copies Wikipedia exactly"], "Fluent is not the same as correct."),
      ]),
      k2.lesson("ar-l2", "What AI is good — and bad — at", 5, [
        k2.text(`
          ### Usually good at
          - Explaining a concept in a new way, with examples
          - Making practice questions and flashcards
          - Giving feedback on structure, grammar and clarity

          ### Often weak at
          - Exact numbers, dates, citations and quotations
          - Multi-step maths without showing working
          - Knowing your board’s latest syllabus and marking rules
        `),
        k2.scenario("The wrong formula", `
          {{name}}, AI gives you revision notes for Class 11 kinematics. One equation of motion has a sign error. Because you checked it against your textbook, you caught it before the test.
        `),
        k2.quiz("Which task is AI usually weakest at?", ["Exact numbers, dates and citations", "Explaining a concept with an example", "Making flashcards", "Suggesting a clearer sentence"], "Always verify precise facts."),
      ]),
    ]),
    k2.mod("ar-m2", "Study smarter with AI", [
      k2.lesson("ar-l3", "Make AI your tutor, not your answer key", 6, [
        k2.text(`
          ## The Socratic prompt

          Instead of asking for the answer, ask AI to **guide** you. You do the thinking — which is exactly what the exam tests.
        `),
        k2.prompt(`
          I'm a Class 10 student preparing for CBSE boards. I'm stuck on this problem: [paste problem]. Don't give me the answer. Ask me one guiding question at a time, wait for my reply, and only give a hint if I'm stuck twice.
        `),
        k2.activity("Solve one doubt the right way (10 minutes)", `
          Pick one doubt from this week. Use the Socratic prompt. When you finish, solve **one similar problem** without AI to prove you’ve got it.
        `),
        k2.quiz("Why use a Socratic prompt?", ["It makes you do the thinking, which builds exam skill", "It is faster than reading the question", "AI refuses other prompts", "It gives the answer straight away"], "Learning happens when you think it through."),
      ]),
      k2.lesson("ar-l4", "Revision that actually sticks", 6, [
        k2.text(`
          ## Active recall beats re-reading

          Re-reading feels productive but fades fast. **Testing yourself** and **spacing out revision** make memories last.

          Use AI to turn a chapter into:
          - 10 **recall questions** (answer them from memory)
          - **Flashcards** for definitions and formulas
          - A one-page **summary you write yourself**, which AI then checks for gaps
        `),
        k2.prompt(`
          I'm in Class 12 studying the chapter "Electrochemistry". Give me 10 short recall questions, one at a time. After each answer I give, tell me if I'm right and what I missed.
        `),
        k2.quiz("Which revision method helps memory most?", ["Testing yourself and spacing revision over days", "Re-reading the chapter many times in one night", "Highlighting everything", "Copying AI notes"], "Recall and spacing are proven study strategies."),
      ]),
      k2.lesson("ar-l5", "Practise like the board exam", 6, [
        k2.text(`
          ## Competency-based questions

          Boards increasingly test **application**: case studies, assertion–reason and real-life problems. AI can generate practice in this style — but **you** must attempt it before looking at answers.
        `),
        k2.prompt(`
          Create 3 competency-based questions for Class 10 Science, chapter "Life Processes": one case-study question, one assertion-reason question and one 3-mark application question. Give a marking scheme, but hide it until I reply with my answers.
        `),
        k2.warn("Check the marking scheme", "AI marking schemes are a guide, not the official one. Compare with your board’s sample papers and ask your teacher when in doubt."),
        k2.quiz("When practising with AI-made questions, you should…", ["Attempt them first, then check against the marking scheme", "Read the answers first", "Memorise the AI’s answers word for word", "Skip the hard ones"], "Attempt, then check — that is how you improve."),
      ]),
    ]),
    k2.mod("ar-m3", "Truth, honesty and your future", [
      k2.lesson("ar-l6", "Deepfakes and misinformation", 5, [
        k2.text(`
          ## Not everything you see is real

          AI can create **realistic fake photos, videos and voices** — called *deepfakes*. They are used for jokes, but also for scams and lies.

          ### Before you believe or share
          - **Pause** — strong emotions are a warning sign.
          - **Check** trusted news sources.
          - **Look** for odd details: blurry edges, strange hands, mismatched lip movements.
          - **Don’t share** what you haven’t verified.
        `),
        k2.quiz("A shocking celebrity video goes viral. What should you do?", ["Check trusted news sources before believing or sharing", "Share it quickly", "Assume it is real because it looks real", "Send it to everyone in your class group"], "Verify first. Spreading fakes causes real harm."),
      ]),
      k2.lesson("ar-l7", "Honest use in projects and assignments", 5, [
        k2.text(`
          ## Use AI, stay honest

          - Follow **your teacher’s and your board’s rules** for each task.
          - Use AI to brainstorm, plan and get feedback — then **write in your own words**.
          - **Never** fake data, sources or experiments.
          - Be **transparent**: note how you used AI (“I used AI to suggest a structure and check grammar”).
        `),
        k2.scenario("The project report", `
          {{name}}, your project report is due tomorrow. A friend suggests letting AI write it. Instead, you ask AI for a clear structure and feedback on your draft, and you add a note saying how you used it. Your teacher appreciates your honesty — and you can explain every line in the viva.
        `),
        k2.quiz("Which is an honest use of AI in a project?", ["Using AI for feedback, writing in your own words and saying how you used it", "Submitting AI’s report as your own", "Asking AI to invent survey results", "Copying an AI answer and changing a few words"], "Transparency and your own work are the rule."),
      ]),
      k2.lesson("ar-l8", "AI and your career", 5, [
        k2.text(`
          ## AI is part of almost every field now

          Doctors use AI to read scans, designers to sketch ideas, lawyers to search cases, farmers to predict weather. Knowing **how to use AI well and responsibly** is a skill for any career — not only computer science.

          CBSE also offers **Artificial Intelligence** as a skill subject in some classes — ask your school whether it is available.
        `),
        k2.points([
          "Chatbots predict text — verify facts against your textbook",
          "Use Socratic prompts so you do the thinking",
          "Active recall and spaced revision make learning stick",
          "Attempt practice questions before checking answers",
          "Verify before you share; be honest about how you used AI",
        ], "Key takeaways"),
        k2.reflect("Which career interests you, and how might AI be used in it?"),
      ]),
    ]),
  ],
};
