"use server";

import { redirect } from "next/navigation";
import { canAccessCourse, readyExamPath } from "@/lib/access";
import { allLessons } from "@/lib/catalog";
import { getCatalog, getCourse } from "@/lib/catalogStore";
import { getCurrentUser } from "@/lib/dal";
import { cleanProfile, type LearningProfile } from "@/lib/personalise";
import { markLessonComplete, savePersonalisation } from "@/lib/users";
import { MIN_READ_SECONDS, type ReadTicket } from "@/lib/readTime";
import { verifyValue } from "@/lib/sessionToken";

export async function completeLesson(fd: FormData) {
  const courseId = String(fd.get("courseId") ?? "");
  const lessonId = String(fd.get("lessonId") ?? "");
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/courses/${courseId}/learn/${lessonId}`)}`);

  const course = await getCourse(courseId);
  if (!course) redirect("/courses");
  if (!canAccessCourse(user, course.id)) redirect(`/courses/${course.id}`);

  const lessons = allLessons(course);
  const i = lessons.findIndex((l) => l.id === lessonId);
  if (i === -1) redirect(`/courses/${course.id}`);

  // Enforce the minimum reading time with the ticket signed when the lesson was shown.
  const already = (user.progress[course.id] ?? []).includes(lessonId);
  if (!already && !user.isAdmin) {
    const t = verifyValue<ReadTicket>(String(fd.get("readTicket") ?? ""));
    const fresh = t && t.uid === user.id && t.c === course.id && t.l === lessonId;
    // 2-second grace for clock and network differences.
    if (!fresh || Date.now() - t.t < Math.max(MIN_READ_SECONDS, t.s) * 1000 - 2000) {
      redirect(`/courses/${course.id}/learn/${lessonId}?wait=1`);
    }
  }

  const done = new Set((await markLessonComplete(user.id, course.id, lessonId)) ?? []);
  // Continue with the next unfinished lesson after this one, then any earlier one that was skipped.
  const next = [...lessons.slice(i + 1), ...lessons.slice(0, i)].find((l) => !done.has(l.id));
  if (next) redirect(`/courses/${course.id}/learn/${next.id}`);

  // Course finished: straight to the certification exam when it's open to them, else the course page explains what's left.
  const { courses, programs } = await getCatalog();
  const program = programs.find((p) => p.id === course.programId);
  const exam = program && readyExamPath({ ...user, progress: { ...user.progress, [course.id]: [...done] } }, program, courses);
  redirect(exam || `/courses/${course.id}?completed=1`);
}

export type PersonaliseResult = { ok: true } | { ok: false; error: string };

/** Saves the learner’s personalisation answers (or confirms existing ones) and marks this course as prepared. */
export async function savePersonalisationAction(courseId: string, answers: Partial<LearningProfile> | null): Promise<PersonaliseResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Your session expired. Please log in again." };
  const course = await getCourse(String(courseId));
  if (!course || !canAccessCourse(user, course.id)) return { ok: false, error: "This course isn’t available to you." };
  let profile: LearningProfile | null = null;
  if (answers) {
    profile = cleanProfile(answers, user.firstName);
    if (!profile) return { ok: false, error: "Please answer every question." };
  } else if (!user.learningProfile) {
    return { ok: false, error: "Please answer the questions first." };
  }
  await savePersonalisation(user.id, course.id, profile);
  return { ok: true };
}
