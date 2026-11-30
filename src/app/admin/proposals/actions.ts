"use server";

import { redirect } from "next/navigation";
import { getCatalog } from "@/lib/catalogStore";
import { getCurrentUser } from "@/lib/dal";
import { proposalPrograms } from "@/lib/proposal/data";
import { proposalEmailHtml } from "@/lib/emails";
import { sendMail } from "@/lib/mailer";
import { cleanProposal, parseEmailList, proposalFileName, validateProposal, type ProposalEmail, type ProposalErrors, type ProposalInput } from "@/lib/proposal/types";
import { deleteProposal, getProposal, markProposalDownloaded, recordProposalEmail, saveProposal } from "@/lib/proposals";
import { getSettings } from "@/lib/settings";

async function assertAdmin() {
  const user = await getCurrentUser();
  if (!user?.isAdmin) throw new Error("Not authorized");
  return user;
}

export type SaveProposalResult = { ok: true; id: string; ref: string } | { ok: false; error: string; fieldErrors?: ProposalErrors };

/** Creates (id = null) or updates a proposal. Called directly from the editor with the form values. */
export async function saveProposalAction(id: string | null, raw: ProposalInput): Promise<SaveProposalResult> {
  await assertAdmin();
  const known = proposalPrograms(await getCatalog()).map((p) => p.id);
  const input = cleanProposal(raw ?? {}, known);
  const fieldErrors = validateProposal(input);
  if (Object.keys(fieldErrors).length) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors };
  const saved = await saveProposal(input, id ?? undefined);
  if (!saved) return { ok: false, error: "This proposal was deleted. Reload the page to start a new one." };
  return { ok: true, id: saved.id, ref: saved.ref };
}

export async function markProposalDownloadedAction(id: string) {
  await assertAdmin();
  await markProposalDownloaded(String(id));
}

export async function deleteProposalAction(fd: FormData) {
  await assertAdmin();
  await deleteProposal(String(fd.get("id") ?? ""));
  redirect("/admin/proposals?deleted=1");
}

export type EmailProposalResult = { ok: true; sent: boolean; entry?: ProposalEmail } | { ok: false; error: string };

const MAX_PDF_BYTES = 4 * 1024 * 1024; // Vercel caps request bodies at 4.5 MB

/**
 * Emails a saved proposal with its PDF attached. The PDF is built in the browser by the same code as
 * “Download PDF”, so the attachment matches the preview exactly.
 */
export async function emailProposalAction(fd: FormData): Promise<EmailProposalResult> {
  const admin = await assertAdmin();
  const proposal = await getProposal(String(fd.get("id") ?? ""));
  if (!proposal) return { ok: false, error: "This proposal no longer exists. Reload the page." };

  const to = parseEmailList(String(fd.get("to") ?? ""));
  const cc = parseEmailList(String(fd.get("cc") ?? ""));
  if (!to?.length) return { ok: false, error: "Enter at least one valid email address in To (up to 5, separated by commas)." };
  if (!cc) return { ok: false, error: "Check the CC addresses (up to 5, separated by commas)." };
  const subject = String(fd.get("subject") ?? "").replace(/\s+/g, " ").trim().slice(0, 200);
  const message = String(fd.get("message") ?? "").replace(/\r/g, "").trim().slice(0, 5000);
  if (subject.length < 3) return { ok: false, error: "Add a subject." };
  if (message.length < 10) return { ok: false, error: "Write a short message to go with the proposal." };

  const pdf = fd.get("pdf");
  if (!(pdf instanceof File) || pdf.size === 0) return { ok: false, error: "The PDF could not be attached. Try again." };
  if (pdf.size > MAX_PDF_BYTES) return { ok: false, error: "The PDF is too large to email (over 4 MB)." };
  const content = Buffer.from(await pdf.arrayBuffer());
  if (content.subarray(0, 5).toString("latin1") !== "%PDF-") return { ok: false, error: "The attachment isn’t a valid PDF." };

  const { supportEmail } = await getSettings();
  const result = await sendMail({
    to,
    cc,
    subject,
    text: message,
    html: proposalEmailHtml(message),
    // Replies reach whoever prepared the proposal.
    replyTo: proposal.preparedEmail || supportEmail || admin.email,
    attachments: [{ filename: proposalFileName(proposal), content }],
  });
  if (!result.ok) return result;
  if (!result.sent) return { ok: true, sent: false };

  const entry: ProposalEmail = { to, cc, subject, sentAt: new Date().toISOString(), sentBy: `${admin.firstName} ${admin.lastName}`.trim() };
  await recordProposalEmail(proposal.id, entry);
  return { ok: true, sent: true, entry };
}
