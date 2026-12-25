import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { IconDownload, IconSearch } from "@/components/Icons";
import {
  LEDGER_STATUSES, LEDGER_STATUS_LABEL, METHOD_LABEL, PERIODS, PERIOD_LABEL, ledgerQuery, ledgerRows, ledgerSummary, monthLabel, monthlyCollected,
  readLedgerFilters, scopeRows, sortRows, statusMatch, type LedgerFilters, type LedgerRow,
} from "@/lib/adminReports";
import { formatINR } from "@/lib/catalog";
import { getCatalog } from "@/lib/catalogStore";
import { requireAdmin } from "@/lib/dal";
import { listPaymentOrders } from "@/lib/onlinePayments";
import { listUsers } from "@/lib/users";
import { requestTime } from "../enquiries/format";
import { MonthColumns, Kpi, PayStatus, SERIES, SortTh, SplitBar, fmtDay, selectCls } from "../reports/parts";
import { AccessDenied, AdminTitle, EmptyState, FilterPills, Pagination, SegmentBadge, adminSkeleton, paginate } from "../ui";

export const metadata: Metadata = { title: "Payments | Admin" };

const RECORDED = "#ea580c";
const href = (f: LedgerFilters, patch: Partial<LedgerFilters> = {}) => {
  const qs = ledgerQuery(f, patch);
  return qs ? `/admin/payments?${qs}` : "/admin/payments";
};

function Amount({ r }: { r: LedgerRow }) {
  if (r.status === "paid") return <><span className="font-semibold text-navy-900">{r.paid ? formatINR(r.paid) : "—"}</span>{!r.paid && <span className="block text-[11px] text-slate-500">amount not recorded</span>}</>;
  if (r.status === "waived") return <><span className="text-slate-500 line-through decoration-slate-300">{formatINR(r.due)}</span><span className="block text-[11px] text-slate-500">not charged</span></>;
  return <><span className="font-semibold text-amber-900">{formatINR(r.due)}</span><span className="block text-[11px] text-slate-500">to collect</span></>;
}

function How({ r }: { r: LedgerRow }) {
  if (r.status === "pending") {
    return r.checkoutStarted
      ? <span className="text-xs font-medium text-orange-700">Checkout not finished<span className="block font-normal text-slate-500">opened {fmtDay(r.checkoutStarted)}</span></span>
      : <span className="text-xs text-slate-500">{r.enrolled ? "Enrolled · pay after a call" : "Asked to join"}</span>;
  }
  if (r.status === "waived") return <span className="text-xs text-slate-500">Fee waived by our team</span>;
  return (
    <span className="text-xs text-slate-600">
      {r.method ? METHOD_LABEL[r.method] : "—"}
      {r.reference && <span className="block max-w-[180px] truncate font-mono text-[11px] text-slate-500" title={r.reference}>{r.reference}</span>}
    </span>
  );
}

