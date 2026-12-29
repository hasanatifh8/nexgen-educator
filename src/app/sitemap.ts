import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { openJobs } from "@/lib/careers";
import { getPublicCatalog } from "@/lib/catalogStore";
import { PROMPT_COLLECTIONS } from "@/lib/freePrompts";
import { SITE_URL } from "@/lib/organization";

/** Public pages plus every course on offer — rebuilt per request so new and disabled courses show up at once. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const { courses } = await getPublicCatalog();
  const page = (path: string, priority: number, changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"]) => ({ url: `${SITE_URL}${path}`, priority, changeFrequency });
  return [
    page("/", 1, "weekly"),
    page("/teachers", 0.95, "weekly"),
    page("/students", 0.95, "weekly"),
    page("/brainmap", 0.9, "weekly"),
    page("/engineering", 0.9, "weekly"),
    page("/role-ready", 0.9, "weekly"),
    page("/courses", 0.9, "weekly"),
    page("/find-my-course", 0.85, "monthly"),
    page("/prompts", 0.85, "weekly"),
    ...PROMPT_COLLECTIONS.map((c) => page(`/prompts/${c.slug}`, 0.8, "monthly")),
    page("/free-ai-learning", 0.7, "monthly"),
    ...courses.map((c) => page(`/courses/${c.id}`, c.launch ? 0.6 : 0.8, "weekly")),
    page("/about", 0.6, "monthly"),
    page("/support", 0.6, "monthly"),
    page("/careers", 0.7, "weekly"),
    ...openJobs().map((j) => page(`/careers/${j.id}`, 0.6, "weekly")),
    page("/verify", 0.5, "yearly"),
    page("/register", 0.5, "yearly"),
    page("/privacy", 0.3, "yearly"),
    page("/terms", 0.3, "yearly"),
    page("/accessibility", 0.2, "yearly"),
  ];
}
