import Link from "next/link";
import { LEADER_QUOTES, QUOTES_NOT_AFFILIATED } from "@/lib/research";
import { IconArrowRight, IconLink, IconSparkles } from "../Icons";

/** Slight, alternating tilt so the cards read as clippings pinned to a board. Flat on phones. */
const TILT = ["lg:-rotate-1", "lg:rotate-1", "lg:rotate-[0.6deg]", "lg:-rotate-[0.8deg]"];

/**
 * “Why learn AI now”, told through what public figures have said, styled as newspaper clippings.
 * Quotes are verbatim and linked (rules in lib/research.ts). No mastheads, photos or logos.
 */
export default function LeadersOnAi() {
  return (
    <section id="leaders-on-ai" aria-labelledby="leaders-title" className="bg-white py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow"><IconSparkles className="h-3.5 w-3.5" /> In the news</span>
          <h2 id="leaders-title" className="section-title mt-4">Why learn AI now? Hear it from the leaders.</h2>
          <p className="section-lede">
            The people shaping the future agree: AI will change almost every job, including teaching. The good news is
            that anyone can learn it, one short lesson at a time.
          </p>
        </div>

        <ul className="mt-14 grid gap-8 md:grid-cols-2 lg:gap-10">
          {LEADER_QUOTES.map((q, i) => (
            <li key={q.name} className={`transition-transform duration-300 hover:rotate-0 motion-reduce:transition-none ${TILT[i % TILT.length]}`}>
              <figure className="relative flex h-full flex-col bg-[#fbf7ee] px-6 pt-8 pb-6 shadow-[0_1px_2px_rgb(15_42_74/0.08),0_12px_28px_-8px_rgb(15_42_74/0.18)] ring-1 ring-[#e9dfc8] sm:px-8">
                {/* a strip of tape holding the clipping */}
                <span className="absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 -rotate-2 bg-amber-200/70 shadow-sm" aria-hidden="true" />

                <p className="border-y-2 border-double border-navy-900/70 py-1.5 text-center font-serif text-[11px] font-semibold tracking-[0.18em] text-slate-700 uppercase">
                  {q.context} · {q.date}
                </p>

                <blockquote className="mt-5 flex-1 font-serif text-xl leading-snug text-pretty text-navy-950 sm:text-2xl">
                  <span className="mr-1 font-serif text-4xl leading-none text-accent-strong" aria-hidden="true">“</span>
                  {q.quote}
                </blockquote>

                <figcaption className="mt-6 flex flex-wrap items-end justify-between gap-x-4 gap-y-1 border-t border-navy-900/15 pt-4">
                  <span>
                    <span className="block font-display font-bold text-navy-900">{q.name}</span>
                    <span className="block text-sm text-slate-600">{q.role}</span>
                  </span>
                  <a
                    href={q.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand-ink hover:underline"
                  >
                    Read the source <IconLink className="h-3.5 w-3.5" />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>

        <div className="mt-14 flex flex-col items-center gap-4 text-center">
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/register" className="btn-primary px-6 py-3">Start learning AI free <IconArrowRight className="h-4 w-4" /></Link>
            <Link href="/find-my-course" className="btn-secondary px-6 py-3">Find my course</Link>
          </div>
          <p className="max-w-2xl text-xs text-slate-500">{QUOTES_NOT_AFFILIATED}</p>
        </div>
      </div>
    </section>
  );
}
