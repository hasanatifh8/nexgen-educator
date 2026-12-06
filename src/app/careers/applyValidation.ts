import { EXPERIENCE_BANDS, NOTICE_PERIODS, isInternship, type Job } from "@/lib/jobs";
import { LIMITS, MOBILE_ERROR, emailError, nameError, normalizeMobile, placeError } from "@/lib/validation";

/** Rules for a job application, shared by the browser (instant feedback) and the server (source of truth). */

export type ApplyFields = {
  name: string;
  email: string;
  phone: string;
  city: string;
  experience: string;
  currentRole: string;
  noticePeriod: string;
  college: string;
  programme: string;
  graduationYear: string;
  availableFrom: string;
  duration: string;
  link: string;
  coverNote: string;
  consent: boolean;
};
export type ApplyErrors = Partial<Record<keyof ApplyFields | "resume", string>>;
export type ApplyState = { ok?: boolean; error?: string; errors?: ApplyErrors; values?: Partial<ApplyFields>; firstName?: string };

export const COVER_MIN = 40;
export const COVER_MAX = 1500;

export function graduationYears(now = new Date()) {
  const y = now.getFullYear();
  return [y - 1, y, y + 1, y + 2, y + 3].map(String);
}

export function readApplyForm(fd: FormData): ApplyFields {
  const s = (k: string, max = 200) => String(fd.get(k) ?? "").trim().slice(0, max);
  return {
    name: s("name", 81),
    email: s("email", 255),
    phone: s("phone", 30),
    city: s("city", 61),
    experience: s("experience"),
    currentRole: s("currentRole", 121),
    noticePeriod: s("noticePeriod"),
    college: s("college", 121),
    programme: s("programme"),
    graduationYear: s("graduationYear", 4),
    availableFrom: s("availableFrom", 10),
    duration: s("duration"),
    link: s("link", 301),
    coverNote: s("coverNote", COVER_MAX + 1),
    consent: fd.get("consent") === "on",
  };
}

/** Accepts LinkedIn, GitHub, Behance or any https portfolio; adds https:// when it’s missing. */
export function normalizeLink(v: string): string | null {
  if (!v) return "";
  const withScheme = /^https?:\/\//i.test(v) ? v : `https://${v}`;
  try {
    const u = new URL(withScheme);
    if (!/^https?:$/.test(u.protocol) || !u.hostname.includes(".") || /\s/.test(v)) return null;
    return u.toString();
  } catch {
    return null;
  }
}

export function validateApplication(job: Job, f: ApplyFields, today = new Date().toISOString().slice(0, 10)): ApplyErrors {
  const e: ApplyErrors = {};
  const n = nameError(f.name, "full name", { min: 3, max: LIMITS.fullName });
  if (n) e.name = n;
  else if (!/\s/.test(f.name.trim())) e.name = "Enter your first and last name.";
  const em = emailError(f.email);
  if (em) e.email = em;
  if (!normalizeMobile(f.phone)) e.phone = MOBILE_ERROR;
  const c = placeError(f.city, "current city");
  if (c) e.city = c;
  if (isInternship(job)) {
    if (f.college.length < 2 || f.college.length > 120) e.college = "Enter your college or university.";
    if (!job.eligible?.includes(f.programme)) e.programme = "Choose your course.";
    if (!graduationYears().includes(f.graduationYear)) e.graduationYear = "Choose your graduation year.";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(f.availableFrom) || Number.isNaN(Date.parse(f.availableFrom))) e.availableFrom = "Choose the date you can start.";
    else if (f.availableFrom < today) e.availableFrom = "Choose today or a later date.";
    else if (Date.parse(f.availableFrom) - Date.parse(today) > 270 * 86_400_000) e.availableFrom = "Choose a date within the next 9 months.";
    if (!job.durations?.includes(f.duration)) e.duration = "Choose the internship length.";
  } else {
    if (!(EXPERIENCE_BANDS as readonly string[]).includes(f.experience)) e.experience = "Choose your total experience.";
    if (f.currentRole.length > 120) e.currentRole = "Keep this under 120 characters.";
    if (!(NOTICE_PERIODS as readonly string[]).includes(f.noticePeriod)) e.noticePeriod = "Choose your notice period.";
  }
  if (normalizeLink(f.link) === null) e.link = "Enter a valid link, like linkedin.com/in/your-name — or leave it blank.";
  const words = f.coverNote.trim();
  if (words.length < COVER_MIN) e.coverNote = `Tell us a little more — at least ${COVER_MIN} characters.`;
  else if (words.length > COVER_MAX) e.coverNote = `Keep this under ${COVER_MAX} characters.`;
  if (!f.consent) e.consent = "Please confirm so we can process your application.";
  return e;
}
