import type { AccountType, Guardian, StudentProfile } from "./accounts";
import type { LearningProfile } from "./personalise";
import { createHash, randomBytes, randomUUID, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import type { AppliedPromo, CallPreference } from "./enrollment";
import { getJson, setJson, withLock } from "./store";
import type { Location } from "./location";

const scrypt = promisify(scryptCb) as (pw: string, salt: string, keylen: number) => Promise<Buffer>;

/** User accounts, stored as one document (Postgres in production, data/users.json locally — see ./store). */
const USERS_KEY = "users";

export type StoredUser = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  /** Registration answer: working, not-working, tutor or student. Absent for accounts created before it was asked. */
  workStatus?: "working" | "not-working" | "tutor" | "student";
  institution: string;
  /** City, state and PIN code from the sign-up form. Absent for accounts created before it was asked. */
  location?: Location;
  newsletter: boolean;
  passwordHash: string;
  createdAt: string;
  plan: "free" | "pro";
  /** Program ids the user has bought. */
  purchases: string[];
  /** Sessions issued before this (epoch ms) are rejected — set when the password changes. */
  sessionsValidAfter?: number;
  /** sha256 of the outstanding password-reset token; the raw token only lives in the emailed link. */
  resetTokenHash?: string;
  resetTokenExpires?: number;
  certificates: EarnedCertificate[];
  /** courseId → completed lesson ids */
  progress: Record<string, string[]>;
  /** courseId → when the learner last completed a lesson in it (ISO). Recorded from December 2026. */
  lastActive?: Record<string, string>;
  profile?: LearnerProfile;
  /** Admin review of the uploaded identity document. */
  verification: { status: "pending" | "verified" | "rejected"; note?: string; reviewedAt?: string; reviewedBy?: string };
  /** Course ids an admin has assigned — the only courses whose material this learner can open. */
  assignedCourses: string[];
  /** Courses the learner asked an admin to assign. */
  requests: CourseRequest[];
  /** Courses picked in the course finder before registering — shown on My Learning and to admins. */
  interestedCourses?: string[];
  /** Teacher (default) or student. Students have a light profile and, under 18, a parent’s consent. */
  accountType?: AccountType;
  student?: StudentProfile;
  guardian?: Guardian;
  /** Answers that personalise every course (name in stories, class, pace). */
  learningProfile?: LearningProfile;
  /** Courses already “prepared” for this learner (the personalisation screen is shown once per course). */
  personalisedCourses?: string[];
  /** Every certification-exam attempt; each attempt can be submitted once. */
  examAttempts: ExamAttempt[];
  /** courseId → payment recorded by an admin (there is no online checkout yet). Older records are keyed by programId. */
  payments?: Record<string, PaymentRecord>;
  /** courseId → promo code applied at checkout; the learner's fee for that course is discounted by it. */
  promos?: Record<string, AppliedPromo>;
  /** The resume our team rewrites from the learner's CV after they complete a course. */
  resumeService?: ResumeService;
  /** programId → the live mock interview for a Role-Ready Track. */
  mockInterviews?: Record<string, MockInterview>;
};

export type CourseRequest = { courseId: string; at: string; call?: CallPreference };

export const PAYMENT_STATUSES = ["pending", "paid", "waived"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];
export type PaymentRecord = {
  status: PaymentStatus;
  /** Amount received in rupees, including GST. */
  amount?: number;
  /** UPI / bank transaction reference, or the gateway's payment id for online payments. */
  reference?: string;
  paidAt?: string;
  updatedAt: string;
  /** How it was paid: recorded by an admin (absent) or online through a payment gateway. */
  method?: "razorpay" | "cashfree";
  /** The gateway order id, for online payments. */
  orderId?: string;
};

export const RESUME_STATUSES = ["in_progress", "delivered"] as const;
export type ResumeStatus = (typeof RESUME_STATUSES)[number];
export type ResumeService = {
  status: ResumeStatus;
  /** The improved resume uploaded by our team. */
  file?: StoredFile;
  /** "What we changed" — one improvement per item, shown next to the side-by-side comparison. */
  changes: string[];
  message?: string;
  updatedAt: string;
  deliveredAt?: string;
};

export const INTERVIEW_STATUSES = ["requested", "scheduled", "completed", "cancelled"] as const;
export type InterviewStatus = (typeof INTERVIEW_STATUSES)[number];
export const INTERVIEW_VERDICTS = ["ready", "almost", "not-yet"] as const;
export type InterviewVerdict = (typeof INTERVIEW_VERDICTS)[number];

