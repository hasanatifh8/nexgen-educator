import { canAccessCourse, isCourseComplete, type AccessUser } from "./access";
import { activeCourses, coursesFor, type Course, type Program } from "./catalog";
import type { ExamAttempt, MockInterview } from "./users";

/**
 * Role-Ready Tracks: one IT job role each — a learning module (the program's course), mock exam 1 (practice),
 * mock exam 2 (the program's exam, which gives no certificate) and a live mock interview with our team. Client-safe.
 */

export const TRACKS_PATH = "/role-ready";
export const trackHubPath = (programId: string) => `/my-learning/tracks/${programId}`;
export const practicePath = (programId: string) => `${trackHubPath(programId)}/mock-1`;
/** Mock exam 2 (the role assessment) runs inside the track, not on the certificate exam page: tracks give no certificate. */
export const assessmentPath = (programId: string) => `${trackHubPath(programId)}/mock-2`;

/** Practice attempts are stored with the other exam attempts under their own key, so they never count as the real exam. */
export const practiceKey = (programId: string) => `${programId}:practice`;

/** Mock exam 1 shows answers after every attempt, so attempts are capped to stop it being scraped as an answer list. */
export const PRACTICE_ATTEMPT_POLICY = { maxAttempts: 5, windowMs: 24 * 60 * 60 * 1000 };

/**
 * Who runs the live mock interview, as marketing pages describe it. Truth rule (see lib/marketing.ts): every line
 * must stay true of every interviewer we assign: a senior industry expert with more than 10 years' experience who works
 * on agentic AI systems today. If an interviewer does not fit, change this copy before assigning them. Never name a specific employer or show company logos: we are not affiliated with any.
 */
export const INTERVIEWER = {
  short: "a senior industry expert, not AI",
  who: "a senior industry expert with 10+ years’ experience",
  expertise: "10+ years in the industry, building agentic AI systems today",
  pitch:
    "Your interviewer is a senior industry expert with more than 10 years’ experience, who builds agentic AI systems today. They know what interviewers listen for, which answers impress and which ones quietly cost you the offer, and they tell you honestly.",
} as const;

export const isTrack = (p: Pick<Program, "track">) => !!p.track;

export const VERDICT_LABEL = { ready: "Interview-ready", almost: "Almost there", "not-yet": "Needs more practice" } as const;

export type TrackStage = "enrol" | "module" | "mock-1" | "mock-2" | "interview" | "done";

type TrackUser = Omit<AccessUser, "examAttempts"> & {
  examAttempts?: ExamAttempt[];
  mockInterviews?: Record<string, MockInterview>;
};

const bestOf = (attempts: ExamAttempt[]) =>
  attempts.reduce<{ score: number; total: number } | undefined>(
    (best, a) => (a.total && (!best || a.score! / a.total > best.score / best.total) ? { score: a.score!, total: a.total } : best),
    undefined,
  );

/** Where a learner stands in a track, worked out from their record. Mock exam 2 passes are read from exam attempts. */
export function trackProgress(user: TrackUser, program: Pick<Program, "id">, courses: Course[]) {
  const inTrack = activeCourses(coursesFor(courses, program.id));
  const enrolled = inTrack.length > 0 && inTrack.every((c) => canAccessCourse(user, c.id));
  const lessons = inTrack.flatMap((c) => c.modules.flatMap((m) => m.lessons.map((l) => ({ course: c.id, id: l.id }))));
  const lessonsDone = lessons.filter((l) => (user.progress[l.course] ?? []).includes(l.id)).length;
  const moduleDone = enrolled && inTrack.every((c) => isCourseComplete(user, c));
  const practice = (user.examAttempts ?? []).filter((a) => a.programId === practiceKey(program.id) && a.submittedAt);
  const practiceBest = bestOf(practice);
  const practicePassed = practice.some((a) => a.passed);
  const final = (user.examAttempts ?? []).filter((a) => a.programId === program.id && a.submittedAt);
  const finalBest = bestOf(final);
  const finalPassed = final.some((a) => a.passed);
  const interview = user.mockInterviews?.[program.id];
  const stage: TrackStage = !enrolled
    ? "enrol"
    : !moduleDone
      ? "module"
      : !practicePassed
        ? "mock-1"
        : !finalPassed
          ? "mock-2"
          : interview?.status !== "completed"
            ? "interview"
            : "done";
  return { inTrack, enrolled, lessonsDone, lessonsTotal: lessons.length, moduleDone, practiceAttempts: practice.length, practiceBest, practicePassed, finalPassed, finalBest, interview, stage };
}
