"use server";

import { randomInt } from "node:crypto";
import { getCatalog } from "@/lib/catalogStore";
import { getCurrentUser } from "@/lib/dal";
import { PRACTICE_ATTEMPT_POLICY, practiceKey, trackProgress } from "@/lib/roleTracks";
import { signValue, verifyValue } from "@/lib/sessionToken";
import { findUserById, finishExamAttempt, startExamAttempt } from "@/lib/users";

const GRACE_MS = 30_000;

/** Signed, readable by the browser: holds the display order but never the answers. */
type Attempt = { uid: string; programId: string; attemptId: string; endsAt: number; questionIds: string[]; optionOrder: Record<string, number[]> };

export type PracticeQuestion = { id: string; prompt: string; scenario?: string; options: string[] };
export type PracticeStart = { ok: true; token: string; endsAt: number; questions: PracticeQuestion[]; attemptsLeft: number } | { ok: false; error: string };
/** Practice shows every answer: `answer` is the correct option in the order the learner saw them. */
export type PracticeResult =
  | { ok: true; score: number; total: number; passPercent: number; passed: boolean; review: Record<string, { correct: boolean; answer: number; explanation?: string }> }
  | { ok: false; error: string };

function shuffle<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Mock exam 1 is open to anyone enrolled in the track, whether or not the module is finished. */
async function load(programId: string) {
  const session = await getCurrentUser();
  const user = session && (await findUserById(session.id));
  if (!session || !user) return { error: "Your session expired. Please log in again." } as const;
  const { programs, courses } = await getCatalog();
  const program = programs.find((p) => p.id === programId);
  if (!program?.track) return { error: "This track no longer exists." } as const;
  if (!session.isAdmin && !trackProgress({ ...user, isAdmin: false, profileComplete: session.profileComplete }, program, courses).enrolled) {
    return { error: "Enrol in this track to take its mock exams." } as const;
  }
  return { user, program, practice: program.track.practice } as const;
}

export async function startPractice(programId: string): Promise<PracticeStart> {
  const r = await load(programId);
  if ("error" in r) return { ok: false, error: r.error! };
  const { user, practice } = r;
  if (!practice.questions.length) return { ok: false, error: "This mock exam has no questions yet." };

  const opened = await startExamAttempt(user.id, practiceKey(programId), PRACTICE_ATTEMPT_POLICY);
  if ("error" in opened) {
    return {
      ok: false,
      error:
        opened.error === "limit"
          ? `You’ve used all ${PRACTICE_ATTEMPT_POLICY.maxAttempts} practice attempts for the last 24 hours. Revise the explanations from your last attempt and come back tomorrow.`
          : "Your session expired. Please log in again.",
    };
  }
  const questions = shuffle(practice.questions);
  const optionOrder = Object.fromEntries(questions.map((q) => [q.id, shuffle(q.options.map((_, i) => i))]));
  const endsAt = opened.attempt.startedAt + practice.minutes * 60_000;
  const token = signValue({ uid: user.id, programId, attemptId: opened.attempt.id, endsAt, questionIds: questions.map((q) => q.id), optionOrder } satisfies Attempt);
  return {
    ok: true,
    token,
    endsAt,
    attemptsLeft: opened.attemptsLeft,
    questions: questions.map(({ id, prompt, scenario, options }) => ({ id, prompt, scenario, options: optionOrder[id].map((i) => options[i]) })),
  };
}

export async function submitPractice(token: string, answers: Record<string, number | null>): Promise<PracticeResult> {
  const attempt = verifyValue<Attempt>(token);
  if (!attempt?.attemptId) return { ok: false, error: "Invalid attempt. Please start again." };
  const r = await load(attempt.programId);
  if ("error" in r) return { ok: false, error: r.error! };
  const { user, practice } = r;
  if (attempt.uid !== user.id) return { ok: false, error: "This attempt belongs to a different account." };
  if (Date.now() > attempt.endsAt + GRACE_MS) return { ok: false, error: "Time is up — this attempt can no longer be submitted. Start a new one." };

  const served = practice.questions.filter((q) => attempt.questionIds.includes(q.id));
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
  const passed = (score / total) * 100 >= practice.passPercent;
  const closed = await finishExamAttempt(user.id, attempt.attemptId, { score, total, passed }, null);
  if ("error" in closed) return { ok: false, error: closed.error === "already-submitted" ? "This attempt was already submitted." : "Invalid attempt. Please start again." };
  return { ok: true, score, total, passPercent: practice.passPercent, passed, review };
}
