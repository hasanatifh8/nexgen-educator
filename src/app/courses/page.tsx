import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import SiteHeader from "@/components/SiteHeader";
import BrainMapPromo from "@/components/brainmap/BrainMapPromo";
import CourseCatalog from "@/components/CourseCatalog";
import Footer from "@/components/Footer";
import PageHeader, { GridSkeleton } from "@/components/PageHeader";
import { IconArrowRight, IconBadge, IconClock, IconShield } from "@/components/Icons";
import { connection } from "next/server";
import { toCourseSummary, toPublicProgram, type Audience } from "@/lib/catalog";
import { canAccessCourse } from "@/lib/access";
import { getPublicCatalog } from "@/lib/catalogStore";
import JsonLd from "@/components/JsonLd";
import { breadcrumbLd, courseListLd } from "@/lib/structuredData";
import { getLaunchInterest } from "@/lib/launchInterest";
import { getCurrentUser } from "@/lib/dal";
import { courseProgress } from "@/components/learn/progress";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "All courses — search AI courses for teachers, students and developers",
  description: "Search every NextGen Educator course: AI for teachers, school students (Classes 6–12), college students, and production AI engineering for B.Tech students and developers. Free and paid courses, each with a verifiable certificate.",
  path: "/courses",
});

const highlights = [
  { icon: IconClock, label: "Self-paced, learn on any phone" },
  { icon: IconShield, label: "Timed, scenario-based final exam" },
  { icon: IconBadge, label: "Verifiable digital credential" },
];

const FOR: (Audience | "all")[] = ["all", "teachers", "school", "college", "engineers"];

/** Public catalog: anyone can browse and search; buttons adapt to the viewer’s profile and assignments. */
async function Catalog({ searchParams }: { searchParams: PageProps<"/courses">["searchParams"] }) {
  await connection(); // catalog changes from the admin portal must show immediately
  const [sp, user, { programs, courses }, interest] = await Promise.all([searchParams, getCurrentUser(), getPublicCatalog(), getLaunchInterest()]);
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  const forParam = one(sp.for) as Audience | "all";
  return (
    <>
      <JsonLd data={[courseListLd(courses), breadcrumbLd([{ name: "Home", path: "/" }, { name: "Courses", path: "/courses" }])]} />
      <CourseCatalog
        courses={courses.map(toCourseSummary)}
        programs={programs.map(toPublicProgram)}
        syllabusText={Object.fromEntries(courses.map((c) => [c.id, [...c.outcomes, ...c.modules.flatMap((m) => [m.title, ...m.lessons.map((l) => l.title)])].join(" ")]))}
        initialQuery={one(sp.q).slice(0, 80)}
        initialAudience={FOR.includes(forParam) ? forParam : "all"}
        viewer={
          user && {
            profileComplete: user.profileComplete,
            unlocked: courses.filter((c) => canAccessCourse(user, c.id)).map((c) => c.id),
            requested: user.requests.map((r) => r.courseId),
            notified: Object.keys(interest).filter((id) => interest[id].includes(user.id)),
            completed: Object.fromEntries(courses.map((c) => [c.id, courseProgress(c, user.progress[c.id]).count])),
          }
        }
      />
    </>
  );
}

export default function CoursesPage({ searchParams }: PageProps<"/courses">) {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <PageHeader crumb="Courses" title="All courses">
          <p className="mt-4 max-w-2xl text-lg text-slate-300">
            Every course for teachers, school students, college students and developers in one place. Search by topic or tool, filter by who it’s for, and open any course to see its full syllabus.
          </p>
          <ul className="mt-8 flex flex-wrap gap-3">
            {highlights.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200">
                <Icon className="h-4 w-4 text-brand-teal" /> {label}
              </li>
            ))}
          </ul>
        </PageHeader>

        <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
          <Suspense fallback={null}>
            <BrainMapPromo />
          </Suspense>
        </div>

        <Suspense fallback={<GridSkeleton />}>
          <Catalog searchParams={searchParams} />
        </Suspense>

        <section className="py-16">
          <div className="mx-auto flex max-w-4xl flex-col items-center gap-5 px-4 text-center sm:px-6">
            <h2 className="section-title">Not sure where to start?</h2>
            <p className="text-lg text-slate-600">Answer four quick questions and we’ll match you with the right course — for teachers, students and developers.</p>
            <Link href="/find-my-course" className="btn-primary px-6 py-3">
              Find my course <IconArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
