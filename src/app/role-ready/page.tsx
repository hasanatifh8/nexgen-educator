import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import Footer from "@/components/Footer";
import { IconArrowRight, IconBadge, IconBook, IconCheck, IconClock, IconShield, IconTarget, IconTimer, IconUsers, IconX } from "@/components/Icons";
import CallbackForm from "@/components/roleReady/CallbackForm";
import ProofTabs from "@/components/roleReady/ProofTabs";
import ScorecardPreview from "@/components/roleReady/ScorecardPreview";
import SiteHeader from "@/components/SiteHeader";
import { formatINR, launchLabel, priceShort, priceWithGst, type Catalog } from "@/lib/catalog";
import { getPublicCatalog } from "@/lib/catalogStore";
import { SE_PROGRAM } from "@/lib/seed/roleTracks/softwareEngineer";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Role-Ready Tracks for IT Jobs — Mock Exams & Live Mock Interview",
  description:
    "Prepare for fresher IT jobs in India: Software Engineer, Data Analyst and AI Engineer tracks. Learn what each role’s tests ask, take two mock exams, then a live 1:1 mock interview with a written scorecard.",
  path: "/role-ready",
});

const TRUST = [
  { icon: IconUsers, text: "Live 1:1 mock interview" },
  { icon: IconTarget, text: "5-skill written scorecard" },
  { icon: IconBadge, text: "QR-verified certificate" },
  { icon: IconClock, text: "About 2 hours of focused lessons" },
];

const COMPARE = {
  generic: ["Long video playlists you watch passively", "Quizzes that look nothing like company tests", "No one tells you how you come across", "A completion certificate, whatever you learned"],
  ours: ["Short lessons on exactly what the role’s tests and interviews ask", "Two mock exams in the format IT companies use, with every practice answer explained", "A live mock interview with a person, then a written 5-skill scorecard", "A certificate only after you pass a timed role assessment"],
};

const STEPS = [
  { icon: IconTarget, title: "Pick your target role", body: "Software Engineer, Data Analyst or AI Engineer, chosen from LinkedIn’s 2026 Jobs on the Rise list and fresher hiring data." },
  { icon: IconBook, title: "Learn what the role is tested on", body: "8 short lessons with worked examples, real SQL and code, and how each round works at IT companies." },
  { icon: IconTimer, title: "Take two mock exams", body: "A practice paper with every answer explained, then a strict role assessment that earns your certificate." },
  { icon: IconUsers, title: "Face a live 1:1 mock interview", body: "Technical and HR questions on video with our interviewer, then your written scorecard and feedback." },
];

