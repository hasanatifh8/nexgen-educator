"use server";

import { revalidatePath } from "next/cache";
import { getCatalog } from "@/lib/catalogStore";
import { getCurrentUser } from "@/lib/dal";
import { interviewRequestedEmail, interviewTeamAlertEmail } from "@/lib/emails";
import { emailBrand, sendMail } from "@/lib/mailer";
import { trackHubPath, trackProgress } from "@/lib/roleTracks";
import { getSettings } from "@/lib/settings";
import { findUserById, requestMockInterview } from "@/lib/users";

export type InterviewFormState = { error?: string; done?: boolean };

/** Who hears about new requests: the support inbox from settings, else the power admins. */
async function teamInbox() {
  const { supportEmail } = await getSettings();
  if (supportEmail) return [supportEmail];
  return (process.env.ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
}

/** The learner asks for a live mock interview. Open once mock exam 2 is passed; again only after a cancellation. */
export async function requestInterviewAction(_prev: InterviewFormState, fd: FormData): Promise<InterviewFormState> {
  const programId = String(fd.get("programId") ?? "");
  const session = await getCurrentUser();
  const user = session && (await findUserById(session.id));
  if (!session || !user) return { error: "Your session expired. Please log in again." };
  const { programs, courses } = await getCatalog();
  const program = programs.find((p) => p.id === programId);
  if (!program?.track) return { error: "This track no longer exists." };

  const progress = trackProgress({ ...user, isAdmin: session.isAdmin, profileComplete: session.profileComplete }, program, courses);
  if (!progress.finalPassed) return { error: "Pass mock exam 2 first. The live interview opens after it." };
  if (progress.interview && progress.interview.status !== "cancelled") return { error: "You already have a mock interview for this track." };

  const preferredTimes = [1, 2, 3].map((i) => String(fd.get(`time${i}`) ?? "").trim().slice(0, 80)).filter(Boolean);
  const phone = String(fd.get("phone") ?? "").replace(/[^\d+]/g, "").slice(0, 15);
  const note = String(fd.get("note") ?? "").trim().slice(0, 300) || undefined;
  if (preferredTimes.length < 2) return { error: "Suggest at least two times that suit you, so we can find a slot quickly." };
  if (phone.replace(/\D/g, "").length < 10) return { error: "Enter a 10-digit mobile number so our team can reach you." };

  await requestMockInterview(user.id, program.id, { preferredTimes, phone, note });
  revalidatePath(trackHubPath(program.id));

  // Emails are best-effort: the request is saved whatever happens here.
  try {
    const brand = await emailBrand();
    if (brand) {
      const role = program.track.role;
      const to = await teamInbox();
      await Promise.all([
        sendMail({ to: user.email, ...interviewRequestedEmail(user.firstName, brand, { role, hub: trackHubPath(program.id) }) }),
        to.length
          ? sendMail({
              to,
              replyTo: user.email,
              ...interviewTeamAlertEmail(brand, {
                name: `${user.firstName} ${user.lastName}`, email: user.email, phone, role, times: preferredTimes, note,
                adminLink: `${brand.base}/admin/interviews/${user.id}/${program.id}`,
              }),
            })
          : null,
      ]);
    }
  } catch (e) {
    console.error("[interviews] request emails failed", e);
  }
  return { done: true };
}
