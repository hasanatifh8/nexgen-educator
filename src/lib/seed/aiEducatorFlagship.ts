import type { Course, ExamQuestion, Program } from "../catalog";
import { kit, type Content } from "./kit";

/**
 * Flagship teacher course: “Generative AI & Prompt Engineering for Indian Educators”.
 * Merges and replaces three overlapping courses: “Introduction to AI for Class Teachers”,
 * “Generative AI Foundations for Educators” and “Prompt Engineering for Lesson Design”.
 * Plan prices are approximate and dated — they change often, so lessons always point to official pages.
 */

const { lesson, mod, text, tip, note, warn, points, scenario, reflect, resource, quiz, prompt, activity, sort, choices, spot, builder, cards, demo } = kit();

export const FLAGSHIP_PROGRAM_ID = "ai-empowered-educator";
export const FLAGSHIP_COURSE_ID = "generative-ai-prompt-engineering-for-educators";

let examIndex = 0;
/** Correct answer written first, then rotated so answers spread evenly across A–D. */
const q = (id: string, prompt: string, options: string[], explanation: string, scenario?: string): ExamQuestion => {
  const target = [2, 0, 3, 1][examIndex++ % 4] % options.length;
  const wrong = options.slice(1);
  return { id, prompt, options: [...wrong.slice(0, target), options[0], ...wrong.slice(target)], answer: target, explanation, ...(scenario ? { scenario } : {}) };
};

