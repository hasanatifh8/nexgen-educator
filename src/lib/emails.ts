import { onlinePaymentsEnabled } from "./paymentProvider";
/** Transactional email content. Every template returns the subject plus matching plain-text and HTML bodies. */

const BRAND = "NextGen Educator";

/** Who the email is from: site address (for the logo and links) and the support contacts for the signature. */
export type Brand = { base: string; organizationName: string; supportEmail: string; supportPhone: string };

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

type Email = { subject: string; text: string; html: string };

type Layout = {
  greeting: string;
  /** Plain-text paragraphs; escaped before going into the HTML. */
  paragraphs: string[];
  list?: { label: string; url: string }[];
  button?: { label: string; url: string };
  footnote?: string;
  /** Why this person got the email; defaults to having an account. */
  reason?: string;
};

const NAVY = "#0f2a4a";
const BLUE = "#0670ab";
const ORANGE = "#f97316";

function render(subject: string, brand: Brand, { greeting, paragraphs, list, button, footnote, reason }: Layout): Email {
  const org = brand.organizationName || BRAND;
  const site = brand.base.replace(/^https?:\/\//, "");
  const phoneHref = brand.supportPhone.replace(/[^\d+]/g, "");
  const contacts = [
    { label: site, href: brand.base },
    ...(brand.supportEmail ? [{ label: brand.supportEmail, href: `mailto:${brand.supportEmail}` }] : []),
    ...(brand.supportPhone ? [{ label: brand.supportPhone, href: `tel:${phoneHref}` }] : []),
  ];

  const text = [
    greeting,
    ...paragraphs,
    ...(list?.length ? [list.map((i) => `• ${i.label}: ${i.url}`).join("\n")] : []),
    ...(button ? [`${button.label}: ${button.url}`] : []),
    ...(footnote ? [footnote] : []),
    `Warm regards,\nThe ${org} Team\nTrain. Test. Certify.\n${contacts.map((c) => c.label).join("\n")}`,
  ].join("\n\n");

  const p = (s: string) => `<p style="margin:0 0 16px">${escapeHtml(s).replace(/\n/g, "<br>")}</p>`;
  // One contact per line so nothing wraps mid-number on a phone.
  const contactHtml = contacts
    .map((c) => `<a href="${escapeHtml(c.href)}" style="color:${BLUE};text-decoration:none;white-space:nowrap">${escapeHtml(c.label)}</a>`)
    .join("<br>");

  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(subject)}</title></head>
<body style="margin:0;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif;color:#0f172a">
<span style="display:none;max-height:0;overflow:hidden">${escapeHtml(paragraphs[0] ?? "")}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:32px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;background:#ffffff;border-radius:14px;overflow:hidden">
<tr><td style="background:${NAVY};padding:24px 32px">
  <a href="${escapeHtml(brand.base)}" style="text-decoration:none"><img src="${escapeHtml(brand.base)}/email/logo-on-dark.png" width="220" height="43" alt="${escapeHtml(org)}" style="display:block;border:0;width:220px;max-width:100%;height:auto;color:#ffffff;font-size:20px;font-weight:bold"></a>
</td></tr>
<tr><td style="height:4px;background:${ORANGE};font-size:0;line-height:0">&nbsp;</td></tr>
<tr><td style="padding:32px;font-size:15px;line-height:1.65">
${p(greeting)}
${paragraphs.map(p).join("\n")}
${list?.length ? `<ul style="margin:0 0 20px;padding-left:20px">${list.map((i) => `<li style="margin-bottom:8px"><a href="${escapeHtml(i.url)}" style="color:${BLUE};font-weight:bold">${escapeHtml(i.label)}</a></li>`).join("")}</ul>` : ""}
${button ? `<p style="margin:8px 0 24px"><a href="${escapeHtml(button.url)}" style="display:inline-block;background:${ORANGE};color:#ffffff;padding:13px 24px;border-radius:8px;text-decoration:none;font-weight:bold">${escapeHtml(button.label)}</a></p>` : ""}
${footnote ? `<p style="margin:0 0 16px;color:#64748b;font-size:13px">${escapeHtml(footnote)}</p>` : ""}
<p style="margin:24px 0 0">Warm regards,</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:14px;border-top:1px solid #e2e8f0;padding-top:16px;width:100%"><tr>
  <td width="52" valign="top" style="padding:16px 14px 0 0"><img src="${escapeHtml(brand.base)}/email/icon.png" width="44" height="44" alt="" style="display:block;border:0;border-radius:10px"></td>
  <td valign="top" style="padding-top:16px;font-size:13px;line-height:1.55;color:#475569">
    <strong style="font-size:15px;color:${NAVY}">The ${escapeHtml(org)} Team</strong><br>
    <span style="color:${ORANGE};font-weight:bold;font-size:11px;letter-spacing:1.5px">TRAIN. TEST. CERTIFY.</span><br>
    <span style="display:block;margin-top:6px">${contactHtml}</span>
  </td>
</tr></table>
</td></tr></table>
<p style="max-width:540px;color:#94a3b8;font-size:12px;line-height:1.5;margin:16px auto 0">${escapeHtml(reason ?? `You are receiving this email because you have an account with ${org}.`)} This message was sent automatically${brand.supportEmail ? ` — for help, reply or write to ${escapeHtml(brand.supportEmail)}` : ""}.<br>© ${new Date().getFullYear()} ${escapeHtml(org)}. All rights reserved.</p>
</td></tr></table>
</body></html>`;

  return { subject, text, html };
}

export function welcomeEmail(firstName: string, brand: Brand): Email {
  const { base } = brand;
  return render(`Welcome to ${BRAND} — your account is ready`, brand, {
    greeting: `Dear ${firstName},`,
    paragraphs: [
      `Thank you for registering with ${BRAND}. Your account has been created successfully.`,
      "To get started, please log in and complete your educator profile. It takes about a minute: just a few details about you and your teaching, with no documents to upload. Our team reviews every profile before assigning courses, so completing it promptly helps you begin sooner.",
    ],
    button: { label: "Log in and complete your profile", url: `${base}/login` },
    footnote: `If you did not create an account with ${BRAND}, please ignore this email.`,
  });
}

export function courseApprovedEmail(firstName: string, brand: Brand, courses: { id: string; title: string }[]): Email {
  const { base } = brand;
  const one = courses.length === 1;
  return render(one ? `Course approved: ${courses[0].title}` : `${courses.length} courses approved for you`, brand, {
    greeting: `Dear ${firstName},`,
    paragraphs: [
      one
        ? "We are pleased to inform you that your enrolment has been verified and approved. You now have full access to the following course:"
        : "We are pleased to inform you that your enrolment has been verified and approved. You now have full access to the following courses:",
    ],
    list: courses.map((c) => ({ label: c.title, url: `${base}/courses/${c.id}` })),
    button: { label: "Start learning", url: `${base}/my-learning` },
    footnote: "You can learn at your own pace. Your progress is saved automatically, and you can return to your courses anytime from My Learning.",
  });
}

export function passwordResetEmail(firstName: string, brand: Brand, link: string): Email {
  return render(`Reset your ${BRAND} password`, brand, {
    greeting: `Dear ${firstName},`,
    paragraphs: ["We received a request to reset the password for your account. Use the button below to set a new password. This link is valid for 30 minutes."],
    button: { label: "Reset password", url: link },
    footnote: "If you did not request a password reset, you can safely ignore this email. Your password will remain unchanged.",
  });
}

export function paymentReceivedEmail(
  firstName: string,
  brand: Brand,
  p: { courseTitle: string; amount: string; reference?: string; date: string; orderId?: string; courseId?: string; taxNote?: string },
): Email {
  const { base } = brand;
  // One email after an online payment: the receipt, and the course is already open to learn.
  if (p.courseId) {
    return render(`Payment received – you’re enrolled in ${p.courseTitle}`, brand, {
      greeting: `Dear ${firstName},`,
      paragraphs: [
        `Thank you. We have received your payment of ${p.amount} on ${p.date}, and your course is now open. You can start learning right away.`,
        [`Course: ${p.courseTitle}`, `Amount paid: ${p.amount} (${p.taxNote ?? "including GST"})`, p.reference ? `Payment reference: ${p.reference}` : "", p.orderId ? `Order ID: ${p.orderId}` : ""].filter(Boolean).join("\n"),
        "Please keep this email as your receipt. You can also see all your payments in My Learning → Payments.",
      ],
      button: { label: "Start learning", url: `${base}/courses/${p.courseId}` },
      footnote: `Need help with this payment or the course? Visit ${base}/support and we’ll get back to you quickly.`,
    });
  }
  return render(`Payment received: ${p.courseTitle}`, brand, {
    greeting: `Dear ${firstName},`,
    paragraphs: [
      `Thank you. We have received your payment of ${p.amount} for ${p.courseTitle} on ${p.date}.${p.reference ? ` Transaction reference: ${p.reference}.` : ""}`,
      "You can view the status of all your payments at any time in the Payments section of your learner portal.",
    ],
    button: { label: "View payments", url: `${base}/my-learning/payments` },
  });
}

export function resumeReadyEmail(firstName: string, brand: Brand): Email {
  const { base } = brand;
  return render("Your upgraded resume is ready", brand, {
    greeting: `Dear ${firstName},`,
    paragraphs: [
      "Congratulations on completing your course. Our career team has rewritten your resume to highlight your new skills and certifications.",
      "You can compare it side by side with your original CV, review the improvements we made, and download it from your learner portal.",
    ],
    button: { label: "View my new resume", url: `${base}/my-learning/resume` },
    footnote: brand.supportEmail ? "If you would like any changes, simply reply to this email." : undefined,
  });
}

export function courseRequestedEmail(
  firstName: string,
  brand: Brand,
  r: { courseTitle: string; programTitle: string; fee?: string; call?: { phone: string; slot: string } },
): Email {
  const { base } = brand;
  if (r.fee) {
    return render(`Enrollment request received: ${r.courseTitle}`, brand, {
      greeting: `Dear ${firstName},`,
      paragraphs: [
        `Thank you for choosing ${r.courseTitle}, part of the ${r.programTitle} program. Your enrollment request has been received.`,
        r.call
          ? `Our representative will call you on ${r.call.phone} during your preferred time, ${r.call.slot.toLowerCase()}, for a short telephonic discussion. This is usually within 1–2 working days.`
          : "Our representative will call you for a short telephonic discussion, usually within 1–2 working days.",
        onlinePaymentsEnabled() ? `During the call we will confirm the course is right for you and share the payment details for the course fee of ${r.fee} (including 18% GST). Prefer not to wait? You can pay online any time from My Learning → Payments, and the course unlocks instantly.` : `During the call we will confirm the course is right for you and share the payment details for the course fee of ${r.fee} (including 18% GST). No payment is taken on the website.`,
        "The course will be assigned to you after the call, and we will email you the moment it is available in your learner portal.",
      ],
      button: { label: "View my enrollment", url: `${base}/my-learning/courses` },
    });
  }
  return render(`Course request received: ${r.courseTitle}`, brand, {
    greeting: `Dear ${firstName},`,
    paragraphs: [
      `We have received your request to join ${r.courseTitle}, part of the ${r.programTitle} program.`,
      "This course is free. Our team will review your request and approve it, usually within 1–2 working days.",
      "We will email you again the moment the course is available in your learner portal.",
    ],
    button: { label: "Track my request", url: `${base}/my-learning/courses` },
  });
}

export function notesSharedEmail(firstName: string, brand: Brand, notes: { title: string }[]): Email {
  const { base } = brand;
  const one = notes.length === 1;
  return render(one ? `New study notes: ${notes[0].title}` : `${notes.length} new study notes for you`, brand, {
    greeting: `Dear ${firstName},`,
    paragraphs: [
      one
        ? "Our team has shared new study notes with you. You can read them online or download the PDF from your learner portal:"
        : "Our team has shared new study notes with you. You can read them online or download the PDFs from your learner portal:",
    ],
    list: notes.map((n) => ({ label: n.title, url: `${base}/my-learning/notes` })),
    button: { label: "Open my notes", url: `${base}/my-learning/notes` },
    footnote: "These notes are shared with you personally. Please do not forward or publish them.",
  });
}

export function courseOpenEmail(firstName: string, brand: Brand, c: { id: string; title: string; paid: boolean }): Email {
  const { base } = brand;
  return render(`Now open: ${c.title}`, brand, {
    greeting: `Dear ${firstName},`,
    paragraphs: [
      `Good news — ${c.title} is now open for enrollment. You asked us to let you know as soon as it launched.`,
      c.paid
        ? (onlinePaymentsEnabled() ? "Enroll from the course page: pay securely online and the course unlocks instantly, or ask our representative to call you first." : "Enroll from the course page. There is nothing to pay online: our representative will call you, and the course is assigned to you after the call.")
        : "Request the course from the course page, and our team will assign it to you, usually within 1–2 working days.",
    ],
    button: { label: c.paid ? "Enroll now" : "Request this course", url: `${base}/courses/${c.id}` },
    footnote: "You are receiving this one-time email because you tapped “Notify me” on this course.",
  });
}

export function certificateIssuedEmail(firstName: string, brand: Brand, c: { title: string; credentialId: string }): Email {
  const { base } = brand;
  return render(`Your certificate: ${c.title}`, brand, {
    greeting: `Dear ${firstName},`,
    paragraphs: [
      `Congratulations! Your certificate for ${c.title} has been issued.`,
      `Credential ID: ${c.credentialId}. Anyone can confirm it is genuine on the public verification page, and you can download it or add it to your LinkedIn profile from your learner portal.`,
    ],
    button: { label: "View my certificate", url: `${base}/my-learning/certificates` },
    footnote: `Verification link: ${base}/verify/${c.credentialId}`,
  });
}

/**
 * A personal email typed by an admin (e.g. sending a school proposal). Plain letter styling, no banner,
 * so it reads like a normal business email. Blank lines start paragraphs; single line breaks are kept.
 */
export function proposalEmailHtml(message: string): string {
  const paragraphs = message
    .split(/\n{2,}/)
    .map((p) => `<p style="margin:0 0 14px">${escapeHtml(p.trim()).replace(/\n/g, "<br>")}</p>`)
    .join("");
  return `<!doctype html><html><body style="margin:0;padding:24px 16px;background:#ffffff"><div style="max-width:620px;font:15px/1.6 -apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#1e293b">${paragraphs}</div></body></html>`;
}

// ── Students ────────────────────────────────────────────────────────────────

export function studentWelcomeEmail(firstName: string, brand: Brand, waitingForParent: boolean): Email {
  const { base } = brand;
  return render(`Welcome to ${BRAND}, ${firstName}!`, brand, {
    greeting: `Hi ${firstName},`,
    paragraphs: waitingForParent
      ? [
          `Thanks for joining ${BRAND}! Your account has been created.`,
          "Because you are under 18, we have emailed your parent or guardian a link to approve your account. As soon as they approve it, you can start learning.",
        ]
      : [`Thanks for joining ${BRAND}! Your account is ready — log in to explore courses made for students.`],
    button: { label: waitingForParent ? "Check my account status" : "Start learning", url: `${base}/login` },
    footnote: `If you did not create an account with ${BRAND}, please ignore this email.`,
  });
}

export function guardianConsentEmail(
  brand: Brand,
  c: { parentName: string; childName: string; details: string; link: string; expiresDays: number },
): Email {
  return render(`Please approve ${c.childName}’s ${BRAND} account`, brand, {
    greeting: `Dear ${c.parentName},`,
    paragraphs: [
      `${c.childName} (${c.details}) has signed up for ${BRAND}, an online platform with short courses on using AI safely and honestly for learning.`,
      "Because your child is under 18, we need your consent before their account becomes active. Here is exactly what we keep, and why:",
      "• Your child’s name, email, date of birth and school or college details — to run their account.",
      "• Their lesson progress and exam results — to show progress and issue certificates.",
      "• Your name, email and phone number — to contact you about their account.",
      "• We never ask children for ID documents, never show them advertising and never sell their data.",
    ],
    button: { label: "Review and give consent", url: c.link },
    footnote: `This link works for ${c.expiresDays} days and can be used once. If you did not expect this email, you can ignore it — the account stays inactive without your consent. You can withdraw consent or ask us to delete the account at any time by replying to this email.`,
  });
}

export function studentApprovedEmail(firstName: string, brand: Brand): Email {
  const { base } = brand;
  return render(`Your ${BRAND} account is approved!`, brand, {
    greeting: `Hi ${firstName},`,
    paragraphs: ["Great news — your parent or guardian has approved your account. You can now start learning."],
    button: { label: "Start learning", url: `${base}/my-learning` },
  });
}

export function applicationReceivedEmail(firstName: string, brand: Brand, job: { title: string; internship: boolean }): Email {
  return render(`We’ve received your application — ${job.title}`, brand, {
    greeting: `Dear ${firstName},`,
    paragraphs: [
      `Thank you for applying for the ${job.title} ${job.internship ? "internship" : "role"} at ${BRAND}. Your application and CV have reached our hiring team.`,
      "We read every application. If your profile matches what we need, someone from our team will call or email you within 7 working days to arrange the next step.",
      "Please note: we never ask candidates for money at any stage of hiring. If anyone does, it is not us — please report it to us.",
    ],
    button: { label: "See other open roles", url: `${brand.base}/careers` },
    reason: `You are receiving this email because you applied for a role at ${brand.organizationName || BRAND}.`,
  });
}

export function newApplicationEmail(brand: Brand, a: { id: string; name: string; jobTitle: string; email: string; phone: string; city: string }): Email {
  return render(`New application: ${a.name} — ${a.jobTitle}`, brand, {
    greeting: "Hello team,",
    paragraphs: [`${a.name} (${a.city}) has applied for ${a.jobTitle}.`, `Email: ${a.email} · Mobile: +91 ${a.phone}`],
    button: { label: "Review the application", url: `${brand.base}/admin/careers?open=${a.id}` },
    reason: "You are receiving this because this address is the support inbox in Admin → Site & certificate.",
  });
}

// ── Support tickets ─────────────────────────────────────────────────────────

type TicketRef = { number: string; topic: string; link: string };

const quote = (text: string) => (text.length > 600 ? `${text.slice(0, 600).trimEnd()}…` : text);

/** To the learner, right after they raise a ticket. */
export function supportTicketReceivedEmail(firstName: string, brand: Brand, t: TicketRef & { message: string }): Email {
  return render(`We’ve received your request – ${t.number}`, brand, {
    greeting: `Dear ${firstName},`,
    paragraphs: [
      `Thank you for writing to us. Your support request number is ${t.number} (${t.topic}). Our team has been notified and will reply as soon as possible.`,
      `Your message:\n“${quote(t.message)}”`,
      "You can see our reply, add more details or send a screenshot any time from the link below. You don’t need to log in.",
    ],
    button: { label: "View my request", url: t.link },
    footnote: "Please keep this email. Quote your request number if you call us.",
    reason: "You are receiving this email because you raised a support request with NextGen Educator.",
  });
}

/** To the learner, when our team replies. */
export function supportReplyEmail(firstName: string, brand: Brand, t: TicketRef & { reply: string; resolved: boolean }): Email {
  return render(`Reply to your request ${t.number}`, brand, {
    greeting: `Dear ${firstName},`,
    paragraphs: [
      `Our support team has replied to your request ${t.number} (${t.topic}):`,
      quote(t.reply),
      t.resolved
        ? "We have marked this request as resolved. If anything is still not right, just reply from the link below and we’ll pick it up again."
        : "If you need anything else, reply from the link below. You can attach a screenshot too.",
    ],
    button: { label: t.resolved ? "View or reopen my request" : "Reply to support", url: t.link },
    reason: "You are receiving this email because you raised a support request with NextGen Educator.",
  });
}

/** To our team, when a ticket is raised or the learner replies. */
export function supportTeamAlertEmail(
  brand: Brand,
  t: { number: string; topic: string; name: string; email: string; phone: string; course?: string; reference?: string; message: string; adminLink: string; isReply: boolean; phoneMatched: boolean },
): Email {
  return render(`${t.isReply ? "Learner replied" : "New support request"}: ${t.number} · ${t.topic} · ${t.name}`, brand, {
    greeting: "Hello team,",
    paragraphs: [
      t.isReply ? `${t.name} has replied to support request ${t.number}.` : `${t.name} has raised a new support request. Please reply quickly.`,
      [
        `Topic: ${t.topic}`,
        `Email: ${t.email}`,
        `Phone: ${t.phone}${t.phoneMatched ? "" : " (not on their account)"}`,
        t.course ? `Course: ${t.course}` : "",
        t.reference ? `Payment reference: ${t.reference}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
      `Message:\n${quote(t.message)}`,
    ],
    button: { label: "Open in admin", url: t.adminLink },
    reason: "You are receiving this email because you look after NextGen Educator support.",
  });
}

