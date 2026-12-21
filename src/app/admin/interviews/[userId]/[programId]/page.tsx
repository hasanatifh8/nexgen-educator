import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getCatalog } from "@/lib/catalogStore";
import { requireAdmin } from "@/lib/dal";
import { fmtDate } from "@/lib/learner";
import { VERDICT_LABEL } from "@/lib/roleTracks";
import { INTERVIEW_STATUSES, INTERVIEW_VERDICTS, findUserById } from "@/lib/users";
import { AccessDenied, AdminTitle, Flash, adminSkeleton, one } from "../../../ui";
import { saveInterviewAction } from "../../actions";

/** Same look as the admin form fields (../../../fields is a client module, so its helper can't run here). */
const inputCls = () =>
  "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 outline-none transition placeholder:text-slate-400 focus:border-brand focus:ring-4 focus:ring-sky-100";

/** ISO → the value a datetime-local input expects, in India time. */
const toLocalIST = (iso?: string) => (iso ? new Date(Date.parse(iso) + 5.5 * 3600_000).toISOString().slice(0, 16) : "");

async function Interview({ params, searchParams }: PageProps<"/admin/interviews/[userId]/[programId]">) {
  const { userId, programId } = await params;
  if (!(await requireAdmin(`/admin/interviews/${userId}/${programId}`))) return <AccessDenied />;
  const sp = await searchParams;
  const [user, { programs }] = await Promise.all([findUserById(userId), getCatalog()]);
  const program = programs.find((p) => p.id === programId);
  const iv = user?.mockInterviews?.[programId];
  if (!user || !program?.track || !iv) notFound();
  const { track } = program;
  // Mock exam 2 gives no certificate: its best submitted attempt is the score to show.
  const mock2 = (user.examAttempts ?? [])
    .filter((a) => a.programId === programId && a.submittedAt && a.total)
    .sort((a, b) => b.score! / b.total! - a.score! / a.total!)[0];
  const score = (skill: string) => iv.scores?.find((s) => s.skill === skill)?.score;

  return (
    <>
      <AdminTitle eyebrow="Mock interview" title={`${user.firstName} ${user.lastName} · ${track.role}`} action={<Link href="/admin/interviews" className="btn-secondary">All interviews</Link>} />
      <Flash saved={one(sp.saved) ? "mock interview" : undefined} error={one(sp.error)} />

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
        <form action={saveInterviewAction} className="card space-y-6 p-6">
          <input type="hidden" name="userId" value={user.id} />
          <input type="hidden" name="programId" value={programId} />

          <section className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold text-navy-900">Status
              <select name="status" defaultValue={iv.status} className={inputCls()}>
                {INTERVIEW_STATUSES.map((s) => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}
              </select>
            </label>
            <label className="text-sm font-semibold text-navy-900">Date and time (India time)
              <input type="datetime-local" name="scheduledAt" defaultValue={toLocalIST(iv.scheduledAt)} className={inputCls()} />
            </label>
            <label className="text-sm font-semibold text-navy-900">Video link
              <input name="meetingLink" type="url" defaultValue={iv.meetingLink} placeholder="https://meet.google.com/…" className={inputCls()} />
            </label>
            <label className="text-sm font-semibold text-navy-900">Interviewer
              <input name="interviewer" defaultValue={iv.interviewer} placeholder="Name shown to the learner" className={inputCls()} />
            </label>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-navy-900">Scorecard (fill in after the interview)</h2>
            <div className="mt-3 space-y-3">
              {track.interview.rubric.map((r, i) => (
                <label key={r.skill} className="flex flex-col gap-2 rounded-xl bg-slate-50 p-3 text-sm ring-1 ring-slate-100 sm:flex-row sm:items-center sm:justify-between">
                  <span><span className="font-semibold text-navy-900">{r.skill}</span><span className="block text-xs text-slate-500">{r.lookFor}</span></span>
                  <select name={`score${i}`} defaultValue={score(r.skill) ?? ""} className={`${inputCls()} sm:w-28`}>
                    <option value="">–</option>
                    {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} / 5</option>)}
                  </select>
                </label>
              ))}
            </div>
            <label className="mt-4 block text-sm font-semibold text-navy-900">Overall verdict
              <select name="verdict" defaultValue={iv.verdict ?? ""} className={inputCls()}>
                <option value="">–</option>
                {INTERVIEW_VERDICTS.map((v) => <option key={v} value={v}>{VERDICT_LABEL[v]}</option>)}
              </select>
            </label>
            <label className="mt-4 block text-sm font-semibold text-navy-900">Written feedback for the learner
              <textarea name="feedback" rows={7} defaultValue={iv.feedback} placeholder={"What went well:\n…\n\nWork on before your real interviews:\n…"} className={inputCls()} />
            </label>
          </section>

          <button type="submit" className="btn-primary">Save</button>
          <p className="text-xs text-slate-500">The learner is emailed when you first schedule (or change the time or link), and when you mark it completed.</p>
        </form>

        <aside className="space-y-4">
          <div className="card p-5 text-sm">
            <h2 className="font-semibold text-navy-900">Request</h2>
            <p className="mt-2 text-slate-600">Asked {fmtDate(iv.requestedAt)} · {iv.phone} · {user.email}</p>
            <ul className="mt-2 list-disc pl-5 text-slate-700">{iv.preferredTimes.map((t) => <li key={t}>{t}</li>)}</ul>
            {iv.note && <p className="mt-3 rounded-lg bg-amber-50 p-3 text-amber-900">“{iv.note}”</p>}
            <p className="mt-3 text-slate-600">Mock exam 2 best: {mock2 ? `${mock2.score}/${mock2.total}${mock2.passed ? " (passed)" : ""}` : "—"} · <Link href={`/admin/users/${user.id}`} className="font-semibold text-brand-ink hover:underline">Learner record</Link></p>
          </div>
          <div className="card p-5 text-sm">
            <h2 className="font-semibold text-navy-900">Interview plan · {track.interview.minutes} min</h2>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-slate-700">{track.interview.format.map((f) => <li key={f}>{f}</li>)}</ol>
            <h3 className="mt-4 font-semibold text-navy-900">Question bank</h3>
            <ul className="mt-2 space-y-2 text-slate-700">{track.interview.prep.map((p) => <li key={p.q}><span className="font-medium">{p.q}</span><span className="block text-xs text-slate-500">{p.hint}</span></li>)}</ul>
          </div>
        </aside>
      </div>
    </>
  );
}

export default function InterviewPage(props: PageProps<"/admin/interviews/[userId]/[programId]">) {
  return <Suspense fallback={adminSkeleton}><Interview {...props} /></Suspense>;
}
