import { connection } from "next/server";
import { Suspense } from "react";
import { audienceOf, type Audience } from "@/lib/catalog";
import { getPublicCatalog } from "@/lib/catalogStore";
import { breadcrumbLd, courseListLd, faqLd } from "@/lib/structuredData";
import JsonLd from "./JsonLd";

/**
 * Structured data for an audience landing page: its breadcrumb, its FAQ, and the live list of courses for that
 * audience (streamed in, since the catalog is read per request).
 */
export default function AudienceJsonLd({ audiences, listName, crumb, faqs }: {
  audiences: Audience[];
  listName: string;
  crumb?: { name: string; path: string };
  faqs?: readonly (readonly [string, string])[];
}) {
  return (
    <>
      {(crumb || faqs) && <JsonLd data={[...(crumb ? [breadcrumbLd([{ name: "Home", path: "/" }, crumb])] : []), ...(faqs ? [faqLd(faqs)] : [])]} />}
      <Suspense fallback={null}>
        <CourseList audiences={audiences} listName={listName} />
      </Suspense>
    </>
  );
}

async function CourseList({ audiences, listName }: { audiences: Audience[]; listName: string }) {
  await connection();
  const { courses } = await getPublicCatalog();
  const list = courses.filter((c) => audiences.includes(audienceOf(c.category)));
  return list.length ? <JsonLd data={courseListLd(list, listName)} /> : null;
}