// --- Role-Ready Tracks: live mock interviews -----------------------------------

export function interviewRequestedEmail(firstName: string, brand: Brand, t: { role: string; hub: string }): Email {
  return render(`We’ve received your ${t.role} mock interview request`, brand, {
    greeting: `Dear ${firstName},`,
    paragraphs: [
      `Well done on clearing both mock exams. Your request for a live ${t.role} mock interview has reached our team.`,
      "We will confirm a time from the slots you suggested, usually within two working days, and email you the date, time and video link. You can see the interview format and the questions to prepare on your track page.",
    ],
    button: { label: "Open my track", url: `${brand.base}${t.hub}` },
  });
}

export function interviewScheduledEmail(firstName: string, brand: Brand, t: { role: string; when: string; link?: string; interviewer?: string; hub: string }): Email {
  return render(`Your ${t.role} mock interview: ${t.when}`, brand, {
    greeting: `Dear ${firstName},`,
    paragraphs: [
      `Your live ${t.role} mock interview is confirmed.`,
      [`When: ${t.when} (India time)`, t.interviewer ? `Interviewer: ${t.interviewer}` : "", t.link ? `Video link: ${t.link}` : ""].filter(Boolean).join("\n"),
    ],
    button: { label: "See how to prepare", url: `${brand.base}${t.hub}` },
    footnote: "Join from a quiet place with a working camera and microphone. Keep your resume open. If you need to change the time, reply to this email.",
  });
}

