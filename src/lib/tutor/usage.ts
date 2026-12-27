import type { Program } from "../catalog";
import { getJson, setJson } from "../store";
import type { ExamAttempt } from "../users";

/**
 * Limits and usage records for the AI course tutor. Only counts and token totals are stored, never what learners
 * asked (many learners are school students; we keep no transcripts). Days are counted in IST.
 */
const num = (v: string | undefined, fallback: number) => (v && Number.isFinite(+v) && +v > 0 ? Math.floor(+v) : fallback);

export const TUTOR_LIMITS = {
  /** Questions one learner may ask per IST day, across all their courses. */
  perUserDaily: num(process.env.TUTOR_DAILY_LIMIT, 30),
  /** Questions the whole site may ask per IST day: a hard ceiling on spend. */
  siteDaily: num(process.env.TUTOR_SITE_DAILY_LIMIT, 500),
  /** Burst control per learner (in-memory, per server instance). */
  perMinute: 6,
  questionChars: 1500,
  historyMessages: 12,
  historyChars: 6000,
};

export const istDay = (t = Date.now()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(t);

type DayUsage = {
  questions: number;
  users: Record<string, { questions: number; input: number; output: number; cacheRead: number; cacheWrite: number }>;
};

const key = (day: string) => `tutor-usage-${day}`;
const empty = (): DayUsage => ({ questions: 0, users: {} });

export async function readUsage(day = istDay()) {
  return (await getJson<DayUsage>(key(day))) ?? empty();
}

/** Reserves one question for the learner if both daily limits allow it. Returns how many they have left. */
export async function reserveQuestion(userId: string) {
  const day = istDay();
  const usage = await readUsage(day);
  const mine = usage.users[userId] ?? { questions: 0, input: 0, output: 0, cacheRead: 0, cacheWrite: 0 };
  if (usage.questions >= TUTOR_LIMITS.siteDaily) return { ok: false as const, reason: "site" as const };
  if (mine.questions >= TUTOR_LIMITS.perUserDaily) return { ok: false as const, reason: "user" as const };
  mine.questions++;
  usage.questions++;
  usage.users[userId] = mine;
  await setJson(key(day), usage);
  return { ok: true as const, left: TUTOR_LIMITS.perUserDaily - mine.questions };
}

/** Adds a finished answer's token usage to today's record (for cost monitoring). */
export async function recordTokens(userId: string, u: { input_tokens: number; output_tokens: number; cache_read_input_tokens?: number | null; cache_creation_input_tokens?: number | null }) {
  const day = istDay();
  const usage = await readUsage(day);
  const mine = usage.users[userId] ?? { questions: 0, input: 0, output: 0, cacheRead: 0, cacheWrite: 0 };
  mine.input += u.input_tokens;
  mine.output += u.output_tokens;
  mine.cacheRead += u.cache_read_input_tokens ?? 0;
  mine.cacheWrite += u.cache_creation_input_tokens ?? 0;
  usage.users[userId] = mine;
  await setJson(key(day), usage);
}

/**
 * True while the learner has a timed exam or mock exam open, so the tutor can't be used to answer it.
 * Practice attempts are stored as `${programId}:practice` and use the track's practice time limit.
 */
export function hasOpenExam(attempts: ExamAttempt[] | undefined, programs: Program[], now = Date.now()) {
  return (attempts ?? []).some((a) => {
    if (a.submittedAt) return false;
    const [programId, kind] = a.programId.split(":");
    const p = programs.find((x) => x.id === programId);
    const minutes = (kind === "practice" ? p?.track?.practice.minutes : p?.exam.minutes) ?? 60;
    return now < a.startedAt + (minutes + 2) * 60_000;
  });
}
