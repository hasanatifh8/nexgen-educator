import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import Footer from "@/components/Footer";
import { IconArrowRight, IconBuilding, IconCalendar, IconCheck, IconClock, IconUsers, IconWallet } from "@/components/Icons";
import JsonLd from "@/components/JsonLd";
import SiteHeader from "@/components/SiteHeader";
import { HIRING_PAUSED, JOBS, isInternship, isJobOpen, jobById, type Job } from "@/lib/jobs";
import { ORG, OTHER_OFFICES, PRIMARY_OFFICE, SITE_URL } from "@/lib/organization";
import { breadcrumbLd } from "@/lib/structuredData";
import ApplyForm from "./ApplyForm";

export function generateStaticParams() {
  return JOBS.map((j) => ({ jobId: j.id }));
}

export async function generateMetadata({ params }: PageProps<"/careers/[jobId]">): Promise<Metadata> {
  const job = jobById((await params).jobId);
  if (!job) return {};
  return {
    title: `${job.title} — ${job.locations.join(", ")} | Careers`,
    description: `${job.summary} ${job.type}, ${job.workMode}, ${job.experience}.${job.pay ? ` ${job.pay}.` : ""}`,
    alternates: { canonical: `/careers/${job.id}` },
    // Keep old links working, but take paused roles out of search results.
    ...(HIRING_PAUSED ? { robots: { index: false, follow: true } } : {}),
  };
}

const OFFICE_BY_CITY = Object.fromEntries([PRIMARY_OFFICE, ...OTHER_OFFICES].map((o) => [o.city, o]));
const fmtDate = (d: string) => new Date(`${d}T00:00:00+05:30`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

/** schema.org JobPosting, read by Google for Jobs. */
function jobLd(job: Job) {
  const offices = job.locations.filter((l) => l !== "Remote, India").map((c) => OFFICE_BY_CITY[c]).filter(Boolean);
  const description = [
    `<p>${job.summary}</p>`,
    ...job.about.map((p) => `<p>${p}</p>`),
    `<p><strong>What you’ll do</strong></p><ul>${job.responsibilities.map((r) => `<li>${r}</li>`).join("")}</ul>`,
    `<p><strong>What you’ll need</strong></p><ul>${job.requirements.map((r) => `<li>${r}</li>`).join("")}</ul>`,
  ].join("");
  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description,
    identifier: { "@type": "PropertyValue", name: ORG.name, value: job.id },
    datePosted: job.posted,
    validThrough: `${job.validThrough}T23:59:59+05:30`,
    employmentType: job.type === "Internship" ? "INTERN" : job.type === "Contract" ? "CONTRACTOR" : "FULL_TIME",
    hiringOrganization: { "@type": "Organization", name: ORG.name, sameAs: SITE_URL, logo: `${SITE_URL}${ORG.logo}` },
    ...(offices.length
      ? { jobLocation: offices.map((o) => ({ "@type": "Place", address: { "@type": "PostalAddress", streetAddress: o.street, addressLocality: o.locality, addressRegion: o.region, ...(o.postalCode ? { postalCode: o.postalCode } : {}), addressCountry: "IN" } })) }
      : {}),
    ...(job.workMode === "Remote" ? { jobLocationType: "TELECOMMUTE", applicantLocationRequirements: { "@type": "Country", name: "India" } } : {}),
    ...(job.salary
      ? { baseSalary: { "@type": "MonetaryAmount", currency: "INR", value: { "@type": "QuantitativeValue", minValue: job.salary.min, maxValue: job.salary.max, unitText: job.salary.unit } } }
      : {}),
    skills: job.skills.join(", "),
    directApply: true,
    url: `${SITE_URL}/careers/${job.id}`,
  };
}

function List({ title, items, tone = "brand" }: { title: string; items: string[]; tone?: "brand" | "muted" }) {
  return (
    <section>
      <h2 className="font-display text-xl font-bold text-navy-900">{title}</h2>
      <ul className="mt-4 space-y-2.5">
        {items.map((r) => (
          <li key={r} className="flex gap-3 text-slate-700">
            <IconCheck className={`mt-1 h-4 w-4 shrink-0 ${tone === "brand" ? "text-emerald-600" : "text-slate-400"}`} /> {r}
          </li>
        ))}
      </ul>
    </section>
  );
}

