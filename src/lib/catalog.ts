/**
 * Catalog types, seed data and pure helpers. Safe to import from client components.
 * The live catalog is read/written by `catalogStore.ts` (server only).
 */
export const CATEGORIES = ["AI Tools for Teachers", "Assessment Design", "Classroom Management", "Early Years & Primary", "AI for School Students", "AI for College Students", "AI Engineering", "Role-Ready Tracks"] as const;
export type Category = (typeof CATEGORIES)[number];

/** Who a course is for. It follows the programme’s category, so admins set it by choosing the category. */
export type Audience = "teachers" | "school" | "college" | "engineers";
export const AUDIENCE_LABEL: Record<Audience, string> = { teachers: "Teachers", school: "School students (Classes 6–12)", college: "College students", engineers: "Tech careers — engineering & IT students, developers, job seekers" };
export const audienceOf = (category: string): Audience =>
  category === "AI for School Students" ? "school" : category === "AI for College Students" ? "college" : category === "AI Engineering" || category === "Role-Ready Tracks" ? "engineers" : "teachers";
/** The sign-up form that fits a course’s audience (see /register?as=…). */
export const signupAsFor = (category: string) => ({ teachers: "teacher", school: "school", college: "college", engineers: "developer" } as const)[audienceOf(category)];
export const LEVELS = ["Beginner", "Intermediate", "Advanced"] as const;
export type Level = (typeof LEVELS)[number];

/** The subject a course is written for; "all" = useful to teachers of any subject. */
export const SUBJECTS = {
  all: "All subjects",
  science: "Science",
  maths: "Mathematics",
  english: "English",
  social: "Social Science",
  hindi: "Hindi & Indian languages",
  computer: "Computer Science",
} as const;
export type Subject = keyof typeof SUBJECTS;
export const isSubject = (v: unknown): v is Subject => typeof v === "string" && Object.prototype.hasOwnProperty.call(SUBJECTS, v);

/** A course's subject: set by an admin, or read from its title and description for courses saved before subjects existed. */
export function courseSubject(c: { subject?: Subject; title: string; blurb?: string }): Subject {
  if (c.subject && isSubject(c.subject)) return c.subject;
  const t = `${c.title} ${c.blurb ?? ""}`.toLowerCase();
  if (/social (science|studies)|history|geography|civics/.test(t)) return "social";
  if (/\bscience\b|physics|chemistry|biology/.test(t)) return "science";
  if (/\bmaths?\b|mathematics/.test(t)) return "maths";
  if (/\benglish\b/.test(t)) return "english";
  if (/\bhindi\b|sanskrit|marathi|tamil|telugu|bengali/.test(t)) return "hindi";
  if (/computer science|coding|programming/.test(t)) return "computer";
  return "all";
}

export type ExamQuestion = {
  id: string;
  prompt: string;
  scenario?: string;
  options: string[];
  /** Index into options. Never sent to learners. */
  answer: number;
  explanation?: string;
};

export type Exam = { minutes: number; passPercent: number; questions: ExamQuestion[] };

export type Program = {
  id: string;
  title: string;
  category: Category;
  level: Level;
  /** Total of its courses’ fees before GST (0 = every course is free). Derived when the catalog is read. */
  price: number;
  description: string;
  exam: Exam;
  /** The mandatory orientation: no certificate; passing its quiz unlocks every other exam. Hidden from public listings. */
  orientation?: boolean;
  /** A Role-Ready Track: a job-role module, two mock exams and a live mock interview (see ./roleTracks). */
  track?: RoleTrack;
};

/**
 * A Role-Ready Track prepares a job seeker for one IT role. Mock exam 1 is practice (answers and explanations
 * shown after every attempt, no certificate). Mock exam 2 is the program's own `exam`: timed, limited attempts,
 * and passing it issues the track certificate. The live mock interview unlocks after mock exam 2 is passed.
 */
