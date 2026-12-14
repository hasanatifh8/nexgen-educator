"use server";

import { getCourse } from "@/lib/catalogStore";
import { getCurrentUser } from "@/lib/dal";
import { maskEmail } from "@/lib/mailer";
import { clientIp, hit } from "@/lib/rateLimit";
import {
  SUPPORT_LIMITS, addTicketMessage, createTicket, getTicket, getTicketWithToken, isSupportTopic, recentTicketCount, ticketPath, type SupportMessage,
} from "@/lib/support";
import { saveUpload } from "@/lib/uploads";
import { MAX_UPLOAD_BYTES, MAX_UPLOAD_LABEL } from "@/lib/uploadLimits";
import type { StoredFile, StoredUser } from "@/lib/users";
import { findUserByEmail } from "@/lib/users";
import { MOBILE_ERROR, emailError, normalizeMobile } from "@/lib/validation";
import { notifyLearnerReplied, notifyTicketRaised } from "./notify";

export type RaiseTicketState = {
  ok?: boolean;
  error?: string;
  fieldErrors?: Partial<Record<"email" | "phone" | "topic" | "message" | "files", string>>;
  number?: string;
  link?: string;
  emailedTo?: string;
};

const str = (fd: FormData, k: string, max: number) => String(fd.get(k) ?? "").trim().slice(0, max);

/** Every number on the account: the learner's own, a student's, and a student's parent. */
const phonesOf = (u: StoredUser) =>
  [u.profile?.phone, u.student?.phone, u.guardian?.phone].map((p) => normalizeMobile(String(p ?? ""))).filter((p): p is string => !!p);

async function saveFiles(userId: string, fd: FormData): Promise<{ files: StoredFile[] } | { error: string }> {
  const picked = fd.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  if (picked.length > SUPPORT_LIMITS.files) return { error: `Attach up to ${SUPPORT_LIMITS.files} files.` };
  const files: StoredFile[] = [];
  for (const f of picked) {
    const r = await saveUpload(userId, "support", f, ["jpg", "png", "pdf"], "screenshot", { bytes: MAX_UPLOAD_BYTES, label: MAX_UPLOAD_LABEL });
    if ("error" in r) return { error: `${r.error.replace(/^Screenshot/, "Each file")} Photos and screenshots (JPG or PNG) or a PDF work.` };
    files.push(r.file);
  }
  return { files };
}

const NO_MATCH = "We couldn’t find an account with this email and mobile number. Please use the email and mobile number you registered with.";

export async function raiseTicketAction(_prev: RaiseTicketState, fd: FormData): Promise<RaiseTicketState> {
  if (str(fd, "website", 200)) return { ok: true, number: "NGE-0000", link: "/support" }; // honeypot

  const email = str(fd, "email", 255).toLowerCase();
  const phone = normalizeMobile(str(fd, "phone", 30));
  const topic = str(fd, "topic", 20);
  const message = str(fd, "message", SUPPORT_LIMITS.message + 1);
  const reference = str(fd, "reference", SUPPORT_LIMITS.reference).replace(/[^\w\-./ ]/g, "");
  const courseId = str(fd, "courseId", 80);

  const e: RaiseTicketState["fieldErrors"] = {};
  const emailErr = emailError(email);
  if (emailErr) e.email = emailErr;
  if (!phone) e.phone = MOBILE_ERROR;
  if (!isSupportTopic(topic)) e.topic = "Choose what you need help with.";
  if (message.length < 10) e.message = "Please tell us a little more (at least a sentence), so we can help in one reply.";
  else if (message.length > SUPPORT_LIMITS.message) e.message = `Please keep it under ${SUPPORT_LIMITS.message} characters.`;
  if (Object.keys(e).length) return { error: "Please check the highlighted fields.", fieldErrors: e };

  if (!hit(`support:${await clientIp()}`, 10, 60 * 60_000).ok) return { error: "Too many requests from this network. Please wait a little, or call us instead." };
  if (!hit(`support-email:${email}`, 8, 60 * 60_000).ok) return { error: "Too many attempts for this email. Please wait a little, or call us instead." };

  const user = await findUserByEmail(email);
  const phones = user ? phonesOf(user) : [];
  // The phone must be one on the account. Accounts with no phone saved yet are matched by email alone.
  if (!user || (phones.length > 0 && !phones.includes(phone!))) {
    return { error: NO_MATCH, fieldErrors: { email: " ", phone: " " } };
  }
  if ((await recentTicketCount(user.id)) >= 6) {
    return { error: "You’ve already raised several requests today. We’re on them — please reply on an existing request instead, or call us." };
  }

  const saved = await saveFiles(user.id, fd);
  if ("error" in saved) return { error: saved.error, fieldErrors: { files: saved.error } };
  const course = courseId ? await getCourse(courseId) : undefined;

  const { ticket, token } = await createTicket({
    userId: user.id,
    name: `${user.firstName} ${user.lastName}`.trim(),
    email: user.email,
    phone: phone!,
    phoneMatched: phones.length > 0,
    topic: topic as Parameters<typeof createTicket>[0]["topic"],
    ...(course ? { courseId: course.id, courseTitle: course.title } : {}),
    ...(reference ? { reference } : {}),
    message: { from: "learner", text: message, at: new Date().toISOString(), ...(saved.files.length ? { files: saved.files } : {}) },
  });
  await notifyTicketRaised(ticket, token);
  return { ok: true, number: ticket.number, link: ticketPath(ticket, token), emailedTo: maskEmail(user.email) };
}

export type ReplyState = { ok?: boolean; error?: string };

/** The learner adds to their ticket: from the private link (token) or while logged in as its owner. */
export async function learnerReplyAction(ticketId: string, token: string, _prev: ReplyState, fd: FormData): Promise<ReplyState> {
  const [byToken, me] = await Promise.all([getTicketWithToken(ticketId, token), getCurrentUser()]);
  const ticket = byToken ?? (me ? await getTicket(ticketId) : undefined);
  if (!ticket || (!byToken && ticket.userId !== me?.id)) return { error: "This link has expired. Please open the latest email from us, or raise a new request." };

  const text = str(fd, "message", SUPPORT_LIMITS.message + 1);
  if (text.length < 2) return { error: "Type your message first." };
  if (text.length > SUPPORT_LIMITS.message) return { error: `Please keep it under ${SUPPORT_LIMITS.message} characters.` };
  if (!hit(`support-reply:${ticket.id}`, 20, 60 * 60_000).ok) return { error: "Too many messages. Please wait a little — we’ve got your earlier ones." };

  const saved = await saveFiles(ticket.userId, fd);
  if ("error" in saved) return { error: saved.error };
  const msg: SupportMessage = { from: "learner", text, at: new Date().toISOString(), ...(saved.files.length ? { files: saved.files } : {}) };
  const updated = await addTicketMessage(ticket.id, msg);
  if (!updated) return { error: "We couldn’t save your message. Please try again." };
  await notifyLearnerReplied(updated, text);
  return { ok: true };
}
