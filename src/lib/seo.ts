import type { Metadata } from "next";
import { ORG } from "./organization";

/** The site-wide share image (app/opengraph-image.tsx), for pages without their own. */
const DEFAULT_IMAGE = { url: "/opengraph-image", width: 1200, height: 630, alt: `${ORG.name} — AI courses for teachers, students and tech careers in India` };

/**
 * Title, description, canonical URL and link-preview tags for a public page. Next.js replaces (not merges) the
 * layout's `openGraph`, so every page sets its own — otherwise shared links would all point at the home page.
 * `ownImage`: the page's folder has its own opengraph-image file.
 */
export function pageMetadata({ title, description, path, ownImage = false }: { title: string; description: string; path: string; ownImage?: boolean }): Metadata {
  const social = `${title} | ${ORG.name}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: ORG.name, locale: "en_IN", url: path, title: social, description, ...(ownImage ? {} : { images: [DEFAULT_IMAGE] }) },
    twitter: { card: "summary_large_image", title: social, description, ...(ownImage ? {} : { images: [DEFAULT_IMAGE.url] }) },
  };
}
