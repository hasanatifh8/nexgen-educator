import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import Footer from "@/components/Footer";
import { IconAlert, IconArrowRight, IconBadge, IconBuilding, IconClock, IconHome, IconSparkles, IconUsers, IconWallet } from "@/components/Icons";
import JsonLd from "@/components/JsonLd";
import RoleReadyPromo from "@/components/roleReady/RoleReadyPromo";
import SiteHeader from "@/components/SiteHeader";
import { HIRING_PAUSED, openJobs } from "@/lib/careers";
import { isInternship, type Job } from "@/lib/jobs";
import { OTHER_OFFICES, PRIMARY_OFFICE } from "@/lib/organization";
import { breadcrumbLd } from "@/lib/structuredData";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Careers — jobs and internships at NextGen Educator",
  description: HIRING_PAUSED
    ? "Careers at NextGen Educator in Vadodara, Pune and Prayagraj. We’ve paused hiring for now and aren’t taking applications for any role or internship. Please check back later."
    : "Join NextGen Educator in Vadodara, Pune, Prayagraj or remotely. Open roles in AI training, content, research and analytics, engineering, marketing, school partnerships and brand promotion (many remote) and admissions, plus paid internships for CSE, IT, MCA and MBA (Marketing, HR) students, and school outreach internships for any degree.",
  path: "/careers",
});

const WHY = [
  { icon: IconSparkles, title: "Work that matters", body: "Every lesson you write, call you make or feature you ship helps a teacher keep their career or a student learn honestly with AI." },
  { icon: IconBadge, title: "Learn AI for real", body: "Use the newest AI tools every day, and take any of our certification courses free while you work here." },
  { icon: IconUsers, title: "Small team, big ownership", body: "No layers of managers. You own outcomes from day one and work directly with the founders." },
  { icon: IconWallet, title: "Fair, transparent pay", body: "Your written offer states your pay clearly. Interns are paid, and strong interns get pre-placement offers." },
];

const PROCESS = [
  ["Apply online", "Takes 5 minutes. No account needed — just your details and CV."],
  ["Quick call", "A 15-minute call with our team within 7 working days if there’s a match."],
  ["Skills round", "A short, practical task or demo — the kind of work you’d really do."],
  ["Meet the team", "A conversation with your future manager and a founder."],
  ["Offer", "A written offer with your pay, start date and role clearly stated."],
];

const OFFICES = [PRIMARY_OFFICE, ...OTHER_OFFICES];

function JobCard({ job }: { job: Job }) {
  return (
    <li>
      <Link href={`/careers/${job.id}`} className="card card-hover group flex h-full flex-col p-6">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full bg-sky-50 px-2.5 py-0.5 font-semibold text-brand-ink ring-1 ring-sky-100">{job.team}</span>
          <span className={`rounded-full px-2.5 py-0.5 font-semibold ring-1 ${isInternship(job) ? "bg-violet-50 text-violet-700 ring-violet-100" : "bg-emerald-50 text-emerald-700 ring-emerald-100"}`}>{job.type}</span>
          {job.openings > 1 && <span className="text-slate-500">{job.openings} openings</span>}
        </div>
        <h3 className="mt-3 font-display text-lg leading-snug font-bold text-navy-900 group-hover:text-brand-ink">{job.title}</h3>
        <p className="mt-2 flex-1 text-sm text-slate-600">{job.summary}</p>
        <dl className="mt-5 grid gap-1.5 text-sm text-slate-600">
          <div className="flex items-center gap-2"><IconBuilding className="h-4 w-4 shrink-0 text-slate-400" /><dt className="sr-only">Location</dt><dd>{job.locations.join(" · ")} · {job.workMode}</dd></div>
          <div className="flex items-center gap-2"><IconClock className="h-4 w-4 shrink-0 text-slate-400" /><dt className="sr-only">Experience</dt><dd>{job.experience}</dd></div>
          {job.pay && <div className="flex items-center gap-2"><IconWallet className="h-4 w-4 shrink-0 text-slate-400" /><dt className="sr-only">Pay</dt><dd className="font-semibold text-navy-900">{job.pay}</dd></div>}
        </dl>
        <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-ink">View role & apply <IconArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" /></span>
      </Link>
    </li>
  );
}