export type RoleTrack = {
  /** The job title as it appears in postings, e.g. “Data Analyst”. */
  role: string;
  /** One line on why this role, with a dated, sourced demand fact. */
  demand: string;
  /** Typical first-round format at Indian IT employers, shown before the mocks. */
  hiringProcess: string[];
  /** Mock exam 1: practice. */
  practice: Exam;
  interview: InterviewPlan;
};

export type InterviewPlan = {
  minutes: number;
  /** The parts of the interview, in order, e.g. “Introduce yourself (5 min)”. */
  format: string[];
  /** What the interviewer scores, 1–5 each; shown to the learner beforehand and used on the scorecard. */
  rubric: { skill: string; lookFor: string }[];
  /** Questions to prepare (the interviewer may ask others). */
  prep: { q: string; hint: string }[];
};

// --- Course content ----------------------------------------------------------

export type Block =
  | { id: string; type: "text"; body: string }
  | { id: string; type: "video"; url: string; caption?: string }
  | { id: string; type: "image"; url: string; alt: string; caption?: string }
  | { id: string; type: "callout"; tone: "tip" | "note" | "warning"; title: string; body: string }
  | { id: string; type: "keyPoints"; title: string; items: string[] }
  | { id: string; type: "scenario"; title: string; body: string }
  | { id: string; type: "quiz"; question: string; options: string[]; answer: number; explanation: string }
  | { id: string; type: "reflection"; prompt: string }
  | { id: string; type: "resource"; title: string; url: string; description?: string }
  /** A ready-to-copy AI prompt, shown with a Copy button. */
  | { id: string; type: "prompt"; title: string; body: string }
  /** A hands-on task to try in class; learners can mark it as tried. */
  | { id: string; type: "activity"; title: string; body: string }
  /** Source code shown verbatim in a monospace panel with a Copy button. `title` is usually a file name. */
  | { id: string; type: "code"; title: string; language: string; body: string }
  /** A card-sorting game: each item belongs in one group (`group` is its index); learners get feedback card by card. */
  | { id: string; type: "sort"; title: string; prompt: string; groups: string[]; items: SortItem[] }
  /** “What would you do?” — every option has its own feedback; `tone` says how good a choice it is. */
  | { id: string; type: "choices"; title: string; situation: string; options: ChoiceOption[] }
  /** An AI answer split into sentences; learners tap the ones they think are wrong, then check. */
  | { id: string; type: "spotMistake"; title: string; intro: string; sentences: MistakeSentence[] }
  /** Learners pick one option per part to assemble a prompt, then copy it. */
  | { id: string; type: "promptBuilder"; title: string; parts: PromptPart[] }
  /** Flip cards: a word or question on the front, its meaning or answer on the back. */
  | { id: string; type: "flashcards"; title: string; cards: Flashcard[] }
  /** One of the built-in interactive demonstrations listed in DEMOS. */
  | { id: string; type: "demo"; demo: DemoId };

export type SortItem = { text: string; group: number; why: string };
export type ChoiceTone = "best" | "okay" | "risky";
export type ChoiceOption = { text: string; tone: ChoiceTone; feedback: string };
export type MistakeSentence = { text: string; wrong: boolean; fix: string };
export type PromptPart = { label: string; options: string[] };
export type Flashcard = { front: string; back: string };

/** Built-in interactive demonstrations an author can drop into any lesson. */
export const DEMOS = {
  "train-robot": { label: "Teach a robot to spot mangoes", description: "Learners train a tiny AI with examples and watch it get things wrong — and better." },
  "next-word": { label: "Guess the next word", description: "Learners see how a chatbot picks the most likely next word — and why that can be confidently wrong." },
} as const;
export type DemoId = keyof typeof DEMOS;
export const isDemoId = (v: unknown): v is DemoId => typeof v === "string" && Object.prototype.hasOwnProperty.call(DEMOS, v);

export type BlockType = Block["type"];
export type Lesson = { id: string; title: string; minutes: number; blocks: Block[] };
export type Module = { id: string; title: string; lessons: Lesson[] };
export type Instructor = { name: string; title: string };

