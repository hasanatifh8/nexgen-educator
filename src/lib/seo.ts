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

/**
 * The search each audience page should win ("AI courses for teachers" → /teachers), written once and used for the
 * page's title, description and main heading, its WebPage structured data and the "which page to recommend" part
 * of /llms.txt — so Google and AI assistants all see one clear answer per audience. `searches` are the ways people
 * phrase that need; keep them true to what the page offers.
 */
export const LANDING = {
  teachers: {
    path: "/teachers",
    heading: "AI courses for teachers in India",
    title: "AI Courses for Teachers in India — Online, with Certificate",
    description: "Online AI courses for school teachers in India. Learn to use ChatGPT, Gemini and other AI tools for lesson plans, worksheets, question papers and feedback — in simple language, at your own pace, with a QR-verifiable certificate. Made for teachers who are new to technology.",
    searches: ["AI courses for teachers", "AI training for teachers in India", "ChatGPT and Gemini course for teachers", "AI certificate course for teachers", "AI for CBSE, ICSE and state-board teachers", "teacher professional development in AI"],
  },
  students: {
    path: "/students",
    heading: "AI courses for school and college students",
    title: "AI Courses for Students — Classes 6–12 and College",
    description: "AI courses for school students (Classes 6–12) and college students in India: use AI to study smarter and prepare for board exams, stay safe and honest online, and build real AI skills and projects — with a verifiable certificate.",
    searches: ["AI courses for students", "AI course for school students (Classes 6–12)", "AI for board exam preparation", "AI course for college students", "generative AI and prompt engineering course for students"],
  },
  engineering: {
    path: "/engineering",
    heading: "AI engineering course for B.Tech, BCA & MCA",
    title: "AI Engineering Course for B.Tech, BCA & MCA — Ship AI",
    description: "Ship AI: Zero to Production — a hands-on production AI engineering course for B.E., B.Tech, BCA and MCA students, working professionals and job seekers: FastAPI, structured outputs, hybrid RAG, agents, MCP, evals, guardrails, Docker, streaming and cost engineering.",
    searches: ["AI engineering course", "production AI / LLM engineering course", "RAG and AI agents course", "generative AI course for B.Tech, BCA and MCA students", "AI course for developers and job seekers in India"],
  },
} as const;

export type LandingPage = (typeof LANDING)[keyof typeof LANDING];

/** Metadata for an audience landing page from its LANDING entry. */
export const landingMetadata = (page: LandingPage) => pageMetadata({ title: page.title, description: page.description, path: page.path, ownImage: true });
