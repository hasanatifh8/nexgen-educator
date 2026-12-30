import type { AccountType } from "../accounts";

/**
 * BrainMap AI: a 20-question, 25-minute brain-strength and AI-readiness test for school students up to Class 10.
 * It is sold like a course (one catalog entry, one payment), but has its own page, test, report and certificate.
 * Client-safe: no questions or answers here (those are in ./questions, server only).
 */
export const BRAINMAP_COURSE_ID = "brainmap-ai";
export const BRAINMAP_PROGRAM_ID = "brainmap-ai-test";
export const BRAINMAP_LESSON_ID = "bm-test";
export const BRAINMAP_NAME = "BrainMap AI";
export const BRAINMAP_TAGLINE = "A Fun Online Brain-Strength & AI-Readiness Test (Up to Class 10)";
export const BRAINMAP_CERT_TITLE = "BrainMap AI: Brain-Strength & AI-Readiness Test";
export const BRAINMAP_PATH = "/brainmap";
export const BRAINMAP_TEST_PATH = "/brainmap/test";
export const BRAINMAP_REPORT_PATH = "/brainmap/report";

/** ₹99 + ₹10 platform fee, no GST. The live values are on the catalog entry; an admin can change the ₹99 there. */
export const BRAINMAP_PRICE = 99;
export const BRAINMAP_PLATFORM_FEE = 10;

/**
 * This round's dates, in Indian time. Joining and starting stop when the last day ends; a test already running may
 * finish its 25 minutes. Nobody sees a rank before the rank day. Change all four lines together for a new round.
 */
const CLOSES_AT = Date.parse("2027-02-11T00:00:00+05:30");
const RANKS_AT = Date.parse("2027-02-15T00:00:00+05:30");
export const BRAINMAP_LAST_DAY = "10 February 2027";
export const BRAINMAP_RANK_DAY = "15 February 2027";
export const brainMapClosed = (now = Date.now()) => now >= CLOSES_AT;
export const ranksOut = (now = Date.now()) => now >= RANKS_AT;
export const BRAINMAP_CLOSED_TEXT = `BrainMap AI closed on ${BRAINMAP_LAST_DAY}.`;

export const BRAINMAP_MINUTES = 25;
export const BRAINMAP_QUESTIONS = 20;

/** Classes that can take the test. Sign-up on this site starts at Class 6. */
export const BRAINMAP_CLASSES = ["6", "7", "8", "9", "10"] as const;

export type SkillId = "detective" | "visual" | "questioning" | "focus" | "ideas";
export const SKILL_IDS: SkillId[] = ["detective", "visual", "questioning", "focus", "ideas"];

/** The five skills, in the words used on the landing page table. */
export const SKILLS: Record<SkillId, { name: string; sub: string; feels: string; why: string; color: string; soft: string }> = {
  detective: {
    name: "Detective Thinking",
    sub: "Logic & Fact-Checking",
    feels: "Spotting the hidden mistake in a short story, or figuring out why a “smart robot’s” answer doesn’t make sense.",
    why: "Helps students verify facts and catch AI mistakes instead of believing everything on screen.",
    color: "#0670ab",
    soft: "#e0f2fe",
  },
  visual: {
    name: "Visual Imagination",
    sub: "Seeing Beyond Words",
    feels: "Choosing the best map, diagram, or picture layout to explain a messy real-life situation (like organizing a school trip).",
    why: "Shows whether a student learns faster using visual flowcharts, mind maps, and AI-drawn concepts.",
    color: "#7c3aed",
    soft: "#ede9fe",
  },
  questioning: {
    name: "Smart Questioning",
    sub: "Words & Clear Ideas",
    feels: "Picking the one best question to ask a helper so you get the exact answer you need on the first try.",
    why: "Teaches students how to ask sharper questions in class — and write clear, effective AI prompts.",
    color: "#047857",
    soft: "#d1fae5",
  },
  focus: {
    name: "Focus & Quick Recall",
    sub: "Attention to Detail",
    feels: "Following a quick multi-step mission, or spotting what quietly changed in a busy scene after a few seconds.",
    why: "Reveals the best study routine (like quick active quizzes and spaced revision) to remember more in less time.",
    color: "#b45309",
    soft: "#fef3c7",
  },
  ideas: {
    name: "Out-of-the-Box Ideas",
    sub: "Creative Problem Solving",
    feels: "Solving an everyday challenge when your first plan is blocked, or finding a surprising second use for a common object.",
    why: "Builds original thinking so students use AI as a creative partner — never just for copying homework.",
    color: "#be185d",
    soft: "#fce7f3",
  },
};

export type PartId = 1 | 2 | 3;
/** Points per correct answer rise with the part, so the harder questions separate the top ranks. */
export const PARTS: Record<PartId, { title: string; level: string; range: string; points: number; text: string }> = {
  1: { title: "Warm-Up", level: "Easy", range: "Questions 1–7", points: 1, text: "Fun picture patterns, shape matching and simple “odd one out” puzzles, so every student starts with confidence." },
  2: { title: "Brain Strengths", level: "Medium", range: "Questions 8–15", points: 2, text: "Everyday thinking questions that measure memory, focus, words and visual imagination." },
  3: { title: "Smart Challenge", level: "Hard", range: "Questions 16–20", points: 3, text: "Step-by-step logic and real-life AI thinking questions that help separate the Top 10% All India Rankers." },
};

export type Eligibility = { ok: true } | { ok: false; reason: "not-school" | "class"; message: string };

/** Only school students up to Class 10 can buy or take the test. Checked on the server at payment and at the start. */
export function brainMapEligibility(u: { accountType?: AccountType; student?: { className?: string } }): Eligibility {
  if (u.accountType !== "school") return { ok: false, reason: "not-school", message: "BrainMap AI is only for school students. Please use a school student account." };
  if (!(BRAINMAP_CLASSES as readonly string[]).includes(u.student?.className ?? "")) {
    return { ok: false, reason: "class", message: "BrainMap AI is for students up to Class 10, because ranks are compared within each class." };
  }
  return { ok: true };
}

/** What the browser gets for each question: never the answer. */
export type Picture = { svg: string; alt: string };
export type TestOption = { text?: string; picture?: Picture };
export type TestQuestion = {
  id: string;
  part: PartId;
  skill: SkillId;
  story?: string;
  prompt: string;
  picture?: Picture;
  /** Shown first for a few seconds, then hidden: the memory questions. */
  study?: Picture & { seconds: number; intro: string };
  options: TestOption[];
};
