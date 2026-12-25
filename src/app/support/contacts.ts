import { ORG } from "@/lib/organization";
import { getSettings } from "@/lib/settings";
import { normalizeMobile } from "@/lib/validation";
import type { SupportContacts } from "./SupportCenter";

/** Phone, WhatsApp and email for the support page, from Admin → Site & certificate. */
export async function supportContacts(): Promise<SupportContacts> {
  const { supportPhone, supportEmail } = await getSettings();
  // Site & certificate settings win; otherwise the public contact details in lib/organization.ts.
  const phone = supportPhone || ORG.phone.label;
  const mobile = normalizeMobile(phone);
  return {
    phone,
    phoneHref: `tel:${mobile ? `+91${mobile}` : phone.replace(/[^\d+]/g, "")}`,
    ...(mobile ? { whatsappHref: `https://wa.me/91${mobile}?text=${encodeURIComponent("Hello NextGen Educator support, I need help with ")}` } : {}),
    email: supportEmail || ORG.email,
  };
}

