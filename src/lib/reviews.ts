import { randomUUID } from "node:crypto";
import { getJson, setJson, withLock } from "./store";
import { deleteUpload } from "./uploads";
import { listUsers, type StoredFile } from "./users";

/**
 * Learner reviews, one per earned certificate. Stored as one document (Postgres in production,
 * data/reviews.json locally — see ./store).
 *
 * Only real learners can write one: the review is tied to a credential they hold. Every review starts
 * as "pending" and is only shown on the site after an admin publishes it; admins can unpublish or delete
 * at any time. Editing a review sends it back to "pending".
 *
 * Under-18 learners are shown by first name only, with no photo and no school (DPDP Act, 2023).
 */
const KEY = "reviews";

import type { ReviewStatus } from "./reviewOptions";

export { REVIEW_LIMITS, REVIEW_STATUSES, type ReviewStatus } from "./reviewOptions";

export type Review = {
  id: string;
  userId: string;
  credentialId: string;
  programId: string;
  programTitle: string;
  /** 1–5 */
  rating: number;
  text: string;
  /** As shown publicly, e.g. “Priya S.” or “Priya Sharma”; first name only for under-18s. */
  displayName: string;
  /** e.g. “Maths teacher” or “Class 9 student”. */
  roleLine: string;
  /** School, college or city, as the learner typed it. Never set for under-18s. */
  place?: string;
  /** Optional photo (stored privately; served publicly only once the review is published). */
  photo?: StoredFile;
  minor: boolean;
  /** The learner ticked the box allowing the review, name and photo on the website. */
  consentAt: string;
  status: ReviewStatus;
  createdAt: string;
  updatedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
};

async function readAll(): Promise<Review[]> {
  return (await getJson<Review[]>(KEY)) ?? [];
}

const newestFirst = (a: Review, b: Review) => b.updatedAt.localeCompare(a.updatedAt);

export async function listReviews() {
  return (await readAll()).sort(newestFirst);
}

export async function getReview(id: string) {
  return (await readAll()).find((r) => r.id === id) ?? null;
}

export async function reviewsByUser(userId: string) {
  return (await readAll()).filter((r) => r.userId === userId);
}

/** Published reviews whose certificate still exists (a revoked certificate takes its review off the site). */
export async function publishedReviews(limit = 6) {
  const [all, users] = await Promise.all([readAll(), listUsers()]);
  const held = new Set(users.flatMap((u) => u.certificates.map((c) => `${u.id}:${c.credentialId}`)));
  return all
    .filter((r) => r.status === "published" && held.has(`${r.userId}:${r.credentialId}`))
    .sort((a, b) => (b.reviewedAt ?? b.updatedAt).localeCompare(a.reviewedAt ?? a.updatedAt))
    .slice(0, limit);
}

export type ReviewInput = Omit<Review, "id" | "status" | "createdAt" | "updatedAt" | "reviewedAt" | "reviewedBy" | "photo"> & {
  /** undefined keeps the current photo; null removes it; a file replaces it. */
  photo?: StoredFile | null;
};

/** Create or replace the learner's review for one certificate. Any change goes back to the admin queue. */
export async function saveReview(input: ReviewInput) {
  const { stale, review } = await withLock(KEY, async () => {
    const list = await readAll();
    const now = new Date().toISOString();
    const existing = list.find((r) => r.userId === input.userId && r.credentialId === input.credentialId);
    const { photo, ...fields } = input;
    const nextPhoto = photo === undefined ? existing?.photo : (photo ?? undefined);
    const stale = existing?.photo && existing.photo.stored !== nextPhoto?.stored ? existing.photo : undefined;
    const review: Review = {
      ...fields,
      id: existing?.id ?? randomUUID(),
      ...(nextPhoto && !input.minor ? { photo: nextPhoto } : {}),
      status: "pending",
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };
    await setJson(KEY, [...list.filter((r) => r.id !== review.id), review]);
    return { stale, review };
  });
  await deleteUpload(input.userId, stale);
  return review;
}

export async function setReviewStatus(id: string, status: ReviewStatus, by: string) {
  return withLock(KEY, async () => {
    const list = await readAll();
    const r = list.find((x) => x.id === id);
    if (!r) return null;
    r.status = status;
    r.reviewedAt = new Date().toISOString();
    r.reviewedBy = by;
    await setJson(KEY, list);
    return r;
  });
}

/** Keep the words, drop the picture (e.g. a photo that isn't of the learner). */
export async function removeReviewPhoto(id: string) {
  const r = await withLock(KEY, async () => {
    const list = await readAll();
    const found = list.find((x) => x.id === id);
    if (!found?.photo) return null;
    const photo = found.photo;
    delete found.photo;
    await setJson(KEY, list);
    return { userId: found.userId, photo };
  });
  if (r) await deleteUpload(r.userId, r.photo);
}

export async function deleteReview(id: string) {
  const removed = await withLock(KEY, async () => {
    const list = await readAll();
    const found = list.find((x) => x.id === id);
    if (!found) return null;
    await setJson(KEY, list.filter((x) => x.id !== id));
    return found;
  });
  if (removed) await deleteUpload(removed.userId, removed.photo);
  return removed;
}
