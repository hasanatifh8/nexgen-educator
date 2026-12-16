import { IconCheck, IconShield } from "../Icons";

/**
 * Ship AI hero illustration: an editor with a production AI endpoint, a terminal where evals pass and the
 * deploy goes live, and floating cards for the things the course teaches (RAG citations, guardrails, latency
 * and cost). Purely decorative, so it is hidden from screen readers.
 */

const K = "text-violet-300"; // keywords
const F = "text-cyan-300"; // functions
const T = "text-emerald-300"; // types
const S = "text-amber-300"; // strings and numbers
const D = "text-pink-400"; // decorators
const C = "text-slate-500"; // comments

const CODE: [string, string][][] = [
  [
    [D, "@app"],
    ["", "."],
    [F, "post"],
    ["", "("],
    [S, '"/ask"'],
    ["", ")"],
  ],
  [
    [K, "async def "],
    [F, "ask"],
    ["", "(q: "],
    [T, "Question"],
    ["", ") -> "],
    [T, "Answer"],
    ["", ":"],
  ],
  [[C, "    # hybrid search, with sources to cite"]],
  [
    ["", "    docs = "],
    [K, "await "],
    ["", "rag."],
    [F, "search"],
    ["", "(q.text, k="],
    [S, "5"],
    ["", ")"],
  ],
  [
    ["", "    out = "],
    [K, "await "],
    ["", "llm."],
    [F, "generate"],
    ["", "(q, docs, schema="],
    [T, "Answer"],
    ["", ")"],
  ],
  [
    ["", "    guard."],
    [F, "check"],
    ["", "(out)"],
  ],
  [
    [K, "    return "],
    ["", "out"],
  ],
];

const PIPELINE = [
  ["API", "bg-violet-400"],
  ["RAG", "bg-emerald-400"],
  ["Agents", "bg-sky-400"],
  ["Evals", "bg-rose-400"],
  ["Deploy", "bg-amber-400"],
  ["Cost", "bg-cyan-400"],
] as const;

