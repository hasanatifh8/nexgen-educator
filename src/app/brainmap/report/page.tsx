import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import Footer from "@/components/Footer";
import SiteHeader from "@/components/SiteHeader";
import { BRAINMAP_CERT_TITLE, BRAINMAP_PATH, BRAINMAP_PROGRAM_ID, BRAINMAP_REPORT_PATH, BRAINMAP_TEST_PATH, ranksOut } from "@/lib/brainmap/config";
import { reportFor, standingOf } from "@/lib/brainmap/report";
import { finishAttempt, getAttempt, isOver, listResults, resultOf } from "@/lib/brainmap/store";
import { certificateData } from "@/lib/certificate/data";
import { formatCertDate, type CertificateData } from "@/lib/certificate/design";
import { requireUser } from "@/lib/dal";
import { getSettings } from "@/lib/settings";
import { findUserById } from "@/lib/users";
import ReportView from "./ReportView";

export const metadata: Metadata = { title: "My BrainMap", robots: { index: false, follow: false } };

async function Report() {
  const session = await requireUser(BRAINMAP_REPORT_PATH);
  const attempt = await getAttempt(session.id);
  if (!attempt) redirect(BRAINMAP_PATH);
  if (!isOver(attempt)) redirect(BRAINMAP_TEST_PATH);
  // Also finishes a test whose time ran out while the student was away, using the answers saved until then.
  const result = (await finishAttempt(session.id)) ?? (await resultOf(session.id));
  if (!result) redirect(BRAINMAP_PATH);
  const [user, all, settings] = await Promise.all([findUserById(session.id), listResults(), getSettings()]);
  const name = `${session.firstName} ${session.lastName}`;
  const report = reportFor(result);
  const earned = user?.certificates.find((c) => c.programId === BRAINMAP_PROGRAM_ID);
  const date = formatCertDate(result.finishedAt);
  const cert: CertificateData | null = earned
    ? certificateData(earned, name)
    : result.ranked
      ? null // withdrawn by our team
      : { name, title: BRAINMAP_CERT_TITLE, score: 0, total: 0, credentialId: "SAMPLE-PREVIEW", issuedOn: date, sample: true, brainMap: { style: report.style, className: result.className, school: result.school || "Your School" } };
  return (
    <ReportView
      student={{ name: earned?.holderName ?? name, className: result.className, school: result.school, date }}
      report={report}
      score={{ points: result.points, max: result.maxPoints, correct: result.correct }}
      standing={standingOf(result, all, ranksOut())}
      certificate={cert}
      settings={settings}
    />
  );
}

export default function BrainMapReportPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-slate-50 px-4 py-8 sm:py-12">
        <Suspense fallback={<div className="mx-auto h-[36rem] max-w-5xl animate-pulse rounded-2xl bg-white ring-1 ring-slate-200" />}>
          <Report />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
