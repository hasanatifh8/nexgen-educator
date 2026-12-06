"use client";

import { useEffect, useRef, useState } from "react";
import { IconArrowRight, IconCheck, IconPencil, IconSparkles } from "@/components/Icons";
import { BOARDS, GOALS, STAGES, TEACH_SUBJECTS, TECH, type LearningProfile } from "@/lib/personalise";
import { savePersonalisationAction } from "../actions";

type Course = { id: string; title: string; lessons: number; stories: number; classMentions: number; activities: number };
type Props = { course: Course; firstName: string; profile?: LearningProfile; edit: boolean; next: string };
type Answers = Partial<LearningProfile>;
type ChoiceKey = "stage" | "subject" | "board" | "tech" | "goal";

const QUESTIONS: { key: "name" | ChoiceKey; title: string; hint: string }[] = [
  { key: "name", title: "What should we call you in the lessons?", hint: "We’ll use it in the stories and examples, so they feel like your own classroom." },
  { key: "stage", title: "Which classes do you teach?", hint: "Pick the one you teach most." },
  { key: "subject", title: "What do you mainly teach?", hint: "Class teachers can choose “All subjects”." },
  { key: "board", title: "Which board does your school follow?", hint: "Choose “Other / not sure” if you are not sure." },
  { key: "tech", title: "How comfortable are you with technology?", hint: "There is no wrong answer — we set the pace for you." },
  { key: "goal", title: "What matters most to you right now?", hint: "It helps us keep you motivated." },
];

const OPTIONS: Record<ChoiceKey, [string, string, string?][]> = {
  stage: Object.entries(STAGES).map(([k, v]) => [k, v.label]),
  subject: Object.entries(TEACH_SUBJECTS).map(([k, v]) => [k, v]),
  board: Object.entries(BOARDS).map(([k, v]) => [k, v]),
  tech: Object.entries(TECH).map(([k, v]) => [k, v.label, v.hint]),
  goal: Object.entries(GOALS).map(([k, v]) => [k, v]),
};

/**
 * One-question-at-a-time personalisation, then a short “preparing your course” sequence. Every step shown
 * in the sequence is something that really changes for this learner (see lib/personalise.ts).
 */
