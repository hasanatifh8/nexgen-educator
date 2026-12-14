"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/dal";
import { addTicketMessage, getTicket, setTicketStatus, SUPPORT_LIMITS, type SupportStatus } from "@/lib/support";
import { notifyTeamReplied } from "../../support/notify";

export type AdminReplyState = { ok?: boolean; error?: string; notice?: string };

const STATUSES: SupportStatus[] = ["open", "answered", "resolved"];

/** Our reply to a learner: saved on the ticket and emailed to them with a link to answer back. */
export async function adminReplyAction(ticketId: string, _prev: AdminReplyState, fd: FormData): Promise<AdminReplyState> {
  const me = await getCurrentUser();
  if (!me?.isAdmin) return { error: "Only admins can reply." };
  const text = String(fd.get("message") ?? "").trim();
  const resolve = fd.get("resolve") === "on";
  if (text.length < 2) return { error: "Type your reply first." };
  if (text.length > SUPPORT_LIMITS.message) return { error: `Keep it under ${SUPPORT_LIMITS.message} characters.` };
  if (!(await getTicket(ticketId))) return { error: "This request no longer exists." };

  const t = await addTicketMessage(ticketId, { from: "team", text, at: new Date().toISOString(), by: me.firstName || me.email }, resolve ? "resolved" : "answered");
  if (!t) return { error: "Couldn’t save the reply. Please try again." };
  const emailed = await notifyTeamReplied(t, text);
  revalidatePath("/admin/support");
  return {
    ok: true,
    notice: emailed
      ? `Reply sent to ${t.email}${resolve ? " and the request is marked resolved" : ""}.`
      : `Reply saved${resolve ? " and marked resolved" : ""}, but the email could not be sent (check email settings). The learner will see it on their request page.`,
  };
}

export async function setSupportStatusAction(fd: FormData) {
  const me = await getCurrentUser();
  if (!me?.isAdmin) return;
  const id = String(fd.get("id") ?? "");
  const status = String(fd.get("status") ?? "") as SupportStatus;
  if (!STATUSES.includes(status)) return;
  await setTicketStatus(id, status);
  revalidatePath("/admin/support");
  revalidatePath(`/admin/support/${id}`);
}
