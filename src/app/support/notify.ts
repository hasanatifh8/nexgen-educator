import { supportReplyEmail, supportTeamAlertEmail, supportTicketReceivedEmail } from "@/lib/emails";
import { emailBrand, sendMail } from "@/lib/mailer";
import { getSettings } from "@/lib/settings";
import { SUPPORT_TOPICS, newTicketToken, ticketPath, type SupportTicket } from "@/lib/support";

/** Who hears about new tickets: the support inbox from settings, else the power admins. */
async function teamInbox() {
  const { supportEmail } = await getSettings();
  if (supportEmail) return [supportEmail];
  return (process.env.ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
}

const firstName = (t: SupportTicket) => t.name.split(" ")[0] || "there";

/** Emails are best-effort: the ticket is saved whatever happens here. */
export async function notifyTicketRaised(t: SupportTicket, token: string) {
  try {
    const brand = await emailBrand();
    if (!brand) return;
    const topic = SUPPORT_TOPICS[t.topic].label;
    const first = t.messages[0];
    await Promise.all([
      sendMail({ to: t.email, ...supportTicketReceivedEmail(firstName(t), brand, { number: t.number, topic, link: `${brand.base}${ticketPath(t, token)}`, message: first.text }) }),
      teamInbox().then((to) =>
        to.length
          ? sendMail({
              to,
              replyTo: t.email,
              ...supportTeamAlertEmail(brand, {
                number: t.number, topic, name: t.name, email: t.email, phone: t.phone, course: t.courseTitle, reference: t.reference,
                message: first.text, adminLink: `${brand.base}/admin/support/${t.id}`, isReply: false, phoneMatched: t.phoneMatched,
              }),
            })
          : null,
      ),
    ]);
  } catch (e) {
    console.error("[support] new-ticket emails failed", e);
  }
}

export async function notifyLearnerReplied(t: SupportTicket, text: string) {
  try {
    const [brand, to] = await Promise.all([emailBrand(), teamInbox()]);
    if (!brand || !to.length) return;
    await sendMail({
      to,
      replyTo: t.email,
      ...supportTeamAlertEmail(brand, {
        number: t.number, topic: SUPPORT_TOPICS[t.topic].label, name: t.name, email: t.email, phone: t.phone, course: t.courseTitle, reference: t.reference,
        message: text, adminLink: `${brand.base}/admin/support/${t.id}`, isReply: true, phoneMatched: t.phoneMatched,
      }),
    });
  } catch (e) {
    console.error("[support] learner-reply alert failed", e);
  }
}

/** Returns whether the learner was emailed. */
export async function notifyTeamReplied(t: SupportTicket, reply: string) {
  try {
    const brand = await emailBrand();
    const token = brand ? await newTicketToken(t.id) : null;
    if (!brand || !token) return false;
    const r = await sendMail({
      to: t.email,
      ...supportReplyEmail(firstName(t), brand, { number: t.number, topic: SUPPORT_TOPICS[t.topic].label, link: `${brand.base}${ticketPath(t, token)}`, reply, resolved: t.status === "resolved" }),
    });
    return r.ok && r.sent;
  } catch (e) {
    console.error("[support] reply email failed", e);
    return false;
  }
}
