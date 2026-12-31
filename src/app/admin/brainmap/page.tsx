import Link from "next/link";
import { Suspense } from "react";
import { BRAINMAP_COURSE_ID, BRAINMAP_LAST_DAY, BRAINMAP_RANK_DAY, BRAINMAP_TEST_PATH, brainMapClosed, ranksOut } from "@/lib/brainmap/config";
import { reportFor, sameGroup } from "@/lib/brainmap/report";
import { listResults } from "@/lib/brainmap/store";
import { isAdminEmail, requireAdmin } from "@/lib/dal";
import { fmtDate } from "@/lib/learner";
import { listUsers } from "@/lib/users";
import ConfirmDelete from "../ConfirmDelete";
import { AccessDenied, AdminTitle, EmptyState, Pagination, adminSkeleton, paginate } from "../ui";
import { resetBrainMapAction } from "./actions";

const mins = (ms: number) => `${Math.floor(ms / 60_000)}m ${Math.round((ms % 60_000) / 1000)}s`;

async function Results({ searchParams }: { searchParams: PageProps<"/admin/brainmap">["searchParams"] }) {
  if (!(await requireAdmin("/admin/brainmap"))) return <AccessDenied />;
  const [sp, users, results] = await Promise.all([searchParams, listUsers(), listResults()]);
  const byId = new Map(users.map((u) => [u.id, u]));
  const ranked = results.filter((r) => r.ranked);
  const place = (r: (typeof ranked)[number]) => ranked.filter((x) => sameGroup(x, r) && (x.points > r.points || (x.points === r.points && x.durationMs < r.durationMs))).length + 1;
  const joined = users.filter((u) => !isAdminEmail(u.email) && u.assignedCourses.includes(BRAINMAP_COURSE_ID));
  const finished = new Set(results.map((r) => r.userId));
  const waiting = joined.filter((u) => !finished.has(u.id));
  const p = paginate([...ranked].sort((a, b) => b.finishedAt.localeCompare(a.finishedAt)), sp.page);

  return (
    <>
      <AdminTitle title="BrainMap AI" subtitle={`${joined.length} joined, ${ranked.length} finished. Open till ${BRAINMAP_LAST_DAY}. ${ranksOut() ? `Students have seen their ranks since ${BRAINMAP_RANK_DAY}.` : `Ranks here are only for our team: students see theirs from ${BRAINMAP_RANK_DAY}.`} Rank is within the student’s class. “Old easy set” marks tests started before the questions were made harder; they are ranked separately, and Reset lets those students take the new test. Reset gives a student a fresh attempt, for example after a power cut.`}
        action={<Link href={BRAINMAP_TEST_PATH} className="btn-secondary">Preview the test</Link>} />
      {sp.reset === "1" && <p role="status" className="mt-6 rounded-lg bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 ring-1 ring-emerald-200">Done. The student can take the test again.</p>}
      <div className="card mt-6 overflow-hidden">
        {p.total ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>{["Student", "Class", ranksOut() ? "Rank" : "Rank so far", "Points", "Time", "Brain Style", "Finished", ""].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {p.items.map((r) => {
                  const u = byId.get(r.userId);
                  const name = u ? `${u.firstName} ${u.lastName}` : "Deleted account";
                  return (
                    <tr key={r.attemptId}>
                      <td className="px-4 py-3">{u ? <Link href={`/admin/users/${u.id}`} className="font-semibold text-navy-900 hover:text-brand-ink">{name}</Link> : name}<span className="block text-xs text-slate-500">{r.school}</span></td>
                      <td className="px-4 py-3">{r.className}</td>
                      <td className="px-4 py-3 font-semibold text-navy-900">{place(r)}</td>
                      <td className="px-4 py-3">{r.points}/{r.maxPoints}{!r.set && <span className="block text-xs font-semibold text-accent-deep">Old easy set</span>}</td>
                      <td className="px-4 py-3 whitespace-nowrap">{mins(r.durationMs)}</td>
                      <td className="px-4 py-3">{reportFor(r).style}</td>
                      <td className="px-4 py-3 whitespace-nowrap">{fmtDate(r.finishedAt)}</td>
                      <td className="px-4 py-3">{u && <ConfirmDelete action={resetBrainMapAction} id={u.id} name={name} label="Reset" question={`Reset the test for ${name}? This deletes their result and certificate${brainMapClosed() ? ". The test has closed, so they can’t take it again." : ", and they can take it again."}`} />}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title="No results yet" text="Results appear here as soon as a student finishes the test." />
        )}
        <Pagination p={p} base="/admin/brainmap" noun="results" />
      </div>
      {waiting.length > 0 && <p className="mt-4 text-sm text-slate-600">Joined but not finished: {waiting.slice(0, 30).map((u) => `${u.firstName} ${u.lastName}`).join(", ")}{waiting.length > 30 && ` and ${waiting.length - 30} more`}.</p>}
    </>
  );
}

export default function AdminBrainMapPage({ searchParams }: PageProps<"/admin/brainmap">) {
  return <Suspense fallback={adminSkeleton}><Results searchParams={searchParams} /></Suspense>;
}
