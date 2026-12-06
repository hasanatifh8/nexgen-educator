import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import SiteHeader from "@/components/SiteHeader";
import Footer from "@/components/Footer";
import { IconBadge, IconBook, IconCheck, IconShield, IconSparkles, IconTimer } from "@/components/Icons";
import { priceShort } from "@/lib/catalog";
import { getPublicCatalog } from "@/lib/catalogStore";
import { parsePickedIds } from "@/lib/courseFinder";
import RegisterForm, { type PickedCourse } from "./RegisterForm";
import StudentRegisterForm from "./StudentRegisterForm";

export const metadata: Metadata = {
  title: "Create your account",
  description: "Register free as a teacher, school student or college student and start self-paced AI courses with a verifiable certificate.",
};

type As = "teacher" | "school" | "college";
const TABS: [As, string][] = [["teacher", "I’m a teacher"], ["school", "School student"], ["college", "College student"]];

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
};

async function RegisterBody({ searchParams }: { searchParams: PageProps<"/register">["searchParams"] }) {
  const sp = await searchParams;
  const as: As = sp.as === "school" || sp.as === "college" ? sp.as : "teacher";
  const a = ASIDE[as];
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
      <aside className={`relative hidden overflow-hidden rounded-3xl p-10 text-white lg:block ${as === "teacher" ? "bg-navy-900" : "bg-gradient-to-br from-navy-900 to-violet-900"}`}>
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
        <nav aria-label="I am a" className="mb-7 grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 text-center text-sm font-semibold">
          {TABS.map(([key, label]) => (
            <Link
              key={key}
              href={key === "teacher" ? "/register" : `/register?as=${key}`}
              aria-current={as === key ? "page" : undefined}
              className={`rounded-lg px-2 py-2.5 transition-colors ${as === key ? "bg-white text-navy-900 shadow-sm" : "text-slate-500 hover:text-navy-900"}`}
            >
              {label}
            </Link>
          ))}
        </nav>
        <h1 className="font-display text-3xl font-bold tracking-tight text-navy-900">
          {as === "teacher" ? "Create your free account" : as === "school" ? "Create your student account" : "Create your college account"}
        </h1>
        <p className="mt-2 text-slate-600">Registration is free. No payment needed, and it takes less than a minute.</p>
        <div className="mt-8">{as === "teacher" ? <RegisterForm picks={picks} /> : <StudentRegisterForm key={as} track={as} />}</div>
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
