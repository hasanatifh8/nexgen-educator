import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { accountTypeOf, isMinor } from "@/lib/accounts";
import { reviewsByUser } from "@/lib/reviews";
import { loadLearner } from "../../data";
import { PageTitle, Panel, portalSkeleton } from "../../ui";
import ReviewForm from "./ReviewForm";

type P = PageProps<"/my-learning/review/[credentialId]">;

async function WriteReview({ params }: { params: P["params"] }) {
  const { credentialId } = await params;
  const { record } = await loadLearner(`/my-learning/review/${credentialId}`);
  const cert = record.certificates.find((c) => c.credentialId === credentialId);
  if (!cert) notFound();

  const existing = (await reviewsByUser(record.id)).find((r) => r.credentialId === credentialId);
  const minor = accountTypeOf(record) !== "teacher" && !!record.student && isMinor(record.student.dob);
  const defaultRole = record.student?.className ? `Class ${record.student.className} student` : record.student?.programme || record.role || "";

  return (
    <>
      <PageTitle
        eyebrow="Your review"
        title={existing ? "Edit your review" : "How did the course help you?"}
        subtitle={`For your certificate in ${cert.programTitle}. Your words help other teachers and students decide, and our team reads every one.`}
      />
      <Panel>
        <ReviewForm
          credentialId={credentialId}
          minor={minor}
          firstName={record.firstName}
          lastName={record.lastName}
          existing={existing ? {
            rating: existing.rating,
            text: existing.text,
            roleLine: existing.roleLine,
            place: existing.place ?? "",
            fullName: existing.displayName.includes(" ") && !existing.displayName.endsWith("."),
            hasPhoto: !!existing.photo,
            photoUrl: existing.photo ? `/reviews/${existing.id}/photo?v=${encodeURIComponent(existing.updatedAt)}` : undefined,
            status: existing.status,
          } : undefined}
          defaults={{ roleLine: defaultRole, place: minor ? "" : record.institution || record.profile?.city || "" }}
        />
      </Panel>
      <p className="mt-6 text-sm text-slate-600">
        <Link href="/my-learning/certificates" className="inline-flex min-h-11 items-center font-semibold text-brand-ink hover:underline">← Back to my certificates</Link>
      </p>
    </>
  );
}

export default function WriteReviewPage({ params }: P) {
  return <Suspense fallback={portalSkeleton}><WriteReview params={params} /></Suspense>;
}
