import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import Footer from "@/components/Footer";
import { IconArrowRight, IconBadge, IconBook, IconCheck, IconChevronDown, IconClock, IconGrid, IconShield, IconSparkles } from "@/components/Icons";
import SiteHeader from "@/components/SiteHeader";
import { priceShort, toCourseOutline } from "@/lib/catalog";
import { getPublicCatalog } from "@/lib/catalogStore";
import { SHIP_AI_COURSE, SHIP_AI_TAGLINES } from "@/lib/seed/shipAi";

export const metadata: Metadata = {
  title: "Ship AI: Zero to Production — AI engineering for B.Tech students & developers",
  description:
    "Stop building demos. Start shipping AI. A hands-on production AI engineering course for B.Tech, BCA and MCA students and junior developers: FastAPI, structured outputs, hybrid RAG, agents, MCP, evals, guardrails, Docker, streaming and cost engineering.",
  alternates: { canonical: "/engineering" },
};

const COURSE_URL = `/courses/${SHIP_AI_COURSE.id}`;
const SIGN_UP = "/register?as=developer";

const STATS = [
  ["6", "modules"],
  ["19", "deep lessons"],
  ["70+", "production code files"],
  ["3", "industry capstones"],
];

const FORMAT = [
  ["College myth vs. industry reality", "Why the textbook approach breaks with real users, real bills and real failures."],
  ["System architecture visual", "A diagram for every lesson, editable Mermaid source and an image-generation prompt."],
  ["Production code walkthrough", "Clean, modular Python with comments on edge cases, latency and cost."],
  ["The builder’s prompt vault", "Ready-to-use prompts for coding assistants and for your LLM features."],
  ["Real-world idea & mini-challenge", "A SaaS or enterprise use case and a task with acceptance criteria."],
];

/** Per-module pitch and diagram; lesson titles come from the live catalog so admin edits show here. */
const MODULES = [
  { img: "m1-l1", tag: "Backend", pitch: "Wrap LLMs in typed FastAPI services. Force strict JSON with Pydantic v2, repair loops, retries, timeouts and circuit breakers." },
  { img: "m2-l2", tag: "RAG", pitch: "Semantic chunking, metadata filters, BM25 + vectors with RRF, cross-encoder reranking and citations your server verifies." },
  { img: "m3-l2", tag: "Agents", pitch: "Tool calling behind a validation firewall, LangGraph state machines with human approval, and your own MCP server." },
  { img: "m4-l1", tag: "Quality", pitch: "Golden sets, LLM-as-a-judge and CI gates; OpenTelemetry traces; layered defences against prompt injection." },
  { img: "m5-l1", tag: "Deploy", pitch: "Slim Docker images, SSE streaming for instant first tokens, semantic caching, model routing and token budgets." },
  { img: "m6-l1", tag: "Capstones", pitch: "GST invoice auditor, clinic triage assistant and e-commerce support agent — plus portfolio and system design prep." },
];

const STACK = ["Python 3.12", "FastAPI", "Pydantic v2", "httpx · asyncio", "tenacity", "pgvector", "BM25 · RRF", "Cross-encoders", "LangGraph", "MCP", "DeepEval · Ragas", "OpenTelemetry", "Redis", "Docker", "Server-Sent Events", "GitHub Actions"];

const FOR = [
  "B.Tech students in CSE, IT, ECE, EEE and allied branches",
  "BCA and MCA students",
  "Junior developers moving into AI engineering roles",
  "Anyone who knows basic Python and has called an API before",
];

const FAQ: [string, string][] = [
  ["Do I need machine-learning or maths background?", "No. This is an engineering course, not a model-training course. If you can write Python functions, use pip and call an HTTP API, you are ready. We explain every new library as we use it."],
  ["Which AI provider does the code use?", "The code talks to any OpenAI-compatible Chat Completions endpoint through httpx, so you can use the provider of your choice — including free tiers and local models — by changing a URL and a key in your .env file."],
  ["Is there video?", "It is a read-and-build course: detailed text, diagrams and code you run yourself. Each lesson needs at least a minute of reading before you can mark it complete — real progress comes from doing the mini-challenges."],
  ["I’m a working developer, not a student. Can I join?", "Yes. Choose “Engineer or developer” when you sign up and enter your company and role. Junior developers are exactly who this course is for."],
  ["Will I get a certificate?", "Yes. Finish the lessons and pass a 25-question online exam (70% to pass) to earn the Ship AI: Production AI Engineer certificate with a QR code anyone can verify."],
];

