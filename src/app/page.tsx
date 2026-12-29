import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import Footer from "@/components/Footer";
import { IconArrowRight, IconBook, IconCheck, IconCode, IconShield, IconSparkles, IconUsers } from "@/components/Icons";
import SiteHeader from "@/components/SiteHeader";
import LearnTestCertify from "@/components/home/LearnTestCertify";
import LeadersOnAi from "@/components/home/LeadersOnAi";
import LearnerReviews from "@/components/home/LearnerReviews";
import RoleReadyPromo from "@/components/roleReady/RoleReadyPromo";
import { audienceOf, priceShort, type Audience } from "@/lib/catalog";
import { getPublicCatalog } from "@/lib/catalogStore";
import { TRACKS_PATH } from "@/lib/roleTracks";
import AudienceJsonLd from "@/components/AudienceJsonLd";

/**
 * The front door: one brand, three doors. Teachers, students and tech careers each get their
 * own page (/teachers, /students, /engineering) with their own story, courses and sign-up.
 */

const DOORS = [
  {
    href: "/teachers",
    eyebrow: "For teachers",
    title: "I’m a teacher",
    body: "Learn to use AI in your classroom step by step, and earn a certificate that schools can verify.",
    points: ["No technical skills needed", "NEP 2020-ready professional development", "QR-verifiable certificate"],
    cta: "See AI courses for teachers",
    tone: "from-sky-500/25 to-cyan-400/10 ring-sky-300/30",
    icon: IconBook,
  },
  {
    href: "/students",
    eyebrow: "For students",
    title: "I’m a student",
    body: "Use AI to study smarter, stay safe and honest, and build future-ready skills.",
    points: ["Classes 6–12 and college tracks", "Parent-approved and safe for under-18s", "Certificate for your portfolio"],
    cta: "See AI courses for students",
    tone: "from-violet-500/30 to-fuchsia-400/10 ring-violet-300/30",
    icon: IconSparkles,
    sub: [
      ["School · Classes 6–12", "/students#school"],
      ["New · BrainMap AI test (up to Class 10)", "/brainmap"],
      ["College · Any degree", "/students#college"],
    ],
  },
  {
    href: "/engineering",
    eyebrow: "For tech careers",
    title: "I’m in tech",
    body: "Studying, already working, or looking for your next job — learn to build and ship real AI.",
    points: ["B.E. · B.Tech · BCA · MCA", "Working professionals and job seekers", "Real code and industry capstone projects"],
    cta: "See the AI engineering course",
    tone: "from-emerald-500/25 to-cyan-400/10 ring-emerald-300/30",
    icon: IconCode,
    sub: [
      ["New · IT job interview prep", TRACKS_PATH],
    ],
  },
] as const;

const GROUPS: { audience: Audience; title: string; href: string }[] = [
  { audience: "teachers", title: "AI courses for teachers", href: "/teachers" },
  { audience: "school", title: "For school students", href: "/students#school" },
  { audience: "college", title: "For college students", href: "/students#college" },
  { audience: "engineers", title: "For tech careers", href: "/engineering" },
];

async function CourseGroups() {
  await connection();
  const { courses } = await getPublicCatalog();
  const open = courses.filter((c) => !c.launch);
  return (
    <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
      {GROUPS.map((g) => {
        const list = open.filter((c) => audienceOf(c.category) === g.audience).slice(0, 3);
        return (
          <div key={g.audience} className="card flex flex-col p-6">
            <p className="text-xs font-bold tracking-wide text-brand-ink uppercase">{g.title}</p>
            <ul className="mt-4 flex-1 space-y-3">
              {list.map((c) => (
                <li key={c.id}>
                  <Link href={`/courses/${c.id}`} className="group block rounded-xl p-3 ring-1 ring-slate-100 transition hover:bg-slate-50 hover:ring-slate-200">
                    <p className="font-semibold leading-snug text-navy-900 group-hover:text-brand-ink">{c.title}</p>
                    <p className="mt-1 text-xs text-slate-500">{c.level} · {c.hours} hrs · {priceShort(c.price)}</p>
                  </Link>
                </li>
              ))}
              {!list.length && <li className="text-sm text-slate-500">New courses coming soon.</li>}
            </ul>
            <Link href={g.href} className="mt-3 inline-flex min-h-11 items-center gap-1.5 self-start text-sm font-semibold text-brand-ink hover:gap-2.5">
              See all <IconArrowRight className="h-4 w-4 transition-all" />
            </Link>
          </div>
        );
      })}
    </div>
  );
}

