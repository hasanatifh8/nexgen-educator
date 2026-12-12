import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import Footer from "@/components/Footer";
import { IconArrowRight, IconBadge, IconBook, IconCheck, IconChevronDown, IconShield, IconSparkles } from "@/components/Icons";
import SiteHeader from "@/components/SiteHeader";
import StudentHeroArt from "@/components/students/StudentHeroArt";
import { audienceOf, priceShort, type Audience } from "@/lib/catalog";
import { getPublicCatalog } from "@/lib/catalogStore";
import { LEVEL_STYLES } from "@/lib/styles";

export const metadata: Metadata = {
  title: "For students — learn AI the smart, safe and honest way",
  description:
    "AI courses for school students (Classes 6–12) and college students in India: use AI to study smarter, stay safe online, and build advanced AI skills, with a verifiable certificate.",
  alternates: { canonical: "/students" },
};

const TRACKS = [
  {
    id: "school",
    audience: "school" as Audience,
    eyebrow: "School · Classes 6–12",
    title: "Study smarter with AI — and stay safe",
    body: "Learn what AI is, use it as a study buddy for revision and doubts, spot fakes, and use it honestly in homework and projects.",
    points: ["AI as a tutor, not an answer key", "Revision and practice for board exams", "Safety, privacy and honesty online"],
    cta: "Sign up as a school student",
    href: "/register?as=school",
  },
  {
    id: "college",
    audience: "college" as Audience,
    eyebrow: "College · Advanced",
    title: "Build real AI and technology skills",
    body: "Go beyond chatting: how large language models work, prompt engineering, AI tools for code and research, building with APIs and responsible AI.",
    points: ["Hands-on projects for your portfolio", "Prompting, APIs, RAG and evaluation", "Careers in an AI-first world"],
    cta: "Sign up as a college student",
    href: "/register?as=college",
  },
] as const;

const SAFE = [
  "Under 18? A parent or guardian approves the account by email first",
  "We never ask students for Aadhaar, PAN or other ID documents",
  "No advertising, and we never sell or share students’ data",
  "Courses teach honest use of AI — understanding, not copying",
];

const STEPS = [
  ["Sign up free", "Choose School or College and fill in a few details."],
  ["Parent approves", "Under 18? Your parent gets an email to approve your account."],
  ["Pick a course", "Request access — free courses are unlocked by our team."],
  ["Learn at your pace", "Short lessons, quick quizzes and activities on any phone."],
  ["Get certified", "Pass the online exam and download your certificate."],
];

const FAQ: [string, string][] = [
  ["Is it free?", "Registration is free, and the student courses listed here are free to start. If a course has a fee, it is shown clearly on the course page before you enroll."],
  ["Do I need my parent’s permission?", "If you are under 18, yes. When you sign up, we email your parent or guardian a link to approve your account. You can start learning as soon as they approve."],
  ["What information do you keep?", "Your name, email, date of birth, school or college details, and your lesson progress and exam results — only to run your account and issue certificates. We never ask students for ID documents, and we never show ads or sell data."],
  ["Isn’t using AI for studies cheating?", "Not when you use it the right way. Our courses teach you to use AI to understand, practise and get feedback — and to write your own answers and follow your school’s rules."],
  ["Will I get a certificate?", "Yes. Finish the lessons, pass the online exam, and you get a certificate with a QR code and credential ID that anyone can verify."],
];

