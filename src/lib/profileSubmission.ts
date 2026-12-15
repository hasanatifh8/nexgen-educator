import { QUALIFICATIONS, STATES, type ProfileState } from "@/app/onboarding/constants";
import { saveProfile, type StoredUser } from "./users";
import { MOBILE_ERROR, normalizeMobile, placeError } from "./validation";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

/**
 * Validates and saves a learner profile: contact and teaching details only — no ID document, CV or photo is asked for.
 * Used by the learner's own onboarding form and by admins completing a profile on a learner's behalf (`enteredBy`
 * records which admin did it). Files on older profiles are kept untouched. Returns form errors, or null once saved.
 */
export async function submitProfile(user: StoredUser, fd: FormData, enteredBy?: string): Promise<ProfileState | null> {
  const existing = user.profile;
  const phone = normalizeMobile(str(fd, "phone")) ?? "";
  const city = str(fd, "city");
  const state = str(fd, "state");
  const qualification = str(fd, "qualification");
  const experienceYears = Number(str(fd, "experienceYears"));

  const e: Record<string, string> = {};
  if (!phone) e.phone = MOBILE_ERROR;
  const cityErr = placeError(city, "city");
  if (cityErr) e.city = cityErr;
  if (!STATES.includes(state as (typeof STATES)[number])) e.state = "Select the state.";
  if (!QUALIFICATIONS.includes(qualification as (typeof QUALIFICATIONS)[number])) e.qualification = "Select the highest qualification.";
  if (!Number.isInteger(experienceYears) || experienceYears < 0 || experienceYears > 50) e.experienceYears = "Enter years of experience (0–50).";
  if (Object.keys(e).length) return { error: "Please fix the highlighted fields.", fieldErrors: e };

  await saveProfile(user.id, {
    phone,
    city,
    state,
    qualification,
    experienceYears,
    // Documents from an older profile stay attached until the learner asks us to delete them.
    ...(existing?.idType ? { idType: existing.idType } : {}),
    ...(existing?.idDocument ? { idDocument: existing.idDocument } : {}),
    ...(existing?.cv ? { cv: existing.cv } : {}),
    ...(existing?.photo ? { photo: existing.photo } : {}),
    ...(existing?.consentAt ? { consentAt: existing.consentAt } : {}),
    completedAt: new Date().toISOString(),
    ...(enteredBy ? { enteredBy } : {}),
  });
  return null;
}