async function JobDetail({ params }: { params: PageProps<"/careers/[jobId]">["params"] }) {
  const job = jobById((await params).jobId);
  if (!job) notFound();
  await connection(); // closing date is checked against today
  const open = isJobOpen(job);
  const intern = isInternship(job);
  const facts = [
    { icon: IconBuilding, label: "Location", value: `${job.locations.join(" · ")} (${job.workMode})` },
    { icon: IconClock, label: intern ? "Who can apply" : "Experience", value: job.experience },
    ...(job.pay ? [{ icon: IconWallet, label: intern ? "Stipend" : "Pay", value: job.pay }] : []),
    ...(HIRING_PAUSED
      ? []
      : [
          { icon: IconUsers, label: "Openings", value: String(job.openings) },
          { icon: IconCalendar, label: "Apply by", value: fmtDate(job.validThrough) },
        ]),
  ];

  return (
    <>
      <JsonLd data={[...(open ? [jobLd(job)] : []), breadcrumbLd([{ name: "Home", path: "/" }, { name: "Careers", path: "/careers" }, { name: job.title, path: `/careers/${job.id}` }])]} />
      <section className="relative overflow-hidden bg-navy-900 text-white">
        <div className="bg-grid absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <nav aria-label="Breadcrumb" className="text-sm text-slate-400">
            <Link href="/" className="-my-2 inline-block py-2 hover:text-white">Home</Link>
            <span className="mx-2">/</span>
            <Link href="/careers" className="-my-2 inline-block py-2 hover:text-white">Careers</Link>
          </nav>
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-white/10 px-2.5 py-1 font-semibold text-sky-200 ring-1 ring-white/15">{job.team}</span>
            {!intern && <span className="rounded-full bg-white/10 px-2.5 py-1 font-semibold text-emerald-200 ring-1 ring-white/15">{job.type}</span>}
            {HIRING_PAUSED && <span className="rounded-full bg-amber-400/15 px-2.5 py-1 font-semibold text-amber-200 ring-1 ring-amber-300/30">Hiring paused</span>}
            <span className="text-slate-400">Posted {fmtDate(job.posted)}</span>
          </div>
          <h1 className="mt-3 max-w-4xl font-display text-3xl leading-tight font-extrabold tracking-tight text-balance sm:text-4xl lg:text-5xl">{job.title}</h1>
          <p className="mt-4 max-w-3xl text-lg text-slate-300">{job.summary}</p>
          {open && <a href="#apply" className="btn-primary mt-7 px-6 py-3.5 text-base">Apply now <IconArrowRight className="h-4 w-4" /></a>}
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_340px] lg:px-8 lg:py-16">
        <div className="min-w-0 space-y-10">
          <section className="space-y-4 text-lg leading-relaxed text-slate-700">
            {job.about.map((p) => <p key={p}>{p}</p>)}
          </section>
          <List title="What you’ll do" items={job.responsibilities} />
          <List title="What you’ll need" items={job.requirements} />
          {job.eligible && <List title="Who can apply" items={job.eligible} />}
          <List title="Nice to have" items={job.niceToHave} tone="muted" />
          <section>
            <h2 className="font-display text-xl font-bold text-navy-900">Skills</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {job.skills.map((s) => <li key={s} className="rounded-full bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700">{s}</li>)}
            </ul>
          </section>

          <section id="apply" className="scroll-mt-24 rounded-3xl border border-slate-200 bg-white p-6 shadow-card sm:p-10">
            {open ? (
              <>
                <h2 className="font-display text-2xl font-bold text-navy-900">Apply for this {intern ? "internship" : "role"}</h2>
                <p className="mt-1 mb-8 text-slate-600">No account needed. It takes about 5 minutes.</p>
                <ApplyForm job={job} />
              </>
            ) : (
              <div className="text-center">
                <h2 className="font-display text-2xl font-bold text-navy-900">{HIRING_PAUSED ? "We’ve paused hiring for now" : "Applications for this role have closed"}</h2>
                {HIRING_PAUSED && <p className="mx-auto mt-2 max-w-md text-slate-600">We aren’t taking applications for this or any other role at the moment. Please check our Careers page again later.</p>}
                <Link href="/careers" className="btn-primary mt-6">{HIRING_PAUSED ? "Back to Careers" : "See open roles"}</Link>
              </div>
            )}
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card p-6">
            <dl className="space-y-4">
              {facts.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-sky-50 text-brand-ink"><Icon className="h-4 w-4" /></span>
                  <div className="min-w-0">
                    <dt className="text-xs font-semibold tracking-wide text-slate-500 uppercase">{label}</dt>
                    <dd className="font-semibold text-navy-900">{value}</dd>
                  </div>
                </div>
              ))}
            </dl>
            {open && <a href="#apply" className="btn-primary mt-6 w-full py-3">Apply now</a>}
            <Link href="/careers" className="mt-3 block text-center text-sm font-semibold text-brand-ink hover:underline">{HIRING_PAUSED ? "← Back to Careers" : "← All open roles"}</Link>
          </div>
          <p className="mt-4 rounded-xl bg-amber-50 p-4 text-xs leading-relaxed text-amber-900 ring-1 ring-amber-200">
            We never ask candidates for money at any stage. If anyone does, it isn’t us — please report it.
          </p>
        </aside>
      </div>
    </>
  );
}

export default function JobPage({ params }: PageProps<"/careers/[jobId]">) {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <Suspense fallback={<div className="h-[40rem] animate-pulse bg-navy-900" />}>
          <JobDetail params={params} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
