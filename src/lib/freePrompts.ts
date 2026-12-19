/**
 * The free, public prompt hub at /prompts: copy-ready AI prompts for Indian teachers and students, one page per
 * topic. Written to answer real searches ("ChatGPT prompts for teachers", "AI prompts for board exam preparation")
 * and to be shared on WhatsApp. These are separate from the longer prompt libraries that come with each course.
 *
 * Rules: plain English, Indian examples, [square brackets] for what to fill in; every prompt keeps the human in
 * charge (check facts, no student data, learn rather than copy).
 */

export type FreePrompt = { title: string; when: string; prompt: string; tip?: string };

export type PromptCollection = {
  slug: string;
  audience: "teachers" | "students";
  /** Short name for cards and breadcrumbs. */
  name: string;
  /** Page title (for search) and main heading. */
  title: string;
  h1: string;
  description: string;
  intro: string;
  prompts: FreePrompt[];
  /** Course ids to recommend at the end of the page (only those on offer are shown). */
  courses: string[];
};

export const TEACHER_RULES = [
  "Fill in the parts in [square brackets] with your class, subject and chapter.",
  "Never paste students’ names, marks, photos or other personal details.",
  "Check every fact and answer key against your textbook before using it in class.",
  "You decide. AI drafts; the teacher reviews, edits and owns the final version.",
];

export const STUDENT_RULES = [
  "Under 18? Use AI with a parent’s or teacher’s permission, and check the app’s age rules.",
  "Never type personal details: full name, phone number, address, photos or passwords.",
  "AI can be confidently wrong. Check important facts in your textbook.",
  "Use AI to learn, not to copy. Submitting AI-written work as your own is cheating.",
];

const FLAGSHIP = "generative-ai-prompt-engineering-for-educators";

