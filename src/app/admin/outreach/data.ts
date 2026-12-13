import type { Catalog } from "@/lib/catalog";
import { absoluteUrl } from "@/lib/organization";
import { fillTemplate, type CollegeOutreach } from "@/lib/outreach/types";

/** Ship AI has its own landing page, which explains the programme better than the course page. */
const LANDING: Record<string, string> = { "ship-ai-zero-to-production": "/engineering" };
export const DEFAULT_OUTREACH_COURSE = "ship-ai-zero-to-production";

export const courseLink = (courseId: string) => absoluteUrl(LANDING[courseId] ?? `/courses/${courseId}`);

/** Courses a college offer can be for: open courses that aren't the orientation. */
export function outreachCourses({ courses, programs }: Catalog) {
  const orientation = new Set(programs.filter((p) => p.orientation).map((p) => p.id));
  return courses
    .filter((c) => !c.disabled && !orientation.has(c.programId))
    .map((c) => ({ id: c.id, title: c.title, price: c.price, link: courseLink(c.id) }));
}
export type OutreachCourse = ReturnType<typeof outreachCourses>[number];

/** The subject and message with the placeholders filled in. */
export function renderOutreach(o: Pick<CollegeOutreach, "college" | "shortName" | "city" | "percent" | "promoCode" | "courseId" | "subject" | "message">) {
  const vars = { college: o.college, short: o.shortName, city: o.city, percent: o.percent, code: o.promoCode, link: courseLink(o.courseId) };
  return { subject: fillTemplate(o.subject, vars), text: fillTemplate(o.message, vars) };
}
