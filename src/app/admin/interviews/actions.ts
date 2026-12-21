"use server";

import { redirect } from "next/navigation";
import { getCatalog } from "@/lib/catalogStore";
import { getCurrentUser } from "@/lib/dal";
import { interviewFeedbackEmail, interviewScheduledEmail } from "@/lib/emails";
import { emailBrand, sendMail } from "@/lib/mailer";
import { VERDICT_LABEL, trackHubPath } from "@/lib/roleTracks";
import { INTERVIEW_STATUSES, INTERVIEW_VERDICTS, findUserById, setMockInterview, type InterviewStatus, type InterviewVerdict, type MockInterview } from "@/lib/users";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").replace(/\r\n?/g, "\n").trim();

const fmtWhen = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" });

/** The team schedules, completes (with a scorecard) or cancels a learner's live mock interview. */
export async function saveInterviewAction(fd: FormData) {
  const me = await getCurrentUser();
  if (!me?.isAdmin) throw new Error("Not authorized");
  const userId = str(fd, "userId");
  const programId = str(fd, "programId");
  const page = `/admin/interviews/${userId}/${programId}`;
  const back = (error?: string): never => redirect(`${page}${error ? `?error=${encodeURIComponent(error)}` : "?saved=1"}`);

  const [user, { programs }] = await Promise.all([findUserById(userId), getCatalog()]);
  const program = programs.find((p) => p.id === programId);
  const prev = user?.mockInterviews?.[programId];
  if (!user || !program?.track || !prev) redirect("/admin/interviews");

  const status = str(fd, "status") as InterviewStatus;
  if (!INTERVIEW_STATUSES.includes(status)) back("Choose a status.");
  // <input type="datetime-local"> has no zone; our team enters India time.
  const local = str(fd, "scheduledAt");
  const scheduledAt = local ? new Date(`${local}:00+05:30`).toISOString() : undefined;
  if (local && Number.isNaN(Date.parse(scheduledAt!))) back("Enter a valid date and time.");
  const meetingLink = str(fd, "meetingLink") || undefined;
  if (meetingLink && !/^https:\/\/\S+$/.test(meetingLink)) back("The video link must start with https://");
  const interviewer = str(fd, "interviewer").slice(0, 80) || undefined;
  if (status === "scheduled" && !scheduledAt) back("Set the date and time before marking it scheduled.");

  const rubric = program.track.interview.rubric;
  const scores = rubric.map((r, i) => ({ skill: r.skill, score: Number(fd.get(`score${i}`)) })).filter((s) => s.score >= 1 && s.score <= 5);
  const verdict = (str(fd, "verdict") || undefined) as InterviewVerdict | undefined;
  const feedback = str(fd, "feedback").slice(0, 3000) || undefined;
  if (verdict && !INTERVIEW_VERDICTS.includes(verdict)) back("Choose an overall verdict.");
  if (status === "completed" && (scores.length < rubric.length || !verdict || !feedback)) back("Score every skill, choose a verdict and write feedback before marking it completed.");

  const now = new Date().toISOString();
  const next: MockInterview = {
    ...prev,
    status,
    scheduledAt,
    meetingLink,
    interviewer,
    scores: scores.length ? scores : undefined,
    verdict,
    feedback,
    completedAt: status === "completed" ? (prev.status === "completed" ? prev.completedAt : now) : undefined,
    updatedAt: now,
  };
  await setMockInterview(userId, programId, next);

  // Tell the learner when a time is first set or changed, and when feedback is first published.
  try {
    const brand = await emailBrand();
    const role = program.track.role;
    const hub = trackHubPath(programId);
    if (brand && status === "scheduled" && (prev.status !== "scheduled" || prev.scheduledAt !== scheduledAt || prev.meetingLink !== meetingLink)) {
      await sendMail({ to: user.email, ...interviewScheduledEmail(user.firstName, brand, { role, when: fmtWhen(scheduledAt!), link: meetingLink, interviewer, hub }) });
    }
    if (brand && status === "completed" && prev.status !== "completed") {
      await sendMail({ to: user.email, ...interviewFeedbackEmail(user.firstName, brand, { role, verdict: VERDICT_LABEL[verdict!], hub }) });
    }
  } catch (e) {
    console.error("[interviews] learner email failed", e);
  }
  back();
}
