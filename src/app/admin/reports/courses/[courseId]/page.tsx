import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { METHOD_LABEL, courseLearners, ledgerRows, ledgerSummary } from "@/lib/adminReports";
import { formatINR, priceShort } from "@/lib/catalog";
import { getCatalog } from "@/lib/catalogStore";
import { requireAdmin } from "@/lib/dal";
import { listPaymentOrders } from "@/lib/onlinePayments";
import { segmentOfCourse } from "@/lib/segments";
import { listUsers } from "@/lib/users";
import { AccessDenied, EmptyState, FilterPills, SegmentBadge, adminSkeleton, one } from "../../../ui";
import { Kpi, PayStatus, fmtDay } from "../../parts";

const VIEWS = [
  { id: "all", label: "Everyone" },
  { id: "enrolled", label: "Enrolled" },
  { id: "waiting", label: "Waiting to join" },
  { id: "due", label: "Fee due" },
  { id: "completed", label: "Completed" },
] as const;
type View = (typeof VIEWS)[number]["id"];

async function CourseDetail({ params, searchParams }: { params: PageProps<"/admin/reports/courses/[courseId]">["params"]; searchParams: PageProps<"/admin/reports/courses/[courseId]">["searchParams"] }) {
  const { courseId } = await params;
  if (!(await requireAdmin(`/admin/reports/courses/${courseId}`))) return <AccessDenied />;
  await connection();
  const [sp, users, catalog, orders] = await Promise.all([searchParams, listUsers(), getCatalog(), listPaymentOrders()]);
  const course = catalog.courses.find((c) => c.id === courseId);
  if (!course) notFound();
  const viewParam = one(sp.view);
  const view: View = VIEWS.some((v) => v.id === viewParam) ? (viewParam as View) : "all";

  const ledger = ledgerRows(users, catalog, orders).filter((r) => r.courseId === course.id);
  const learners = courseLearners(users, course, ledger);
  const s = ledgerSummary(ledger);
  const enrolled = learners.filter((l) => l.enrolled);
  const completed = enrolled.filter((l) => l.completed).length;
  const match = (l: (typeof learners)[number], v: View) =>
    v === "enrolled" ? l.enrolled : v === "waiting" ? !l.enrolled : v === "due" ? l.payment?.status === "pending" : v === "completed" ? l.completed : true;
  const shown = learners.filter((l) => match(l, view));
  const free = course.price === 0;

  return (
    <>
      <Link href="/admin/reports/courses" className="text-sm font-semibold text-brand-ink hover:underline">← Course report</Link>
      <div className="mt-3 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-2 text-sm text-slate-500"><SegmentBadge segment={segmentOfCourse(course)} /> {priceShort(course.price, course.platformFee)}{course.disabled && " · retired"}</p>
          <h1 className="mt-2 font-display text-2xl font-bold text-navy-900 sm:text-3xl">{course.title}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {!free && <Link href={`/admin/payments?course=${course.id}`} className="btn-secondary py-2.5 text-sm">Payments for this course</Link>}
          <Link href={`/admin/progress?course=${course.id}`} className="btn-secondary py-2.5 text-sm">Lesson progress</Link>
          <Link href={`/admin/courses/${course.id}`} className="btn-secondary py-2.5 text-sm">Edit course</Link>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Enrolled" value={enrolled.length} sub={`${learners.length - enrolled.length} waiting to join`} />
        <Kpi label="Completed" value={completed} sub={enrolled.length ? `${Math.round((completed / enrolled.length) * 100)}% of enrolled` : "Nobody enrolled yet"} />
        <Kpi label="Collected" value={free ? "Free" : formatINR(s.collected)} sub={free ? "No fee for this course" : `${s.paidCount} paid${s.waivedCount ? ` · ${s.waivedCount} waived` : ""}`} />
        <Kpi label="Pending dues" value={free ? "—" : formatINR(s.pendingDue)} sub={free ? "" : `${s.pendingCount} learner${s.pendingCount === 1 ? "" : "s"}${s.checkoutCount ? ` · ${s.checkoutCount} checkout not finished` : ""}`} />
      </div>

      <div className="mt-6">
        <FilterPills options={VIEWS.filter((v) => !free || v.id !== "due").map((v) => ({ id: v.id, label: v.label, count: learners.filter((l) => match(l, v.id)).length }))} active={view}
          href={(id) => (id === "all" ? `/admin/reports/courses/${course.id}` : `/admin/reports/courses/${course.id}?view=${id}`)} />
      </div>

      <div className="card mt-3 overflow-hidden">
        {shown.length === 0 ? (
          <EmptyState title="No learners here yet" text={view === "all" ? "Learners appear here when they enrol in or ask for this course." : "Try another view."} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <caption className="sr-only">Learners in {course.title}</caption>
              <thead className="bg-slate-50 text-xs tracking-wide text-slate-500 uppercase">
                <tr>
                  <th scope="col" className="py-3 pr-4 pl-5">Learner</th>
                  <th scope="col" className="px-4 py-3">Status</th>
                  <th scope="col" className="px-4 py-3">Lessons</th>
                  {!free && <th scope="col" className="px-4 py-3">Fee</th>}
                  <th scope="col" className="px-4 py-3">Last active</th>
                  <th scope="col" className="px-5 py-3"><span className="sr-only">Open</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {shown.map((l) => {
                  const p = l.lessonsTotal ? Math.round((l.lessonsDone / l.lessonsTotal) * 100) : 0;
                  const pay = l.payment;
                  return (
                    <tr key={l.userId} className="align-top hover:bg-slate-50/70">
                      <td className="max-w-[280px] py-3 pr-4 pl-5">
                        <Link href={`/admin/users/${l.userId}`} className="block truncate font-semibold text-navy-900 hover:text-brand-ink">{l.name}</Link>
                        <span className="block truncate text-xs text-slate-500">{l.email}</span>
                        {l.place && <span className="block truncate text-xs text-slate-400">{l.place}</span>}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ${l.enrolled ? "bg-sky-50 text-sky-800 ring-sky-200" : "bg-orange-50 text-orange-800 ring-orange-200"}`}>{l.enrolled ? "Enrolled" : "Waiting to join"}</span>
                        <span className="mt-1 block text-xs text-slate-500">since {fmtDay(l.joinedAt)}</span>
                      </td>
                      <td className="px-4 py-3">
                        {l.enrolled ? (
                          <>
                            <span className="text-xs text-slate-600 tabular-nums">{l.completed ? "Completed" : `${l.lessonsDone} of ${l.lessonsTotal}`} · {p}%</span>
                            <span className="mt-1 block h-1.5 w-28 overflow-hidden rounded-full bg-slate-100" aria-hidden="true"><span className={`block h-full rounded-full ${l.completed ? "bg-emerald-600" : "bg-sky-600"}`} style={{ width: `${p}%` }} /></span>
                          </>
                        ) : <span className="text-xs text-slate-400">Not started</span>}
                      </td>
                      {!free && (
                        <td className="px-4 py-3">
                          {pay ? (
                            <>
                              <PayStatus status={pay.status} />
                              <span className="mt-1 block text-xs text-slate-600 tabular-nums">
                                {pay.status === "paid" ? `${pay.paid ? formatINR(pay.paid) : "Amount not recorded"} · ${fmtDay(pay.date)}` : pay.status === "pending" ? `${formatINR(pay.due)} to collect` : "Not charged"}
                              </span>
                              {pay.status === "paid" && pay.method && <span className="block text-[11px] text-slate-500">{METHOD_LABEL[pay.method]}</span>}
                              {pay.checkoutStarted && pay.status === "pending" && <span className="block text-[11px] font-medium text-orange-700">Checkout not finished</span>}
                            </>
                          ) : <span className="text-xs text-slate-400">—</span>}
                        </td>
                      )}
                      <td className="px-4 py-3 text-xs whitespace-nowrap text-slate-500">{l.lastActive ? fmtDay(l.lastActive) : "—"}</td>
                      <td className="px-5 py-3 text-right"><Link href={`/admin/users/${l.userId}`} className="rounded-md px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-brand-ink hover:bg-sky-50">Open →</Link></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}

export default function AdminCourseReportDetail({ params, searchParams }: PageProps<"/admin/reports/courses/[courseId]">) {
  return <Suspense fallback={adminSkeleton}><CourseDetail params={params} searchParams={searchParams} /></Suspense>;
}
