import Link from "next/link";
import type { ComponentType, ReactNode } from "react";
import { IconArrowRight, IconCheck, IconLock } from "@/components/Icons";
import { SEGMENT_META, type Segment } from "@/lib/segments";

export function AccessDenied() {
  return (
    <div className="card p-10 text-center">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-red-50 text-red-500"><IconLock className="h-7 w-7" /></span>
      <h1 className="mt-5 font-display text-2xl font-bold text-navy-900">Admins only</h1>
      <p className="mt-2 text-slate-600">Your account doesn’t have access to the admin portal.</p>
      <Link href="/" className="btn-secondary mt-6">Back to home</Link>
    </div>
  );
}

export function AdminTitle({ title, subtitle, action, eyebrow }: { title: string; subtitle?: string; action?: ReactNode; eyebrow?: string }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && <p className="text-xs font-bold tracking-[0.15em] text-accent-strong uppercase">{eyebrow}</p>}
        <h1 className="font-display text-3xl font-bold tracking-tight text-navy-900">{title}</h1>
        {subtitle && <p className="mt-1 max-w-3xl text-slate-600">{subtitle}</p>}
      </div>
      {action && <div className="flex shrink-0 flex-wrap gap-2">{action}</div>}
    </div>
  );
}

export function Flash({ saved, deleted, error }: { saved?: string; deleted?: boolean; error?: string }) {
  if (error) return <p role="alert" className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700 ring-1 ring-red-200">{error}</p>;
  if (!saved && !deleted) return null;
  return (
    <p role="status" className="mt-6 flex items-center gap-2 rounded-lg bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 ring-1 ring-emerald-200">
      <IconCheck className="h-4 w-4" /> {saved ? `Saved “${saved}”. Changes are live.` : "Deleted."}
    </p>
  );
}

export const adminSkeleton = (
  <div className="space-y-4" aria-busy="true" aria-label="Loading">
    <div className="h-10 w-64 animate-pulse rounded-lg bg-white ring-1 ring-slate-200" />
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {[0, 1, 2, 3].map((i) => <div key={i} className="h-28 animate-pulse rounded-2xl bg-white ring-1 ring-slate-200" />)}
    </div>
    <div className="h-80 animate-pulse rounded-2xl bg-white ring-1 ring-slate-200" />
  </div>
);

export const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);

/* ---------- Pagination (URL-driven, works without JavaScript) ---------- */

export const PAGE_SIZE = 20;

export type Page<T> = { items: T[]; page: number; pages: number; total: number; from: number; to: number };

/** Slices a list for `?page=`; out-of-range pages snap to the nearest real one. */
export function paginate<T>(items: T[], pageParam: string | string[] | undefined, size = PAGE_SIZE): Page<T> {
  const pages = Math.max(1, Math.ceil(items.length / size));
  const asked = Number.parseInt(one(pageParam) ?? "1", 10);
  const page = Math.min(pages, Math.max(1, Number.isFinite(asked) ? asked : 1));
  const start = (page - 1) * size;
  return { items: items.slice(start, start + size), page, pages, total: items.length, from: items.length ? start + 1 : 0, to: Math.min(start + size, items.length) };
}

/** Page numbers with gaps: 1 … 4 5 [6] 7 8 … 20 */
function pageList(page: number, pages: number): (number | "gap")[] {
  const keep = new Set([1, pages, page - 1, page, page + 1].filter((n) => n >= 1 && n <= pages));
  if (page <= 3) [2, 3, 4].forEach((n) => n <= pages && keep.add(n));
  if (page >= pages - 2) [pages - 1, pages - 2, pages - 3].forEach((n) => n >= 1 && keep.add(n));
  const sorted = [...keep].sort((a, b) => a - b);
  const out: (number | "gap")[] = [];
  sorted.forEach((n, i) => {
    if (i > 0 && n - sorted[i - 1] > 1) out.push("gap");
    out.push(n);
  });
  return out;
}

/**
 * "Showing 21–40 of 132" with page links. `base` is the current list URL (with its filters, without `page`).
 */
