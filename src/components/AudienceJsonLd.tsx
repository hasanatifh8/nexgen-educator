import { connection } from "next/server";
import { Suspense } from "react";
import { audienceOf, type Audience } from "@/lib/catalog";
import { getPublicCatalog } from "@/lib/catalogStore";
import { absoluteUrl } from "@/lib/organization";
import type { LandingPage } from "@/lib/seo";
import { breadcrumbLd, courseListLd, faqLd, landingPageLd } from "@/lib/structuredData";
import JsonLd from "./JsonLd";

/**
 * Structured data for an audience landing page: the page itself (`page`: what it is about and the searches it
 * answers), its breadcrumb, its FAQ, and the live list of courses for that audience (streamed in, since the
 * catalog is read per request).
 */
export default function AudienceJsonLd({ audiences, listName, crumb, faqs, page }: {
  audiences: Audience[];
  listName: string;
  crumb?: { name: string; path: string };
  faqs?: readonly (readonly [string, string])[];
  page?: LandingPage;
}) {
  const listId = page ? `${absoluteUrl(page.path)}#courses` : undefined;
  const data = [
    ...(page && listId ? [landingPageLd({ path: page.path, name: page.heading, description: page.description, keywords: page.searches, audiences, listId })] : []),
    ...(crumb ? [breadcrumbLd([{ name: "Home", path: "/" }, crumb])] : []),
    ...(faqs ? [faqLd(faqs)] : []),
  ];
  return (
    <>
      {data.length > 0 && <JsonLd data={data} />}
      <Suspense fallback={null}>
        <CourseList audiences={audiences} listName={listName} listId={listId} />
      </Suspense>
    </>
  );
}

async function CourseList({ audiences, listName, listId }: { audiences: Audience[]; listName: string; listId?: string }) {
  await connection();
  const { courses } = await getPublicCatalog();
  const list = courses.filter((c) => audiences.includes(audienceOf(c.category)));
  return list.length ? <JsonLd data={courseListLd(list, listName, listId)} /> : null;
}
