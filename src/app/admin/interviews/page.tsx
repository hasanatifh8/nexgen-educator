import Link from "next/link";
import { Suspense } from "react";
import { getCatalog } from "@/lib/catalogStore";
import { isAdminEmail, requireAdmin } from "@/lib/dal";
import { fmtDate } from "@/lib/learner";
import { INTERVIEW_STATUSES, listUsers, type InterviewStatus } from "@/lib/users";
import { AccessDenied, AdminTitle, EmptyState, FilterPills, adminSkeleton, one } from "../ui";

const LABEL: Record<InterviewStatus, string> = { requested: "Needs a slot", scheduled: "Scheduled", completed: "Completed", cancelled: "Cancelled" };
const TONE: Record<InterviewStatus, string> = {
  requested: "bg-amber-50 text-amber-700 ring-amber-200",
  scheduled: "bg-sky-50 text-sky-700 ring-sky-200",
  completed: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  cancelled: "bg-slate-100 text-slate-600 ring-slate-200",
};

const fmtWhen = (iso: string) => new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

async function Interviews({ searchParams }: { searchParams: PageProps<"/admin/interviews">["searchParams"] }) {
  if (!(await requireAdmin("/admin/interviews"))) return <AccessDenied />;
  const sp = await searchParams;
  const [users, { programs }] = await Promise.all([listUsers(), getCatalog()]);
  const role = (id: string) => programs.find((p) => p.id === id)?.track?.role ?? id;
  const all = users
    .filter((u) => !isAdminEmail(u.email))
    .flatMap((u) => Object.entries(u.mockInterviews ?? {}).map(([programId, iv]) => ({ u, programId, iv })))
    // Oldest open request first; the rest by latest change.
    .sort((a, b) => (a.iv.status === "requested") === (b.iv.status === "requested") ? (a.iv.status === "requested" ? a.iv.requestedAt.localeCompare(b.iv.requestedAt) : b.iv.updatedAt.localeCompare(a.iv.updatedAt)) : a.iv.status === "requested" ? -1 : 1);
  const s = one(sp.status);
  const status = (INTERVIEW_STATUSES as readonly string[]).includes(s ?? "") ? (s as InterviewStatus) : "all";
  const shown = all.filter((x) => status === "all" || x.iv.status === status);

  return (
    <>
      <AdminTitle title="Mock interviews" subtitle="Live mock interviews for Role-Ready Tracks. Learners ask once they pass mock exam 2. Confirm a slot within two working days, then record the scorecard." />
      <div className="mt-6">
        <FilterPills
          options={[{ id: "all" as const, label: "All", count: all.length }, ...INTERVIEW_STATUSES.map((x) => ({ id: x, label: LABEL[x], count: all.filter((i) => i.iv.status === x).length }))]}
          active={status}
          href={(id) => (id === "all" ? "/admin/interviews" : `/admin/interviews?status=${id}`)}
        />
      </div>
      {shown.length ? (
        <div className="card mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs tracking-wide text-slate-500 uppercase">
              <tr><th className="px-5 py-3">Learner</th><th className="px-5 py-3">Role</th><th className="px-5 py-3">When</th><th className="px-5 py-3">Status</th><th className="px-5 py-3" /></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {shown.map(({ u, programId, iv }) => (
                <tr key={`${u.id}-${programId}`} className="align-top">
                  <td className="px-5 py-4"><p className="font-semibold text-navy-900">{u.firstName} {u.lastName}</p><p className="text-xs text-slate-500">{u.email} · {iv.phone}</p></td>
                  <td className="px-5 py-4 text-slate-700">{role(programId)}</td>
                  <td className="px-5 py-4 text-slate-600">{iv.scheduledAt ? fmtWhen(iv.scheduledAt) : <>Asked {fmtDate(iv.requestedAt)}<span className="block text-xs">{iv.preferredTimes.join(" · ")}</span></>}</td>
                  <td className="px-5 py-4"><span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 ${TONE[iv.status]}`}>{LABEL[iv.status]}</span></td>
                  <td className="px-5 py-4 text-right"><Link href={`/admin/interviews/${u.id}/${programId}`} className="font-semibold text-brand-ink hover:underline">Open</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-4"><EmptyState title="No mock interviews here" text="Requests appear when learners pass mock exam 2 of a Role-Ready Track." /></div>
      )}
    </>
  );
}

export default function InterviewsPage({ searchParams }: PageProps<"/admin/interviews">) {
  return <Suspense fallback={adminSkeleton}><Interviews searchParams={searchParams} /></Suspense>;
}
