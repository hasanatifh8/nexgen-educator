"use server";

import { randomInt } from "node:crypto";
import { EXAM_ATTEMPT_POLICY } from "@/lib/access";
import type { Exam, Program } from "@/lib/catalog";
import { getCatalog } from "@/lib/catalogStore";
import { getCurrentUser } from "@/lib/dal";
import { PRACTICE_ATTEMPT_POLICY, practiceKey, trackProgress } from "@/lib/roleTracks";
import { signValue, verifyValue } from "@/lib/sessionToken";
import { findUserById, finishExamAttempt, startExamAttempt } from "@/lib/users";

/**
 * The two mock exams of a Role-Ready Track. Neither issues a certificate: the tracks are interview preparation.
 * Mock 1 is practice (answers always shown). Mock 2 is the program's exam, recorded under the program id;
 * it opens after the module and mock 1, shows answers only on a pass, and a pass unlocks the live interview.
 */
export type Mock = 1 | 2;

const GRACE_MS = 30_000;

/** Signed, readable by the browser: holds the display order but never the answers. */
type Attempt = { uid: string; programId: string; mock: Mock; attemptId: string; endsAt: number; questionIds: string[]; optionOrder: Record<string, number[]> };

export type MockQuestion = { id: string; prompt: string; scenario?: string; options: string[] };
export type MockStart = { ok: true; token: string; endsAt: number; questions: MockQuestion[]; attemptsLeft: number } | { ok: false; error: string };
/** `review` (answer = correct option in the order shown) is always sent for mock 1, and for mock 2 only on a pass. */
export type MockResult =
  | { ok: true; score: number; total: number; passPercent: number; passed: boolean; review?: Record<string, { correct: boolean; answer: number; explanation?: string }> }
  | { ok: false; error: string };

const setup = (program: Program, mock: Mock): { exam: Exam; key: string; policy: { maxAttempts: number; windowMs: number } } =>
  mock === 1
    ? { exam: program.track!.practice, key: practiceKey(program.id), policy: PRACTICE_ATTEMPT_POLICY }
    : { exam: program.exam, key: program.id, policy: EXAM_ATTEMPT_POLICY };

function shuffle<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

async function load(programId: string, mock: Mock) {
  const session = await getCurrentUser();
  const user = session && (await findUserById(session.id));
  if (!session || !user) return { error: "Your session expired. Please log in again." } as const;
  const { programs, courses } = await getCatalog();
  const program = programs.find((p) => p.id === programId);
  if (!program?.track) return { error: "This track no longer exists." } as const;
  if (!session.isAdmin) {
    const t = trackProgress({ ...user, isAdmin: false, profileComplete: session.profileComplete }, program, courses);
    if (!t.enrolled) return { error: "Enrol in this track to take its mock exams." } as const;
    if (mock === 2 && !t.moduleDone) return { error: "Finish every lesson in the module to unlock mock exam 2." } as const;
    if (mock === 2 && !t.practicePassed) return { error: "Pass mock exam 1 first. It unlocks mock exam 2." } as const;
  }
  return { user, program, ...setup(program, mock) } as const;
}

export async function startMock(programId: string, mock: Mock): Promise<MockStart> {
  const r = await load(programId, mock);
  if ("error" in r) return { ok: false, error: r.error! };
  const { user, exam, key, policy } = r;
  if (!exam.questions.length) return { ok: false, error: "This mock exam has no questions yet." };

  const opened = await startExamAttempt(user.id, key, policy);
  if ("error" in opened) {
    return {
      ok: false,
      error:
        opened.error === "limit"
          ? `You’ve used all ${policy.maxAttempts} attempts for the last 24 hours. Revise the lessons and come back tomorrow.`
          : "Your session expired. Please log in again.",
    };
  }
  const questions = shuffle(exam.questions);
  const optionOrder = Object.fromEntries(questions.map((q) => [q.id, shuffle(q.options.map((_, i) => i))]));
  const endsAt = opened.attempt.startedAt + exam.minutes * 60_000;
  const token = signValue({ uid: user.id, programId, mock, attemptId: opened.attempt.id, endsAt, questionIds: questions.map((q) => q.id), optionOrder } satisfies Attempt);
  return {
    ok: true,
    token,
    endsAt,
    attemptsLeft: opened.attemptsLeft,
    questions: questions.map(({ id, prompt, scenario, options }) => ({ id, prompt, scenario, options: optionOrder[id].map((i) => options[i]) })),
  };
}

export async function submitMock(token: string, answers: Record<string, number | null>): Promise<MockResult> {
  const attempt = verifyValue<Attempt>(token);
  if (!attempt?.attemptId || (attempt.mock !== 1 && attempt.mock !== 2)) return { ok: false, error: "Invalid attempt. Please start again." };
  const r = await load(attempt.programId, attempt.mock);
  if ("error" in r) return { ok: false, error: r.error! };
  const { user, exam } = r;
  if (attempt.uid !== user.id) return { ok: false, error: "This attempt belongs to a different account." };
  if (Date.now() > attempt.endsAt + GRACE_MS) return { ok: false, error: "Time is up — this attempt can no longer be submitted. Start a new one." };

  const served = exam.questions.filter((q) => attempt.questionIds.includes(q.id));
  if (!served.length) return { ok: false, error: "This mock exam changed while you were taking it. Please start again." };
  const review = Object.fromEntries(
    served.map((q) => {
      const order = attempt.optionOrder[q.id] ?? [];
      const shown = answers[q.id];
      const chosen = typeof shown === "number" ? order[shown] : undefined;
      return [q.id, { correct: chosen === q.answer, answer: order.indexOf(q.answer), explanation: q.explanation }];
    }),
  );
  const score = Object.values(review).filter((x) => x.correct).length;
  const total = served.length;
  const passed = (score / total) * 100 >= exam.passPercent;
  // No certificate for either mock: the pass itself is recorded on the attempt.
  const closed = await finishExamAttempt(user.id, attempt.attemptId, { score, total, passed }, null);
  if ("error" in closed) return { ok: false, error: closed.error === "already-submitted" ? "This attempt was already submitted." : "Invalid attempt. Please start again." };
  // Mock 2 keeps its answers private on a fail, so a failed attempt can't be used as an answer key.
  return { ok: true, score, total, passPercent: exam.passPercent, passed, ...(attempt.mock === 1 || passed ? { review } : {}) };
}
