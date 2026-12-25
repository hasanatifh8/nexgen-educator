import { AUDIENCE_LABEL, audienceOf, priceWithGst, type Audience, type Course, type Program } from "./catalog";
import { OFFICES, ORG, PRIMARY_OFFICE, SITE_URL, absoluteUrl } from "./organization";

/** schema.org descriptions of the organisation, site and courses, for search engines and AI assistants. */

const ORG_ID = `${SITE_URL}/#organization`;
const SITE_ID = `${SITE_URL}/#website`;

const postalAddress = (o: (typeof OFFICES)[number]) => ({
  "@type": "PostalAddress",
  streetAddress: o.street,
  addressLocality: o.locality,
  addressRegion: o.region,
  ...(o.postalCode ? { postalCode: o.postalCode } : {}),
  addressCountry: "IN",
});

export function organizationLd() {
  return {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    "@id": ORG_ID,
    name: ORG.name,
    url: SITE_URL,
    logo: { "@type": "ImageObject", url: absoluteUrl(ORG.logo), width: 512, height: 512 },
    image: absoluteUrl(ORG.logo),
    slogan: ORG.tagline,
    description: ORG.description,
    telephone: ORG.phone.e164,
    email: ORG.email,
    address: postalAddress(PRIMARY_OFFICE),
    location: OFFICES.map((o) => ({ "@type": "Place", name: `${ORG.name} — ${o.label}, ${o.city}`, address: postalAddress(o) })),
    contactPoint: [{ "@type": "ContactPoint", contactType: "customer support", telephone: ORG.phone.e164, email: ORG.email, areaServed: "IN", availableLanguage: ["English", "Hindi"] }],
    areaServed: { "@type": "Country", name: ORG.areaServed },
    parentOrganization: { "@type": "Organization", name: ORG.parent.name, url: ORG.parent.url },
    knowsAbout: [
      "Teacher professional development",
      "Artificial intelligence in education",
      "Assessment design",
      "Classroom management",
      "Early childhood education",
      "CBSE and ICSE teaching",
      "AI literacy for school students",
      "Responsible and honest use of AI for studying",
      "Online safety for students",
      "Generative AI and prompt engineering",
      "Production AI engineering",
      "Retrieval-augmented generation (RAG) and AI agents",
    ],
  };
}

export function websiteLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": SITE_ID,
    name: ORG.name,
    url: SITE_URL,
    inLanguage: ORG.language,
    publisher: { "@id": ORG_ID },
  };
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: absoluteUrl(it.path) })),
  };
}

/** Who a course is for, in schema.org terms. */
const AUDIENCE_LD: Record<Audience, { educationalRole: string; audienceType: string }> = {
  teachers: { educationalRole: "teacher", audienceType: "School teachers and educators in India" },
  school: { educationalRole: "student", audienceType: "School students in India (Classes 6–12)" },
  college: { educationalRole: "student", audienceType: "College and university students in India" },
  engineers: { educationalRole: "professional", audienceType: AUDIENCE_LABEL.engineers },
};
export const audienceLd = (a: Audience) => ({ "@type": "EducationalAudience", ...AUDIENCE_LD[a] });

/** Course with its fee, format, audience and the certificate it leads to. */
export function courseLd(course: Course, program?: Program) {
  const lessons = course.modules.reduce((n, m) => n + m.lessons.length, 0);
  const free = course.price === 0;
  const grade = course.title.match(/\((Class(?:es)? [^)]+)\)\s*$/)?.[1];
  return {
    "@context": "https://schema.org",
    "@type": "Course",
    "@id": `${absoluteUrl(`/courses/${course.id}`)}#course`,
    name: course.title,
    description: course.blurb,
    url: absoluteUrl(`/courses/${course.id}`),
    provider: { "@type": "Organization", "@id": ORG_ID, name: ORG.name, sameAs: SITE_URL },
    inLanguage: ORG.language,
    image: absoluteUrl(`/courses/${course.id}/opengraph-image`),
    educationalLevel: grade ? `${course.level} · ${grade}` : course.level,
    audience: audienceLd(audienceOf(course.category)),
    about: course.category,
    teaches: course.outcomes,
    isAccessibleForFree: free,
    timeRequired: `PT${Math.round(course.hours)}H`,
    ...(course.instructor ? { instructor: { "@type": "Person", name: course.instructor.name, jobTitle: course.instructor.title } } : {}),
    // Role-Ready Tracks are interview preparation and award no credential.
    ...(program && !program.track ? { educationalCredentialAwarded: { "@type": "EducationalOccupationalCredential", name: program.title, credentialCategory: "certificate" } } : {}),
    offers: {
      "@type": "Offer",
      category: free ? "Free" : "Paid",
      price: free ? 0 : priceWithGst(course.price),
      priceCurrency: "INR",
      url: absoluteUrl(`/courses/${course.id}`),
      availability: course.launch ? "https://schema.org/PreOrder" : "https://schema.org/InStock",
      ...(course.launch?.on ? { availabilityStarts: course.launch.on } : {}),
    },
    hasCourseInstance: {
      "@type": "CourseInstance",
      courseMode: "Online",
      courseWorkload: `PT${Math.round(course.hours)}H`,
      ...(course.launch?.on ? { startDate: course.launch.on } : {}),
    },
    ...(lessons ? { syllabusSections: course.modules.map((m) => ({ "@type": "Syllabus", name: m.title })) } : {}),
  };
}

export function courseListLd(courses: Course[], name = `${ORG.name} courses`, id?: string) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    ...(id ? { "@id": id } : {}),
    name,
    numberOfItems: courses.length,
    itemListElement: courses.map((c, i) => ({ "@type": "ListItem", position: i + 1, url: absoluteUrl(`/courses/${c.id}`), name: c.title })),
  };
}

/**
 * An audience landing page: what it is about, who it is for and the searches it answers, with its course list as
 * the main content — so answer engines can tie "AI courses for teachers" to /teachers.
 */
export function landingPageLd({ path, name, description, keywords, audiences, listId }: { path: string; name: string; description: string; keywords: readonly string[]; audiences: Audience[]; listId: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${absoluteUrl(path)}#webpage`,
    url: absoluteUrl(path),
    name,
    description,
    inLanguage: ORG.language,
    isPartOf: { "@id": SITE_ID },
    publisher: { "@id": ORG_ID },
    about: { "@type": "Thing", name },
    audience: audiences.map(audienceLd),
    keywords: keywords.join(", "),
    mainEntity: { "@id": listId },
  };
}

export function faqLd(faqs: readonly (readonly [string, string])[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };
}