export const PROMPT_COLLECTIONS: PromptCollection[] = [
  // ───────────────────────────── Teachers ─────────────────────────────
  {
    slug: "lesson-planning",
    audience: "teachers",
    name: "Lesson planning",
    title: "ChatGPT prompts for lesson planning: free for Indian teachers",
    h1: "ChatGPT prompts for lesson planning",
    description: "10 free, copy-ready AI prompts for CBSE, ICSE and State board teachers: lesson plans, hooks, activities, explanations and unit plans for ChatGPT, Gemini, Claude or Copilot.",
    intro: "Plan a full lesson in minutes instead of an evening. Each prompt works in any free AI assistant (ChatGPT, Gemini, Claude or Copilot). Copy it, fill in the [brackets] for your class and chapter, then check and adapt what comes back.",
    courses: [FLAGSHIP, "empowering-indian-science-educators", "ai-powered-english-pedagogy"],
    prompts: [
      {
        title: "A complete 40-minute lesson plan",
        when: "You need tomorrow’s lesson planned tonight.",
        prompt: "Act as an experienced Class [6] [Science] teacher in a [CBSE] school. Plan a [40]-minute lesson on [topic] from [NCERT chapter]. The learning outcome is: [paste the outcome]. Include a 5-minute hook, explanation, a pair or group activity, and a 3-question exit ticket. My class has [45] students and [no projector]. Use Indian everyday examples.",
        tip: "Paste the official learning outcome. It keeps the plan aligned to your syllabus.",
      },
      {
        title: "Five ways to start a lesson",
        when: "You want a hook that gets students’ attention in the first 5 minutes.",
        prompt: "Suggest 5 different ways to begin a Class [7] lesson on [topic]: a question, a short story, a quick demonstration with things found in any Indian home, a puzzle, and a real-life news-style example. Keep each to 3 lines and say how long it takes.",
      },
      {
        title: "Explain it three different ways",
        when: "Some students still don’t understand after your first explanation.",
        prompt: "Give me three different ways to explain [concept] to Class [8] students who did not understand it the first time: (1) an everyday Indian analogy, (2) a step-by-step version with a small example, (3) a quick activity they can do at their desks. Simple English, no jargon.",
      },
      {
        title: "Activity for a large class with no lab",
        when: "Your class is big and materials are limited.",
        prompt: "Design a 15-minute hands-on activity on [topic] for [55] Class [6] students in one classroom with no lab. Use only things like paper, chalk, bottles, string, coins or kitchen items. Give the steps, group size, what each student does, and two questions to ask at the end.",
      },
      {
        title: "A 5E lesson for science",
        when: "You want an inquiry-based science lesson.",
        prompt: "Create a 5E lesson plan (Engage, Explore, Explain, Elaborate, Evaluate) for Class [9] [CBSE] Science on [topic]. Give timings for a [40]-minute period, a low-cost activity for Explore, two common misconceptions to address in Explain, and a competency-based question for Evaluate.",
      },
      {
        title: "Real-life connections",
        when: "Students ask “Where will we ever use this?”",
        prompt: "List 6 real-life examples from everyday life in India that use [topic, e.g. percentages]: shopping, cricket, farming, cooking, travel and money. For each, write one question I can ask Class [7] students.",
      },
      {
        title: "A one-week unit plan",
        when: "You are planning a whole chapter at once.",
        prompt: "Make a one-week plan for teaching [chapter] to Class [8] [subject] ([board]), with [5] periods of [40] minutes. For each period give the objective, main activity, homework and a quick check for understanding. End the week with a short assessment idea. Learning outcomes: [paste].",
        tip: "Check the order of ideas yourself. Fix the plan before asking for detailed lesson plans.",
      },
      {
        title: "Fill my school’s lesson-plan format",
        when: "Your school wants plans in a fixed format.",
        prompt: "Here is my school’s lesson-plan format: [paste the headings]. Fill it in exactly for a Class [5] [EVS] lesson on [topic] of [35] minutes. Do not add or remove headings. Keep each section short and practical.",
      },
      {
        title: "Questions that make students think",
        when: "You want discussion, not just recall.",
        prompt: "Write 8 questions for a Class [9] discussion on [topic]: 2 recall, 3 ‘why’ or ‘how’, 2 ‘what would happen if’, and 1 opinion question students must justify with evidence. Suggest a good answer for each so I can guide the discussion.",
      },
      {
        title: "Review my lesson plan",
        when: "You have written a plan and want a second opinion.",
        prompt: "Act as an experienced head of department. Review this lesson plan for Class [7] [subject]: [paste the plan]. Give three strengths and three specific improvements, especially for student engagement and checking understanding. Do not rewrite the whole plan.",
      },
    ],
  },
  {
    slug: "worksheets-and-question-papers",
    audience: "teachers",
    name: "Worksheets & question papers",
    title: "AI prompts for worksheets, quizzes and question papers: free for teachers",
    h1: "AI prompts for worksheets, quizzes and question papers",
    description: "10 free AI prompts for teachers to make worksheets, MCQs, case-based and competency-based questions, answer keys and rubrics for CBSE, ICSE and State boards.",
    intro: "Make practice material in minutes, at the right level for your class. These prompts produce worksheets, quizzes and board-style questions with answer keys. Always solve the answer key yourself before printing.",
    courses: [FLAGSHIP, "empowering-indian-science-educators", "ai-powered-english-pedagogy"],
    prompts: [
      {
        title: "A worksheet from your own textbook text",
        when: "You want questions that match exactly what you taught.",
        prompt: "Use only the text below from my Class [6] [subject] textbook. Make a worksheet with 5 fill-in-the-blanks, 5 MCQs (4 options each) and 3 short-answer questions. Add an answer key at the end. TEXT: [paste the paragraph or section]",
        tip: "Grounding the AI in your own text greatly reduces wrong facts.",
      },
      {
        title: "Questions at three levels",
        when: "Your class has students at very different levels.",
        prompt: "Write 12 questions on [topic] for Class [8]: 4 easy (recall), 4 medium (apply) and 4 hard (reason or explain). Label each level. Give answers separately at the end.",
      },
      {
        title: "Competency-based (case-based) questions",
        when: "You are preparing students for the new board pattern.",
        prompt: "Write a case-based question set for Class [10] [CBSE] [subject] on [chapter]. Start with a realistic situation from India (80–120 words). Then write 4 questions: 2 MCQs that test application, 1 assertion–reason, and 1 short answer that needs an explanation. Include an answer key with reasons.",
      },
      {
        title: "MCQs with smart wrong options",
        when: "You want MCQs that reveal what students misunderstand.",
        prompt: "Write 10 MCQs on [topic] for Class [9]. Make every wrong option a common student misconception, and after each question name the misconception behind each wrong option. Mark the correct answer.",
      },
      {
        title: "Assertion–reason questions",
        when: "You need practice for this tricky question type.",
        prompt: "Write 6 assertion–reason questions on [chapter] for Class [12] [subject] in the standard CBSE format with the four usual options (A to D). Give the correct option and a one-line explanation for each.",
      },
      {
        title: "A question paper from a blueprint",
        when: "You are setting a unit test or term paper.",
        prompt: "Create a [40]-mark question paper for Class [9] [subject] on [chapters]. Blueprint: [e.g. 8 MCQs of 1 mark, 4 short answers of 3 marks, 2 long answers of 5 marks, 1 case-based question of 4 marks]. Mix easy, medium and hard. Give a marking scheme with key points for each answer.",
        tip: "Compare it with the board’s latest sample paper and adjust the pattern if it has changed.",
      },
      {
        title: "A quiz you can paste into Google Forms",
        when: "You want an online quiz without typing every question.",
        prompt: "Write 15 MCQs on [topic] for Class [7]. Return them as CSV with these columns: question, option A, option B, option C, option D, correct option, explanation. No extra text before or after the CSV.",
      },
      {
        title: "A simple rubric",
        when: "You are marking projects, essays or presentations.",
        prompt: "Create a 4-level rubric (Excellent, Good, Developing, Beginning) for a Class [8] [project or essay on topic]. Criteria: [content, organisation, presentation, language]. Describe what each level looks like in simple words students can understand.",
      },
      {
        title: "Check my question paper",
        when: "You have written questions and want to catch mistakes.",
        prompt: "Review these questions for Class [10]: [paste]. Point out any question with more than one correct answer, unclear wording, a wrong answer key, or a level too hard for this class. Suggest a fix for each problem.",
      },
      {
        title: "Practice for weak students",
        when: "A few students need extra, gentler practice.",
        prompt: "Make a short practice sheet on [topic] for Class [6] students who find it difficult. Start with one fully worked example, then 3 very easy questions, then 3 slightly harder ones. Use simple words and Indian everyday examples. Add hints in brackets.",
      },
    ],
  },
  {
    slug: "feedback-parents-and-differentiation",
    audience: "teachers",
    name: "Feedback, parents & mixed-ability classes",
    title: "AI prompts for teachers: feedback, parent messages and mixed-ability classes",
    h1: "AI prompts for feedback, parent messages and mixed-ability classes",
    description: "10 free AI prompts for Indian teachers: kind student feedback, report-card remarks, WhatsApp messages to parents, Hindi and regional-language support, and differentiated teaching.",
    intro: "The everyday work that takes the most time: feedback, parent messages, and reaching every child in a mixed class. Always remove students’ names and personal details before pasting anything into an AI tool.",
    courses: [FLAGSHIP, "joyful-classroom-playgroup-to-class-5"],
    prompts: [
      {
        title: "Kind feedback on student work",
        when: "You want feedback students will actually read.",
        prompt: "Here is an anonymous answer from a Class [7] student: [paste, without the name]. Give two specific strengths and one clear next step, in a warm, encouraging tone for a [12]-year-old. Maximum 60 words.",
      },
      {
        title: "Report-card remarks without names",
        when: "Report cards are due and you need fresh wording.",
        prompt: "Write 10 different short report-card remarks (under 30 words each) for Class [4] students who [are hardworking but rush their work]. Positive, specific and with one suggestion each. Do not use any names.",
        tip: "Describe the learning pattern, never the child. Add names yourself afterwards.",
      },
      {
        title: "A WhatsApp message to parents",
        when: "You need to inform parents about an event, test or request.",
        prompt: "Draft a warm, short WhatsApp message to parents of my Class [3] students about [the unit test on Monday and what to revise]. Under 70 words. Friendly but clear, with the date and what they need to do.",
      },
      {
        title: "The same message in Hindi or a regional language",
        when: "Many parents read more comfortably in their own language.",
        prompt: "Translate this message for parents into simple, polite [Hindi / Marathi / Gujarati / Tamil]. Keep the dates and numbers exactly the same. MESSAGE: [paste]",
        tip: "Ask a colleague who speaks the language to check before sending.",
      },
      {
        title: "Reply to an upset parent",
        when: "A parent has sent an angry or worried message.",
        prompt: "Help me reply calmly and kindly to a parent who wrote: [paste, without names]. Acknowledge their concern, share one positive thing about the child’s effort, explain what I will do, and invite them to meet. Under 90 words. Professional, not defensive.",
      },
      {
        title: "One passage at three reading levels",
        when: "Some students can’t read the textbook passage on their own.",
        prompt: "Rewrite this passage for Class [6] at three levels: (A) simple sentences with a word list, (B) the normal level, (C) a challenge version with one extra ‘why’ question. Keep the same key facts in all three. Add 2 questions to each. PASSAGE: [paste]",
      },
      {
        title: "A bilingual word list",
        when: "Students struggle with English terms in a chapter.",
        prompt: "Make a table of the 12 most important words in Class [5] [subject] chapter [name]. Columns: English word | [Hindi] word | simple meaning | example from daily life. If there is no common [Hindi] word, keep the English word and explain it.",
      },
      {
        title: "Ideas for a student who is falling behind",
        when: "You are worried about one student’s progress.",
        prompt: "A Class [5] student [finds reading difficult and loses interest quickly]. Suggest 6 practical, low-cost things I can do in a class of [40] over the next month to help, including one activity with a classmate and one thing the family can do at home.",
      },
      {
        title: "Extension tasks for fast finishers",
        when: "Some students finish early and get restless.",
        prompt: "Give me 8 short extension tasks on [topic] for Class [8] students who finish early. They should deepen thinking (puzzles, real-life problems, ‘what if’ questions), take 10–15 minutes, and need no extra materials.",
      },
      {
        title: "Classroom rules for AI use",
        when: "Students are starting to use AI for homework.",
        prompt: "Help me write simple, fair rules for AI use in my Class [9] [subject] class, as a traffic light: Red (no AI), Amber (AI for ideas only, and say how you used it), Green (AI allowed, but check and explain your work). Give 2 example tasks for each colour.",
      },
    ],
  },

  // ───────────────────────────── Students ─────────────────────────────
  {
    slug: "board-exam-preparation",
    audience: "students",
    name: "Board exam preparation (Classes 9–12)",
    title: "ChatGPT prompts for board exam preparation: Classes 9–12",
    h1: "ChatGPT prompts for board exam preparation",
    description: "10 free AI study prompts for CBSE, ICSE and State board students in Classes 9–12: doubt solving, revision notes, practice questions, answer writing and timetables.",
    intro: "Use AI as a patient tutor, not an answer machine. These prompts help you understand chapters, practise board-style questions and check your own answers. In the exam hall there is no AI, so every prompt makes you do the thinking.",
    courses: ["ai-smarter-studying-classes-9-12"],
    prompts: [
      {
        title: "Hints, not the solution",
        when: "You are stuck on a numerical or a proof.",
        prompt: "I am a Class [10] [CBSE] student. Here is a problem I am stuck on: [paste it]. Don’t solve it for me. Give me one hint at a time and wait for my reply before giving the next hint.",
      },
      {
        title: "Explain a chapter in simple words",
        when: "A chapter feels too heavy to start.",
        prompt: "Explain the main ideas of [chapter] from Class [11] [subject] in simple words, in the order they appear in the NCERT textbook. Use one everyday example for each idea. Then ask me 3 questions to check I understood.",
        tip: "Read the textbook after this. The AI summary is a map, not a replacement.",
      },
      {
        title: "Quick revision notes",
        when: "You want a short sheet to revise from.",
        prompt: "Make short revision notes for [chapter], Class [10] [subject] ([board]): key definitions, formulas, important diagrams to practise, and 3 common mistakes students make in the exam. Keep it to one page.",
      },
      {
        title: "Practice questions in board style",
        when: "You have finished a chapter and want to test yourself.",
        prompt: "Give me 5 practice questions on [chapter] in Class [12] [CBSE] board style: 2 MCQs, 1 assertion–reason, 1 short answer and 1 long answer. Don’t show the answers until I reply with mine.",
      },
      {
        title: "Mark my answer like an examiner",
        when: "You want to know how many marks your answer would get.",
        prompt: "Act as a strict board examiner. Question ([3] marks): [question]. My answer: [my answer]. Mark it step by step, tell me where I lost marks and what key points or keywords I missed. Do not rewrite my whole answer.",
      },
      {
        title: "Why was I wrong?",
        when: "Your answer doesn’t match the solution and you can’t see why.",
        prompt: "Here is a problem: [problem]. Here is my working: [my steps]. Find the exact step where I went wrong and explain the concept behind the mistake. Then give me one similar problem to try on my own.",
      },
      {
        title: "Flashcards for active recall",
        when: "You keep re-reading but forget in the exam.",
        prompt: "Make 15 question-and-answer flashcards for [chapter], Class [9] [subject]. Mix definitions, ‘why’ questions and application questions. Format: Q: … A: …",
      },
      {
        title: "Remember difficult lists and formulas",
        when: "You need to memorise a list, sequence or set of formulas.",
        prompt: "Help me remember [list or formulas, e.g. the reactivity series] with a memory trick or a short story. Then quiz me by asking for it in a different order.",
      },
      {
        title: "A realistic revision timetable",
        when: "Exams are close and you don’t know where to start.",
        prompt: "My board exams start on [date]. Subjects: [list]. Weak chapters: [list]. I can study [5] hours a day. Make a day-by-day timetable that revises each chapter more than once, includes practice papers, and keeps one half-day of rest each week.",
      },
      {
        title: "Answer-writing practice for long answers",
        when: "You know the content but lose marks on presentation.",
        prompt: "For this [5]-mark question: [question], show me how to plan a good answer: the key points in order, where a diagram or example would help, and the keywords examiners look for. Don’t write the full answer. I will write it and then you can check it.",
      },
    ],
  },
  {
    slug: "study-prompts-classes-6-8",
    audience: "students",
    name: "Study prompts for Classes 6–8",
    title: "Safe AI study prompts for Classes 6–8: free for students and parents",
    h1: "Safe AI study prompts for Classes 6–8",
    description: "10 free, safe AI prompts for students in Classes 6–8 to understand lessons, practise, revise and check facts, to use with a parent or teacher.",
    intro: "AI can be a patient study buddy, if you use it the right way. These prompts help you understand and practise, not copy. Many AI apps are only for ages 13+ or 18+, so use them together with a parent or teacher.",
    courses: ["ai-explorers-classes-6-8"],
    prompts: [
      {
        title: "Explain it like a friend",
        when: "Something in your textbook is confusing.",
        prompt: "I am in Class [6] in India. Explain [topic] in simple words, like a friendly teacher, with an example from everyday life. Then ask me one question to check I understood.",
      },
      {
        title: "Give me a hint",
        when: "You are stuck on homework.",
        prompt: "I am in Class [7] and stuck on this question: [question]. Please don’t tell me the answer. Give me a small hint and wait for my reply.",
      },
      {
        title: "Quiz me",
        when: "You want to revise before a test.",
        prompt: "Ask me 5 questions on [chapter] for Class [8], one at a time. Wait for my answer each time, then tell me if I’m right and why.",
      },
      {
        title: "Check my sentences",
        when: "You want to improve your English writing.",
        prompt: "I am in Class [6]. Check these sentences for mistakes and explain each mistake simply: [write your sentences]. Then give me 3 sentences to correct on my own.",
      },
      {
        title: "Science as a story",
        when: "A topic feels boring.",
        prompt: "Explain [topic, e.g. the water cycle] as a short adventure story for a Class [6] student. Then ask me 3 questions about the science in the story.",
      },
      {
        title: "Maths step checker",
        when: "Your maths answer is wrong and you don’t know why.",
        prompt: "I solved this maths problem: [problem]. My steps: [your steps]. Tell me which step is wrong, but don’t solve the rest. I want to try again myself.",
      },
      {
        title: "A memory trick",
        when: "You need to remember a list.",
        prompt: "Give me a fun way to remember [what to remember, e.g. the 8 planets in order]. Then test me.",
      },
      {
        title: "Is this true?",
        when: "You read something surprising online.",
        prompt: "I read that [the claim]. How can I check if this is true? Tell me what to look for in my textbook or what to ask my teacher.",
        tip: "AI can be wrong too. Your textbook and your teacher come first.",
      },
      {
        title: "Project ideas I can do myself",
        when: "You have to choose a school project.",
        prompt: "Give me 5 ideas for a Class [7] [science] project on [topic] that I can do myself with things at home. For each, tell me what I will learn. I will choose one and do it on my own.",
      },
      {
        title: "My test plan",
        when: "A test is coming up.",
        prompt: "My [subject] test is on [day]. Chapters: [list]. I can study [30] minutes a day. Make me a simple plan with short breaks and a mini quiz each day.",
      },
    ],
  },
  {
    slug: "college-students",
    audience: "students",
    name: "College students",
    title: "AI prompts for college students: study, projects and placements",
    h1: "AI prompts for college students",
    description: "10 free AI prompts for Indian college students: understanding concepts, research, assignments with integrity, coding, data analysis, internships and placement interviews.",
    intro: "Use AI to learn faster and build real skills, without cutting corners your college would object to. Follow your college’s AI policy, and never paste confidential data, passwords or API keys.",
    courses: ["applied-generative-ai-college", "ship-ai-zero-to-production"],
    prompts: [
      {
        title: "Learn a concept from scratch",
        when: "A lecture went over your head.",
        prompt: "Explain [concept] first in plain words, then at undergraduate level with the key formula or definition, then with a worked example. Finish with 2 questions to test me and wait for my answers.",
      },
      {
        title: "Read a research paper faster",
        when: "You have to read a paper for an assignment or seminar.",
        prompt: "Using only the text below, give me: the main claim, the method, the key evidence, and 3 limitations. Flag anything you are unsure about. TEXT: [paste the abstract or section]",
        tip: "Always read the original before you cite it.",
      },
      {
        title: "Plan an assignment",
        when: "You have an assignment and a blank page.",
        prompt: "I have a [2,000]-word assignment on [topic] for [subject]. Help me plan it: 4 possible angles, an outline for the strongest one, and the kinds of sources I should look for. Don’t invent citations, and don’t write the assignment.",
      },
      {
        title: "Feedback on my draft",
        when: "You want to improve your writing before submitting.",
        prompt: "Give feedback on my draft’s argument, structure and clarity: [paste]. Point out the 3 weakest parts and explain why. Don’t rewrite it.",
      },
      {
        title: "Fix my code",
        when: "Your program has an error.",
        prompt: "Here is my [Python] code: [paste]. Here is the error: [paste]. Explain what’s causing it in simple words and suggest the smallest fix. Don’t change unrelated parts.",
      },
      {
        title: "Analyse a dataset",
        when: "You have data for a project or internship task.",
        prompt: "I have a CSV with columns: [list]. Suggest 5 useful questions to explore, with pandas code and the best chart for each. Mention any data cleaning I should do first.",
      },
      {
        title: "Semester exam revision",
        when: "Exams are coming up.",
        prompt: "My [subject] exam is on [date]. Units: [list]. Make a revision plan for the days left, then quiz me on [unit], one question at a time.",
      },
      {
        title: "Mock interview",
        when: "You have an internship or placement interview.",
        prompt: "Act as an interviewer for a [role] at an Indian company. Ask me one question at a time (background, technical, behavioural). After each answer, give short feedback and a better way to answer. My background: [degree, skills, one project].",
      },
      {
        title: "Better resume bullets",
        when: "Your resume describes duties, not achievements.",
        prompt: "Rewrite these resume bullets to start with action verbs and show results. Don’t invent numbers: ask me for them where needed. BULLETS: [paste]",
      },
      {
        title: "A portfolio project idea",
        when: "You want a project to show employers.",
        prompt: "Suggest 3 projects using AI that I can finish in [3] weeks with these skills: [list]. For each: the problem it solves, tools, a weekly plan, and what to show in a demo.",
      },
    ],
  },
];

export const collectionBySlug = (slug: string) => PROMPT_COLLECTIONS.find((c) => c.slug === slug);
export const totalFreePrompts = PROMPT_COLLECTIONS.reduce((n, c) => n + c.prompts.length, 0);
