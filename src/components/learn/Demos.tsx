"use client";

import { useState } from "react";
import type { DemoId } from "@/lib/catalog";
import { IconCheck, IconRefresh, IconX } from "../Icons";
import { UnknownDemo } from "./Interactive";

/** Built-in interactive demonstrations, chosen in a lesson with a `demo` block. */

function Frame({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-indigo-200 bg-white shadow-card">
      <div className="bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-5 py-3 text-white">
        <p className="text-[11px] font-bold tracking-[0.15em] uppercase opacity-90">Interactive demo</p>
        <p className="font-display text-lg leading-snug font-semibold">{title}</p>
      </div>
      <div className="p-5 sm:p-6">{children}</div>
    </section>
  );
}

// ───────────────────────────── Teach Robo to spot mangoes ─────────────────────────────

type Colour = "yellow" | "green" | "orange" | "red";
type Shape = "mango" | "round" | "long";
type Thing = { id: string; name: string; colour: Colour; shape: Shape; mango: boolean };

const FILL: Record<Colour, string> = { yellow: "#facc15", green: "#65a30d", orange: "#fb923c", red: "#ef4444" };

function Picture({ t }: { t: Thing }) {
  const fill = FILL[t.colour];
  return (
    <svg viewBox="0 0 64 64" className="h-14 w-14" aria-hidden="true">
      {t.shape === "mango" && <path d="M27 9C40 6 52 18 51 34c-1 15-12 24-23 23-9-1-13-8-11-15 2-6 0-10-4-14-4-5 1-16 14-19z" fill={fill} stroke="#00000022" strokeWidth="1.5" />}
      {t.shape === "round" && <circle cx="32" cy="35" r="20" fill={fill} stroke="#00000022" strokeWidth="1.5" />}
      {t.shape === "round" && <path d="M24 28c2-3 5-4 8-4" stroke="#ffffff88" strokeWidth="3" strokeLinecap="round" fill="none" />}
      {t.shape === "long" && <path d="M10 20c6 22 26 32 46 22 2-1 2-4 0-4-18 6-33-2-40-20-1-3-7-2-6 2z" fill={fill} stroke="#00000022" strokeWidth="1.5" />}
      <path d="M30 12c2-5 6-7 10-6-2 4-6 6-10 6z" fill="#16a34a" />
    </svg>
  );
}

const BASE: Thing[] = [
  { id: "m1", name: "Yellow mango", colour: "yellow", shape: "mango", mango: true },
  { id: "m2", name: "Yellow mango", colour: "yellow", shape: "mango", mango: true },
  { id: "m3", name: "Yellow mango", colour: "yellow", shape: "mango", mango: true },
  { id: "n1", name: "Apple", colour: "red", shape: "round", mango: false },
  { id: "n2", name: "Banana", colour: "yellow", shape: "long", mango: false },
];
const EXTRA: Thing[] = [
  { id: "x1", name: "Raw green mango (kairi)", colour: "green", shape: "mango", mango: true },
  { id: "x2", name: "Langra mango (green when ripe)", colour: "green", shape: "mango", mango: true },
  { id: "x3", name: "Mango-shaped eraser", colour: "yellow", shape: "mango", mango: false },
];
const TESTS: Thing[] = [
  { id: "t1", name: "Ripe yellow mango", colour: "yellow", shape: "mango", mango: true },
  { id: "t2", name: "Raw green mango", colour: "green", shape: "mango", mango: true },
  { id: "t3", name: "Orange", colour: "orange", shape: "round", mango: false },
  { id: "t4", name: "Mango-shaped eraser", colour: "yellow", shape: "mango", mango: false },
];

type Guess = "mango" | "not" | "unsure";

/** Robo’s “learning”: whatever every mango it has seen had in common becomes the rule. */
function learn(train: Thing[]) {
  const mangoes = train.filter((t) => t.mango);
  const colour = mangoes.every((m) => m.colour === mangoes[0].colour) ? mangoes[0].colour : null;
  const shape = mangoes.every((m) => m.shape === mangoes[0].shape) ? mangoes[0].shape : null;
  const predict = (t: Thing): Guess => {
    if ((colour && t.colour !== colour) || (shape && t.shape !== shape)) return "not";
    return train.some((x) => !x.mango && x.colour === t.colour && x.shape === t.shape) ? "unsure" : "mango";
  };
  return { colour, shape, predict, sawEraser: train.some((x) => x.id === "x3") };
}