export default function ShipAiHeroArt() {
  return (
    <div
      className="relative mx-auto w-full max-w-xl min-w-0 pt-6 pb-4"
      aria-hidden="true"
    >
      <div className="relative pb-6">
        <div className="absolute inset-6 rounded-full bg-gradient-to-tr from-cyan-500/40 via-violet-500/30 to-accent/30 blur-3xl" />

        {/* Editor */}
        <div className="animate-float relative overflow-hidden rounded-2xl bg-slate-900/95 shadow-2xl shadow-black/50 ring-1 ring-white/15 backdrop-blur">
          <div className="flex items-center gap-2 border-b border-white/10 bg-slate-950/70 px-4 py-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            <span className="ml-3 rounded-md bg-white/10 px-2.5 py-0.5 font-mono text-[11px] text-cyan-200">
              app/main.py
            </span>
            <span className="font-mono text-[11px] text-slate-500">
              evals.yaml
            </span>
            <span className="hidden font-mono text-[11px] text-slate-500 sm:inline">
              Dockerfile
            </span>
          </div>
          <pre className="overflow-hidden px-4 py-4 font-mono text-[11px] leading-[1.7] text-slate-200 sm:text-[12.5px]">
            {CODE.map((line, i) => (
              <div key={i} className="flex">
                <span className="mr-4 w-4 shrink-0 text-right text-slate-600 select-none">
                  {i + 1}
                </span>
                <span className="whitespace-pre">
                  {line.map(([cls, txt], j) => (
                    <span key={j} className={cls}>
                      {txt}
                    </span>
                  ))}
                  {i === CODE.length - 1 && (
                    <span className="ml-0.5 inline-block h-3.5 w-1.5 translate-y-0.5 animate-pulse bg-cyan-300" />
                  )}
                </span>
              </div>
            ))}
          </pre>
          <div className="flex items-center justify-between border-t border-white/10 bg-gradient-to-r from-violet-600/80 via-sky-600/80 to-cyan-600/80 px-4 py-1 font-mono text-[10px] text-white">
            <span>● main · typed · tests passing</span>
            <span>Python 3.12</span>
          </div>
        </div>

        {/* Terminal */}
        <div className="animate-float-slow relative -mt-6 ml-auto w-[78%] rounded-xl bg-black/90 p-3.5 font-mono text-[10.5px] leading-relaxed shadow-2xl shadow-black/60 ring-1 ring-white/15 sm:-mt-8 sm:text-[11.5px]">
          <p className="text-slate-400">
            <span className="text-emerald-400">➜</span>{" "}
            <span className="text-cyan-300">ship-ai</span> make eval &amp;&amp;
            make deploy
          </p>
          <p className="text-slate-300">
            {" "}
            evals <span className="text-emerald-400">✓ 48/50 passed</span>{" "}
            <span className="text-slate-500">(gate: 90%)</span>
          </p>
          <p className="text-slate-300">
            {" "}
            docker <span className="text-amber-300">built 142 MB</span> ·
            streaming on
          </p>
          <p className="text-emerald-400"> ✓ live at api.yourapp.dev</p>
        </div>

        {/* RAG citation */}
        <div className="animate-float-slow absolute top-0 -right-2 w-44 rotate-3 rounded-2xl bg-white p-3 text-navy-900 shadow-xl shadow-black/30 sm:-right-6">
          <p className="text-[10px] font-bold tracking-wide text-emerald-700 uppercase">
            Hybrid RAG
          </p>
          <p className="mt-1 text-[11px] leading-snug">
            Refunds take 5–7 days{" "}
            <sup className="font-bold text-emerald-700">[1]</sup>
            <sup className="font-bold text-emerald-700">[2]</sup>
          </p>
          <div className="mt-2 flex gap-1">
            {["policy.pdf", "faq.md", "+1"].map((s) => (
              <span
                key={s}
                className="rounded bg-emerald-50 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-700 ring-1 ring-emerald-200"
              >
                {s}
              </span>
            ))}
          </div>
        </div>

        {/* Guardrail */}
        <div className="animate-float absolute top-[42%] -left-2 flex items-center gap-2 rounded-full bg-white py-1.5 pr-3.5 pl-1.5 text-navy-900 shadow-xl shadow-black/30 sm:-left-8">
          <span className="grid h-7 w-7 place-items-center rounded-full bg-rose-500 text-white">
            <IconShield className="h-3.5 w-3.5" />
          </span>
          <span className="text-[11px] leading-tight">
            <span className="block font-bold">Prompt injection blocked</span>
            <span className="text-slate-600">Guardrail · just now</span>
          </span>
        </div>

        {/* Latency + cost */}
        <div className="animate-float-slow absolute bottom-0 -left-2 w-48 rounded-2xl border border-white/10 bg-navy-800/95 p-3 text-white shadow-xl backdrop-blur sm:-left-6">
          <div className="flex items-baseline justify-between">
            <p className="text-[10px] font-bold tracking-wide text-cyan-300 uppercase">
              p95 latency
            </p>
            <p className="font-display text-sm font-bold">820 ms</p>
          </div>
          <svg
            viewBox="0 0 100 28"
            className="mt-1.5 h-7 w-full"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="ship-spark" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="#22d3ee" stopOpacity="0.5" />
                <stop offset="1" stopColor="#22d3ee" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M0 8 L12 10 L24 7 L36 14 L48 12 L60 18 L72 17 L84 22 L100 21 L100 28 L0 28 Z"
              fill="url(#ship-spark)"
            />
            <path
              d="M0 8 L12 10 L24 7 L36 14 L48 12 L60 18 L72 17 L84 22 L100 21"
              fill="none"
              stroke="#22d3ee"
              strokeWidth="1.8"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <p className="mt-1.5 flex items-center gap-1 text-[10px] text-emerald-300">
            <IconCheck className="h-3 w-3" /> Cache hits cut cost by 38%
          </p>
        </div>
      </div>

      {/* Six-module pipeline */}
      <div className="relative mt-5 flex flex-wrap items-center justify-center gap-1.5 sm:justify-end">
        {PIPELINE.map(([label, dot], i) => (
          <span key={label} className="flex items-center gap-1.5">
            <span className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">
              <span className={`h-2 w-2 rounded-full ${dot}`} /> {label}
            </span>
            {i < PIPELINE.length - 1 && (
              <span className="text-slate-500">→</span>
            )}
          </span>
        ))}
      </div>
    </div>
  );
}
