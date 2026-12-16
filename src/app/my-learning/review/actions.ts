"use server";

import { revalidatePath } from "next/cache";
import { accountTypeOf, isMinor } from "@/lib/accounts";
import { getCurrentUser } from "@/lib/dal";
import { hit } from "@/lib/rateLimit";
import { REVIEW_LIMITS, saveReview } from "@/lib/reviews";
import { saveUpload } from "@/lib/uploads";
import { MAX_PHOTO_BYTES, MAX_PHOTO_LABEL } from "@/lib/uploadLimits";
import { findUserById } from "@/lib/users";

export type ReviewFormState = { ok?: boolean; error?: string; fieldErrors?: Record<string, string> };

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").replace(/\r\n?/g, "\n").trim();

export async function submitReviewAction(_prev: ReviewFormState, fd: FormData): Promise<ReviewFormState> {
  const me = await getCurrentUser();
  if (!me) return { error: "Please log in again to send your review." };
  if (!hit(`review:${me.id}`, 10, 60 * 60 * 1000).ok) return { error: "Too many attempts. Please try again in an hour." };

  const user = await findUserById(me.id);
  const credentialId = str(fd, "credentialId");
  const cert = user?.certificates.find((c) => c.credentialId === credentialId);
  if (!user || !cert) return { error: "We couldn’t find that certificate on your account." };

  const minor = accountTypeOf(user) !== "teacher" && !!user.student && isMinor(user.student.dob);
  const rating = Number(str(fd, "rating"));
  const text = str(fd, "text");
  const roleLine = str(fd, "roleLine");
  const place = minor ? "" : str(fd, "place");
  const fullName = !minor && fd.get("fullName") === "on";

  const e: Record<string, string> = {};
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) e.rating = "Choose a star rating.";
  const { min, max } = REVIEW_LIMITS.text;
  if (text.length < min) e.text = `Please write at least ${min} characters, so others know what helped you.`;
  else if (text.length > max) e.text = `Please keep it under ${max} characters.`;
  if (roleLine.length < REVIEW_LIMITS.roleLine.min || roleLine.length > REVIEW_LIMITS.roleLine.max) e.roleLine = "Tell us what you do, e.g. “Maths teacher”.";
  if (place.length > REVIEW_LIMITS.place) e.place = `Please keep this under ${REVIEW_LIMITS.place} characters.`;
  if (fd.get("consent") !== "on") e.consent = "Please tick this box so we can show your review.";

  // Photo: a new file replaces the old one, "remove" drops it, otherwise the current one is kept.
  let photo: Parameters<typeof saveReview>[0]["photo"];
  const file = fd.get("photo");
  if (!minor && file instanceof File && file.size > 0) {
    if (!Object.keys(e).length) {
      const up = await saveUpload(user.id, "review", file, ["jpg", "png"], "photo", { bytes: MAX_PHOTO_BYTES, label: MAX_PHOTO_LABEL });
      if ("error" in up) e.photo = up.error;
      else photo = up.file;
    }
  } else if (minor || fd.get("removePhoto") === "on") {
    photo = null;
  }
  if (Object.keys(e).length) return { error: "Please check the highlighted fields.", fieldErrors: e };

  const first = user.firstName.trim();
  const last = user.lastName.trim();
  await saveReview({
    userId: user.id,
    credentialId,
    programId: cert.programId,
    programTitle: cert.programTitle,
    rating,
    text,
    roleLine,
    ...(place ? { place } : {}),
    displayName: minor || !last ? first : fullName ? `${first} ${last}` : `${first} ${last[0].toUpperCase()}.`,
    minor,
    consentAt: new Date().toISOString(),
    photo,
  });
  revalidatePath("/my-learning/certificates");
  return { ok: true };
}
