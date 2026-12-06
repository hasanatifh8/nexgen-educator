/**
 * Personalised learning: a few answers about the learner (asked once, before their first lesson) shape every
 * course. Content can use tokens, replaced at render time for each learner:
 *
 *   {{name}}   what the learner asked us to call them, e.g. “Priya”
 *   {{class}}  a class from the stage they teach, e.g. “Class 7” (“class” when unknown)
 *
 * Client-safe: no server imports.
 */
import type { Block } from "./catalog";

export const STAGES = {
  preprimary: { label: "Pre-primary (Nursery–UKG)", short: "pre-primary", cls: "UKG" },
  primary: { label: "Primary (Classes 1–5)", short: "Classes 1–5", cls: "Class 3" },
  middle: { label: "Middle (Classes 6–8)", short: "Classes 6–8", cls: "Class 7" },
  secondary: { label: "Secondary (Classes 9–10)", short: "Classes 9–10", cls: "Class 9" },
  senior: { label: "Senior secondary (Classes 11–12)", short: "Classes 11–12", cls: "Class 11" },
  none: { label: "I’m not teaching right now", short: "", cls: "class" },
} as const;

export const TEACH_SUBJECTS = {
  all: "All subjects (class teacher)",
  science: "Science",
  maths: "Mathematics",
  english: "English",
  social: "Social Science",
  hindi: "Hindi or another language",
  computer: "Computer Science",
  other: "Another subject",
} as const;

export const BOARDS = { cbse: "CBSE", icse: "ICSE / ISC", state: "State board", intl: "IB or Cambridge", other: "Other / not sure" } as const;

export const TECH = {
  new: { label: "I’m new to it", hint: "Explain every step simply" },
  some: { label: "I use it sometimes", hint: "A little help is enough" },
  confident: { label: "I’m comfortable with it", hint: "Keep it brisk" },
} as const;

export const GOALS = {
  time: "Save time on planning and paperwork",
  engage: "Make my lessons more engaging",
  results: "Help my students learn better",
  career: "Grow my career and get certified",
} as const;

export type LearningProfile = {
  name: string;
  stage: keyof typeof STAGES;
  subject: keyof typeof TEACH_SUBJECTS;
  board: keyof typeof BOARDS;
  tech: keyof typeof TECH;
  goal: keyof typeof GOALS;
  updatedAt?: string;
};

const pick = <T extends object>(o: T, v: unknown): v is keyof T => typeof v === "string" && Object.prototype.hasOwnProperty.call(o, v);

/** Validates and trims answers from the browser. Returns null when anything is missing or unknown. */
export function cleanProfile(raw: Partial<LearningProfile> | null | undefined, fallbackName: string): LearningProfile | null {
  if (!raw) return null;
  const name = String(raw.name ?? "").replace(/[^\p{L}\p{M} .'’-]/gu, "").replace(/\s+/g, " ").trim().slice(0, 30) || fallbackName;
  if (!pick(STAGES, raw.stage) || !pick(TEACH_SUBJECTS, raw.subject) || !pick(BOARDS, raw.board) || !pick(TECH, raw.tech) || !pick(GOALS, raw.goal)) return null;
  return { name, stage: raw.stage, subject: raw.subject, board: raw.board, tech: raw.tech, goal: raw.goal };
}

export type Vars = { name: string; cls: string };
export const varsFor = (profile: LearningProfile | undefined, firstName: string): Vars => ({
  name: profile?.name || firstName,
  cls: profile ? STAGES[profile.stage].cls : "class",
});

/** Replaces {{name}} / {{class}} tokens. A sentence-initial “class” (unknown stage) is capitalised. */
export function personaliseText(s: string, v: Vars): string {
  return s
    .replace(/\{\{\s*name\s*\}\}/gi, v.name)
    .replace(/(^|[.!?]\s+)\{\{\s*class\s*\}\}/gi, (_, pre: string) => pre + v.cls.charAt(0).toUpperCase() + v.cls.slice(1))
    .replace(/\{\{\s*class\s*\}\}/gi, v.cls);
}

const mapStrings = <T,>(x: T, f: (s: string) => string): T => {
  if (typeof x === "string") return f(x) as T;
  if (Array.isArray(x)) return x.map((y) => mapStrings(y, f)) as T;
  if (x && typeof x === "object") return Object.fromEntries(Object.entries(x).map(([k, y]) => [k, k === "id" || k === "url" || k === "type" || k === "tone" ? y : mapStrings(y, f)])) as T;
  return x;
};

/**
 * A lesson’s blocks for one learner: tokens filled in, and — for learners new to technology — a gentle
 * “start small” note on every hands-on activity.
 */
export function personaliseBlocks(blocks: Block[], profile: LearningProfile | undefined, firstName: string): Block[] {
  const v = varsFor(profile, firstName);
  return blocks.map((b) => {
    const out = mapStrings(b, (s) => personaliseText(s, v));
    if (profile?.tech === "new" && out.type === "activity") {
      return { ...out, body: `${out.body}\n\n*Start small, ${v.name}: try just the first step today. That’s perfectly fine — you can come back for the rest.*` };
    }
    return out;
  });
}

/** Exam questions written as “You …” are addressed to the learner by name: “Priya, you …”. */
export function addressByName(s: string, name: string) {
  return /^You\b/.test(s) ? `${name}, you${s.slice(3)}` : s;
}

/** Whether a block mentions the learner by name once personalised (used for the “stories” count). */
export const mentionsName = (b: Block) => /\{\{\s*name\s*\}\}/i.test(JSON.stringify(b));
