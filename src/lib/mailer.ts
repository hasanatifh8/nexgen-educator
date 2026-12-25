import { headers } from "next/headers";
import type { Brand } from "./emails";
import { ORG, SITE_URL } from "./organization";
import { getSettings } from "./settings";

type Mail = {
  to: string | string[];
  subject: string;
  text: string;
  html: string;
  cc?: string[];
  /** Overrides the default reply-to (the support inbox). */
  replyTo?: string;
  attachments?: { filename: string; content: Buffer }[];
};

/** sent = false means it was only printed to the console (development without an email provider). */
export type MailResult = { ok: true; sent: boolean } | { ok: false; error: string };

/** “ra***@gmail.com” — enough to trace a delivery in the logs without printing full addresses. */
export const maskEmail = (email: string) => email.replace(/^(.{0,2})[^@]*(@.*)$/, "$1***$2");

/**
 * Sends via Resend when RESEND_API_KEY + EMAIL_FROM are set.
 * Otherwise, in development, prints the email to the server console.
 */
export async function sendMail(mail: Mail): Promise<MailResult> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;

  if (key && from) {
    // Never throws: a failed email must not undo the registration or admin action that triggered it.
    try {
      // Replies go to mail.replyTo, else the support inbox set in Admin → Site & certificate, never the sending address.
      const { supportEmail } = await getSettings();
      const replyTo = mail.replyTo || supportEmail || ORG.email;
      const to = Array.isArray(mail.to) ? mail.to : [mail.to];
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from,
          to,
          subject: mail.subject,
          text: mail.text,
          html: mail.html,
          ...(mail.cc?.length ? { cc: mail.cc } : {}),
          ...(replyTo ? { reply_to: replyTo } : {}),
          ...(mail.attachments?.length ? { attachments: mail.attachments.map((a) => ({ filename: a.filename, content: a.content.toString("base64") })) } : {}),
        }),
      });
      const who = to.map(maskEmail).join(", ");
      if (!res.ok) {
        const detail = await res.text();
        console.error(`[mailer] Resend failed (${res.status}) for ${who} “${mail.subject}”: ${detail}`);
        return { ok: false, error: `The email service refused the message (${res.status}).` };
      }
      console.info(`[mailer] Sent “${mail.subject}” to ${who} (Resend id ${((await res.json().catch(() => ({}))) as { id?: string }).id ?? "?"})`);
      return { ok: true, sent: true };
    } catch (e) {
      console.error("[mailer] Resend request failed:", e);
      return { ok: false, error: "Could not reach the email service." };
    }
  }

  if (process.env.NODE_ENV !== "production") {
    const files = mail.attachments?.length ? `\nAttachments: ${mail.attachments.map((a) => `${a.filename} (${Math.round(a.content.length / 1024)} KB)`).join(", ")}` : "";
    console.log(`\n──── 📧 Email (dev — not actually sent) ────\nTo: ${[mail.to].flat().join(", ")}${mail.cc?.length ? `\nCc: ${mail.cc.join(", ")}` : ""}\nSubject: ${mail.subject}${files}\n\n${mail.text}\n────────────────────────────────────────────\n`);
    return { ok: true, sent: false };
  }

  console.error("[mailer] No email provider configured (RESEND_API_KEY / EMAIL_FROM). Email not sent.");
  return { ok: false, error: "Email isn’t set up on the server (RESEND_API_KEY / EMAIL_FROM)." };
}

/**
 * Base URL for links in emails: the admin-configured site URL (Admin → Settings), then APP_URL.
 * Falls back to the request host only in development, since a spoofed Host header must never
 * end up in a production reset link.
 */
export async function appUrl() {
  const { siteUrl } = await getSettings();
  if (siteUrl) return siteUrl;
  // Never skip receipts and other emails just because Site URL was left empty in settings.
  if (process.env.NODE_ENV === "production") return SITE_URL;
  const h = await headers();
  return `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
}

/** Site address plus signature details for email templates, or null when no site URL is configured. */
export async function emailBrand(): Promise<Brand | null> {
  const base = await appUrl();
  if (!base) return null;
  const { organizationName, supportEmail, supportPhone } = await getSettings();
  // The signature shows the public contact details unless Site & certificate overrides them.
  return { base, organizationName, supportEmail: supportEmail || ORG.email, supportPhone: supportPhone || ORG.phone.label };
}
