import { audienceOf, type Catalog } from "@/lib/catalog";
import { BRAINMAP_COURSE_ID, BRAINMAP_PATH, BRAINMAP_QUESTIONS } from "@/lib/brainmap/config";
import { getCatalog } from "@/lib/catalogStore";
import { ORG, SITE_URL, absoluteUrl } from "@/lib/organization";
import { pngRatio, type PosterCourse, type PosterRenderData } from "@/lib/posters/render";
import { getPosterLogo } from "@/lib/posters/store";
import type { PosterInput } from "@/lib/posters/types";
import { toProductCard } from "@/lib/productCard";
import { getPromoCode } from "@/lib/promo";

/** Courses a poster can show: everything on sale except the hidden orientation. */
export function posterCourseOptions({ courses, programs }: Catalog) {
  const orientation = new Set(programs.filter((p) => p.orientation).map((p) => p.id));
  return courses
    .filter((c) => !c.disabled && !orientation.has(c.programId))
    .map((c) => ({ id: c.id, title: c.title, price: c.price, platformFee: c.platformFee, audience: audienceOf(c.category) }));
}
export type PosterCourseOption = ReturnType<typeof posterCourseOptions>[number];

/** The number people call with questions about a poster. */
export const DEFAULT_POSTER_PHONE = ORG.phone.label.replace(/^\+91\s*/, "");

/** New posters start with the school courses, the usual partner offer. */
export const defaultPosterCourses = (options: PosterCourseOption[]) => options.filter((c) => c.audience === "school").slice(0, 2).map((c) => c.id);

/** Everything the renderer needs: the chosen courses' card data, QR links and the partner logo. */
export async function posterRenderData(input: PosterInput): Promise<PosterRenderData> {
  const { courses, programs } = await getCatalog();
  const list: PosterCourse[] = input.courseIds.flatMap((id) => {
    const c = courses.find((x) => x.id === id);
    if (!c) return [];
    const card = toProductCard(c, programs.find((p) => p.id === c.programId));
    return [{ id: c.id, name: card.name, grade: card.grade, level: card.level, certificate: card.certificate, blurb: card.blurb, ...(c.id === BRAINMAP_COURSE_ID ? { lessons: 0, questions: BRAINMAP_QUESTIONS } : { lessons: card.lessons, questions: card.questions }), hours: card.hours, price: card.price, platformFee: c.platformFee, link: absoluteUrl(c.id === BRAINMAP_COURSE_ID ? BRAINMAP_PATH : `/courses/${c.id}`) }];
  });
  const png = input.logoKey ? await getPosterLogo(input.logoKey) : null;
  return {
    input,
    courses: list,
    ...(png ? { partnerLogo: { src: `data:image/png;base64,${png.toString("base64")}`, ratio: pngRatio(png) } } : {}),
    site: SITE_URL.replace(/^https?:\/\//, ""),
  };
}

export type CodeStatus = { tone: "ok" | "warn" | "missing"; text: string };

/** Whether the code printed on the poster will actually work at checkout for every course on it. */
export async function posterCodeStatus(code: string, percent: number, courseIds: string[], titles: Map<string, string>): Promise<CodeStatus | null> {
  if (!code) return null;
  const promo = await getPromoCode(code);
  if (!promo) return { tone: "missing", text: `The code ${code} doesn’t exist yet, so students can’t use it.` };
  const today = new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
  const problems: string[] = [];
  if (!promo.active) problems.push("it is switched off");
  if (promo.expiresOn && promo.expiresOn < today) problems.push(`it expired on ${promo.expiresOn}`);
  if (promo.maxUses && promo.uses >= promo.maxUses) problems.push("it has reached its maximum uses");
  if (promo.percent !== percent) problems.push(`it gives ${promo.percent}% off, not ${percent}%`);
  const missing = promo.courseIds?.length ? courseIds.filter((id) => !promo.courseIds!.includes(id)) : [];
  if (missing.length) problems.push(`it doesn’t work for ${missing.map((id) => titles.get(id) ?? id).join(" and ")}`);
  return problems.length
    ? { tone: "warn", text: `Check the code ${code} in Promo codes: ${problems.join("; ")}.` }
    : { tone: "ok", text: `${code} works: ${promo.percent}% off${promo.courseIds?.length ? " these courses" : " every paid course"}, used ${promo.uses} time${promo.uses === 1 ? "" : "s"} so far.` };
}