/** A live mock interview with one of our interviewers, booked by the learner and run by our team. */
export type MockInterview = {
  status: InterviewStatus;
  requestedAt: string;
  /** Up to three times that suit the learner, as they typed them (e.g. “Sat 4 Jan, 10am–1pm”). */
  preferredTimes: string[];
  phone: string;
  /** What the learner wants to focus on, e.g. a company they are applying to. */
  note?: string;
  /** Set by the team when they confirm a slot (ISO date-time, IST). */
  scheduledAt?: string;
  meetingLink?: string;
  interviewer?: string;
  /** After the interview: 1–5 per rubric skill, the overall verdict and written feedback. */
  scores?: { skill: string; score: number }[];
  verdict?: InterviewVerdict;
  feedback?: string;
  completedAt?: string;
  updatedAt: string;
};

export type ExamAttempt = {
  id: string;
  programId: string;
  startedAt: number;
  submittedAt?: number;
  score?: number;
  total?: number;
  passed?: boolean;
};

export type StoredFile = { stored: string; originalName: string; mime: string; size: number; uploadedAt: string };

export type LearnerProfile = {
  phone: string;
  city: string;
  state: string;
  qualification: string;
  experienceYears: number;
  /**
   * ID document, CV and passport photo: no longer asked for. Kept only on profiles submitted before the form dropped them,
   * so those files stay viewable (and deletable on request) — new profiles never have them.
   */
  idType?: "aadhaar" | "pan";
  idDocument?: StoredFile;
  cv?: StoredFile;
  photo?: StoredFile;
  /** When the learner consented to document storage — only on profiles that included documents. */
  consentAt?: string;
  completedAt: string;
  /** Email of the admin who filled this in for the learner; absent when the learner submitted it. */
  enteredBy?: string;
};

export type EarnedCertificate = {
  programId: string;
  programTitle: string;
  credentialId: string;
  score: number;
  total: number;
  issuedAt: string;
  /** Name printed on the certificate, frozen at issue time. */
  holderName?: string;
  /**
   * Set when an admin awarded the certificate directly, without the learner taking the online exam.
   * `total` is 0 unless the admin recorded a score (e.g. from an offline assessment).
   */
  awardedBy?: string;
  /** Admin-only reason, e.g. “Completed offline workshop”. Never shown to the public. */
  awardNote?: string;
  /** BrainMap AI only: the Brain Style, and the class and school printed on the student's own copy. */
  brainMap?: { style: string; className: string; school: string };
};

async function readUsers(): Promise<StoredUser[]> {
  const raw = (await getJson<Partial<StoredUser>[]>(USERS_KEY)) ?? [];
  // Backfill fields added after early accounts were created.
  return raw.map(
    (u) =>
      ({
        plan: "free",
        purchases: [],
        certificates: [],
        progress: {},
        verification: { status: "pending" },
        assignedCourses: [],
        requests: [],
        examAttempts: [],
        ...u,
      }) as StoredUser,
  );
}

async function writeUsers(users: StoredUser[]) {
  await setJson(USERS_KEY, users);
}

/**
 * Serialises read-modify-write cycles. Without it, two concurrent requests (e.g. a lesson completion and a
 * certificate issue) both read the old list and the last write wins. Holds across serverless instances.
 */
function withUsersLock<T>(fn: (users: StoredUser[]) => Promise<T>): Promise<T> {
  return withLock(USERS_KEY, async () => fn(await readUsers()));
}

export async function listUsers() {
  return readUsers();
}

export async function findUserByEmail(email: string) {
  const users = await readUsers();
  return users.find((u) => u.email === email.toLowerCase());
}

export async function findUserById(id: string) {
  const users = await readUsers();
  return users.find((u) => u.id === id);
}

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const key = await scrypt(password, salt, 64);
  return `scrypt:${salt}:${key.toString("hex")}`;
}

async function passwordMatches(password: string, stored: string) {
  const [, salt, hex] = stored.split(":");
  const expected = Buffer.from(hex, "hex");
  const actual = await scrypt(password, salt, expected.length);
  return timingSafeEqual(expected, actual);
}

// Hash of a random value, used so unknown emails take as long as wrong passwords.
const DUMMY_HASH = hashPassword(randomBytes(16).toString("hex"));

export async function verifyCredentials(email: string, password: string) {
  const user = await findUserByEmail(email);
  const ok = await passwordMatches(password, user?.passwordHash ?? (await DUMMY_HASH));
  return user && ok ? user : null;
}

