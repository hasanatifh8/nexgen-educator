"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { IconArrowRight, IconBadge, IconBook, IconCheck, IconClock, IconLock, IconShield, IconSparkles, IconTimer, IconX } from "../Icons";

/**
 * “How it works” as a guided tour: three steps that play through on their own (pausing on hover, when
 * scrolled away, or once someone picks a step), each with a small live preview of what that step feels like.
 */

const STEP_MS = 6500;

const STEPS = [
  {
    key: "learn",
    icon: IconBook,
    title: "Learn",
    body: "Short, self-paced lessons with examples, activities and quick checks — on any phone.",
    chips: ["10–15 min lessons", "Any phone", "Personalised for you"],
    tone: { dot: "bg-sky-500", ring: "ring-sky-200", soft: "bg-sky-50 text-sky-700", bar: "from-sky-400 to-brand-teal", text: "text-sky-600" },
  },
  {
    key: "test",
    icon: IconTimer,
    title: "Test",
    body: "A fair, timed online exam with shuffled questions when you finish a programme.",
    chips: ["Timed & shuffled", "70% to pass", "Retake if needed"],
    tone: { dot: "bg-accent", ring: "ring-orange-200", soft: "bg-orange-50 text-orange-700", bar: "from-amber-400 to-accent", text: "text-accent-strong" },
  },
  {
    key: "certify",
    icon: IconBadge,
    title: "Get certified",
    body: "A certificate with a QR code and credential ID that anyone can verify.",
    chips: ["QR + credential ID", "Verified in seconds", "Add to LinkedIn"],
    tone: { dot: "bg-emerald-500", ring: "ring-emerald-200", soft: "bg-emerald-50 text-emerald-700", bar: "from-emerald-400 to-teal-500", text: "text-emerald-600" },
  },
] as const;

/* ---------- Step previews ---------- */

function LearnPreview() {
  const [pick, setPick] = useState<number | null>(null);
  const options = ["“Make a lesson plan on fractions.”", "“Make a 40-minute Class 5 lesson plan on fractions with a pizza activity and 3 exit questions.”"];
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
        <span className="flex items-center gap-1.5"><IconBook className="h-4 w-4 text-sky-500" /> Lesson 3 of 12</span>
        <span className="flex items-center gap-1"><IconClock className="h-3.5 w-3.5" /> 12 min</span>
      </div>
      <p className="font-display text-lg leading-snug font-bold text-navy-900">Plan a lesson with AI in 5 minutes</p>
      <div className="h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full w-2/5 rounded-full bg-gradient-to-r from-sky-400 to-brand-teal" /></div>
      <div className="space-y-2" aria-hidden="true">
        <div className="h-2.5 w-full rounded bg-slate-100" />
        <div className="h-2.5 w-11/12 rounded bg-slate-100" />
        <div className="h-2.5 w-4/6 rounded bg-slate-100" />
      </div>
      <div className="rounded-xl bg-sky-50/70 p-4 ring-1 ring-sky-100">
        <p className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-sky-700 uppercase"><IconSparkles className="h-3.5 w-3.5" /> Quick check — try it</p>
        <p className="mt-1 text-sm font-semibold text-navy-900">Which prompt gets a better lesson plan?</p>
        <div className="mt-3 grid gap-2">
          {options.map((o, i) => {
            const chosen = pick === i;
            const right = i === 1;
            return (
              <button key={o} type="button" onClick={() => setPick(i)} aria-pressed={chosen}
                className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-left text-xs transition ${
                  pick === null ? "border-slate-200 bg-white hover:border-sky-300" : chosen ? (right ? "border-emerald-300 bg-emerald-50" : "border-red-300 bg-red-50") : right ? "border-emerald-200 bg-white" : "border-slate-200 bg-white opacity-60"
                }`}>
                <span className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full text-[10px] font-bold ${pick !== null && right ? "bg-emerald-500 text-white" : chosen ? "bg-red-500 text-white" : "bg-slate-100 text-slate-500"}`}>
                  {pick !== null && right ? <IconCheck className="h-3 w-3" /> : chosen ? <IconX className="h-3 w-3" /> : String.fromCharCode(65 + i)}
                </span>
                <span className="text-slate-700">{o}</span>
              </button>
            );
          })}
        </div>
        {pick !== null && (
          <p className="animate-fade-up mt-3 text-xs text-slate-600" role="status">
            {pick === 1 ? "Exactly! " : "Close — "}clear details (class, time, activity, questions) get you a plan you can use tomorrow.
          </p>
        )}
      </div>
    </div>
  );
}

