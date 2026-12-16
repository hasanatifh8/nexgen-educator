"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/dal";
import { REVIEW_STATUSES, deleteReview, removeReviewPhoto, setReviewStatus, type ReviewStatus } from "@/lib/reviews";

async function assertAdmin() {
  const user = await getCurrentUser();
  if (!user?.isAdmin) throw new Error("Not authorized");
  return user;
}

/** Only ever send the admin back to the reviews list, whatever the form says. */
const backTo = (fd: FormData) => {
  const back = String(fd.get("back") ?? "");
  return back.startsWith("/admin/reviews") ? back : "/admin/reviews";
};

const done = (fd: FormData, flash: string) => {
  revalidatePath("/");
  revalidatePath("/admin/reviews");
  const url = new URL(backTo(fd), "http://x");
  url.searchParams.set("done", flash);
  redirect(`${url.pathname}${url.search}`);
};

export async function setReviewStatusAction(fd: FormData) {
  const me = await assertAdmin();
  const status = String(fd.get("status")) as ReviewStatus;
  if (!REVIEW_STATUSES.includes(status) || status === "pending") throw new Error("Bad status");
  await setReviewStatus(String(fd.get("id")), status, me.email);
  done(fd, status === "published" ? "published" : "unpublished");
}

export async function removeReviewPhotoAction(fd: FormData) {
  await assertAdmin();
  await removeReviewPhoto(String(fd.get("id")));
  done(fd, "photo-removed");
}

export async function deleteReviewAction(fd: FormData) {
  await assertAdmin();
  await deleteReview(String(fd.get("id")));
  done(fd, "deleted");
}
