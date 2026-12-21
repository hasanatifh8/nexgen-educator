import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { IconCheck, IconLock } from "@/components/Icons";
import { fmtDate } from "@/lib/learner";
import { VERDICT_LABEL, practicePath, trackProgress, type TrackStage } from "@/lib/roleTracks";
import { loadLearner } from "../../data";
import { PageTitle, Panel, Pill } from "../../ui";
import InterviewRequest from "./InterviewRequest";

const STEPS: { stage: Exclude<TrackStage, "enrol" | "done">; label: string }[] = [
  { stage: "module", label: "Learn the role" },
  { stage: "mock-1", label: "Mock exam 1" },
  { stage: "mock-2", label: "Mock exam 2" },
  { stage: "interview", label: "Live mock interview" },
];

const fmtWhen = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

async function Track({ params }: { params: PageProps<"/my-learning/tracks/[programId]">["params"] }) {
  const { programId } = await params;
  const { session, record, catalog } = await loadLearner(`/my-learning/tracks/${programId}`);
  const program = catalog.programs.find((p) => p.id === programId);
  if (!program?.track) notFound();
  const { track } = program;
  const t = trackProgress({ ...record, isAdmin: session.isAdmin, profileComplete: session.profileComplete }, program, catalog.courses);
  const at = t.stage === "enrol" ? -1 : t.stage === "done" ? STEPS.length : STEPS.findIndex((s) => s.stage === t.stage);
  const course = t.inTrack[0];
  const iv = t.interview;

  return (
    <>
      <PageTitle eyebrow="Role-Ready Track" title={track.role} subtitle={program.description} />

      <Panel>
        <ol className="grid gap-4 sm:grid-cols-4">
          {STEPS.map((s, i) => {
            const done = i < at;
            const current = i === at;
            return (
              <li key={s.stage}>
                <div className={`h-1.5 rounded-full ${done ? "bg-emerald-500" : current ? "bg-gradient-to-r from-brand to-brand-teal" : "bg-slate-200"}`} />
                <p className={`mt-3 flex items-center gap-2 text-sm font-semibold ${done || current ? "text-navy-900" : "text-slate-500"}`}>
                  <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${done ? "bg-emerald-500 text-white" : current ? "bg-navy-900 text-white" : "bg-slate-100 text-slate-500"}`}>
                    {done ? <IconCheck className="h-4 w-4" /> : i + 1}
                  </span>
                  {s.label}
                </p>
              </li>
            );
          })}
        </ol>
        {t.stage === "enrol" && (
          <p className="mt-6 rounded-xl bg-slate-50 p-4 text-sm text-slate-700 ring-1 ring-slate-100">
            You are not enrolled in this track yet. {course && <Link href={`/courses/${course.id}`} className="font-semibold text-brand-ink hover:underline">See what’s included and enrol →</Link>}
          </p>
        )}
      </Panel>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel title="1. Learn the role" action={t.moduleDone ? <Pill tone="green">Done</Pill> : <Pill tone="blue">{t.lessonsDone}/{t.lessonsTotal} lessons</Pill>}>
          <p className="text-sm text-slate-600">Short lessons on exactly what this role’s tests and interviews ask, with worked examples and quick checks.</p>
          {course && t.enrolled && <Link href={`/courses/${course.id}`} className="btn-secondary mt-4">{t.lessonsDone ? "Continue the module" : "Start the module"}</Link>}
        </Panel>

        <Panel title="2. Mock exam 1 · practice" action={t.practicePassed ? <Pill tone="green">Passed</Pill> : t.practiceBest ? <Pill tone="amber">Best {t.practiceBest.score}/{t.practiceBest.total}</Pill> : <Pill tone="slate">Not taken</Pill>}>
          <p className="text-sm text-slate-600">
            {track.practice.questions.length} questions, {track.practice.minutes} minutes: aptitude, reasoning, English and role basics, like a first-round online test. Every answer is explained afterwards. Score {track.practice.passPercent}% to unlock mock exam 2.
          </p>
          {t.enrolled ? <Link href={practicePath(program.id)} className="btn-secondary mt-4">{t.practiceAttempts ? "Practise again" : "Take mock exam 1"}</Link> : <Locked>Enrol to take the mock exams.</Locked>}
        </Panel>

        <Panel title="3. Mock exam 2 · role assessment" action={t.finalPassed ? <Pill tone="green">Passed</Pill> : <Pill tone="slate">{t.practicePassed && t.moduleDone ? "Ready" : "Locked"}</Pill>}>
          <p className="text-sm text-slate-600">
            {program.exam.questions.length} scenario questions, {program.exam.minutes} minutes, {program.exam.passPercent}% to pass, up to 3 attempts a day. This one is strict: answers are not shown on a fail. Passing earns your QR-verifiable {track.role} certificate and unlocks the live interview.
          </p>
          {t.finalPassed ? (
            <Link href="/my-learning/certificates" className="btn-secondary mt-4">View certificate</Link>
          ) : t.practicePassed && t.moduleDone ? (
            <Link href={`/certifications/${program.id}/exam`} className="btn-primary mt-4">Take mock exam 2</Link>
          ) : (
            <Locked>{!t.moduleDone ? "Finish every lesson in the module" : "Pass mock exam 1"} to unlock it.</Locked>
          )}
        </Panel>

        <Panel title="How IT companies hire for this role">
          <ul className="space-y-2 text-sm text-slate-700">
            {track.hiringProcess.map((h) => <li key={h} className="flex gap-2"><span className="text-brand-ink">•</span>{h}</li>)}
          </ul>
          <p className="mt-3 text-xs text-slate-500">Formats differ by company and change often. Always check the employer’s own instructions.</p>
        </Panel>
      </div>

      <div className="mt-6" id="interview">
        <Panel
          title={`4. Live mock interview · ${track.interview.minutes} minutes with our interviewer`}
          action={iv ? <Pill tone={iv.status === "completed" ? "green" : iv.status === "cancelled" ? "red" : "amber"}>{{ requested: "Requested", scheduled: "Scheduled", completed: "Completed", cancelled: "Cancelled" }[iv.status]}</Pill> : null}
        >
          {iv?.status === "completed" ? (
            <div className="space-y-4">
              <p className="text-sm text-slate-700">
                Interviewed {iv.completedAt ? fmtDate(iv.completedAt) : ""}{iv.interviewer ? ` by ${iv.interviewer}` : ""}. Overall: <span className="font-bold text-navy-900">{iv.verdict ? VERDICT_LABEL[iv.verdict] : "—"}</span>
              </p>
              {!!iv.scores?.length && (
                <ul className="grid gap-2 sm:grid-cols-2">
                  {iv.scores.map((s) => (
                    <li key={s.skill} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-2.5 text-sm ring-1 ring-slate-100">
                      <span className="text-slate-700">{s.skill}</span>
                      <span className="font-bold text-navy-900">{s.score}/5</span>
                    </li>
                  ))}
                </ul>
              )}
              {iv.feedback && <p className="rounded-xl bg-orange-50 p-4 text-sm whitespace-pre-line text-orange-950 ring-1 ring-orange-100">{iv.feedback}</p>}
            </div>
          ) : iv?.status === "scheduled" && iv.scheduledAt ? (
            <div className="rounded-xl bg-sky-50 p-4 text-sm text-sky-900 ring-1 ring-sky-100">
              <p className="font-semibold">Confirmed for {fmtWhen(iv.scheduledAt)} (India time){iv.interviewer ? ` with ${iv.interviewer}` : ""}.</p>
              {iv.meetingLink && <a href={iv.meetingLink} target="_blank" rel="noopener noreferrer" className="btn-primary mt-3">Join the video call</a>}
              <p className="mt-2 text-xs">Join 5 minutes early from a quiet place, with your camera on and your resume open.</p>
            </div>
          ) : iv?.status === "requested" ? (
            <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-100">
              Requested on {fmtDate(iv.requestedAt)} for: {iv.preferredTimes.join(" · ")}. Our team will confirm a time within two working days by email.
            </p>
          ) : t.finalPassed ? (
            <>
              {iv?.status === "cancelled" && <p className="mb-4 text-sm text-slate-600">Your last request was cancelled. You can ask for a new time below.</p>}
              <InterviewRequest programId={program.id} phone={record.student?.phone ?? record.profile?.phone} />
            </>
          ) : (
            <Locked>Pass mock exam 2 to book your live interview. You can start preparing with the format and questions below.</Locked>
          )}

          <div className="mt-6 grid gap-6 border-t border-slate-100 pt-6 lg:grid-cols-2">
            <div>
              <h3 className="font-semibold text-navy-900">How the interview runs</h3>
              <ol className="mt-2 space-y-1.5 text-sm text-slate-700">{track.interview.format.map((f, i) => <li key={f}>{i + 1}. {f}</li>)}</ol>
              <h3 className="mt-5 font-semibold text-navy-900">What you are scored on (1–5 each)</h3>
              <ul className="mt-2 space-y-2 text-sm text-slate-700">
                {track.interview.rubric.map((r) => <li key={r.skill}><span className="font-semibold text-navy-900">{r.skill}:</span> {r.lookFor}</li>)}
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-navy-900">Questions to prepare</h3>
              <ul className="mt-2 space-y-2">
                {track.interview.prep.map((p) => (
                  <li key={p.q}>
                    <details className="rounded-xl bg-slate-50 px-4 py-2.5 text-sm ring-1 ring-slate-100">
                      <summary className="cursor-pointer font-medium text-navy-900">{p.q}</summary>
                      <p className="mt-2 text-slate-600">{p.hint}</p>
                    </details>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Panel>
      </div>

      <p className="mt-6 text-xs text-slate-500">
        Role-Ready Tracks prepare you for the tests and interviews IT companies use. They do not guarantee a job, an interview call or a salary.
      </p>
    </>
  );
}

function Locked({ children }: { children: React.ReactNode }) {
  return <p className="mt-4 flex items-start gap-2 text-sm text-slate-500"><IconLock className="mt-0.5 h-4 w-4 shrink-0" /> {children}</p>;
}

export default function TrackPage({ params }: PageProps<"/my-learning/tracks/[programId]">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-white ring-1 ring-slate-200" />}>
      <Track params={params} />
    </Suspense>
  );
}
