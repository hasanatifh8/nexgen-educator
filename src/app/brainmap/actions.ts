"use server";

import { BRAINMAP_CLOSED_TEXT, BRAINMAP_COURSE_ID, brainMapClosed, brainMapEligibility, type TestQuestion } from "@/lib/brainmap/config";
import { finishAttempt, getAttempt, isOver, openAttempt, questionsFor, resetAttempt, saveAnswers, type Answers } from "@/lib/brainmap/store";
import { getCurrentUser } from "@/lib/dal";
import { hit } from "@/lib/rateLimit";
import { findUserById } from "@/lib/users";

const EXPIRED = "Your session expired. Please log in again. Your saved answers are safe.";

export type StartResult =
  | { ok: true; attemptId: string; msLeft: number; questions: TestQuestion[]; answers: Answers }
  | { ok: false; error: string; finished?: boolean };

/** Starts the student's one attempt, or carries on with the one already running. Questions are only sent from here. */
export async function startBrainMap(): Promise<StartResult> {
  const session = await getCurrentUser();
  const user = session && (await findUserById(session.id));
  if (!session || !user) return { ok: false, error: EXPIRED };
  if (!hit(`brainmap-start:${user.id}`, 20, 10 * 60_000).ok) return { ok: false, error: "Too many tries. Please wait a few minutes." };

  if (!session.isAdmin) {
    if (!session.profileComplete) return { ok: false, error: "Your parent needs to approve your account first." };
    if (!session.assignedCourses.includes(BRAINMAP_COURSE_ID)) return { ok: false, error: "Please join BrainMap AI first." };
  }
  let attempt = await getAttempt(user.id);
  if (attempt && isOver(attempt)) {
    if (!session.isAdmin) return { ok: false, finished: true, error: "You have already finished this test." };
    // Admins preview the test as often as they like; previews are never ranked.
    await resetAttempt(user.id);
    attempt = null;
  }
  if (!attempt) {
    // Checked only for a new attempt: moving up a class must not lock anyone out of a test they already started.
    if (!session.isAdmin && brainMapClosed()) return { ok: false, error: BRAINMAP_CLOSED_TEXT };
    const eligible = brainMapEligibility(user);
    if (!session.isAdmin && !eligible.ok) return { ok: false, error: eligible.message };
    attempt = await openAttempt({ userId: user.id, className: session.isAdmin ? "8" : user.student!.className!, school: user.student?.school ?? "", ranked: !session.isAdmin });
  }
  return { ok: true, attemptId: attempt.id, msLeft: Math.max(0, attempt.endsAt - Date.now()), questions: questionsFor(attempt), answers: attempt.answers };
}

/** Saves progress quietly while the test runs. */
export async function saveBrainMap(attemptId: string, answers: Answers): Promise<{ ok: boolean }> {
  const user = await getCurrentUser();
  if (!user) return { ok: false };
  return { ok: !!(await saveAnswers(user.id, String(attemptId), answers)) };
}

export async function submitBrainMap(attemptId: string, answers: Answers): Promise<{ ok: true } | { ok: false; error: string }> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: EXPIRED };
  const a = await saveAnswers(user.id, String(attemptId), answers, true);
  if (!a) return { ok: false, error: "We couldn’t find this test. Please reload the page." };
  if (!(await finishAttempt(user.id))) return { ok: false, error: "We couldn’t finish your test just now. Please try again." };
  return { ok: true };
}
