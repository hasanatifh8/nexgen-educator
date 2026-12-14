import { ORG } from "@/lib/organization";
import { getSettings } from "@/lib/settings";
import { normalizeMobile } from "@/lib/validation";
import type { SupportContacts } from "./SupportCenter";

/** The number people call when Site & certificate has no support phone saved. */
const FALLBACK_PHONE = "70219 90239";

/** Phone, WhatsApp and email for the support page, from Admin → Site & certificate. */
export async function supportContacts(): Promise<SupportContacts> {
  const { supportPhone, supportEmail } = await getSettings();
  const phone = supportPhone || FALLBACK_PHONE;
  const mobile = normalizeMobile(phone);
  return {
    phone,
    phoneHref: `tel:${mobile ? `+91${mobile}` : phone.replace(/[^\d+]/g, "")}`,
    ...(mobile ? { whatsappHref: `https://wa.me/91${mobile}?text=${encodeURIComponent("Hello NextGen Educator support, I need help with ")}` } : {}),
    ...(supportEmail ? { email: supportEmail } : {}),
    // A second line to call, unless it is the same number as the main one.
    ...(normalizeMobile(ORG.altPhone.label) !== mobile ? { altPhone: ORG.altPhone.label, altPhoneHref: `tel:${ORG.altPhone.e164}` } : {}),
  };
}