async function ModuleGrid() {
  await connection();
  const { courses } = await getPublicCatalog();
  const live = courses.find((c) => c.id === SHIP_AI_COURSE.id);
  const syllabus = toCourseOutline(live ?? SHIP_AI_COURSE).syllabus;
  return (
    <ol className="mt-12 grid gap-6 md:grid-cols-2">
      {MODULES.map((m, i) => {
        const mod = syllabus[i];
        if (!mod) return null;
        return (
          <li key={m.img} className="card flex flex-col overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element -- static SVG diagram */}
            <img src={`/courses/ship-ai/${m.img}.svg`} alt="" loading="lazy" className="aspect-[16/9] w-full border-b border-slate-100 bg-white object-contain" />
            <div className="flex flex-1 flex-col p-6">
              <p className="flex items-center gap-2 text-xs font-bold tracking-wide text-cyan-700 uppercase">
                <span className="rounded-full bg-cyan-50 px-2 py-0.5 ring-1 ring-cyan-100">{m.tag}</span> Module {i + 1}
              </p>
              <h3 className="mt-2 font-display text-lg leading-snug font-bold text-navy-900">{mod.title.replace(/^Module \d+ · /, "")}</h3>
              <p className="mt-2 text-sm text-slate-600">{m.pitch}</p>
              <ul className="mt-4 space-y-1.5 border-t border-slate-100 pt-4 text-sm text-slate-700">
                {mod.lessons.map((l) => (
                  <li key={l.title} className="flex items-start gap-2">
                    <IconCheck className="mt-0.5 h-4 w-4 shrink-0 text-cyan-600" />
                    <span className="min-w-0 flex-1">{l.title}</span>
                    <span className="shrink-0 text-xs text-slate-400">{l.minutes} min</span>
                  </li>
                ))}
              </ul>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

async function PriceTag() {
  await connection();
  const { courses } = await getPublicCatalog();
  const live = courses.find((c) => c.id === SHIP_AI_COURSE.id);
  return <>{live ? (live.launch ? "Coming soon" : priceShort(live.price)) : "Coming soon"}</>;
}

export default function EngineeringPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-navy-900 to-cyan-950 text-white">
          <div className="bg-grid absolute inset-0" aria-hidden="true" />
          <div className="absolute -top-40 -right-24 h-[28rem] w-[28rem] rounded-full bg-cyan-500/25 blur-3xl" aria-hidden="true" />
          <div className="absolute -bottom-48 -left-32 h-[26rem] w-[26rem] rounded-full bg-violet-500/20 blur-3xl" aria-hidden="true" />
          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pt-16 pb-20 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:px-8 lg:pt-24">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold tracking-wide text-cyan-200">
                <IconSparkles className="h-4 w-4 text-accent" /> For B.Tech · BCA · MCA · junior developers
              </span>
              <h1 className="mt-6 font-display text-4xl leading-[1.08] font-extrabold tracking-tight text-balance sm:text-5xl lg:text-6xl">
                Ship AI: <span className="bg-gradient-to-r from-cyan-300 via-brand-teal to-violet-300 bg-clip-text text-transparent">Zero to Production</span>
              </h1>
              <p className="mt-5 font-display text-xl font-semibold text-white sm:text-2xl">{SHIP_AI_TAGLINES.headline}</p>
              <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate-300">{SHIP_AI_TAGLINES.sub}</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href={COURSE_URL} className="btn-primary px-6 py-3.5 text-base">See the full course <IconArrowRight className="h-4 w-4" /></Link>
                <Link href={SIGN_UP} className="btn-ghost-dark px-6 py-3.5 text-base">Sign up free</Link>
              </div>
              <p className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-300">
                <span className="flex items-center gap-1.5"><IconClock className="h-4 w-4 text-cyan-300" /> {SHIP_AI_COURSE.hours} hrs · self-paced</span>
                <span className="flex items-center gap-1.5"><IconBadge className="h-4 w-4 text-cyan-300" /> Verifiable certificate</span>
                <span className="flex items-center gap-1.5"><IconBook className="h-4 w-4 text-cyan-300" /> <Suspense fallback="…"><PriceTag /></Suspense></span>
              </p>
            </div>
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element -- static SVG illustration */}
              <img src="/courses/ship-ai/cover.svg" alt="Ship AI: Zero to Production — from notebook to a production AI system" className="w-full rounded-3xl bg-white shadow-2xl ring-1 ring-white/20" />
            </div>
          </div>
          <div className="relative border-t border-white/10 bg-white/5">
            <dl className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 sm:px-6 md:grid-cols-4 lg:px-8">
              {STATS.map(([n, label]) => (
                <div key={label} className="text-center">
                  <dt className="sr-only">{label}</dt>
                  <dd className="font-display text-3xl font-extrabold text-white sm:text-4xl">{n}</dd>
                  <dd className="mt-1 text-sm text-slate-300">{label}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {SHIP_AI_TAGLINES.lines.map((t) => (
                <li key={t} className="rounded-2xl border-l-4 border-cyan-500 bg-slate-50 p-5 font-display text-lg leading-snug font-semibold text-navy-900">“{t}”</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="bg-slate-50 py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <span className="eyebrow"><IconGrid className="h-3.5 w-3.5" /> Every lesson, same five parts</span>
              <h2 className="section-title mt-4">Built like an engineering design review</h2>
              <p className="section-lede">No fluff, no hype. Each lesson explains why things break before showing how professionals fix them.</p>
            </div>
            <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
              {FORMAT.map(([title, body], i) => (
                <li key={title} className="card p-6">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-cyan-100 font-display font-bold text-cyan-800">{i + 1}</span>
                  <p className="mt-4 font-display font-semibold text-navy-900">{title}</p>
                  <p className="mt-1 text-sm text-slate-600">{body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <span className="eyebrow">Syllabus</span>
              <h2 className="section-title mt-4">Six modules from API call to production system</h2>
              <p className="section-lede">Every lesson has its own architecture diagram — here is one from each module.</p>
            </div>
            <Suspense fallback={<div className="mt-12 h-96 animate-pulse rounded-2xl bg-slate-100" />}>
              <ModuleGrid />
            </Suspense>
          </div>
        </section>

        <section className="bg-navy-900 py-20 text-white lg:py-24">
          <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
            <div>
              <p className="text-xs font-bold tracking-wide text-cyan-300 uppercase">What you’ll work with</p>
              <h2 className="mt-3 font-display text-3xl font-bold">The stack product teams actually use</h2>
              <ul className="mt-6 flex flex-wrap gap-2">
                {STACK.map((s) => <li key={s} className="rounded-full bg-white/10 px-3 py-1.5 font-mono text-xs text-cyan-100 ring-1 ring-white/15">{s}</li>)}
              </ul>
            </div>
            <div>
              <p className="text-xs font-bold tracking-wide text-cyan-300 uppercase">Who it’s for</p>
              <h2 className="mt-3 font-display text-3xl font-bold">You, if you want to build — not just prompt</h2>
              <ul className="mt-6 space-y-3">
                {FOR.map((f) => <li key={f} className="flex items-start gap-2.5 text-slate-200"><IconCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand-teal" /> {f}</li>)}
              </ul>
              <p className="mt-6 flex items-start gap-2 rounded-xl bg-white/5 p-4 text-sm text-slate-300 ring-1 ring-white/10">
                <IconShield className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" /> Provider-neutral code: it works with any OpenAI-compatible API, so you can learn on free tiers or local models.
              </p>
            </div>
          </div>
        </section>

        <section className="bg-slate-50 py-20 lg:py-24">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <div className="text-center">
              <span className="eyebrow">FAQ</span>
              <h2 className="section-title mt-4">Before you start</h2>
            </div>
            <div className="mt-10 space-y-3">
              {FAQ.map(([q, a]) => (
                <details key={q} className="group card overflow-hidden">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 font-semibold text-navy-900 [&::-webkit-details-marker]:hidden">
                    {q}
                    <IconChevronDown className="h-5 w-5 shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="px-6 pb-5 text-slate-600">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 to-cyan-950 py-20 text-white">
          <div className="bg-grid absolute inset-0" aria-hidden="true" />
          <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6">
            <h2 className="font-display text-3xl font-bold text-balance sm:text-4xl">Your CGPA gets you the interview. Your production project gets you the offer.</h2>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href={SIGN_UP} className="btn-primary px-6 py-3.5 text-base">Sign up and start shipping <IconArrowRight className="h-4 w-4" /></Link>
              <Link href={COURSE_URL} className="btn-ghost-dark px-6 py-3.5 text-base">View course details</Link>
            </div>
            <p className="mt-4 text-sm text-slate-300">Students and working developers both sign up as <strong>Engineer or developer</strong>.</p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
