"use server";

import { redirect } from "next/navigation";
import { getCatalog } from "@/lib/catalogStore";
import { getCurrentUser } from "@/lib/dal";
import { deletePoster, putPosterLogo, savePoster } from "@/lib/posters/store";
import { cleanPoster, validatePoster, type PosterErrors, type PosterInput } from "@/lib/posters/types";
import { createPromoCode } from "@/lib/promo";
import { posterCodeStatus, posterCourseOptions, type CodeStatus } from "./data";

async function assertAdmin() {
  const user = await getCurrentUser();
  if (!user?.isAdmin) throw new Error("Not authorized");
  return user;
}

export type SavePosterResult = { ok: true; id: string } | { ok: false; error: string; fieldErrors?: PosterErrors };

/** Creates (id = null) or updates a poster. */
export async function savePosterAction(id: string | null, raw: PosterInput): Promise<SavePosterResult> {
  await assertAdmin();
  const options = posterCourseOptions(await getCatalog());
  const input = cleanPoster(raw ?? {});
  const fieldErrors = validatePoster(input, options.map((c) => c.id));
  if (Object.keys(fieldErrors).length) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors };
  const saved = await savePoster(input, id ?? undefined);
  if (!saved) return { ok: false, error: "This poster was deleted. Reload the page to start a new one." };
  return { ok: true, id: saved.id };
}

export async function deletePosterAction(fd: FormData) {
  await assertAdmin();
  await deletePoster(String(fd.get("id") ?? ""));
  redirect("/admin/posters?deleted=1");
}

const MAX_LOGO_BYTES = 1024 * 1024;
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

/** Stores a partner logo. The browser converts any image to a PNG (max 1000 px) before sending it. */
export async function uploadPosterLogoAction(fd: FormData): Promise<{ ok: true; key: string } | { ok: false; error: string }> {
  await assertAdmin();
  const file = fd.get("logo");
  if (!(file instanceof File) || !file.size) return { ok: false, error: "Choose a logo image." };
  if (file.size > MAX_LOGO_BYTES) return { ok: false, error: "The logo is too large. Use an image under 1 MB." };
  const buf = Buffer.from(await file.arrayBuffer());
  if (!PNG_SIGNATURE.every((b, i) => buf[i] === b)) return { ok: false, error: "The logo couldn’t be read. Try a PNG or JPG image." };
  return { ok: true, key: await putPosterLogo(buf) };
}

/** Checks that the poster’s code exists and works for its courses. */
export async function posterCodeStatusAction(code: string, percent: number, courseIds: string[]): Promise<CodeStatus | null> {
  await assertAdmin();
  const input = cleanPoster({ promoCode: code, percent, courseIds });
  const titles = new Map(posterCourseOptions(await getCatalog()).map((c) => [c.id, c.title]));
  return posterCodeStatus(input.promoCode, input.percent, input.courseIds, titles);
}

/** Creates the poster’s promo code, limited to the courses on the poster. */
export async function createPosterCodeAction(raw: PosterInput): Promise<{ ok: true } | { ok: false; error: string }> {
  await assertAdmin();
  const input = cleanPoster(raw ?? {});
  const errors = validatePoster(input, posterCourseOptions(await getCatalog()).map((c) => c.id));
  if (!input.promoCode) return { ok: false, error: "Type a promo code first." };
  const first = errors.promoCode ?? errors.percent ?? errors.courseIds;
  if (first) return { ok: false, error: first };
  const err = await createPromoCode({ code: input.promoCode, percent: input.percent, courseIds: input.courseIds, note: `Poster: ${input.partnerName || "partner"}` });
  return err ? { ok: false, error: err } : { ok: true };
}
