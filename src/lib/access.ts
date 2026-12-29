import type { AccountType } from "./accounts";
import { activeCourses, coursesFor, type Course } from "./catalog";
import { ORIENTATION_COURSE_ID, ORIENTATION_PROGRAM_ID, ORIENTATION_TITLE, hasPassedOrientation } from "./orientation";

/** Access rules: shared by pages, actions and the exam engine. Safe for client import. */
export type AccessUser = {
  isAdmin?: boolean;
  profileComplete: boolean;
  assignedCourses: string[];
  progress: Record<string, string[]>;
  /** Admin review of the learner's profile. Certificates are only issued to verified learners. */
  verification: { status: "pending" | "verified" | "rejected" };
  /** Whether the mandatory orientation quiz is passed (precomputed for sessions) … */
  orientationPassed?: boolean;
  /** … or worked out from the exam attempts. */
  examAttempts?: { programId: string; passed?: boolean }[];
  /** Students’ identity rests on their details (and a parent’s consent if under 18), not on ID documents. */
  accountType?: AccountType;
};

/** Anyone who isn’t a teacher: school and college students, engineers and job seekers. No type = an early teacher account. */
const isStudentUser = (u: AccessUser) => !!u.accountType && u.accountType !== "teacher";

export const orientationPassed = (user: AccessUser) => user.isAdmin === true || (user.orientationPassed ?? hasPassedOrientation(user.examAttempts));

/** Learners open course material only when their profile is complete and an admin assigned the course. */
export function canAccessCourse(user: AccessUser, courseId: string) {
  // The orientation is mandatory for teachers only, and open to them even before the profile is complete.
  if (courseId === ORIENTATION_COURSE_ID) return user.isAdmin === true || !isStudentUser(user);
  return user.isAdmin === true || (user.profileComplete && user.assignedCourses.includes(courseId));
}

/** Certification-exam attempts per program in a rolling window — stops answer-guessing by brute-force retakes. */
export const EXAM_ATTEMPT_POLICY = { maxAttempts: 3, windowMs: 24 * 60 * 60 * 1000 };

export function isCourseComplete(user: Pick<AccessUser, "progress">, course: Pick<Course, "id" | "modules">) {
  const lessons = course.modules.flatMap((m) => m.lessons);
  const done = new Set(user.progress[course.id] ?? []);
  return lessons.length > 0 && lessons.every((l) => done.has(l.id));
}

export type ExamEligibility =
  | { ok: true }
  | { ok: false; reason: "no-courses" | "not-assigned" | "incomplete" | "orientation" | "unverified"; remaining: { id: string; title: string }[] };

/**
 * A program’s exam unlocks only after every course in it is assigned and finished, and the learner’s
 * identity is verified — the name on a certificate has to belong to the person who earned it.
 */
export function examEligibility(user: AccessUser, programId: string, courses: Course[]): ExamEligibility {
  if (user.isAdmin) return { ok: true };
  // Disabled courses are no longer offered, so they no longer count towards the certificate.
  const inProgram = activeCourses(coursesFor(courses, programId));
  if (!inProgram.length) return { ok: false, reason: "no-courses", remaining: [] };
  const notAssigned = inProgram.filter((c) => !canAccessCourse(user, c.id));
  if (notAssigned.length) return { ok: false, reason: "not-assigned", remaining: notAssigned.map(({ id, title }) => ({ id, title })) };
  const unfinished = inProgram.filter((c) => !isCourseComplete(user, c));
  if (unfinished.length) return { ok: false, reason: "incomplete", remaining: unfinished.map(({ id, title }) => ({ id, title })) };
  // The orientation quiz has no certificate, so it needs no ID check; every other exam needs the orientation first.
  if (programId === ORIENTATION_PROGRAM_ID) return { ok: true };
  // The teacher orientation and ID check apply to teachers; students sit exams once their coursework is done.
  if (isStudentUser(user)) return { ok: true };
  if (!orientationPassed(user)) return { ok: false, reason: "orientation", remaining: [{ id: ORIENTATION_COURSE_ID, title: ORIENTATION_TITLE }] };
  if (user.verification.status !== "verified") return { ok: false, reason: "unverified", remaining: [] };
  return { ok: true };
}

/**
 * Where to send a learner who has finished a course: the program's exam when they can sit it now
 * (it has questions, they aren't certified yet, and every course in the program is done), else null.
 */
export function readyExamPath(
  user: AccessUser & { certificates: { programId: string }[] },
  program: { id: string; exam: { questions: unknown[] }; track?: unknown },
  courses: Course[],
): string | null {
  if (!program.exam.questions.length || user.certificates.some((c) => c.programId === program.id)) return null;
  if (!examEligibility(user, program.id, courses).ok) return null;
  // A Role-Ready Track's exam is mock exam 2; its hub leads with mock exam 1 first.
  return program.track ? `/my-learning/tracks/${program.id}` : `/certifications/${program.id}/exam`;
}
