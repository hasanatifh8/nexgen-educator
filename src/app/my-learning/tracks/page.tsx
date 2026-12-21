import Link from "next/link";
import { Suspense } from "react";
import { TRACKS_PATH, trackHubPath, trackProgress } from "@/lib/roleTracks";
import { loadLearner } from "../data";
import { Empty, PageTitle, Panel, Pill, portalSkeleton } from "../ui";

const STAGE_LABEL = { enrol: "Not enrolled", module: "Learning the role", "mock-1": "Mock exam 1 next", "mock-2": "Mock exam 2 next", interview: "Live interview next", done: "Track complete" } as const;

async function Tracks() {
  const { session, record, catalog } = await loadLearner("/my-learning/tracks");
  const user = { ...record, isAdmin: session.isAdmin, profileComplete: session.profileComplete };
  const mine = catalog.programs
    .filter((p) => p.track)
    .map((p) => ({ p, t: trackProgress(user, p, catalog.courses) }))
    .filter((x) => x.t.enrolled);

  return (
    <>
      <PageTitle eyebrow="Career" title="Role-Ready Tracks" subtitle="Learn one IT role, take two mock exams, then a live mock interview with our team." action={<Link href={TRACKS_PATH} className="btn-secondary">See all tracks</Link>} />
      {mine.length ? (
        <div className="grid gap-6 md:grid-cols-2">
          {mine.map(({ p, t }) => (
            <Panel key={p.id} title={p.track!.role} action={<Pill tone={t.stage === "done" ? "green" : "blue"}>{STAGE_LABEL[t.stage]}</Pill>}>
              <p className="text-sm text-slate-600">{t.lessonsDone}/{t.lessonsTotal} lessons · Mock 1 {t.practicePassed ? "passed" : "pending"} · Mock 2 {t.finalPassed ? "passed" : "pending"}</p>
              <Link href={trackHubPath(p.id)} className="btn-primary mt-4">Open track</Link>
            </Panel>
          ))}
        </div>
      ) : (
        <Empty title="You haven’t joined a track yet">
          <Link href={TRACKS_PATH} className="btn-primary mt-4">Explore Role-Ready Tracks</Link>
        </Empty>
      )}
    </>
  );
}

export default function TracksPage() {
  return <Suspense fallback={portalSkeleton}><Tracks /></Suspense>;
}
