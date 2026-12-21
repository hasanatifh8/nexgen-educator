import { IconBadge, IconCheck, IconUsers } from "@/components/Icons";

/**
 * Hero visual: what a learner receives after the live mock interview. The skills are a real track rubric;
 * the scores are illustrative and labelled “Example” so they are never read as a real learner’s result.
 */
export default function ScorecardPreview({ role, minutes, skills }: { role: string; minutes: number; skills: string[] }) {
  const example = [4, 3, 4, 5, 4];
  return (
    <div className="relative mx-auto w-full max-w-md lg:max-w-none" aria-label={`Example ${role} mock interview scorecard`} role="img">
      <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-accent/20 via-white/5 to-brand/10 blur-2xl" aria-hidden="true" />
      <div className="relative rounded-3xl border border-white/10 bg-white p-6 text-slate-700 shadow-2xl shadow-black/30 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-[0.14em] text-slate-500 uppercase">Example scorecard</p>
            <p className="mt-1 font-display text-xl font-bold tracking-tight text-navy-900">{role} · mock interview</p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-accent-deep ring-1 ring-orange-200">
            <IconUsers className="h-3.5 w-3.5" /> {minutes}-min live 1:1
          </span>
        </div>

        <ul className="mt-6 space-y-3.5">
          {skills.slice(0, 5).map((s, i) => (
            <li key={s}>
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-navy-900">{s}</span>
                <span className="font-semibold text-slate-600 tabular-nums">{example[i]}/5</span>
              </div>
              <div className="mt-1.5 h-2 rounded-full bg-slate-100">
                <div className={`h-2 rounded-full ${i === 3 ? "bg-accent" : "bg-navy-900"}`} style={{ width: `${example[i] * 20}%` }} />
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-6 rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200/70">
          <p className="text-xs font-bold tracking-wide text-slate-500 uppercase">Interviewer’s note</p>
          <p className="mt-1 text-sm text-slate-700">“Clear project story. Before your real interview, practise SQL joins under time pressure.”</p>
        </div>

        <div className="mt-5 flex items-center gap-4 border-t border-slate-100 pt-5">
          {/* A stylised QR mark, not a scannable code. */}
          <svg viewBox="0 0 7 7" className="h-12 w-12 shrink-0 rounded-md bg-white p-1 ring-1 ring-slate-200" aria-hidden="true" shapeRendering="crispEdges">
            {"1110111100101111101011010001101011111010010111011".split("").map((b, i) => (b === "1" ? <rect key={i} x={i % 7} y={Math.floor(i / 7)} width="1" height="1" className="fill-navy-900" /> : null))}
          </svg>
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-sm font-semibold text-navy-900"><IconBadge className="h-4 w-4 text-accent" /> QR-verified certificate</p>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500"><IconCheck className="h-3.5 w-3.5 text-emerald-600" /> Employers check it in seconds on our site</p>
          </div>
        </div>
      </div>
    </div>
  );
}
