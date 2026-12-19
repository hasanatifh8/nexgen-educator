/**
 * Free prompt libraries: a downloadable toolkit of ready-to-use prompts that comes with a course.
 * A learner sees a course's library in My Learning → Prompt library once they have access to that course.
 *
 * Writing rules: plain English, Indian examples, [square brackets] for the parts learners fill in.
 * The PDF font has no Indian scripts or emoji, so prompts stay in English letters only.
 * Every library teaches honest use: AI as a tutor that helps you learn, never as a way to copy.
 */

export type LibraryPrompt = {
  title: string;
  /** One line: when this prompt helps. */
  when: string;
  /** The prompt itself; [brackets] mark what to fill in. */
  prompt: string;
  tip?: string;
};

export type PromptLibrary = {
  courseId: string;
  title: string;
  intro: string;
  /** Short rules printed at the top of the PDF and the page. */
  rules: string[];
  prompts: LibraryPrompt[];
  /** “Write your own” recipe from the course, printed last: each step is [name, what to write]. */
  recipe: { title: string; steps: [string, string][]; example: string };
};

const COMMON_RULES = [
  "Fill in the parts in [square brackets] before you send a prompt.",
  "Never type personal details: your full name, phone number, address, school ID, photos or passwords.",
  "AI can be confidently wrong. Check important facts in your textbook or with your teacher.",
  "Use AI to learn, not to copy. Handing in AI-written work as your own is cheating.",
];

