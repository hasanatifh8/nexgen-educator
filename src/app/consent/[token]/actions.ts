"use server";

import { studentApprovedEmail } from "@/lib/emails";
import { emailBrand, sendMail } from "@/lib/mailer";
import { clientIp, hit } from "@/lib/rateLimit";
import { decideGuardianConsent } from "@/lib/users";
import { nameError } from "@/lib/validation";

export type ConsentState = { done?: "granted" | "declined"; error?: string; fieldErrors?: { signedName?: string; adult?: string; agree?: string } };

/** A parent approves or declines their child’s account from the one-time emailed link. */
export async function decideConsentAction(_prev: ConsentState, fd: FormData): Promise<ConsentState> {
  if (!hit(`consent:${await clientIp()}`, 20, 60 * 60_000).ok) return { error: "Too many attempts. Please try again later." };
  const token = String(fd.get("token") ?? "");
  const decision = fd.get("decision") === "grant" ? "grant" : "decline";
  const signedName = String(fd.get("signedName") ?? "").replace(/\s+/g, " ").trim();

  if (decision === "grant") {
    const e: ConsentState["fieldErrors"] = {};
    const n = nameError(signedName, "full name", { min: 2, max: 80 });
    if (n) e.signedName = n;
    if (fd.get("adult") !== "on") e.adult = "Please confirm you are the parent or legal guardian and 18 or older.";
    if (fd.get("agree") !== "on") e.agree = "Please confirm your consent.";
    if (Object.keys(e).length) return { fieldErrors: e };
  }

  const user = await decideGuardianConsent(token, decision === "grant", signedName || "Declined by parent");
  if (!user) return { error: "This link has expired or has already been used. Ask your child to send a new one from their account." };

  if (decision === "grant") {
    const brand = await emailBrand();
    if (brand) await sendMail({ to: user.email, ...studentApprovedEmail(user.firstName, brand) }).catch(() => {});
  }
  return { done: decision === "grant" ? "granted" : "declined" };
}