export async function createUser(
  input: Omit<StoredUser, "id" | "passwordHash" | "createdAt" | "plan" | "purchases" | "certificates" | "progress" | "verification" | "assignedCourses" | "requests" | "profile" | "examAttempts"> & { password: string },
) {
  const { password, ...rest } = input;
  const passwordHash = await hashPassword(password);
  return withUsersLock(async (users) => {
    const email = input.email.toLowerCase();
    if (users.some((u) => u.email === email)) return null;

    const user: StoredUser = {
      ...rest,
      email,
      id: randomUUID(),
      passwordHash,
      createdAt: new Date().toISOString(),
      plan: "free",
      purchases: [],
      certificates: [],
      progress: {},
      verification: { status: "pending" },
      assignedCourses: [],
      requests: [],
      examAttempts: [],
    };
    await writeUsers([...users, user]);
    return user;
  });
}

const RESET_TOKEN_TTL_MS = 30 * 60 * 1000;
const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

/** Creates a one-time reset token for the account, replacing any earlier one. Returns null if no such account. */
export async function createPasswordResetToken(email: string) {
  return withUsersLock(async (users) => {
    const user = users.find((u) => u.email === email.toLowerCase());
    if (!user) return null;
    const token = randomBytes(32).toString("base64url");
    user.resetTokenHash = sha256(token);
    user.resetTokenExpires = Date.now() + RESET_TOKEN_TTL_MS;
    await writeUsers(users);
    return { token, user };
  });
}

export async function findUserByResetToken(token: string) {
  if (!token) return undefined;
  const hash = sha256(token);
  const users = await readUsers();
  return users.find((u) => u.resetTokenHash === hash && (u.resetTokenExpires ?? 0) > Date.now());
}

/** Consumes the token, sets the new password, and signs out every existing session. */
export async function resetPasswordWithToken(token: string, newPassword: string) {
  const hash = sha256(token);
  const passwordHash = await hashPassword(newPassword);
  return withUsersLock(async (users) => {
    const user = users.find((u) => u.resetTokenHash === hash && (u.resetTokenExpires ?? 0) > Date.now());
    if (!user) return null;
    user.passwordHash = passwordHash;
    user.resetTokenHash = undefined;
    user.resetTokenExpires = undefined;
    user.sessionsValidAfter = Date.now();
    await writeUsers(users);
    return user;
  });
}


/**
 * Opens a certification-exam attempt, unless the learner has used up their attempts in the rolling window.
 * Returns the attempt, or the time the next attempt becomes available.
 */
export async function startExamAttempt(userId: string, programId: string, policy: { maxAttempts: number; windowMs: number }) {
  return withUsersLock(async (users) => {
      const user = users.find((u) => u.id === userId);
      if (!user) return { error: "no-user" as const };
      const now = Date.now();
      const recent = user.examAttempts
        .filter((a) => a.programId === programId && a.startedAt > now - policy.windowMs)
        .sort((a, b) => a.startedAt - b.startedAt);
      if (recent.length >= policy.maxAttempts) {
        return { error: "limit" as const, retryAt: recent[recent.length - policy.maxAttempts].startedAt + policy.windowMs };
      }
      const attempt: ExamAttempt = { id: randomBytes(12).toString("hex"), programId, startedAt: now };
      user.examAttempts.push(attempt);
      await writeUsers(users);
      return { attempt, attemptsLeft: policy.maxAttempts - recent.length - 1 };
  });
}

/**
 * Closes an attempt exactly once and, on a pass, issues the certificate in the same write.
 * Keeps one certificate per program (the first one earned).
 */
export async function finishExamAttempt(
  userId: string,
  attemptId: string,
  result: { score: number; total: number; passed: boolean },
  /** null = no certificate for this exam (the orientation quiz). */
  makeCertificate: (() => EarnedCertificate) | null,
) {
  return withUsersLock(async (users) => {
      const user = users.find((u) => u.id === userId);
      const attempt = user?.examAttempts.find((a) => a.id === attemptId);
      if (!user || !attempt) return { error: "unknown" as const };
      if (attempt.submittedAt) return { error: "already-submitted" as const };
      Object.assign(attempt, result, { submittedAt: Date.now() });
      let certificate: EarnedCertificate | undefined;
      if (result.passed && makeCertificate) {
        certificate = user.certificates.find((c) => c.programId === attempt.programId);
        if (!certificate) {
          certificate = makeCertificate();
          user.certificates.push(certificate);
        }
      }
      await writeUsers(users);
      return { certificate };
  });
}

