"use server";

import { redirect } from "next/navigation";
import { safeNextPath } from "@/lib/sessionToken";
import { isMinor, type Guardian, type StudentProfile } from "@/lib/accounts";
import { studentWelcomeEmail } from "@/lib/emails";
import { emailBrand, sendMail } from "@/lib/mailer";
import { clientIp, hit } from "@/lib/rateLimit";
import { getCurrentUser } from "@/lib/dal";
import { sendGuardianConsent } from "@/lib/guardianConsent";
import { toLocation } from "@/lib/location";
import { createUser } from "@/lib/users";
import { normalisePhone, readStudentForm, validateStudent, type StudentState } from "./studentValidation";

export async function registerStudent(_prev: StudentState, fd: FormData): Promise<StudentState> {
  const f = readStudentForm(fd);
  const values = { ...f, password: undefined, confirmPassword: undefined };
  const errors = validateStudent(f);
  if (Object.keys(errors).length) return { status: "error", message: "Please fix the highlighted fields.", errors, values };
  if (!hit(`register:${await clientIp()}`, 10, 60 * 60_000).ok) return { status: "error", message: "Too many sign-ups from this network. Please try again later.", values };

  const minor = isMinor(f.dob);
  const now = new Date().toISOString();
  const student: StudentProfile =
    f.track === "school"
      ? { dob: f.dob, school: f.school, className: f.className, board: f.board, ...(f.phone ? { phone: normalisePhone(f.phone) } : {}), completedAt: now }
      : f.track === "developer"
        ? { dob: f.dob, organisation: f.organisation, jobRole: f.jobRole, experience: f.experience, phone: normalisePhone(f.phone), completedAt: now }
        : { dob: f.dob, college: f.college, programme: f.programme, year: f.year, phone: normalisePhone(f.phone), completedAt: now };
  const guardian: Guardian | undefined = minor
    ? { name: f.guardianName, relation: f.guardianRelation, email: f.guardianEmail.toLowerCase(), phone: normalisePhone(f.guardianPhone), status: "pending", requestedAt: now }
    : undefined;

  const user = await createUser({
    firstName: f.firstName,
    lastName: f.lastName,
    email: f.email,
    role: f.track === "school" ? "School student" : f.track === "developer" ? f.jobRole : "College student",
    institution: f.track === "school" ? f.school : f.track === "developer" ? f.organisation : f.college,
    location: toLocation(f),
    // No marketing to children.
    newsletter: false,
    password: f.password,
    accountType: f.track,
    student,
    ...(guardian ? { guardian } : {}),
  });
  if (!user) {
    return { status: "error", message: "An account with this email already exists.", errors: { email: "This email is already registered. Try logging in instead." }, values };
  }

  if (guardian) await sendGuardianConsent(user.id);
  const brand = await emailBrand();
  if (brand) await sendMail({ to: user.email, ...studentWelcomeEmail(user.firstName, brand, !!guardian) });
  const next = guardian ? null : safeNextPath(f.next);
  redirect(`/login?registered=1${guardian ? "&consent=1" : "&as=student"}${next ? `&next=${encodeURIComponent(next)}` : ""}`);
}

/** The signed-in student asks us to email their parent the consent link again. */
export async function resendConsentAction(): Promise<{ ok: boolean; message: string }> {
  const user = await getCurrentUser();
  if (!user || user.accountType === "teacher") return { ok: false, message: "Please log in again." };
  if (!hit(`consent-resend:${user.id}`, 3, 60 * 60_000).ok) return { ok: false, message: "We’ve sent it a few times already. Please wait an hour and ask your parent to check their spam folder." };
  const sent = await sendGuardianConsent(user.id);
  return sent ? { ok: true, message: "Sent! Ask your parent to check their email (and spam folder)." } : { ok: false, message: "We couldn’t send the email right now. Please contact us for help." };
}
