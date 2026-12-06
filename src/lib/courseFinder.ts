/**
 * The 30-second course finder: who you are, three questions written for you, the matching logic and
 * shareable links that pre-fill answers (e.g. /find-my-course?role=primary&goal=early or ?who=college). Client-safe.
 */
import { audienceOf, courseSubject, type Audience, type Category, type CourseOutline, type Level, type Subject } from "./catalog";

export const FINDER_PATH = "/find-my-course";

/** Question 1 — who you are and, for subject teachers, what you teach. */
export const FINDER_ROLES = {
  primary: "Pre-primary / primary teacher",
  science: "Science teacher",
  maths: "Maths teacher",
  english: "English / language teacher",
  social: "Social science teacher",
  teacher: "Teacher of another subject",
  leader: "School leader / coordinator",
  student: "Student teacher (B.Ed / D.El.Ed)",
} as const;
export type FinderRole = keyof typeof FINDER_ROLES;

/** The subject a role teaches, for matching subject-specific courses. */
const ROLE_SUBJECT: Partial<Record<FinderRole, Subject>> = { science: "science", maths: "maths", english: "english", social: "social" };
const SUBJECT_NOUN: Record<Subject, string> = { all: "all", science: "science", maths: "maths", english: "English", social: "social science", hindi: "language", computer: "computer science" };
/** Older links used other role names. */
const ROLE_ALIASES: Record<string, FinderRole> = { coach: "leader" };

export const FINDER_GOALS = {
  ai: { label: "Use AI in my teaching", category: "AI Tools for Teachers", hint: "Plan faster, differentiate smarter" },
  assessment: { label: "Design better assessments", category: "Assessment Design", hint: "Rubrics, questions, feedback" },
  classroom: { label: "Run a calmer classroom", category: "Classroom Management", hint: "Routines, behavior, inclusion" },
  early: { label: "Teach young children (playgroup–Class 5)", category: "Early Years & Primary", hint: "Play, phonics, hands-on maths" },
  unsure: { label: "Not sure yet", category: null, hint: "Show me the best starting points" },
} as const satisfies Record<string, { label: string; category: Category | null; hint: string }>;
export type FinderGoal = keyof typeof FINDER_GOALS;

export const FINDER_LEVELS = {
  new: { label: "I’m new to this", level: "Beginner" },
  basics: { label: "I know the basics", level: "Intermediate" },
  experienced: { label: "I’m experienced", level: "Advanced" },
} as const satisfies Record<string, { label: string; level: Level }>;
export type FinderLevel = keyof typeof FINDER_LEVELS;

/** Step 1 — who is looking. Teachers keep the original three questions; everyone else gets their own. */
export const FINDER_WHO = {
  teacher: { label: "Teacher or educator", hint: "Schools, coaching, tutors", signup: "teacher" },
  school: { label: "School student", hint: "Classes 6–12", signup: "school" },
  college: { label: "College student", hint: "Any degree", signup: "college" },
  developer: { label: "Engineer or developer", hint: "B.Tech, BCA, MCA, working devs", signup: "developer" },
} as const;
export type FinderWho = keyof typeof FINDER_WHO;

type Option = { label: string; hint?: string; level?: Level; keywords?: string[]; band?: [number, number] };
export type FinderQuestion = { key: "role" | "goal" | "level"; title: string; cols: 2 | 3; options: Record<string, Option> };

const LEVEL_OPTIONS: Record<string, Option> = Object.fromEntries(Object.entries(FINDER_LEVELS).map(([k, v]) => [k, { label: v.label, level: v.level }]));