function TestPreview({ running }: { running: boolean }) {
  const [left, setLeft] = useState(29 * 60 + 47);
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setLeft((s) => (s > 0 ? s - 1 : 29 * 60 + 59)), 1000);
    return () => clearInterval(t);
  }, [running]);
  const total = 30 * 60;
  const pct = left / total;
  const r = 22;
  const c = 2 * Math.PI * r;
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-500">Certification exam</p>
          <p className="font-display text-lg font-bold text-navy-900">Question 7 of 25</p>
        </div>
        <div className="relative grid h-16 w-16 place-items-center" role="timer" aria-label={`${Math.floor(left / 60)} minutes left`}>
          <svg viewBox="0 0 56 56" className="absolute inset-0 -rotate-90" aria-hidden="true">
            <circle cx="28" cy="28" r={r} fill="none" stroke="#fde7d6" strokeWidth="5" />
            <circle cx="28" cy="28" r={r} fill="none" stroke="#f97316" strokeWidth="5" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct)} style={{ transition: "stroke-dashoffset 1s linear" }} />
          </svg>
          <span className="font-mono text-xs font-bold text-navy-900 tabular-nums">{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</span>
        </div>
      </div>
      <div className="flex gap-1" aria-hidden="true">
        {Array.from({ length: 25 }, (_, i) => (
          <span key={i} className={`h-1.5 flex-1 rounded-full ${i < 6 ? "bg-accent" : i === 6 ? "bg-amber-300" : "bg-slate-100"}`} />
        ))}
      </div>
      <p className="text-sm font-semibold text-navy-900">A student submits an essay that an AI tool wrote. What is the best first step?</p>
      <div className="grid gap-2 text-xs">
        {["Give zero marks immediately", "Talk with the student and ask them to explain their work", "Ignore it", "Ban AI tools in class"].map((o, i) => (
          <div key={o} className={`flex items-center gap-2 rounded-lg border px-3 py-2 ${i === 1 ? "border-accent bg-orange-50 font-semibold text-navy-900" : "border-slate-200 text-slate-600"}`}>
            <span className={`h-3.5 w-3.5 shrink-0 rounded-full border-2 ${i === 1 ? "border-accent bg-accent shadow-[inset_0_0_0_2px_white]" : "border-slate-300"}`} />
            {o}
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2 text-[11px] font-semibold">
        <span className="flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-slate-600"><IconSparkles className="h-3 w-3" /> Shuffled for every learner</span>
        <span className="flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-slate-600"><IconLock className="h-3 w-3" /> Copy-protected</span>
      </div>
    </div>
  );
}

/** A decorative QR-like pattern (deterministic, so server and browser render the same). */
function QrPattern() {
  const n = 15;
  const finders = [[0, 0], [n - 5, 0], [0, n - 5]];
  const inFinder = (x: number, y: number) => finders.find(([fx, fy]) => x >= fx - 1 && x <= fx + 5 && y >= fy - 1 && y <= fy + 5);
  let seed = 11;
  const rand = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const cells: ReactNode[] = [];
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const f = inFinder(x, y);
      let on: boolean;
      if (f) {
        const dx = x - f[0], dy = y - f[1];
        const inside = dx >= 0 && dx <= 4 && dy >= 0 && dy <= 4;
        on = inside && (dx === 0 || dx === 4 || dy === 0 || dy === 4 || (dx === 2 && dy === 2));
      } else on = rand() > 0.5;
      if (on) cells.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />);
    }
  return (
    <svg viewBox={`0 0 ${n} ${n}`} className="h-full w-full" fill="#0f2a4a" shapeRendering="crispEdges" aria-hidden="true">
      {cells}
    </svg>
  );
}

