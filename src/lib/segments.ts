import type { AccountType } from "./accounts";
import { audienceOf, type Audience } from "./catalog";

/**
 * The four audiences the site serves. A course's segment follows its category (see audienceOf);
 * a learner's follows the account type they signed up with.
 */
export type Segment = Audience;

export const SEGMENTS: Segment[] = ["teachers", "school", "college", "engineers"];

export const SEGMENT_META: Record<Segment, { label: string; short: string; badge: string; dot: string; soft: string; bar: string; text: string }> = {
  teachers: { label: "Teachers", short: "Teachers", badge: "bg-sky-50 text-sky-700 ring-sky-200", dot: "bg-sky-500", soft: "bg-sky-50", bar: "bg-sky-500", text: "text-sky-700" },
  school: { label: "School students", short: "School", badge: "bg-violet-50 text-violet-700 ring-violet-200", dot: "bg-violet-500", soft: "bg-violet-50", bar: "bg-violet-500", text: "text-violet-700" },
  college: { label: "College students", short: "College", badge: "bg-emerald-50 text-emerald-700 ring-emerald-200", dot: "bg-emerald-500", soft: "bg-emerald-50", bar: "bg-emerald-500", text: "text-emerald-700" },
  engineers: { label: "Engineers & developers", short: "Engineers", badge: "bg-cyan-50 text-cyan-800 ring-cyan-200", dot: "bg-cyan-600", soft: "bg-cyan-50", bar: "bg-cyan-600", text: "text-cyan-800" },
};

export const segmentOfCourse = (c: { category: string }): Segment => audienceOf(c.category);

export const segmentOfAccount = (t: AccountType | undefined): Segment =>
  t === "school" ? "school" : t === "college" ? "college" : t === "developer" ? "engineers" : "teachers";

export const isSegment = (v: string | undefined): v is Segment => !!v && (SEGMENTS as string[]).includes(v);