/** The three questions each kind of learner answers after step 1. Keys stay role / goal / level so links are short. */
export const FINDER_FLOWS: Record<FinderWho, { questions: FinderQuestion[]; audiences: (a: FinderAnswers) => Audience[] }> = {
  teacher: {
    audiences: () => ["teachers"],
    questions: [
      { key: "role", title: "I teach…", cols: 2, options: Object.fromEntries(Object.entries(FINDER_ROLES).map(([k, v]) => [k, { label: v }])) },
      { key: "goal", title: "I want to…", cols: 2, options: Object.fromEntries(Object.entries(FINDER_GOALS).map(([k, v]) => [k, { label: v.label, hint: v.hint }])) },
      { key: "level", title: "My experience with it…", cols: 3, options: LEVEL_OPTIONS },
    ],
  },
  school: {
    audiences: () => ["school"],
    questions: [
      { key: "role", title: "I’m in…", cols: 3, options: { c68: { label: "Class 6–8", band: [6, 8] }, c910: { label: "Class 9–10", band: [9, 10] }, c1112: { label: "Class 11–12", band: [11, 12] } } },
      {
        key: "goal", title: "I want to…", cols: 2,
        options: {
          study: { label: "Study smarter with AI", hint: "Revise, practise, clear doubts", keywords: ["study", "learn smarter", "revision"] },
          exams: { label: "Do better in board exams", hint: "Practice and revision plans", keywords: ["exam", "board"] },
          safe: { label: "Stay safe and honest online", hint: "Fakes, privacy, no copying", keywords: ["safe", "honest"] },
          explore: { label: "Explore AI and future careers", hint: "What AI is and where it’s going", keywords: ["explore", "explorer", "career"] },
        },
      },
      { key: "level", title: "Have you used AI tools before?", cols: 2, options: { new: { label: "Not yet / a little", level: "Beginner" }, basics: { label: "Yes, quite often", level: "Intermediate" } } },
    ],
  },
  college: {
    // Engineering and job-focused students also see the production AI course.
    audiences: (a) => (a.role === "cs" || a.goal === "ship" || a.goal === "build" ? ["college", "engineers"] : ["college"]),
    questions: [
      { key: "role", title: "I study…", cols: 2, options: { cs: { label: "Engineering / CS / IT" }, science: { label: "Science" }, commerce: { label: "Commerce / management" }, arts: { label: "Arts / humanities" }, other: { label: "Something else" } } },
      {
        key: "goal", title: "I want to…", cols: 2,
        options: {
          study: { label: "Use AI for studies and research", hint: "Notes, papers, assignments — honestly", keywords: ["research", "study", "prompt"] },
          build: { label: "Build AI projects for my portfolio", hint: "APIs, RAG, small apps", keywords: ["project", "portfolio", "api", "build"] },
          job: { label: "Get job-ready with AI skills", hint: "Internships and placements", keywords: ["career", "portfolio", "job", "production"] },
          ship: { label: "Ship production AI systems", hint: "FastAPI, RAG, agents, evals", keywords: ["production", "shipping", "rag", "agents"] },
        },
      },
      { key: "level", title: "My AI experience…", cols: 3, options: LEVEL_OPTIONS },
    ],
  },
  developer: {
    audiences: () => ["engineers", "college"],
    questions: [
      { key: "role", title: "Where I am in my career…", cols: 2, options: { final: { label: "Final-year student" }, fresher: { label: "Fresher (0–1 year)" }, junior: { label: "Developer (1–3 years)" }, senior: { label: "Experienced developer (3+ years)" } } },
      {
        key: "goal", title: "I want to…", cols: 2,
        options: {
          basics: { label: "Understand LLMs and prompting", hint: "Tokens, context, APIs", keywords: ["prompt", "tokens", "large language models"] },
          rag: { label: "Build RAG and chat features", hint: "Search, citations, grounding", keywords: ["rag", "retrieval"] },
          agents: { label: "Build agents and tool calling", hint: "LangGraph, MCP", keywords: ["agents", "tool", "mcp"] },
          ship: { label: "Take AI to production", hint: "Evals, guardrails, Docker, cost", keywords: ["production", "shipping", "deployment"] },
          interview: { label: "Prepare for AI engineering interviews", hint: "System design, portfolio", keywords: ["interview", "system design", "portfolio"] },
        },
      },
      { key: "level", title: "My AI experience…", cols: 3, options: LEVEL_OPTIONS },
    ],
  },
};

