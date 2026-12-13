/**
 * The college outreach email as HTML: the admin's letter, then a clickable course banner and a branded
 * NextGen footer. Client-safe, so the editor previews exactly what is sent.
 *
 * Email clients only show images from public https addresses, so `brand.base` must be the live site
 * when sending. Images are PNG/JPG (Gmail and Outlook don't show SVG), and every image has alt text
 * because many inboxes hide images until the reader allows them.
 */

export type OutreachBrand = {
  /** Site address the images and links point at, e.g. https://www.nextgeneducator.in */
  base: string;
  org: string;
  tagline: string;
  email: string;
  phone: string;
  /** One line, e.g. “126, Race Course Tower, … Vadodara, Gujarat 390005”. */
  address: string;
  /** e.g. “Vadodara · Prayagraj · Pune · Mumbai”. */
  cities: string;
};

/** Course banners for the email (1200×480 JPG, shown at 600×240). */
const BANNERS: Record<string, { src: string; alt: string }> = {
  "ship-ai-zero-to-production": {
    src: "/email/ship-ai-banner.jpg",
    alt: "Ship AI: Zero to Production — AI engineering program for B.Tech, BCA and MCA students by NextGen Educator",
  },
};

const NAVY = "#0f2a4a";
const BLUE = "#0670ab";
const ORANGE = "#f97316";
const FONT = "-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Escaped text with web links made clickable (trailing punctuation stays outside the link). */
const linkify = (escaped: string) =>
  escaped.replace(/https?:\/\/[^\s<)]+/g, (url) => {
    const clean = url.replace(/[.,;:!?]+$/, "");
    return `<a href="${clean}" style="color:${BLUE}">${clean}</a>${url.slice(clean.length)}`;
  });

export function outreachEmailHtml({ message, subject, brand, courseId, courseLink }: {
  message: string;
  subject: string;
  brand: OutreachBrand;
  courseId: string;
  courseLink: string;
}): string {
  const base = brand.base.replace(/\/+$/, "");
  const img = (path: string) => esc(`${base}${path}`);
  const site = base.replace(/^https?:\/\//, "");
  const banner = BANNERS[courseId];

  const paragraphs = message
    .split(/\n{2,}/)
    .map((p) => `<p style="margin:0 0 16px">${linkify(esc(p.trim())).replace(/\n/g, "<br>")}</p>`)
    .join("\n");

  const contacts = [
    `<a href="${esc(base)}" style="color:${BLUE};text-decoration:none">${esc(site)}</a>`,
    ...(brand.email ? [`<a href="mailto:${esc(brand.email)}" style="color:${BLUE};text-decoration:none">${esc(brand.email)}</a>`] : []),
    ...(brand.phone ? [`<a href="tel:${esc(brand.phone.replace(/[^\d+]/g, ""))}" style="color:${BLUE};text-decoration:none;white-space:nowrap">${esc(brand.phone)}</a>`] : []),
  ].join(`<span style="color:#cbd5e1">&nbsp;&nbsp;|&nbsp;&nbsp;</span>`);

  const footerLink = (label: string, path: string) =>
    `<a href="${esc(`${base}${path}`)}" style="color:#e2e8f0;text-decoration:none">${esc(label)}</a>`;
  const dot = `<span style="color:#64748b">&nbsp;&nbsp;·&nbsp;&nbsp;</span>`;

  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background:#f1f5f9">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e2e8f0">
<tr><td style="height:5px;background:${ORANGE};font-size:0;line-height:0">&nbsp;</td></tr>
<tr><td style="padding:32px 32px 8px;font:15px/1.65 ${FONT};color:#1e293b">
${paragraphs}
</td></tr>
<tr><td style="padding:8px 32px 28px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #e2e8f0"><tr>
    <td width="60" valign="middle" style="padding:18px 14px 0 0"><a href="${esc(base)}"><img src="${img("/email/icon.png")}" width="48" height="48" alt="${esc(brand.org)}" style="display:block;border:0;border-radius:12px"></a></td>
    <td valign="middle" style="padding-top:18px;font:13px/1.6 ${FONT};color:#475569">
      <strong style="font-size:15px;color:${NAVY}">${esc(brand.org)}</strong><br>
      <span style="color:${ORANGE};font-weight:bold;font-size:11px;letter-spacing:1.5px">${esc(brand.tagline.toUpperCase())}</span><br>
      ${contacts}
    </td>
  </tr></table>
</td></tr>
${banner ? `<tr><td style="padding:0 32px 28px"><a href="${esc(courseLink)}" style="text-decoration:none"><img src="${img(banner.src)}" width="536" alt="${esc(banner.alt)}" style="display:block;border:0;width:100%;max-width:536px;height:auto;border-radius:10px;background:${NAVY};color:#ffffff;font:bold 16px ${FONT}"></a>
  <p style="margin:12px 0 0;text-align:center"><a href="${esc(courseLink)}" style="display:inline-block;background:${ORANGE};color:#ffffff;padding:12px 26px;border-radius:8px;text-decoration:none;font:bold 14px ${FONT}">View the program</a></p>
</td></tr>` : ""}
<tr><td style="background:${NAVY};padding:26px 32px;font:12px/1.6 ${FONT};color:#cbd5e1">
  <a href="${esc(base)}" style="text-decoration:none"><img src="${img("/email/logo-on-dark.png")}" width="190" alt="${esc(brand.org)}" style="display:block;border:0;width:190px;height:auto;color:#ffffff;font:bold 18px ${FONT}"></a>
  <p style="margin:14px 0 0">${footerLink("Website", "/")}${dot}${footerLink("All courses", "/courses")}${dot}${footerLink("For tech careers", "/engineering")}${dot}${footerLink("About us", "/about")}</p>
  ${brand.address ? `<p style="margin:12px 0 0;color:#94a3b8">${esc(brand.address)}${brand.cities ? `<br>Offices: ${esc(brand.cities)}` : ""}</p>` : ""}
  <p style="margin:12px 0 0;color:#64748b">© ${new Date().getFullYear()} ${esc(brand.org)}. All rights reserved.</p>
</td></tr>
</table>
</td></tr></table>
</body></html>`;
}

/** The same footer for the plain-text part of the email. */
export function outreachTextFooter(brand: OutreachBrand) {
  const site = brand.base.replace(/^https?:\/\//, "").replace(/\/+$/, "");
  return ["—", `${brand.org} · ${brand.tagline}`, [site, brand.email, brand.phone].filter(Boolean).join(" | "), brand.address].filter(Boolean).join("\n");
}
