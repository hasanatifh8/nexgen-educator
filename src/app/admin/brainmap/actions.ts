"use server";

import { redirect } from "next/navigation";
import { resetAttempt } from "@/lib/brainmap/store";
import { getCurrentUser } from "@/lib/dal";

/** Gives a student a fresh attempt, e.g. after a power cut. Removes the old result and certificate. */
export async function resetBrainMapAction(fd: FormData) {
  if (!(await getCurrentUser())?.isAdmin) throw new Error("Not authorized");
  await resetAttempt(String(fd.get("id") ?? ""));
  redirect("/admin/brainmap?reset=1");
}