export const PROMPT_LIBRARIES: Record<string, PromptLibrary> = {
  // ─────────────────────────── Classes 6–8 ───────────────────────────
  "ai-explorers-classes-6-8": {
    courseId: "ai-explorers-classes-6-8",
    title: "Study Buddy Prompt Library (Classes 6–8)",
    intro: "12 ready-to-use prompts that turn an AI chatbot into a patient study buddy. Each one helps you understand, practise and check your own work, so you get smarter, not lazier.",
    rules: ["Use AI only with a parent’s or teacher’s permission. Many AI apps are only for ages 13+ or 18+.", ...COMMON_RULES],
    prompts: [
      {
        title: "Explain it simply",
        when: "A topic in your textbook feels confusing.",
        prompt: "I am in Class [7] in India. Explain [topic from my textbook, e.g. why the Moon has phases] in simple words, with an everyday Indian example. Keep it under 8 sentences. Then ask me one question to check I understood.",
        tip: "Answer its question! That is how you find out if you really understood.",
      },
      {
        title: "Give me a hint, not the answer",
        when: "You are stuck on a homework question.",
        prompt: "I am in Class [6] and I am stuck on this question: [paste the question]. Do not give me the answer. Give me one small hint, then wait for my reply. If I am still stuck, give me a slightly bigger hint.",
        tip: "In the exam hall there is no AI. Hints build the skill you will need there.",
      },
      {
        title: "Quiz me, one question at a time",
        when: "You want to revise a chapter before a test.",
        prompt: "Make 5 quiz questions on [chapter name] for a Class [8] student. Ask me one question at a time and wait for my answer. After each answer, tell me if I am right and explain why in one or two sentences. At the end, tell me which part I should revise again.",
      },
      {
        title: "Check my answer kindly",
        when: "You have written an answer and want feedback before your teacher sees it.",
        prompt: "Here is a question: [question]. Here is my answer: [my answer]. Do not rewrite my answer. Tell me one thing I did well, one thing that is missing or wrong, and one tip to make it better.",
      },
      {
        title: "Find my mistake in maths",
        when: "Your maths answer does not match the answer key.",
        prompt: "I am in Class [7]. I solved this problem: [problem]. My working: [write each step]. Check my steps one by one and tell me the first step where I went wrong. Do not solve the rest for me.",
      },
      {
        title: "Turn it into a story",
        when: "A science or social science idea feels dry.",
        prompt: "Explain [concept, e.g. how plants make their food] as a short, fun story with characters from an Indian village or city, for a Class [6] student. End with 3 questions about the story that test the science in it.",
      },
      {
        title: "Make a memory trick",
        when: "You need to remember a list or an order.",
        prompt: "Help me remember [what I need to learn, e.g. the planets in order from the Sun] with a fun memory trick, rhyme or short sentence. Then test me by asking me to repeat it.",
      },
      {
        title: "Learn new words",
        when: "Your chapter has difficult words.",
        prompt: "Explain these words from my Class [7] [subject] chapter in simple English. For each word give its meaning and one example sentence about everyday life in India: [word 1, word 2, word 3, word 4, word 5].",
      },
      {
        title: "Practise my English",
        when: "You want to improve your grammar and writing.",
        prompt: "I am in Class [8] and I want to practise English. Here are my sentences: [write 4 or 5 sentences]. Find any mistakes, show the corrected sentence, and explain each mistake in simple words. Then give me 3 similar sentences to correct by myself.",
      },
      {
        title: "Be a fact detective",
        when: "AI or a website told you something and you are not sure it is true.",
        prompt: "I read this: [the claim]. I am not sure it is true. Do not just say yes or no. Tell me 2 or 3 ways I can check it myself, for example which chapter of my NCERT textbook to look at, or what to ask my teacher.",
        tip: "AI sometimes makes up facts. Trust your textbook and your teacher first.",
      },
      {
        title: "Real or fake message?",
        when: "You see a surprising message, photo or video forwarded on WhatsApp.",
        prompt: "I got this forwarded message: [paste the text, after removing any names and phone numbers]. What clues could show whether it is real or fake? What should a careful person check before believing or forwarding it?",
        tip: "Never forward a message just because it looks exciting. When in doubt, ask an adult.",
      },
      {
        title: "Plan my revision",
        when: "A test is coming and you don’t know where to start.",
        prompt: "My [subject] test is on [day]. The chapters are: [chapter names]. I can study for [30] minutes a day. Make a simple day-by-day revision plan for a Class [7] student, with short breaks, and one self-quiz at the end of each day.",
      },
    ],
    recipe: {
      title: "Write your own: the super-prompt recipe",
      steps: [
        ["Who you are", "“I am in Class 7 in India…”"],
        ["What you want", "“…explain why we have day and night…”"],
        ["How you want it", "“…in simple words with an everyday example…”"],
        ["Check me", "“…then ask me one question to check I understood.”"],
      ],
      example: "I am in Class 7 in India. Explain why we have day and night in simple words with an everyday example, then ask me one question to check I understood.",
    },
  },

  // ─────────────────────────── Classes 9–12 ───────────────────────────
  "ai-smarter-studying-classes-9-12": {
    courseId: "ai-smarter-studying-classes-9-12",
    title: "Board Exam Prompt Library (Classes 9–12)",
    intro: "13 prompts that turn AI into a step-by-step doubt solver, a revision coach and a strict examiner. Built for CBSE, ICSE and State board students who want to understand, not just finish.",
    rules: [...COMMON_RULES, "For board dates, syllabus changes and exam rumours, trust only official websites such as cbse.gov.in or your board’s site."],
    prompts: [
      {
        title: "Guide me, don’t tell me",
        when: "You are stuck on a numerical, proof or long question.",
        prompt: "I am a Class [10] [CBSE] student studying [chapter]. Here is the problem: [paste it exactly]. Do not give me the full solution. Ask me one guiding question at a time and wait for my reply. Give a hint only if I am stuck twice.",
        tip: "When you finish, solve one similar problem without AI to prove you have got it.",
      },
      {
        title: "Decode a tough paragraph",
        when: "A textbook paragraph makes no sense on first reading.",
        prompt: "Here is a paragraph from my [NCERT Class 11 Biology] textbook: [paste the paragraph]. Explain it line by line in simple language. Then give me a one-sentence summary and two questions that check whether I understood it.",
      },
      {
        title: "Find my exact mistake",
        when: "Your answer is wrong and you can’t see why.",
        prompt: "Here is a [Class 12 Physics] problem: [problem]. Here is my full working: [each step]. Find the exact step where I went wrong and name the concept I misunderstood. Do not solve the rest. Then give me one similar problem to try.",
      },
      {
        title: "One-page chapter blueprint",
        when: "You want a quick revision sheet for a chapter.",
        prompt: "Make a one-page revision blueprint for [chapter] of Class [10] [subject] ([board]). Include: key concepts in one line each, important formulas or definitions, diagrams I should practise drawing, and the 3 most common exam traps. Mark anything you are not sure is in my syllabus.",
        tip: "Check the blueprint against your textbook. Fix anything that doesn’t match.",
      },
      {
        title: "Case-based question drill",
        when: "You want practice with competency-based questions.",
        prompt: "Write a case-based question set for Class [10] [subject] on [chapter]. Give a short real-life case from India (about 100 words), then 4 questions: 2 MCQs, 1 assertion–reason and 1 short answer. Ask me one question at a time, wait for my answer, then explain the correct answer.",
      },
      {
        title: "Mark my answer like an examiner",
        when: "You want to know how many marks your answer would really get.",
        prompt: "Act as a strict [CBSE] examiner. Question ([5] marks): [question]. My answer: [my answer]. Mark it step by step like a board marking scheme. Tell me the marks you would give, exactly where I lost marks, and what to add to get full marks. Do not rewrite my whole answer.",
      },
      {
        title: "Active-recall flashcards",
        when: "You want to test your memory instead of re-reading.",
        prompt: "Make 15 flashcards for [chapter] of Class [11] [subject], from easy to hard. Format each one as Q: [question] A: [short answer]. Include definitions, reasons (why questions) and one application question for every concept.",
      },
      {
        title: "Analogy plus common misconceptions",
        when: "You can repeat a definition but don’t really get the idea.",
        prompt: "Explain [concept, e.g. electric potential] using a simple everyday analogy. Then list 3 common misconceptions students have about it and explain why each is wrong. Finish with one tricky question to test me.",
      },
      {
        title: "Board-style practice paper",
        when: "You want fresh practice questions for a chapter.",
        prompt: "Make 6 practice questions in the style of [CBSE Class 12] board questions on [chapter]: 2 MCQs, 1 assertion–reason, 2 short answers and 1 long answer, with marks for each. Give the answers separately at the end so I can attempt them first.",
        tip: "These are practice questions, not real past papers. Use official sample papers too.",
      },
      {
        title: "Spaced revision timetable",
        when: "Exams are a few weeks away and you need a plan.",
        prompt: "My board exams start on [date]. Subjects: [list]. My weak chapters: [list]. I can study [5] hours a day. Make a day-by-day timetable with spaced revision (revisit each chapter after 1, 3 and 7 days), one mock test per subject, and one rest half-day per week.",
      },
      {
        title: "Plan my project honestly",
        when: "You have a school project or practical file to do.",
        prompt: "I am doing a Class [11] project on [topic]. Help me plan it: suggest 3 research questions, the steps to follow, what data or sources I should look for, and how to present it. Do not write the project for me. I will write it in my own words.",
      },
      {
        title: "Check an exam rumour",
        when: "A message claims a paper leak, a date change or a syllabus cut.",
        prompt: "I saw this message: [paste it, without names or phone numbers]. What signs suggest it could be fake? Which official website or notice should I check to confirm it?",
        tip: "Never share an unverified exam rumour. It can cause panic for thousands of students.",
      },
      {
        title: "Explore careers beyond engineering",
        when: "You are choosing a stream, a college course or a career.",
        prompt: "I am in Class [11] studying [stream] and I enjoy [interests, e.g. drawing and biology]. Suggest 5 careers that fit me, including some beyond engineering and medicine. For each: what the work involves, what to study after Class 12, and how AI is changing it. List any facts I should confirm with a career counsellor.",
      },
    ],
    recipe: {
      title: "Write your own: the coaching recipe",
      steps: [
        ["Context", "Your class, board and chapter."],
        ["The problem", "Paste it exactly, with all the given values."],
        ["The rule", "“Don’t give me the full solution.”"],
        ["The pace", "“One hint at a time; wait for my reply.”"],
      ],
      example: "I’m a Class 10 CBSE student studying Quadratic Equations. Here is the problem: [paste it]. Don’t give me the full solution. Give me one hint at a time and wait for my reply.",
    },
  },

  // ─────────────────────────── College ───────────────────────────
  "applied-generative-ai-college": {
    courseId: "applied-generative-ai-college",
    title: "College Prompt Library: Study, Code and Career",
    intro: "13 structured prompts for degree students: understanding concepts, reading research, writing with integrity, coding, data analysis and job preparation. Each one follows the structure taught in the course: role, context, task, constraints and format.",
    rules: [
      ...COMMON_RULES,
      "Never paste confidential, unpublished or third-party data, API keys or passwords into an AI tool.",
      "Follow your college’s AI policy, and say how you used AI when an assignment asks.",
    ],
    prompts: [
      {
        title: "Explain at three depths",
        when: "You are learning a new concept for a subject.",
        prompt: "Explain [concept, e.g. gradient descent] three times: (1) in plain words for a beginner, (2) at undergraduate level with the key formula, (3) the finer points an expert would add. Then ask me 2 questions to test my understanding, and wait for my answers.",
      },
      {
        title: "The structured prompt template",
        when: "You want reliable output for any task.",
        prompt: "ROLE: You are [an experienced data analyst / a writing tutor / a senior developer].\nCONTEXT: I am a [2nd-year B.Com] student. [Background the AI needs.]\nTASK: [Exactly what you want.]\nCONSTRAINTS: [Length, level, what to avoid. Say \"not sure\" if you don’t know.]\nFORMAT: [Table / bullet points / code with comments.]",
        tip: "Save versions of this that work well for you. A good prompt is reusable.",
      },
      {
        title: "Summarise and critique a paper",
        when: "You need to read a research paper or long article.",
        prompt: "Use only the text below. Summarise it in 5 bullet points. Then state: the main claim, the evidence used, the method, and 3 limitations or open questions. Flag anything you are unsure about. TEXT: [paste the abstract or section]",
        tip: "Always read the original before citing it. Summaries can miss or distort details.",
      },
      {
        title: "Plan a literature search",
        when: "You are starting an assignment, seminar or project report.",
        prompt: "I am researching [topic] for a [3rd-year] [subject] assignment. Suggest: 5 focused research questions, search keywords and synonyms, and which databases to use (for example Google Scholar or my library). Do not invent paper titles or citations.",
        tip: "AI often makes up references. Find every source yourself and check it exists.",
      },
      {
        title: "Feedback on my draft, not a rewrite",
        when: "You have written an essay or report and want to improve it.",
        prompt: "Act as a strict but fair tutor. Here is my draft: [paste]. Give feedback on argument, structure, evidence and clarity. Quote the weakest 3 sentences and explain why they are weak. Do not rewrite the draft. I will revise it myself.",
      },
      {
        title: "Debug my code",
        when: "Your program throws an error or gives the wrong output.",
        prompt: "I am writing [Python] for [what the program should do]. Here is my code: [paste]. Here is the full error or wrong output: [paste]. Explain the cause in plain words, suggest the smallest fix, and explain why it works. Do not rewrite unrelated parts.",
      },
      {
        title: "Explain unfamiliar code",
        when: "You need to understand code from a tutorial, a project or a teammate.",
        prompt: "Explain this [JavaScript] code line by line for a student who knows the basics. Then describe what the whole function does in 2 sentences, and point out any bugs, edge cases or security problems. CODE: [paste]",
      },
      {
        title: "Data analysis plan",
        when: "You have a dataset for a project and don’t know where to start.",
        prompt: "I have a CSV with these columns: [column names and types]. It has about [number] rows about [topic]. Suggest 5 useful questions to explore. For each, give pandas code, the chart to draw, and how to interpret the result. Point out any data cleaning I should do first.",
        tip: "Describe the columns instead of uploading data that is private or not yours to share.",
      },
      {
        title: "Test two prompts fairly",
        when: "You are building something with an AI model and want to know which prompt is better.",
        prompt: "I am comparing two prompts for [task]. PROMPT A: [paste]. PROMPT B: [paste]. Create 8 varied test inputs, including 2 tricky edge cases, and a 4-point scoring rubric. I will run both prompts on every input and score them myself.",
      },
      {
        title: "Mock interview",
        when: "You have an internship or placement interview coming up.",
        prompt: "Act as an interviewer for a [data analyst intern] role at a [mid-size Indian IT company]. Ask me one question at a time: 2 about my background, 3 technical, 2 behavioural. After each answer, give me short feedback and a stronger way to answer. My background: [degree, skills, one project].",
      },
      {
        title: "Sharpen my resume bullets",
        when: "Your resume lists duties instead of results.",
        prompt: "Rewrite these resume bullet points so each starts with an action verb and shows a result. Do not invent numbers or facts: where a number would help, ask me for it. BULLETS: [paste]",
      },
      {
        title: "Scope a portfolio project",
        when: "You want a project that shows employers you can build with AI.",
        prompt: "Suggest 3 portfolio projects that use AI and that I can finish in [2] weeks, working [10] hours a week. My skills: [list]. My interest: [field]. For each: the problem it solves, the tools, a week-by-week plan, and what to show in the demo and README.",
      },
      {
        title: "Semester exam sprint",
        when: "End-semester exams are close.",
        prompt: "My [course name] exam is on [date]. Units: [list]. Weak units: [list]. Make a revision plan for the days left, with active recall and one timed practice paper. Then quiz me on [weakest unit], one question at a time.",
      },
    ],
    recipe: {
      title: "Write your own: the five-part structure",
      steps: [
        ["Role", "Who the AI should act as."],
        ["Context", "Who you are and the background it needs."],
        ["Task", "Exactly what to produce."],
        ["Constraints", "Length, level, sources, and permission to say “not sure”."],
        ["Format", "Table, bullets, code, JSON: the shape you need."],
      ],
      example: "Then improve it: run it on a few test inputs, see where the output falls short, and change one part at a time.",
    },
  },
};

export const promptLibraryFor = (courseId: string) => PROMPT_LIBRARIES[courseId];