function CertifyPreview() {
  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-xl border-2 border-navy-900/90 bg-gradient-to-br from-white to-amber-50/60 p-5">
        <div className="absolute inset-1.5 rounded-lg border border-amber-300/70" aria-hidden="true" />
        <div className="relative">
          <p className="text-center text-[10px] font-bold tracking-[0.25em] text-amber-700 uppercase">Certificate of achievement</p>
          <p className="mt-2 text-center font-display text-xl font-bold text-navy-900">Priya Sharma</p>
          <p className="mt-1 text-center text-xs text-slate-600">has successfully completed</p>
          <p className="mt-1 text-center text-sm font-semibold text-navy-900">AI-Empowered Science Educator</p>
          <div className="mt-4 flex items-end justify-between gap-3">
            <div className="text-[10px] leading-relaxed text-slate-500">
              <p>Score <span className="font-semibold text-navy-900">88%</span></p>
              <p>ID <span className="font-mono font-semibold text-navy-900">NGE-7K4Q-2F9M</span></p>
            </div>
            <div className="relative h-16 w-16 overflow-hidden rounded bg-white p-1 ring-1 ring-slate-200">
              <QrPattern />
              <span className="animate-scan absolute inset-x-0 h-0.5 bg-emerald-400 shadow-[0_0_8px_2px_rgba(52,211,153,0.7)]" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-3 rounded-xl bg-emerald-50 p-3 ring-1 ring-emerald-200">
        <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-full bg-emerald-500 text-white">
          <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400/50 motion-reduce:hidden" aria-hidden="true" />
          <IconShield className="relative h-4 w-4" />
        </span>
        <div className="min-w-0 text-xs">
          <p className="font-semibold text-emerald-900">Verified certificate</p>
          <p className="text-emerald-800/80">Any school can scan the QR and confirm it in seconds.</p>
        </div>
      </div>
    </div>
  );
}

/* ---------- Section ---------- */

