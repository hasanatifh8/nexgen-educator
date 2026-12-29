import type { EarnedCertificate } from "../users";
import { formatCertDate, type CertificateData } from "./design";

/** What gets printed for an earned certificate. `publicView`: leaves out a student's class and school. */
export function certificateData(c: EarnedCertificate, fallbackName: string, { publicView = false } = {}): CertificateData {
  return {
    name: c.holderName ?? fallbackName,
    title: c.programTitle,
    score: c.score,
    total: c.total,
    credentialId: c.credentialId,
    issuedOn: formatCertDate(c.issuedAt),
    ...(c.brainMap ? { brainMap: publicView ? { style: c.brainMap.style } : c.brainMap } : {}),
  };
}
