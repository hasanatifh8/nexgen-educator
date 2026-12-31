import { randomBytes, randomInt } from "node:crypto";
import { getJson, setJson, withLock } from "../store";
import { awardCertificate, findUserById, markLessonComplete, revokeCertificate, clearLessonProgress } from "../users";
import { BRAINMAP_CERT_TITLE, BRAINMAP_COURSE_ID, BRAINMAP_LESSON_ID, BRAINMAP_MINUTES, BRAINMAP_PROGRAM_ID, type TestQuestion } from "./config";
import { QUESTIONS } from "./questions";
import { FIRST_QUESTIONS } from "./questionsFirst";
import { reportFor, scoreTest, type BrainMapResult } from "./report";

/**
 * Attempts live in one small document per student, so saving answers during the test never waits for other
 * students. Finished results go into one shared list, which is what ranks are worked out from.
 */
const attemptKey = (userId: string) => `brainmap-attempt-${userId.replace(/[^\w-]/g, "")}`;
const RESULTS_KEY = "brainmap-results";
/** Network allowance after the clock runs out. */
const GRACE_MS = 30_000;

export type Answers = Record<string, number>;
export type Attempt = {
  id: string;
  userId: string;
  className: string;
  school: string;
  ranked: boolean;
  startedAt: number;
  endsAt: number;
  /** optionOrder[questionId][shown position] = position in the question bank. */
  optionOrder: Record<string, number[]>;
  /** questionId → shown position the student picked. Saved as they go. */
  answers: Answers;
  submittedAt?: number;
};

const shuffled = (n: number) => {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export const getAttempt = async (userId: string) => (await getJson<Attempt | null>(attemptKey(userId))) ?? null;
export const isOver = (a: Attempt) => !!a.submittedAt || Date.now() > a.endsAt + GRACE_MS;

export const listResults = async () => (await getJson<BrainMapResult[]>(RESULTS_KEY)) ?? [];
export const resultOf = async (userId: string) => (await listResults()).find((r) => r.userId === userId) ?? null;

/** Opens the student's one attempt, or returns the one already running so a refresh or power cut loses nothing. */
export function openAttempt(who: { userId: string; className: string; school: string; ranked: boolean }) {
  return withLock(attemptKey(who.userId), async () => {
    const existing = await getAttempt(who.userId);
    if (existing) return existing;
    const now = Date.now();
    const attempt: Attempt = {
      id: randomBytes(9).toString("hex"),
      ...who,
      startedAt: now,
      endsAt: now + BRAINMAP_MINUTES * 60_000,
      optionOrder: Object.fromEntries(QUESTIONS.map((q) => [q.id, shuffled(q.options.length)])),
      answers: {},
    };
    await setJson(attemptKey(who.userId), attempt);
    return attempt;
  });
}

/** The question set this attempt was started with. */
const isFirstSet = (a: Attempt) => !(QUESTIONS[0].id in a.optionOrder);
const bankOf = (a: Attempt) => (isFirstSet(a) ? FIRST_QUESTIONS : QUESTIONS);

/** The questions as this student sees them: options in their own order, no answers or explanations. */
export const questionsFor = (a: Attempt): TestQuestion[] =>
  bankOf(a).map(({ id, part, skill, story, prompt, picture, study, options }) => ({ id, part, skill, story, prompt, picture, study, options: a.optionOrder[id].map((i) => options[i]) }));

/** Keeps only real question ids and option positions. */
function clean(a: Attempt, input: unknown): Answers {
  const out: Answers = {};
  if (!input || typeof input !== "object") return out;
  for (const q of bankOf(a)) {
    const v = (input as Record<string, unknown>)[q.id];
    if (typeof v === "number" && Number.isInteger(v) && v >= 0 && v < q.options.length) out[q.id] = v;
  }
  return out;
}

/** Saves answers while the test runs; `submit` also closes it. Late or repeated calls change nothing. */
export function saveAnswers(userId: string, attemptId: string, input: unknown, submit = false) {
  return withLock(attemptKey(userId), async () => {
    const a = await getAttempt(userId);
    if (!a || a.id !== attemptId) return null;
    if (isOver(a)) return a;
    a.answers = clean(a, input);
    if (submit) a.submittedAt = Math.min(Date.now(), a.endsAt);
    await setJson(attemptKey(userId), a);
    return a;
  });
}

/**
 * Turns a closed (or timed-out) attempt into a result, certificate and completed course. Safe to repeat: every
 * step checks whether it is already done, so a crash half-way is put right the next time the report is opened.
 */
export async function finishAttempt(userId: string): Promise<BrainMapResult | null> {
  const a = await getAttempt(userId);
  if (!a || !isOver(a)) return null;
  const bank = bankOf(a);
  const right = new Set(bank.filter((q) => a.answers[q.id] !== undefined && a.optionOrder[q.id]?.[a.answers[q.id]] === 0).map((q) => q.id));
  const finished = a.submittedAt ?? a.endsAt;
  const result = await withLock(RESULTS_KEY, async () => {
    const all = await listResults();
    const existing = all.find((r) => r.attemptId === a.id);
    if (existing) return existing;
    const { className, school, ranked } = a;
    const r: BrainMapResult = { userId, attemptId: a.id, className, school, ranked, ...(isFirstSet(a) ? {} : { set: 2 as const }), ...scoreTest(bank, right), durationMs: finished - a.startedAt, finishedAt: new Date(finished).toISOString() };
    await setJson(RESULTS_KEY, [...all.filter((x) => x.userId !== userId), r]);
    return r;
  });
  if (!result.ranked) return result;

  const user = await findUserById(userId);
  if (user && !user.certificates.some((c) => c.programId === BRAINMAP_PROGRAM_ID)) {
    await awardCertificate(userId, {
      programId: BRAINMAP_PROGRAM_ID,
      programTitle: BRAINMAP_CERT_TITLE,
      credentialId: `NGE-${new Date().getFullYear()}-${randomBytes(4).toString("hex").toUpperCase()}`,
      holderName: `${user.firstName} ${user.lastName}`,
      // Everyone who finishes gets this certificate, so it shows the Brain Style and never a mark.
      score: 0,
      total: 0,
      issuedAt: result.finishedAt,
      brainMap: { style: reportFor(result).style, className: result.className, school: result.school },
    });
  }
  if (user && !user.progress[BRAINMAP_COURSE_ID]?.includes(BRAINMAP_LESSON_ID)) await markLessonComplete(userId, BRAINMAP_COURSE_ID, BRAINMAP_LESSON_ID);
  return result;
}

/** Wipes the attempt, result and certificate so the student can start again (an admin decision, or an admin's own preview). */
export async function resetAttempt(userId: string) {
  await withLock(attemptKey(userId), () => setJson(attemptKey(userId), null));
  await withLock(RESULTS_KEY, async () => setJson(RESULTS_KEY, (await listResults()).filter((r) => r.userId !== userId)));
  const cert = (await findUserById(userId))?.certificates.find((c) => c.programId === BRAINMAP_PROGRAM_ID);
  if (cert) await revokeCertificate(userId, cert.credentialId);
  await clearLessonProgress(userId, BRAINMAP_COURSE_ID);
}
