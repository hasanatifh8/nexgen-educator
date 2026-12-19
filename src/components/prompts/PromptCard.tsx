"use client";

import { useState } from "react";
import { IconCheck } from "@/components/Icons";
import type { FreePrompt } from "@/lib/freePrompts";

/** WhatsApp's share link: opens the app (phone) or WhatsApp Web with the text ready to send. */
export const whatsappHref = (text: string) => `https://wa.me/?text=${encodeURIComponent(text)}`;

const WhatsAppIcon = (p: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={p.className}>
    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91A9.85 9.85 0 0 0 12.04 2Zm5.8 14.13c-.25.69-1.44 1.32-2 1.36-.51.05-1 .24-3.36-.7-2.84-1.12-4.65-4.03-4.79-4.22-.14-.19-1.14-1.52-1.14-2.9 0-1.38.72-2.06.98-2.34.25-.28.55-.35.74-.35h.53c.17 0 .4-.06.62.48.25.6.84 2.07.92 2.22.07.15.12.32.02.51-.1.19-.15.32-.29.49-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.29.77 1.27 1.65 2.06 1.13 1.01 2.09 1.32 2.38 1.47.29.15.46.12.63-.07.17-.19.73-.85.93-1.15.19-.29.39-.24.65-.15.27.1 1.7.8 1.99.95.29.15.48.22.55.34.07.12.07.69-.18 1.37Z" />
  </svg>
);

export function WhatsAppShare({ text, label = "Share on WhatsApp", className = "" }: { text: string; label?: string; className?: string }) {
  return (
    <a href={whatsappHref(text)} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[#25D366] px-3 text-xs font-bold text-[#0b3d1f] hover:bg-[#1fbd5a] ${className}`}>
      <WhatsAppIcon className="h-4 w-4" /> {label}
    </a>
  );
}

/** One public prompt: copy it, or send it to a colleague or friend on WhatsApp with a link back to the page. */
export default function PromptCard({ n, p, pageUrl }: { n: number; p: FreePrompt; pageUrl: string }) {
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
  const share = `*${p.title}* (free AI prompt)\n\n${p.prompt}\n\nMore free prompts: ${pageUrl}`;
  return (
    <li id={`prompt-${n}`} className="scroll-mt-24 overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-slate-200">
      <div className="flex items-start gap-3 px-5 pt-5 sm:px-6">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-violet-600 text-sm font-bold text-white">{n}</span>
        <div className="min-w-0">
          <h2 className="font-display text-lg leading-snug font-semibold text-navy-900">{p.title}</h2>
          <p className="mt-0.5 text-sm text-slate-600">Use it when: {p.when}</p>
        </div>
      </div>
      <p className="mx-5 mt-4 rounded-xl bg-violet-50 px-4 py-3.5 text-[15px] leading-relaxed whitespace-pre-line text-slate-800 ring-1 ring-violet-100 sm:mx-6">{p.prompt}</p>
      {p.tip && <p className="mx-5 mt-3 text-sm font-medium text-emerald-800 sm:mx-6">Tip: {p.tip}</p>}
      <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 px-5 py-3 sm:px-6">
        <button type="button" onClick={copy} aria-live="polite" className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-navy-900 px-3 text-xs font-bold text-white hover:bg-navy-800">
          {copied ? <><IconCheck className="h-3.5 w-3.5" /> Copied</> : "Copy prompt"}
        </button>
        <WhatsAppShare text={share} />
      </div>
    </li>
  );
}
