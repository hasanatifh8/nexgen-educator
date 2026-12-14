import Link from "next/link";
import { Suspense } from "react";
import { getCatalog } from "@/lib/catalogStore";
import { requireAdmin } from "@/lib/dal";
import { blankPoster } from "@/lib/posters/types";
import { AccessDenied, AdminTitle, adminSkeleton } from "../../ui";
import PosterEditor from "../PosterEditor";
import { DEFAULT_POSTER_PHONE, defaultPosterCourses, posterCourseOptions } from "../data";

async function NewPoster() {
  if (!(await requireAdmin("/admin/posters/new"))) return <AccessDenied />;
  const courses = posterCourseOptions(await getCatalog());
  return (
    <>
      <Link href="/admin/posters" className="text-sm font-semibold text-brand-ink hover:underline">← All posters</Link>
      <div className="mt-3">
        <AdminTitle title="New partner poster" subtitle="Type the school or coaching centre’s name, add its logo, pick the courses and the offer. The poster on the right updates as you type, with live prices and working QR codes." />
      </div>
      <div className="mt-6">
        <PosterEditor initial={blankPoster(defaultPosterCourses(courses), DEFAULT_POSTER_PHONE)} courses={courses} />
      </div>
    </>
  );
}

export default function NewPosterPage() {
  return <Suspense fallback={adminSkeleton}><NewPoster /></Suspense>;
}
