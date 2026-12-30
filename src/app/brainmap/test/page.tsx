import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import Footer from "@/components/Footer";
import SiteHeader from "@/components/SiteHeader";
import { BRAINMAP_CLOSED_TEXT, BRAINMAP_COURSE_ID, BRAINMAP_PATH, BRAINMAP_REPORT_PATH, BRAINMAP_TEST_PATH, brainMapClosed, brainMapEligibility } from "@/lib/brainmap/config";
import { getAttempt, isOver } from "@/lib/brainmap/store";
import { requireLearner } from "@/lib/dal";
import { findUserById } from "@/lib/users";
import BrainTest from "./BrainTest";

export const metadata: Metadata = { title: "BrainMap AI test", robots: { index: false, follow: false } };

async function Test() {
  const user = await requireLearner(BRAINMAP_TEST_PATH);
  if (!user.isAdmin && !user.assignedCourses.includes(BRAINMAP_COURSE_ID)) redirect(`${BRAINMAP_PATH}#join`);
  const [attempt, record] = await Promise.all([getAttempt(user.id), findUserById(user.id)]);
  if (attempt && isOver(attempt) && !user.isAdmin) redirect(BRAINMAP_REPORT_PATH);
  const eligible = record ? brainMapEligibility(record) : { ok: false as const, message: "Please log in again." };
  const closed = brainMapClosed();
  if (!attempt && !user.isAdmin && (closed || !eligible.ok)) {
    return (
      <div className="card mx-auto max-w-xl p-8 text-center">
        <h1 className="font-display text-2xl font-bold text-navy-900">{closed ? "The test has closed" : "This test isn’t for your account"}</h1>
        <p className="mt-2 text-slate-600">{closed ? `${BRAINMAP_CLOSED_TEXT} If you paid but could not take it, please write to us.` : !eligible.ok && eligible.message}</p>
        <Link href="/support" className="btn-secondary mt-6">Contact support</Link>
      </div>
    );
  }
  return <BrainTest name={user.firstName} resuming={!!attempt && !isOver(attempt)} preview={user.isAdmin} />;
}

export default function BrainMapTestPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-violet-50/50 px-4 py-10 sm:py-16">
        <Suspense fallback={<div className="mx-auto h-96 max-w-2xl animate-pulse rounded-2xl bg-white ring-1 ring-slate-200" />}>
          <Test />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
