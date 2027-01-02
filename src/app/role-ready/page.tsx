import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";
import Footer from "@/components/Footer";
import {
  IconArrowRight,
  IconBook,
  IconChevronDown,
  IconCheck,
  IconClock,
  IconLightbulb,
  IconNotes,
  IconSearch,
  IconShield,
  IconSignal,
  IconStar,
  IconTarget,
  IconTimer,
  IconUser,
  IconUsers,
  IconX,
} from "@/components/Icons";
import JsonLd from "@/components/JsonLd";
import CallbackForm from "@/components/roleReady/CallbackForm";
import ProofTabs from "@/components/roleReady/ProofTabs";
import ScorecardPreview from "@/components/roleReady/ScorecardPreview";
import SiteHeader from "@/components/SiteHeader";
import { EXAM_ATTEMPT_POLICY } from "@/lib/access";
import { formatINR, launchLabel, priceShort, priceWithGst, type Catalog } from "@/lib/catalog";
import { getPublicCatalog } from "@/lib/catalogStore";
import { INTERVIEWER, VERDICT_LABEL } from "@/lib/roleTracks";
import { SE_PROGRAM } from "@/lib/seed/roleTracks/softwareEngineer";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Role-Ready Tracks for IT Jobs: Live 1:1 Mock Interview with an Industry Expert",
  description:
    "Prepare for fresher IT jobs in India: Software Engineer, Data Analyst, AI Engineer, SOC Analyst and Agentic AI tracks. Learn what each role’s tests ask, take two mock exams, then a live 1:1 mock interview with a senior industry expert (not AI) and a written scorecard.",
  path: "/role-ready",
});

const sample = SE_PROGRAM.track!;

const TRUST = [
  { icon: IconUsers, text: "Live 1:1 interview with a real person, not AI" },
  { icon: IconUser, text: "Industry experts with 10+ years’ experience" },
  { icon: IconTarget, text: "5-skill written scorecard" },
  { icon: IconTimer, text: "Two timed mock exams" },
];

/** Live interviewer vs an AI mock-interview tool. Kept to differences that are true of any automated tool. */
const HUMAN_VS_AI = [
  { topic: "Follow-up questions", ai: "Fixed or predictable questions", human: "Digs into your project and your answers, the way a real panel does" },
  { topic: "Real pressure", ai: "Easy to pause, retry or close the tab", human: "A real person waiting for your answer, so you learn to handle nerves" },
  { topic: "Inside knowledge", ai: "General tips from the internet", human: INTERVIEWER.expertise },
  { topic: "Feedback", ai: "Generic advice on keywords", human: "What a working professional noticed about you, in plain words" },
];

/** “Introduce yourself (3 min)” → { label, minutes }. */
const timeline = sample.interview.format.map((f) => {
  const m = f.match(/^(.*?)\s*\((\d+)\s*min\)$/);
  return m ? { label: m[1], minutes: Number(m[2]) } : { label: f, minutes: 0 };
});

const VALUE = [
  { icon: IconSearch, title: "Know exactly what you’ll be asked", body: "No more guessing. Every lesson covers what your target role’s online tests and interviews really ask, with worked examples." },
  { icon: IconTarget, title: "Find your weak spots early", body: "The mock exams and the interview show you what to fix while it’s still practice, not in front of an employer." },
  { icon: IconUsers, title: "Confidence from real practice", body: "You’ll already have answered tough questions in front of a real interviewer, so the real day feels familiar, not frightening." },
  { icon: IconNotes, title: "A written 5-skill scorecard", body: "Scores from 1 to 5 on the skills interviewers judge, with notes on what went well and what to improve." },
  { icon: IconSignal, title: "An honest verdict", body: `${VERDICT_LABEL.ready}, ${VERDICT_LABEL.almost} or ${VERDICT_LABEL["not-yet"]}, so you know where you stand and what to practise next.` },
  { icon: IconLightbulb, title: "A stronger story about your projects", body: "Learn to explain what you built and your part in it: the question nearly every fresher is asked, and most answer vaguely." },
];

