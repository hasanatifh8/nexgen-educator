import Link from "next/link";
import { Suspense } from "react";
import { canAccessCourse } from "@/lib/access";
import { PROMPT_LIBRARIES } from "@/lib/promptLibraries";
import { loadLearner } from "../data";
import { Empty, PageTitle, portalSkeleton } from "../ui";
import PromptLibraryCard from "./PromptLibraryCard";

/** Prompt libraries are only sent to learners who have the course they come with. */
async function Prompts() {
  const { session: user, catalog, settings } = await loadLearner("/my-learning/prompts");
  const owned = catalog.courses
    .filter((c) => PROMPT_LIBRARIES[c.id] && canAccessCourse(user, c.id))
    .map((c) => ({ course: c, lib: PROMPT_LIBRARIES[c.id] }));
  // Courses on offer that come with a library, to show what's available.
  const offered = catalog.courses.filter((c) => PROMPT_LIBRARIES[c.id] && !c.disabled && !owned.some((o) => o.course.id === c.id));

  return (
    <>
      <PageTitle
        eyebrow="Free toolkit"
        title="Prompt library"
        subtitle="Ready-to-use AI prompts that come free with your courses. Download them as a PDF, or copy them straight from here."
      />
      {owned.length ? (
        <div className="space-y-6">
          {owned.map(({ course, lib }) => (
            <PromptLibraryCard key={course.id} lib={lib} courseTitle={course.title} learner={`${user.firstName} ${user.lastName}`.trim()} siteUrl={settings.siteUrl} />
          ))}
        </div>
      ) : (
        <Empty title="No prompt library yet">
          Each prompt library opens when you join the course it comes with.
          {offered.length > 0 && (
            <>
              {" "}These courses include one:
              <span className="mt-3 flex flex-col items-center gap-1.5">
                {offered.map((c) => (
                  <Link key={c.id} href={`/courses/${c.id}`} className="font-semibold text-brand-ink hover:underline">{c.title}</Link>
                ))}
              </span>
            </>
          )}
        </Empty>
      )}
      <p className="mt-6 text-center text-xs text-slate-500">These prompt libraries are for your own use. Please do not share or publish them.</p>
    </>
  );
}

export default function PromptsPage() {
  return <Suspense fallback={portalSkeleton}><Prompts /></Suspense>;
}
