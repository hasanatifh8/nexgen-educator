"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { ScoreRing } from "@/components/ExamEngine";
import { IconCheck, IconRefresh, IconTimer, IconX } from "@/components/Icons";
import { PRACTICE_ATTEMPT_POLICY } from "@/lib/roleTracks";
import { startPractice, submitPractice, type PracticeQuestion, type PracticeResult } from "./actions";

type Props = { programId: string; role: string; minutes: number; passPercent: number; questionCount: number; hubHref: string };
type Done = Extract<PracticeResult, { ok: true }>;

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const LETTERS = "ABCDEFGH";

/** Mock exam 1: a timed practice paper. Every answer and explanation is shown afterwards, pass or fail. */
export default function PracticeExam({ programId, role, minutes, passPercent, questionCount, hubHref }: Props) {
  const [questions, setQuestions] = useState<PracticeQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, number | null>>({});
  const [token, setToken] = useState("");
  const [endsAt, setEndsAt] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [result, setResult] = useState<Done | null>(null);
  const [attemptsLeft, setAttemptsLeft] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const submitted = useRef(false);

  const begin = () =>
    start(async () => {
      setError("");
      const r = await startPractice(programId);
      if (!r.ok) return setError(r.error);
      submitted.current = false;
      setQuestions(r.questions);
      setAnswers({});
      setToken(r.token);
      setEndsAt(r.endsAt);
      setAttemptsLeft(r.attemptsLeft);
      setResult(null);
      window.scrollTo({ top: 0 });
    });

  const submit = useCallback(() => {
    if (submitted.current) return;
    submitted.current = true;
    start(async () => {
      const r = await submitPractice(token, answers);
      if (!r.ok) {
        submitted.current = false;
        return setError(r.error);
      }
      setResult(r);
      window.scrollTo({ top: 0 });
    });
  }, [token, answers]);

  const running = !!token && !result;
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [running]);
  const left = Math.max(0, Math.round((endsAt - now) / 1000));
  useEffect(() => {
    if (running && endsAt && left === 0) submit();
  }, [running, endsAt, left, submit]);

  if (!token) {
    return (
      <div className="card p-6 sm:p-8">
        <p className="text-sm font-bold tracking-wide text-brand-ink uppercase">Mock exam 1 · Practice</p>
        <h2 className="mt-2 font-display text-2xl font-bold text-navy-900">{role}: practice paper</h2>
        <ul className="mt-5 space-y-2 text-sm text-slate-700">
          <li>• {questionCount} questions in {minutes} minutes, in the style of first-round online tests at IT companies.</li>
          <li>• Score {passPercent}% or more to unlock mock exam 2.</li>
          <li>• After you submit, you see every correct answer with an explanation, so each attempt teaches you something.</li>
          <li>• Up to {PRACTICE_ATTEMPT_POLICY.maxAttempts} attempts a day. Questions and options are shuffled each time.</li>
        </ul>
        {error && <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700 ring-1 ring-red-100">{error}</p>}
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={begin} disabled={pending} className="btn-primary">{pending ? "Preparing…" : "Start mock exam 1"}</button>
          <Link href={hubHref} className="btn-secondary">Back to the track</Link>
        </div>
      </div>
    );
  }

  if (result) {
    return (
      <div className="space-y-6">
        <div className="card flex flex-col items-center gap-6 p-6 sm:flex-row sm:p-8">
          <ScoreRing score={result.score} total={result.total} passed={result.passed} />
          <div className="flex-1 text-center sm:text-left">
            <h2 className="font-display text-2xl font-bold text-navy-900">{result.passed ? "Mock exam 2 is unlocked" : "Not there yet — and that’s what practice is for"}</h2>
            <p className="mt-2 text-slate-600">
              You scored {result.score}/{result.total} ({Math.round((result.score / result.total) * 100)}%). {result.passed ? "Go through the explanations below, then take mock exam 2 from your track page." : `You need ${passPercent}%. Read the explanations below and try again.`}
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-3 sm:justify-start">
              <Link href={hubHref} className="btn-primary">Back to the track</Link>
              {!result.passed && attemptsLeft !== 0 && (
                <button type="button" onClick={begin} disabled={pending} className="btn-secondary"><IconRefresh className="h-4 w-4" /> Try again</button>
              )}
            </div>
            {error && <p className="mt-3 text-sm text-red-700">{error}</p>}
          </div>
        </div>
        <ol className="space-y-4">
          {questions.map((q, i) => {
            const r = result.review[q.id];
            const chosen = answers[q.id];
            return (
              <li key={q.id} className="card p-5">
                <p className="flex items-start gap-2 font-semibold whitespace-pre-line text-navy-900">
                  <span className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full ${r?.correct ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}>
                    {r?.correct ? <IconCheck className="h-3.5 w-3.5" /> : <IconX className="h-3.5 w-3.5" />}
                  </span>
                  {i + 1}. {q.prompt}
                </p>
                <ul className="mt-3 space-y-1.5 text-sm">
                  {q.options.map((o, j) => (
                    <li key={j} className={`rounded-lg px-3 py-2 ${j === r?.answer ? "bg-emerald-50 font-semibold text-emerald-800 ring-1 ring-emerald-200" : j === chosen ? "bg-red-50 text-red-800 ring-1 ring-red-100" : "text-slate-600"}`}>
                      {LETTERS[j]}. {o} {j === r?.answer ? "✓" : j === chosen ? "(your answer)" : ""}
                    </li>
                  ))}
                </ul>
                {r?.explanation && <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">{r.explanation}</p>}
              </li>
            );
          })}
        </ol>
      </div>
    );
  }

  const answered = Object.values(answers).filter((v) => v !== null && v !== undefined).length;
  return (
    <div className="space-y-4">
      <div className="sticky top-16 z-10 flex items-center justify-between rounded-2xl bg-navy-900 px-5 py-3 text-white shadow-lg">
        <span className="text-sm font-semibold">{answered}/{questions.length} answered</span>
        <span className={`inline-flex items-center gap-1.5 font-mono text-lg font-bold ${left < 60 ? "text-amber-300" : ""}`} aria-live="polite">
          <IconTimer className="h-5 w-5" /> {fmt(left)}
        </span>
      </div>
      <ol className="space-y-4">
        {questions.map((q, i) => (
          <li key={q.id} className="card p-5">
            {q.scenario && <p className="mb-3 rounded-lg bg-slate-50 p-3 text-sm whitespace-pre-line text-slate-700">{q.scenario}</p>}
            <fieldset>
              <legend className="font-semibold whitespace-pre-line text-navy-900">{i + 1}. {q.prompt}</legend>
              <div className="mt-3 space-y-2">
                {q.options.map((o, j) => (
                  <label key={j} className={`flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border px-3 py-2.5 text-sm ${answers[q.id] === j ? "border-brand bg-sky-50" : "border-slate-200 hover:bg-slate-50"}`}>
                    <input type="radio" name={q.id} checked={answers[q.id] === j} onChange={() => setAnswers((a) => ({ ...a, [q.id]: j }))} className="mt-0.5" />
                    <span>{LETTERS[j]}. {o}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          </li>
        ))}
      </ol>
      {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700 ring-1 ring-red-100">{error}</p>}
      <button type="button" onClick={submit} disabled={pending} className="btn-primary w-full sm:w-auto">{pending ? "Marking…" : `Submit (${answered}/${questions.length} answered)`}</button>
    </div>
  );
}
