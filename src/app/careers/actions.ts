"use server";

import { HIRING_PAUSED, addApplication, hasRecentApplication, isJobOpen, jobById, newApplicationId } from "@/lib/careers";
import { applicationReceivedEmail, newApplicationEmail } from "@/lib/emails";
import { isInternship } from "@/lib/jobs";
import { emailBrand, sendMail } from "@/lib/mailer";
import { clientIp, hit } from "@/lib/rateLimit";
import { deleteUpload, saveUpload } from "@/lib/uploads";
import { normalizeMobile } from "@/lib/validation";
import { normalizeLink, readApplyForm, validateApplication, type ApplyState } from "./applyValidation";

/** A job or internship application from /careers/[jobId]. No account needed. */
export async function applyForJob(_prev: ApplyState, fd: FormData): Promise<ApplyState> {
  // Honeypot: people never see this field; quietly “succeed” for bots.
  if (String(fd.get("website") ?? "")) return { ok: true };

  const job = jobById(String(fd.get("jobId") ?? ""));
  if (HIRING_PAUSED) return { error: "We’ve paused hiring for now, so we aren’t taking applications. Please check our Careers page again later." };
  if (!job || !isJobOpen(job)) return { error: "This role is no longer open. Please see our other openings." };

  const f = readApplyForm(fd);
  const values = { ...f, consent: f.consent };
  const errors = validateApplication(job, f);
  const resumeFile = fd.get("resume");
  const resume = resumeFile instanceof File && resumeFile.size > 0 ? resumeFile : null;
  if (!resume) errors.resume = "Attach your CV (PDF, DOC or DOCX, up to 2 MB).";
  if (Object.keys(errors).length) return { error: "Please fix the highlighted fields.", errors, values };

  if (!hit(`apply:${await clientIp()}`, 8, 60 * 60_000).ok) return { error: "Too many applications from this network. Please try again in an hour.", values };
  const email = f.email.toLowerCase();
  if (await hasRecentApplication(email, job.id)) {
    return { error: "You’ve already applied for this role in the last 30 days. We’ll be in touch if there’s a match.", values };
  }

  const id = newApplicationId();
  const saved = await saveUpload(id, "resume", resume, ["pdf", "doc", "docx"], "CV");
  if ("error" in saved) return { error: "Please check your CV.", errors: { resume: saved.error }, values };

  const phone = normalizeMobile(f.phone)!;
  const internship = isInternship(job);
  try {
    await addApplication({
      id,
      jobId: job.id,
      jobTitle: job.title,
      name: f.name.replace(/\s+/g, " "),
      email,
      phone,
      city: f.city,
      ...(internship
        ? { college: f.college, programme: f.programme, graduationYear: f.graduationYear, availableFrom: f.availableFrom, duration: f.duration }
        : { experience: f.experience, noticePeriod: f.noticePeriod, ...(f.currentRole ? { currentRole: f.currentRole } : {}) }),
      ...(f.link ? { link: normalizeLink(f.link)! } : {}),
      coverNote: f.coverNote.trim(),
      resume: saved.file,
    });
  } catch (err) {
    await deleteUpload(id, saved.file);
    throw err;
  }

  const brand = await emailBrand();
  if (brand) {
    const firstName = f.name.trim().split(/\s+/)[0];
    await sendMail({ to: email, ...applicationReceivedEmail(firstName, brand, { title: job.title, internship }) });
    if (brand.supportEmail) await sendMail({ to: brand.supportEmail, replyTo: email, ...newApplicationEmail(brand, { id, name: f.name, jobTitle: job.title, email, phone, city: f.city }) });
  }
  return { ok: true, firstName: f.name.trim().split(/\s+/)[0] };
}
