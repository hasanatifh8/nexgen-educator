import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import Footer from "@/components/Footer";
import { IconArrowRight, IconBadge, IconBook, IconCheck, IconTarget, IconTimer, IconUsers } from "@/components/Icons";
import SiteHeader from "@/components/SiteHeader";
import { launchLabel, priceShort } from "@/lib/catalog";
import { getPublicCatalog } from "@/lib/catalogStore";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Role-Ready Tracks for IT Jobs — Mock Exams & Live Mock Interview",
  description:
    "Prepare for fresher IT jobs in India: Software Engineer, Data Analyst and AI Engineer tracks. Learn what each role’s tests ask, take two mock exams, then a live mock interview with written feedback.",
  path: "/role-ready",
});

const STEPS = [
  { icon: IconBook, title: "Learn the role", body: "8 short lessons on exactly what this role’s online tests and interviews ask, with worked examples." },
  { icon: IconTimer, title: "Mock exam 1 · practice", body: "20 questions in 30 minutes, like a first-round online test. Every answer is explained afterwards." },
  { icon: IconBadge, title: "Mock exam 2 · role assessment", body: "25 scenario questions in 40 minutes. Pass it to earn a QR-verifiable certificate." },
  { icon: IconUsers, title: "Live mock interview", body: "30 minutes on video with our interviewer: technical and HR questions, then a written scorecard on 5 skills." },
];

async function TrackCards() {
  await connection();
  const { programs, courses } = await getPublicCatalog();
  const tracks = programs.filter((p) => p.track).map((p) => ({ p, c: courses.find((c) => c.programId === p.id) })).filter((x) => x.c);
  if (!tracks.length) return <p className="text-slate-600">New tracks are being prepared. Please check back soon.</p>;
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {tracks.map(({ p, c }) => (
        <article key={p.id} className="card flex flex-col p-6">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700 ring-1 ring-indigo-100">
            <IconTarget className="h-3.5 w-3.5" /> {c!.launch ? launchLabel(c!.launch) : "Open now"}
          </span>
          <h3 className="mt-4 font-display text-2xl font-bold text-navy-900">{p.track!.role}</h3>
          <p className="mt-2 text-sm text-slate-600">{p.track!.demand}</p>
          <ul className="mt-4 space-y-2 text-sm text-slate-700">
            {c!.outcomes.slice(0, 4).map((o) => <li key={o} className="flex gap-2"><IconCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />{o}</li>)}
          </ul>
          <div className="mt-auto pt-6">
            <p className="font-display text-lg font-bold text-navy-900">{priceShort(c!.price)}</p>
            <p className="text-xs text-slate-500">Module, two mock exams and a live mock interview</p>
            <Link href={`/courses/${c!.id}`} className="btn-primary mt-4 w-full">{c!.launch ? "See details & get notified" : "See details & enrol"} <IconArrowRight className="h-4 w-4" /></Link>
          </div>
        </article>
      ))}
    </div>
  );
}

export default function RoleReadyPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden bg-gradient-to-br from-indigo-950 via-navy-900 to-emerald-950 text-white">
          <div className="bg-grid absolute inset-0" aria-hidden="true" />
          <div className="relative mx-auto max-w-5xl px-4 pt-16 pb-20 text-center sm:px-6 lg:pt-24">
            <h1 className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold tracking-wide text-emerald-200">
              <IconTarget className="h-4 w-4" /> Role-Ready Tracks for IT jobs
            </h1>
            <p className="mt-6 font-display text-4xl leading-tight font-extrabold tracking-tight text-balance sm:text-5xl">
              Practise the exact rounds IT companies use, <span className="text-emerald-300">before the real one.</span>
            </p>
            <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-300">
              Pick a role that is in demand on LinkedIn. Learn what its tests and interviews ask, take two mock exams, then face a live mock interview with our team and get written feedback.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href="#tracks" className="btn-primary px-6 py-3.5 text-base">Choose your role <IconArrowRight className="h-4 w-4" /></Link>
              <Link href="/register?as=developer" className="btn-ghost-dark px-6 py-3.5 text-base">Sign up free</Link>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl font-bold text-navy-900">How every track works</h2>
          <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(({ icon: Icon, title, body }, i) => (
              <li key={title} className="card p-6">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-indigo-50 text-indigo-700"><Icon className="h-6 w-6" /></span>
                <p className="mt-4 text-xs font-bold tracking-wide text-slate-500 uppercase">Step {i + 1}</p>
                <h3 className="mt-1 font-display text-lg font-semibold text-navy-900">{title}</h3>
                <p className="mt-2 text-sm text-slate-600">{body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="tracks" className="scroll-mt-20 bg-slate-50">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <h2 className="font-display text-3xl font-bold text-navy-900">Choose your role</h2>
            <p className="mt-2 max-w-2xl text-slate-600">We started with three roles from LinkedIn’s Jobs on the Rise India 2026 list and fresher hiring data. More roles are on the way.</p>
            <div className="mt-8">
              <Suspense fallback={<div className="grid gap-6 lg:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="h-96 animate-pulse rounded-2xl bg-white ring-1 ring-slate-200" />)}</div>}>
                <TrackCards />
              </Suspense>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-3xl px-4 py-12 text-center sm:px-6">
          <p className="text-sm text-slate-500">
            Role-Ready Tracks prepare you for the tests and interviews IT companies use. They do not guarantee a job, an interview call or a salary. Hiring formats differ by company and change often, so always check the employer’s own instructions.
          </p>
        </section>
      </main>
      <Footer />
    </>
  );
}