export type Course = {
  id: string;
  title: string;
  category: Category;
  hours: number;
  level: Level;
  /** Who the course is for by subject; absent = inferred by courseSubject(). */
  subject?: Subject;
  blurb: string;
  enrolled?: string;
  programId: string;
  /** Course fee in rupees before GST; 0 = free. */
  price: number;
  /** Set = the learner pays the fee plus this flat amount in rupees, and no GST is added (BrainMap AI). */
  platformFee?: number;
  /** Hidden from the public site and can't be requested; learners already assigned keep access. */
  disabled?: boolean;
  /**
   * Shown on the site but not open for enrollment yet: “Starting soon”, or “Starts on <on>” (YYYY-MM-DD).
   * A dated course opens by itself on that day — the catalog drops `launch` once the date arrives.
   */
  launch?: { on?: string };
  /** Longer “About this course” text (supports the rich-text format). */
  overview: string;
  outcomes: string[];
  instructor?: Instructor;
  modules: Module[];
};

/** Course data safe to send to listing pages: no lesson content. */
export type CourseSummary = Omit<Course, "modules"> & { lessonCount: number };

export const toCourseSummary = ({ modules, ...c }: Course): CourseSummary => ({
  ...c,
  lessonCount: modules.reduce((n, m) => n + m.lessons.length, 0),
});

/** Public syllabus: module and lesson titles only — used on promotional and listing pages. */
export type CourseOutline = CourseSummary & { syllabus: { title: string; lessons: { title: string; minutes: number }[] }[] };

export const toCourseOutline = (c: Course): CourseOutline => ({
  ...toCourseSummary(c),
  syllabus: c.modules.map((m) => ({ title: m.title, lessons: m.lessons.map((l) => ({ title: l.title, minutes: l.minutes })) })),
});

export const allLessons = (course: Pick<Course, "modules">) =>
  course.modules.flatMap((m) => m.lessons.map((l) => ({ ...l, moduleId: m.id, moduleTitle: m.title })));

export type Catalog = { programs: Program[]; courses: Course[] };

/** What learners see of a program: no exam answers (a track's practice exam is reduced to its size too). */
export type PublicProgram = Omit<Program, "exam" | "track"> & {
  exam: { minutes: number; passPercent: number; questionCount: number };
  track?: Omit<RoleTrack, "practice"> & { practice: { minutes: number; passPercent: number; questionCount: number } };
};

const examSize = (e: Exam) => ({ minutes: e.minutes, passPercent: e.passPercent, questionCount: e.questions.length });

export const toPublicProgram = ({ exam, track, ...p }: Program): PublicProgram => ({
  ...p,
  exam: examSize(exam),
  ...(track ? { track: { ...track, practice: examSize(track.practice) } } : {}),
});

/**
 * Retired course → the course that replaced it. Visitors who open a retired (disabled) course they don't have
 * are sent to its replacement instead of a “not found” page.
 */
export const REPLACED_BY: Record<string, string> = {
  "introduction-to-ai-for-class-teachers": "generative-ai-prompt-engineering-for-educators",
  "genai-foundations": "generative-ai-prompt-engineering-for-educators",
  "prompt-engineering": "generative-ai-prompt-engineering-for-educators",
};

export const coursesFor = <C extends { programId: string }>(courses: C[], programId: string) => courses.filter((c) => c.programId === programId);
/** Today in India as YYYY-MM-DD. */
export const todayIST = () => new Date(Date.now() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10);