export default function LearnTestCertify() {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const [hovering, setHovering] = useState(false);
  const [visible, setVisible] = useState(false);
  const [motionOk, setMotionOk] = useState(false);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const update = () => setMotionOk(mq.matches);
    update();
    mq.addEventListener("change", update);
    const el = ref.current;
    const io = el ? new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 }) : null;
    if (el && io) io.observe(el);
    return () => {
      mq.removeEventListener("change", update);
      io?.disconnect();
    };
  }, []);

  const playing = auto && motionOk && visible && !hovering;
  const choose = (i: number) => {
    setActive(i);
    setAuto(false); // the visitor is in control now
  };
  const step = STEPS[active];

  return (
    <section ref={ref} aria-labelledby="how-title" className="relative overflow-hidden bg-gradient-to-b from-white via-sky-50/50 to-white py-20 lg:py-24">
      <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-sky-200/40 blur-3xl" aria-hidden="true" />
      <div className="absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-orange-200/30 blur-3xl" aria-hidden="true" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow">How it works</span>
          <h2 id="how-title" className="section-title mt-4">
            <span className="text-sky-600">Learn.</span> <span className="text-accent">Test.</span> <span className="text-emerald-600">Get certified.</span>
          </h2>
          <p className="section-lede">The same simple path for teachers, students and developers — with courses written for each. Tap a step to see it.</p>
        </div>

        <div className="mt-12 grid items-start gap-8 lg:grid-cols-[1fr_1.05fr] lg:gap-12" onMouseEnter={() => setHovering(true)} onMouseLeave={() => setHovering(false)} onFocus={() => setHovering(true)} onBlur={() => setHovering(false)}>
          <div role="tablist" aria-label="Steps" className="relative grid grid-cols-3 gap-2 lg:grid-cols-1 lg:gap-4">
            {/* Connector line behind the step numbers (desktop) */}
            <span className="absolute top-10 bottom-10 left-[2.15rem] hidden w-0.5 bg-slate-200 lg:block" aria-hidden="true">
              <span className="block w-full bg-gradient-to-b from-sky-400 via-accent to-emerald-500 transition-all duration-700" style={{ height: `${(active / (STEPS.length - 1)) * 100}%` }} />
            </span>
            {STEPS.map((s, i) => {
              const Icon = s.icon;
              const on = i === active;
              const done = i < active;
              return (
                <button
                  key={s.key}
                  type="button"
                  role="tab"
                  id={`how-tab-${s.key}`}
                  aria-selected={on}
                  aria-controls="how-panel"
                  onClick={() => choose(i)}
                  className={`group relative overflow-hidden rounded-2xl border bg-white p-3 text-left transition-all duration-300 lg:p-5 ${
                    on ? `border-transparent shadow-xl shadow-slate-200/70 ring-2 ${s.tone.ring} lg:translate-x-2` : "border-slate-200 hover:-translate-y-0.5 hover:shadow-md"
                  }`}
                >
                  <div className="flex flex-col items-center gap-2 lg:flex-row lg:items-start lg:gap-4">
                    <span className={`relative grid h-11 w-11 shrink-0 place-items-center rounded-xl transition-colors ${on ? `${s.tone.dot} text-white` : done ? "bg-slate-800 text-white" : "bg-slate-100 text-slate-500 group-hover:bg-slate-200"}`}>
                      {done ? <IconCheck className="h-5 w-5" /> : <Icon className="h-5 w-5" />}
                      <span className="absolute -top-1.5 -right-1.5 grid h-5 w-5 place-items-center rounded-full bg-white text-[10px] font-bold text-navy-900 shadow ring-1 ring-slate-200">{i + 1}</span>
                    </span>
                    <span className="min-w-0 text-center lg:text-left">
                      <span className={`block font-display text-sm font-bold sm:text-base lg:text-lg ${on ? "text-navy-900" : "text-slate-700"}`}>{s.title}</span>
                      <span className="mt-1 hidden text-sm text-slate-600 lg:block">{s.body}</span>
                      {on && (
                        <span className="mt-3 hidden flex-wrap gap-1.5 lg:flex">
                          {s.chips.map((c) => <span key={c} className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${s.tone.soft}`}>{c}</span>)}
                        </span>
                      )}
                    </span>
                  </div>
                  {/* Auto-play progress: when it fills, the next step opens */}
                  {on && auto && motionOk && (
                    <span className="absolute inset-x-0 bottom-0 h-1 bg-slate-100" aria-hidden="true">
                      <span
                        key={`${active}`}
                        className={`block h-full bg-gradient-to-r ${s.tone.bar}`}
                        style={{ animation: `how-fill ${STEP_MS}ms linear forwards`, animationPlayState: playing ? "running" : "paused" }}
                        onAnimationEnd={() => setActive((a) => (a + 1) % STEPS.length)}
                      />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div id="how-panel" role="tabpanel" aria-labelledby={`how-tab-${step.key}`} className="relative">
            <div className={`absolute -inset-3 rounded-[2rem] bg-gradient-to-br ${step.tone.bar} opacity-15 blur-xl transition-all duration-500`} aria-hidden="true" />
            <div className="relative rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl shadow-slate-200/80 sm:p-7">
              <div className="mb-5 flex items-center justify-between gap-3 lg:hidden">
                <p className="text-sm text-slate-600">{step.body}</p>
              </div>
              <div key={step.key} className="animate-fade-up">
                {active === 0 && <LearnPreview />}
                {active === 1 && <TestPreview running={visible && motionOk} />}
                {active === 2 && <CertifyPreview />}
              </div>
            </div>
            <div className="mt-4 flex items-center justify-center gap-2" aria-hidden="true">
              {STEPS.map((s, i) => (
                <span key={s.key} className={`h-2 rounded-full transition-all duration-300 ${i === active ? `w-6 ${s.tone.dot}` : "w-2 bg-slate-300"}`} />
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/register" className="btn-primary px-6 py-3.5 text-base">Start step 1 — it’s free <IconArrowRight className="h-4 w-4" /></Link>
          <Link href="/find-my-course" className="btn-secondary px-6 py-3.5 text-base"><IconSparkles className="h-4 w-4" /> Find my course</Link>
        </div>
      </div>
    </section>
  );
}