function TrainRobot() {
  const [added, setAdded] = useState<string[]>([]);
  const [tested, setTested] = useState(false);
  const train = [...BASE, ...EXTRA.filter((x) => added.includes(x.id))];
  const robo = learn(train);
  const results = TESTS.map((t) => ({ t, guess: robo.predict(t) }));
  const score = results.filter((r) => (r.guess === "mango") === r.t.mango && r.guess !== "unsure").length;
  const greenSeen = added.includes("x1") || added.includes("x2");
  const add = (id: string) => { setAdded((a) => [...a, id]); setTested(false); };

  const lesson = !tested ? null
    : robo.sawEraser ? "Robo is now confused, even about real yellow mangoes! In a picture, the eraser and a mango look exactly the same. Robo can’t smell, touch or taste — it only knows what its examples show. To fix this, Robo would need different information, not just more pictures."
    : greenSeen ? "Much better! Showing Robo green mangoes taught it that mangoes come in different colours. But it still thinks the eraser is a mango — because it only looks at colour and shape. Try teaching it about the eraser."
    : "Robo only ever saw yellow mangoes, so it decided “mangoes are yellow” — and said the green mango isn’t one. It was also fooled by the eraser. AI only learns from the examples it is given. Help Robo by adding more examples below!";

  return (
    <Frame title="Teach Robo to spot mangoes 🤖🥭">
      <p className="text-[0.95rem] text-slate-700">Robo is a tiny AI that has never seen a mango. It learns <strong>only</strong> from the pictures you show it. Let’s see what it learns!</p>

      <p className="mt-5 text-xs font-bold tracking-wide text-indigo-800 uppercase">Step 1 · Robo’s training pictures</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {train.map((t) => (
          <div key={t.id} className={`flex w-[5.75rem] flex-col items-center rounded-xl border p-1.5 text-center ${t.mango ? "border-emerald-200 bg-emerald-50" : "border-rose-200 bg-rose-50"}`}>
            <Picture t={t} />
            <span className="text-[11px] leading-tight text-slate-700">{t.name}</span>
            <span className={`mt-0.5 text-[10px] font-bold ${t.mango ? "text-emerald-700" : "text-rose-700"}`}>{t.mango ? "✓ mango" : "✗ not a mango"}</span>
          </div>
        ))}
      </div>
      <p className="mt-3 rounded-xl bg-indigo-50 px-4 py-3 text-sm text-indigo-950">
        <strong>🤖 Robo’s rule:</strong> “A mango is{" "}
        {[robo.colour && <strong key="c">{robo.colour}</strong>, robo.shape && <strong key="s">mango-shaped</strong>].filter(Boolean).reduce<React.ReactNode[]>((acc, x, i) => (i ? [...acc, " and ", x] : [x]), [])}
        {robo.sawEraser ? ". But I once saw a mango-shaped eraser that looked exactly the same… 🤔" : "."}”
      </p>

      <p className="mt-5 text-xs font-bold tracking-wide text-indigo-800 uppercase">Step 2 · Test Robo on new pictures</p>
      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {results.map(({ t, guess }) => {
          const right = guess !== "unsure" && (guess === "mango") === t.mango;
          return (
            <div key={t.id} className="flex flex-col items-center rounded-xl border border-slate-200 p-2 text-center">
              <Picture t={t} />
              <span className="text-xs font-semibold text-navy-900">{t.name}</span>
              {tested ? (
                <span className={`mt-1 flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${right ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"}`}>
                  {right ? <IconCheck className="h-3 w-3" /> : <IconX className="h-3 w-3" />}
                  Robo: {guess === "mango" ? "Mango!" : guess === "not" ? "Not a mango" : "Not sure 🤔"}
                </span>
              ) : (
                <span className="mt-1 text-[11px] text-slate-400">?</span>
              )}
            </div>
          );
        })}
      </div>
      {!tested ? (
        <button type="button" onClick={() => setTested(true)} className="btn mt-4 min-h-11 bg-indigo-600 text-white hover:bg-indigo-700">▶ Test Robo</button>
      ) : (
        <div className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-950 ring-1 ring-amber-200" aria-live="polite">
          <p className="font-bold">Robo got {score} out of {TESTS.length} right.</p>
          <p className="mt-1">{lesson}</p>
        </div>
      )}

      {tested && (
        <>
          <p className="mt-5 text-xs font-bold tracking-wide text-indigo-800 uppercase">Step 3 · Help Robo learn — add more examples</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {EXTRA.map((x) => {
              const on = added.includes(x.id);
              return (
                <button key={x.id} type="button" disabled={on} onClick={() => add(x.id)}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white py-1 pr-3 pl-1 text-left text-xs font-semibold text-navy-900 hover:border-indigo-300 hover:bg-indigo-50 disabled:opacity-40">
                  <Picture t={x} />
                  <span>{on ? "✓ Added" : "+ Add"}: {x.name}<br /><span className={x.mango ? "text-emerald-700" : "text-rose-700"}>labelled “{x.mango ? "mango" : "not a mango"}”</span></span>
                </button>
              );
            })}
          </div>
        </>
      )}
      {(added.length > 0 || tested) && (
        <button type="button" onClick={() => { setAdded([]); setTested(false); }} className="btn mt-4 min-h-10 border border-slate-300 bg-white text-navy-900 hover:bg-slate-50"><IconRefresh className="h-4 w-4" /> Start again</button>
      )}
    </Frame>
  );
}

