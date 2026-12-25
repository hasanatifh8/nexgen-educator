import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import {
  IconArrowRight, IconBadge, IconBell, IconBook, IconBuilding, IconCheck, IconFile, IconPhone, IconSparkles, IconUser, IconUsers, IconWallet,
} from "@/components/Icons";
import { adminOverview, type ActivityItem } from "@/lib/adminOverview";
import { formatINR } from "@/lib/catalog";
import { requireAdmin } from "@/lib/dal";
import { SEGMENT_META } from "@/lib/segments";
import { requestTime, timeAgo } from "./enquiries/format";
import { AccessDenied, EmptyState, SectionCard, SegmentBadge, Sparkline, StatCard, Trend, adminSkeleton } from "./ui";

const TONE: Record<string, string> = {
  violet: "bg-violet-50 text-violet-700 ring-violet-200",
  orange: "bg-orange-50 text-orange-700 ring-orange-200",
  sky: "bg-sky-50 text-sky-700 ring-sky-200",
  amber: "bg-amber-50 text-amber-800 ring-amber-200",
  emerald: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  rose: "bg-rose-50 text-rose-700 ring-rose-200",
};

const ACTIVITY: Record<ActivityItem["kind"], { icon: typeof IconUser; tone: string }> = {
  signup: { icon: IconUser, tone: "bg-sky-100 text-sky-700" },
  enquiry: { icon: IconPhone, tone: "bg-orange-100 text-orange-700" },
  demo: { icon: IconBuilding, tone: "bg-violet-100 text-violet-700" },
  application: { icon: IconFile, tone: "bg-emerald-100 text-emerald-700" },
  certificate: { icon: IconBadge, tone: "bg-amber-100 text-amber-700" },
  payment: { icon: IconWallet, tone: "bg-teal-100 text-teal-700" },
  request: { icon: IconBook, tone: "bg-slate-200 text-slate-700" },
};

const istHour = (now: number) => new Date(now + 5.5 * 3_600_000).getUTCHours();
const greeting = (now: number) => (istHour(now) < 12 ? "Good morning" : istHour(now) < 17 ? "Good afternoon" : "Good evening");
const shortDay = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });

/** 30-day sign-ups and enquiries as paired bars, with a tooltip on hover or keyboard focus. */
function ActivityChart({ data }: { data: { day: string; signups: number; enquiries: number }[] }) {
  const max = Math.max(1, ...data.map((d) => Math.max(d.signups, d.enquiries)));
  const totals = data.reduce((t, d) => ({ s: t.s + d.signups, e: t.e + d.enquiries }), { s: 0, e: 0 });
  return (
    <div className="px-5 pt-4 pb-5">
      <div className="flex flex-wrap items-center gap-4 text-xs">
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-sky-500" /> Sign-ups <span className="font-semibold text-navy-900">{totals.s}</span></span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-orange-400" /> Enquiries <span className="font-semibold text-navy-900">{totals.e}</span></span>
      </div>
      <div className="relative mt-4 h-44">
        {[0.25, 0.5, 0.75, 1].map((f) => <div key={f} className="absolute inset-x-0 border-t border-dashed border-slate-100" style={{ bottom: `${f * 100}%` }} aria-hidden="true" />)}
        <ol className="relative flex h-full items-end gap-[3px]" aria-label="Daily sign-ups and enquiries, last 30 days">
          {data.map((d) => (
            <li key={d.day} tabIndex={0} className="group relative flex h-full flex-1 items-end justify-center gap-px rounded outline-none focus-visible:ring-2 focus-visible:ring-brand" aria-label={`${shortDay(d.day)}: ${d.signups} sign-ups, ${d.enquiries} enquiries`}>
              <span className="w-1/2 rounded-t-sm bg-sky-500 transition-opacity group-hover:opacity-80" style={{ height: `${(d.signups / max) * 100}%`, minHeight: d.signups ? 3 : 0 }} />
              <span className="w-1/2 rounded-t-sm bg-orange-400 transition-opacity group-hover:opacity-80" style={{ height: `${(d.enquiries / max) * 100}%`, minHeight: d.enquiries ? 3 : 0 }} />
              <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden -translate-x-1/2 rounded-lg bg-navy-900 px-2.5 py-1.5 text-[11px] whitespace-nowrap text-white shadow-lg group-hover:block group-focus-visible:block">
                <span className="block font-semibold">{shortDay(d.day)}</span>
                {d.signups} sign-ups · {d.enquiries} enquiries
              </span>
            </li>
          ))}
        </ol>
      </div>
      <div className="mt-2 flex justify-between text-[11px] text-slate-400">
        <span>{shortDay(data[0].day)}</span><span>{shortDay(data[14].day)}</span><span>Today</span>
      </div>
    </div>
  );
}

