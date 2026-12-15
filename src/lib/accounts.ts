/**
 * Account types and the rules that differ between teachers and students. Client-safe.
 *
 * Children (under 18) need verifiable consent from a parent or guardian before their account is active
 * (India’s Digital Personal Data Protection Act, 2023). Students are never asked for ID documents or a CV.
 */
export type AccountType = "teacher" | "school" | "college" | "developer";

export const ACCOUNT_TYPES: Record<AccountType, { label: string; short: string }> = {
  teacher: { label: "Teacher or educator", short: "Teacher" },
  school: { label: "School student (Classes 6–12)", short: "School student" },
  college: { label: "College student", short: "College student" },
  developer: { label: "Engineer or developer", short: "Developer" },
};

export const SCHOOL_CLASSES = ["6", "7", "8", "9", "10", "11", "12"] as const;
export const SCHOOL_BOARDS = ["CBSE", "ICSE / ISC", "State board", "IB / Cambridge", "Other"] as const;
export const COLLEGE_YEARS = ["1st year", "2nd year", "3rd year", "4th year", "5th year", "Postgraduate", "Recently graduated"] as const;
/** Experience levels offered to engineers and developers at sign-up. */
export const DEV_EXPERIENCE = ["Final-year student", "Fresher (0–1 year)", "1–3 years", "3–5 years", "5+ years"] as const;
export const GUARDIAN_RELATIONS = ["Mother", "Father", "Legal guardian"] as const;

export type StudentProfile = {
  /** YYYY-MM-DD */
  dob: string;
  phone?: string;
  school?: string;
  className?: string;
  board?: string;
  college?: string;
  /** e.g. "B.Tech Computer Science", "B.Com" */
  programme?: string;
  year?: string;
  /** Engineers and developers: company or college, job title, years of experience. */
  organisation?: string;
  jobRole?: string;
  experience?: string;
  completedAt: string;
};

export type Guardian = {
  name: string;
  email: string;
  phone: string;
  relation: string;
  status: "pending" | "granted" | "declined";
  requestedAt: string;
  /** sha256 of the one-time consent link token; the raw token only lives in the emailed link. */
  tokenHash?: string;
  tokenExpires?: number;
  /** Name the parent typed when consenting, and when. */
  signedName?: string;
  decidedAt?: string;
};

type AccountShape = { accountType?: AccountType; profile?: { completedAt?: string }; student?: StudentProfile; guardian?: Guardian };

export const accountTypeOf = (u: { accountType?: AccountType }): AccountType => u.accountType ?? "teacher";
export const isStudent = (u: { accountType?: AccountType }) => accountTypeOf(u) !== "teacher";

/** Age in whole years on `today` (YYYY-MM-DD), or null for an invalid date. */
export function ageOn(dob: string, today = new Date().toISOString().slice(0, 10)): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dob) || Number.isNaN(Date.parse(dob))) return null;
  const [y, m, d] = dob.split("-").map(Number);
  const [ty, tm, td] = today.split("-").map(Number);
  return ty - y - (tm < m || (tm === m && td < d) ? 1 : 0);
}

export const isMinor = (dob: string) => {
  const age = ageOn(dob);
  return age === null || age < 18;
};

/** Students under 18 must have a parent’s consent before they can learn. */
export const needsGuardianConsent = (u: AccountShape) => isStudent(u) && !!u.student && isMinor(u.student.dob) && u.guardian?.status !== "granted";

/** Ready to learn: teachers after their profile details; students after their details (and parental consent if under 18). */
export function isProfileComplete(u: AccountShape) {
  if (!isStudent(u)) return !!u.profile?.completedAt;
  return !!u.student?.completedAt && !needsGuardianConsent(u);
}
