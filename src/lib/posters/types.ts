import { PROMO_CODE_RE, normalizePromoCode } from "../enrollment";

/**
 * Partner posters: a print-ready A4 poster for one school or coaching centre, showing 1–3 courses with
 * working QR codes, the partner's logo and their promo code. Client-safe.
 */

export type PosterInput = {
  /** e.g. “Young Minds Academy”. */
  partnerName: string;
  /** The orange label above the headline, e.g. “EXCLUSIVE FOR YOUNG MINDS STUDENTS”. */
  eyebrow: string;
  headline: string;
  subheadline: string;
  /** 1–3 courses, in poster order. */
  courseIds: string[];
  /** Empty = no offer on the poster. */
  promoCode: string;
  percent: number;
  /** The four “why trust us” points. */
  points: string[];
  phone: string;
  footerNote: string;
  /** Stored partner logo (PNG), if uploaded. */
  logoKey: string;
};

export type Poster = PosterInput & { id: string; createdAt: string; updatedAt: string };

export const POSTER_LIMITS = { partnerName: 80, eyebrow: 60, headline: 70, subheadline: 110, point: 48, phone: 24, footerNote: 90, maxCourses: 3 } as const;

export const DEFAULT_POINTS = ["AI as a tutor, not an answer key", "Board exam revision & practice", "Safe, private & parent-approved", "Certificate with QR verification"];

export const defaultEyebrow = (partner: string) => (partner.trim() ? `Exclusive for ${partner.trim()} students` : "Exclusive offer for students");

export function blankPoster(courseIds: string[], phone: string): PosterInput {
  return {
    partnerName: "",
    eyebrow: defaultEyebrow(""),
    headline: "Learn AI the Smart, Safe & Honest Way",
    subheadline: "Certified AI courses for school students — Classes 6 to 12",
    courseIds,
    promoCode: "",
    percent: 20,
    points: [...DEFAULT_POINTS],
    phone,
    footerNote: "Learn on any phone · Self-paced · Short lessons",
    logoKey: "",
  };
}

const line = (v: unknown, max: number) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);
/** Logos are stored under keys like “posters/logo-<24 hex>.png”. */
export const LOGO_KEY_RE = /^posters\/logo-[a-f0-9]{24}\.png$/;

export function cleanPoster(raw: Partial<Record<keyof PosterInput, unknown>>): PosterInput {
  const ids = Array.isArray(raw.courseIds) ? raw.courseIds.map((v) => line(v, 120)).filter(Boolean) : [];
  const points = Array.isArray(raw.points) ? raw.points.map((v) => line(v, POSTER_LIMITS.point)) : [];
  const logoKey = line(raw.logoKey, 80);
  return {
    partnerName: line(raw.partnerName, POSTER_LIMITS.partnerName),
    eyebrow: line(raw.eyebrow, POSTER_LIMITS.eyebrow),
    headline: line(raw.headline, POSTER_LIMITS.headline),
    subheadline: line(raw.subheadline, POSTER_LIMITS.subheadline),
    courseIds: [...new Set(ids)].slice(0, POSTER_LIMITS.maxCourses),
    promoCode: normalizePromoCode(String(raw.promoCode ?? "")).slice(0, 20),
    percent: Math.round(Number(raw.percent) || 0),
    points: Array.from({ length: 4 }, (_, i) => points[i] ?? ""),
    phone: line(raw.phone, POSTER_LIMITS.phone),
    footerNote: line(raw.footerNote, POSTER_LIMITS.footerNote),
    logoKey: LOGO_KEY_RE.test(logoKey) ? logoKey : "",
  };
}

export type PosterErrors = Partial<Record<keyof PosterInput, string>>;

export function validatePoster(p: PosterInput, courseIds: string[]): PosterErrors {
  const e: PosterErrors = {};
  if (p.partnerName.length < 2) e.partnerName = "Enter the school or coaching centre’s name.";
  if (p.headline.length < 5) e.headline = "Add a headline.";
  if (!p.courseIds.length) e.courseIds = "Choose at least one course.";
  else if (p.courseIds.some((id) => !courseIds.includes(id))) e.courseIds = "One of the chosen courses is no longer available.";
  if (p.promoCode && !PROMO_CODE_RE.test(p.promoCode)) e.promoCode = "3–20 letters, numbers, dashes or underscores.";
  if (p.promoCode && (p.percent < 1 || p.percent > 100)) e.percent = "Enter a discount from 1 to 100%.";
  if (p.phone && !/^[+\d][\d\s-]{6,}$/.test(p.phone)) e.phone = "Enter a phone number, e.g. 70219 90239.";
  return e;
}