const STEPS = [
  { icon: IconTarget, title: "Pick your target role", body: "Software Engineer, Data Analyst, AI Engineer, SOC Analyst or Agentic AI Engineer: roles in demand, chosen from 2026 hiring and industry data." },
  { icon: IconBook, title: "Learn what the role is tested on", body: "18 to 23 lessons with worked examples, real code, queries and logs, and how each hiring round works at IT companies." },
  { icon: IconTimer, title: "Take two mock exams", body: "A practice paper with every answer explained, then a strict role assessment that unlocks your live interview." },
  { icon: IconUsers, title: "Face a real interviewer", body: "Pick times that suit you, meet a senior industry expert on video, then get your written scorecard by email." },
];

const COMPARE = {
  generic: ["Long video playlists you watch passively", "Quizzes that look nothing like company tests", "Practice with a chatbot, or with no one at all", "A completion certificate, whatever you learned"],
  ours: [
    "Short lessons on exactly what the role’s tests and interviews ask",
    "Two mock exams in the format IT companies use, with every practice answer explained",
    `A live 1:1 mock interview led by ${INTERVIEWER.who}`,
    "A written scorecard and an honest verdict on whether you are interview-ready",
  ],
};

const FAQ = [
  { q: "Is the mock interview with a real person or with AI?", a: `A real person, live on video. ${INTERVIEWER.pitch}` },
  {
    q: "What happens in the interview?",
    a: `It runs like a real round, for ${sample.interview.minutes} minutes: your introduction, a deep-dive into your project, core questions for your role, a small problem to solve, and HR questions. Each track shows you the exact format, the skills you’ll be scored on and practice questions before you book.`,
  },
  {
    q: "How do I book my interview?",
    a: "Pass mock exam 2, then choose a few times that suit you. Our team confirms one slot and emails you the video link. After the interview, we email you as soon as your scorecard is ready.",
  },
  {
    q: "What if I don’t pass mock exam 2?",
    a: `Revise and try again: you get up to ${EXAM_ATTEMPT_POLICY.maxAttempts} attempts a day. Mock exam 1 explains every answer, so it’s the best place to practise first.`,
  },
  {
    q: "Which track should I choose?",
    a: "Software Engineer suits B.Tech, BCA and MCA graduates. AI Engineer is a tech track that needs Python. Agentic AI Engineer is the advanced one, for people who already build with Python and web APIs. SOC Analyst suits IT and computer science graduates (BCA, B.Sc IT, B.Tech, MCA) who want a cybersecurity career. Data Analyst is open to any degree, including B.Com, B.Sc and BBA. Not sure? Ask for a call below and we’ll help you choose.",
  },
  { q: "Do I get a certificate?", a: "No. Role-Ready Tracks are interview preparation, not a certificate course. What you get is real practice, a written scorecard and an honest view of how ready you are." },
  {
    q: "Will this get me a job?",
    a: "We can’t promise a job or an interview call, and nobody honest can. What we can promise is that you’ll walk into your real interview knowing what to expect, having already faced a real interviewer, and knowing what to fix.",
  },
];

/** Who each track suits, shown as the card's badge. */
const AUDIENCE: Record<string, string> = {
  "role-ready-software-engineer": "Tech track · B.Tech, BCA, MCA",
  "role-ready-data-analyst": "Any degree · B.Com, B.Sc, BBA, B.Tech",
  "role-ready-ai-engineer": "Tech track · Python required",
  "role-ready-soc-analyst": "IT track · BCA, B.Sc IT, B.Tech",
  "role-ready-agentic-ai": "Advanced tech track · For developers",
};

const tracksIn = ({ programs, courses }: Catalog) =>
  programs.filter((p) => p.track).flatMap((p) => {
    const c = courses.find((x) => x.programId === p.id);
    return c ? [{ p, c, track: p.track! }] : [];
  });

