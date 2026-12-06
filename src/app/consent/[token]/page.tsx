import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import Footer from "@/components/Footer";
import { IconCheck, IconShield, IconX } from "@/components/Icons";
import SiteHeader from "@/components/SiteHeader";
import { ORG } from "@/lib/organization";
import { findUserByGuardianToken } from "@/lib/users";
import ConsentForm from "./ConsentForm";

export const metadata: Metadata = { title: "Parent or guardian consent", robots: { index: false, follow: false } };

const COLLECT: [string, string][] = [
  ["Name, email and date of birth", "to create and run their account"],
  ["School and class (or college and course)", "to show the right courses"],
  ["Lesson progress and exam results", "to track learning and issue certificates"],
  ["Your name, email and mobile number", "to contact you about their account"],
];
const NEVER = ["ID documents such as Aadhaar or PAN", "Advertising or tracking for advertising", "Selling or sharing their data with others"];

async function Consent({ params }: { params: PageProps<"/consent/[token]">["params"] }) {
  await connection();
  const { token } = await params;
  const user = await findUserByGuardianToken(token);

  if (!user?.guardian) {
    return (
      <div className="card p-8 text-center sm:p-10">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-slate-100 text-slate-500"><IconShield className="h-7 w-7" /></span>
        <h1 className="mt-5 font-display text-2xl font-bold text-navy-900">This link has expired or was already used</h1>
        <p className="mt-2 text-slate-600">Ask your child to send you a new link from their NextGen Educator account, or call us on {ORG.phone.label}.</p>
      </div>
    );
  }

  const s = user.student;
  const child = `${user.firstName} ${user.lastName}`;
  return (
    <div className="card p-6 sm:p-10">
      <p className="flex items-center gap-2 text-xs font-bold tracking-wide text-violet-700 uppercase"><IconShield className="h-4 w-4" /> Parent or guardian consent</p>
      <h1 className="mt-2 font-display text-2xl font-bold text-navy-900 sm:text-3xl">Approve {child}’s account</h1>
      <p className="mt-2 text-slate-600">
        {child}
        {s?.className ? ` (Class ${s.className}, ${s.school})` : s?.college ? ` (${s.programme}, ${s.college})` : s?.organisation ? ` (${s.jobRole}, ${s.organisation})` : ""} wants to learn on NextGen Educator — short online courses on
        using AI safely and honestly for studying. Because they are under 18, the law asks us to get your consent first.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl bg-slate-50 p-5 ring-1 ring-slate-100">
          <p className="text-sm font-semibold text-navy-900">What we keep, and why</p>
          <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
            {COLLECT.map(([what, why]) => (
              <li key={what} className="flex gap-2"><IconCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> <span><span className="font-medium text-navy-900">{what}</span> — {why}</span></li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl bg-violet-50/60 p-5 ring-1 ring-violet-100">
          <p className="text-sm font-semibold text-navy-900">What we never do</p>
          <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
            {NEVER.map((n) => <li key={n} className="flex gap-2"><IconX className="mt-0.5 h-4 w-4 shrink-0 text-violet-600" /> {n}</li>)}
          </ul>
          <p className="mt-4 text-xs text-slate-500">You can withdraw consent, see the data we hold, or ask us to delete the account at any time — call {ORG.phone.label} or reply to our email.</p>
        </div>
      </div>

      <div className="mt-8 border-t border-slate-100 pt-6">
        <ConsentForm token={token} childName={user.firstName} parentName={user.guardian.name} />
      </div>
    </div>
  );
}

export default function ConsentPage({ params }: PageProps<"/consent/[token]">) {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-slate-50 px-4 py-10 sm:px-6 sm:py-16">
        <div className="mx-auto max-w-3xl">
          <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-white ring-1 ring-slate-200" />}>
            <Consent params={params} />
          </Suspense>
        </div>
      </main>
      <Footer />
    </>
  );
}
