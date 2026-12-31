"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import Pic from "@/components/brainmap/Pic";
import { IconArrowLeft, IconArrowRight, IconCheck, IconEye, IconTimer } from "@/components/Icons";
import { BRAINMAP_MINUTES, BRAINMAP_QUESTIONS, BRAINMAP_RANK_DAY, BRAINMAP_REPORT_PATH, PARTS, SKILLS, type PartId, type TestQuestion } from "@/lib/brainmap/config";
import { saveBrainMap, startBrainMap, submitBrainMap } from "../actions";

type Answers = Record<string, number>;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** Memory pictures already shown are remembered in this browser, so a refresh doesn't give a second look. */
const seenKey = (attemptId: string) => `brainmap-seen-${attemptId}`;
function readSeen(attemptId: string): string[] {
  try {
    return JSON.parse(localStorage.getItem(seenKey(attemptId)) ?? "[]") as string[];
  } catch {
    return [];
  }
}

/** Every answer is also kept in this browser at once, so a refresh or dropped connection never loses the last few. */
const localKey = (attemptId: string) => `brainmap-answers-${attemptId}`;
function readLocal(attemptId: string, questions: TestQuestion[]): Answers {
  try {
    const raw = JSON.parse(localStorage.getItem(localKey(attemptId)) ?? "{}") as Record<string, unknown>;
    return Object.fromEntries(questions.flatMap((q) => (typeof raw[q.id] === "number" && q.options[raw[q.id] as number] ? [[q.id, raw[q.id] as number]] : [])));
  } catch {
    return {};
  }
}

