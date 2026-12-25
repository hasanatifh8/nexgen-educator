import { COLLEGE_YEARS, DEV_EXPERIENCE, GUARDIAN_RELATIONS, SCHOOL_BOARDS, SCHOOL_CLASSES, ageOn, isMinor } from "@/lib/accounts";
import { readLocation, validateLocation, type LocationFields } from "@/lib/location";
import { LIMITS, MOBILE_ERROR, emailError, nameError, normalizeMobile } from "@/lib/validation";
import { PASSWORD_RULES } from "./validation";

export type StudentTrack = "school" | "college" | "developer";
export const isStudentTrack = (v: unknown): v is StudentTrack => v === "school" || v === "college" || v === "developer";

export type StudentFields = LocationFields & {
  track: StudentTrack;
  firstName: string;
  lastName: string;
  email: string;
  dob: string;
  phone: string;
  school: string;
  className: string;
  board: string;
  college: string;
  programme: string;
  year: string;
  organisation: string;
  jobRole: string;
  experience: string;
  next: string;
  guardianName: string;
  guardianRelation: string;
  guardianEmail: string;
  guardianPhone: string;
  password: string;
  confirmPassword: string;
  terms: boolean;
};

export type StudentErrors = Partial<Record<keyof StudentFields, string>>;
export type StudentState = { status: "idle" | "error"; message?: string; errors?: StudentErrors; values?: Partial<Omit<StudentFields, "password" | "confirmPassword">> };

const phoneOk = (p: string) => normalizeMobile(p) !== null;
/** Only call on numbers that passed validation. */
export const normalisePhone = (p: string) => normalizeMobile(p) ?? "";

export function readStudentForm(fd: FormData): StudentFields {
  const s = (k: string) => String(fd.get(k) ?? "").trim();
  return {
    track: isStudentTrack(s("track")) ? (s("track") as StudentTrack) : "school",
    firstName: s("firstName"),
    lastName: s("lastName"),
    email: s("email"),
    dob: s("dob"),
    phone: s("phone"),
    school: s("school"),
    className: s("className"),
    board: s("board"),
    college: s("college"),
    programme: s("programme"),
    year: s("year"),
    organisation: s("organisation"),
    jobRole: s("jobRole"),
    experience: s("experience"),
    ...readLocation(fd),
    next: s("next"),
    guardianName: s("guardianName"),
    guardianRelation: s("guardianRelation"),
    guardianEmail: s("guardianEmail"),
    guardianPhone: s("guardianPhone"),
    password: String(fd.get("password") ?? ""),
    confirmPassword: String(fd.get("confirmPassword") ?? ""),
    terms: fd.get("terms") === "on",
  };
}

/** Shared by the browser (instant feedback) and the server (source of truth). */
export function validateStudent(f: StudentFields): StudentErrors {
  const e: StudentErrors = {};
  const first = nameError(f.firstName, "first name", { min: 2 });
  if (first) e.firstName = first;
  const last = nameError(f.lastName, "last name");
  if (last) e.lastName = last;
  const emailErr = emailError(f.email);
  if (emailErr) e.email = emailErr;
  const age = ageOn(f.dob);
  if (age === null) e.dob = "Enter your date of birth.";
  else if (age < 10 || age > 60) e.dob = "Check your date of birth.";
  if (f.track === "school") {
    if (f.school.length < 2 || f.school.length > 120) e.school = "Enter your school’s name.";
    if (!(SCHOOL_CLASSES as readonly string[]).includes(f.className)) e.className = "Choose your class.";
    if (!(SCHOOL_BOARDS as readonly string[]).includes(f.board)) e.board = "Choose your board.";
  } else if (f.track === "developer") {
    if (f.organisation.length < 2 || f.organisation.length > 120) e.organisation = "Enter your company or college.";
    if (f.jobRole.length < 2 || f.jobRole.length > 80) e.jobRole = "Enter your role, e.g. Backend developer or B.Tech CSE student.";
    if (!(DEV_EXPERIENCE as readonly string[]).includes(f.experience)) e.experience = "Choose your experience.";
    if (!phoneOk(f.phone)) e.phone = MOBILE_ERROR;
  } else {
    if (f.college.length < 2 || f.college.length > 120) e.college = "Enter your college or university.";
    if (f.programme.length < 2 || f.programme.length > 80) e.programme = "Enter your course, e.g. B.Tech Computer Science or B.Com.";
    if (!(COLLEGE_YEARS as readonly string[]).includes(f.year)) e.year = "Choose your year.";
    if (!phoneOk(f.phone)) e.phone = MOBILE_ERROR;
  }
  if (f.track === "school" && f.phone && !phoneOk(f.phone)) e.phone = "Enter a valid 10-digit Indian mobile number, or leave it blank.";
  Object.assign(e, validateLocation(f));
  // Under 18: a parent or guardian must consent.
  if (age !== null && isMinor(f.dob)) {
    const g = nameError(f.guardianName, "parent’s name", { min: 2, max: LIMITS.fullName });
    if (g) e.guardianName = g;
    if (!(GUARDIAN_RELATIONS as readonly string[]).includes(f.guardianRelation)) e.guardianRelation = "Choose who this is.";
    const gErr = emailError(f.guardianEmail);
    if (gErr) e.guardianEmail = f.guardianEmail.trim() ? gErr : "Enter your parent’s email address.";
    else if (f.guardianEmail.toLowerCase() === f.email.toLowerCase()) e.guardianEmail = "Use your parent’s own email, not yours.";
    if (!phoneOk(f.guardianPhone)) e.guardianPhone = "Enter your parent’s 10-digit mobile number.";
    else if (f.phone && normalizeMobile(f.phone) === normalizeMobile(f.guardianPhone)) e.guardianPhone = "Use your parent’s own number, not yours.";
  }
  const failed = PASSWORD_RULES.filter((r) => !r.test(f.password));
  if (failed.length) e.password = `Password needs: ${failed.map((r) => r.label.toLowerCase()).join(", ")}.`;
  else if (f.password.length > LIMITS.password) e.password = `Keep your password under ${LIMITS.password} characters.`;
  if (f.confirmPassword !== f.password) e.confirmPassword = "Passwords don’t match.";
  if (!f.terms) e.terms = "Please accept the Terms of Service and Privacy Policy.";
  return e;
}