/** An admin awards a program certificate directly. Returns the existing one if the learner already holds it. */
export async function awardCertificate(userId: string, cert: EarnedCertificate) {
  return withUsersLock(async (users) => {
    const user = users.find((u) => u.id === userId);
    if (!user) return null;
    const existing = user.certificates.find((c) => c.programId === cert.programId);
    if (existing) return { certificate: existing, created: false };
    user.certificates.push(cert);
    await writeUsers(users);
    return { certificate: cert, created: true };
  });
}

/** Withdraws a certificate (e.g. issued by mistake); its public verification link stops working. */
export async function revokeCertificate(userId: string, credentialId: string) {
  return updateUser(userId, (u) => {
    u.certificates = u.certificates.filter((c) => c.credentialId !== credentialId);
  });
}

export async function markLessonComplete(userId: string, courseId: string, lessonId: string) {
  return withUsersLock(async (users) => {
      const user = users.find((u) => u.id === userId);
      if (!user) return null;
      const done = (user.progress[courseId] ??= []);
      if (!done.includes(lessonId)) {
        done.push(lessonId);
        user.lastActive = { ...user.lastActive, [courseId]: new Date().toISOString() };
        await writeUsers(users);
      }
      return done;
  });
}

/** Forgets a course's completed lessons (used when a BrainMap AI test is reset). */
export async function clearLessonProgress(userId: string, courseId: string) {
  return updateUser(userId, (u) => {
    delete u.progress[courseId];
  });
}

async function updateUser(userId: string, fn: (u: StoredUser) => void) {
  return withUsersLock(async (users) => {
      const user = users.find((u) => u.id === userId);
      if (!user) return null;
      fn(user);
      await writeUsers(users);
      return user;
  });
}

/** The learner asks for (or re-asks, after a cancellation) a live mock interview. */
export async function requestMockInterview(userId: string, programId: string, req: { preferredTimes: string[]; phone: string; note?: string }) {
  return updateUser(userId, (u) => {
    const now = new Date().toISOString();
    u.mockInterviews = { ...u.mockInterviews, [programId]: { status: "requested", requestedAt: now, ...req, updatedAt: now } };
  });
}

/** The team schedules, completes or cancels a mock interview. */
export async function setMockInterview(userId: string, programId: string, interview: MockInterview) {
  return updateUser(userId, (u) => {
    u.mockInterviews = { ...u.mockInterviews, [programId]: interview };
  });
}

/** Saves a (re)submitted profile; any re-submission goes back to pending review. */
export async function saveProfile(userId: string, profile: LearnerProfile) {
  return updateUser(userId, (u) => {
    u.profile = profile;
    // No documents to re-check any more: editing details keeps a verified profile verified; anything else goes to review.
    if (u.verification.status !== "verified") u.verification = { status: "pending" };
  });
}

/**
 * Removes the ID document, photo and CV from a profile (the files themselves are deleted by the caller).
 * Returns the removed files. Used for older profiles, from before the form stopped asking for documents.
 */
export async function clearProfileDocuments(userId: string): Promise<StoredFile[]> {
  let removed: StoredFile[] = [];
  await updateUser(userId, (u) => {
    const p = u.profile;
    if (!p) return;
    removed = [p.idDocument, p.cv, p.photo].filter((f): f is StoredFile => !!f);
    delete p.idType;
    delete p.idDocument;
    delete p.cv;
    delete p.photo;
    delete p.consentAt;
  });
  return removed;
}

/** Records a review decision. "pending" withdraws an earlier verification and puts the profile back in the queue. */
export async function setVerification(userId: string, status: "verified" | "rejected" | "pending", note?: string, reviewedBy?: string) {
  return updateUser(userId, (u) => {
    u.verification = { status, ...(note ? { note } : {}), reviewedAt: new Date().toISOString(), ...(reviewedBy ? { reviewedBy } : {}) };
  });
}

/** Replaces the learner's assigned courses and clears requests that were granted. */
export async function setAssignedCourses(userId: string, courseIds: string[]) {
  return updateUser(userId, (u) => {
    u.assignedCourses = [...new Set(courseIds)];
    u.requests = u.requests.filter((r) => !u.assignedCourses.includes(r.courseId));
  });
}

export async function setPayment(userId: string, courseId: string, record: PaymentRecord) {
  return updateUser(userId, (u) => {
    u.payments = { ...u.payments, [courseId]: record };
  });
}

/**
 * Online payment confirmed: records it as paid and unlocks the course straight away (no admin step).
 * Returns the user before and after, or null if the account no longer exists.
 */
