import { IconBadge, IconCheck, IconEye, IconShield, IconSparkles } from "../Icons";

/**
 * Students hero illustration: a phone with an AI "study buddy" that guides instead of handing over the answer,
 * surrounded by floating cards for the other things students learn (spotting fakes, safety, quizzes, a certificate).
 * Purely decorative, so it is hidden from screen readers.
 */
export default function StudentHeroArt() {
  return (
    <div className="relative mx-auto w-full max-w-md py-8 lg:max-w-none" aria-hidden="true">
      <div className="absolute inset-8 rounded-full bg-gradient-to-tr from-violet-500/40 via-brand-teal/20 to-accent/25 blur-3xl" />

      {/* Phone: AI study buddy chat */}
      <div className="animate-float relative mx-auto w-64 rounded-[2.4rem] bg-navy-950 p-2.5 shadow-2xl shadow-black/50 ring-1 ring-white/15 sm:w-72">
        <div className="relative overflow-hidden rounded-[2rem] bg-slate-50 text-navy-900">
          <span className="absolute top-2 left-1/2 h-1.5 w-14 -translate-x-1/2 rounded-full bg-navy-950/90" />
          <div className="flex items-center gap-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 px-4 pt-7 pb-3 text-white">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-white/20"><IconSparkles className="h-4 w-4" /></span>
            <span className="leading-tight">
              <span className="block text-sm font-bold">Study Buddy</span>
              <span className="flex items-center gap-1 text-[10px] text-violet-100"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Science · Class 8</span>
            </span>
          </div>
          <div className="space-y-2.5 px-3.5 py-4 text-[11px] leading-snug">
            <p className="ml-auto max-w-[80%] rounded-2xl rounded-br-md bg-violet-600 px-3 py-2 text-white">Why do plants need sunlight? Just give me the answer 🙏</p>
            <p className="max-w-[85%] rounded-2xl rounded-bl-md bg-white px-3 py-2 shadow-sm ring-1 ring-slate-200">Let’s work it out together! What do plants make in their leaves? 🌱</p>
            <p className="ml-auto max-w-[80%] rounded-2xl rounded-br-md bg-violet-600 px-3 py-2 text-white">Food… using sunlight, water and air?</p>
            <p className="max-w-[85%] rounded-2xl rounded-bl-md bg-white px-3 py-2 shadow-sm ring-1 ring-slate-200">Exactly! That’s <strong>photosynthesis</strong>. Now try writing it in your own words ✍️</p>
            <div className="flex w-14 items-center justify-center gap-1 rounded-2xl rounded-bl-md bg-white px-3 py-2.5 shadow-sm ring-1 ring-slate-200">
              {[0, 150, 300].map((d) => <span key={d} className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet-400" style={{ animationDelay: `${d}ms` }} />)}
            </div>
          </div>
          <div className="mx-3.5 mb-4 flex items-center gap-2 rounded-full bg-white px-3 py-2 text-[10px] text-slate-500 ring-1 ring-slate-200">
            Ask a doubt…
            <span className="ml-auto grid h-5 w-5 place-items-center rounded-full bg-violet-600 text-white"><IconSparkles className="h-3 w-3" /></span>
          </div>
        </div>
      </div>

      {/* Spot the fake */}
      <div className="animate-float-slow absolute top-0 -left-2 w-44 -rotate-6 rounded-2xl bg-white p-3 text-navy-900 shadow-xl shadow-black/30 sm:-left-6 lg:-left-10">
        <p className="flex items-center gap-1.5 text-[10px] font-bold tracking-wide text-violet-700 uppercase"><IconEye className="h-3.5 w-3.5" /> Real or AI-made?</p>
        <div className="mt-2 grid grid-cols-2 gap-1.5">
          <span className="h-12 rounded-lg bg-gradient-to-br from-sky-300 via-emerald-200 to-amber-200" />
          <span className="relative h-12 rounded-lg bg-gradient-to-br from-fuchsia-300 via-violet-300 to-sky-300 ring-2 ring-accent">
            <span className="absolute -top-1.5 -right-1.5 rounded-full bg-accent-strong px-1.5 text-[9px] font-bold text-white">AI</span>
          </span>
        </div>
        <p className="mt-1.5 text-[10px] font-semibold text-emerald-700">✓ You spotted the fake!</p>
      </div>

      {/* Parent approved */}
      <div className="animate-float-slow absolute top-12 -right-2 flex items-center gap-2 rounded-full bg-white py-1.5 pr-3.5 pl-1.5 text-navy-900 shadow-xl shadow-black/30 sm:-right-4 lg:right-0">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-emerald-500 text-white"><IconShield className="h-3.5 w-3.5" /></span>
        <span className="text-[11px] leading-tight">
          <span className="block font-bold">Parent approved</span>
          <span className="text-slate-600">Safe account</span>
        </span>
      </div>

      {/* Quiz streak */}
      <div className="animate-float absolute bottom-16 -left-2 w-40 rounded-2xl border border-white/10 bg-navy-800/95 p-3 text-white shadow-xl backdrop-blur sm:-left-8 lg:-left-12">
        <p className="text-[10px] font-bold tracking-wide text-accent uppercase">Quiz streak 🔥</p>
        <p className="mt-0.5 font-display text-lg font-bold">5 days</p>
        <div className="mt-2 flex gap-1">
          {[1, 1, 1, 1, 1, 0, 0].map((on, i) => <span key={i} className={`h-1.5 flex-1 rounded-full ${on ? "bg-accent" : "bg-white/15"}`} />)}
        </div>
      </div>

      {/* Certificate */}
      <div className="animate-float-slow absolute -right-2 bottom-6 w-44 rotate-3 rounded-2xl bg-gradient-to-br from-amber-50 to-white p-3 text-navy-900 shadow-xl shadow-black/30 ring-1 ring-amber-200 sm:-right-6 lg:right-0">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-amber-400 text-white"><IconBadge className="h-4 w-4" /></span>
          <span className="text-[11px] leading-tight">
            <span className="block font-bold">Certificate earned</span>
            <span className="text-slate-600">AI-Ready Student</span>
          </span>
        </div>
        <p className="mt-2 flex items-center gap-1 text-[10px] font-semibold text-emerald-700"><IconCheck className="h-3 w-3" /> Verified with QR</p>
      </div>
    </div>
  );
}
