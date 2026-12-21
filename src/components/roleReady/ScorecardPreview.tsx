import {
  IconCheck,
  IconMail,
  IconNotes,
  IconTarget,
  IconUsers,
} from "@/components/Icons";
import { VERDICT_LABEL } from "@/lib/roleTracks";

const EXAMPLE = [4, 3, 4, 5, 4];
const R = 34;
const C = 2 * Math.PI * R;

/**
 * Hero visual: what a learner receives after the live mock interview. The skills are a real track rubric;
 * the scores are illustrative and labelled “Example” so they are never read as a real learner’s result.
 * Both floating chips describe real steps: mock exam 2 must be passed to book, and the learner is emailed when the feedback is ready.
 */
export default function ScorecardPreview({
  role,
  minutes,
  skills,
}: {
  role: string;
  minutes: number;
  skills: string[];
}) {
  const rows = skills
    .slice(0, 5)
    .map((skill, i) => ({ skill, score: EXAMPLE[i] ?? 3 }));
  const total = rows.reduce((n, r) => n + r.score, 0);
  const max = rows.length * 5;
  const pct = Math.round((total / max) * 100);
  const best = rows.reduce((a, b) => (b.score > a.score ? b : a));
  const weakest = rows.reduce((a, b) => (b.score < a.score ? b : a));

  return (
    <div
      className="relative mx-auto w-full max-w-md lg:max-w-none"
      aria-label={`Example ${role} mock interview scorecard: ${total} out of ${max}, verdict ${VERDICT_LABEL.ready}`}
      role="img"
    >
      <div
        className="absolute -inset-6 rounded-[2.5rem] bg-gradient-to-br from-accent/25 via-brand/10 to-brand-teal/20 blur-3xl"
        aria-hidden="true"
      />

      {/* Floating status chips (decorative). */}
      <div
        className="animate-float absolute -top-5 -left-3 z-10 hidden items-center gap-2 rounded-2xl border border-white/15 bg-navy-900/80 px-3.5 py-2.5 text-xs font-semibold text-white shadow-xl shadow-black/30 backdrop-blur-md sm:flex lg:-left-8"
        aria-hidden="true"
      >
        <span className="grid h-6 w-6 place-items-center rounded-full bg-emerald-400/20 text-emerald-300">
          <IconCheck className="h-3.5 w-3.5" />
        </span>
        Mock exam 2 passed
      </div>
      <div
        className="animate-float-slow absolute -right-3 -bottom-8 z-10 hidden items-center gap-2 rounded-2xl border border-white/15 bg-navy-900/80 px-3.5 py-2.5 text-xs font-semibold text-white shadow-xl shadow-black/30 backdrop-blur-md sm:flex lg:-right-6"
        aria-hidden="true"
      >
        <span className="grid h-6 w-6 place-items-center rounded-full bg-accent/20 text-orange-300">
          <IconMail className="h-3.5 w-3.5" />
        </span>
        Feedback emailed to you
      </div>

      <div className="relative overflow-hidden rounded-[1.75rem] bg-white text-slate-700 shadow-2xl ring-1 shadow-black/40 ring-white/20">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 pt-6 sm:px-7 sm:pt-7">
          <div className="min-w-0">
            <p className="text-[11px] font-bold tracking-[0.16em] text-slate-500 uppercase">
              Example scorecard
            </p>
            <p className="mt-1 font-display text-xl leading-tight font-bold tracking-tight text-navy-900">
              {role} · mock interview
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
            </span>
            <IconUsers className="h-3.5 w-3.5" /> {minutes}-min live 1:1
          </span>
        </div>

        {/* Overall score and verdict */}
        <div className="mx-6 mt-5 flex items-center gap-5 rounded-2xl bg-gradient-to-br from-navy-900 to-navy-800 p-4 text-white sm:mx-7 sm:p-5">
          <div className="relative h-[5.5rem] w-[5.5rem] shrink-0">
            <svg
              viewBox="0 0 80 80"
              className="h-full w-full -rotate-90"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="scorecard-ring" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#fdba74" />
                  <stop offset="100%" stopColor="#f97316" />
                </linearGradient>
              </defs>
              <circle
                cx="40"
                cy="40"
                r={R}
                fill="none"
                stroke="rgb(255 255 255 / 0.12)"
                strokeWidth="7"
              />
              <circle
                cx="40"
                cy="40"
                r={R}
                fill="none"
                stroke="url(#scorecard-ring)"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={C}
                strokeDashoffset={C * (1 - total / max)}
                className="animate-ring-draw"
                style={{ ["--ring-from" as string]: `${C}` }}
              />
            </svg>
            <div className="absolute inset-0 grid place-items-center text-center">
              <div>
                <p className="font-display text-2xl leading-none font-bold tabular-nums">
                  {pct}%
                </p>
                <p className="mt-0.5 text-[10px] font-semibold text-slate-300 tabular-nums">
                  {total}/{max}
                </p>
              </div>
            </div>
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-bold tracking-[0.16em] text-slate-300 uppercase">
              Verdict
            </p>
            <p className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 px-3 py-1 text-sm font-semibold text-emerald-300 ring-1 ring-emerald-300/30">
              <IconCheck className="h-4 w-4" /> {VERDICT_LABEL.ready}
            </p>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
              Strongest:{" "}
              <span className="font-semibold text-white">{best.skill}</span>
              <br />
              Practise next:{" "}
              <span className="font-semibold text-orange-200">
                {weakest.skill}
              </span>
            </p>
          </div>
        </div>

        {/* Skill ratings as segmented meters */}
        <ul className="space-y-3 px-6 pt-5 sm:px-7">
          {rows.map(({ skill, score }, i) => {
            const top = skill === best.skill;
            return (
              <li key={skill} className="flex items-center gap-3">
                <span
                  className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg text-xs font-bold ${top ? "bg-orange-50 text-accent-deep ring-1 ring-orange-200" : "bg-slate-100 text-slate-500"}`}
                  aria-hidden="true"
                >
                  {top ? <IconTarget className="h-3.5 w-3.5" /> : i + 1}
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
                  <span className="min-w-0 text-sm font-medium text-navy-900 sm:flex-1 sm:truncate">
                    {skill}
                  </span>
                  <span className="flex shrink-0 gap-1" aria-hidden="true">
                    {[0, 1, 2, 3, 4].map((s) => (
                      <span
                        key={s}
                        className="h-2 w-7 overflow-hidden rounded-full bg-slate-100 sm:h-2.5 sm:w-6"
                      >
                        {s < score && (
                          <span
                            className={`animate-pip block h-full w-full rounded-full ${top ? "bg-gradient-to-r from-orange-400 to-accent" : "bg-gradient-to-r from-navy-800 to-navy-900"}`}
                            style={{
                              animationDelay: `${300 + i * 90 + s * 60}ms`,
                            }}
                          />
                        )}
                      </span>
                    ))}
                  </span>
                </span>
                <span className="w-9 shrink-0 text-right text-sm font-bold text-navy-900 tabular-nums">
                  {score}
                  <span className="font-medium text-slate-400">/5</span>
                </span>
              </li>
            );
          })}
        </ul>

        {/* Interviewer's note */}
        <div className="m-6 mt-5 flex gap-3 rounded-2xl bg-gradient-to-br from-orange-50 to-amber-50/40 p-4 ring-1 ring-orange-100 sm:mx-7 sm:mb-7">
          <span
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-accent-deep shadow-sm ring-1 ring-orange-100"
            aria-hidden="true"
          >
            <IconNotes className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-bold tracking-[0.14em] text-accent-deep uppercase">
              Interviewer’s note
            </p>
            <p className="mt-1 text-sm leading-relaxed text-slate-700">
              “Clear project story. Before your real interview, practise SQL
              joins under time pressure.”
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