export function Pagination({ p, base, noun = "results" }: { p: Page<unknown>; base: string; noun?: string }) {
  if (p.total === 0) return null;
  const href = (n: number) => {
    const [path, query = ""] = base.split("?");
    const qs = new URLSearchParams(query);
    if (n > 1) qs.set("page", String(n));
    else qs.delete("page");
    const s = qs.toString();
    return s ? `${path}?${s}` : path;
  };
  const btn = "grid h-9 min-w-9 place-items-center rounded-lg px-2.5 text-sm font-semibold transition-colors";
  return (
    <nav aria-label="Pages" className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row">
      <p className="text-sm text-slate-500">
        Showing <span className="font-semibold text-navy-900">{p.from}–{p.to}</span> of <span className="font-semibold text-navy-900">{p.total}</span> {noun}
      </p>
      {p.pages > 1 && (
        <div className="flex items-center gap-1">
          {p.page > 1 ? <Link href={href(p.page - 1)} className={`${btn} text-slate-600 hover:bg-slate-100`} aria-label="Previous page">‹ Prev</Link> : <span className={`${btn} text-slate-300`}>‹ Prev</span>}
          {pageList(p.page, p.pages).map((n, i) =>
            n === "gap" ? (
              <span key={`g${i}`} className="px-1 text-slate-400">…</span>
            ) : (
              <Link key={n} href={href(n)} aria-current={n === p.page ? "page" : undefined}
                className={`${btn} ${n === p.page ? "bg-navy-900 text-white" : "text-slate-600 hover:bg-slate-100"}`}>{n}</Link>
            ),
          )}
          {p.page < p.pages ? <Link href={href(p.page + 1)} className={`${btn} text-slate-600 hover:bg-slate-100`} aria-label="Next page">Next ›</Link> : <span className={`${btn} text-slate-300`}>Next ›</span>}
        </div>
      )}
    </nav>
  );
}

/* ---------- Small visual building blocks ---------- */

export function SegmentBadge({ segment, short = false }: { segment: Segment; short?: boolean }) {
  const m = SEGMENT_META[segment];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-bold whitespace-nowrap ring-1 ${m.badge}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${m.dot}`} /> {short ? m.short : m.label}
    </span>
  );
}

/** A tiny trend line; `values` oldest → newest. */
export function Sparkline({ values, stroke = "#0ea5e9", className = "h-10 w-full" }: { values: number[]; stroke?: string; className?: string }) {
  if (values.length < 2) return null;
  const max = Math.max(1, ...values);
  const pts = values.map((v, i) => [(i / (values.length - 1)) * 100, 28 - (v / max) * 24] as const);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`).join(" ");
  const id = `sp-${stroke.replace("#", "")}`;
  return (
    <svg viewBox="0 0 100 30" preserveAspectRatio="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={stroke} stopOpacity="0.25" />
          <stop offset="1" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${line} L100 30 L0 30 Z`} fill={`url(#${id})`} />
      <path d={line} fill="none" stroke={stroke} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** Change against the previous period, e.g. "▲ 12% vs last week". */
export function Trend({ now, before, label = "vs previous 7 days" }: { now: number; before: number; label?: string }) {
  if (!now && !before) return <span className="text-xs text-slate-400">No activity yet</span>;
  const diff = now - before;
  const pct = before ? Math.round((diff / before) * 100) : null;
  const tone = diff > 0 ? "text-emerald-700" : diff < 0 ? "text-rose-600" : "text-slate-500";
  return (
    <span className={`text-xs font-semibold ${tone}`}>
      {diff > 0 ? "▲" : diff < 0 ? "▼" : "●"} {pct === null ? `+${diff}` : `${Math.abs(pct)}%`} <span className="font-normal text-slate-500">{label}</span>
    </span>
  );
}

export function StatCard({ label, value, href, icon: Icon, tone, children }: {
  label: string;
  value: ReactNode;
  href?: string;
  icon: ComponentType<{ className?: string }>;
  tone: string;
  children?: ReactNode;
}) {
  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-1 font-display text-3xl font-bold text-navy-900 tabular-nums">{value}</p>
        </div>
        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${tone}`}><Icon className="h-5 w-5" /></span>
      </div>
      {children}
    </>
  );
  return href ? <Link href={href} className="card card-hover block p-5">{body}</Link> : <div className="card p-5">{body}</div>;
}

export function EmptyState({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="px-5 py-12 text-center">
      <p className="font-display font-semibold text-navy-900">{title}</p>
      {text && <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function SectionCard({ title, subtitle, href, linkLabel = "View all", children, className = "" }: {
  title: string;
  subtitle?: string;
  href?: string;
  linkLabel?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`card overflow-hidden ${className}`}>
      <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-navy-900">{title}</h2>
          {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
        </div>
        {href && <Link href={href} className="flex shrink-0 items-center gap-1 text-sm font-semibold text-brand-ink hover:underline">{linkLabel} <IconArrowRight className="h-3.5 w-3.5" /></Link>}
      </div>
      {children}
    </section>
  );
}

/** Filter pills (status tabs) that keep the other query params. */
export function FilterPills<T extends string>({ options, active, href }: { options: { id: T; label: string; count?: number }[]; active: T; href: (id: T) => string }) {
  return (
    <nav className="flex gap-2 overflow-x-auto pb-1">
      {options.map((o) => (
        <Link key={o.id} href={href(o.id)} aria-current={active === o.id ? "true" : undefined}
          className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${active === o.id ? "bg-navy-900 text-white shadow-sm" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:text-navy-900"}`}>
          {o.label} {o.count !== undefined && <span className="ml-1 opacity-60">{o.count}</span>}
        </Link>
      ))}
    </nav>
  );
}
