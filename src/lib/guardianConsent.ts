import { guardianConsentEmail } from "./emails";
import { emailBrand, sendMail } from "./mailer";
import { createGuardianToken } from "./users";

/** Sends (or re-sends) the parent’s one-time consent link. Returns false if email isn’t configured. */
export async function sendGuardianConsent(userId: string) {
  const created = await createGuardianToken(userId);
  const brand = await emailBrand();
  if (!created || !brand) return false;
  const { token, user } = created;
  const g = user.guardian!;
  const s = user.student;
  const details = s?.className ? `Class ${s.className}, ${s.school}` : s?.college ? `${s.programme}, ${s.college}` : s?.organisation ? `${s.jobRole}, ${s.organisation}` : "student";
  await sendMail({
    to: g.email,
    ...guardianConsentEmail(brand, { parentName: g.name, childName: `${user.firstName} ${user.lastName}`, details, link: `${brand.base}/consent/${token}`, expiresDays: 7 }),
  });
  return true;
}