export async function recordOnlinePayment(userId: string, courseId: string, record: PaymentRecord, promo?: AppliedPromo) {
  let before: { assigned: boolean; paid: boolean } | null = null;
  const user = await updateUser(userId, (u) => {
    before = { assigned: u.assignedCourses.includes(courseId), paid: u.payments?.[courseId]?.status === "paid" };
    u.payments = { ...u.payments, [courseId]: record };
    if (!u.assignedCourses.includes(courseId)) u.assignedCourses.push(courseId);
    u.requests = u.requests.filter((r) => r.courseId !== courseId);
    if (promo) u.promos = { ...u.promos, [courseId]: promo };
  });
  return user && before ? { user, before: before as { assigned: boolean; paid: boolean } } : null;
}

/** Saves personalisation answers (when given) and marks the course as prepared for this learner. */
export async function savePersonalisation(userId: string, courseId: string, profile: LearningProfile | null) {
  return updateUser(userId, (u) => {
    if (profile) u.learningProfile = { ...profile, updatedAt: new Date().toISOString() };
    u.personalisedCourses = [...new Set([...(u.personalisedCourses ?? []), courseId])];
  });
}

const GUARDIAN_LINK_TTL_MS = 7 * 24 * 60 * 60 * 1000;

/** New one-time consent link for a student’s parent (replaces any earlier one). Returns the raw token. */
export async function createGuardianToken(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const user = await updateUser(userId, (u) => {
    if (!u.guardian) return;
    u.guardian.tokenHash = sha256(token);
    u.guardian.tokenExpires = Date.now() + GUARDIAN_LINK_TTL_MS;
    u.guardian.requestedAt = new Date().toISOString();
    if (u.guardian.status === "declined") u.guardian.status = "pending";
  });
  return user?.guardian ? { token, user } : null;
}

export async function findUserByGuardianToken(token: string) {
  const hash = sha256(String(token));
  const user = (await readUsers()).find((u) => u.guardian?.tokenHash === hash);
  if (!user?.guardian?.tokenExpires || user.guardian.tokenExpires < Date.now()) return null;
  return user;
}

/** Records the parent’s decision; the link can only be used once. */
export async function decideGuardianConsent(token: string, granted: boolean, signedName: string) {
  const hash = sha256(String(token));
  return withUsersLock(async (users) => {
    const u = users.find((x) => x.guardian?.tokenHash === hash);
    if (!u?.guardian?.tokenExpires || u.guardian.tokenExpires < Date.now()) return null;
    u.guardian = { ...u.guardian, status: granted ? "granted" : "declined", signedName, decidedAt: new Date().toISOString(), tokenHash: undefined, tokenExpires: undefined };
    await writeUsers(users);
    return u;
  });
}

/** An admin records consent received another way (e.g. a signed form at school). */
export async function setGuardianStatus(userId: string, status: "granted" | "declined", by: string) {
  return updateUser(userId, (u) => {
    if (!u.guardian) return;
    u.guardian = { ...u.guardian, status, signedName: `Recorded by admin (${by})`, decidedAt: new Date().toISOString(), tokenHash: undefined, tokenExpires: undefined };
  });
}

export async function setResumeService(userId: string, service: ResumeService) {
  return updateUser(userId, (u) => {
    u.resumeService = service;
  });
}

/**
 * Records a course request. Confirming checkout again updates the call preference without resetting the date.
 * `promo: null` removes a previously applied code; `undefined` leaves it as it is.
 */
export async function requestCourse(userId: string, courseId: string, call?: CallPreference, promo?: AppliedPromo | null) {
  return updateUser(userId, (u) => {
    if (u.assignedCourses.includes(courseId)) return;
    if (promo) u.promos = { ...u.promos, [courseId]: promo };
    else if (promo === null && u.promos?.[courseId]) delete u.promos[courseId];
    const existing = u.requests.find((r) => r.courseId === courseId);
    if (existing) {
      if (call) existing.call = call;
    } else {
      u.requests.push({ courseId, at: new Date().toISOString(), ...(call ? { call } : {}) });
    }
  });
}

/** Public verification lookup: finds a certificate by its credential ID (case-insensitive). */
export async function findCertificate(credentialId: string) {
  const id = credentialId.trim().toUpperCase();
  for (const u of await readUsers()) {
    const cert = u.certificates.find((c) => c.credentialId.toUpperCase() === id);
    if (cert) return { cert, holderName: cert.holderName ?? `${u.firstName} ${u.lastName}` };
  }
  return null;
}