/** Set here, not in the root layout: a layout canonical is inherited by every page that forgets its own, and tells Google that page is a copy of the home page. */
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <AudienceJsonLd audiences={["teachers", "school", "college", "engineers"]} listName="NextGen Educator courses for teachers, students and tech careers" />
        <section className="relative overflow-hidden bg-navy-900 text-white">
          {/* eslint-disable-next-line @next/next/no-img-element -- decorative background SVG */}
          <img src="/brand/hero-vectors.svg" alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-40" />
          <div className="bg-grid absolute inset-0" aria-hidden="true" />
          <div className="absolute -top-40 -left-32 h-[28rem] w-[28rem] rounded-full bg-brand/25 blur-3xl" aria-hidden="true" />
          <div className="absolute -right-24 -bottom-48 h-[26rem] w-[26rem] rounded-full bg-violet-500/25 blur-3xl" aria-hidden="true" />
          <div className="relative mx-auto max-w-7xl px-4 pt-16 pb-20 sm:px-6 lg:px-8 lg:pt-24 lg:pb-24">
            <div className="mx-auto max-w-3xl text-center">
              <Link
                href={TRACKS_PATH}
                className="group mb-4 inline-flex min-h-10 items-center gap-2 rounded-full bg-accent/15 py-1 pr-3 pl-1 text-xs font-semibold text-orange-100 ring-1 ring-accent/40 transition hover:bg-accent/25 sm:text-sm"
              >
                <span className="rounded-full bg-accent px-2.5 py-1 text-[11px] font-bold tracking-wide text-white uppercase">New</span>
                <IconUsers className="h-4 w-4 text-accent" aria-hidden="true" />
                Live 1:1 mock interviews for IT jobs
                <IconArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
              <br />
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold tracking-wide text-sky-200">
                <IconSparkles className="h-4 w-4 text-accent" /> AI skills for India’s classrooms
              </span>
              <h1 className="mt-6 font-display text-4xl leading-[1.08] font-extrabold tracking-tight text-balance sm:text-5xl lg:text-6xl">
                Learn AI the right way —{" "}
                <span className="bg-gradient-to-r from-brand via-brand-teal to-violet-300 bg-clip-text text-transparent">whether you teach, study or build.</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-pretty text-slate-300">
                Short, practical courses in simple language, a fair online exam, and a certificate anyone can verify. Choose your path to begin.
              </p>
            </div>

            <div className="mx-auto mt-12 grid max-w-6xl gap-6 md:grid-cols-2 lg:grid-cols-3">
              {DOORS.map((d) => {
                const Icon = d.icon;
                return (
                  <div key={d.href} className={`relative flex flex-col rounded-3xl bg-gradient-to-br p-7 ring-1 backdrop-blur sm:p-8 ${d.tone}`}>
                    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/10 text-white"><Icon className="h-6 w-6" /></span>
                    <p className="mt-5 text-xs font-bold tracking-wide text-sky-200 uppercase">{d.eyebrow}</p>
                    <h2 className="mt-1 font-display text-3xl font-bold">{d.title}</h2>
                    <p className="mt-3 text-slate-200">{d.body}</p>
                    <ul className="mt-5 flex-1 space-y-2 text-sm text-slate-200">
                      {d.points.map((p) => <li key={p} className="flex items-center gap-2"><IconCheck className="h-4 w-4 shrink-0 text-brand-teal" /> {p}</li>)}
                    </ul>
                    {"sub" in d && (
                      <div className="mt-5 flex flex-wrap gap-2">
                        {d.sub.map(([label, href]) => (
                          <Link key={href} href={href} className="inline-flex min-h-10 items-center rounded-full bg-white/10 px-3.5 text-xs font-semibold text-white ring-1 ring-white/20 hover:bg-white/20">{label}</Link>
                        ))}
                      </div>
                    )}
                    <Link href={d.href} className="btn-primary mt-6 py-3.5 text-center text-base text-balance lg:px-4">{d.cta} <IconArrowRight className="h-4 w-4" /></Link>
                  </div>
                );
              })}
            </div>
            <ul className="mt-10 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-slate-300">
              {["Free to register", "Learn on any phone", "Self-paced", "QR-verifiable certificates"].map((t) => (
                <li key={t} className="flex items-center gap-1.5"><IconCheck className="h-4 w-4 text-brand-teal" /> {t}</li>
              ))}
            </ul>
          </div>
        </section>

        <Suspense fallback={null}>
          <RoleReadyPromo variant="home" />
        </Suspense>

        <LearnTestCertify />

        <LeadersOnAi />

        <section className="bg-slate-50 py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <span className="eyebrow">Courses</span>
              <h2 className="section-title mt-4">Something for every learner</h2>
              <p className="section-lede">From a teacher’s first steps with AI to shipping production AI in a tech job.</p>
            </div>
            <Suspense fallback={<div className="mt-12 h-80 animate-pulse rounded-2xl bg-white" />}>
              <CourseGroups />
            </Suspense>
            <p className="mt-10 text-center">
              <Link href="/courses" className="btn-secondary px-6 py-3">Browse all courses <IconArrowRight className="h-4 w-4" /></Link>
            </p>
          </div>
        </section>

        <Suspense fallback={null}>
          <LearnerReviews />
        </Suspense>

        <section className="pt-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="relative grid items-center gap-8 overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-navy-900 to-cyan-950 p-6 text-white sm:p-10 lg:grid-cols-[1.2fr_1fr] lg:p-12">
              <div className="bg-grid absolute inset-0" aria-hidden="true" />
              <div className="relative">
                <p className="flex items-center gap-2 text-xs font-bold tracking-wide text-cyan-300 uppercase"><IconSparkles className="h-4 w-4" /> New · For tech careers: B.E., B.Tech, BCA, MCA, professionals &amp; job seekers</p>
                <h2 className="mt-3 font-display text-3xl font-extrabold sm:text-4xl">Ship AI: Zero to Production</h2>
                <p className="mt-2 font-display text-xl font-semibold text-cyan-200">Stop building demos. Start shipping AI.</p>
                <p className="mt-3 max-w-xl text-slate-300">FastAPI, structured outputs, hybrid RAG, agents, MCP, evals, guardrails, Docker and cost engineering — 19 deep lessons, 70+ code files and three industry capstones.</p>
                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <Link href="/engineering" className="btn-primary px-6 py-3">Explore Ship AI <IconArrowRight className="h-4 w-4" /></Link>
                  <Link href="/register?as=developer" className="btn-ghost-dark px-6 py-3">Sign up free</Link>
                </div>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element -- static SVG illustration */}
              <img src="/courses/ship-ai/cover.svg" alt="" loading="lazy" width={1200} height={660} className="relative h-auto w-full rounded-2xl bg-white ring-1 ring-white/20" />
            </div>
          </div>
        </section>

        <section className="py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-3xl bg-navy-900 px-6 py-10 text-white sm:px-10 lg:flex lg:items-center lg:justify-between lg:gap-10 lg:px-14">
              <div className="bg-grid absolute inset-0" aria-hidden="true" />
              <div className="relative">
                <p className="flex items-center gap-2 text-xs font-bold tracking-wide text-sky-200 uppercase"><IconShield className="h-4 w-4" /> For schools</p>
                <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">Train your teachers and your students together</h2>
                <p className="mt-2 max-w-2xl text-slate-300">Bulk enrolment, progress reports and certificates for your whole school — staff and students.</p>
              </div>
              <Link href="/teachers#institutions" className="btn-primary relative mt-6 shrink-0 px-6 py-3 lg:mt-0">Talk to us <IconArrowRight className="h-4 w-4" /></Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
