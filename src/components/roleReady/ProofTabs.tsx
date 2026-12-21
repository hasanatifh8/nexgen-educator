"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { IconCheck, IconX } from "@/components/Icons";

/** Three real samples from the tracks, so visitors see the standard before they buy. Accessible tabs with arrow keys. */
const TABS = [
  { id: "answer", label: "Weak vs strong answer", source: "Software Engineer · Lesson 8" },
  { id: "sql", label: "Real SQL from a lesson", source: "Data Analyst · Lesson 4" },
  { id: "exam", label: "A practice question, explained", source: "Data Analyst · Lesson 5 quiz" },
] as const;

const SQL = `SELECT category, product, revenue
FROM (
  SELECT category, product, revenue,
         ROW_NUMBER() OVER (
           PARTITION BY category
           ORDER BY revenue DESC
         ) AS rn
  FROM ProductSales
) ranked
WHERE rn = 1;`;

export default function ProofTabs() {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: KeyboardEvent) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (active + step + TABS.length) % TABS.length;
    setActive(next);
    refs.current[next]?.focus();
  };

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card">
      <div role="tablist" aria-label="Samples from the tracks" onKeyDown={onKey} className="flex gap-1 overflow-x-auto border-b border-slate-200 bg-slate-50 p-2">
        {TABS.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => { refs.current[i] = el; }}
            role="tab"
            id={`proof-tab-${t.id}`}
            aria-selected={active === i}
            aria-controls={`proof-panel-${t.id}`}
            tabIndex={active === i ? 0 : -1}
            onClick={() => setActive(i)}
            className={`min-h-11 shrink-0 rounded-xl px-4 text-sm font-semibold whitespace-nowrap transition-colors duration-200 ${active === i ? "bg-white text-navy-900 shadow-sm ring-1 ring-slate-200" : "text-slate-600 hover:text-navy-900"}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {TABS.map((t, i) => (
        <div key={t.id} role="tabpanel" id={`proof-panel-${t.id}`} aria-labelledby={`proof-tab-${t.id}`} hidden={active !== i} className="p-5 sm:p-8">
          <p className="text-xs font-bold tracking-[0.14em] text-slate-500 uppercase">From the course · {t.source}</p>

          {t.id === "answer" && (
            <div className="mt-4">
              <p className="font-semibold text-navy-900">Interviewer: “Tell me about your project.”</p>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-red-100 bg-red-50/60 p-5">
                  <p className="flex items-center gap-2 text-sm font-bold text-red-700"><IconX className="h-4 w-4" /> Weak</p>
                  <p className="mt-2 text-slate-700">“We made an e-commerce app with many features.”</p>
                  <p className="mt-3 text-sm text-slate-500">Vague, no ownership, nothing the interviewer can follow up on.</p>
                </div>
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5">
                  <p className="flex items-center gap-2 text-sm font-bold text-emerald-700"><IconCheck className="h-4 w-4" /> Strong</p>
                  <p className="mt-2 text-slate-700">“I built the payment API in Spring Boot. Duplicate payments were happening, so I added an idempotency key and the problem stopped.”</p>
                  <p className="mt-3 text-sm text-slate-500">Specific ownership, a real problem and a result: what interviewers remember.</p>
                </div>
              </div>
            </div>
          )}

          {t.id === "sql" && (
            <div className="mt-4 grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-center">
              <div className="overflow-hidden rounded-2xl bg-navy-950 ring-1 ring-navy-800">
                <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-2.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-white/20" /><span className="h-2.5 w-2.5 rounded-full bg-white/20" /><span className="h-2.5 w-2.5 rounded-full bg-accent" />
                  <span className="ml-2 font-mono text-xs text-slate-300">top_product_per_category.sql</span>
                </div>
                <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-slate-100"><code>{SQL}</code></pre>
              </div>
              <div>
                <p className="font-display text-xl font-bold tracking-tight text-navy-900">“Find the top-selling product in each category.”</p>
                <p className="mt-2 text-slate-600">A favourite in live SQL rounds. The lesson explains the window function line by line, when to use RANK instead, and the double-counting trap with joins.</p>
              </div>
            </div>
          )}

          {t.id === "exam" && (
            <div className="mt-4">
              <p className="font-semibold text-navy-900">Click-through rose from 2% to 3%. Which is correct?</p>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {[
                  ["+1 percentage point, a 50% relative increase", true],
                  ["+1%", false],
                  ["+50 percentage points", false],
                  ["+3%", false],
                ].map(([o, right]) => (
                  <li key={String(o)} className={`flex items-start gap-2 rounded-xl px-4 py-3 text-sm ${right ? "bg-emerald-50 font-semibold text-emerald-800 ring-1 ring-emerald-200" : "bg-slate-50 text-slate-600 ring-1 ring-slate-200"}`}>
                    {right ? <IconCheck className="mt-0.5 h-4 w-4 shrink-0" /> : <span className="mt-0.5 h-4 w-4 shrink-0" />} {o}
                  </li>
                ))}
              </ul>
              <p className="mt-4 rounded-xl bg-orange-50 p-4 text-sm text-orange-950 ring-1 ring-orange-100">
                <span className="font-bold">Explanation shown after you answer:</span> (3 − 2) ÷ 2 = 50% relative; the absolute change is 1 percentage point. Mock exam 1 explains every question the same way.
              </p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
