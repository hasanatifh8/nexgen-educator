import Link from "next/link";
import { Suspense } from "react";
import { IconBadge, IconBook, IconCheck, IconDownload, IconTimer, IconUsers } from "@/components/Icons";
import { getCatalog } from "@/lib/catalogStore";
import { requireAdmin } from "@/lib/dal";
import { applyFilters, courseSummary, progressRows, readFilters, type CourseStatus, type ExamStatus, type ProgressRow } from "@/lib/progressReport";
import { listUsers } from "@/lib/users";
import { AccessDenied, AdminTitle, Pagination, adminSkeleton, paginate } from "../ui";

// fields.tsx is a client module, so this server page keeps its own input style.
const inputCls = () => "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-normal text-navy-900 outline-none focus:border-brand focus:ring-4 focus:ring-sky-100";
const STATUS: Record<CourseStatus, [string, string]> = {
  "not-started": ["Not started", "bg-slate-100 text-slate-600 ring-slate-200"],
  "in-progress": ["In progress", "bg-sky-50 text-sky-700 ring-sky-200"],
  completed: ["Completed", "bg-emerald-50 text-emerald-700 ring-emerald-200"],
};
const EXAM: Record<ExamStatus, string> = { "not-attempted": "Not attempted", failed: "Not passed yet", passed: "Passed" };

const fmtDay = (d: string | number) => new Date(d).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric" });

