import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { IconDownload } from "@/components/Icons";
import { COURSE_SORTS, courseReport, ledgerRows, sortCourseRows, type CourseReportRow, type CourseSort } from "@/lib/adminReports";
import { formatINR, priceShort } from "@/lib/catalog";
import { getCatalog } from "@/lib/catalogStore";
import { requireAdmin } from "@/lib/dal";
import { listPaymentOrders } from "@/lib/onlinePayments";
import { SEGMENTS, SEGMENT_META, isSegment, type Segment } from "@/lib/segments";
import { listUsers } from "@/lib/users";
import { AccessDenied, AdminTitle, EmptyState, SegmentBadge, adminSkeleton, one } from "../../ui";
import { CategoryBars, Kpi, SortTh } from "../parts";

const pct = (n: number, d: number) => (d ? Math.round((n / d) * 100) : 0);

function Completion({ r }: { r: CourseReportRow }) {
  if (!r.enrolled) return <span className="text-slate-400">—</span>;
  const p = pct(r.completed, r.enrolled);
  return (
    <span className="inline-flex min-w-28 flex-col items-end gap-1">
      <span className="tabular-nums"><span className="font-semibold text-navy-900">{r.completed}</span> <span className="text-slate-500">of {r.enrolled} · {p}%</span></span>
      <span className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-100" aria-hidden="true"><span className="block h-full rounded-full bg-emerald-600" style={{ width: `${p}%` }} /></span>
    </span>
  );
}