async function TrackCards() {
  await connection();
  const tracks = tracksIn(await getPublicCatalog());
  if (!tracks.length) return <p className="text-slate-600">New tracks are being prepared. Please check back soon.</p>;
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
      {tracks.map(({ p, c, track }, i) => {
        const lessons = c.modules.reduce((n, m) => n + m.lessons.length, 0);
        const inside = [
          `${lessons} short lessons on what the tests and interviews ask`,
          `Mock exam 1: ${track.practice.questions.length} questions, every answer explained`,
          `Mock exam 2: ${p.exam.questions.length} scenario questions, a strict role assessment`,
          `${track.interview.prep.length} interview questions to prepare, with hints`,
          "How IT companies hire for this role, round by round",
        ];
        return (
          <article
            key={p.id}
            className={`group flex flex-col justify-between rounded-3xl border border-slate-200 border-t-4 bg-white p-7 shadow-card transition-all duration-300 hover:shadow-xl lg:last:odd:col-span-2 motion-safe:hover:-translate-y-1 ${i % 2 ? "border-t-accent" : "border-t-navy-900"}`}
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold tracking-wide text-slate-700 uppercase">{AUDIENCE[p.id] ?? "Tech track"}</span>
                {c.launch && <span className="rounded-full bg-orange-50 px-3 py-1 text-[11px] font-bold text-accent-deep ring-1 ring-orange-200">{launchLabel(c.launch)}</span>}
              </div>
              <h3 className="mt-5 font-display text-2xl font-bold tracking-tight text-navy-900">{track.role}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{track.demand}</p>
              <div className="mt-6 flex gap-3 rounded-2xl bg-orange-50 p-4 ring-1 ring-orange-100">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-accent text-white"><IconUsers className="h-4 w-4" /></span>
                <p className="text-sm leading-snug text-navy-900">
                  <span className="font-semibold">Live {track.interview.minutes}-minute 1:1 mock interview</span> with a senior industry expert, plus a written scorecard
                </p>
              </div>
              <p className="mt-6 text-xs font-bold tracking-[0.14em] text-slate-500 uppercase">Also inside</p>
              <ul className="mt-3 space-y-2.5">
                {inside.map((x) => (
                  <li key={x} className="flex gap-2.5 text-sm text-slate-700">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100"><IconCheck className="h-3 w-3" /></span>
                    {x}
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-8 border-t border-slate-100 pt-6">
              <p className="font-display text-3xl font-extrabold tracking-tight text-navy-900">{priceShort(c.price)}</p>
              {c.price > 0 && <p className="mt-1 text-sm text-slate-500">{formatINR(priceWithGst(c.price))} in total, including 18% GST. One payment, no subscription.</p>}
              <Link href={`/courses/${c.id}`} className="btn-primary mt-5 w-full py-3.5 text-base">
                {c.launch ? "View track & get notified" : "View full track & enrol"} <IconArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}

async function Callback() {
  await connection();
  const roles = tracksIn(await getPublicCatalog()).map(({ c, track }) => ({ courseId: c.id, role: track.role }));
  if (!roles.length) return null;
  return <CallbackForm roles={roles} />;
}

function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="text-xs font-bold tracking-[0.15em] text-accent-deep uppercase">{children}</p>;
}

export default function RoleReadyPage() {
  return (
    <>
      <SiteHeader />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQ.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
        }}
      />
      <main className="flex-1 bg-white">
        {/* 1 · Hero */}
        <section className="relative overflow-hidden bg-navy-950 text-white">
          <div className="bg-grid absolute inset-0 opacity-60" aria-hidden="true" />
          <div className="absolute -top-32 right-0 h-[30rem] w-[30rem] rounded-full bg-accent/15 blur-3xl" aria-hidden="true" />
          <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-14 px-4 pt-14 pb-20 sm:px-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:px-8 lg:pt-20 lg:pb-24">
            <div>
              <h1 className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-orange-200">
                <IconTarget className="h-4 w-4 text-accent" /> Role-Ready Tracks · IT job interview preparation
              </h1>
              <p className="mt-6 font-display text-4xl leading-[1.06] font-extrabold tracking-tight text-balance sm:text-5xl lg:text-[3.5rem]">
                Practise your IT interview with a senior industry expert, <span className="text-accent">before the one that counts.</span>
              </p>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-300">
                Learn exactly what your target role is tested on, clear two mock exams in the format IT companies use, then sit a {sample.interview.minutes}-minute 1:1 mock interview led by {INTERVIEWER.who}. Not a chatbot. You leave with a written scorecard and a clear plan.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="#tracks" className="btn-primary px-7 py-3.5 text-base">Choose your role <IconArrowRight className="h-4 w-4" /></Link>
                <Link href="#interview" className="btn-ghost-dark px-7 py-3.5 text-base">How the interview works</Link>
              </div>
              <ul className="mt-9 grid grid-cols-1 gap-x-6 gap-y-3 text-sm text-slate-300 sm:grid-cols-2">
                {TRUST.map(({ icon: Icon, text }) => (
                  <li key={text} className="flex items-center gap-2.5"><Icon className="h-4 w-4 shrink-0 text-accent" /> {text}</li>
                ))}
              </ul>
            </div>
            <ScorecardPreview role={sample.role} minutes={sample.interview.minutes} skills={sample.interview.rubric.map((r) => r.skill)} />
          </div>
        </section>

        {/* 2 · The live interview: the main reason to choose a track */}
        <section id="interview" className="scroll-mt-20 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <div className="mx-auto max-w-3xl text-center">
            <Eyebrow>The heart of every track</Eyebrow>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-balance text-navy-900 sm:text-4xl lg:text-5xl">
              Interviewed by an industry expert with 10+ years’ experience. <span className="text-accent-deep">Not an AI bot.</span>
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-slate-600">{INTERVIEWER.pitch}</p>
          </div>

          <div className="mt-14 grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
            {/* Human vs AI */}
            <div className="flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card">
              <div className="grid grid-cols-2 border-b border-slate-200 text-sm font-semibold">
                <p className="bg-slate-50 px-5 py-4 text-slate-500">AI mock-interview tool</p>
                <p className="flex items-center gap-2 bg-navy-900 px-5 py-4 text-white"><IconUsers className="h-4 w-4 text-accent" /> Our live interviewer</p>
              </div>
              <dl className="flex-1">
                {HUMAN_VS_AI.map(({ topic, ai, human }) => (
                  <div key={topic} className="border-b border-slate-100 last:border-b-0">
                    <dt className="px-5 pt-4 text-xs font-bold tracking-[0.14em] text-slate-500 uppercase">{topic}</dt>
                    <dd className="grid grid-cols-2 gap-4 px-5 pt-2 pb-4 text-sm leading-snug">
                      <span className="flex gap-2 text-slate-500"><IconX className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" /> {ai}</span>
                      <span className="flex gap-2 font-medium text-navy-900"><IconCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> {human}</span>
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="flex items-center gap-3 bg-orange-50 px-5 py-4 text-sm font-semibold text-navy-900 ring-1 ring-orange-100">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-accent text-white"><IconUser className="h-4 w-4" /></span>
                No scripts, no bots: one real person, one real conversation, honest feedback.
              </p>
            </div>

            {/* Minute-by-minute timeline */}
            <div className="relative overflow-hidden rounded-3xl bg-navy-900 p-7 text-white shadow-xl shadow-navy-900/20 sm:p-8">
              <div className="absolute -top-20 -right-20 h-56 w-56 rounded-full bg-accent/20 blur-3xl" aria-hidden="true" />
              <div className="relative">
                <p className="flex items-center gap-2 text-xs font-bold tracking-[0.15em] text-orange-200 uppercase"><IconClock className="h-4 w-4" /> Your {sample.interview.minutes} minutes, step by step</p>
                <p className="mt-1 text-sm text-slate-400">Example: {sample.role} track, on video</p>
                <ol className="mt-6 space-y-0">
                  {timeline.map(({ label, minutes }, i) => (
                    <li key={label} className="relative flex gap-4 pb-5 last:pb-0">
                      {i < timeline.length - 1 && <span className="absolute top-9 left-[17px] h-[calc(100%-2.25rem)] w-px bg-white/15" aria-hidden="true" />}
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/10 font-display text-sm font-bold text-accent ring-1 ring-white/15">{i + 1}</span>
                      <div className="flex-1 pt-1.5">
                        <p className="text-sm leading-snug text-slate-100">{label}</p>
                        {minutes > 0 && <p className="mt-0.5 text-xs text-slate-400">{minutes} min</p>}
                      </div>
                    </li>
                  ))}
                </ol>
                <div className="mt-7 border-t border-white/10 pt-5">
                  <p className="text-xs font-bold tracking-[0.15em] text-slate-400 uppercase">Then you’re scored on</p>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {sample.interview.rubric.map((r) => (
                      <li key={r.skill} className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white ring-1 ring-white/15">{r.skill}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3 · Value */}
        <section className="border-y border-slate-200 bg-slate-50">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <Eyebrow>What you walk away with</Eyebrow>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">Not just knowledge. Readiness you can feel.</h2>
              <p className="mt-3 text-slate-600">Most freshers lose offers to nerves, vague answers and surprise questions, not to a lack of talent. Each track is built to fix exactly that.</p>
            </div>
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {VALUE.map(({ icon: Icon, title, body }) => (
                <div key={title} className="rounded-3xl border border-slate-200 bg-white p-7 transition-shadow duration-300 hover:shadow-card">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-orange-50 text-accent-deep ring-1 ring-orange-100"><Icon className="h-6 w-6" /></span>
                  <h3 className="mt-5 font-display text-lg font-semibold text-navy-900">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4 · Tracks */}
        <section id="tracks" className="scroll-mt-20">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <Eyebrow>Choose your role</Eyebrow>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">Five tracks, built around how IT companies hire.</h2>
              <p className="mt-3 text-slate-600">Every track includes the lessons, both mock exams and the live mock interview. The price you see is the price you pay, with GST shown.</p>
            </div>
            <div className="mt-12">
              <Suspense fallback={<div className="grid gap-8 lg:grid-cols-2">{[0, 1, 2, 3, 4].map((i) => <div key={i} className="h-[34rem] animate-pulse rounded-3xl bg-white ring-1 ring-slate-200" />)}</div>}>
                <TrackCards />
              </Suspense>
            </div>
          </div>
        </section>

        {/* 5 · How it works */}
        <section id="how" className="scroll-mt-20 border-t border-slate-200 bg-slate-50">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
            <Eyebrow>How it works</Eyebrow>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">From choosing a role to a live interview, in four steps.</h2>
            <ol className="mt-12 grid gap-6 lg:grid-cols-4">
              {STEPS.map(({ icon: Icon, title, body }, i) => (
                <li key={title} className={`relative rounded-3xl border p-6 transition-shadow duration-300 hover:shadow-card ${i === STEPS.length - 1 ? "border-accent/40 bg-orange-50/60" : "border-slate-200 bg-white"}`}>
                  <span className="font-display text-5xl font-extrabold tracking-tight text-slate-200" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                  <span className="absolute top-6 right-6 grid h-11 w-11 place-items-center rounded-2xl bg-orange-50 text-accent-deep ring-1 ring-orange-100"><Icon className="h-5 w-5" /></span>
                  <h3 className="mt-3 font-display text-lg font-semibold text-navy-900"><span className="sr-only">Step {i + 1}: </span>{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 6 · Why this is different */}
        <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <Eyebrow>Why practice beats watching</Eyebrow>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">Watching is not the same as being ready.</h2>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-7">
              <p className="font-display text-lg font-semibold text-slate-600">Typical video course</p>
              <ul className="mt-5 space-y-3.5">
                {COMPARE.generic.map((x) => <li key={x} className="flex gap-3 text-slate-600"><IconX className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" /> {x}</li>)}
              </ul>
            </div>
            <div className="rounded-3xl bg-navy-900 p-7 text-white shadow-xl shadow-navy-900/20 ring-1 ring-navy-800">
              <p className="font-display text-lg font-semibold">NextGen Role-Ready Track</p>
              <ul className="mt-5 space-y-3.5">
                {COMPARE.ours.map((x) => <li key={x} className="flex gap-3 text-slate-100"><IconCheck className="mt-0.5 h-5 w-5 shrink-0 text-accent" /> {x}</li>)}
              </ul>
            </div>
          </div>
        </section>

        {/* 7 · Proof */}
        <section className="bg-slate-50">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <Eyebrow>Inside every track</Eyebrow>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">Practical, not textbook. See for yourself.</h2>
              <p className="mt-3 text-slate-600">Three samples, copied word for word from the lessons.</p>
            </div>
            <div className="mt-10"><ProofTabs /></div>
          </div>
        </section>

        {/* 8 · FAQ */}
        <section id="faq" className="scroll-mt-20 mx-auto max-w-3xl px-4 py-20 sm:px-6">
          <div className="text-center">
            <Eyebrow>Questions</Eyebrow>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">What people ask before they start</h2>
          </div>
          <div className="mt-10 divide-y divide-slate-200 rounded-3xl border border-slate-200 bg-white">
            {FAQ.map(({ q, a }, i) => (
              <details key={q} className="group px-6 py-1" open={i === 0}>
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 font-display font-semibold text-navy-900 [&::-webkit-details-marker]:hidden">
                  {q}
                  <IconChevronDown className="h-5 w-5 shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
                </summary>
                <p className="pb-5 leading-relaxed text-slate-600">{a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* 9 · Callback */}
        <section id="callback" className="scroll-mt-20 mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-[2rem] bg-navy-900 px-6 py-12 sm:px-12 lg:grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-12 lg:py-16">
            <div className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-accent/15 blur-3xl" aria-hidden="true" />
            <div className="relative">
              <p className="flex items-center gap-2 text-xs font-bold tracking-[0.15em] text-orange-200 uppercase"><IconStar className="h-4 w-4" /> Talk to a person</p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">Preparing for a specific interview soon?</h2>
              <p className="mt-4 text-slate-300">Tell us the role and, if you have it, the job description. A person from our team will call you, help you pick the right track and explain how the live mock interview works.</p>
              <p className="mt-6 flex items-center gap-2 text-sm text-slate-400"><IconShield className="h-4 w-4" /> We use your number only to call you about this. No spam.</p>
            </div>
            <div className="relative mt-10 lg:mt-0">
              <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-white/5" />}>
                <Callback />
              </Suspense>
            </div>
          </div>
        </section>

        {/* 10 · Compliance */}
        <section className="mx-auto max-w-4xl px-4 pb-16 sm:px-6">
          <p className="rounded-2xl border border-slate-200 bg-slate-50 px-6 py-5 text-center text-sm leading-relaxed text-slate-600">
            NextGen Educator is an independent preparation platform and is not affiliated with, endorsed by or sponsored by any employer named on this site. Interviewers take part in a personal capacity and do not represent their employers. Preparation modules and mock interviews do not guarantee shortlisting, an interview call or a job offer. Hiring formats differ by company and change often, so always check the employer’s own instructions.
          </p>
        </section>
      </main>
      <Footer />
    </>
  );
}
