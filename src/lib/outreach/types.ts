import { PROMO_CODE_RE, normalizePromoCode } from "../enrollment";
import { parseEmailList } from "../proposal/types";

/**
 * College outreach: an email to a college's Training & Placement cell offering its students a
 * dedicated promo code for a course (e.g. 50% off Ship AI with SIET50). Client-safe.
 */

export type OutreachEmail = { to: string[]; cc: string[]; subject: string; sentAt: string; sentBy: string };

export type OutreachInput = {
  /** Full name, e.g. “Shambhunath Institute of Engineering and Technology”. */
  college: string;
  /** Short name used in the subject and the code, e.g. “SIET”. */
  shortName: string;
  city: string;
  courseId: string;
  percent: number;
  promoCode: string;
  /** Last day the code works (YYYY-MM-DD); empty = no expiry. */
  codeExpiresOn: string;
  /** 0 = unlimited. */
  maxUses: number;
  to: string;
  cc: string;
  subject: string;
  message: string;
};

export type CollegeOutreach = Omit<OutreachInput, "to" | "cc"> & {
  id: string;
  to: string[];
  cc: string[];
  emails?: OutreachEmail[];
  createdAt: string;
  updatedAt: string;
};

export const OUTREACH_LIMITS = { college: 160, shortName: 20, city: 60, subject: 200, message: 8000 } as const;

/** Placeholders an admin can use in the subject and message; filled in when previewing and sending. */
export const PLACEHOLDERS = ["{college}", "{short}", "{city}", "{percent}", "{code}", "{link}"] as const;

export const DEFAULT_SUBJECT = "Exclusive {percent}% AI Engineering Scholarship for {short} {city} Students - NextGen Educator";

export const DEFAULT_MESSAGE = `Dear Training & Placement Cell / Academic Leadership Team,

I hope this email finds you well.

I am reaching out from NextGen Educator to introduce our industry-focused AI Engineering program ({link}), designed specifically to help engineering students bridge the gap between academic coursework and real-world software development.

As technical hiring increasingly prioritizes practical AI integration, students who can build, deploy, and work alongside AI systems stand out significantly during campus placements and technical interviews. Our program equips students with hands-on, production-ready AI skills that streamline engineering workflows and make them job-ready from day one.

Key Highlights of the Program:
- Practical, project-driven curriculum focused on real-world AI engineering rather than purely theoretical concepts.
- Modern AI workflows and tools that accelerate coding, debugging, system design, and product development.
- Industry-relevant portfolio projects and verifiable certification to strengthen student resumes for technical roles.

Exclusive {percent}% Institutional Scholarship for {short} Students:
To support the students of {college} ({short}), {city}, we are pleased to offer an exclusive {percent}% fee discount for all {short} students enrolling in the program.

Students can avail of this {percent}% discount directly at checkout using the dedicated {short} promo code: {code}
Course Link: {link}

We would be delighted to share a brief program brochure or schedule a short 10-minute call to discuss how we can circulate this opportunity among your B.Tech and M.Tech students.

Thank you for your time and continued commitment to student career readiness.

Warm regards,
Atif
Founder, NextGen Educator
https://www.nextgeneducator.in`;

/** “SIET” + 50 → “SIET50”. */
export const suggestCode = (shortName: string, percent: number) =>
  `${shortName.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 16)}${percent > 0 ? percent : ""}`;

export type OutreachVars = { college: string; short: string; city: string; percent: number; code: string; link: string };

export function fillTemplate(text: string, v: OutreachVars) {
  return text
    .replaceAll("{college}", v.college)
    .replaceAll("{short}", v.short)
    .replaceAll("{city}", v.city)
    .replaceAll("{percent}", String(v.percent))
    .replaceAll("{code}", v.code)
    .replaceAll("{link}", v.link);
}

const oneLine = (v: unknown, max: number) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);
const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));

export function cleanOutreach(raw: Partial<Record<keyof OutreachInput, unknown>>): OutreachInput {
  return {
    college: oneLine(raw.college, OUTREACH_LIMITS.college),
    shortName: oneLine(raw.shortName, OUTREACH_LIMITS.shortName),
    city: oneLine(raw.city, OUTREACH_LIMITS.city),
    courseId: oneLine(raw.courseId, 120),
    percent: Math.round(Number(raw.percent) || 0),
    promoCode: normalizePromoCode(String(raw.promoCode ?? "")).slice(0, 20),
    codeExpiresOn: oneLine(raw.codeExpiresOn, 10),
    maxUses: Math.max(0, Math.round(Number(raw.maxUses) || 0)),
    to: oneLine(raw.to, 700),
    cc: oneLine(raw.cc, 700),
    subject: oneLine(raw.subject, OUTREACH_LIMITS.subject),
    // Browsers send textarea line breaks as \r\n.
    message: String(raw.message ?? "").replace(/\r\n?/g, "\n").trim().slice(0, OUTREACH_LIMITS.message),
  };
}

export type OutreachErrors = Partial<Record<keyof OutreachInput, string>>;

export function validateOutreach(f: OutreachInput, courseIds: string[]): OutreachErrors {
  const e: OutreachErrors = {};
  if (f.college.length < 3) e.college = "Enter the college’s full name.";
  if (f.shortName.length < 2) e.shortName = "Enter a short name, e.g. SIET.";
  if (f.city.length < 2) e.city = "Enter the city.";
  if (!courseIds.includes(f.courseId)) e.courseId = "Choose a course.";
  if (!Number.isInteger(f.percent) || f.percent < 1 || f.percent > 100) e.percent = "Enter a discount from 1 to 100%.";
  if (!PROMO_CODE_RE.test(f.promoCode)) e.promoCode = "3–20 letters, numbers, dashes or underscores.";
  if (f.codeExpiresOn && !isDate(f.codeExpiresOn)) e.codeExpiresOn = "Choose a valid date, or leave it empty.";
  if (f.maxUses > 100000) e.maxUses = "Enter a smaller limit, or 0 for unlimited.";
  if (!parseEmailList(f.to)?.length) e.to = "Enter 1–5 valid email addresses, separated by commas.";
  if (f.cc && !parseEmailList(f.cc)) e.cc = "Check the CC addresses (up to 5, separated by commas).";
  if (f.subject.length < 5) e.subject = "Add a subject.";
  if (f.message.length < 50) e.message = "Write the email message.";
  return e;
}

export { parseEmailList };