export type FinderAnswers = { who?: FinderWho; role?: string; goal?: string; level?: string };

/** All four answers given and valid for that kind of learner. */
export function finderComplete(a: FinderAnswers): a is Required<FinderAnswers> {
  if (!a.who) return false;
  return FINDER_FLOWS[a.who].questions.every((q) => {
    const v = a[q.key];
    return v !== undefined && Object.prototype.hasOwnProperty.call(q.options, v);
  });
}

const pick = <T extends string>(obj: Record<T, unknown>, v: unknown): T | undefined =>
  typeof v === "string" && Object.prototype.hasOwnProperty.call(obj, v) ? (v as T) : undefined;

/** Reads pre-filled answers from search params; unknown values are ignored. */
export function parseFinderAnswers(sp: Record<string, string | string[] | undefined>): FinderAnswers {
  const one = (k: string) => (typeof sp[k] === "string" ? sp[k] : undefined);
  const role = one("role");
  // Older links have no “who”: they were always for teachers.
  const who = pick(FINDER_WHO, one("who")) ?? (role || one("goal") || one("level") ? "teacher" : undefined);
  if (!who) return {};
  const [qRole, qGoal, qLevel] = FINDER_FLOWS[who].questions;
  const valid = (q: FinderQuestion, v: string | undefined) => (v !== undefined && Object.prototype.hasOwnProperty.call(q.options, v) ? v : undefined);
  return {
    who,
    role: valid(qRole, role) ?? (who === "teacher" && role ? ROLE_ALIASES[role] : undefined),
    goal: valid(qGoal, one("goal")),
    level: valid(qLevel, one("level")),
  };
}

export function finderHref(a: FinderAnswers = {}) {
  const q = new URLSearchParams(Object.entries(a).filter(([, v]) => v) as [string, string][]).toString();
  return q ? `${FINDER_PATH}?${q}` : FINDER_PATH;
}

const RANK: Record<Level, number> = { Beginner: 0, Intermediate: 1, Advanced: 2 };

export type Recommendation<C> = { c: C; score: number; reasons: string[] };

type Rec = Pick<CourseOutline, "category" | "level" | "price" | "lessonCount" | "launch" | "subject" | "title" | "blurb">;

/** Top three courses people can join today for these answers. */
export function recommendCourses<C extends Rec>(courses: C[], a: Required<FinderAnswers>): Recommendation<C>[] {
  return a.who === "teacher" ? recommendForTeachers(courses.filter((c) => audienceOf(c.category) === "teachers"), a) : recommendForLearners(courses, a);
}

/** “Classes 6–8” in a title → [6, 8]. */
const classBand = (title: string): [number, number] | null => {
  const m = title.match(/Class(?:es)?\s*(\d{1,2})\s*[–-]\s*(\d{1,2})/i);
  return m ? [Number(m[1]), Number(m[2])] : null;
};

const AUDIENCE_FIT: Record<Exclude<FinderWho, "teacher">, Audience> = { school: "school", college: "college", developer: "engineers" };
const AUDIENCE_REASON: Record<Audience, string> = { teachers: "Made for teachers", school: "Made for school students", college: "Made for college students", engineers: "Made for engineers & developers" };

