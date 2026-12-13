import { SEGMENTS, segmentOfAccount, segmentOfCourse, type Segment } from "./segments";
import { allLessons } from "./catalog";
import { getCatalog } from "./catalogStore";
import { listApplications } from "./careers";
import { isAdminEmail } from "./dal";
import { listEnquiries } from "./enquiries";
import { getLaunchInterest } from "./launchInterest";
import { listProposals } from "./proposals";
import { listUsers } from "./users";

/**
 * Everything the admin dashboard shows, computed in one pass over the stores.
 * Days are Indian Standard Time calendar days.
 */

const DAY = 24 * 60 * 60 * 1000;
const IST_OFFSET = 5.5 * 60 * 60 * 1000;
const dayKey = (t: number) => new Date(t + IST_OFFSET).toISOString().slice(0, 10);
const ms = (iso: string | undefined) => (iso ? Date.parse(iso) : NaN);

export type ActivityItem = { at: string; kind: "signup" | "enquiry" | "demo" | "application" | "certificate" | "payment" | "request"; title: string; sub: string; href: string };

export async function adminOverview(now = Date.now()) {
  const [catalog, allUsers, enquiries, applications, proposals, interest] = await Promise.all([
    getCatalog(),
    listUsers(),
    listEnquiries(),
    listApplications(),
    listProposals(),
    getLaunchInterest(),
  ]);
  const { programs, courses } = catalog;
  const users = allUsers.filter((u) => !isAdminEmail(u.email));
  const courseById = new Map(courses.map((c) => [c.id, c]));

  // ---- Daily series (last 30 days, oldest first) ----
  const days = Array.from({ length: 30 }, (_, i) => dayKey(now - (29 - i) * DAY));
  const index = new Map(days.map((d, i) => [d, i]));
  const series = () => days.map(() => 0);
  const signups = series();
  const enquiriesByDay = series();
  const certificatesByDay = series();
  const revenueByDay = series();
  const bump = (arr: number[], iso: string | undefined, by = 1) => {
    const t = ms(iso);
    if (!Number.isNaN(t)) {
      const i = index.get(dayKey(t));
      if (i !== undefined) arr[i] += by;
    }
  };

  users.forEach((u) => bump(signups, u.createdAt));
  enquiries.forEach((e) => bump(enquiriesByDay, e.createdAt));

  let revenueTotal = 0;
  let paidCount = 0;
  const certificates: { at: string; name: string; program: string; userId: string }[] = [];
  const payments: { at: string; name: string; course: string; amount: number; userId: string; online: boolean }[] = [];
  const requests: { at: string; name: string; course: string; userId: string }[] = [];
  for (const u of users) {
    const name = `${u.firstName} ${u.lastName}`.trim();
    for (const c of u.certificates) {
      bump(certificatesByDay, c.issuedAt);
      certificates.push({ at: c.issuedAt, name, program: c.programTitle, userId: u.id });
    }
    for (const [courseId, p] of Object.entries(u.payments ?? {})) {
      if (p.status !== "paid" || !p.amount) continue;
      revenueTotal += p.amount;
      paidCount++;
      bump(revenueByDay, p.paidAt ?? p.updatedAt, p.amount);
      payments.push({ at: p.paidAt ?? p.updatedAt, name, course: courseById.get(courseId)?.title ?? courseId, amount: p.amount, userId: u.id, online: !!p.method });
    }
    for (const r of u.requests) requests.push({ at: r.at, name, course: courseById.get(r.courseId)?.title ?? r.courseId, userId: u.id });
  }

  const sum = (a: number[], from: number, to: number) => a.slice(from, to).reduce((s, v) => s + v, 0);
  const week = (a: number[]) => ({ now: sum(a, 23, 30), before: sum(a, 16, 23), last14: a.slice(16) });

  // ---- Needs attention ----
  const newEnquiries = enquiries.filter((e) => e.status === "new");
  const newDemos = newEnquiries.filter((e) => e.source === "school-demo");
  const newApplications = applications.filter((a) => a.status === "new");
  const awaitingReview = users.filter((u) => u.profile && u.verification.status === "pending");
  const pendingRequests = users.reduce((n, u) => n + u.requests.length, 0);
  const noExam = programs.filter((p) => p.exam.questions.length === 0);
  const noLessons = courses.filter((c) => !c.disabled && allLessons(c).length === 0);
  const oldestNewEnquiry = newEnquiries.at(-1)?.createdAt;
  const waiting = Object.entries(interest).filter(([id, list]) => list.length && courseById.get(id) && !courseById.get(id)!.launch && !courseById.get(id)!.disabled);

  const attention = [
    { key: "demos", count: newDemos.length, label: "School demo requests", hint: "Principals waiting for a call — high-value leads", href: "/admin/enquiries?status=new&course=school-demo", tone: "violet" },
    { key: "enquiries", count: newEnquiries.length - newDemos.length, label: "New course enquiries", hint: oldestNewEnquiry ? `Oldest waiting since ${new Date(oldestNewEnquiry).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short" })}` : "Call-back requests from the website", href: "/admin/enquiries?status=new", tone: "orange" },
    { key: "review", count: awaitingReview.length, label: "Profiles to verify", hint: "Check ID documents and photos", href: "/admin/users?filter=review", tone: "sky" },
    { key: "requests", count: pendingRequests, label: "Course requests", hint: "Learners waiting for a course to be assigned", href: "/admin/users?filter=requests", tone: "amber" },
    { key: "applications", count: newApplications.length, label: "New job applications", hint: "From the Careers page", href: "/admin/careers?status=new", tone: "emerald" },
    { key: "waiting", count: waiting.length, label: "Courses with a waiting list", hint: "Open now — email the people waiting", href: "/admin/courses?status=waiting", tone: "violet" },
    { key: "noExam", count: noExam.length, label: "Programs without an exam", hint: "Learners can’t get certified yet", href: noExam.length === 1 ? `/admin/programs/${noExam[0].id}/exam` : "/admin/programs", tone: "rose" },
    { key: "noLessons", count: noLessons.length, label: "Live courses without lessons", hint: "Visible on the site but empty", href: "/admin/courses?status=empty", tone: "rose" },
  ].filter((a) => a.count > 0);

  // ---- Segments ----
  const segments = SEGMENTS.map((s: Segment) => {
    const segCourses = courses.filter((c) => segmentOfCourse(c) === s);
    const ids = new Set(segCourses.map((c) => c.id));
    const learners = users.filter((u) => segmentOfAccount(u.accountType) === s);
    const enrolments = users.reduce((n, u) => n + u.assignedCourses.filter((id) => ids.has(id)).length, 0);
    return {
      segment: s,
      learners: learners.length,
      newThisWeek: learners.filter((u) => now - ms(u.createdAt) < 7 * DAY).length,
      courses: segCourses.length,
      live: segCourses.filter((c) => !c.disabled && !c.launch).length,
      enrolments,
    };
  });

  // ---- Top courses by enrolment ----
  const topCourses = courses
    .map((c) => {
      const lessons = allLessons(c).length;
      const enrolled = users.filter((u) => u.assignedCourses.includes(c.id));
      const completed = lessons ? enrolled.filter((u) => (u.progress[c.id]?.length ?? 0) >= lessons).length : 0;
      return { id: c.id, title: c.title, segment: segmentOfCourse(c), enrolled: enrolled.length, completed, requested: users.filter((u) => u.requests.some((r) => r.courseId === c.id)).length };
    })
    .filter((c) => c.enrolled || c.requested)
    .sort((a, b) => b.enrolled - a.enrolled || b.requested - a.requested)
    .slice(0, 6);

  // ---- Recent activity feed ----
  const activity: ActivityItem[] = [
    ...users.map((u) => ({ at: u.createdAt, kind: "signup" as const, title: `${u.firstName} ${u.lastName}`.trim(), sub: "Created an account", href: `/admin/users/${u.id}` })),
    ...enquiries.map((e) =>
      e.school
        ? { at: e.createdAt, kind: "demo" as const, title: e.name, sub: `Demo request · ${e.school.name}, ${e.school.city}`, href: "/admin/enquiries?status=all&course=school-demo" }
        : { at: e.createdAt, kind: "enquiry" as const, title: e.name, sub: `Enquiry · ${e.courseTitle}`, href: `/admin/enquiries?status=all&q=${encodeURIComponent(e.phone)}` },
    ),
    ...applications.map((a) => ({ at: a.createdAt, kind: "application" as const, title: a.name, sub: `Applied · ${a.jobTitle}`, href: `/admin/careers?open=${a.id}` })),
    ...certificates.map((c) => ({ at: c.at, kind: "certificate" as const, title: c.name, sub: `Certified · ${c.program}`, href: `/admin/users/${c.userId}` })),
    ...payments.map((p) => ({ at: p.at, kind: "payment" as const, title: p.name, sub: `Paid ₹${p.amount.toLocaleString("en-IN")} · ${p.course}${p.online ? " (online)" : ""}`, href: `/admin/users/${p.userId}` })),
    ...requests.map((r) => ({ at: r.at, kind: "request" as const, title: r.name, sub: `Requested · ${r.course}`, href: `/admin/users/${r.userId}` })),
  ]
    .filter((a) => !Number.isNaN(ms(a.at)))
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 12);

  return {
    days,
    totals: {
      learners: users.length,
      profilesIncomplete: users.filter((u) => !u.profile && !u.student?.completedAt).length,
      enquiries: enquiries.length,
      certificates: certificates.length,
      revenue: revenueTotal,
      paidCount,
      programs: programs.length,
      courses: courses.length,
      liveCourses: courses.filter((c) => !c.disabled && !c.launch).length,
      openProposals: proposals.length,
    },
    trends: { signups: week(signups), enquiries: week(enquiriesByDay), certificates: week(certificatesByDay), revenue: week(revenueByDay) },
    chart: days.map((d, i) => ({ day: d, signups: signups[i], enquiries: enquiriesByDay[i] })),
    attention,
    segments,
    topCourses,
    activity,
  };
}
