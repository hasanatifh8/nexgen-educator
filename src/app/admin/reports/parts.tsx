import Link from "next/link";
import type { ReactNode } from "react";
import { IconCheck, IconClock, IconTag } from "@/components/Icons";
import { formatINR } from "@/lib/catalog";
import type { PaymentStatus } from "@/lib/users";

/**
 * Building blocks for the admin reports (payments ledger, course report). Server components only: hover and
 * keyboard focus show each bar's details with CSS, and every value a tooltip shows is also in a table.
 */

/** The single series colour for report charts (validated: 3:1+ on white, inside the lightness band). */
export const SERIES = "#0670ab";

const STATUS: Record<PaymentStatus, { label: string; cls: string; Icon: typeof IconCheck }> = {
  paid: { label: "Paid", cls: "bg-emerald-50 text-emerald-800 ring-emerald-200", Icon: IconCheck },
  pending: { label: "Due", cls: "bg-amber-50 text-amber-900 ring-amber-200", Icon: IconClock },
  waived: { label: "Waived", cls: "bg-slate-100 text-slate-700 ring-slate-200", Icon: IconTag },
};

/** Payment status as icon + word, never colour alone. */
export function PayStatus({ status }: { status: PaymentStatus }) {
  const s = STATUS[status];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold whitespace-nowrap ring-1 ${s.cls}`}>
      <s.Icon className="h-3.5 w-3.5" /> {s.label}
    </span>
  );
}

/** A column header that sorts the table by its column; aria-sort says the current order. */
export function SortTh({ label, col, sort, dir, href, align = "left", className = "" }: {
  label: string; col: string; sort: string; dir: "asc" | "desc"; href: (col: string, dir: "asc" | "desc") => string; align?: "left" | "right"; className?: string;
}) {
  const active = sort === col;
  const next = active && dir === "desc" ? "asc" : "desc";
  return (
    <th scope="col" aria-sort={active ? (dir === "asc" ? "ascending" : "descending") : "none"} className={`px-4 py-3 ${align === "right" ? "text-right" : ""} ${className}`}>
      <Link href={href(col, next)} className={`inline-flex min-h-8 items-center gap-1 rounded hover:text-navy-900 ${active ? "text-navy-900" : ""}`}>
        {label}
        <span aria-hidden="true" className={active ? "" : "opacity-30"}>{active && dir === "asc" ? "↑" : "↓"}</span>
      </Link>
    </th>
  );
}

/** A key figure, optionally a link that filters the page (aria-current when it is the active filter). */
export function Kpi({ label, value, sub, href, active, children }: { label: string; value: ReactNode; sub?: ReactNode; href?: string; active?: boolean; children?: ReactNode }) {
  const body = (
    <>
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-1 font-display text-2xl font-bold text-navy-900 tabular-nums sm:text-3xl">{value}</p>
      {sub && <p className="mt-1 text-xs text-slate-500">{sub}</p>}
      {children}
    </>
  );
  const cls = `card block p-5 ${active ? "ring-2 ring-navy-900" : ""}`;
  return href ? <Link href={href} aria-current={active ? "true" : undefined} className={`${cls} card-hover`}>{body}</Link> : <div className={cls}>{body}</div>;
}

/** The axis top: the next round number at or above n (1, 2, 2.5 or 5 × a power of ten). */
function niceCeil(n: number) {
  const p = 10 ** Math.floor(Math.log10(n));
  return ([1, 2, 2.5, 5, 10].find((m) => m * p >= n) ?? 10) * p;
}

/** Months as columns: one series, 4px rounded tops, value on hover/focus, the latest month labelled. */
export function MonthColumns({ data, caption }: { data: { month: string; label: string; long: string; amount: number; count: number }[]; caption: string }) {
  const max = niceCeil(Math.max(1, ...data.map((d) => d.amount)));
  const total = data.reduce((s, d) => s + d.amount, 0);
  const ticks = [0.5, 1].map((f) => ({ f, v: max * f }));
  return (
    <figure className="px-5 pt-4 pb-5">
      <figcaption className="sr-only">{caption}</figcaption>
      {total === 0 ? (
        <p className="py-12 text-center text-sm text-slate-500">No fees collected in these 12 months{" "}for the chosen filters.</p>
      ) : (
        <div className="grid grid-cols-[auto_1fr] gap-x-3">
          <div className="relative h-48 w-16 text-right text-[11px] text-slate-400 tabular-nums" aria-hidden="true">
            {ticks.map((t) => <span key={t.f} className="absolute right-0 -translate-y-1/2" style={{ bottom: `${t.f * 100}%` }}>{formatINR(Math.round(t.v))}</span>)}
            <span className="absolute right-0 bottom-0 translate-y-1/2">₹0</span>
          </div>
          <div className="relative h-48">
            {ticks.map((t) => <div key={t.f} className="absolute inset-x-0 border-t border-slate-100" style={{ bottom: `${t.f * 100}%` }} aria-hidden="true" />)}
            <ol className="relative flex h-full items-end gap-1 border-b border-slate-200" aria-label={caption}>
              {data.map((d, i) => {
                const last = i === data.length - 1;
                return (
                  <li key={d.month} tabIndex={0} aria-label={`${d.long}: ${formatINR(d.amount)} from ${d.count} payment${d.count === 1 ? "" : "s"}`}
                    className="group relative flex h-full flex-1 items-end justify-center rounded-t outline-none focus-visible:ring-2 focus-visible:ring-brand">
                    {last && d.amount > 0 && <span className="absolute right-0 text-[11px] font-semibold whitespace-nowrap text-navy-900 tabular-nums" style={{ bottom: `calc(${(d.amount / max) * 100}% + 4px)` }}>{formatINR(Math.round(d.amount))}</span>}
                    <span className="w-full max-w-6 rounded-t-[4px] transition-opacity group-hover:opacity-80" style={{ height: `${(d.amount / max) * 100}%`, minHeight: d.amount ? 3 : 0, background: SERIES }} />
                    <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden -translate-x-1/2 rounded-lg bg-navy-900 px-2.5 py-1.5 text-[11px] whitespace-nowrap text-white shadow-lg group-hover:block group-focus-visible:block">
                      <span className="block font-semibold">{d.long}</span>
                      {formatINR(d.amount)} · {d.count} payment{d.count === 1 ? "" : "s"}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
          <span />
          <div className="mt-1.5 flex gap-1 text-[11px] text-slate-400" aria-hidden="true">
            {data.map((d, i) => <span key={d.month} className={`flex-1 text-center ${i % 2 && data.length > 8 ? "max-sm:invisible" : ""}`}>{d.label}</span>)}
          </div>
        </div>
      )}
      <details className="mt-4 text-sm">
        <summary className="inline-flex min-h-8 cursor-pointer items-center font-semibold text-brand-ink">Show as a table</summary>
        <table className="mt-2 w-full max-w-md text-left text-sm">
          <thead className="text-xs text-slate-500"><tr><th className="py-1.5">Month</th><th className="py-1.5 text-right">Payments</th><th className="py-1.5 text-right">Collected</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {[...data].reverse().map((d) => <tr key={d.month}><td className="py-1.5">{d.long}</td><td className="py-1.5 text-right tabular-nums">{d.count}</td><td className="py-1.5 text-right font-semibold tabular-nums">{formatINR(d.amount)}</td></tr>)}
          </tbody>
        </table>
      </details>
    </figure>
  );
}

/** Categories as horizontal bars, sorted largest first, each value written at the bar's end. */
export function CategoryBars({ data, caption, empty }: { data: { key: string; label: string; href: string; value: number; note: string }[]; caption: string; empty: string }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  if (!data.length) return <p className="px-5 py-12 text-center text-sm text-slate-500">{empty}</p>;
  return (
    <figure className="px-5 py-4">
      <figcaption className="sr-only">{caption}</figcaption>
      <ol className="space-y-3" aria-label={caption}>
        {data.map((d) => (
          <li key={d.key} className="grid grid-cols-1 gap-1 sm:grid-cols-[minmax(0,14rem)_1fr] sm:items-center sm:gap-4">
            <Link href={d.href} className="truncate text-sm font-medium text-navy-900 hover:text-brand-ink" title={d.label}>{d.label}</Link>
            <div tabIndex={0} aria-label={`${d.label}: ${formatINR(d.value)}, ${d.note}`} className="group relative flex items-center gap-2 rounded outline-none focus-visible:ring-2 focus-visible:ring-brand">
              <span className="h-4 rounded-r-[4px] transition-opacity group-hover:opacity-80" style={{ width: `${Math.max(1, (d.value / max) * 100)}%`, background: SERIES }} />
              <span className="shrink-0 text-sm font-semibold text-navy-900 tabular-nums">{formatINR(Math.round(d.value))}</span>
              <span className="pointer-events-none absolute bottom-full left-0 z-10 mb-1.5 hidden rounded-lg bg-navy-900 px-2.5 py-1.5 text-[11px] whitespace-nowrap text-white shadow-lg group-hover:block group-focus-visible:block">
                {formatINR(d.value)} · {d.note}
              </span>
            </div>
          </li>
        ))}
      </ol>
    </figure>
  );
}

/** A thin share-of-whole bar (8px, rounded ends, no text): the labels sit beside it. */
export function SplitBar({ parts }: { parts: { value: number; color: string; label: string }[] }) {
  const total = parts.reduce((s, p) => s + p.value, 0);
  if (!total) return null;
  return (
    <div className="mt-3 flex h-2 gap-0.5 overflow-hidden rounded-full" role="img" aria-label={parts.map((p) => `${p.label} ${Math.round((p.value / total) * 100)}%`).join(", ")}>
      {parts.filter((p) => p.value > 0).map((p) => <span key={p.label} className="h-full first:rounded-l-full last:rounded-r-full" style={{ width: `${(p.value / total) * 100}%`, background: p.color }} />)}
    </div>
  );
}

export const fmtDay = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric" });

export const selectCls = "min-h-10 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-navy-900 outline-none focus:border-brand focus:ring-4 focus:ring-sky-100";
