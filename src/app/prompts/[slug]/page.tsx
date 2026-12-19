import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Footer from "@/components/Footer";
import { IconArrowRight, IconCheck, IconSparkles } from "@/components/Icons";
import JsonLd from "@/components/JsonLd";
import SiteHeader from "@/components/SiteHeader";
import CourseCta from "@/components/prompts/CourseCta";
import PromptCard, { WhatsAppShare } from "@/components/prompts/PromptCard";
import { PROMPT_COLLECTIONS, STUDENT_RULES, TEACHER_RULES, collectionBySlug } from "@/lib/freePrompts";
import { absoluteUrl } from "@/lib/organization";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbLd } from "@/lib/structuredData";

export const generateStaticParams = () => PROMPT_COLLECTIONS.map((c) => ({ slug: c.slug }));

export async function generateMetadata({ params }: PageProps<"/prompts/[slug]">): Promise<Metadata> {
  const c = collectionBySlug((await params).slug);
  if (!c) return {};
  return pageMetadata({ title: c.title, description: c.description, path: `/prompts/${c.slug}` });
}

const STEPS = [
  ["Copy a prompt", "Tap “Copy prompt” on any card below."],
  ["Fill in the brackets", "Replace the parts in [square brackets] with your own class, subject or topic."],
  ["Paste and check", "Paste it into ChatGPT, Gemini, Claude or Copilot. Read the answer carefully and ask follow-up questions."],
];

export default async function PromptCollectionPage({ params }: PageProps<"/prompts/[slug]">) {
  const c = collectionBySlug((await params).slug);
  if (!c) notFound();
  const path = `/prompts/${c.slug}`;
  const url = absoluteUrl(path);
  const rules = c.audience === "teachers" ? TEACHER_RULES : STUDENT_RULES;
  const others = PROMPT_COLLECTIONS.filter((x) => x.slug !== c.slug);
  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: c.h1,
    numberOfItems: c.prompts.length,
    itemListElement: c.prompts.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.title, url: `${url}#prompt-${i + 1}` })),
  };

  return (
    <>
      <SiteHeader />
      <JsonLd data={[breadcrumbLd([{ name: "Home", path: "/" }, { name: "Free AI prompts", path: "/prompts" }, { name: c.name, path }]), itemList]} />
      <main className="flex-1">
        <section className="relative overflow-hidden bg-navy-900 py-14 text-white lg:py-20">
          <div className="bg-grid absolute inset-0" aria-hidden="true" />
          <div className="relative mx-auto max-w-4xl px-4 sm:px-6">
            <nav aria-label="Breadcrumb" className="text-sm text-slate-300">
              <Link href="/prompts" className="hover:text-white hover:underline">Free AI prompts</Link> <span aria-hidden="true">/</span> {c.name}
            </nav>
            <span className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold tracking-wide text-sky-200 uppercase">
              <IconSparkles className="h-4 w-4 text-accent" /> Free · {c.prompts.length} prompts · {c.audience === "teachers" ? "For teachers" : "For students"}
            </span>
            <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-balance sm:text-5xl">{c.h1}</h1>
            <p className="mt-5 max-w-3xl text-lg text-slate-300">{c.intro}</p>
            <div className="mt-6">
              <WhatsAppShare text={`Free AI prompts: ${c.h1}. Copy-ready for ChatGPT, Gemini, Claude or Copilot.\n${url}`} label="Share this page on WhatsApp" className="min-h-11 px-4 text-sm" />
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-4xl space-y-10 px-4 py-12 sm:px-6 lg:py-16">
          <section className="grid gap-4 sm:grid-cols-3">
            {STEPS.map(([t, d], i) => (
              <div key={t} className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-200">
                <p className="text-xs font-bold tracking-wider text-brand-ink uppercase">Step {i + 1}</p>
                <p className="mt-1 font-display font-semibold text-navy-900">{t}</p>
                <p className="mt-1 text-sm text-slate-600">{d}</p>
              </div>
            ))}
          </section>

          <section className="rounded-2xl bg-sky-50 p-5 ring-1 ring-sky-100 sm:p-6">
            <h2 className="font-display font-semibold text-navy-900">Before you start</h2>
            <ul className="mt-3 space-y-2">
              {rules.map((r) => (
                <li key={r} className="flex gap-2 text-sm text-slate-700"><IconCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> {r}</li>
              ))}
            </ul>
          </section>

          <ol className="space-y-5">
            {c.prompts.map((p, i) => <PromptCard key={p.title} n={i + 1} p={p} pageUrl={url} />)}
          </ol>

          <Suspense fallback={null}>
            <CourseCta
              courseIds={c.courses}
              heading={c.audience === "teachers" ? "Learn to write prompts like these for every lesson" : "Learn to use AI the smart, honest way"}
            />
          </Suspense>

          <section>
            <h2 className="font-display text-xl font-bold text-navy-900">More free prompts</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {others.map((o) => (
                <li key={o.slug}>
                  <Link href={`/prompts/${o.slug}`} className="flex items-center justify-between gap-3 rounded-xl bg-white px-4 py-3.5 text-sm font-semibold text-navy-900 shadow-card ring-1 ring-slate-200 hover:ring-brand">
                    <span>{o.name} <span className="font-normal text-slate-500">· {o.audience === "teachers" ? "Teachers" : "Students"}</span></span>
                    <IconArrowRight className="h-4 w-4 shrink-0 text-brand-ink" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
