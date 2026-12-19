import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/Footer";
import { IconArrowRight, IconSparkles } from "@/components/Icons";
import JsonLd from "@/components/JsonLd";
import SiteHeader from "@/components/SiteHeader";
import { WhatsAppShare } from "@/components/prompts/PromptCard";
import { PROMPT_COLLECTIONS, totalFreePrompts } from "@/lib/freePrompts";
import { absoluteUrl } from "@/lib/organization";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbLd } from "@/lib/structuredData";

export const metadata: Metadata = pageMetadata({
  title: "Free AI prompts for teachers and students in India",
  description: `${totalFreePrompts} free, copy-ready ChatGPT and AI prompts for Indian teachers and students: lesson plans, worksheets, question papers, parent messages, board exam preparation and college study.`,
  path: "/prompts",
});

const GROUPS = [
  { audience: "teachers", title: "For teachers", text: "Plan lessons, make worksheets and question papers, write feedback and parent messages, in minutes." },
  { audience: "students", title: "For students", text: "Understand chapters, practise board-style questions and revise smarter, without copying." },
] as const;

export default function PromptsHubPage() {
  return (
    <>
      <SiteHeader />
      <JsonLd data={[breadcrumbLd([{ name: "Home", path: "/" }, { name: "Free AI prompts", path: "/prompts" }])]} />
      <main className="flex-1">
        <section className="relative overflow-hidden bg-navy-900 py-16 text-white lg:py-24">
          <div className="bg-grid absolute inset-0" aria-hidden="true" />
          <div className="absolute -top-32 -right-24 h-96 w-96 rounded-full bg-brand/25 blur-3xl" aria-hidden="true" />
          <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold tracking-wide text-sky-200 uppercase">
              <IconSparkles className="h-4 w-4 text-accent" /> 100% free · no sign-up
            </span>
            <h1 className="mt-5 font-display text-3xl font-bold tracking-tight text-balance sm:text-5xl">Free AI prompts for Indian teachers and students</h1>
            <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-300">
              {totalFreePrompts} copy-ready prompts for ChatGPT, Gemini, Claude and Copilot, written for CBSE, ICSE and State board classrooms. Copy one, fill in your class and topic, and save an hour.
            </p>
            <div className="mt-7 flex justify-center">
              <WhatsAppShare text={`${totalFreePrompts} free AI prompts for Indian teachers and students: lesson plans, worksheets, board exam prep and more.\n${absoluteUrl("/prompts")}`} label="Share with your colleagues on WhatsApp" className="min-h-11 px-4 text-sm" />
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-6xl space-y-14 px-4 py-14 sm:px-6 lg:py-20">
          {GROUPS.map((g) => (
            <section key={g.audience}>
              <h2 className="font-display text-2xl font-bold text-navy-900 sm:text-3xl">{g.title}</h2>
              <p className="mt-2 text-slate-600">{g.text}</p>
              <ul className="mt-6 grid gap-5 md:grid-cols-3">
                {PROMPT_COLLECTIONS.filter((c) => c.audience === g.audience).map((c) => (
                  <li key={c.slug}>
                    <Link href={`/prompts/${c.slug}`} className="card flex h-full flex-col p-6 transition hover:-translate-y-0.5 hover:shadow-lg">
                      <span className="text-xs font-bold tracking-wider text-violet-700 uppercase">{c.prompts.length} prompts</span>
                      <span className="mt-1 font-display text-lg leading-snug font-bold text-navy-900">{c.h1}</span>
                      <span className="mt-2 flex-1 text-sm text-slate-600">{c.prompts.slice(0, 3).map((p) => p.title).join(" · ")} and more</span>
                      <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-ink">Open prompts <IconArrowRight className="h-4 w-4" /></span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}

          <section className="rounded-3xl bg-white p-6 shadow-card ring-1 ring-slate-200 sm:p-10">
            <h2 className="font-display text-xl font-bold text-navy-900">Why these prompts work</h2>
            <p className="mt-3 text-slate-700">
              A good prompt tells the AI <strong>who it should act as</strong>, <strong>what you want</strong>, <strong>who it is for</strong> and <strong>how the answer should look</strong>. Every prompt here follows that recipe and uses Indian classroom examples, so you get answers that fit your students instead of generic, foreign material.
            </p>
            <p className="mt-3 text-slate-700">
              AI still makes mistakes. Check facts and answer keys against your textbook, and never paste students’ personal details.{" "}
              <Link href="/courses" className="font-semibold text-brand-ink hover:underline">Our courses</Link> teach you to write prompts like these yourself and to use AI safely.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
