import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PRACTICE_ATTEMPT_POLICY, trackHubPath } from "@/lib/roleTracks";
import { loadLearner } from "../../../data";
import { PageTitle } from "../../../ui";
import MockExam from "../MockExam";

async function Mock({ params }: { params: PageProps<"/my-learning/tracks/[programId]/mock-1">["params"] }) {
  const { programId } = await params;
  const { catalog } = await loadLearner(`/my-learning/tracks/${programId}/mock-1`);
  const program = catalog.programs.find((p) => p.id === programId);
  if (!program?.track) notFound();
  const { role, practice } = program.track;
  return (
    <>
      <PageTitle eyebrow={`Role-Ready Track · ${role}`} title="Mock exam 1" />
      <MockExam
        programId={program.id}
        mock={1}
        role={role}
        minutes={practice.minutes}
        passPercent={practice.passPercent}
        questionCount={practice.questions.length}
        maxAttempts={PRACTICE_ATTEMPT_POLICY.maxAttempts}
        hubHref={trackHubPath(program.id)}
      />
    </>
  );
}

export default function MockPage({ params }: PageProps<"/my-learning/tracks/[programId]/mock-1">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-white ring-1 ring-slate-200" />}>
      <Mock params={params} />
    </Suspense>
  );
}