async function Payments({ searchParams }: { searchParams: PageProps<"/admin/payments">["searchParams"] }) {
  if (!(await requireAdmin("/admin/payments"))) return <AccessDenied />;
  await connection();
  const [sp, users, catalog, orders] = await Promise.all([searchParams, listUsers(), getCatalog(), listPaymentOrders()]);
  const f = readLedgerFilters((k) => (typeof sp[k] === "string" ? (sp[k] as string) : null));
  const now = requestTime();
  const all = ledgerRows(users, catalog, orders);
  const scoped = scopeRows(all, f, now);
  const s = ledgerSummary(scoped);
  const shown = sortRows(scoped.filter((r) => statusMatch(r, f.status)), f);
  const page = paginate(shown, sp.page, 25);
  const shownTotals = ledgerSummary(shown);
  const chartRows = scopeRows(all, { ...f, period: "all" }, now);
  const months = monthlyCollected(chartRows, now).map((m) => ({ ...m, label: monthLabel(m.month), long: monthLabel(m.month, "long") }));
  const paidCourses = catalog.courses.filter((c) => c.price > 0 || all.some((r) => r.courseId === c.id));
  const exportQs = ledgerQuery(f);
  const filtered = f.period !== "all" || f.course || f.method || f.q;
  const sortHref = (col: string, dir: "asc" | "desc") => href(f, { sort: col as LedgerFilters["sort"], dir });

  return (
    <>
      <AdminTitle
        eyebrow="Reports"
        title="Payments"
        subtitle="Every course fee in one list: paid, still due and waived. Amounts include GST; dates are in IST."
        action={<a href={`/admin/payments/export${exportQs ? `?${exportQs}` : ""}`} className="btn-secondary py-2.5"><IconDownload className="h-4 w-4" /> Download CSV</a>}
      />

      {/* Filters: one row above everything they affect */}
      <form className="card mt-6 flex flex-wrap items-end gap-3 p-4" role="search" aria-label="Filter payments">
        {f.status !== "all" && <input type="hidden" name="status" value={f.status} />}
        <label className="flex flex-col text-xs font-semibold text-slate-600">Period
          <select name="period" defaultValue={f.period} className={`${selectCls} mt-1`}>{PERIODS.map((p) => <option key={p} value={p}>{PERIOD_LABEL[p]}</option>)}</select>
        </label>
        <label className="flex min-w-0 flex-col text-xs font-semibold text-slate-600">Course
          <select name="course" defaultValue={f.course} className={`${selectCls} mt-1 max-w-72`}>
            <option value="">All courses</option>
            {paidCourses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
        </label>
        <label className="flex flex-col text-xs font-semibold text-slate-600">Paid by
          <select name="method" defaultValue={f.method} className={`${selectCls} mt-1`}>
            <option value="">Any method</option><option value="online">Online (gateway)</option><option value="recorded">Recorded by our team</option>
          </select>
        </label>
        <label className="flex min-w-48 flex-1 flex-col text-xs font-semibold text-slate-600">Search
          <span className="relative mt-1">
            <IconSearch className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input name="q" defaultValue={f.q} placeholder="Name, email, reference, order ID, promo" className={`${selectCls} w-full pl-9`} />
          </span>
        </label>
        <button className="btn-primary min-h-10 py-2">Apply</button>
        {filtered && <Link href={href({ ...f, period: "all", course: "", method: "", q: "" })} className="inline-flex min-h-10 items-center px-2 text-sm font-semibold text-brand-ink hover:underline">Clear filters</Link>}
      </form>

      {/* Key figures for the chosen filters; each opens its records */}
      <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Collected" value={formatINR(s.collected)} sub={`${s.paidCount} paid course fee${s.paidCount === 1 ? "" : "s"}`} href={href(f, { status: "paid" })} active={f.status === "paid"} />
        <Kpi label="Pending dues" value={formatINR(s.pendingDue)} sub={<>{s.pendingCount} learner{s.pendingCount === 1 ? "" : "s"} to call{s.checkoutCount ? <> · <span className="font-semibold text-orange-700">{s.checkoutCount} checkout{s.checkoutCount === 1 ? "" : "s"} not finished</span></> : null}</>} href={href(f, { status: "pending" })} active={f.status === "pending"} />
        <Kpi label="Fees waived" value={s.waivedCount} sub={s.waivedCount ? `${formatINR(s.waivedValue)} not charged` : "None waived"} href={href(f, { status: "waived" })} active={f.status === "waived"} />
        <Kpi label="How it was paid" value={formatINR(s.online)} sub={<>online ({s.onlineCount}) · {formatINR(s.recorded)} recorded by team ({s.recordedCount})</>}>
          <SplitBar parts={[{ value: s.online, color: SERIES, label: "Online" }, { value: s.recorded, color: RECORDED, label: "Recorded by team" }]} />
          {s.online + s.recorded > 0 && (
            <p className="mt-2 flex gap-3 text-[11px] text-slate-500">
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full" style={{ background: SERIES }} /> Online</span>
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full" style={{ background: RECORDED }} /> Recorded by team</span>
            </p>
          )}
        </Kpi>
      </div>

      <section className="card mt-4 overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="font-display text-lg font-semibold text-navy-900">Fees collected by month</h2>
          <p className="text-xs text-slate-500">Last 12 months{f.course || f.method || f.q ? ", for the chosen course, method or search" : ""} · hover or tab to a month for its total</p>
        </div>
        <MonthColumns data={months} caption="Fees collected by month, last 12 months" />
      </section>

      <div className="mt-6">
        <FilterPills
          options={LEDGER_STATUSES.map((st) => ({ id: st, label: LEDGER_STATUS_LABEL[st], count: scoped.filter((r) => statusMatch(r, st)).length }))}
          active={f.status}
          href={(st) => href(f, { status: st })}
        />
      </div>

      <div className="card mt-3 overflow-hidden">
        {shown.length === 0 ? (
          <EmptyState title="No payment records match" text={filtered || f.status !== "all" ? "Try a different period, course or status." : "Payment records appear here once learners enrol in paid courses."} />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[960px] text-left text-sm">
                <caption className="sr-only">Payment records, {LEDGER_STATUS_LABEL[f.status].toLowerCase()}</caption>
                <thead className="sticky top-0 bg-slate-50 text-xs tracking-wide text-slate-500 uppercase">
                  <tr>
                    <SortTh label="Date" col="date" sort={f.sort} dir={f.dir} href={sortHref} className="pl-5" />
                    <SortTh label="Learner" col="learner" sort={f.sort} dir={f.dir} href={sortHref} />
                    <SortTh label="Course" col="course" sort={f.sort} dir={f.dir} href={sortHref} />
                    <SortTh label="Amount" col="amount" sort={f.sort} dir={f.dir} href={sortHref} align="right" />
                    <th scope="col" className="px-4 py-3">Status</th>
                    <th scope="col" className="px-4 py-3">Method / reference</th>
                    <th scope="col" className="px-5 py-3"><span className="sr-only">Open</span></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {page.items.map((r) => (
                    <tr key={r.key} className="align-top hover:bg-slate-50/70">
                      <td className="py-3 pr-4 pl-5 whitespace-nowrap text-slate-600 tabular-nums">{fmtDay(r.date)}</td>
                      <td className="max-w-[240px] px-4 py-3">
                        <Link href={`/admin/users/${r.userId}`} className="block truncate font-semibold text-navy-900 hover:text-brand-ink">{r.name}</Link>
                        <span className="block truncate text-xs text-slate-500">{r.email}</span>
                        {r.place && <span className="block truncate text-xs text-slate-400">{r.place}</span>}
                      </td>
                      <td className="max-w-[260px] px-4 py-3">
                        <Link href={`/admin/reports/courses/${r.courseId}`} className="line-clamp-2 font-medium text-navy-900 hover:text-brand-ink">{r.courseTitle}</Link>
                        <span className="mt-1 flex flex-wrap items-center gap-1.5">
                          <SegmentBadge segment={r.segment} short />
                          {r.promo && <span className="rounded bg-violet-50 px-1.5 py-0.5 text-[11px] font-semibold text-violet-700 ring-1 ring-violet-100">{r.promo}</span>}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap tabular-nums"><Amount r={r} /></td>
                      <td className="px-4 py-3"><PayStatus status={r.status} /></td>
                      <td className="px-4 py-3"><How r={r} /></td>
                      <td className="px-5 py-3 text-right"><Link href={`/admin/users/${r.userId}`} className="rounded-md px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-brand-ink hover:bg-sky-50">Open →</Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-1 border-t border-slate-100 bg-slate-50/60 px-5 py-3 text-sm text-slate-600">
              <span><span className="font-semibold text-navy-900 tabular-nums">{shown.length}</span> record{shown.length === 1 ? "" : "s"}</span>
              {shownTotals.paidCount > 0 && <span>Paid <span className="font-semibold text-emerald-800 tabular-nums">{formatINR(shownTotals.collected)}</span></span>}
              {shownTotals.pendingCount > 0 && <span>Due <span className="font-semibold text-amber-900 tabular-nums">{formatINR(shownTotals.pendingDue)}</span></span>}
              {shownTotals.waivedCount > 0 && <span>Waived <span className="font-semibold text-navy-900 tabular-nums">{shownTotals.waivedCount}</span></span>}
            </div>
          </>
        )}
        <Pagination p={page} base={href(f)} noun="records" />
      </div>
    </>
  );
}

export default function AdminPaymentsPage({ searchParams }: PageProps<"/admin/payments">) {
  return <Suspense fallback={adminSkeleton}><Payments searchParams={searchParams} /></Suspense>;
}
