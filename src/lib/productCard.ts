import type { Category, Course, Level, Program } from "./catalog";

/** What a course “product card” shows. Plain data, so it can go to client components. */
export type ProductCardData = {
  id: string;
  /** Title without a trailing class range, e.g. “AI Explorers: Learn Smarter and Stay Safe with AI”. */
  name: string;
  /** e.g. “Classes 6–8”, taken from the title. */
  grade?: string;
  category: Category;
  level: Level;
  blurb: string;
  /** Certificate earned, e.g. “Young AI Explorer”. */
  certificate?: string;
  lessons: number;
  hours: number;
  /** Exam size; 0 when the exam is too small to be worth advertising. */
  questions: number;
  price: number;
  /** Shown but not open yet: “Starting soon”, or the opening date (YYYY-MM-DD). */
  launch?: { on?: string };
  /** Tailwind gradient classes for the cover. */
  cover: string;
};

/** Cover colours by topic, so a grid of mixed courses is easy to scan. */
export const CATEGORY_COVER: Record<Category, string> = {
  "AI Tools for Teachers": "from-sky-700 via-blue-600 to-cyan-500",
  "Assessment Design": "from-indigo-800 via-indigo-600 to-violet-500",
  "Classroom Management": "from-orange-700 via-orange-600 to-amber-500",
  "Early Years & Primary": "from-pink-600 via-rose-500 to-orange-400",
  "AI for School Students": "from-violet-700 via-purple-600 to-fuchsia-500",
  "AI for College Students": "from-emerald-700 via-teal-600 to-cyan-500",
  "AI Engineering": "from-slate-900 via-slate-800 to-cyan-600",
  "Role-Ready Tracks": "from-indigo-950 via-indigo-800 to-emerald-600",
};

/** “… (Classes 6–8)” or “… (Classes 5–10, CBSE & ICSE)” → the title, plus the class range for a chip. */
export function splitGrade(title: string) {
  const m = title.match(/\s*\((Class(?:es)? [^)]+)\)\s*$/);
  return m ? { name: title.slice(0, m.index).trim(), grade: m[1] } : { name: title, grade: undefined };
}

/** Exams smaller than this are placeholders and aren't advertised on cards. */
export const MIN_ADVERTISED_QUESTIONS = 10;

export function toProductCard(course: Course, program: Program | undefined, cover = CATEGORY_COVER[course.category]): ProductCardData {
  const { name, grade } = splitGrade(course.title);
  const questions = program?.exam.questions.length ?? 0;
  return {
    id: course.id,
    name,
    grade,
    category: course.category,
    level: course.level,
    blurb: course.blurb,
    // “Applied AI Practitioner (College)” → “Applied AI Practitioner”: the card already says who it is for.
    // Role-Ready Tracks give no certificate, so their card shows none.
    certificate: program && !program.track ? program.title.replace(/\s*\([^)]*\)\s*$/, "") : undefined,
    lessons: course.modules.reduce((n, m) => n + m.lessons.length, 0),
    hours: course.hours,
    questions: questions >= MIN_ADVERTISED_QUESTIONS ? questions : 0,
    price: course.price,
    ...(course.launch ? { launch: course.launch } : {}),
    cover,
  };
}