export const FLAGSHIP_PROGRAM: Program = {
  id: FLAGSHIP_PROGRAM_ID,
  title: "Certified AI-Empowered Educator (K–12 Prompt & Lesson Design)",
  category: "AI Tools for Teachers",
  level: "Beginner",
  price: 0,
  description:
    "From your first AI prompt to a complete, board-aligned teaching unit: AI basics, the main tools, prompt design, weekly planning, Indian languages, prompt chaining, and safe, legal use under India’s DPDP Act.",
  exam: {
    minutes: 45,
    passPercent: 70,
    questions: [
      // Understanding AI and tools
      q("fe01", "How do AI chatbots like ChatGPT, Claude and Gemini mainly produce their answers?", ["They predict the most likely next words from patterns in their training", "They look up each answer in a checked encyclopedia", "A human expert types every reply", "They copy the first search result"],
        "Language models write by predicting likely next words. That makes them fluent, but not always correct."),
      q("fe02", "Which word best describes this AI answer?", ["A hallucination", "A firewall", "A plug-in", "A download error"],
        "A hallucination is fluent, confident output that is false. Check names, dates, numbers and quotations every time.",
        "An AI tool writes a lovely paragraph for your Class 8 history lesson, including a quotation from a freedom fighter. You search for the quotation in two reliable sources and cannot find it anywhere."),
      q("fe03", "You want AI help directly inside Word and PowerPoint. Which assistant is designed for that?", ["Microsoft Copilot", "Claude", "Gemini", "None of them can"],
        "Copilot is Microsoft’s assistant. Copilot inside Office apps comes with Microsoft 365 subscriptions."),
      q("fe04", "Your school uses Google Classroom and Google Docs for everything. Which assistant will probably fit your work most smoothly?", ["Gemini", "Copilot", "A tool your school hasn’t reviewed", "None, because AI can’t work with Google apps"],
        "Gemini is made by Google and works inside Google Docs, Slides and Classroom. Still check your school’s policy first."),
      q("fe05", "What is the smartest first step before buying a paid AI plan?", ["Use the free version for your real tasks for a few weeks and see whether you hit its limits", "Buy the most expensive plan to be safe", "Buy all four paid plans", "Ask your students which plan to buy"],
        "Free plans cover most everyday teaching tasks. Pay only if you keep hitting the limits or need a specific feature, and ask your school first."),
      q("fe06", "Why might an AI chatbot give you outdated information about a recent syllabus change?", ["Its training stops at a certain date unless the tool searches the web", "AI always knows today’s news", "Syllabus documents are secret", "Chatbots only know about mathematics"],
        "Models have a knowledge cut-off. For recent changes, check the board’s official website."),
      // Prompting
      q("fe07", "Which prompt will most likely give a useful worksheet?", ["Act as a Class 6 science teacher. Create 10 questions on the water cycle for mixed-ability students, with an answer key, in simple English", "Make a worksheet", "Science questions please", "Give me something for class"],
        "A strong prompt includes a role, the task, the context (class, topic, students) and the format you want."),
      q("fe08", "In the prompt “Students are first-generation English learners; we have finished NCERT Chapter 7”, which part of the RTCF formula is this?", ["Context", "Role", "Task", "Format"],
        "Context tells the AI who the output is for and what they already know."),
      q("fe09", "What does “few-shot prompting” mean?", ["Putting one to three examples of the output you want into the prompt", "Asking very short questions", "Using AI only a few times a week", "Limiting the answer to a few words"],
        "Examples show the AI the format, tone and difficulty you want far better than instructions alone."),
      q("fe10", "Why separate your instructions from pasted textbook material with clear labels like “SOURCE TEXT” and “INSTRUCTIONS”?", ["So the AI doesn’t confuse your material with your instructions, and stays grounded in your source", "To make the prompt look longer", "To unlock paid features", "Because AI cannot read textbooks"],
        "Clear labels (delimiters) keep the model on task and reduce made-up content."),
      q("fe11", "You want to paste 20 AI-written MCQs straight into a spreadsheet. Which instruction helps most?", ["Return CSV with columns: question, A, B, C, D, answer, explanation", "Make it look nice", "Write the questions as a story", "Use lots of emojis"],
        "Asking for a strict, machine-readable format saves copying time and avoids mistakes."),
      q("fe12", "The AI’s first answer is close but too difficult for your class. What is the best next step?", ["Reply with a specific follow-up, such as “Make it simpler for Class 4 and shorten each question”", "Give up and write it yourself", "Start a new chat and paste exactly the same prompt", "Accept it as it is"],
        "Treat AI like a conversation. Specific follow-ups improve the result quickly."),
      q("fe13", "What is a good way to catch flawed MCQs that an AI drafted?", ["Ask it, ideally in a new chat, which items have more than one correct answer, then check them yourself", "Ask “are you sure?” once and trust the reply", "Assume well-formatted items are correct", "Count the questions"],
        "Targeted review prompts help, but a model can confidently approve a wrong answer. Final checking is yours."),
      // Classroom workflows
      q("fe14", "To keep an AI lesson plan aligned to your curriculum, what should you paste into the prompt?", ["The official learning outcome and chapter details", "Your students’ names and marks", "Nothing, because AI knows every syllabus perfectly", "Only the word “CBSE”"],
        "The learning outcome anchors the plan. Never paste student names or marks."),
      q("fe15", "AI has drafted a 20-question worksheet with answers. What is the most important next step?", ["Check the answers yourself, especially numerical ones, before printing", "Print it immediately", "Ask the AI if it is sure and accept its word", "Delete the answer key"],
        "AI can make arithmetic slips and mix up units. You stay responsible for correctness."),
      q("fe16", "What makes a question competency-based rather than recall-based?", ["Students apply a concept to an unfamiliar, realistic situation", "It is longer", "It uses difficult vocabulary", "It comes at the end of the chapter"],
        "Competency-based questions test whether students can use what they learned in a new situation."),
      q("fe17", "When you ask AI for three versions of one passage for different readers, what must stay the same in all three?", ["The learning goal and the key facts", "The number of words", "The difficulty for everyone", "Nothing needs to stay the same"],
        "Change the support, not the destination. Check that levelling hasn’t changed any facts."),
      q("fe18", "AI translates your science worksheet into Odia. What is the best next step?", ["Have a fluent Odia speaker check the key terms before using it", "Use it as is, since AI translation is perfect", "Translate it back to English and assume it is right", "Never use translated material"],
        "Translation is a good first draft, but technical words are often translated oddly. A person should check."),
      q("fe19", "Which task should always stay with the teacher, not the AI?", ["Deciding a student’s final grade", "Drafting a rubric", "Suggesting feedback phrases", "Listing common mistakes"],
        "AI can suggest. Decisions about grades and wellbeing need your judgment."),
      // Advanced design
      q("fe20", "What is the problem with this plan?", ["The tasks don’t reach the thinking level the outcome asks for", "There are too few definitions", "The learning outcome is wrong", "Nothing, definitions are always enough"],
        "Alignment means the tasks ask for the same thinking as the outcome’s verb, here comparing.",
        "The learning outcome says “Students compare two forms of government.” Every activity in the AI’s lesson plan asks students to define terms."),
      q("fe21", "Why is prompt chaining better than one giant prompt for a whole unit?", ["You can check and fix each step before building the next one on it", "It uses fewer words overall", "AI cannot read long prompts", "It removes the need for teacher review"],
        "Chaining gives you checkpoints. Mistakes caught early don’t spread through the rest of the unit."),
      q("fe22", "What belongs in the standing instructions of a custom subject assistant?", ["Your class level, house style, formats and quality rules", "Your students’ names and marks", "Your school login password", "Nothing, because instructions don’t help"],
        "Standing instructions hold your teaching context and quality rules, never personal data or passwords."),
      // Safety, law and ethics
      q("fe23", "What should you do before pasting this essay into an AI tool for feedback ideas?", ["Remove the name and any personal details, and follow your school’s policy", "Add the student’s roll number so the feedback is personal", "Include the student’s marks and address", "Post it publicly first"],
        "Describe the work, not the child. De-identify it and follow your school’s policy and India’s DPDP Act, 2023.",
        "A colleague wants AI feedback ideas on a Class 9 essay. The first line reads: “By Aarav Mehta, 9C, Roll No. 14.”"),
      q("fe24", "Which request is safe to type into a public AI assistant?", ["Suggest activities for a Class 5 student who struggles with multiplication tables", "Here are my class’s names and marks; write a report-card remark for each", "Here is a photo of a student’s Aadhaar card; fill in this form", "Summarise this counselling note about a student’s family situation"],
        "Describe the learning need without identifying the child. Names, marks, IDs and sensitive details must never be pasted."),
      q("fe25", "Under India’s DPDP Act, 2023, who counts as a “child”?", ["Anyone under 18", "Anyone under 13", "Only students in primary school", "Only students without a phone"],
        "The Act treats everyone under 18 as a child, with strict conditions on processing their personal data."),
      q("fe26", "A student’s homework looks like it was written by AI. What is the best first step?", ["Have a calm conversation and ask the student to explain their ideas and how they wrote it", "Give zero marks immediately", "Run it through an AI detector and trust the score", "Ban phones in the school"],
        "A conversation about the process shows real understanding and keeps trust. Detectors are not reliable proof."),
      q("fe27", "What is true about AI-writing detectors?", ["They can wrongly flag genuine work, especially from students writing in a second language", "They are 100% accurate", "CBSE requires schools to use them", "They improve student writing"],
        "Detectors produce false alarms. Never use a detector score as the only evidence."),
      q("fe28", "An AI tool keeps writing stories where every scientist is a man. What should you do?", ["Notice the bias, ask for diverse characters, and edit before using", "Nothing, it is only a story", "Stop using stories", "Tell students AI is never biased"],
        "AI can repeat stereotypes from its training data. Spot it, correct it, and use it as a teaching moment."),
      q("fe29", "Before asking students to use an AI tool themselves, you should check…", ["The tool’s minimum age, your school’s policy and parents’ consent where needed", "Nothing special", "Whether students can sign up with a fake age", "Whether you can share your own login with the class"],
        "Each tool sets its own age rules. Where students are too young, demonstrate from your own screen."),
      q("fe30", "“Human in the loop” means…", ["The teacher reviews, edits and decides; AI only assists", "AI makes the decisions without people", "Students must use AI for every task", "Only IT staff may use AI"],
        "Keep yourself reviewing and deciding. That is the golden rule of AI in education."),
    ],
  },
};

