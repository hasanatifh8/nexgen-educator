"use server";

import { getCourse } from "@/lib/catalogStore";
import { CALL_TIMES, addEnquiry, recentFromPhone } from "@/lib/enquiries";
import { clientIp, hit } from "@/lib/rateLimit";
import { LIMITS, MOBILE_ERROR, emailError, nameError, normalizeMobile } from "@/lib/validation";

export type EnquiryState = { ok?: boolean; error?: string; fieldErrors?: Record<string, string>; firstName?: string };

const str = (fd: FormData, k: string, max: number) => String(fd.get(k) ?? "").trim().slice(0, max);

export async function submitEnquiry(_prev: EnquiryState, fd: FormData): Promise<EnquiryState> {
  // Honeypot: real people never see or fill this field — quietly "succeed" for bots.
  if (str(fd, "website", 200)) return { ok: true };

  const name = str(fd, "name", 81);
  const phone = normalizeMobile(str(fd, "phone", 30)) ?? "";
  const email = str(fd, "email", 255);
  const callTime = str(fd, "callTime", 40);
  const message = str(fd, "message", 501);
  const courseIds = [...new Set(fd.getAll("courseId").map((v) => String(v).trim().slice(0, 80)))].filter(Boolean).slice(0, 3);
  const rawSource = str(fd, "source", 20);
  const source = rawSource === "course-page" || rawSource === "course-finder" ? rawSource : "home";

  const e: Record<string, string> = {};
  const nameErr = nameError(name, "name", { min: 2, max: LIMITS.fullName });
  if (nameErr) e.name = nameErr;
  if (!phone) e.phone = MOBILE_ERROR;
  const emailErr = emailError(email, { optional: true });
  if (emailErr) e.email = emailErr;
  if (!CALL_TIMES.includes(callTime as (typeof CALL_TIMES)[number])) e.callTime = "Choose a time.";
  if (message.length > 500) e.message = "Keep your message under 500 characters.";
  if (fd.get("consent") !== "on") e.consent = "Please allow us to call you.";
  const found = await Promise.all(courseIds.map((id) => getCourse(id)));
  const courses = found.filter((c) => c && !c.disabled) as NonNullable<(typeof found)[number]>[];
  if (!courses.length) return { error: "This course is no longer available." };
  const [course] = courses;
  if (Object.keys(e).length) return { error: "Please check the highlighted fields.", fieldErrors: e };

  // Per network as well as per number, so a script can’t flood the call list with made-up numbers.
  if (!hit(`enquiry:${await clientIp()}`, 15, 60 * 60_000).ok) return { error: "Too many enquiries from this network. Please try again in a while." };
  if ((await recentFromPhone(phone)) >= 3) {
    return { error: "We’ve already received your enquiries today — our representative will call you soon." };
  }

  await addEnquiry({
    name,
    phone,
    ...(email ? { email: email.toLowerCase() } : {}),
    courseId: course.id,
    courseTitle: course.title,
    ...(courses.length > 1 ? { courses: courses.map((c) => ({ id: c.id, title: c.title })) } : {}),
    callTime,
    ...(message ? { message } : {}),
    source,
  });
  return { ok: true, firstName: name.split(" ")[0] };
}
