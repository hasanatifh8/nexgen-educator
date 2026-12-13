"use client";

import { useState } from "react";
import type { Block, ChoiceTone } from "@/lib/catalog";
import { IconAlert, IconCheck, IconRefresh, IconSparkles, IconX } from "../Icons";
import RichText from "./RichText";

/** Interactive lesson blocks: games and tools learners play with, rather than read. */

type Of<T extends Block["type"]> = Extract<Block, { type: T }>;

function Shell({ label, title, tone = "violet", children }: { label: string; title?: string; tone?: "violet" | "emerald" | "rose" | "sky" | "amber"; children: React.ReactNode }) {
  const ring = { violet: "border-violet-200", emerald: "border-emerald-200", rose: "border-rose-200", sky: "border-sky-200", amber: "border-amber-200" }[tone];
  const head = {
    violet: "from-violet-600 to-indigo-600",
    emerald: "from-emerald-600 to-teal-600",
    rose: "from-rose-600 to-orange-500",
    sky: "from-sky-600 to-cyan-600",
    amber: "from-amber-500 to-orange-500",
  }[tone];
  return (
    <section className={`overflow-hidden rounded-2xl border bg-white shadow-card ${ring}`}>
      <div className={`bg-gradient-to-r px-5 py-3 text-white ${head}`}>
        <p className="text-[11px] font-bold tracking-[0.15em] uppercase opacity-90">{label}</p>
        {title && <p className="font-display text-lg leading-snug font-semibold">{title}</p>}
      </div>
      <div className="p-5 sm:p-6">{children}</div>
    </section>
  );
}

const GROUP_STYLE = [
  { btn: "border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100", chip: "bg-emerald-100 text-emerald-900", head: "text-emerald-800" },
  { btn: "border-rose-300 bg-rose-50 text-rose-900 hover:bg-rose-100", chip: "bg-rose-100 text-rose-900", head: "text-rose-800" },
  { btn: "border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100", chip: "bg-amber-100 text-amber-900", head: "text-amber-800" },
  { btn: "border-sky-300 bg-sky-50 text-sky-900 hover:bg-sky-100", chip: "bg-sky-100 text-sky-900", head: "text-sky-800" },
];
const groupStyle = (i: number) => GROUP_STYLE[i % GROUP_STYLE.length];

function cheer(score: number, total: number) {
  const r = total ? score / total : 0;
  return r === 1 ? "Perfect score! 🌟" : r >= 0.75 ? "Great job! 🎉" : r >= 0.5 ? "Good try! 👍" : "Keep practising — you’ll get there! 💪";
}

