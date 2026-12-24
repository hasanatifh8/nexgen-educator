import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import SiteHeader from "@/components/SiteHeader";
import Footer from "@/components/Footer";
import { IconArrowRight, IconBadge, IconBook, IconCheck, IconCode, IconShield, IconSparkles, IconTimer } from "@/components/Icons";
import { priceShort } from "@/lib/catalog";
import { pageMetadata } from "@/lib/seo";
import { getPublicCatalog } from "@/lib/catalogStore";
import { parsePickedIds } from "@/lib/courseFinder";
import RegisterForm, { type PickedCourse } from "./RegisterForm";
import StudentRegisterForm from "./StudentRegisterForm";

/** Its own canonical, so /register?as=teacher and the other variants all point here. */
export const metadata: Metadata = pageMetadata({
  title: "Create your account",
  description: "Register free as a teacher, school student, college student or developer and start self-paced AI courses with a verifiable certificate.",
  path: "/register",
});

type As = "teacher" | "school" | "college" | "developer";
const AS_KEYS: As[] = ["teacher", "school", "college", "developer"];

/** Everyone signs up here; the first step asks who they are so each person gets a short form written for them. */
const AUDIENCES: Record<As, { title: string; sub: string; icon: typeof IconBook; tone: string }> = {
  teacher: { title: "Teacher or educator", sub: "School teachers, coaching and tutors. No technical skills needed.", icon: IconBook, tone: "bg-sky-50 text-brand-ink ring-sky-100" },
  school: { title: "School student", sub: "Classes 6–12. A parent approves under-18 accounts.", icon: IconSparkles, tone: "bg-violet-50 text-violet-700 ring-violet-100" },
  college: { title: "College student", sub: "Any degree — B.Sc, B.Com, BA, B.Tech and more.", icon: IconBadge, tone: "bg-emerald-50 text-emerald-700 ring-emerald-100" },
  developer: { title: "Engineer or developer", sub: "B.Tech, BCA, MCA and working developers shipping AI.", icon: IconCode, tone: "bg-cyan-50 text-cyan-800 ring-cyan-100" },
};

const ASIDE: Record<As, { eyebrow: string; title: string; perks: { icon: typeof IconBook; title: string; body: string }[]; note: string }> = {
  teacher: {
    eyebrow: "Made for Indian teachers",
    title: "Today is the first step towards a stronger career.",
    perks: [
      { icon: IconBook, title: "Start from zero", body: "Simple English lessons. No technical skills needed." },
      { icon: IconTimer, title: "10–15 minute lessons", body: "Learn on your phone, at your own pace." },
      { icon: IconBadge, title: "A certificate schools trust", body: "Add it to your CV and LinkedIn. Any school can verify it." },
    ],
    note: "Your years in the classroom are your biggest strength. These courses simply add today’s skills to them, one small lesson at a time.",
  },
  school: {
    eyebrow: "For Classes 6–12",
    title: "Learn to use AI the smart, safe and honest way.",
    perks: [
      { icon: IconSparkles, title: "AI as your study buddy", body: "Revise, practise and clear doubts — without copying." },
      { icon: IconShield, title: "Safe by design", body: "Your parent approves your account. No ID documents, no ads." },
      { icon: IconBadge, title: "Earn a certificate", body: "Pass a short online exam and get a certificate with a QR code." },
    ],
    note: "Under 18? We’ll email your parent or guardian a link to approve your account first. That’s the law in India — and it keeps you safe.",
  },
  college: {
    eyebrow: "For college students",
    title: "Go beyond chatting. Build real AI skills.",
    perks: [
      { icon: IconBook, title: "Advanced, hands-on", body: "LLMs, prompt engineering, APIs and real projects." },
      { icon: IconTimer, title: "Self-paced", body: "Fit it around lectures and exams." },
      { icon: IconBadge, title: "Portfolio-ready", body: "A verifiable certificate and a project for your GitHub." },
    ],
    note: "Recruiters want evidence. Finish with a project you can show and a certificate anyone can verify.",
  },
  developer: {
    eyebrow: "For tech careers",
    title: "Stop building demos. Start shipping AI.",
    perks: [
      { icon: IconCode, title: "Production code, not theory", body: "FastAPI, RAG, agents, evals, Docker — 70+ code files you run yourself." },
      { icon: IconTimer, title: "Self-paced", body: "Fit it around college or a full-time job." },
      { icon: IconBadge, title: "Prove it", body: "Three industry capstones and a certificate anyone can verify." },
    ],
    note: "Your CGPA gets you the interview. Your production project gets you the offer.",
  },
};

const WELCOME = {
  eyebrow: "One account for everyone",
  title: "Learn AI the right way — whether you teach, study or build.",
  perks: [
    { icon: IconBook, title: "Courses written for you", body: "Teachers, school students, college students and developers each get their own path." },
    { icon: IconTimer, title: "Short, self-paced lessons", body: "Learn on any phone, at your own pace." },
    { icon: IconBadge, title: "A certificate anyone can verify", body: "Every certificate has a QR code and credential ID." },
  ],
  note: "Tell us who you are and we’ll show a short form and the courses made for you. It takes less than a minute.",
};