async function Dashboard() {
  const admin = await requireAdmin("/admin");
  if (!admin) return <AccessDenied />;
  await connection();
  const now = requestTime();
  const o = await adminOverview(now);
  const todo = o.attention.reduce((n, a) => n + a.count, 0);
  const today = new Date(now).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", weekday: "long", day: "numeric", month: "long", year: "numeric" });

  return (
    <>
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-900 via-navy-900 to-sky-900 px-6 py-7 text-white sm:px-8">
        <div className="bg-grid absolute inset-0" aria-hidden="true" />
        <div className="absolute -top-16 -right-10 h-56 w-56 rounded-full bg-brand-teal/25 blur-3xl" aria-hidden="true" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm text-sky-200">{today}</p>
            <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">{greeting(now)}, {admin.firstName}</h1>
            <p className="mt-1.5 text-slate-300">
              {todo > 0 ? <>You have <span className="font-semibold text-white">{todo} item{todo === 1 ? "" : "s"}</span> waiting for you today.</> : "You’re all caught up — nothing needs your attention right now."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/admin/courses/new" className="btn-primary px-4 py-2.5 text-sm">+ New course</Link>
            <Link href="/admin/proposals/new" className="btn-ghost-dark px-4 py-2.5 text-sm">+ School proposal</Link>
            <Link href="/admin/enquiries" className="btn-ghost-dark px-4 py-2.5 text-sm"><IconPhone className="h-4 w-4" /> Call list</Link>
          </div>
        </div>
      </div>

      {/* Key numbers */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Learners" value={o.totals.learners} href="/admin/users" icon={IconUsers} tone="bg-sky-50 text-brand-ink">
          <Sparkline values={o.trends.signups.last14} stroke="#0ea5e9" className="mt-2 h-9 w-full" />
          <Trend now={o.trends.signups.now} before={o.trends.signups.before} label="sign-ups vs last week" />
        </StatCard>
        <StatCard label="Enquiries" value={o.totals.enquiries} href="/admin/enquiries?status=all" icon={IconPhone} tone="bg-orange-50 text-accent-strong">
          <Sparkline values={o.trends.enquiries.last14} stroke="#f97316" className="mt-2 h-9 w-full" />
          <Trend now={o.trends.enquiries.now} before={o.trends.enquiries.before} label="vs last week" />
        </StatCard>
        <StatCard label="Certificates issued" value={o.totals.certificates} href="/admin/progress" icon={IconBadge} tone="bg-amber-50 text-amber-600">
          <Sparkline values={o.trends.certificates.last14} stroke="#f59e0b" className="mt-2 h-9 w-full" />
          <Trend now={o.trends.certificates.now} before={o.trends.certificates.before} label="vs last week" />
        </StatCard>
        <StatCard label="Fees received" value={formatINR(o.totals.revenue)} href="/admin/payments" icon={IconWallet} tone="bg-emerald-50 text-emerald-600">
          <Sparkline values={o.trends.revenue.last14} stroke="#10b981" className="mt-2 h-9 w-full" />
          <p className="text-xs text-slate-500">{o.totals.paidCount} paid course{o.totals.paidCount === 1 ? "" : "s"} · incl. GST</p>
        </StatCard>
      </div>

      {/* Chart + attention */}
      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <SectionCard title="Activity, last 30 days" subtitle="Hover over a day to see its numbers">
          <ActivityChart data={o.chart} />
        </SectionCard>

        <SectionCard title="Needs your attention" subtitle={todo ? "Most urgent first" : undefined}>
          {o.attention.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-emerald-50 text-emerald-600"><IconCheck className="h-6 w-6" /></span>
              <p className="mt-3 font-semibold text-navy-900">All caught up</p>
              <p className="text-sm text-slate-500">New enquiries, profiles and requests will show up here.</p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {o.attention.map((a) => (
                <li key={a.key}>
                  <Link href={a.href} className="group flex items-center gap-3 px-5 py-3.5 hover:bg-slate-50">
                    <span className={`grid h-9 min-w-9 place-items-center rounded-lg px-1.5 font-display text-sm font-bold tabular-nums ring-1 ${TONE[a.tone]}`}>{a.count}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-navy-900">{a.label}</span>
                      <span className="block truncate text-xs text-slate-500">{a.hint}</span>
                    </span>
                    <IconArrowRight className="h-4 w-4 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-brand-ink" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>
      </div>

      {/* Segments */}
      <section className="mt-6">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-navy-900">By segment</h2>
            <p className="text-xs text-slate-500">Learners by the account they signed up with; courses by their category.</p>
          </div>
          <Link href="/admin/courses" className="text-sm font-semibold text-brand-ink hover:underline">All courses →</Link>
        </div>
        <div className="mt-3 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {o.segments.map((s) => {
            const m = SEGMENT_META[s.segment];
            return (
              <div key={s.segment} className="card overflow-hidden">
                <div className={`h-1 ${m.bar}`} />
                <div className="p-5">
                  <SegmentBadge segment={s.segment} />
                  <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
                    <div><dt className="text-[11px] text-slate-500">Learners</dt><dd className="font-display text-xl font-bold text-navy-900 tabular-nums">{s.learners}</dd></div>
                    <div><dt className="text-[11px] text-slate-500">Courses</dt><dd className="font-display text-xl font-bold text-navy-900 tabular-nums">{s.courses}</dd></div>
                    <div><dt className="text-[11px] text-slate-500">Enrolled</dt><dd className="font-display text-xl font-bold text-navy-900 tabular-nums">{s.enrolments}</dd></div>
                  </dl>
                  <p className="mt-3 text-xs text-slate-500">
                    {s.live} live course{s.live === 1 ? "" : "s"}{s.newThisWeek ? <> · <span className={`font-semibold ${m.text}`}>+{s.newThisWeek} new this week</span></> : null}
                  </p>
                  <div className="mt-4 flex gap-2 text-xs font-semibold">
                    <Link href={`/admin/courses?segment=${s.segment}`} className={`flex-1 rounded-lg px-3 py-2 text-center ${m.soft} ${m.text} hover:brightness-95`}>Courses</Link>
                    <Link href={`/admin/users?segment=${s.segment}`} className="flex-1 rounded-lg bg-slate-50 px-3 py-2 text-center text-slate-700 hover:bg-slate-100">Learners</Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Feed + top courses */}
      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <SectionCard title="Recent activity" subtitle="Sign-ups, enquiries, applications, payments and certificates">
          {o.activity.length === 0 ? (
            <EmptyState title="Nothing yet" text="Activity from the website will appear here as it happens." />
          ) : (
            <ol className="divide-y divide-slate-100">
              {o.activity.map((a, i) => {
                const { icon: Icon, tone } = ACTIVITY[a.kind];
                return (
                  <li key={`${a.kind}-${a.at}-${i}`}>
                    <Link href={a.href} className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50">
                      <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${tone}`}><Icon className="h-4 w-4" /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-navy-900">{a.title}</span>
                        <span className="block truncate text-xs text-slate-500">{a.sub}</span>
                      </span>
                      <span className="shrink-0 text-xs text-slate-400">{timeAgo(a.at, now)}</span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          )}
        </SectionCard>

        <SectionCard title="Top courses" subtitle="By learners enrolled" href="/admin/progress" linkLabel="Progress">
          {o.topCourses.length === 0 ? (
            <EmptyState title="No enrolments yet" text="Courses appear here once learners are assigned or request them." />
          ) : (
            <ul className="divide-y divide-slate-100">
              {o.topCourses.map((c) => {
                const pct = c.enrolled ? Math.round((c.completed / c.enrolled) * 100) : 0;
                return (
                  <li key={c.id} className="px-5 py-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <Link href={`/admin/progress?course=${c.id}`} className="min-w-0 text-sm font-semibold text-navy-900 hover:text-brand-ink">{c.title}</Link>
                      <SegmentBadge segment={c.segment} short />
                    </div>
                    <div className="mt-2 flex items-center gap-3">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${SEGMENT_META[c.segment].bar}`} style={{ width: `${pct}%` }} /></div>
                      <span className="shrink-0 text-right text-xs whitespace-nowrap text-slate-500">
                        <span className="font-semibold text-navy-900">{c.enrolled}</span> enrolled · {pct}% done
                        {c.requested > 0 && <span className="font-semibold text-orange-700"> · {c.requested} requesting</span>}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </SectionCard>
      </div>

      {/* Catalogue health */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {[
          { icon: IconBook, label: "Courses", value: `${o.totals.liveCourses} live`, sub: `${o.totals.courses} in total`, href: "/admin/courses" },
          { icon: IconBadge, label: "Certification programs", value: o.totals.programs, sub: "Programs & exams", href: "/admin/programs" },
          { icon: IconSparkles, label: "School proposals", value: o.totals.openProposals, sub: "PDF proposals created", href: "/admin/proposals" },
        ].map(({ icon: Icon, label, value, sub, href }) => (
          <Link key={label} href={href} className="card card-hover flex items-center gap-4 p-4">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-slate-100 text-navy-900"><Icon className="h-5 w-5" /></span>
            <span className="min-w-0 flex-1">
              <span className="block text-xs text-slate-500">{label}</span>
              <span className="block font-display text-lg font-bold text-navy-900">{value}</span>
            </span>
            <span className="text-xs text-slate-400">{sub}</span>
          </Link>
        ))}
      </div>
      {o.totals.profilesIncomplete > 0 && (
        <p className="mt-4 flex items-center gap-2 text-xs text-slate-500">
          <IconBell className="h-3.5 w-3.5" /> {o.totals.profilesIncomplete} learner{o.totals.profilesIncomplete === 1 ? " hasn’t" : "s haven’t"} completed their profile yet. <Link href="/admin/users?filter=incomplete" className="font-semibold text-brand-ink hover:underline">See who</Link>
        </p>
      )}
    </>
  );
}

export default function AdminDashboardPage() {
  return <Suspense fallback={adminSkeleton}><Dashboard /></Suspense>;
}