/** “Starting soon” or “Starts 15 Dec 2026”. */
export const launchLabel = (launch: { on?: string }) =>
  launch.on ? `Starts ${new Date(`${launch.on}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}` : "Starting soon";

/** Courses that count towards a program now: not disabled and already open (upcoming ones join once they launch). */
export const activeCourses = <C extends { disabled?: boolean; launch?: { on?: string } }>(courses: C[]) => courses.filter((c) => !c.disabled && !c.launch);
export const programHours = (courses: { programId: string; hours: number }[], programId: string) =>
  coursesFor(courses, programId).reduce((h, c) => h + c.hours, 0);


// ---------------------------------------------------------------------------
// Seed data (written to data/catalog.json on first run)
// ---------------------------------------------------------------------------

const q = (id: string, prompt: string, options: string[], answer: number, explanation: string, scenario?: string): ExamQuestion => ({
  id, prompt, options, answer, explanation, ...(scenario ? { scenario } : {}),
});

export type CourseBase = Omit<Course, "overview" | "outcomes" | "instructor" | "modules" | "price"> & { price?: number };

/** Course content for these lives in seedContent.ts and is merged in by catalogStore. */
export const SEED_CATALOG: { programs: Program[]; courses: CourseBase[] } = {
  programs: [
    {
      id: "ai-ready-educator",
      title: "Certified AI-Ready Educator",
      category: "AI Tools for Teachers",
      level: "Beginner",
      price: 0,
      description: "Your first credential in using AI assistants responsibly for planning and differentiation.",
      exam: {
        minutes: 10,
        passPercent: 70,
        questions: [
          q("q1", "What should you advise first?", ["Go ahead — it saves time", "Only paste the strongest essays", "Remove personal identifiers and check your school’s data policy", "Ask students to paste their own essays instead"], 2,
            "Student data privacy comes first: de-identify work and follow your institution’s policy before using external AI tools.",
            "A colleague wants to paste student essays, including names, into a public AI chatbot to get feedback suggestions."),
          q("q2", "Which is the best use of AI when differentiating a reading passage?", ["Generate leveled versions, then review them for accuracy", "Replace the passage with AI text without reviewing it", "Let each student pick any AI summary online", "Avoid AI entirely for differentiation"], 0,
            "AI can draft leveled texts quickly, but the teacher must verify accuracy and alignment."),
          q("q3", "An AI tool states an incorrect historical date with full confidence. This is best described as:", ["Bias", "Overfitting", "Plagiarism", "Hallucination"], 3,
            "Hallucinations are fluent but false outputs — always fact-check AI-generated content."),
        ],
      },
    },
    {
      id: "rubric-design",
      title: "Rubric Design Certificate",
      category: "Assessment Design",
      level: "Beginner",
      price: 0,
      description: "Prove you can write criteria that measure the skills you actually teach.",
      exam: {
        minutes: 10,
        passPercent: 70,
        questions: [
          q("q1", "A strong rubric criterion should be:", ["Observable and aligned to the learning objective", "Vague, so teachers keep flexibility", "Focused mainly on neatness", "Identical for every assignment"], 0,
            "Criteria should describe observable evidence of the target skill."),
          q("q2", "How many performance levels are generally most usable for students?", ["1", "3–4", "10", "20"], 1,
            "Three to four levels balance precision with clarity."),
          q("q3", "Sharing the rubric before the task mainly helps students to:", ["Finish faster", "Avoid feedback", "Understand the success criteria", "Grade peers more harshly"], 2,
            "Transparent criteria let students aim at — and self-assess against — the target."),
        ],
      },
    },
    {
      id: "classroom-climate",
      title: "Classroom Climate Certificate",
      category: "Classroom Management",
      level: "Beginner",
      price: 0,
      description: "Demonstrate routines and behavior systems that prevent disruption.",
      exam: {
        minutes: 10,
        passPercent: 70,
        questions: [
          q("q1", "The most effective time to teach classroom routines is:", ["After problems appear", "In the first weeks — explicitly, with practice", "Only during parent meetings", "Never; students learn them implicitly"], 1,
            "Routines taught and rehearsed early prevent most disruptions."),
          q("q2", "A student repeatedly calls out. A positive behavior approach would first:", ["Reteach and reinforce the expected behavior", "Send the student out of class", "Remove recess for the whole class", "Ignore all students for the lesson"], 0,
            "Positive systems start by clarifying and reinforcing the expected behavior."),
          q("q3", "Specific praise is most effective when it:", ["Is generic, like “good job”", "Is given only in public", "Is very rare", "Names the exact behavior observed"], 3,
            "Behavior-specific praise tells students exactly what to repeat."),
        ],
      },
    },
    {
      id: "ai-lesson-design",
      title: "AI Lesson Design Specialist",
      category: "AI Tools for Teachers",
      level: "Intermediate",
      price: 450,
      description: "Advanced prompting for standards-aligned lessons plus AI ethics and academic integrity.",
      exam: {
        minutes: 15,
        passPercent: 70,
        questions: [
          q("q1", "Which prompt is most likely to produce a standards-aligned activity?", ["Make a fun math lesson", "Give me some ideas", "Create a 20-minute Grade 6 ratios activity aligned to 6.RP.A.1 with a 3-level rubric", "Write something about numbers"], 2,
            "Specific grade, standard, duration and output format yield aligned results."),
          q("q2", "A fair AI-use policy for assignments should:", ["Define permitted uses per task and require disclosure", "Ban all AI use everywhere", "Allow anything without disclosure", "Change weekly without notice"], 0,
            "Task-level clarity plus disclosure supports integrity and learning."),
          q("q3", "“Few-shot prompting” means:", ["Asking very short questions", "Using the AI only a few times", "Limiting response length", "Including examples of the desired output in the prompt"], 3,
            "Examples in the prompt steer the model toward the format and quality you want."),
        ],
      },
    },
    {
      id: "assessment-author",
      title: "Assessment Author Credential",
      category: "Assessment Design",
      level: "Advanced",
      price: 450,
      description: "Author scenario-based questions and feedback systems that move learning forward.",
      exam: {
        minutes: 15,
        passPercent: 70,
        questions: [
          q("q1", "A good distractor in a multiple-choice question is:", ["Obviously wrong", "Plausible and based on a common misconception", "Always longer than the correct answer", "“All of the above”"], 1,
            "Distractors rooted in misconceptions reveal what students actually misunderstand."),
          q("q2", "An item difficulty index of 0.95 means:", ["The item is very hard", "The item discriminates well", "95% of students answered correctly — the item is very easy", "The item is invalid"], 2,
            "Difficulty (p-value) is the proportion answering correctly."),
          q("q3", "Formative feedback is most effective when it is:", ["Timely, specific and actionable", "Delayed until the end of term", "A grade only", "Identical for all students"], 0,
            "Students need feedback they can act on while learning is still happening."),
        ],
      },
    },
    {
      id: "differentiation-specialist",
      title: "Differentiation & Hybrid Teaching Specialist",
      category: "Classroom Management",
      level: "Intermediate",
      price: 450,
      description: "Lead mixed-ability, hybrid and online classrooms with confidence.",
      exam: {
        minutes: 15,
        passPercent: 70,
        questions: [
          q("q1", "“Flexible grouping” means:", ["Fixed ability groups all year", "Students always sit with friends", "Groups change based on ongoing assessment and the task", "Never using groups"], 2,
            "Groups should shift as evidence about student needs changes."),
          q("q2", "In a hybrid class, the best way to keep remote students engaged is to:", ["Assign structured roles and use shared digital workspaces", "Speak only to in-room students", "Ask remote students to turn off cameras", "Give remote students different content"], 0,
            "Roles and shared workspaces make remote learners active participants."),
          q("q3", "A choice board primarily supports:", ["Teacher convenience only", "Standardized timing", "Faster grading", "Student agency across varied readiness and interests"], 3,
            "Choice boards let students take different paths to the same goals."),
        ],
      },
    },
  ],
  courses: [
    { id: "genai-foundations", programId: "ai-ready-educator", title: "Generative AI Foundations for Educators", category: "AI Tools for Teachers", hours: 4, level: "Beginner", blurb: "Use AI assistants to plan lessons, differentiate materials, and save hours each week." },
    { id: "prompt-engineering", programId: "ai-lesson-design", title: "Prompt Engineering for Lesson Design", category: "AI Tools for Teachers", hours: 6, level: "Intermediate", blurb: "Craft prompts that produce standards-aligned activities, rubrics, and exemplars." },
    { id: "ai-ethics", programId: "ai-lesson-design", title: "Ethics & Academic Integrity in the AI Era", category: "AI Tools for Teachers", hours: 3, level: "Advanced", blurb: "Build fair AI-use policies and redesign tasks that reward authentic thinking." },
    { id: "active-rubrics", programId: "rubric-design", title: "Designing Rubrics for Active Learning", category: "Assessment Design", hours: 5, level: "Beginner", blurb: "Write criteria that measure the skills you actually teach — not just compliance." },
    { id: "scenario-questions", programId: "assessment-author", title: "Scenario-Based Question Writing", category: "Assessment Design", hours: 7, level: "Advanced", blurb: "Author MCQs that test judgment and application, with item-analysis basics." },
    { id: "formative-feedback", programId: "assessment-author", title: "Formative Feedback That Moves Learning", category: "Assessment Design", hours: 4, level: "Intermediate", blurb: "Give timely, actionable feedback at scale using peer and digital tools." },
    { id: "positive-behavior", programId: "classroom-climate", title: "Positive Behavior Systems", category: "Classroom Management", hours: 5, level: "Beginner", blurb: "Set routines and expectations that prevent disruptions before they start." },
    { id: "differentiated-instruction", programId: "differentiation-specialist", title: "Differentiated Instruction in Mixed-Ability Rooms", category: "Classroom Management", hours: 8, level: "Intermediate", blurb: "Plan tiered tasks, flexible grouping, and choice boards that work in practice." },
    { id: "hybrid-classrooms", programId: "differentiation-specialist", title: "Managing Hybrid & Online Classrooms", category: "Classroom Management", hours: 6, level: "Advanced", blurb: "Keep remote and in-person learners equally engaged and accountable." },
  ],
};

// --- Pricing (Indian rupees; prices are stored before GST) ---------------------

export const GST_RATE = 0.18;
export const DEFAULT_PREMIUM_PRICE = 450;

/** "₹450", "₹1,20,000" — Indian digit grouping. */
/** Whole rupees stay whole (₹531); amounts with paise always show two digits (₹265.50). */
export const formatINR = (amount: number) => {
  const paise = Math.round(amount * 100) % 100 !== 0;
  return `₹${amount.toLocaleString("en-IN", { minimumFractionDigits: paise ? 2 : 0, maximumFractionDigits: 2 })}`;
};
export const gstOn = (price: number) => Math.round(price * GST_RATE * 100) / 100;
export const priceWithGst = (price: number) => Math.round((price + gstOn(price)) * 100) / 100;
/**
 * What is added on top of a fee: 18% GST, or the course's flat platform fee when it has one (then no GST at all).
 * Every page, order and receipt uses this, so the amount shown is always the amount charged.
 */
export const chargeOn = (price: number, platformFee?: number) =>
  platformFee === undefined
    ? { label: `GST (${Math.round(GST_RATE * 100)}%)`, short: "GST", amount: gstOn(price) }
    : { label: "Platform fee", short: "platform fee", amount: platformFee };
/** The full amount a learner pays. */
export const totalPayable = (price: number, platformFee?: number) => Math.round((price + chargeOn(price, platformFee).amount) * 100) / 100;
/** Compact label for badges: "Free", "₹450 + GST" or "₹99 + ₹10 platform fee". */
export const priceShort = (price: number, platformFee?: number) =>
  price === 0 ? "Free" : platformFee === undefined ? `${formatINR(price)} + GST` : `${formatINR(price)} + ${formatINR(platformFee)} platform fee`;
/** Full label: "₹450 + 18% GST (₹531 total)". */
export const priceFull = (price: number) =>
  price === 0 ? "Free" : `${formatINR(price)} + ${Math.round(GST_RATE * 100)}% GST (${formatINR(priceWithGst(price))} total)`;