function recommendForLearners<C extends Rec>(courses: C[], a: Required<FinderAnswers>): Recommendation<C>[] {
  const who = a.who as Exclude<FinderWho, "teacher">;
  const flow = FINDER_FLOWS[who];
  const [qRole, qGoal, qLevel] = flow.questions;
  const allowed = flow.audiences(a);
  const role = qRole.options[a.role];
  const goal = qGoal.options[a.goal];
  const level = qLevel.options[a.level].level ?? "Beginner";
  return courses
    .filter((c) => !c.launch && allowed.includes(audienceOf(c.category)))
    .map((c) => {
      const reasons: string[] = [];
      let score = 0;
      const aud = audienceOf(c.category);
      if (aud === AUDIENCE_FIT[who]) {
        score += 5;
        reasons.push(AUDIENCE_REASON[aud]);
      } else {
        score += 1;
      }
      const band = classBand(c.title);
      if (role.band && band) {
        if (band[0] <= role.band[1] && role.band[0] <= band[1]) {
          score += 6;
          reasons.push(`For Classes ${band[0]}–${band[1]}`);
        } else score = -Infinity; // a Classes 9–12 course is no use to a Class 7 student
      }
      const text = `${c.title} ${c.blurb} ${c.category}`.toLowerCase();
      if (goal.keywords?.some((k) => text.includes(k))) {
        score += 4;
        reasons.push("Matches your goal");
      }
      // Engineering students and developers who want to build get the production course first.
      if (aud === "engineers" && ["ship", "rag", "agents", "interview"].includes(a.goal)) score += 6;
      else if (aud === "engineers" && (a.role === "cs" || who === "developer") && ["build", "job"].includes(a.goal)) score += 3;
      if (aud === "college" && who === "developer" && a.goal === "basics") score += 3;
      const gap = Math.abs(RANK[c.level] - RANK[level]);
      score += gap === 0 ? 3 : gap === 1 ? 1 : -1;
      if (gap === 0) reasons.push("Right level for you");
      if (c.price === 0) {
        score += 0.5;
        reasons.push("Free");
      }
      if (c.lessonCount > 0) score += 0.5;
      return { c, score, reasons };
    })
    .filter((r) => r.score > 0)
    .sort((x, y) => y.score - x.score)
    .slice(0, 3);
}

function recommendForTeachers<C extends Rec>(courses: C[], a: Required<FinderAnswers>): Recommendation<C>[] {
  const goal = FINDER_GOALS[a.goal as FinderGoal];
  const level = FINDER_LEVELS[a.level as FinderLevel].level;
  const mySubject = ROLE_SUBJECT[a.role as FinderRole];
  return courses
    .filter((c) => !c.launch)
    // Subject courses only go to teachers of that subject (a science course is no use to an English teacher).
    .filter((c) => {
      const s = courseSubject(c);
      return s === "all" || s === mySubject;
    })
    .map((c) => {
      const reasons: string[] = [];
      let score = 0;
      if (mySubject && courseSubject(c) === mySubject) {
        score += 6;
        reasons.push(`Made for ${SUBJECT_NOUN[mySubject]} teachers`);
      }
      if (!goal.category || c.category === goal.category) {
        score += 4;
        if (goal.category) reasons.push("Matches your goal");
      }
      const gap = Math.abs(RANK[c.level] - RANK[level]);
      score += gap === 0 ? 3 : gap === 1 ? 1 : -1;
      if (gap === 0) reasons.push("Right level for you");
      if (c.price === 0) {
        score += a.role === "student" || !goal.category ? 1.5 : 0.5;
        reasons.push("Free");
      }
      if (a.role === "leader" && c.category === "Assessment Design") score += 1;
      if (a.role === "primary" && c.category === "Early Years & Primary") {
        score += 2;
        reasons.push("Made for early-years teachers");
      }

      if (c.lessonCount > 0) score += 0.5;
      return { c, score, reasons };
    })
    .sort((x, y) => y.score - x.score)
    .slice(0, 3);
}

/** Courses picked in the finder travel to the register page as ?courses=a,b,c. */
export const MAX_PICKS = 3;
export const parsePickedIds = (raw: unknown): string[] =>
  [...new Set(String(typeof raw === "string" ? raw : "").split(",").map((s) => s.trim()).filter((s) => /^[a-z0-9-]{1,80}$/.test(s)))].slice(0, MAX_PICKS);