async function Progress({ searchParams }: { searchParams: PageProps<"/admin/progress">["searchParams"] }) {
  if (!(await requireAdmin("/admin/progress"))) return <AccessDenied />;
  const [sp, users, catalog] = await Promise.all([searchParams, listUsers(), getCatalog()]);
  const all = progressRows(users, catalog);
  const f = readFilters(sp);
  const rows = applyFilters(all, f);
  const learners = new Set(all.map((r) => r.userId)).size;
  const orientationPassed = all.filter((r) => r.orientation && r.exam === "passed").length;
  const teachers = all.filter((r) => r.orientation).length;
  const regular = all.filter((r) => !r.orientation);
  const filterQs = new URLSearchParams(Object.entries(f).filter(([, v]) => v) as [string, string][]).toString();
  const exportHref = `/admin/progress/export?${filterQs}`;
  const pg = paginate(rows, sp.page, 50);
  const courseOptions = courseSummary(all);

  const tiles = [
    { label: "Learners", value: learners, sub: "with at least one course", icon: IconUsers, tone: "bg-sky-50 text-brand-ink" },
    { label: "Orientation passed", value: `${orientationPassed}/${teachers}`, sub: "mandatory for teachers", icon: IconCheck, tone: "bg-orange-50 text-accent-strong" },
    { label: "Courses completed", value: regular.filter((r) => r.status === "completed").length, sub: `${regular.filter((r) => r.status === "in-progress").length} in progress`, icon: IconBook, tone: "bg-violet-50 text-violet-600" },
    { label: "Exams passed", value: regular.filter((r) => r.exam === "passed").length, sub: `${regular.filter((r) => r.exam === "failed").length} attempted, not passed yet`, icon: IconTimer, tone: "bg-emerald-50 text-emerald-600" },
    { label: "Certificates", value: new Set(regular.filter((r) => r.credentialId).map((r) => r.credentialId)).size, sub: "issued", icon: IconBadge, tone: "bg-amber-50 text-amber-600" },
  ];

  return (
    <>
      <AdminTitle
        title="Learner progress"
        subtitle="Every learner’s courses, lessons completed and exam results in one place."
        action={<a href={exportHref} className="btn-secondary"><IconDownload className="h-4 w-4" /> Download CSV</a>}
      />

      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {tiles.map(({ label, value, sub, icon: Icon, tone }) => (
          <div key={label} className="card p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-slate-500">{label}</p>
              <span className={`grid h-8 w-8 place-items-center rounded-lg ${tone}`}><Icon className="h-4 w-4" /></span>
            </div>
            <p className="mt-1 font-display text-2xl font-bold text-navy-900">{value}</p>
            <p className="text-xs text-slate-500">{sub}</p>
          </div>
        ))}
      </div>

      <section className="card mt-6 overflow-x-auto">
        <h2 className="px-5 pt-5 font-display text-lg font-semibold text-navy-900">By course</h2>
        <table className="mt-3 w-full min-w-[720px] text-left text-sm">
          <thead className="bg-slate-50 text-xs tracking-wide text-slate-500 uppercase">
            <tr>
              <th className="px-5 py-2.5">Course</th><th className="px-3 py-2.5 text-right">Learners</th><th className="px-3 py-2.5 text-right">Started</th>
              <th className="px-3 py-2.5 text-right">Completed</th><th className="px-3 py-2.5">Average progress</th><th className="px-3 py-2.5 text-right">Exam passed</th><th className="px-5 py-2.5 text-right">Not passed yet</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {courseOptions.map((s) => (
              <tr key={s.courseId}>
                <td className="px-5 py-3">
                  <Link href={`/admin/progress?course=${s.courseId}`} className="font-semibold text-navy-900 hover:text-brand-ink">{s.title}</Link>
                  {s.orientation && <span className="ml-2 rounded-full bg-orange-50 px-2 py-0.5 text-[10px] font-bold text-accent-strong ring-1 ring-orange-200">Teachers only</span>}
                </td>
                <td className="px-3 py-3 text-right tabular-nums">{s.learners}</td>
                <td className="px-3 py-3 text-right tabular-nums">{s.started}</td>
                <td className="px-3 py-3 text-right font-semibold tabular-nums text-emerald-700">{s.completed}</td>
                <td className="px-3 py-3"><Bar percent={s.avg} /></td>
                <td className="px-3 py-3 text-right font-semibold tabular-nums text-emerald-700">{s.examPassed}</td>
                <td className="px-5 py-3 text-right tabular-nums text-amber-700">{s.examFailed}</td>
              </tr>
            ))}
            {!courseOptions.length && <tr><td colSpan={7} className="px-5 py-8 text-center text-slate-500">No learner has started a course yet.</td></tr>}
          </tbody>
        </table>
      </section>

      <section className="card mt-6">
        <form className="grid gap-3 border-b border-slate-100 p-5 sm:grid-cols-2 lg:grid-cols-[1.4fr_1.4fr_1fr_1fr_auto]">
          <label className="text-xs font-semibold text-slate-600">Learner
            <input name="q" defaultValue={f.q} placeholder="Name or email" className={inputCls()} />
          </label>
          <label className="text-xs font-semibold text-slate-600">Course
            <select name="course" defaultValue={f.course} className={inputCls()}>
              <option value="">All courses</option>
              {courseOptions.map((c) => <option key={c.courseId} value={c.courseId}>{c.title}</option>)}
            </select>
          </label>
          <label className="text-xs font-semibold text-slate-600">Progress
            <select name="status" defaultValue={f.status} className={inputCls()}>
              <option value="">Any</option>
              {Object.entries(STATUS).map(([v, [l]]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>
          <label className="text-xs font-semibold text-slate-600">Exam
            <select name="exam" defaultValue={f.exam} className={inputCls()}>
              <option value="">Any</option>
              {Object.entries(EXAM).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>
          <div className="flex items-end gap-2">
            <button type="submit" className="btn-primary h-[42px]">Filter</button>
            {(f.q || f.course || f.status || f.exam) && <Link href="/admin/progress" className="btn-secondary h-[42px]">Clear</Link>}
          </div>
        </form>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead className="bg-slate-50 text-xs tracking-wide text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3">Learner</th><th className="px-3 py-3">Course</th><th className="px-3 py-3">Lessons</th>
                <th className="px-3 py-3">Status</th><th className="px-3 py-3">Exam</th><th className="px-3 py-3">Certificate</th><th className="px-5 py-3">Last active</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pg.items.map((r) => <Row key={`${r.userId}:${r.courseId}`} r={r} />)}
              {!rows.length && <tr><td colSpan={7} className="px-5 py-10 text-center text-slate-500">No learners match these filters.</td></tr>}
            </tbody>
          </table>
        </div>
        <Pagination p={pg} base={filterQs ? `/admin/progress?${filterQs}` : "/admin/progress"} noun="rows" />
        <p className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
          “Last active” is recorded from December 2026; earlier activity shows the latest exam attempt instead.
        </p>
      </section>
    </>
  );
}

function Bar({ percent }: { percent: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-2 w-28 rounded-full bg-slate-100">
        <div className={`h-2 rounded-full ${percent === 100 ? "bg-emerald-500" : "bg-gradient-to-r from-brand to-brand-teal"}`} style={{ width: `${percent}%` }} />
      </div>
      <span className="text-xs font-semibold tabular-nums text-slate-600">{percent}%</span>
    </div>
  );
}

function Row({ r }: { r: ProgressRow }) {
  const [label, tone] = STATUS[r.status];
  const last = r.lastActive ?? (r.lastAttemptAt ? new Date(r.lastAttemptAt).toISOString() : undefined);
  return (
    <tr className="align-top">
      <td className="px-5 py-3.5">
        <Link href={`/admin/users/${r.userId}`} className="font-semibold text-navy-900 hover:text-brand-ink">{r.name}</Link>
        <p className="text-xs text-slate-500">{r.email}</p>
      </td>
      <td className="px-3 py-3.5">
        <p className="font-medium text-navy-900">{r.courseTitle}</p>
        <p className="text-xs text-slate-500">{r.orientation ? "Mandatory orientation" : r.programTitle}{!r.assigned && " · started, not assigned"}</p>
      </td>
      <td className="px-3 py-3.5">
        <Bar percent={r.percent} />
        <p className="mt-1 text-xs text-slate-500">{r.done} of {r.total} lessons</p>
      </td>
      <td className="px-3 py-3.5"><span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ring-1 ${tone}`}>{label}</span></td>
      <td className="px-3 py-3.5 text-xs">
        <p className={`font-semibold ${r.exam === "passed" ? "text-emerald-700" : r.exam === "failed" ? "text-amber-700" : "text-slate-500"}`}>
          {r.exam === "passed" && <IconCheck className="mr-1 inline h-3.5 w-3.5" />}{EXAM[r.exam]}
        </p>
        {r.attempts > 0 && (
          <p className="text-slate-500">
            {r.bestTotal ? `Best ${r.bestScore}/${r.bestTotal} (${Math.round(((r.bestScore ?? 0) / r.bestTotal) * 100)}%) · ` : ""}{r.attempts} attempt{r.attempts === 1 ? "" : "s"}
          </p>
        )}
      </td>
      <td className="px-3 py-3.5 text-xs">
        {r.orientation ? <span className="text-slate-400">No certificate</span> : r.credentialId ? (
          <Link href={`/verify/${r.credentialId}`} className="font-mono font-semibold text-brand-ink hover:underline">{r.credentialId}</Link>
        ) : <span className="text-slate-400">—</span>}
      </td>
      <td className="px-5 py-3.5 text-xs whitespace-nowrap text-slate-600">{last ? fmtDay(last) : "—"}</td>
    </tr>
  );
}

export default function ProgressPage({ searchParams }: PageProps<"/admin/progress">) {
  return <Suspense fallback={adminSkeleton}><Progress searchParams={searchParams} /></Suspense>;
}