const content: Content = {
  instructor: { name: "NextGen Educator Faculty", title: "Teacher Education & EdTech Specialists" },
  overview: `**One course, from your very first AI prompt to a complete, board-aligned teaching unit.** No technical background needed. If you can send a WhatsApp message, you can do this course.

You’ll start with the basics: what AI is, why it sometimes makes mistakes, and how ChatGPT, Claude, Gemini and Copilot compare, including what you get free. Then you’ll learn to write prompts that give classroom-ready material, and use them every week for lesson plans, worksheets, competency-based questions, three reading levels, Hindi and regional languages, feedback and parent messages.

In the second half you’ll map your prompts to NCERT and board learning outcomes, chain them into a full week’s unit (plan, activities, test and rubric), and build your own reusable prompt library. Throughout, you’ll keep students safe: India’s DPDP Act, fair rules for AI-written homework, and checking for bias.

- 6 modules, 21 short lessons, about 7 hours
- Real examples from Indian classrooms, CBSE, ICSE and State boards
- Ready-to-copy prompts and hands-on practice in every module
- Finish with your own classroom-ready unit and a QR-verified certificate`,
  outcomes: [
    "Explain in plain words what generative AI is, how it works and why it makes mistakes",
    "Choose between ChatGPT, Claude, Gemini and Copilot, and know when a free plan is enough",
    "Catch AI mistakes with a quick five-point fact-check before anything reaches students",
    "Write clear prompts and control tone, format, difficulty and length",
    "Draft board-aligned lesson plans, worksheets and competency-based questions in minutes",
    "Adapt one topic for three learner levels and for Hindi or regional-language learners",
    "Map AI output to NCERT and board learning outcomes, and chain prompts into a full unit",
    "Protect student data under India’s DPDP Act and set fair rules for students’ AI use",
    "Leave with your own prompt library, a complete unit and a 30-day plan",
  ],
  modules: [
    // ─────────────────────────────── MODULE 1 ───────────────────────────────
    mod("m1", "Understanding AI and choosing your tools", [
      lesson("what-is-genai", "What is generative AI? How it works and why it makes mistakes", 20, [
        text(`
          ## AI is already around you

          **Artificial Intelligence (AI)** means computer programs that do tasks we normally think need human intelligence, like understanding language, recognising faces or making suggestions. You already use it: **Google Maps** picks your route, **YouTube** recommends videos, **autocorrect** fixes your typing.

          **Generative AI** is the newer kind that can **create** things when you ask in normal language: a paragraph, a quiz, a story, a picture. **ChatGPT, Claude, Gemini and Copilot** are generative AI *assistants*. You type or speak a request and they reply like a helpful colleague.
        `),
        text(`
          ## A very well-read prediction machine

          These assistants learned by reading a huge amount of text: books, websites, articles. From it they learned patterns of language. When you ask something, the AI doesn’t look the answer up. It **predicts the most likely next words**, one after another, until the reply is complete. Try it below.
        `),
        demo("next-word"),
        text(`
          ## Why this matters for teachers

          - It is **fluent**, because it has seen millions of good explanations.
          - It is **flexible**: the same tool writes a story, a quiz or a parent letter.
          - It can be **confidently wrong**, especially about dates, numbers, quotations, local facts and page numbers in your textbook.
          - Its knowledge has a **cut-off date**. It may not know about a recent syllabus change unless the tool searches the web.
        `),
        warn("Hallucinations", "When AI gives a fluent but **false** answer, it’s called a **hallucination**: an invented quotation, a wrong year, a book that doesn’t exist. Treat every AI answer as a **first draft** that needs your expert eye."),
        cards("Myth or fact? Tap to check", [
          ["“AI will replace teachers.”", "Myth. AI can draft and explain, but it can’t build relationships, read the room, inspire or care for students. That is the heart of teaching."],
          ["“You need to be good with computers.”", "Myth. If you can send a WhatsApp message, you can use an AI assistant."],
          ["“AI is always right.”", "Myth. AI makes mistakes. Your subject knowledge is what makes it useful."],
          ["“Using AI to plan is cheating.”", "Myth. Using AI to draft is like using a good reference book, as long as you review and own the final work."],
          ["“AI only works in English.”", "Myth. The main tools work in Hindi and many Indian languages. Quality varies, so check important text."],
        ]),
        tip("The 80/20 rule", "Let AI do the first **80%**: the draft. Spend your energy on the most important **20%**: checking it, personalising it and connecting it to your students."),
        quiz("An AI tool gives a wrong date in a Class 8 history worksheet. What is the best explanation?",
          ["It predicted plausible-sounding text without checking the fact", "The tool has been hacked", "Someone edited its database that morning", "History questions are not supported by AI"],
          "Language models generate likely text, not checked facts. Dates, names and figures always need a quick check."),
      ]),
      lesson("meet-the-assistants", "Meet the AI assistants: ChatGPT, Claude, Gemini and Copilot", 20, [
        text(`
          ## The four assistants most teachers use

          All four can chat, write, explain, summarise and translate. Each has its own strengths.

          - **ChatGPT** (by OpenAI): the best-known assistant and a great all-rounder for writing, ideas, explanations, images and voice chat. **chatgpt.com** and mobile apps.
          - **Claude** (by Anthropic): known for clear, careful writing and for handling **long documents**, like a whole chapter or a policy PDF. **claude.ai** and mobile apps.
          - **Gemini** (by Google): works closely with **Gmail, Docs, Drive, Slides and Classroom**. Useful if your school uses Google Workspace. **gemini.google.com** and the Gemini app.
          - **Copilot** (by Microsoft): free chat at **copilot.microsoft.com**. With Microsoft 365, it also works **inside Word, PowerPoint, Excel and Outlook**.
        `),
        tip("Which one should I pick?", "Honestly, any of them is fine to start. Pick **one** and use it for two weeks. If your school uses Google, try Gemini; if it uses Microsoft, try Copilot."),
        note("Other useful free tools", "**NotebookLM** (Google): upload your notes or chapters and ask questions about only those sources. **Perplexity**: an AI search tool that shows its sources. **Canva**: AI help for posters and presentations."),
        text(`
          ## Your first conversation, step by step

          1. **Open the official website or app.** Check the maker’s name, and avoid look-alike apps.
          2. **Sign up** with your email or Google/Microsoft account. Use your **school account** if your school allows it.
          3. **Open Settings → Privacy / Data.** Look at chat history and whether your chats are used to improve the AI. Choose what you’re comfortable with.
          4. **Type your request** just like a message to a colleague, then read, check and ask follow-up questions.
        `),
        tip("Use your voice", "Most apps have a **microphone** button. You can speak your request in English, Hindi or another language. Handy when you’re busy."),
        activity("Try it now (5 minutes)", `
          Open one assistant and type: *“I teach Class 5 in a CBSE school. Suggest 5 fun ways to start a lesson on fractions. Keep each idea to two lines.”*

          Then follow up: *“I like idea 3. Turn it into a 10-minute activity with steps.”*
        `),
        quiz("Your school uses Google Classroom and Google Docs. Which assistant fits most naturally?",
          ["Gemini", "Copilot", "None, because AI can’t work with Google apps", "Only paid tools"],
          "Gemini is made by Google and works inside Google apps."),
      ]),
      lesson("free-vs-paid", "Free vs paid: what Indian teachers actually need", 15, [
        text(`
          ## The good news: free is enough to start

          All four assistants have a **free plan** that handles everyday teaching tasks well: lesson ideas, worksheets, emails, explanations.

          **Paid plans** mainly add:

          - **More usage**, so you see fewer “you’ve reached your limit” messages
          - The **most advanced models** and faster replies
          - Extras like longer documents, file analysis, image tools and deeper research
        `),
        warn("Prices change often", "The figures below are **approximate, as of October 2026**, and offers change often (student and telecom offers, for example). Always check the **official pricing page** inside each app before paying. Prices usually exclude GST."),
        text(`
          - **ChatGPT:** Free with daily limits · **Go** about ₹399/month · **Plus** about ₹1,999/month
          - **Gemini:** Free with a Google account · **Google AI Plus** about ₹399/month · **Google AI Pro** about ₹1,950/month, with extra Google storage
          - **Claude:** Free with limits that reset every few hours · **Pro** about US$20/month (shown in rupees at checkout)
          - **Copilot:** Free on the web and app · **Microsoft 365 Personal / Family** adds Copilot inside Word, Excel, PowerPoint and Outlook
        `),
        tip("Ask your school first", "Many schools already pay for **Google Workspace for Education** or **Microsoft 365**, and your school account may already include AI features. Ask your IT coordinator before buying anything yourself."),
        points(["Start free; it’s enough for most teachers", "Pay only if you hit limits every week or need a specific feature", "One paid plan is usually enough, not all four", "Check official pricing pages, because offers change"], "Smart money tips"),
        quiz("You use a free plan and hit the limit about once a month. What makes most sense?",
          ["Stay on the free plan for now", "Buy every paid plan", "Stop using AI", "Buy the most expensive plan"],
          "If free covers your real needs, there’s no need to pay."),
      ]),
      lesson("five-point-check", "The 5-point fact-check: catching AI mistakes before class", 20, [
        text(`
          ## Before anything reaches students, check:

          1. **Facts:** names, dates, numbers, formulas and definitions, against your textbook or an official source
          2. **Level:** is the vocabulary and difficulty right for this class?
          3. **Bias:** is it fair to girls and boys, all regions, communities and abilities?
          4. **Context:** is it Indian and local where it should be (₹, monsoon, cricket, not dollars and snow days)?
          5. **Purpose:** does it actually serve today’s learning outcome?
        `),
        spot("Spot the mistakes", "An AI wrote this for a Class 6 science lesson. Tap the sentences you think are wrong, then check.", [
          "Water boils at 100 °C at sea level.",
          ["The Sun goes around the Earth once every 24 hours.", "The Earth spins on its own axis once a day, which gives us day and night. The Earth goes around the Sun once a year."],
          "Plants make their food using sunlight, water and carbon dioxide.",
          ["The Ganga starts in the Western Ghats.", "The Ganga starts at the Gangotri glacier in the Himalayas."],
          "Magnets attract iron but not wood or plastic.",
        ]),
        warn("Invented sources", "If AI gives you a reference, a quotation or a statistic, assume it may be invented until you find it in an original source."),
        scenario("The wrong date", "Mrs. Kapoor asked an AI for a short history of the Indian Constitution. The text was excellent, but one year was wrong. She caught it because she checked one fact against the NCERT textbook. Now she always does a quick fact-check before printing."),
        points(["Check facts against the textbook", "Check level and tone", "Check for bias and stereotypes", "Make examples local", "Keep it tied to the learning outcome"], "The 5-point check"),
        quiz("AI has written a quotation for your lesson. You can’t find it in any reliable source. What should you do?",
          ["Leave it out, or replace it with a quotation you can find in a real source", "Use it, because it sounds right", "Ask the AI if it is real and trust its reply", "Change one word and use it"],
          "Invented quotations are a common hallucination. Use only what you can verify."),
      ]),
    ]),

    // ─────────────────────────────── MODULE 2 ───────────────────────────────
    mod("m2", "Prompt anatomy: how to talk to AI for reliable results", [
      lesson("rtcf", "The 4-part teacher prompt: Role, Task, Context, Format", 20, [
        text(`
          ## The RTCF recipe

          A **prompt** is simply what you ask the AI. Good prompts have four ingredients:

          1. **Role:** who should the AI act as? *“Act as an experienced Class 7 maths teacher in a CBSE school.”*
          2. **Task:** what exactly do you want? *“Create 8 word problems on percentages.”*
          3. **Context:** who is it for, and what do they know? *“Mixed-ability students; use Indian names and rupees. We finished NCERT Chapter 8.”*
          4. **Format:** how should it look? *“A table with question, answer and difficulty.”*

          You don’t need all four every time, but **context and format** make the biggest difference.
        `),
        scenario("Two teachers, one tool", `Ms. Kavita asks an AI to “make a lesson on fractions” and gets something generic and foreign: dollars, pizza slices, “5th grade”.

Mr. Rahul asks for “a 15-minute Class 4 warm-up on equivalent fractions using roti and laddoo examples, in simple English, ending with a 3-question exit ticket” and uses it almost unchanged.

Same tool. The difference was the **context** each teacher gave.`),
        builder("Build your own prompt", [
          ["Role", ["Act as an experienced Class 6 science teacher in a CBSE school.", "Act as a primary teacher in a State board school.", "Act as a Class 9 social science teacher."]],
          ["Task", ["Create 10 exit-ticket questions on photosynthesis.", "Plan a 40-minute lesson on the water cycle.", "Write 5 everyday examples that explain friction."]],
          ["Context", ["Most students are first-generation English learners, so keep sentences short.", "The class has 50 students and no lab.", "Use examples from Indian villages and cities."]],
          ["Format", ["Give a table with question, answer and difficulty.", "Use numbered steps with timings.", "Keep it under 150 words."]],
        ]),
        tip("Give it your material", "Paste a paragraph from your textbook or notes and say **“use only this text”**. Grounding the AI in your own source sharply reduces mistakes."),
        quiz("Which part of RTCF is “Students are mixed ability; use Indian names”?",
          ["Context", "Role", "Task", "Format"],
          "Context tells the AI who the output is for."),
      ]),
      lesson("control-quality", "Controlling output quality: tone, format, difficulty and length", 20, [
        text(`
          ## Set the boundaries

          Add **constraints** to prevent the most common problems:

          - **Length:** “Each explanation under 40 words.”
          - **Vocabulary:** “Use only words a Class 4 student knows; define any new term.”
          - **Source:** “Use only facts in the text below. If something isn’t there, say ‘not in text’.”
          - **Tone:** “Warm and encouraging, for 10-year-olds.”
          - **Inclusion:** “Balance girls and boys; avoid stereotypes about regions or communities.”

          Phrase them **positively** when you can: “Write in simple sentences” works better than “Don’t write complex sentences.”
        `),
        tip("Allow an ‘I don’t know’", "Giving the AI permission to say “not in text” or “not sure” noticeably reduces made-up content."),
        text(`
          ## Show, don’t just tell (few-shot prompting)

          Give the AI **one to three examples** of exactly what you want. It will copy the format, tone and difficulty far better than from instructions alone.
        `),
        prompt(`
          Here are two exit tickets I like:

          Example 1: A shop sells 3 pens for ₹45. How much do 7 pens cost? Show one way to check your answer.
          Example 2: Meera says 4/8 is bigger than 1/2 because 4 and 8 are bigger numbers. Is she right? Explain in one sentence.

          Now write 5 more on ratios in the same style: one calculation plus one "explain or check" part, using everyday Indian contexts.
        `),
        text(`
          ## Ask for the shape you need

          - **Tables** for lesson plans, question banks and rubrics
          - **Your school’s template:** paste it and say “fill this in exactly”
          - **Fixed fields:** “For each question give: Question / Options A–D / Answer / Explanation”
          - **CSV** (comma-separated) to paste a whole quiz into a spreadsheet or Google Forms in seconds

          Labelled sections also help. Put **SOURCE TEXT (use only this):**, **INSTRUCTIONS:** and **OUTPUT FORMAT:** on separate lines, so the AI never mixes up your notes with your instructions.
        `),
        quiz("You want to import 20 MCQs into a spreadsheet. Which instruction helps most?",
          ["Return CSV with columns: question, A, B, C, D, answer, explanation", "Make it look nice", "Write the questions as a story", "Use as many emojis as possible"],
          "A strict, machine-readable format saves copying time and avoids errors."),
      ]),
      lesson("follow-ups", "Fixing weak answers in two follow-ups", 15, [
        text(`
          ## Treat it like a conversation

          The first answer is rarely the final one. Don’t start over. Reply with **specific feedback**:

          - *“Make questions 3–5 harder; they should need explaining, not recalling.”*
          - *“Replace the foreign examples with Indian ones.”*
          - *“Simpler, for Class 4, and maximum 5 points.”*
          - *“Add an answer key at the end.”*
          - *“Same content, but as a printable half-page worksheet.”*
        `),
        text(`
          ## Ask the AI to review its own work

          - *“Which of these questions could have more than one correct answer?”*
          - *“Which items test recall rather than application? Rewrite them.”*
          - *“Solve each maths question step by step and flag any where your answer differs from the key.”*

          A review in a **fresh chat** (paste the output and ask for a critique) often catches more, because the AI isn’t defending its earlier answer.
        `),
        warn("A review isn’t proof", "Self-review reduces mistakes but doesn’t remove them. AI can confidently approve a wrong answer. The final check is always yours."),
        choices("The worksheet is too hard", `You asked for a Class 5 worksheet on the water cycle. The AI’s answer uses words like “condensation nuclei” and “transpiration rate”. What do you do?`, [
          ["Reply: “Rewrite this for Class 5 students who read below grade level. Short sentences, everyday examples, and define any science word in brackets.”", "best", "Specific follow-ups fix the problem in one step, and you keep the parts that were good."],
          ["Start a new chat and type the same prompt again.", "okay", "You might get a different answer, but you’ve thrown away the draft and given the AI no new information."],
          ["Use it anyway. The students will manage.", "risky", "If the words are above your students’ level, they won’t learn from it. A 10-second follow-up fixes this."],
        ]),
        tip("Save your winners", "When a prompt works well, copy it into a note called **“My prompt library”**. Next time, just change the topic. You’ll build this properly in Module 4."),
      ]),
    ]),

    // ─────────────────────────────── MODULE 3 ───────────────────────────────
    mod("m3", "Everyday classroom and weekly planning", [
      lesson("lesson-plans", "Board-aligned lesson plans in minutes", 20, [
        text(`
          ## Start from the learning outcome, not the activity

          NCERT and most State boards publish **learning outcomes** for every class and subject. Paste the outcome into your prompt, and tell the AI about your real constraints:

          - Class size (40? 60?) and seating
          - Materials and devices you actually have
          - Time available, and what you’ve already covered
          - Languages your students are comfortable in
        `),
        prompt(`
          Act as an experienced Class 6 science teacher in a CBSE school.
          The learning outcome is: "Students classify materials as conductors and insulators."
          Plan a 40-minute lesson that ends with students able to do this. We have one set of batteries, bulbs and wires for a class of 48.
          Include: a 5-minute hook, explicit teaching, a group activity, and a 3-question exit ticket.
          For each step, give one line on why it helps learning.
        `),
        scenario("A realistic plan", "Ms. Fatima teaches Class 7 science to 52 students with no lab. She asks for a plan on acids and bases “using only kitchen items students can bring: haldi, lemon, soap, baking soda”. The AI suggests a turmeric-indicator demonstration with group observation sheets, and it works well in her room."),
        tip("Ask for the ‘why’", "Adding “For each step, give one line on why it helps learning” helps you judge the plan and change it with confidence."),
        quiz("What should you paste into a prompt to keep a lesson plan aligned to your curriculum?",
          ["The official learning outcome and chapter details", "Your students’ full names and marks", "Nothing, because AI knows every syllabus perfectly", "Only the word “CBSE”"],
          "The learning outcome anchors the plan. Never paste student names or marks."),
      ]),
      lesson("worksheets", "Worksheets, quizzes and competency-based questions", 20, [
        text(`
          ## A quick, reliable workflow

          1. Paste the textbook section or your notes.
          2. Ask for questions **at three levels**: recall, application, reasoning.
          3. Ask for an **answer key with short explanations**.
          4. Ask: “Which answers could be disputed or have more than one correct option?”
          5. Solve the hard ones yourself before printing.

          ## Competency-based questions

          CBSE and other boards now include many **competency-based questions**: case-based, source-based, data-based and assertion–reason items that test whether students can **apply** a concept in a new situation. AI is very good at drafting these.
        `),
        prompt(`
          Write a case-based question set for Class [8] [Science] on [friction].
          - Case: 80–120 words, a realistic situation in India, new to students
          - 4 questions: 2 MCQs testing application, 1 assertion–reason, 1 short answer that needs an explanation
          - For each MCQ, base the wrong options on common misconceptions, and name the misconception
          - Answer key with explanations at the end
        `),
        tip("Use real data", "Paste a real table (rainfall, prices or census figures from an official source) and ask for questions on it. Real data avoids invented statistics."),
        warn("Maths and science answers", "AI can make arithmetic slips and mix up units. Work through every numerical answer yourself before printing the key."),
        quiz("What makes a question competency-based rather than recall-based?",
          ["Students apply a concept to an unfamiliar, realistic situation", "It is longer", "It uses difficult vocabulary", "It appears at the end of the chapter"],
          "Competency-based items test application in a new situation, not memorised text."),
      ]),
      lesson("three-levels", "One topic, three learner levels", 15, [
        text(`
          ## Same goal, different support

          Give the AI one text or task and ask for **three versions with the same learning goal**:

          - **Support:** shorter sentences, key words in bold, a word bank, a worked example
          - **Core:** the grade-level version
          - **Stretch:** an extra “why” or “what if” question, with less help
        `),
        prompt(`
          Here is a passage on the Mughal empire for Class 7: [paste passage]
          Create three versions for different reading levels: support, core and stretch.
          Keep the same five key facts in all three. Add two comprehension questions to each.
        `),
        scenario("Three levels, one goal", "Mr. Iyer’s Class 8 students read at very different levels. He asked AI to rewrite a passage at three levels. Everyone learned the same key facts, then discussed together, and quieter students joined in because they understood the text."),
        tip("Avoid labels", "Print versions on the same paper and call them A, B and C, not ‘easy’ and ‘hard’. Students should never feel sorted."),
        quiz("What stays the same when you differentiate with AI?",
          ["The learning goal and the key facts", "The difficulty for everyone", "The number of words", "Nothing"],
          "Change the path, not the destination. Check that no facts changed between versions."),
      ]),
      lesson("indian-languages", "Multilingual classrooms: Hindi and regional languages", 15, [
        text(`
          ## Bilingual support

          NEP 2020 encourages teaching in the home language where possible, especially in the early years. AI can help you:

          - Make a **bilingual glossary** (English + Hindi, Marathi, Tamil…) for a chapter
          - Explain a concept first in the home language, then in English
          - Translate instructions so parents can help at home
        `),
        prompt(`
          Make a bilingual glossary for Class [6] Science, Chapter [name]. List the 12 most important words.
          For each word give: the English word | the [Hindi] word | a one-line meaning in simple [Hindi] | an everyday example from Indian life.
          If a science word has no common [Hindi] equivalent, keep the English word and explain it in [Hindi].
        `),
        warn("Check translations with a person", "Quality varies by language and topic. Technical words (photosynthesis, denominator) are often translated oddly. Ask a colleague who speaks the language to check before printing or sending."),
        quiz("AI translates your science worksheet into Odia. What is the best next step?",
          ["Have a fluent Odia speaker check the key terms before using it", "Use it as is, since AI translation is perfect", "Never use translated material", "Translate it back to English and assume it is right"],
          "Translation is a good first draft, but technical vocabulary needs a human check."),
      ]),
      lesson("feedback-parents", "Student feedback and kind parent messages", 20, [
        text(`
          ## Faster, better feedback

          - **Rubrics:** *“Create a simple 4-level rubric for a Class 7 paragraph on ‘My favourite festival’: ideas, organisation, vocabulary, grammar.”*
          - **Feedback starters:** paste an anonymous answer and ask *“Give two strengths and one next step, in a kind tone for a 12-year-old.”*
          - **Common mistakes:** *“Here are 5 wrong answers students gave. What misconceptions do they show?”*
        `),
        tip("Glow and grow", "Ask for one **glow** (what went well) and one **grow** (what to improve). Short, kind feedback is the kind students actually read."),
        warn("You decide the marks", "AI can suggest feedback, but **final grades and judgments are yours**. Remove names before pasting student work, and never upload mark lists."),
        text(`
          ## Parent messages that land well

          AI is very good at turning a rushed note into a warm, clear message, in English and the family’s language.
        `),
        prompt(`
          Draft a warm, short WhatsApp message to parents of my Class [4] students about [the Parent–Teacher Meeting on Saturday at 10 am].
          Write it in English and [Kannada]. Under 60 words each. Friendly tone; mention they can bring younger children.
        `),
        scenario("A worried parent", "A parent wrote angrily that their child was “always scolded”. Ms. Deshpande asked AI: “Help me reply calmly and kindly. Acknowledge the worry, share one positive thing about the child, and invite them to meet. Under 80 words.” She edited two lines to sound like herself and sent it. The meeting went well."),
        quiz("Which task should stay with the teacher, not the AI?",
          ["Deciding a student’s final grade", "Drafting a rubric", "Suggesting feedback phrases", "Listing common mistakes"],
          "AI assists; teachers decide grades."),
      ]),
    ]),

    // ─────────────────────────────── MODULE 4 ───────────────────────────────
    mod("m4", "Advanced lesson design and unit chaining", [
      lesson("learning-outcomes", "Mapping prompts to NCERT and board learning outcomes", 20, [
        text(`
          ## Name the outcome precisely

          Paste the **exact wording** of the learning outcome (from NCERT’s learning outcomes document, your State syllabus or board curriculum) and ask the AI to show which part each activity addresses:

          “For each activity, state: (a) which part of the outcome it addresses, (b) what evidence of learning it produces, (c) its Bloom’s level.”

          Then check the alignment yourself. AI often claims more than it delivers.

          ## Watch the verb

          If the outcome says *analyse* or *compare* and every task asks students to *list* or *define*, the plan is misaligned, however neatly it is formatted.
        `),
        sort("Does the task match the outcome?", "The outcome is: “Students compare the features of two forms of government.” Sort each AI-suggested task.", ["Matches ✅", "Doesn’t match ❌"], [
          ["Fill a two-column table showing how democracy and monarchy differ on who makes laws, and say which you prefer and why.", 0, "Students set the two side by side and judge them. That is comparing."],
          ["Write the definition of “democracy” from the textbook.", 1, "This is recall. It doesn’t ask students to compare anything."],
          ["Debate in pairs: which form of government protects citizens’ rights better? Use two examples.", 0, "Students weigh both forms against each other with evidence."],
          ["Match 10 key words to their meanings.", 1, "Useful vocabulary practice, but it stays at recall level."],
          ["Write a paragraph on one similarity and one difference between the two forms.", 0, "Similarities and differences are the core of comparing."],
        ]),
        resource("NCERT: textbooks and curriculum resources", "https://ncert.nic.in/textbook.php", "Official textbooks to paste from when grounding your prompts"),
        quiz("An outcome says “students compare two forms of government”. The AI’s activities all ask students to define terms. What is the problem?",
          ["The tasks don’t reach the thinking level the outcome requires", "There are too few definitions", "The outcome is wrong", "Nothing; definitions are always enough"],
          "Alignment means tasks ask for the same thinking as the outcome’s verb, here comparing."),
      ]),
      lesson("unit-chain", "Prompt chaining: a complete one-week unit", 25, [
        text(`
          ## Break big jobs into linked steps

          One giant prompt for a whole unit gives shallow results. Chain smaller prompts instead, feeding each answer into the next:

          1. **Unit map:** outcomes, key ideas, common misconceptions, number of lessons
          2. **Lesson sequence:** one line per lesson with its objective (check the order makes sense!)
          3. **Lesson plans:** one at a time, each referring back to the unit map
          4. **Activities:** practice tasks for each lesson, at three levels
          5. **Test and rubric:** an end-of-unit assessment and rubric aligned to the outcomes in step 1
          6. **Review:** “Check this unit for gaps between the outcomes and the assessment.”
        `),
        tip("Approve each link", "Fix problems at step 2 before you ask for step 3. Mistakes grow as they travel down a chain."),
        text(`
          ## Keep a unit brief

          Write a short **unit brief** once and paste it at the top of every step (or keep the whole chain in one conversation or project):
        `),
        prompt(`
          UNIT BRIEF
          Class and subject: [Class 7 Science, CBSE]
          Chapter: [NCERT Chapter name]
          Learning outcomes: [paste the exact outcomes]
          Students: [48 students, mixed English levels, no lab]
          Time: [5 periods of 40 minutes]
          House rules: Indian examples; simple English; balance girls and boys; flag any fact you are unsure of.

          STEP 1: Using the brief above, make a unit map: the outcomes, 5 key ideas, the 3 most common student misconceptions, and how many lessons each idea needs.
        `, "Unit brief + Step 1 (copy & fill in)"),
        quiz("Why is prompt chaining better than one giant prompt for a whole unit?",
          ["Each step can be checked and fixed before building on it", "It uses fewer words overall", "AI cannot read long prompts", "It removes the need for teacher review"],
          "Chaining gives you checkpoints where you can correct the direction."),
      ]),
      lesson("prompt-library", "Your reusable prompt library and custom assistant", 20, [
        text(`
          ## Turn good prompts into templates

          Replace the specific parts with **[placeholders]**: [class], [topic], [outcome], [number], [language]. Keep them in one document, sorted by task:

          - **Planning:** unit map, lesson plan, hook ideas
          - **Practice:** question bank, case-based set, three-level worksheet
          - **Assessment:** rubric, answer-key review, feedback comments
          - **Communication:** parent message, notice, translation

          A library shared across your department means everyone uses the best version.
        `),
        prompt(`
          Act as an experienced [class/subject] teacher. Create a [40]-minute lesson plan on [topic] from [NCERT chapter].
          Include a 5-minute hook, explicit teaching, guided practice in pairs, independent practice and a 3-question exit ticket.
          Students: [describe your class]. Use Indian examples and simple English.
        `, "Starter template: lesson plan"),
        prompt(`
          Write [15] questions on [topic] for Class [x]: 5 easy recall, 5 application, 5 higher-order.
          Include the answer and the most common wrong answer for each.
        `, "Starter template: question bank"),
        text(`
          ## Save your setup once: custom assistants

          Most major tools let you save standing instructions and files, so you don’t repeat your context every time:

          - **ChatGPT:** custom instructions, Projects and custom GPTs
          - **Gemini:** Gems
          - **Claude:** Projects with instructions and project knowledge
          - **Copilot:** agents in Microsoft 365 (depending on your licence)

          Feature names change often, so check your tool’s help pages. In the standing instructions, put your **house style** (class level, Indian context, language, inclusion rules), your **formats** (lesson-plan and rubric templates), your **source material** (syllabus outcomes, chapter notes) and your **quality rules** (“Flag uncertain facts. Use only the sources provided when asked.”).
        `),
        warn("Files you upload", "Only upload documents you’re allowed to share: your own notes and public curriculum documents. Never student records."),
        quiz("What belongs in the standing instructions of a custom subject assistant?",
          ["Your class level, house style, formats and quality rules", "Your students’ names and marks", "Your school login password", "Nothing; instructions don’t help"],
          "Standing instructions hold your teaching context and quality rules, never personal data or passwords."),
      ]),
    ]),

    // ─────────────────────────────── MODULE 5 ───────────────────────────────
    mod("m5", "Safe, legal and ethical AI in Indian schools", [
      lesson("dpdp-privacy", "Protecting student privacy under India’s DPDP Act", 20, [
        text(`
          ## India’s data protection law

          The **Digital Personal Data Protection (DPDP) Act, 2023**, with its Rules notified in November 2025, treats **everyone under 18 as a child**. It sets strict conditions on handling children’s personal data, including verifiable parental consent in many cases. Schools have limited exemptions for their own educational work, but **pasting student data into a public AI tool is not one of them**. Your school may also have its own policy; follow it.

          ## Never paste into an AI tool

          - Student names, roll numbers, Aadhaar, phone numbers or photos
          - Marks or remarks linked to a child who can be identified
          - Health, disability, family or caste information
          - Confidential documents, like exam papers before the exam

          ## Safe habit: de-identify first

          Instead of “Riya Sharma, 7B, scored 12/40 and has dyslexia”, write “A Class 7 student who finds reading difficult scored 30% on fractions.” You get the same help without sharing anyone’s data.
        `),
        sort("Safe to paste?", "Would you type each of these into a public AI assistant?", ["Safe ✅", "Not safe ❌"], [
          ["“Suggest activities for a Class 5 student who struggles with multiplication tables.”", 0, "It describes a learning need without identifying anyone."],
          ["A list of your class’s names with their unit-test marks.", 1, "Names linked to marks are personal data. Never paste them."],
          ["A paragraph written by “Student A”, with the name removed.", 0, "De-identified work is the safe way to get feedback ideas."],
          ["A photo of a student’s notebook with their name on the cover.", 1, "Photos and names identify the child. Crop or remove them first."],
          ["A summary of a counselling note about a student’s family.", 1, "Family and wellbeing information is especially sensitive."],
          ["The NCERT chapter you are teaching next week.", 0, "Public curriculum material contains no student data."],
        ]),
        points(["De-identify first", "Use school-approved tools, ideally with your school account", "Check privacy settings once", "When in doubt, leave it out"]),
        resource("MeitY: Data protection framework", "https://www.meity.gov.in/data-protection-framework", "Official page for the DPDP Act and Rules"),
      ]),
      lesson("academic-integrity", "AI-written homework and fair classroom rules", 20, [
        text(`
          ## Set clear rules: the traffic light

          For each assignment, tell students what is allowed:

          - **Red:** no AI at all (for example, a class test)
          - **Amber:** AI for ideas only, and say how you used it
          - **Green:** AI allowed, but you must check it and explain your work

          Value the **process**: ask for drafts, rough work and short spoken explanations. These show learning in a way a finished essay can’t.
        `),
        choices("The too-perfect essay", `Riya’s essay is far more polished than her usual work. You suspect AI wrote most of it. What do you do first?`, [
          ["Ask Riya, kindly and privately, to explain her main argument and how she wrote it.", "best", "A conversation shows what she really understands and keeps her trust. If she used AI, you can agree a fair next step, like rewriting one section in her own words."],
          ["Run it through an AI detector and give marks based on the score.", "risky", "Detectors often make mistakes and can wrongly flag honest students, especially those writing in a second language. A score is not proof."],
          ["Give zero and tell the class what happened.", "risky", "Public punishment without evidence harms trust, and Riya learns nothing about using AI well."],
        ]),
        warn("Detectors are not proof", "AI-writing detectors often make mistakes. Never use a detector score as your only evidence."),
        text(`
          ## Teach AI literacy, don’t just ban it

          Students already use AI at home. Help them see that AI can be wrong and biased, and that **their own thinking matters**. Show them good uses, like *“Quiz me on this chapter”* or *“Explain this a different way”*, rather than shortcuts.
        `),
        reflect("Write one simple AI rule you could share with your class this week."),
      ]),
      lesson("bias-safety", "Bias, age-appropriateness and safe classroom boundaries", 15, [
        text(`
          ## Defaults are not neutral

          AI learned mostly from Western, English-language writing. Without guidance you get dollars, snow, Thanksgiving, and stereotypes like engineers always being men.

          Ask for inclusion clearly:

          - “Use names and contexts from different Indian regions and communities.”
          - “Show girls and boys in leadership and science roles.”
          - “Include rural and urban examples.”

          Then **read it** through the eyes of the student in your class most likely to be left out.
        `),
        tip("Turn it into a lesson", "Show students an AI answer that contains a mistake or a stereotype and ask them to find it. It builds critical thinking, a skill they need for life."),
        note("Age limits", "Each AI tool sets its **own minimum age** in its terms (often 13 with parental permission; Claude’s consumer apps require users to be 18+). Check the terms and your school policy before asking students to sign up. With younger students, **demonstrate from your own screen** instead."),
        resource("UNESCO: AI competency framework for teachers", "https://www.unesco.org/en/articles/ai-competency-framework-teachers", "Global guidance on ethical, teacher-guided AI use"),
        quiz("An AI-written story for your class shows every scientist as a man. What is the best response?",
          ["Ask the AI for diverse characters, then edit the story before using it", "Use it anyway", "Tell students AI is always fair", "Never use stories"],
          "Spot bias and correct it before it reaches students."),
      ]),
    ]),

    // ─────────────────────────────── MODULE 6 ───────────────────────────────
    mod("m6", "Capstone and your 30-day classroom rollout", [
      lesson("capstone", "Capstone: build a classroom-ready unit for your subject", 45, [
        text(`
          ## Your task

          Choose a unit you will teach in the next month. Using your unit brief and the six-step chain from Module 4, build it with AI as your drafting partner.

          ## What you’ll finish with

          - A unit map with outcomes and common misconceptions
          - A lesson sequence (4–8 lessons)
          - Two complete lesson plans
          - One worksheet at three levels
          - One competency-based assessment with an answer key
          - One rubric
          - (Optional) A glossary or parent note in your students’ home language
        `),
        activity("Quality check before you finish", `
          Tick each one:

          - Every learning outcome is assessed somewhere
          - Every task matches the thinking level of its outcome
          - Facts and answers are checked against the textbook (the 5-point check)
          - Examples are local and include everyone
          - Nothing contains any student’s personal data
          - You’ve saved your best prompts to your library
        `),
        reflect("Paste your unit map here. What did you change most from the AI’s first draft, and why?"),
      ]),
      lesson("thirty-day-plan", "Your 30-day AI adoption plan", 15, [
        text(`
          ## Start small, grow steadily

          1. **Week 1: Explore.** Set your privacy settings and use one assistant for 3 small tasks: a parent message, lesson ideas and a short quiz.
          2. **Week 2: Plan.** Use RTCF prompts to plan two full lessons and one worksheet. Run the 5-point check on everything.
          3. **Week 3: Differentiate.** Make three-level versions of one text and one note in your students’ home language.
          4. **Week 4: Reflect and share.** Note what saved time and what needed fixing. Share one great prompt with a colleague.

          After that, add one new task only when the last one feels routine.
        `),
        tip("Track your time", "Write down how long a task took before AI and after. In a month you’ll know exactly how many hours you’re saving, and it’s great for your appraisal or CPD record."),
        reflect("What is the first task you will hand to AI tomorrow, and how will you check it before it reaches students?"),
      ]),
      lesson("exam-certificate", "Exam prep and your QR-verified certificate", 10, [
        cards("Quick revision: tap each card", [
          ["What is a hallucination?", "A fluent, confident AI answer that is false. Check facts, dates, numbers and quotations."],
          ["What does RTCF stand for?", "Role, Task, Context, Format: the four parts of a strong prompt."],
          ["What is few-shot prompting?", "Putting one to three examples of what you want into the prompt."],
          ["What is prompt chaining?", "Breaking a big job (like a unit) into linked steps, checking each before the next."],
          ["What are the 5 points of the fact-check?", "Facts, level, bias, context and purpose."],
          ["Who is a “child” under the DPDP Act?", "Anyone under 18."],
          ["Is an AI-detector score proof?", "No. Talk to the student about their process instead."],
          ["Who decides grades?", "Always the teacher. AI only assists."],
        ]),
        text(`
          ## About the exam

          - **30 scenario-based questions**, **45 minutes**, **70% to pass**
          - It covers every module, with situations like the ones in this course
          - If the site asks you to finish the short orientation in **My Learning** first, do that, then come back

          ## Your certificate

          When you pass, you get a digital **Certified AI-Empowered Educator** certificate with a **QR code and credential ID**. Anyone (your principal, a school you apply to, a parent) can scan it to check it is genuine on our website.
        `),
        tip("You’re ready!", "Finish this lesson to complete the course, then take the exam whenever you feel ready. Good luck!"),
      ]),
    ]),
  ],
};

export const FLAGSHIP_COURSE: Course = {
  id: FLAGSHIP_COURSE_ID,
  programId: FLAGSHIP_PROGRAM_ID,
  price: 450,
  title: "Generative AI & Prompt Engineering for Indian Educators: From AI Basics to Classroom-Ready Lesson Design",
  category: "AI Tools for Teachers",
  hours: 7,
  level: "Beginner",
  blurb: "The one place every teacher starts: AI basics, ChatGPT, Claude, Gemini and Copilot, prompts that work, weekly planning, Indian languages, full-unit design and safe use under the DPDP Act.",
  ...content,
};
