"use server";

import { redirect } from "next/navigation";
import { getCatalog } from "@/lib/catalogStore";
import { getCurrentUser } from "@/lib/dal";
import { sendMail } from "@/lib/mailer";
import { outreachEmailHtml, outreachTextFooter } from "@/lib/outreach/emailHtml";
import { deleteOutreach, getOutreach, recordOutreachEmail, saveOutreach } from "@/lib/outreach/store";
import { cleanOutreach, validateOutreach, type OutreachEmail, type OutreachErrors, type OutreachInput } from "@/lib/outreach/types";
import { createPromoCode, getPromoCode, type PromoCode } from "@/lib/promo";
import { getSettings } from "@/lib/settings";
import { courseLink, outreachBrand, outreachCourses, renderOutreach } from "./data";

async function assertAdmin() {
  const user = await getCurrentUser();
  if (!user?.isAdmin) throw new Error("Not authorized");
  return user;
}

/** A code already in use for another offer would give students the wrong discount or course. */
function codeConflict(existing: PromoCode | undefined, o: Pick<OutreachInput, "percent" | "courseId">): string | null {
  if (!existing) return null;
  const sameOffer = existing.percent === o.percent && existing.courseIds?.length === 1 && existing.courseIds[0] === o.courseId;
  return sameOffer ? null : `The code ${existing.code} already exists for a different offer. Choose another code.`;
}

export type SaveOutreachResult = { ok: true; id: string } | { ok: false; error: string; fieldErrors?: OutreachErrors };

/** Creates (id = null) or updates a college outreach. */
export async function saveOutreachAction(id: string | null, raw: OutreachInput): Promise<SaveOutreachResult> {
  await assertAdmin();
  const courses = outreachCourses(await getCatalog());
  const input = cleanOutreach(raw ?? {});
  const fieldErrors = validateOutreach(input, courses.map((c) => c.id));
  const conflict = !fieldErrors.promoCode && codeConflict(await getPromoCode(input.promoCode), input);
  if (conflict) fieldErrors.promoCode = conflict;
  if (Object.keys(fieldErrors).length) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors };
  const saved = await saveOutreach(input, id ?? undefined);
  if (!saved) return { ok: false, error: "This outreach was deleted. Reload the page to start a new one." };
  return { ok: true, id: saved.id };
}

export type SendOutreachResult = { ok: true; sent: boolean; entry?: OutreachEmail; codeCreated: boolean } | { ok: false; error: string };

/**
 * Sends a saved outreach. The college's promo code is created first (limited to the chosen course),
 * so it already works when the email arrives.
 */
export async function sendOutreachAction(id: string): Promise<SendOutreachResult> {
  const admin = await assertAdmin();
  const o = await getOutreach(String(id));
  if (!o) return { ok: false, error: "This outreach no longer exists. Reload the page." };
  if (!o.to.length) return { ok: false, error: "Add at least one email address in To, then save." };
  const course = outreachCourses(await getCatalog()).find((c) => c.id === o.courseId);
  if (!course) return { ok: false, error: "The chosen course is no longer available. Choose another course and save." };

  const existing = await getPromoCode(o.promoCode);
  const conflict = codeConflict(existing, o);
  if (conflict) return { ok: false, error: conflict };
  if (existing && !existing.active) return { ok: false, error: `The code ${existing.code} is switched off. Turn it on in Promo codes, or choose another code.` };
  let codeCreated = false;
  if (!existing) {
    const err = await createPromoCode({
      code: o.promoCode,
      percent: o.percent,
      courseIds: [o.courseId],
      ...(o.codeExpiresOn ? { expiresOn: o.codeExpiresOn } : {}),
      ...(o.maxUses ? { maxUses: o.maxUses } : {}),
      note: `College outreach: ${o.college}, ${o.city}`,
    });
    if (err) return { ok: false, error: err };
    codeCreated = true;
  }

  const { subject, text } = renderOutreach(o);
  const [{ supportEmail }, brand] = await Promise.all([getSettings(), outreachBrand()]);
  const html = outreachEmailHtml({ message: text, subject, brand, courseId: o.courseId, courseLink: courseLink(o.courseId) });
  const result = await sendMail({ to: o.to, cc: o.cc, subject, text: `${text}\n\n${outreachTextFooter(brand)}`, html, replyTo: supportEmail || admin.email });
  if (!result.ok) return result;
  if (!result.sent) return { ok: true, sent: false, codeCreated };

  const entry: OutreachEmail = { to: o.to, cc: o.cc, subject, sentAt: new Date().toISOString(), sentBy: `${admin.firstName} ${admin.lastName}`.trim() };
  await recordOutreachEmail(o.id, entry);
  return { ok: true, sent: true, entry, codeCreated };
}

/** Deletes the outreach record only: the promo code stays, because students may already be using it. */
export async function deleteOutreachAction(fd: FormData) {
  await assertAdmin();
  await deleteOutreach(String(fd.get("id") ?? ""));
  redirect("/admin/outreach?deleted=1");
}
