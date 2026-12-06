/** Field rules shared by browser-side checks (instant feedback) and server actions (the source of truth). */

export const LIMITS = { email: 254, password: 128, name: 50, fullName: 80, city: 60 } as const;

/**
 * A practical email check: ordinary local part (letters, digits and . _ % + - ' with no leading, trailing or
 * double dots), domain labels of letters, digits and inner hyphens, and a TLD of 2–24 letters.
 * Rejects "a@b.c", "name@site", "a..b@x.com", "name@-x.com" and spaces.
 */
const EMAIL_RE = /^(?!\.)(?!.*\.\.)[A-Za-z0-9._%+'-]{1,64}(?<!\.)@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,24}$/;
/** Letters in any script (Hindi, Tamil, …), plus spaces, dots, apostrophes and hyphens between them. */
const NAME_RE = /^\p{L}[\p{L}\p{M} .'-]*$/u;
const PLACE_RE = /^\p{L}[\p{L}\p{M} .'()-]*$/u;

export const isEmail = (v: string) => v.length <= LIMITS.email && EMAIL_RE.test(v) && !emailTypo(v);

/** Domains people mistype on phones. A typo here means the learner never gets our emails, so we stop it. */
const DOMAIN_TYPOS: Record<string, string> = {
  "gmail.con": "gmail.com", "gmail.cmo": "gmail.com", "gmail.cm": "gmail.com", "gmail.co": "gmail.com", "gmail.om": "gmail.com", "gmail.comm": "gmail.com",
  "gmail.in": "gmail.com", "gmail.co.in": "gmail.com", "gmial.com": "gmail.com", "gmai.com": "gmail.com", "gamil.com": "gmail.com", "gmali.com": "gmail.com",
  "gmaill.com": "gmail.com", "gnail.com": "gmail.com", "gmil.com": "gmail.com", "gmal.com": "gmail.com", "gmail.cpm": "gmail.com", "gmail.vom": "gmail.com",
  "yahoo.con": "yahoo.com", "yaho.com": "yahoo.com", "yahooo.com": "yahoo.com", "yahoo.cm": "yahoo.com", "yhoo.com": "yahoo.com", "yahoo.co.on": "yahoo.co.in",
  "hotmail.con": "hotmail.com", "hotmial.com": "hotmail.com", "hotmal.com": "hotmail.com", "outlook.con": "outlook.com", "outlok.com": "outlook.com",
  "rediffmail.con": "rediffmail.com", "redifmail.com": "rediffmail.com", "rediff.com": "rediffmail.com", "icloud.con": "icloud.com",
};

/** "name@gmail.con" → "name@gmail.com"; null when the domain doesn't look like a known typo. */
export function emailTypo(v: string): string | null {
  const at = v.lastIndexOf("@");
  if (at < 1) return null;
  const fix = DOMAIN_TYPOS[v.slice(at + 1).toLowerCase()];
  return fix ? `${v.slice(0, at)}@${fix}` : null;
}

/** The message to show for an email that fails isEmail(). */
export function emailError(v: string, { optional = false } = {}): string | undefined {
  const s = v.trim();
  if (!s) return optional ? undefined : "Enter your email address.";
  const typo = emailTypo(s);
  if (typo) return `Check your email — did you mean ${typo}?`;
  if (!isEmail(s)) return "Enter a valid email address, like name@gmail.com.";
}

/** Digits from Indian scripts and full-width forms, so “९८७६५४३२१०” works like “9876543210”. */
const DIGIT_ZEROS = [0x0966, 0x09e6, 0x0a66, 0x0ae6, 0x0b66, 0x0be6, 0x0c66, 0x0ce6, 0x0d66, 0xff10];
const toAsciiDigits = (s: string) =>
  s.replace(/[\u0966-\u096f\u09e6-\u09ef\u0a66-\u0a6f\u0ae6-\u0aef\u0b66-\u0b6f\u0be6-\u0bef\u0c66-\u0c6f\u0ce6-\u0cef\u0d66-\u0d6f\uff10-\uff19]/g, (ch) => {
    const cp = ch.codePointAt(0)!;
    const zero = DIGIT_ZEROS.find((z) => cp >= z && cp <= z + 9)!;
    return String(cp - zero);
  });

/**
 * An Indian mobile number as its 10 digits, or null. Accepts spaces, dashes, dots and brackets, the
 * prefixes +91, 91, 0091 and 0, and digits typed in Indian scripts. Rejects numbers that can’t be real
 * (not starting 6–9, or one digit repeated ten times).
 */
export function normalizeMobile(raw: string): string | null {
  let d = toAsciiDigits(String(raw ?? "")).replace(/[^\d+]/g, "");
  if (/\+.*\+/.test(d) || /.\+/.test(d)) return null; // a “+” only at the very start
  d = d.replace(/^\+/, "");
  if (d.length === 14 && d.startsWith("0091")) d = d.slice(4);
  else if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  else if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  if (!/^[6-9]\d{9}$/.test(d) || /^(\d)\1{9}$/.test(d)) return null;
  return d;
}

export const MOBILE_ERROR = "Enter a valid 10-digit Indian mobile number, like 98765 43210.";

/** Returns an error message, or undefined when the name is valid. */
export function nameError(v: string, label: string, { min = 1, max = LIMITS.name as number } = {}) {
  const s = v.trim();
  if (s.length < min) return `Enter your ${label}.`;
  if (s.length > max) return `Keep your ${label} under ${max} characters.`;
  if (!NAME_RE.test(s)) return `Your ${label} can only contain letters, spaces, dots, apostrophes and hyphens.`;
}

export function placeError(v: string, label: string) {
  const s = v.trim();
  if (s.length < 2) return `Enter your ${label}.`;
  if (s.length > LIMITS.city) return `Keep your ${label} under ${LIMITS.city} characters.`;
  if (!PLACE_RE.test(s)) return `Enter a valid ${label} (letters only).`;
}