/** Shown in place of the openings while hiring is paused (HIRING_PAUSED in lib/jobs.ts). */
function HiringPaused() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <section id="roles" aria-labelledby="hiring-paused" className="relative z-10 -mt-10 scroll-mt-20 rounded-2xl bg-white p-8 text-center shadow-card ring-1 ring-slate-200 sm:p-12">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-amber-50 text-amber-700 ring-1 ring-amber-200"><IconClock className="h-6 w-6" /></span>
        <h2 id="hiring-paused" className="mt-5 font-display text-2xl font-bold text-navy-900 sm:text-3xl">We’ve paused hiring for now</h2>
        <p className="mx-auto mt-3 max-w-2xl text-slate-600">
          We aren’t taking applications for any full-time role or internship at the moment. When we start hiring again, the roles will be listed here. If you have already applied, you don’t need to do anything: our team will contact you if there’s an update.
        </p>
      </section>
    </div>
  );
}

async function Openings() {
  await connection(); // closing dates are checked against today
  const jobs = openJobs();
  const roles = jobs.filter((j) => !isInternship(j));
  const interns = jobs.filter(isInternship);
  const teams = [...new Set(roles.map((j) => j.team))];
  return (
    <>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <dl className="relative z-10 -mt-10 grid grid-cols-2 gap-4 rounded-2xl bg-white p-6 shadow-card ring-1 ring-slate-200 sm:grid-cols-4">
          {[
            [String(jobs.reduce((n, j) => n + j.openings, 0)), "open positions"],
            [String(teams.length), "teams hiring"],
            [String(interns.length), "paid internships"],
            ["3 + remote", "office cities"],
          ].map(([n, l]) => (
            <div key={l} className="text-center">
              <dd className="font-display text-3xl font-extrabold text-navy-900">{n}</dd>
              <dt className="mt-1 text-sm text-slate-500">{l}</dt>
            </div>
          ))}
        </dl>
      </div>

      <section id="roles" className="scroll-mt-20 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="eyebrow">Full-time roles</span>
              <h2 className="section-title mt-4">Open positions</h2>
            </div>
            {roles[0] && <p className="text-sm text-slate-500">{roles.length} roles · updated {new Date(`${roles.map((r) => r.posted).sort().at(-1)}T00:00:00+05:30`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</p>}
          </div>
          {roles.length ? (
            <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">{roles.map((j) => <JobCard key={j.id} job={j} />)}</ul>
          ) : (
            <p className="mt-10 rounded-xl border border-dashed border-slate-300 py-12 text-center text-slate-500">No full-time openings right now — check back soon.</p>
          )}
        </div>
      </section>

      <section id="internships" className="scroll-mt-20 bg-violet-50/50 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-[1fr_2fr]">
            <div>
              <span className="eyebrow">Student internship programme</span>
              <h2 className="section-title mt-4">Paid internships for students</h2>
              <p className="section-lede">3- and 6-month internships for CSE, IT and MCA students, for MBA students in Marketing and HR, and for students of any degree in school outreach. Real projects, a mentor, a monthly stipend and a certificate — and pre-placement offers for our best interns.</p>
              <ul className="mt-6 space-y-2 text-sm text-slate-700">
                {["Monthly stipend, paid on time", "Internship certificate and letter of recommendation", "Hybrid or remote options for some roles", "Pre-placement offer (PPO) for strong performers"].map((t) => (
                  <li key={t} className="flex items-center gap-2"><IconBadge className="h-4 w-4 shrink-0 text-violet-600" /> {t}</li>
                ))}
              </ul>
            </div>
            {interns.length ? (
              <ul className="grid gap-6 md:grid-cols-2">{interns.map((j) => <JobCard key={j.id} job={j} />)}</ul>
            ) : (
              <p className="rounded-xl border border-dashed border-slate-300 py-12 text-center text-slate-500">Applications for the next internship batch open soon.</p>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

export default function CareersPage() {
  return (
    <>
      <SiteHeader />
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: "Careers", path: "/careers" }])} />
      <main className="flex-1">
        <section className="relative overflow-hidden bg-navy-900 text-white">
          {/* eslint-disable-next-line @next/next/no-img-element -- decorative background SVG */}
          <img src="/brand/hero-vectors.svg" alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-40" />
          <div className="bg-grid absolute inset-0" aria-hidden="true" />
          <div className="relative mx-auto max-w-7xl px-4 pt-14 pb-24 sm:px-6 lg:px-8 lg:pt-20 lg:pb-28">
            <nav aria-label="Breadcrumb" className="text-sm text-slate-400">
              <Link href="/" className="-my-2 inline-block py-2 hover:text-white">Home</Link>
              <span className="mx-2">/</span>
              <span className="text-slate-200">Careers</span>
            </nav>
            <h1 className="mt-4 max-w-3xl font-display text-4xl leading-[1.08] font-extrabold tracking-tight text-balance sm:text-5xl lg:text-6xl">
              Help India’s teachers and students{" "}
              <span className="bg-gradient-to-r from-brand via-brand-teal to-violet-300 bg-clip-text text-transparent">learn AI the right way.</span>
            </h1>
            <p className="mt-6 max-w-2xl text-lg text-slate-300">
              {HIRING_PAUSED
                ? "We’re an ed-tech team in Vadodara, Pune and Prayagraj. We’ve paused hiring for all roles and internships for now."
                : "We’re a fast-growing ed-tech team in Vadodara, Pune and Prayagraj. We’re hiring trainers, writers, analysts, engineers, counsellors and school partnership executives — and paid interns from CSE, IT, MCA, MBA and other programmes."}
            </p>
            {!HIRING_PAUSED && (
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a href="#roles" className="btn-primary px-6 py-3.5 text-base">See open roles <IconArrowRight className="h-4 w-4" /></a>
                <a href="#internships" className="btn-ghost-dark px-6 py-3.5 text-base">Student internships</a>
              </div>
            )}
          </div>
        </section>

        {HIRING_PAUSED ? (
          <HiringPaused />
        ) : (
          <Suspense fallback={<div className="mx-auto -mt-10 h-96 max-w-7xl animate-pulse rounded-2xl bg-white" />}>
            <Openings />
          </Suspense>
        )}

        <section className="py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <span className="eyebrow">Why NextGen Educator</span>
              <h2 className="section-title mt-4">A good place to do your best work</h2>
            </div>
            <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {WHY.map(({ icon: Icon, title, body }) => (
                <li key={title} className="card p-6">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-sky-50 text-brand-ink ring-1 ring-sky-100"><Icon className="h-5 w-5" /></span>
                  <p className="mt-4 font-display font-semibold text-navy-900">{title}</p>
                  <p className="mt-1 text-sm text-slate-600">{body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {!HIRING_PAUSED && <section className="bg-slate-50 py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <span className="eyebrow">How we hire</span>
              <h2 className="section-title mt-4">Clear, quick and respectful</h2>
              <p className="section-lede">Most hires go from application to offer in two to three weeks. We reply to every shortlisted candidate.</p>
            </div>
            <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
              {PROCESS.map(([title, body], i) => (
                <li key={title} className="card p-6">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-accent font-display font-bold text-white">{i + 1}</span>
                  <p className="mt-4 font-display font-semibold text-navy-900">{title}</p>
                  <p className="mt-1 text-sm text-slate-600">{body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>}

        <Suspense fallback={null}>
          <RoleReadyPromo variant="careers" />
        </Suspense>

        <section className="bg-slate-50 py-16 lg:py-20">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
            <div>
              <span className="eyebrow"><IconHome className="h-3.5 w-3.5" /> Where we work</span>
              <h2 className="section-title mt-4">Our offices</h2>
              <ul className="mt-8 grid gap-4 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
                {OFFICES.map((o) => (
                  <li key={o.city} className="card p-5">
                    <p className="font-display font-semibold text-navy-900">{o.city}</p>
                    <p className="text-xs font-semibold text-brand-ink">{o.label}</p>
                    <p className="mt-2 text-sm text-slate-600">{o.lines.join(", ")}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div className="self-start rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-950">
              <p className="flex items-center gap-2 font-display text-lg font-semibold"><IconAlert className="h-5 w-5" /> Beware of hiring fraud</p>
              <p className="mt-2 text-sm leading-relaxed">
                NextGen Educator never asks candidates for money — no registration fee, no training fee, no security deposit — at any stage. We only hire through this page and our official email. If someone asks you to pay for a job with us, please don’t pay, and let us know.
              </p>
              {!HIRING_PAUSED && <p className="mt-4 text-sm">Don’t see a role that fits? Apply to the closest one and tell us what you’d love to do in your note.</p>}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
