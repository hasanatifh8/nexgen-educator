"use server";

import { getCourse } from "@/lib/catalogStore";
import { CALL_TIMES, addEnquiry, recentFromPhone } from "@/lib/enquiries";
import { DEMO_ROLES, DEMO_TEACHER_COUNTS, SCHOOL_DEMO_ID, SCHOOL_DEMO_TITLE } from "@/lib/enquiryOptions";
import { clientIp, hit } from "@/lib/rateLimit";
import { LIMITS, MOBILE_ERROR, emailError, nameError, normalizeMobile, placeError } from "@/lib/validation";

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
  const source = rawSource === "course-page" || rawSource === "course-finder" || rawSource === "role-ready" ? rawSource : "home";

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

/** School names: letters, digits and the punctuation real names use ("St. Mary’s Convent School, Sector 4"); no links. */
function schoolNameError(v: string) {
  const s = v.trim();
  if (s.length < 3) return "Enter your school or institution’s name.";
  if (s.length > 120) return "Keep the school name under 120 characters.";
  if (/https?:|www\.|[<>{}]/i.test(s) || !/^[\p{L}\p{N}][\p{L}\p{N} .,'’&()\-/]*$/u.test(s)) return "Enter a valid school name.";
}

/** "Request a Demo" for schools and principals. Saved with the other enquiries, marked as a school demo. */
export async function submitDemoRequest(_prev: EnquiryState, fd: FormData): Promise<EnquiryState> {
  if (str(fd, "website", 200)) return { ok: true }; // honeypot

  const name = str(fd, "name", 81);
  const role = str(fd, "role", 40);
  const school = str(fd, "school", 121);
  const city = str(fd, "city", 61);
  const phone = normalizeMobile(str(fd, "phone", 30)) ?? "";
  const email = str(fd, "email", 255);
  const teachers = str(fd, "teachers", 30);
  const callTime = str(fd, "callTime", 40);
  const message = str(fd, "message", 501);

  const e: Record<string, string> = {};
  const nameErr = nameError(name, "name", { min: 2, max: LIMITS.fullName });
  if (nameErr) e.name = nameErr;
  if (!DEMO_ROLES.includes(role as (typeof DEMO_ROLES)[number])) e.role = "Choose your role.";
  const schoolErr = schoolNameError(school);
  if (schoolErr) e.school = schoolErr;
  const cityErr = placeError(city, "city");
  if (cityErr) e.city = cityErr;
  if (!phone) e.phone = MOBILE_ERROR;
  const emailErr = emailError(email);
  if (emailErr) e.email = emailErr;
  if (!DEMO_TEACHER_COUNTS.includes(teachers as (typeof DEMO_TEACHER_COUNTS)[number])) e.teachers = "Choose how many teachers.";
  if (!CALL_TIMES.includes(callTime as (typeof CALL_TIMES)[number])) e.callTime = "Choose a time.";
  if (message.length > 500) e.message = "Keep your message under 500 characters.";
  if (fd.get("consent") !== "on") e.consent = "Please allow us to contact you.";
  if (Object.keys(e).length) return { error: "Please check the highlighted fields.", fieldErrors: e };

  if (!hit(`enquiry:${await clientIp()}`, 15, 60 * 60_000).ok) return { error: "Too many requests from this network. Please try again in a while." };
  if ((await recentFromPhone(phone)) >= 3) return { error: "We’ve already received your request today — our team will contact you soon." };

  await addEnquiry({
    name,
    phone,
    email: email.toLowerCase(),
    courseId: SCHOOL_DEMO_ID,
    courseTitle: SCHOOL_DEMO_TITLE,
    callTime,
    ...(message ? { message } : {}),
    source: "school-demo",
    school: { name: school, city, role, teachers },
  });
  return { ok: true, firstName: name.split(" ")[0] };
}