/** One card at a time: pick a group, get instant feedback, see your score and the sorted piles at the end. */
export function SortGame({ block }: { block: Of<"sort"> }) {
  const [picks, setPicks] = useState<number[]>([]);
  const [showWhy, setShowWhy] = useState(false);
  const total = block.items.length;
  const i = picks.length - (showWhy ? 1 : 0);
  const finished = picks.length === total && !showWhy;
  const score = picks.filter((p, j) => p === block.items[j]?.group).length;

  const pick = (g: number) => { setPicks((p) => [...p, g]); setShowWhy(true); };
  const reset = () => { setPicks([]); setShowWhy(false); };

  return (
    <Shell label="Sorting game" title={block.title} tone="emerald">
      {block.prompt && <p className="text-[0.95rem] text-slate-700">{block.prompt}</p>}
      {!finished ? (
        <div className="mt-4">
          <div className="mb-3 flex items-center gap-3 text-xs font-semibold text-slate-500">
            <span>Card {Math.min(i + 1, total)} of {total}</span>
            <div className="h-1.5 flex-1 rounded-full bg-slate-100">
              <div className="h-1.5 rounded-full bg-emerald-500 transition-all" style={{ width: `${(picks.length / Math.max(total, 1)) * 100}%` }} />
            </div>
            <span className="text-emerald-700">{score} ✓</span>
          </div>
          <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 px-5 py-7 text-center">
            <p className="font-display text-xl font-semibold text-navy-900">{block.items[i]?.text}</p>
          </div>
          {showWhy ? (() => {
            const item = block.items[i];
            const right = picks[i] === item.group;
            return (
              <div className={`mt-4 rounded-xl px-4 py-3 text-sm ${right ? "bg-emerald-50 text-emerald-900" : "bg-orange-50 text-orange-900"}`} aria-live="polite">
                <p className="font-semibold">{right ? "✓ Correct!" : `✗ Not quite — this one goes in “${block.groups[item.group]}”.`}</p>
                {item.why && <p className="mt-1">{item.why}</p>}
                <button type="button" onClick={() => setShowWhy(false)} className="btn mt-3 min-h-10 bg-navy-900 text-white hover:bg-navy-800">
                  {picks.length === total ? "See my score" : "Next card →"}
                </button>
              </div>
            );
          })() : (
            <div className={`mt-4 grid gap-2.5 ${block.groups.length === 2 ? "grid-cols-2" : block.groups.length === 3 ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-2"}`}>
              {block.groups.map((g, gi) => (
                <button key={gi} type="button" onClick={() => pick(gi)} className={`min-h-12 rounded-xl border-2 px-3 py-2.5 text-sm font-bold transition-colors ${groupStyle(gi).btn}`}>
                  {g}
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="mt-4">
          <p className="text-center font-display text-2xl font-bold text-navy-900">{score} / {total}</p>
          <p className="text-center text-sm font-semibold text-emerald-700">{cheer(score, total)}</p>
          <div className={`mt-5 grid gap-3 ${block.groups.length > 2 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
            {block.groups.map((g, gi) => (
              <div key={gi} className="rounded-xl border border-slate-200 p-3">
                <p className={`text-xs font-bold tracking-wide uppercase ${groupStyle(gi).head}`}>{g}</p>
                <ul className="mt-2 space-y-1.5">
                  {block.items.map((it, j) => it.group === gi && (
                    <li key={j} className={`flex items-start gap-1.5 rounded-lg px-2 py-1 text-sm ${groupStyle(gi).chip}`}>
                      {picks[j] === it.group ? <IconCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" /> : <IconX className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-600" />}
                      <span>{it.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <button type="button" onClick={reset} className="btn mt-5 min-h-10 border border-slate-300 bg-white text-navy-900 hover:bg-slate-50"><IconRefresh className="h-4 w-4" /> Play again</button>
        </div>
      )}
    </Shell>
  );
}

const TONE: Record<ChoiceTone, { badge: string; box: string; text: string }> = {
  best: { badge: "Best choice", box: "border-emerald-300 bg-emerald-50", text: "text-emerald-900" },
  okay: { badge: "Okay, but…", box: "border-amber-300 bg-amber-50", text: "text-amber-900" },
  risky: { badge: "Not a good idea", box: "border-red-300 bg-red-50", text: "text-red-900" },
};

/** Explore every option: each one shows what would happen. */
export function Choices({ block }: { block: Of<"choices"> }) {
  const [picked, setPicked] = useState<number | null>(null);
  const [seen, setSeen] = useState<Set<number>>(new Set());
  const foundBest = [...seen].some((i) => block.options[i]?.tone === "best");
  const choose = (i: number) => { setPicked(i); setSeen((s) => new Set(s).add(i)); };
  const opt = picked === null ? null : block.options[picked];
  return (
    <Shell label="What would you do?" title={block.title} tone="amber">
      <RichText text={block.situation} className="!text-[0.95rem]" />
      <div className="mt-4 space-y-2.5">
        {block.options.map((o, i) => {
          const on = picked === i;
          const style = seen.has(i) ? TONE[o.tone] : null;
          return (
            <button key={i} type="button" onClick={() => choose(i)} aria-pressed={on}
              className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-all ${
                on && style ? `${style.box} ring-2 ring-offset-1 ring-slate-200` : style ? `${style.box} opacity-80` : "border-slate-200 hover:border-amber-300 hover:bg-amber-50/50"
              }`}>
              <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold ${
                style ? (o.tone === "best" ? "bg-emerald-600 text-white" : o.tone === "okay" ? "bg-amber-500 text-white" : "bg-red-500 text-white") : "bg-slate-100 text-navy-900"
              }`}>
                {style ? (o.tone === "best" ? <IconCheck className="h-3.5 w-3.5" /> : o.tone === "okay" ? "~" : <IconX className="h-3.5 w-3.5" />) : String.fromCharCode(65 + i)}
              </span>
              <span className="min-w-0 flex-1 text-navy-900">{o.text}</span>
            </button>
          );
        })}
      </div>
      {opt && (
        <div className={`mt-4 rounded-xl border px-4 py-3 text-sm ${TONE[opt.tone].box} ${TONE[opt.tone].text}`} aria-live="polite">
          <p className="font-bold">{TONE[opt.tone].badge}</p>
          <p className="mt-1">{opt.feedback}</p>
          {!foundBest && <p className="mt-2 text-xs font-semibold opacity-80">Try another choice to find the best one.</p>}
          {foundBest && seen.size < block.options.length && <p className="mt-2 text-xs font-semibold opacity-80">You found the best choice! Tap the others to see what would happen.</p>}
        </div>
      )}
    </Shell>
  );
}

/** Tap the sentences that look wrong, then check against the real facts. */
export function SpotMistake({ block }: { block: Of<"spotMistake"> }) {
  const [flags, setFlags] = useState<Set<number>>(new Set());
  const [checked, setChecked] = useState(false);
  const wrongCount = block.sentences.filter((s) => s.wrong).length;
  const caught = block.sentences.filter((s, i) => s.wrong && flags.has(i)).length;
  const falseAlarms = block.sentences.filter((s, i) => !s.wrong && flags.has(i)).length;
  const toggle = (i: number) => { if (checked) return; setFlags((f) => { const n = new Set(f); if (n.has(i)) n.delete(i); else n.add(i); return n; }); };
  return (
    <Shell label="Fact detective" title={block.title} tone="sky">
      {block.intro && <RichText text={block.intro} className="!text-[0.95rem]" />}
      <p className="mt-3 text-xs font-semibold text-slate-500">{checked ? "Here’s what was really going on:" : `Tap every sentence you think is wrong. (Hint: there ${wrongCount === 1 ? "is 1 mistake" : `are ${wrongCount} mistakes`}.)`}</p>
      <div className="mt-2 flex gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 text-white" aria-hidden="true"><IconSparkles className="h-4 w-4" /></span>
        <div className="min-w-0 flex-1 rounded-2xl rounded-tl-sm bg-slate-100 px-4 py-3 text-[0.95rem] leading-8 text-slate-800">
          <span className="mb-1 block text-xs font-bold text-slate-500">AI chatbot</span>
          {block.sentences.map((s, i) => {
            const flagged = flags.has(i);
            const cls = !checked
              ? flagged ? "bg-amber-200 ring-2 ring-amber-400" : "hover:bg-white"
              : s.wrong ? (flagged ? "bg-red-100 text-red-900 line-through decoration-red-500 decoration-2" : "bg-red-100 text-red-900 ring-2 ring-red-400")
              : flagged ? "bg-slate-200 text-slate-600" : "";
            return (
              <button key={i} type="button" onClick={() => toggle(i)} aria-pressed={flagged} disabled={checked}
                className={`mr-1 inline rounded px-1 text-left transition-colors ${cls}`}>
                {s.text}
              </button>
            );
          })}
        </div>
      </div>
      {!checked ? (
        <button type="button" disabled={!flags.size} onClick={() => setChecked(true)} className="btn mt-4 min-h-10 bg-navy-900 text-white hover:bg-navy-800 disabled:opacity-50">
          Check my detective work
        </button>
      ) : (
        <div className="mt-4" aria-live="polite">
          <p className={`rounded-xl px-4 py-3 text-sm font-semibold ${caught === wrongCount && !falseAlarms ? "bg-emerald-50 text-emerald-900" : "bg-amber-50 text-amber-900"}`}>
            You caught {caught} of {wrongCount} {wrongCount === 1 ? "mistake" : "mistakes"}.
            {falseAlarms > 0 && ` ${falseAlarms} sentence${falseAlarms === 1 ? " you flagged was" : "s you flagged were"} actually correct — checking is still the right habit!`}
            {caught === wrongCount && !falseAlarms && " Super detective work! 🕵️"}
          </p>
          <ul className="mt-3 space-y-2">
            {block.sentences.map((s, i) => s.wrong && (
              <li key={i} className="rounded-xl border border-slate-200 p-3 text-sm">
                <p className="flex gap-2 text-red-700"><IconX className="mt-0.5 h-4 w-4 shrink-0" /><span className="line-through">{s.text}</span></p>
                {s.fix && <p className="mt-1 flex gap-2 text-emerald-800"><IconCheck className="mt-0.5 h-4 w-4 shrink-0" /><span>{s.fix}</span></p>}
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => { setFlags(new Set()); setChecked(false); }} className="btn mt-3 min-h-10 border border-slate-300 bg-white text-navy-900 hover:bg-slate-50"><IconRefresh className="h-4 w-4" /> Try again</button>
        </div>
      )}
    </Shell>
  );
}

/** Pick one piece per row; the prompt assembles live and can be copied. */
export function PromptBuilder({ block }: { block: Of<"promptBuilder"> }) {
  const [sel, setSel] = useState<(number | null)[]>(() => block.parts.map(() => null));
  const [copied, setCopied] = useState(false);
  const chosen = sel.filter((s) => s !== null).length;
  const total = block.parts.length;
  const text = block.parts.map((p, i) => (sel[i] === null ? "" : p.options[sel[i]!])).filter(Boolean).join(" ");
  const strength = chosen === 0 ? "Pick one piece from each row to build your prompt." : chosen < total / 2 ? "A start — the AI will have to guess a lot. Add more pieces!" : chosen < total ? "Getting better! One or two more pieces will make it great." : "Super prompt! ⭐ The AI knows exactly who you are and what you need.";
  const surprise = () => setSel(block.parts.map((p) => Math.floor(Math.random() * p.options.length)));
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { setCopied(false); }
  };
  return (
    <Shell label="Prompt builder" title={block.title}>
      <div className="space-y-4">
        {block.parts.map((p, i) => (
          <div key={i}>
            <p className="text-xs font-bold tracking-wide text-violet-800 uppercase">{i + 1}. {p.label}</p>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {p.options.map((o, j) => {
                const on = sel[i] === j;
                return (
                  <button key={j} type="button" aria-pressed={on} onClick={() => setSel((s) => s.map((x, k) => (k === i ? (x === j ? null : j) : x)))}
                    className={`rounded-full px-3.5 py-2 text-left text-sm transition-colors ${on ? "bg-violet-600 font-semibold text-white" : "bg-violet-50 text-violet-900 ring-1 ring-violet-200 hover:bg-violet-100"}`}>
                    {o}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-5 rounded-xl bg-slate-900 p-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-bold tracking-wide text-slate-400 uppercase">Your prompt</p>
          <div className="flex gap-2">
            <button type="button" onClick={surprise} className="rounded-lg bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-slate-100 hover:bg-white/20">🎲 Surprise me</button>
            <button type="button" onClick={copy} disabled={!text} className="rounded-lg bg-violet-500 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-violet-400 disabled:opacity-40" aria-live="polite">{copied ? "✓ Copied" : "Copy"}</button>
          </div>
        </div>
        <p className="mt-2 min-h-12 font-mono text-[0.9rem] leading-relaxed text-slate-100">{text || <span className="text-slate-500">…your prompt will appear here</span>}</p>
      </div>
      <div className="mt-3 flex items-center gap-3">
        <div className="flex gap-1" aria-hidden="true">
          {block.parts.map((_, i) => <span key={i} className={`h-2 w-6 rounded-full ${i < chosen ? "bg-violet-500" : "bg-slate-200"}`} />)}
        </div>
        <p className="text-sm text-slate-700">{strength}</p>
      </div>
    </Shell>
  );
}

/** Flip cards with “Got it” / “Not yet”, and a second round for the ones you missed. */
export function Flashcards({ block }: { block: Of<"flashcards"> }) {
  const all = block.cards.map((_, i) => i);
  const [deck, setDeck] = useState<number[]>(all);
  const [pos, setPos] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [missed, setMissed] = useState<number[]>([]);
  const done = pos >= deck.length;
  const card = block.cards[deck[pos]];
  const next = (knew: boolean) => {
    if (!knew) setMissed((m) => [...m, deck[pos]]);
    setFlipped(false);
    setPos((p) => p + 1);
  };
  const restart = (cards: number[]) => { setDeck(cards); setPos(0); setMissed([]); setFlipped(false); };
  return (
    <Shell label="Flashcards" title={block.title} tone="sky">
      {!done && card ? (
        <>
          <p className="text-xs font-semibold text-slate-500">Card {pos + 1} of {deck.length} · tap the card to flip it</p>
          <button type="button" onClick={() => setFlipped((f) => !f)} className="mt-2 block w-full [perspective:1000px]" aria-label={flipped ? "Show the front" : "Show the answer"}>
            <span className={`relative grid min-h-44 w-full transition-transform duration-500 [transform-style:preserve-3d] motion-reduce:transition-none ${flipped ? "[transform:rotateY(180deg)]" : ""}`}>
              <span className="col-start-1 row-start-1 grid place-items-center rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-600 p-6 text-center font-display text-2xl font-bold text-white [backface-visibility:hidden]">
                {card.front}
              </span>
              <span className="col-start-1 row-start-1 grid place-items-center rounded-2xl border-2 border-sky-200 bg-sky-50 p-6 text-center text-[1.0625rem] leading-relaxed text-navy-900 [backface-visibility:hidden] [transform:rotateY(180deg)]">
                {card.back}
              </span>
            </span>
          </button>
          {flipped ? (
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <button type="button" onClick={() => next(false)} className="min-h-11 rounded-xl border-2 border-amber-300 bg-amber-50 text-sm font-bold text-amber-900 hover:bg-amber-100">Not yet 🤔</button>
              <button type="button" onClick={() => next(true)} className="min-h-11 rounded-xl border-2 border-emerald-300 bg-emerald-50 text-sm font-bold text-emerald-900 hover:bg-emerald-100">Got it ✓</button>
            </div>
          ) : (
            <p className="mt-4 text-center text-sm text-slate-500">Say the answer in your head, then flip the card.</p>
          )}
        </>
      ) : (
        <div className="text-center">
          <p className="font-display text-2xl font-bold text-navy-900">{deck.length - missed.length} / {deck.length}</p>
          <p className="text-sm font-semibold text-sky-700">{cheer(deck.length - missed.length, deck.length)}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2.5">
            {missed.length > 0 && <button type="button" onClick={() => restart(missed)} className="btn min-h-10 bg-navy-900 text-white hover:bg-navy-800">Practise the {missed.length} I missed</button>}
            <button type="button" onClick={() => restart(all)} className="btn min-h-10 border border-slate-300 bg-white text-navy-900 hover:bg-slate-50"><IconRefresh className="h-4 w-4" /> Start over</button>
          </div>
        </div>
      )}
    </Shell>
  );
}

export function UnknownDemo() {
  return <p className="flex items-center gap-2 rounded-xl bg-slate-50 p-4 text-sm text-slate-500"><IconAlert className="h-4 w-4" /> This interactive demo isn’t available.</p>;
}
