"use client";

import { useState } from "react";
import { IconCheck, IconChevronDown, IconDownload, IconSparkles } from "@/components/Icons";
import type { LibraryPrompt, PromptLibrary } from "@/lib/promptLibraries";

/** One course's prompt library: download it as a PDF, or open it here and copy prompts one by one. */
export default function PromptLibraryCard({ lib, courseTitle, learner, siteUrl }: { lib: PromptLibrary; courseTitle: string; learner: string; siteUrl: string }) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const download = async () => {
    setBusy(true);
    setFailed(false);
    try {
      const [{ jsPDF }, { loadProposalAssets }, { buildPromptLibraryPdf }] = await Promise.all([
        import("jspdf"),
        import("@/lib/proposal/assets"),
        import("@/lib/promptLibraryPdf"),
      ]);
      const doc = buildPromptLibraryPdf(jsPDF, lib, { learner, courseTitle, siteUrl: siteUrl || window.location.origin }, await loadProposalAssets());
      doc.save(`${lib.title.replace(/[^\w]+/g, "-").replace(/^-|-$/g, "")}.pdf`);
    } catch (e) {
      console.error(e);
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/70">
      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:p-6">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-violet-50 text-violet-700 ring-1 ring-violet-100">
          <IconSparkles className="h-6 w-6" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-lg leading-snug font-semibold text-navy-900">{lib.title}</h2>
          <p className="mt-0.5 text-xs font-semibold text-brand-ink">Free with {courseTitle}</p>
          <p className="mt-2 text-sm text-slate-600">{lib.intro}</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button type="button" onClick={download} disabled={busy} className="btn-primary py-2.5 text-sm">
              <IconDownload className="h-4 w-4" /> {busy ? "Preparing PDF…" : `Download PDF (${lib.prompts.length} prompts)`}
            </button>
          </div>
          {failed && <p className="mt-2 text-xs font-medium text-red-600">Couldn’t create the PDF. Please check your internet connection and try again.</p>}
        </div>
      </div>

      <details className="group border-t border-slate-100">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-5 text-sm font-semibold text-navy-900 hover:bg-slate-50 sm:px-6 [&::-webkit-details-marker]:hidden">
          See the prompts here and copy them
          <IconChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" />
        </summary>
        <div className="space-y-4 px-5 pb-6 sm:px-6">
          <ul className="list-disc space-y-1 rounded-xl bg-sky-50 py-3 pr-4 pl-8 text-sm text-slate-700 ring-1 ring-sky-100">
            {lib.rules.map((r) => <li key={r}>{r}</li>)}
          </ul>
          <ol className="space-y-4">
            {lib.prompts.map((p, i) => <PromptItem key={p.title} n={i + 1} p={p} />)}
          </ol>
          <div className="rounded-xl bg-navy-900 p-4 text-sm text-slate-200 sm:p-5">
            <p className="font-display font-semibold text-white">{lib.recipe.title}</p>
            <ol className="mt-3 space-y-1.5">
              {lib.recipe.steps.map(([name, what], i) => (
                <li key={name}><span className="font-semibold text-sky-300">{i + 1}. {name}:</span> {what}</li>
              ))}
            </ol>
            <p className="mt-3 text-slate-300 italic">{lib.recipe.example}</p>
          </div>
        </div>
      </details>
    </section>
  );
}

function PromptItem({ n, p }: { n: number; p: LibraryPrompt }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(p.prompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };
  return (
    <li className="rounded-xl ring-1 ring-violet-200">
      <div className="flex items-start justify-between gap-3 rounded-t-xl bg-violet-50 px-4 py-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-navy-900"><span className="text-violet-700">{n}.</span> {p.title}</p>
          <p className="mt-0.5 text-xs text-slate-600">Use it when: {p.when}</p>
        </div>
        <button type="button" onClick={copy} aria-live="polite" className="flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg bg-white px-3 text-xs font-bold text-violet-700 ring-1 ring-violet-200 hover:bg-violet-100">
          {copied ? <><IconCheck className="h-3.5 w-3.5" /> Copied</> : "Copy"}
        </button>
      </div>
      <p className="px-4 py-3 text-sm whitespace-pre-line text-slate-800">{p.prompt}</p>
      {p.tip && <p className="border-t border-violet-100 px-4 py-2.5 text-xs font-medium text-emerald-800">Tip: {p.tip}</p>}
    </li>
  );
}