async function RegisterBody({ searchParams }: { searchParams: PageProps<"/register">["searchParams"] }) {
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const coursesParam = one(sp.courses);
  const nextParam = one(sp.next);
  // A course pick from the course finder means a teacher; otherwise ask first.
  const as: As | null = AS_KEYS.includes(one(sp.as) as As) ? (one(sp.as) as As) : coursesParam ? "teacher" : null;
  const hrefFor = (key: As) => {
    const q = new URLSearchParams({ as: key });
    if (nextParam) q.set("next", nextParam);
    if (key === "teacher" && coursesParam) q.set("courses", coursesParam);
    return `/register?${q}`;
  };
  const a = as ? ASIDE[as] : WELCOME;
  let picks: PickedCourse[] = [];
  if (as === "teacher") {
    const { courses } = await getPublicCatalog();
    picks = parsePickedIds(sp.courses)
      .map((id) => courses.find((c) => c.id === id && !c.launch))
      .filter((c) => !!c)
      .map((c) => ({ id: c.id, title: c.title, meta: `${c.hours} hrs · ${priceShort(c.price)}` }));
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_1.15fr] lg:gap-14 lg:px-8 lg:py-20">
      <aside className={`relative hidden overflow-hidden rounded-3xl p-10 text-white lg:block ${as === "developer" ? "bg-gradient-to-br from-slate-950 to-cyan-950" : as === "school" || as === "college" ? "bg-gradient-to-br from-navy-900 to-violet-900" : "bg-navy-900"}`}>
        <div className="bg-grid absolute inset-0" aria-hidden="true" />
        <div className="absolute -right-20 -bottom-24 h-72 w-72 rounded-full bg-brand/30 blur-3xl" aria-hidden="true" />
        <div className="relative">
          <p className="text-xs font-semibold tracking-[0.2em] text-sky-300 uppercase">{a.eyebrow}</p>
          <h2 className="mt-4 font-display text-3xl font-bold leading-tight">{a.title}</h2>
          <ul className="mt-10 space-y-6">
            {a.perks.map(({ icon: Icon, title, body }) => (
              <li key={title} className="flex gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/10 text-brand-teal"><Icon className="h-5 w-5" /></span>
                <div>
                  <p className="font-semibold">{title}</p>
                  <p className="text-sm text-slate-300">{body}</p>
                </div>
              </li>
            ))}
          </ul>
          <figure className="mt-12 rounded-2xl border border-white/10 bg-white/5 p-6">
            <blockquote className="text-sm leading-relaxed text-slate-200">{a.note}</blockquote>
            <figcaption className="mt-4 flex items-center gap-2 text-xs text-slate-400">
              <IconCheck className="h-4 w-4 text-brand-teal" /> Registration is free · Pay only for the courses you choose
            </figcaption>
          </figure>
        </div>
      </aside>

      <section className="card p-6 sm:p-10">
        {as === null ? (
          <>
            <h1 className="font-display text-3xl font-bold tracking-tight text-navy-900">Create your free account</h1>
            <p className="mt-2 text-slate-600">First, tell us who you are. We’ll show a short form and the courses made for you.</p>
            <p className="mt-8 text-sm font-semibold text-navy-900" id="iam">I am a…</p>
            <ul aria-labelledby="iam" className="mt-3 grid gap-3 sm:grid-cols-2">
              {AS_KEYS.map((key) => {
                const { title, sub, icon: Icon, tone } = AUDIENCES[key];
                return (
                  <li key={key}>
                    <Link href={hrefFor(key)} className="group flex h-full items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-brand hover:shadow-card">
                      <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ring-1 ${tone}`}><Icon className="h-5 w-5" /></span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between gap-2 font-display font-semibold text-navy-900 group-hover:text-brand-ink">
                          {title} <IconArrowRight className="h-4 w-4 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-brand-ink" />
                        </span>
                        <span className="mt-1 block text-sm text-slate-500">{sub}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <p className="mt-8 text-center text-sm text-slate-600">
              Already have an account? <Link href={nextParam ? `/login?next=${encodeURIComponent(nextParam)}` : "/login"} className="font-semibold text-brand-ink hover:underline">Log in</Link>
            </p>
          </>
        ) : (
          <>
            <nav aria-label="I am a" className="mb-7">
              <p className="mb-2 text-xs font-semibold tracking-wide text-slate-500 uppercase">Signing up as</p>
              <ul className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 text-center text-sm font-semibold sm:grid-cols-4">
                {AS_KEYS.map((key) => {
                  const { title, icon: Icon } = AUDIENCES[key];
                  return (
                    <li key={key}>
                      <Link
                        href={hrefFor(key)}
                        aria-current={as === key ? "page" : undefined}
                        className={`flex h-full items-center justify-center gap-1.5 rounded-lg px-2 py-2.5 leading-tight transition-colors ${as === key ? "bg-white text-navy-900 shadow-sm" : "text-slate-500 hover:text-navy-900"}`}
                      >
                        <Icon className="h-4 w-4 shrink-0" /> {title.replace(" or educator", "").replace(" or developer", " / dev")}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
            <h1 className="font-display text-3xl font-bold tracking-tight text-navy-900">
              {as === "teacher" ? "Create your free account" : as === "school" ? "Create your student account" : as === "college" ? "Create your college account" : "Create your developer account"}
            </h1>
            <p className="mt-2 text-slate-600">Registration is free. No payment needed, and it takes less than a minute.</p>
            <div className="mt-8">{as === "teacher" ? <RegisterForm picks={picks} /> : <StudentRegisterForm key={as} track={as} />}</div>
          </>
        )}
      </section>
    </div>
  );
}

export default function RegisterPage({ searchParams }: PageProps<"/register">) {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-slate-50">
        <Suspense fallback={<div className="mx-auto my-12 h-[720px] max-w-6xl animate-pulse rounded-3xl bg-white ring-1 ring-slate-200" />}>
          <RegisterBody searchParams={searchParams} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