// ───────────────────────────── Guess the next word ─────────────────────────────

const ROUNDS = [
  {
    start: "After school, I like to play",
    words: [["cricket", 46], ["football", 21], ["games", 18], ["outside", 15]] as [string, number][],
    lesson: "The AI doesn’t know you! It picked “cricket” because that word comes next most often in the millions of sentences it learned from.",
  },
  {
    start: "The Taj Mahal is in",
    words: [["Agra", 81], ["India", 14], ["Delhi", 3], ["Mumbai", 2]] as [string, number][],
    lesson: "When a pattern is common and true, predicting the next word gives the right answer. That’s why chatbots are often helpful.",
  },
  {
    start: "The first person to walk on Mars was",
    words: [["Neil", 38], ["Rakesh", 21], ["an", 17], ["nobody", 4]] as [string, number][],
    lesson: "Trap! No human has ever walked on Mars. But the AI has read “the first person to walk on the Moon was Neil Armstrong” and “Rakesh Sharma was the first Indian in space” many times — so it predicts a name anyway, and sounds sure. This is called a hallucination.",
  },
];

function NextWord() {
  const [round, setRound] = useState(0);
  const [guess, setGuess] = useState<string | null>(null);
  const [matches, setMatches] = useState(0);
  const finished = round >= ROUNDS.length;
  const r = ROUNDS[round];
  const top = r?.words[0][0];
  const pick = (w: string) => { if (guess) return; setGuess(w); if (w === top) setMatches((m) => m + 1); };
  const next = () => { setGuess(null); setRound((x) => x + 1); };
  const reset = () => { setGuess(null); setRound(0); setMatches(0); };

  return (
    <Frame title="Guess the next word 🔮">
      {!finished && r ? (
        <>
          <p className="text-xs font-semibold text-slate-500">Sentence {round + 1} of {ROUNDS.length} · Which word will the AI pick next?</p>
          <p className="mt-3 rounded-2xl bg-slate-900 px-5 py-4 font-display text-xl text-white">
            {r.start} <span className={`inline-block min-w-16 rounded-md px-2 ${guess ? "bg-violet-500 font-bold" : "animate-pulse bg-white/20"}`}>{guess ? top : "___"}</span>
          </p>
          <div className="mt-4 space-y-2">
            {r.words.map(([w, pct]) => {
              const isTop = w === top;
              return (
                <button key={w} type="button" onClick={() => pick(w)} disabled={!!guess}
                  className={`relative block w-full overflow-hidden rounded-xl border px-4 py-2.5 text-left text-sm font-semibold transition-colors ${
                    guess ? (isTop ? "border-violet-400" : "border-slate-200") : "border-slate-200 hover:border-violet-300 hover:bg-violet-50"
                  } ${guess === w ? "ring-2 ring-violet-300" : ""}`}>
                  {guess && <span className={`absolute inset-y-0 left-0 transition-[width] duration-700 motion-reduce:transition-none ${isTop ? "bg-violet-200" : "bg-slate-100"}`} style={{ width: `${pct}%` }} />}
                  <span className="relative flex justify-between gap-3 text-navy-900">
                    <span>{w}{guess === w && <span className="ml-2 text-xs font-normal text-slate-500">← your guess</span>}</span>
                    {guess && <span className="text-slate-600">{pct}%</span>}
                  </span>
                </button>
              );
            })}
          </div>
          {guess && (
            <div className="mt-4 rounded-xl bg-violet-50 px-4 py-3 text-sm text-violet-950 ring-1 ring-violet-200" aria-live="polite">
              <p className="font-bold">{guess === top ? "You thought just like the AI! 🎯" : `The AI picked “${top}” — the most likely word.`}</p>
              <p className="mt-1">{r.lesson}</p>
              <button type="button" onClick={next} className="btn mt-3 min-h-10 bg-navy-900 text-white hover:bg-navy-800">{round + 1 < ROUNDS.length ? "Next sentence →" : "Finish"}</button>
            </div>
          )}
          <p className="mt-3 text-[11px] text-slate-400">The percentages are made up for this game, but real chatbots work in a similar way.</p>
        </>
      ) : (
        <div className="text-center">
          <p className="font-display text-xl font-bold text-navy-900">You matched the AI {matches} out of {ROUNDS.length} times.</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-700">A chatbot is a super-powered <strong>next-word guesser</strong>. It is great at sounding right — but sounding right and <strong>being</strong> right are not the same thing. That’s why you always check.</p>
          <button type="button" onClick={reset} className="btn mt-4 min-h-10 border border-slate-300 bg-white text-navy-900 hover:bg-slate-50"><IconRefresh className="h-4 w-4" /> Play again</button>
        </div>
      )}
    </Frame>
  );
}

export default function Demo({ demo }: { demo: DemoId }) {
  if (demo === "train-robot") return <TrainRobot />;
  if (demo === "next-word") return <NextWord />;
  return <UnknownDemo />;
}