export default function BrainTest({ name, resuming, preview }: { name: string; resuming: boolean; preview: boolean }) {
  const router = useRouter();
  const [run, setRun] = useState<{ id: string; endsAt: number; questions: TestQuestion[] } | null>(null);
  const [answers, setAnswers] = useState<Answers>({});
  const [seen, setSeen] = useState<string[]>([]);
  const [at, setAt] = useState(0);
  const [now, setNow] = useState(0);
  const [review, setReview] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const submitting = useRef(false);
  const latest = useRef<Answers>({});
  const top = useRef<HTMLDivElement>(null);

  const begin = () =>
    startTransition(async () => {
      setError("");
      const r = await startBrainMap().catch(() => null);
      if (!r) return setError("We couldn’t reach the server. Check your internet and try again.");
      if (!r.ok) {
        if (r.finished) return router.replace(BRAINMAP_REPORT_PATH);
        return setError(r.error);
      }
      const kept = { ...r.answers, ...readLocal(r.attemptId, r.questions) };
      latest.current = kept;
      setAnswers(kept);
      setSeen(readSeen(r.attemptId));
      const first = r.questions.findIndex((q) => kept[q.id] === undefined);
      setAt(first < 0 ? 0 : first);
      setReview(first < 0);
      setNow(Date.now());
      setRun({ id: r.attemptId, endsAt: Date.now() + r.msLeft, questions: r.questions });
    });

  const submit = useCallback(async () => {
    if (!run || submitting.current) return;
    submitting.current = true;
    setDone(true);
    setError("");
    const r = await submitBrainMap(run.id, latest.current).catch(() => ({ ok: false as const, error: "We couldn’t reach the server. Your answers are saved here. Check your internet and try again." }));
    if (r.ok) return router.replace(BRAINMAP_REPORT_PATH);
    submitting.current = false;
    setError(r.error);
  }, [run, router]);

  // The clock. The server keeps the real deadline; at zero the answers go in by themselves, once.
  const timedOut = useRef(false);
  useEffect(() => {
    if (!run) return;
    const t = setInterval(() => {
      setNow(Date.now());
      if (Date.now() >= run.endsAt && !timedOut.current) {
        timedOut.current = true;
        void submit();
      }
    }, 500);
    return () => clearInterval(t);
  }, [run, submit]);

  // Save shortly after each answer, so a flat battery loses nothing.
  useEffect(() => {
    if (!run || !Object.keys(answers).length) return;
    const t = setTimeout(() => {
      if (!submitting.current) void saveBrainMap(run.id, latest.current).catch(() => {});
    }, 900);
    return () => clearTimeout(t);
  }, [answers, run]);

  // Lock the page behind the test and warn before an accidental refresh.
  useEffect(() => {
    if (!run || done) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [run, done]);
  useEffect(() => {
    if (!run) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [run]);

  const go = (i: number) => {
    setReview(false);
    setAt(i);
    top.current?.scrollTo({ top: 0 });
  };
  const pick = (id: string, i: number) => {
    latest.current = { ...latest.current, [id]: i };
    try {
      if (run) localStorage.setItem(localKey(run.id), JSON.stringify(latest.current));
    } catch {}
    setAnswers(latest.current);
  };
  /** Written when the picture opens, so a refresh in the middle still counts as the one look. */
  const rememberLook = (id: string) => {
    if (!run) return;
    try {
      localStorage.setItem(seenKey(run.id), JSON.stringify([...new Set([...readSeen(run.id), id])]));
    } catch {}
  };
  const markSeen = (id: string) => setSeen((s) => (s.includes(id) ? s : [...s, id]));

  if (!run) {
    return (
      <div className="card mx-auto max-w-2xl p-6 sm:p-10">
        <h1 className="font-display text-3xl font-bold tracking-tight text-navy-900">{resuming ? `Welcome back, ${name}` : `Ready, ${name}?`}</h1>
        <p className="mt-2 text-lg text-slate-600">{resuming ? "Your test is still running and your answers are saved. Carry on from where you stopped." : "There is no syllabus. Read slowly, think in steps, and enjoy the puzzles."}</p>
        <ol className="mt-6 divide-y divide-slate-100 rounded-xl ring-1 ring-slate-200">
          {([1, 2, 3] as PartId[]).map((p) => (
            <li key={p} className="flex items-center gap-4 px-4 py-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-violet-100 font-display font-bold text-violet-800">{p}</span>
              <span className="flex-1 font-semibold text-navy-900">{PARTS[p].title}<span className="block text-sm font-normal text-slate-500">{PARTS[p].range}</span></span>
              <span className="text-right text-sm text-slate-600">{PARTS[p].level}<span className="block">{PARTS[p].points} {PARTS[p].points === 1 ? "point" : "points"} each</span></span>
            </li>
          ))}
        </ol>
        <ul className="mt-6 space-y-2.5 text-slate-700">
          {[
            `${BRAINMAP_QUESTIONS} questions in ${BRAINMAP_MINUTES} minutes. The clock doesn’t stop once you begin.`,
            "These puzzles are meant to be tough. Keep a pencil and paper for rough work, and skip a question if you are stuck: you can come back to it.",
            "You can take the test only once, so choose a quiet time and place.",
            "Some pictures show for a few seconds and then hide. You see them only once, so use your memory and don’t write them down.",
            "Wrong answers don’t lose points, so always try. If two students have equal points, the faster one ranks higher.",
            `Your report is ready as soon as you finish. Ranks come out on ${BRAINMAP_RANK_DAY}.`,
            "Do it on your own. The report is only useful if the answers are yours.",
          ].map((t) => (
            <li key={t} className="flex gap-3"><IconCheck className="mt-1 h-4 w-4 shrink-0 text-violet-700" /> {t}</li>
          ))}
        </ul>
        {preview && <p className="mt-5 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900 ring-1 ring-amber-200">Admin preview: this attempt isn’t ranked, gives a sample certificate and can be repeated.</p>}
        {error && <p role="alert" className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800 ring-1 ring-red-200">{error}</p>}
        <button type="button" onClick={begin} disabled={pending} className="btn-primary mt-7 w-full py-3.5 text-base">
          {pending ? "Getting your questions…" : resuming ? "Carry on with the test" : "Start the 25-minute test"} {!pending && <IconArrowRight className="h-4 w-4" />}
        </button>
      </div>
    );
  }

  const left = Math.max(0, Math.ceil((run.endsAt - now) / 1000));
  const q = run.questions[at];
  const count = run.questions.filter((x) => answers[x.id] !== undefined).length;
  const studying = !!q.study && !seen.includes(q.id);
  const last = at === run.questions.length - 1;

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="BrainMap AI test" className="fixed inset-0 z-[60] flex flex-col bg-violet-50 text-slate-700 select-none">
      <header className="border-b border-violet-100 bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-3">
          <p className="min-w-0 truncate font-display font-semibold text-navy-900">{review ? "Check your answers" : <>Part {q.part}: {PARTS[q.part].title}</>}</p>
          <p className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 font-display font-bold tabular-nums ${left <= 120 ? "bg-red-50 text-red-700" : "bg-violet-100 text-violet-900"}`}>
            <IconTimer className="h-4 w-4" /> <span className="sr-only">Time left </span>{clock(left)}
          </p>
        </div>
        <div className="h-1.5 bg-violet-100" role="progressbar" aria-label="Questions answered" aria-valuemin={0} aria-valuemax={run.questions.length} aria-valuenow={count}>
          <div className="h-full bg-violet-600 transition-[width] duration-300" style={{ width: `${(count / run.questions.length) * 100}%` }} />
        </div>
      </header>

      <div ref={top} className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl px-4 py-6 sm:py-10">
          {done ? (
            <div className="rounded-2xl bg-white p-8 text-center ring-1 ring-violet-100" role="status">
              <p className="font-display text-2xl font-bold text-navy-900">{error ? "Almost there" : "Drawing your BrainMap…"}</p>
              <p className="mt-2 text-slate-600">{error || "This takes a few seconds. Please keep this page open."}</p>
              {error && <button type="button" onClick={() => void submit()} className="btn-primary mt-6">Try again</button>}
            </div>
          ) : review ? (
            <div className="rounded-2xl bg-white p-6 ring-1 ring-violet-100 sm:p-8">
              <h2 className="font-display text-2xl font-bold text-navy-900">{count === run.questions.length ? "All 20 answered. Well done!" : `${run.questions.length - count} left to answer`}</h2>
              <p className="mt-1 text-slate-600">{count === run.questions.length ? "Tap a number to check an answer, or finish now." : "Tap an empty number to answer it. A good guess can still earn points."}</p>
              <ol className="mt-6 grid grid-cols-5 gap-3 sm:grid-cols-10">
                {run.questions.map((x, i) => {
                  const has = answers[x.id] !== undefined;
                  return (
                    <li key={x.id}>
                      <button type="button" onClick={() => go(i)} aria-label={`Question ${i + 1}, ${has ? "answered" : "not answered"}`}
                        className={`grid h-12 w-full place-items-center rounded-xl font-display font-bold ${has ? "bg-violet-600 text-white" : "border-2 border-dashed border-slate-400 bg-white text-slate-600"}`}>{i + 1}</button>
                    </li>
                  );
                })}
              </ol>
            </div>
          ) : studying ? (
            <Study key={q.id} q={q} onStart={() => rememberLook(q.id)} onDone={() => markSeen(q.id)} />
          ) : (
            <article key={q.id} aria-labelledby="bm-prompt">
              <p className="flex items-center gap-2 text-sm font-semibold" style={{ color: SKILLS[q.skill].color }}>
                <span className="rounded-full bg-navy-900 px-2.5 py-0.5 text-white">{at + 1} of {run.questions.length}</span> {SKILLS[q.skill].name}
              </p>
              {q.story && <p className="mt-4 text-lg leading-relaxed whitespace-pre-line text-slate-700">{q.story}</p>}
              {q.picture && <Pic p={q.picture} className="mx-auto mt-5 max-w-xl rounded-2xl bg-white p-4 ring-1 ring-violet-100 [&>svg]:mx-auto [&>svg]:max-h-52 sm:[&>svg]:max-h-64" />}
              <h2 id="bm-prompt" className="mt-5 font-display text-xl leading-snug font-bold text-navy-900 sm:text-2xl">{q.prompt}</h2>
              <div role="radiogroup" aria-labelledby="bm-prompt" className={`mt-5 grid gap-3 ${q.options[0].picture ? "grid-cols-2" : ""}`}>
                {q.options.map((o, i) => {
                  const on = answers[q.id] === i;
                  return (
                    <label key={i} className={`relative flex cursor-pointer items-center gap-3 rounded-2xl bg-white p-4 text-navy-900 ring-2 transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-violet-700 ${on ? "bg-violet-50 ring-violet-600" : "ring-slate-200 hover:ring-violet-300"} ${o.picture ? "flex-col gap-1! p-3! sm:p-4!" : ""}`}>
                      <input type="radio" name={q.id} checked={on} onChange={() => pick(q.id, i)} className="sr-only" />
                      <span aria-hidden="true" className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-bold ${on ? "bg-violet-600 text-white" : "bg-slate-100 text-slate-600"} ${o.picture ? "self-start" : ""}`}>{on ? <IconCheck className="h-4 w-4" /> : "ABCD"[i]}</span>
                      {o.picture ? <Pic p={o.picture} className="w-full max-w-36 [&>svg]:max-h-28" /> : <span className="flex-1 text-base leading-snug sm:text-lg">{o.text}</span>}
                    </label>
                  );
                })}
              </div>
            </article>
          )}
        </div>
      </div>

      {!done && (
        <footer className="border-t border-violet-100 bg-white pb-[env(safe-area-inset-bottom)]">
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
            {review ? (
              <>
                <button type="button" onClick={() => go(at)} className="btn-secondary min-h-12"><IconArrowLeft className="h-4 w-4" /> Back</button>
                <button type="button" onClick={() => void submit()} className="btn-primary min-h-12 px-6">Finish and see my BrainMap</button>
              </>
            ) : (
              <>
                <button type="button" onClick={() => go(at - 1)} disabled={at === 0} className="btn-secondary min-h-12"><IconArrowLeft className="h-4 w-4" /> Back</button>
                <button type="button" onClick={() => setReview(true)} className="min-h-12 px-2 text-sm font-semibold text-violet-800 hover:underline">{count}/{run.questions.length} answered</button>
                <button type="button" disabled={studying} onClick={() => (last ? setReview(true) : go(at + 1))} className="btn-primary min-h-12 px-6">{last ? "Review" : answers[q.id] === undefined ? "Skip" : "Next"} <IconArrowRight className="h-4 w-4" /></button>
              </>
            )}
          </div>
        </footer>
      )}
    </div>,
    document.body,
  );
}