export function interviewFeedbackEmail(firstName: string, brand: Brand, t: { role: string; verdict: string; hub: string }): Email {
  return render(`Your ${t.role} mock interview feedback is ready`, brand, {
    greeting: `Dear ${firstName},`,
    paragraphs: [
      `Thank you for taking your live ${t.role} mock interview. Your interviewer has written up your scores and feedback.`,
      `Overall: ${t.verdict}. Open your track page to see your score for each skill and what to work on before your real interviews.`,
    ],
    button: { label: "Read my feedback", url: `${brand.base}${t.hub}` },
  });
}

export function interviewTeamAlertEmail(brand: Brand, t: { name: string; email: string; phone: string; role: string; times: string[]; note?: string; adminLink: string }): Email {
  return render(`Mock interview request: ${t.role} · ${t.name}`, brand, {
    greeting: "Hello team,",
    paragraphs: [
      `${t.name} has passed both ${t.role} mock exams and asked for a live mock interview. Please confirm a slot within two working days.`,
      [`Email: ${t.email}`, `Phone: ${t.phone}`, `Preferred times:\n${t.times.map((x) => `• ${x}`).join("\n")}`, t.note ? `Focus: ${t.note}` : ""].filter(Boolean).join("\n"),
    ],
    button: { label: "Schedule in admin", url: t.adminLink },
    reason: "You are receiving this email because you look after NextGen Educator mock interviews.",
  });
}
