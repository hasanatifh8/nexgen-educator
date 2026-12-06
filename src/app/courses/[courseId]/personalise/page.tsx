import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import SiteHeader from "@/components/SiteHeader";
import { courseProgress } from "@/components/learn/progress";
import { canAccessCourse } from "@/lib/access";
import { allLessons } from "@/lib/catalog";
import { getCatalog } from "@/lib/catalogStore";
import { requireUser } from "@/lib/dal";
import { mentionsName } from "@/lib/personalise";
import { safeNextPath } from "@/lib/sessionToken";
import PersonaliseFlow from "./PersonaliseFlow";

export const metadata: Metadata = { title: "Personalise your course", robots: { index: false, follow: false } };

type P = PageProps<"/courses/[courseId]/personalise">;

async function Personalise({ params, searchParams }: { params: P["params"]; searchParams: P["searchParams"] }) {
  const { courseId } = await params;
  const sp = await searchParams;
  await connection();
  const here = `/courses/${courseId}/personalise`;
  const user = await requireUser(here);
  const course = (await getCatalog()).courses.find((c) => c.id === courseId);
  if (!course) notFound();
  if (!canAccessCourse(user, course.id)) redirect(`/courses/${course.id}`);

  const prog = courseProgress(course, user.progress[course.id]);
  const first = prog.next ?? prog.lessons[0];
  const next = safeNextPath(sp.next) ?? (first ? `/courses/${course.id}/learn/${first.id}` : `/courses/${course.id}`);
  if (user.isAdmin) redirect(next);

  // What personalisation really changes in this course — the preparing screen only lists these.
  const blocks = allLessons(course).flatMap((l) => l.blocks);
  return (
    <PersonaliseFlow
      course={{
        id: course.id,
        title: course.title,
        lessons: prog.total,
        stories: blocks.filter(mentionsName).length,
        classMentions: blocks.filter((b) => /\{\{\s*class\s*\}\}/i.test(JSON.stringify(b))).length,
        activities: blocks.filter((b) => b.type === "activity").length,
      }}
      firstName={user.firstName}
      profile={user.learningProfile}
      edit={sp.edit === "1"}
      next={next}
    />
  );
}

export default function PersonalisePage({ params, searchParams }: P) {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-slate-50 px-4 py-10 sm:px-6 sm:py-16">
        <Suspense fallback={<div className="mx-auto h-96 max-w-2xl animate-pulse rounded-2xl bg-white ring-1 ring-slate-200" />}>
          <Personalise params={params} searchParams={searchParams} />
        </Suspense>
      </main>
    </>
  );
}
