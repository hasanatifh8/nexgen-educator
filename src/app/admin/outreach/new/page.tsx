import Link from "next/link";
import { Suspense } from "react";
import { getCatalog } from "@/lib/catalogStore";
import { requireAdmin } from "@/lib/dal";
import { DEFAULT_MESSAGE, DEFAULT_SUBJECT, type OutreachInput } from "@/lib/outreach/types";
import { AccessDenied, AdminTitle, adminSkeleton } from "../../ui";
import OutreachEditor from "../OutreachEditor";
import { DEFAULT_OUTREACH_COURSE, outreachBrand, outreachCourses } from "../data";

async function NewOutreach() {
  if (!(await requireAdmin("/admin/outreach/new"))) return <AccessDenied />;
  const [catalog, brand] = await Promise.all([getCatalog(), outreachBrand()]);
  const courses = outreachCourses(catalog);
  const initial: OutreachInput = {
    college: "",
    shortName: "",
    city: "",
    courseId: courses.some((c) => c.id === DEFAULT_OUTREACH_COURSE) ? DEFAULT_OUTREACH_COURSE : (courses[0]?.id ?? ""),
    percent: 50,
    promoCode: "",
    codeExpiresOn: "",
    maxUses: 0,
    to: "",
    cc: "",
    subject: DEFAULT_SUBJECT,
    message: DEFAULT_MESSAGE,
  };
  return (
    <>
      <Link href="/admin/outreach" className="text-sm font-semibold text-brand-ink hover:underline">← All colleges</Link>
      <div className="mt-3">
        <AdminTitle title="Email a college" subtitle="Type the college’s details. The promo code, subject and email fill in as you type. The code is created when you send, and works only for the chosen course." />
      </div>
      <div className="mt-6">
        <OutreachEditor initial={initial} courses={courses} brand={brand} />
      </div>
    </>
  );
}

export default function NewOutreachPage() {
  return <Suspense fallback={adminSkeleton}><NewOutreach /></Suspense>;
}
