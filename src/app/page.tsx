import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import Footer from "@/components/Footer";
import { IconArrowRight, IconBadge, IconBook, IconCheck, IconShield, IconSparkles, IconTimer } from "@/components/Icons";
import SiteHeader from "@/components/SiteHeader";
import { audienceOf, priceShort, type Audience } from "@/lib/catalog";
import { getPublicCatalog } from "@/lib/catalogStore";

/**
 * The front door: one brand, two audiences. Teachers and students each get their own page
 * (/teachers and /students) with their own story, courses and sign-up.
 */

const DOORS = [
  {
    href: "/teachers",
    eyebrow: "For teachers",
    title: "I’m a teacher",
    body: "Learn to use AI in your classroom step by step, and earn a certificate that schools can verify.",
    points: ["No technical skills needed", "NEP 2020-ready professional development", "QR-verifiable certificate"],
    cta: "Explore teacher courses",
    tone: "from-sky-500/25 to-cyan-400/10 ring-sky-300/30",
    icon: IconBook,
  },
  {
    href: "/students",
    eyebrow: "For students",
    title: "I’m a student",
    body: "Use AI to study smarter, stay safe and honest, and build future-ready skills.",
    points: ["Classes 6–12 and college tracks", "Parent-approved and safe for under-18s", "Certificate for your portfolio"],
    cta: "Explore student courses",
    tone: "from-violet-500/30 to-fuchsia-400/10 ring-violet-300/30",
    icon: IconSparkles,
    sub: [
      ["School · Classes 6–12", "/students#school"],
      ["College · Advanced AI", "/students#college"],
      ["B.Tech · Ship AI", "/engineering"],
    ],
  },
] as const;

const STEPS = [
  { icon: IconBook, title: "Learn", body: "Short, self-paced lessons with examples, activities and quick checks — on any phone." },
  { icon: IconTimer, title: "Test", body: "A fair, timed online exam with shuffled questions when you finish a programme." },
  { icon: IconBadge, title: "Get certified", body: "A certificate with a QR code and credential ID that anyone can verify." },
];

const GROUPS: { audience: Audience; title: string; href: string }[] = [
  { audience: "teachers", title: "Popular with teachers", href: "/teachers" },
  { audience: "school", title: "For school students", href: "/students#school" },
  { audience: "college", title: "For college students", href: "/students#college" },
];

async function CourseGroups() {
  await connection();
  const { courses } = await getPublicCatalog();
  const open = courses.filter((c) => !c.launch);
  return (
    <div className="mt-12 grid gap-6 lg:grid-cols-3">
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
            <Link href={g.href} className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-ink hover:gap-2.5">
              See all <IconArrowRight className="h-4 w-4 transition-all" />
            </Link>
          </div>
        );
      })}
    </div>
  );
}

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden bg-navy-900 text-white">
          {/* eslint-disable-next-line @next/next/no-img-element -- decorative background SVG */}
          <img src="/brand/hero-vectors.svg" alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-40" />
          <div className="bg-grid absolute inset-0" aria-hidden="true" />
          <div className="absolute -top-40 -left-32 h-[28rem] w-[28rem] rounded-full bg-brand/25 blur-3xl" aria-hidden="true" />
          <div className="absolute -right-24 -bottom-48 h-[26rem] w-[26rem] rounded-full bg-violet-500/25 blur-3xl" aria-hidden="true" />
          <div className="relative mx-auto max-w-7xl px-4 pt-16 pb-20 sm:px-6 lg:px-8 lg:pt-24 lg:pb-24">
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold tracking-wide text-sky-200">
                <IconSparkles className="h-4 w-4 text-accent" /> AI skills for India’s classrooms
              </span>
              <h1 className="mt-6 font-display text-4xl leading-[1.08] font-extrabold tracking-tight text-balance sm:text-5xl lg:text-6xl">
                Learn AI the right way —{" "}
                <span className="bg-gradient-to-r from-brand via-brand-teal to-violet-300 bg-clip-text text-transparent">whether you teach or you study.</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-pretty text-slate-300">
                Short, practical courses in simple language, a fair online exam, and a certificate anyone can verify. Choose your path to begin.
              </p>
            </div>

            <div className="mx-auto mt-12 grid max-w-5xl gap-6 md:grid-cols-2">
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
                          <Link key={href} href={href} className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-white/20 hover:bg-white/20">{label}</Link>
                        ))}
                      </div>
                    )}
                    <Link href={d.href} className="btn-primary mt-6 py-3.5 text-base">{d.cta} <IconArrowRight className="h-4 w-4" /></Link>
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

        <section className="py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <span className="eyebrow">How it works</span>
              <h2 className="section-title mt-4">Learn. Test. Get certified.</h2>
              <p className="section-lede">The same simple path for teachers and students — with courses written for each.</p>
            </div>
            <ol className="mt-12 grid gap-6 md:grid-cols-3">
              {STEPS.map(({ icon: Icon, title, body }, i) => (
                <li key={title} className="card p-7">
                  <span className="relative grid h-12 w-12 place-items-center rounded-xl bg-sky-50 text-brand-ink ring-1 ring-sky-100">
                    <Icon className="h-6 w-6" />
                    <span className="absolute -top-2 -right-2 grid h-6 w-6 place-items-center rounded-full bg-accent text-xs font-bold text-white">{i + 1}</span>
                  </span>
                  <p className="mt-4 font-display text-lg font-semibold text-navy-900">{title}</p>
                  <p className="mt-1 text-slate-600">{body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="bg-slate-50 py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <span className="eyebrow">Courses</span>
              <h2 className="section-title mt-4">Something for every classroom</h2>
              <p className="section-lede">From a teacher’s first steps with AI to production AI engineering for B.Tech students.</p>
            </div>
            <Suspense fallback={<div className="mt-12 h-80 animate-pulse rounded-2xl bg-white" />}>
              <CourseGroups />
            </Suspense>
            <p className="mt-10 text-center">
              <Link href="/courses" className="btn-secondary px-6 py-3">Browse all courses <IconArrowRight className="h-4 w-4" /></Link>
            </p>
          </div>
        </section>

        <section className="pt-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="relative grid items-center gap-8 overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-navy-900 to-cyan-950 p-6 text-white sm:p-10 lg:grid-cols-[1.2fr_1fr] lg:p-12">
              <div className="bg-grid absolute inset-0" aria-hidden="true" />
              <div className="relative">
                <p className="flex items-center gap-2 text-xs font-bold tracking-wide text-cyan-300 uppercase"><IconSparkles className="h-4 w-4" /> New · For B.Tech, BCA, MCA &amp; junior developers</p>
                <h2 className="mt-3 font-display text-3xl font-extrabold sm:text-4xl">Ship AI: Zero to Production</h2>
                <p className="mt-2 font-display text-xl font-semibold text-cyan-200">Stop building demos. Start shipping AI.</p>
                <p className="mt-3 max-w-xl text-slate-300">FastAPI, structured outputs, hybrid RAG, agents, MCP, evals, guardrails, Docker and cost engineering — 19 deep lessons, 70+ code files and three industry capstones.</p>
                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <Link href="/engineering" className="btn-primary px-6 py-3">Explore Ship AI <IconArrowRight className="h-4 w-4" /></Link>
                  <Link href="/register?as=developer" className="btn-ghost-dark px-6 py-3">Sign up free</Link>
                </div>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element -- static SVG illustration */}
              <img src="/courses/ship-ai/cover.svg" alt="" loading="lazy" className="relative w-full rounded-2xl bg-white ring-1 ring-white/20" />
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