async function CourseReport({ searchParams }: { searchParams: PageProps<"/admin/reports/courses">["searchParams"] }) {
  if (!(await requireAdmin("/admin/reports/courses"))) return <AccessDenied />;
  await connection();
  const [sp, users, catalog, orders] = await Promise.all([searchParams, listUsers(), getCatalog(), listPaymentOrders()]);
  const segParam = one(sp.segment);
  const segment: Segment | "all" = isSegment(segParam) ? segParam : "all";
  const sortParam = one(sp.sort);
  const sort: CourseSort = (COURSE_SORTS as readonly string[]).includes(sortParam ?? "") ? (sortParam as CourseSort) : "collected";
  const dir = one(sp.dir) === "asc" ? "asc" : "desc";

  const ledger = ledgerRows(users, catalog, orders);
  const all = courseReport(users, catalog, ledger);
  const rows = sortCourseRows(all.filter((r) => segment === "all" || r.segment === segment), sort, dir);
  const t = rows.reduce(
    (a, r) => ({ enrolled: a.enrolled + r.enrolled, requested: a.requested + r.requested, completed: a.completed + r.completed, paid: a.paid + r.paidCount, collected: a.collected + r.collected, pendingCount: a.pendingCount + r.pendingCount, pendingDue: a.pendingDue + r.pendingDue }),
    { enrolled: 0, requested: 0, completed: 0, paid: 0, collected: 0, pendingCount: 0, pendingDue: 0 },
  );
  const bars = [...rows].filter((r) => r.collected > 0).sort((a, b) => b.collected - a.collected);
  const top = bars.slice(0, 8);

  const qs = (patch: Record<string, string>) => {
    const p = new URLSearchParams({ ...(segment !== "all" ? { segment } : {}), ...(sort !== "collected" ? { sort } : {}), ...(dir !== "desc" ? { dir } : {}), ...patch });
    for (const [k, v] of [...p]) if (!v || v === "all" || (k === "sort" && v === "collected") || (k === "dir" && v === "desc")) p.delete(k);
    const s = p.toString();
    return s ? `/admin/reports/courses?${s}` : "/admin/reports/courses";
  };
  const sortHref = (col: string, d: "asc" | "desc") => qs({ sort: col, dir: d });
  const money = (n: number) => formatINR(Math.round(n * 100) / 100);

  return (
    <>
      <AdminTitle
        eyebrow="Reports"
        title="Course report"
        subtitle="Each course’s enrolments, fees and completions side by side. Fees include GST."
        action={<a href={`/admin/reports/courses/export${segment !== "all" ? `?segment=${segment}` : ""}`} className="btn-secondary py-2.5"><IconDownload className="h-4 w-4" /> Download CSV</a>}
      />

      <nav aria-label="Segments" className="mt-6 flex gap-2 overflow-x-auto pb-1">
        {(["all", ...SEGMENTS] as const).map((s) => {
          const active = segment === s;
          return (
            <Link key={s} href={qs({ segment: s })} aria-current={active ? "true" : undefined}
              className={`flex min-h-10 shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold ring-1 ${active ? "bg-navy-900 text-white ring-navy-900" : "bg-white text-slate-600 ring-slate-200 hover:text-navy-900"}`}>
              {s !== "all" && <span className={`h-2 w-2 rounded-full ${SEGMENT_META[s].dot}`} />}
              {s === "all" ? "All courses" : SEGMENT_META[s].label}
              <span className="opacity-60 tabular-nums">{s === "all" ? all.length : all.filter((r) => r.segment === s).length}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Enrolments" value={t.enrolled} sub={`${t.completed} completed (${pct(t.completed, t.enrolled)}%)`} />
        <Kpi label="Waiting to join" value={t.requested} sub="asked for a course, not enrolled yet" href="/admin/users?filter=requests" />
        <Kpi label="Collected" value={money(t.collected)} sub={`${t.paid} paid course fee${t.paid === 1 ? "" : "s"}`} href="/admin/payments?status=paid" />
        <Kpi label="Pending dues" value={money(t.pendingDue)} sub={`${t.pendingCount} learner${t.pendingCount === 1 ? "" : "s"} to call`} href="/admin/payments?status=pending" />
      </div>

      <section className="card mt-4 overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="font-display text-lg font-semibold text-navy-900">Fees collected by course</h2>
          <p className="text-xs text-slate-500">Highest first{bars.length > top.length ? ` · top ${top.length} of ${bars.length}; every course is in the table below` : ""}</p>
        </div>
        <CategoryBars
          caption="Fees collected by course, highest first"
          empty="No fees collected yet for these courses."
          data={top.map((r) => ({ key: r.course.id, label: r.course.title, href: `/admin/reports/courses/${r.course.id}`, value: r.collected, note: `${r.paidCount} paid` }))}
        />
      </section>

      <div className="card mt-6 overflow-hidden">
        {rows.length === 0 ? (
          <EmptyState title="No courses in this segment" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] text-left text-sm">
              <caption className="sr-only">Course report{segment !== "all" ? `, ${SEGMENT_META[segment].label}` : ""}</caption>
              <thead className="bg-slate-50 text-xs tracking-wide text-slate-500 uppercase">
                <tr>
                  <SortTh label="Course" col="title" sort={sort} dir={dir} href={sortHref} className="pl-5" />
                  <SortTh label="Enrolled" col="enrolled" sort={sort} dir={dir} href={sortHref} align="right" />
                  <th scope="col" className="px-4 py-3 text-right">Waiting</th>
                  <SortTh label="Completed" col="completion" sort={sort} dir={dir} href={sortHref} align="right" />
                  <th scope="col" className="px-4 py-3 text-right">Paid</th>
                  <SortTh label="Collected" col="collected" sort={sort} dir={dir} href={sortHref} align="right" />
                  <SortTh label="Pending dues" col="pending" sort={sort} dir={dir} href={sortHref} align="right" className="pr-5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((r) => {
                  const free = r.course.price === 0;
                  return (
                    <tr key={r.course.id} className="hover:bg-slate-50/70">
                      <td className="max-w-[340px] py-3 pr-4 pl-5">
                        <Link href={`/admin/reports/courses/${r.course.id}`} className="line-clamp-2 font-semibold text-navy-900 underline decoration-slate-300 underline-offset-2 hover:text-brand-ink hover:decoration-brand-ink">{r.course.title}</Link>
                        <span className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <SegmentBadge segment={r.segment} short /> {priceShort(r.course.price, r.course.platformFee)}
                          {r.course.disabled && <span className="rounded bg-slate-100 px-1.5 py-0.5 font-semibold text-slate-600">Retired</span>}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-navy-900 tabular-nums">{r.enrolled}</td>
                      <td className="px-4 py-3 text-right tabular-nums">{r.requested ? <span className="font-semibold text-orange-700">{r.requested}</span> : <span className="text-slate-400">0</span>}</td>
                      <td className="px-4 py-3 text-right"><Completion r={r} /></td>
                      <td className="px-4 py-3 text-right tabular-nums">{free ? <span className="text-slate-400">Free</span> : r.paidCount}</td>
                      <td className="px-4 py-3 text-right font-semibold text-navy-900 tabular-nums">{free ? <span className="font-normal text-slate-400">—</span> : money(r.collected)}</td>
                      <td className="py-3 pr-5 pl-4 text-right tabular-nums">
                        {free || !r.pendingCount ? <span className="text-slate-400">—</span> : (
                          <Link href={`/admin/payments?status=pending&course=${r.course.id}`} className="font-semibold text-amber-900 hover:underline">
                            {money(r.pendingDue)}<span className="block text-[11px] font-normal text-slate-500">{r.pendingCount} learner{r.pendingCount === 1 ? "" : "s"}{r.checkoutCount ? ` · ${r.checkoutCount} checkout` : ""}</span>
                          </Link>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot className="border-t-2 border-slate-200 bg-slate-50/70 font-semibold text-navy-900">
                <tr>
                  <th scope="row" className="py-3 pr-4 pl-5 text-left">Total · {rows.length} course{rows.length === 1 ? "" : "s"}</th>
                  <td className="px-4 py-3 text-right tabular-nums">{t.enrolled}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{t.requested}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{t.completed} · {pct(t.completed, t.enrolled)}%</td>
                  <td className="px-4 py-3 text-right tabular-nums">{t.paid}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{money(t.collected)}</td>
                  <td className="py-3 pr-5 pl-4 text-right tabular-nums text-amber-900">{money(t.pendingDue)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
    </>
  );
}

export default function AdminCourseReportPage({ searchParams }: PageProps<"/admin/reports/courses">) {
  return <Suspense fallback={adminSkeleton}><CourseReport searchParams={searchParams} /></Suspense>;
}
