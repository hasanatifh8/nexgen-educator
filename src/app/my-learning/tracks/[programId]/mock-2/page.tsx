import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EXAM_ATTEMPT_POLICY } from "@/lib/access";
import { trackHubPath } from "@/lib/roleTracks";
import { loadLearner } from "../../../data";
import { PageTitle } from "../../../ui";
import MockExam from "../MockExam";

async function Mock({ params }: { params: PageProps<"/my-learning/tracks/[programId]/mock-2">["params"] }) {
  const { programId } = await params;
  const { catalog } = await loadLearner(`/my-learning/tracks/${programId}/mock-2`);
  const program = catalog.programs.find((p) => p.id === programId);
  if (!program?.track) notFound();
  const { role } = program.track;
  const { exam } = program;
  return (
    <>
      <PageTitle eyebrow={`Role-Ready Track · ${role}`} title="Mock exam 2" />
      <MockExam
        programId={program.id}
        mock={2}
        role={role}
        minutes={exam.minutes}
        passPercent={exam.passPercent}
        questionCount={exam.questions.length}
        maxAttempts={EXAM_ATTEMPT_POLICY.maxAttempts}
        hubHref={trackHubPath(program.id)}
      />
    </>
  );
}

export default function MockPage({ params }: PageProps<"/my-learning/tracks/[programId]/mock-2">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-white ring-1 ring-slate-200" />}>
      <Mock params={params} />
    </Suspense>
  );
}