/** Shows the picture once, for a few seconds, after the student says they are ready. */
function Study({ q, onStart, onDone }: { q: TestQuestion; onStart: () => void; onDone: () => void }) {
  const study = q.study!;
  const [left, setLeft] = useState<number | null>(null);
  const running = left !== null;
  const finish = useRef(onDone);
  useEffect(() => {
    finish.current = onDone;
  }, [onDone]);
  useEffect(() => {
    if (!running) return;
    const end = Date.now() + study.seconds * 1000;
    const t = setInterval(() => {
      const s = Math.ceil((end - Date.now()) / 1000);
      if (s <= 0) {
        clearInterval(t);
        finish.current();
      } else setLeft(s);
    }, 200);
    return () => {
      clearInterval(t);
      finish.current(); // leaving early uses up the look too
    };
  }, [running, study.seconds]);

  return (
    <div className="rounded-2xl bg-white p-6 text-center ring-1 ring-violet-100 sm:p-8">
      <p className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-amber-100 text-amber-800"><IconEye className="h-6 w-6" /></p>
      <h2 className="mt-4 font-display text-xl font-bold text-navy-900 sm:text-2xl">{study.intro}</h2>
      {running ? (
        <>
          <Pic p={study} className="mx-auto mt-5 max-w-xl [&>svg]:mx-auto [&>svg]:max-h-72" />
          <p className="mt-5 font-display text-3xl font-bold text-violet-800 tabular-nums">{left}</p>
        </>
      ) : (
        <>
          <p className="mt-2 text-slate-600">You get {study.seconds} seconds, and only one look.</p>
          <button type="button" onClick={() => { onStart(); setLeft(study.seconds); }} className="btn-primary mt-6 min-h-12 px-8 text-base">Show me</button>
        </>
      )}
    </div>
  );
}