/** Who each track suits, shown as the card's badge. */
const AUDIENCE: Record<string, string> = {
  "role-ready-software-engineer": "Tech track · B.Tech, BCA, MCA",
  "role-ready-data-analyst": "Any degree · B.Com, B.Sc, BBA, B.Tech",
  "role-ready-ai-engineer": "Tech track · Python required",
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
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
      {tracks.map(({ p, c, track }, i) => {
        const lessons = c.modules.reduce((n, m) => n + m.lessons.length, 0);
        const inside = [
          `${lessons} short lessons on what the tests and interviews ask`,
          `Mock exam 1: ${track.practice.questions.length} questions, every answer explained`,
          `Mock exam 2: ${p.exam.questions.length} scenario questions and a QR-verified certificate`,
          `Live ${track.interview.minutes}-minute 1:1 mock interview with a written scorecard`,
          `${track.interview.prep.length} interview questions to prepare, with hints`,
          "How IT companies hire for this role, round by round",
        ];
        return (
          <article
            key={p.id}
            className={`group flex flex-col justify-between rounded-3xl border border-slate-200 border-t-4 bg-white p-7 shadow-card transition-all duration-300 hover:shadow-xl motion-safe:hover:-translate-y-1 ${i % 2 ? "border-t-accent" : "border-t-navy-900"}`}
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold tracking-wide text-slate-700 uppercase">{AUDIENCE[p.id] ?? "Tech track"}</span>
                {c.launch && <span className="rounded-full bg-orange-50 px-3 py-1 text-[11px] font-bold text-accent-deep ring-1 ring-orange-200">{launchLabel(c.launch)}</span>}
              </div>
              <h3 className="mt-5 font-display text-2xl font-bold tracking-tight text-navy-900">{track.role}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{track.demand}</p>
              <p className="mt-6 text-xs font-bold tracking-[0.14em] text-slate-500 uppercase">What’s inside</p>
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

export default function RoleReadyPage() {
  const sample = SE_PROGRAM.track!;
  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-white">
        {/* 1 · Hero */}
        <section className="relative overflow-hidden bg-navy-950 text-white">
          <div className="bg-grid absolute inset-0 opacity-60" aria-hidden="true" />
          <div className="absolute -top-32 right-0 h-[30rem] w-[30rem] rounded-full bg-accent/15 blur-3xl" aria-hidden="true" />
          <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-14 px-4 pt-14 pb-20 sm:px-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:px-8 lg:pt-20 lg:pb-24">
            <div>
              <h1 className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-orange-200">
                <IconTarget className="h-4 w-4 text-accent" /> Role-Ready Tracks · Live 1:1 mock interviews
              </h1>
              <p className="mt-6 font-display text-4xl leading-[1.06] font-extrabold tracking-tight text-balance sm:text-5xl lg:text-[3.5rem]">
                Get ready for your target IT role, <span className="text-accent">then prove it in a live mock interview.</span>
              </p>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-300">
                Role-specific lessons, real SQL and code, two mock exams in the format IT companies use, and a {sample.interview.minutes}-minute 1:1 mock interview with our interviewer. You leave with a written scorecard, not just a certificate.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="#tracks" className="btn-primary px-7 py-3.5 text-base">Explore tracks <IconArrowRight className="h-4 w-4" /></Link>
                <Link href="#how" className="btn-ghost-dark px-7 py-3.5 text-base">How it works</Link>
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

        {/* 2 · Why this is different */}
        <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-[0.15em] text-accent-deep uppercase">Why most course certificates don’t help in interviews</p>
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

        {/* 3 · Tracks */}
        <section id="tracks" className="scroll-mt-20 border-y border-slate-200 bg-slate-50">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-bold tracking-[0.15em] text-accent-deep uppercase">Choose your role</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">Three tracks, built around how IT companies hire.</h2>
              <p className="mt-3 text-slate-600">Every track includes the module, both mock exams and the live mock interview. The price you see is the price you pay, with GST shown.</p>
            </div>
            <div className="mt-12">
              <Suspense fallback={<div className="grid gap-8 lg:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="h-[34rem] animate-pulse rounded-3xl bg-white ring-1 ring-slate-200" />)}</div>}>
                <TrackCards />
              </Suspense>
            </div>
          </div>
        </section>

        {/* 4 · How it works */}
        <section id="how" className="scroll-mt-20 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <p className="text-xs font-bold tracking-[0.15em] text-accent-deep uppercase">How it works</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">From choosing a role to a live interview, in four steps.</h2>
          <ol className="mt-12 grid gap-6 lg:grid-cols-4">
            {STEPS.map(({ icon: Icon, title, body }, i) => (
              <li key={title} className="relative rounded-3xl border border-slate-200 bg-white p-6 transition-shadow duration-300 hover:shadow-card">
                <span className="font-display text-5xl font-extrabold tracking-tight text-slate-200" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <span className="absolute top-6 right-6 grid h-11 w-11 place-items-center rounded-2xl bg-orange-50 text-accent-deep ring-1 ring-orange-100"><Icon className="h-5 w-5" /></span>
                <h3 className="mt-3 font-display text-lg font-semibold text-navy-900"><span className="sr-only">Step {i + 1}: </span>{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{body}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* 5 · Proof */}
        <section className="bg-slate-50">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-bold tracking-[0.15em] text-accent-deep uppercase">Inside every track</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">Practical, not textbook. See for yourself.</h2>
              <p className="mt-3 text-slate-600">Three samples, copied word for word from the lessons.</p>
            </div>
            <div className="mt-10"><ProofTabs /></div>
          </div>
        </section>

        {/* 6 · Callback */}
        <section id="callback" className="scroll-mt-20 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-[2rem] bg-navy-900 px-6 py-12 sm:px-12 lg:grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-12 lg:py-16">
            <div className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-accent/15 blur-3xl" aria-hidden="true" />
            <div className="relative">
              <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">Preparing for a specific interview soon?</h2>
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

        {/* 7 · Compliance */}
        <section className="mx-auto max-w-4xl px-4 pb-16 sm:px-6">
          <p className="rounded-2xl border border-slate-200 bg-slate-50 px-6 py-5 text-center text-sm leading-relaxed text-slate-600">
            NextGen Educator is an independent preparation platform and is not affiliated with, endorsed by or sponsored by any employer named on this site. Preparation modules and mock interviews do not guarantee shortlisting, an interview call or a job offer. Hiring formats differ by company and change often, so always check the employer’s own instructions.
          </p>
        </section>
      </main>
      <Footer />
    </>
  );
}