export default function PersonaliseFlow({ course, firstName, profile, edit, next }: Props) {
  const [mode, setMode] = useState<"confirm" | "questions" | "preparing">(profile && !edit ? "confirm" : "questions");
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>(profile ?? { name: firstName });
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => headingRef.current?.focus({ preventScroll: true }), [step, mode]);

  const q = QUESTIONS[step];
  const choose = (key: ChoiceKey, value: string) => {
    setAnswers((a) => ({ ...a, [key]: value }));
    setTimeout(() => (step < QUESTIONS.length - 1 ? setStep(step + 1) : prepare({ ...answers, [key]: value })), 220);
  };

  const prepare = (a: Answers | null) => {
    setError("");
    setSaved(false);
    setMode("preparing");
    savePersonalisationAction(course.id, a)
      .then((r) => {
        if (r.ok) return setSaved(true);
        setError(r.error);
        setMode(a ? "questions" : "confirm");
      })
      .catch(() => {
        setError("We couldn’t save your answers. Check your connection and try again.");
        setMode(a ? "questions" : "confirm");
      });
  };

  if (mode === "preparing") {
    const p = (answers as LearningProfile) ?? profile;
    return <Preparing course={course} profile={{ ...profile, ...p } as LearningProfile} ready={saved} onDone={() => window.location.assign(next)} />;
  }

  return (
    <div className="mx-auto max-w-2xl">
      {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700 ring-1 ring-red-200">{error}</p>}

      {mode === "confirm" && profile ? (
        <div className="card p-6 sm:p-9">
          <p className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-accent-strong uppercase"><IconSparkles className="h-4 w-4" /> Made for you</p>
          <h1 ref={headingRef} tabIndex={-1} className="mt-2 font-display text-2xl font-bold text-navy-900 outline-none sm:text-3xl">
            Welcome to {course.title}, {profile.name}!
          </h1>
          <p className="mt-2 text-slate-600">We’ll prepare this course using your answers:</p>
          <ul className="mt-5 flex flex-wrap gap-2">
            {[STAGES[profile.stage].label, TEACH_SUBJECTS[profile.subject], BOARDS[profile.board], TECH[profile.tech].label].map((t) => (
              <li key={t} className="rounded-full bg-sky-50 px-3 py-1.5 text-sm font-semibold text-brand-ink ring-1 ring-sky-100">{t}</li>
            ))}
          </ul>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button type="button" onClick={() => prepare(null)} className="btn-primary flex-1 py-3.5 text-base">Prepare my course <IconArrowRight className="h-4 w-4" /></button>
            <button type="button" onClick={() => { setMode("questions"); setStep(0); }} className="btn-secondary py-3.5"><IconPencil className="h-4 w-4" /> Change my answers</button>
          </div>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="h-1.5 bg-slate-100">
            <div className="h-1.5 bg-gradient-to-r from-accent to-amber-400 transition-all duration-300" style={{ width: `${((step + 1) / QUESTIONS.length) * 100}%` }} />
          </div>
          <div className="p-6 sm:p-9">
            <p className="text-xs font-bold tracking-wide text-accent-strong uppercase">
              {step === 0 && !profile ? `Let’s make this course yours · ` : ""}Question {step + 1} of {QUESTIONS.length}
            </p>
            <h1 ref={headingRef} tabIndex={-1} className="mt-2 font-display text-2xl font-bold text-navy-900 outline-none sm:text-3xl">{q.title}</h1>
            <p className="mt-2 text-slate-600">{q.hint}</p>

            {q.key === "name" ? (
              <form onSubmit={(e) => { e.preventDefault(); if ((answers.name ?? "").trim()) setStep(1); }} className="mt-6">
                <label htmlFor="pname" className="sr-only">Your name</label>
                <input
                  id="pname"
                  value={answers.name ?? ""}
                  onChange={(e) => setAnswers((a) => ({ ...a, name: e.target.value }))}
                  maxLength={30}
                  autoComplete="given-name"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3.5 text-lg font-semibold text-navy-900 outline-none focus:border-brand focus:ring-4 focus:ring-sky-100"
                />
                <p className="mt-2 text-sm text-slate-500">e.g. “Priya”, “Priya ma’am” or “Mr. Sharma”</p>
                <button type="submit" disabled={!(answers.name ?? "").trim()} className="btn-primary mt-6 w-full py-3.5 text-base disabled:opacity-50">
                  Continue <IconArrowRight className="h-4 w-4" />
                </button>
              </form>
            ) : (
              <div className={`mt-6 grid gap-3 ${OPTIONS[q.key].length > 5 ? "sm:grid-cols-2" : ""}`}>
                {OPTIONS[q.key].map(([value, text, hint]) => {
                  const on = answers[q.key] === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => choose(q.key as ChoiceKey, value)}
                      aria-pressed={on}
                      className={`flex min-h-14 items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all active:scale-[0.99] ${on ? "border-brand bg-sky-50 ring-2 ring-sky-100" : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"}`}
                    >
                      <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full ${on ? "bg-brand text-white" : "ring-1 ring-slate-300"}`}>{on && <IconCheck className="h-3.5 w-3.5" />}</span>
                      <span>
                        <span className="block font-semibold text-navy-900">{text}</span>
                        {hint && <span className="block text-sm text-slate-500">{hint}</span>}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {step > 0 && (
              <button type="button" onClick={() => setStep(step - 1)} className="mt-6 text-sm font-semibold text-slate-500 hover:text-navy-900">← Back</button>
            )}
          </div>
        </div>
      )}
      {mode !== "confirm" && step === 0 && (
        <p className="mt-4 text-center text-xs text-slate-500">{QUESTIONS.length} quick questions · about 30 seconds · you can change your answers any time</p>
      )}
    </div>
  );
}

/** The “preparing your course” sequence: each line is a real change, ticked off one by one. */
function Preparing({ course, profile, ready, onDone }: { course: Course; profile: LearningProfile; ready: boolean; onDone: () => void }) {
  const steps = [
    "Reading your answers",
    course.stories > 0 && `Writing you into ${course.stories} ${course.stories === 1 ? "story" : "stories"}`,
    course.classMentions > 0 && profile.stage !== "none" && `Setting the examples in your ${STAGES[profile.stage].cls}`,
    profile.tech === "new" && course.activities > 0 && `Adding step-by-step help to ${course.activities} hands-on ${course.activities === 1 ? "activity" : "activities"}`,
    "Getting your first lesson ready",
  ].filter(Boolean) as string[];
  const [done, setDone] = useState(0);
  // The last step only ticks once the answers are really saved.
  const finished = done >= steps.length && ready;

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const each = reduced ? 250 : 850;
    // Ticks up to the second-last step; the last one completes only once the answers are saved (never moves back).
    const t = setInterval(() => setDone((d) => (d >= steps.length - 1 ? d : d + 1)), each);
    return () => clearInterval(t);
  }, [steps.length]);

  useEffect(() => {
    if (ready && done >= steps.length - 1) {
      const t = setTimeout(() => setDone(steps.length), 600);
      return () => clearTimeout(t);
    }
  }, [ready, done, steps.length]);

  useEffect(() => {
    if (!finished) return;
    const t = setTimeout(onDone, 900);
    return () => clearTimeout(t);
  }, [finished, onDone]);

  const pct = Math.round((done / steps.length) * 100);
  return (
    <div className="mx-auto max-w-xl">
      <div className="relative overflow-hidden rounded-3xl bg-navy-900 p-8 text-white shadow-2xl sm:p-10">
        <div className="bg-grid absolute inset-0" aria-hidden="true" />
        <div className="absolute -top-24 -right-20 h-72 w-72 animate-pulse rounded-full bg-brand/30 blur-3xl" aria-hidden="true" />
        <div className="relative">
          <div className="relative mx-auto grid h-24 w-24 place-items-center">
            <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden="true">
              <circle cx="50" cy="50" r="44" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="8" />
              <circle cx="50" cy="50" r="44" fill="none" stroke="url(#pg)" strokeWidth="8" strokeLinecap="round" strokeDasharray={`${(pct / 100) * 276.5} 276.5`} className="transition-all duration-700" />
              <defs><linearGradient id="pg" x1="0" x2="1"><stop offset="0" stopColor="#f97316" /><stop offset="1" stopColor="#06b6d4" /></linearGradient></defs>
            </svg>
            {finished ? <IconCheck className="h-10 w-10 text-brand-teal" /> : <IconSparkles className="h-9 w-9 animate-pulse text-amber-300" />}
          </div>
          <h1 className="mt-6 text-center font-display text-2xl font-bold text-balance" aria-live="polite">
            {finished ? `Ready, ${profile.name}! Let’s begin.` : `Preparing your course, ${profile.name}…`}
          </h1>
          <p className="mt-1 text-center text-sm text-slate-300">{course.title}</p>
          <ul className="mt-8 space-y-3">
            {steps.map((s, i) => {
              const state = i < done ? "done" : i === done ? "now" : "todo";
              return (
                <li key={s} className={`flex items-center gap-3 text-sm transition-opacity duration-500 ${state === "todo" ? "opacity-40" : "opacity-100"}`}>
                  <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full ${state === "done" ? "bg-brand-teal text-navy-950" : "ring-1 ring-white/30"}`}>
                    {state === "done" ? <IconCheck className="h-3.5 w-3.5" /> : state === "now" ? <span className="h-2 w-2 animate-ping rounded-full bg-amber-300" /> : null}
                  </span>
                  <span className={state === "done" ? "text-white" : "text-slate-300"}>{s}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