async function TrackCourses({ audience }: { audience: Audience }) {
  await connection();
  const { courses } = await getPublicCatalog();
  const list = courses.filter((c) => audienceOf(c.category) === audience);
  if (!list.length) return <p className="mt-6 text-sm text-slate-500">New courses are coming soon.</p>;
  return (
    <ul className="mt-8 grid gap-5 md:grid-cols-2">
      {list.map((c) => (
        <li key={c.id}>
          <Link href={`/courses/${c.id}`} className="card card-hover group flex h-full flex-col p-6">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className={`rounded-full px-2 py-0.5 font-semibold ring-1 ${LEVEL_STYLES[c.level]}`}>{c.level}</span>
              <span className="text-slate-500">{c.hours} hrs</span>
              <span className="font-semibold text-slate-700">{c.launch ? "Coming soon" : priceShort(c.price)}</span>
            </div>
            <p className="mt-3 font-display text-lg leading-snug font-semibold text-navy-900 group-hover:text-brand-ink">{c.title}</p>
            <p className="mt-2 flex-1 text-sm text-slate-600">{c.blurb}</p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-ink">View course <IconArrowRight className="h-4 w-4" /></span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function StudentsPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden bg-gradient-to-br from-navy-900 via-navy-900 to-violet-950 text-white">
          <div className="bg-grid absolute inset-0" aria-hidden="true" />
          <div className="absolute -top-32 -right-24 h-96 w-96 rounded-full bg-violet-500/30 blur-3xl" aria-hidden="true" />
          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pt-16 pb-20 sm:px-6 lg:grid-cols-[1.2fr_1fr] lg:px-8 lg:pt-24">
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold tracking-wide text-violet-200">
                <IconSparkles className="h-4 w-4 text-accent" /> For students
              </span>
              <h1 className="mt-6 font-display text-4xl leading-[1.08] font-extrabold tracking-tight text-balance sm:text-5xl lg:text-6xl">
                AI is changing how you learn.{" "}
                <span className="bg-gradient-to-r from-violet-300 to-brand-teal bg-clip-text text-transparent">Learn to use it the smart, safe and honest way.</span>
              </h1>
              <p className="mt-6 max-w-2xl text-lg text-slate-300">Courses for school students (Classes 6–12) and advanced courses for college students. Short lessons, fun activities and a certificate you can be proud of.</p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <a href="#school" className="btn-primary px-6 py-3.5 text-base">I’m in school (Classes 6–12) <IconArrowRight className="h-4 w-4" /></a>
                <a href="#college" className="btn-ghost-dark px-6 py-3.5 text-base">I’m in college</a>
              </div>
            </div>
            <div className="hidden sm:block">
              <StudentHeroArt />
            </div>
          </div>
        </section>

        {TRACKS.map((t, i) => (
          <section key={t.id} id={t.id} aria-labelledby={`${t.id}-title`} className={`scroll-mt-20 py-20 lg:py-24 ${i % 2 ? "bg-slate-50" : ""}`}>
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
                <div>
                  <span className="eyebrow">{t.eyebrow}</span>
                  <h2 id={`${t.id}-title`} className="section-title mt-4">{t.title}</h2>
                  <p className="section-lede">{t.body}</p>
                  <ul className="mt-6 space-y-2.5">
                    {t.points.map((p) => <li key={p} className="flex items-center gap-2.5 text-slate-700"><IconCheck className="h-5 w-5 shrink-0 text-emerald-600" /> {p}</li>)}
                  </ul>
                  <Link href={t.href} className="btn-primary mt-8 px-6 py-3">{t.cta} <IconArrowRight className="h-4 w-4" /></Link>
                  {t.id === "college" && (
                    <Link href="/engineering" className="mt-6 flex items-center gap-3 rounded-2xl bg-gradient-to-br from-slate-950 to-cyan-950 p-4 text-white ring-1 ring-cyan-900 hover:ring-cyan-500">
                      <IconSparkles className="h-6 w-6 shrink-0 text-cyan-300" />
                      <span className="min-w-0 flex-1 text-sm">
                        <strong className="block font-display text-base">B.Tech, BCA or MCA? Try Ship AI: Zero to Production</strong>
                        Stop building demos. Start shipping AI.
                      </span>
                      <IconArrowRight className="h-4 w-4 shrink-0" />
                    </Link>
                  )}
                </div>
                <div>
                  <Suspense fallback={<div className="mt-8 h-64 animate-pulse rounded-2xl bg-slate-100" />}>
                    <TrackCourses audience={t.audience} />
                  </Suspense>
                </div>
              </div>
            </div>
          </section>
        ))}

        <section className="bg-violet-50/60 py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-10 lg:grid-cols-2">
              <div>
                <span className="eyebrow"><IconShield className="h-3.5 w-3.5" /> For parents</span>
                <h2 className="section-title mt-4">Safe by design</h2>
                <p className="section-lede">We built the student experience with children’s safety and privacy first — with India’s Digital Personal Data Protection Act, 2023 in mind.</p>
              </div>
              <ul className="grid gap-3">
                {SAFE.map((s) => (
                  <li key={s} className="flex gap-3 rounded-xl bg-white p-4 text-slate-700 ring-1 ring-violet-100">
                    <IconCheck className="mt-0.5 h-5 w-5 shrink-0 text-violet-600" /> {s}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <span className="eyebrow">How it works</span>
              <h2 className="section-title mt-4">Five simple steps</h2>
            </div>
            <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
              {STEPS.map(([title, body], i) => (
                <li key={title} className="card p-6">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-violet-100 font-display font-bold text-violet-700">{i + 1}</span>
                  <p className="mt-4 font-display font-semibold text-navy-900">{title}</p>
                  <p className="mt-1 text-sm text-slate-600">{body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="bg-slate-50 py-20 lg:py-24">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <div className="text-center">
              <span className="eyebrow">FAQ</span>
              <h2 className="section-title mt-4">Questions from students and parents</h2>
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

        <section className="relative overflow-hidden bg-navy-900 py-20 text-white">
          <div className="bg-grid absolute inset-0" aria-hidden="true" />
          <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6">
            <IconBadge className="mx-auto h-10 w-10 text-brand-teal" />
            <h2 className="mt-4 font-display text-3xl font-bold sm:text-4xl">Ready to learn AI the right way?</h2>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href="/register?as=school" className="btn-primary px-6 py-3.5 text-base">School student sign-up</Link>
              <Link href="/register?as=college" className="btn-ghost-dark px-6 py-3.5 text-base">College student sign-up</Link>
            </div>
            <p className="mt-4 flex items-center justify-center gap-2 text-sm text-slate-300"><IconBook className="h-4 w-4" /> Teachers? <Link href="/teachers" className="font-semibold underline">See courses for teachers</Link></p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
