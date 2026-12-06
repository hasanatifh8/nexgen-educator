import { randomUUID } from "node:crypto";
import { getJson, setJson, withLock } from "./store";
import type { StoredFile } from "./users";
import { JOBS, type ApplicationStatus } from "./jobs";

export { JOBS, jobById, APPLICATION_STATUSES, type ApplicationStatus, type Job } from "./jobs";

/** Job applications, stored as one document (Postgres in production, data/job-applications.json locally). */
const KEY = "job-applications";

export type JobApplication = {
  id: string;
  jobId: string;
  jobTitle: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  /** Experienced roles */
  experience?: string;
  currentRole?: string;
  noticePeriod?: string;
  /** Internships */
  college?: string;
  programme?: string;
  graduationYear?: string;
  availableFrom?: string;
  duration?: string;
  link?: string;
  coverNote: string;
  /** Stored under the application id in private storage; only admins can download it. */
  resume: StoredFile;
  createdAt: string;
  status: ApplicationStatus;
  adminNote?: string;
  updatedAt?: string;
};

const readAll = async () => (await getJson<JobApplication[]>(KEY)) ?? [];

export async function listApplications() {
  return (await readAll()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function findApplication(id: string) {
  return (await readAll()).find((a) => a.id === id);
}

/** Same person, same job, in the last 30 days. */
export async function hasRecentApplication(email: string, jobId: string) {
  const since = Date.now() - 30 * 24 * 60 * 60 * 1000;
  return (await readAll()).some((a) => a.email === email && a.jobId === jobId && Date.parse(a.createdAt) > since);
}

export const newApplicationId = () => randomUUID();

export async function addApplication(app: Omit<JobApplication, "createdAt" | "status">) {
  return withLock(KEY, async () => {
    const list = await readAll();
    const saved: JobApplication = { ...app, createdAt: new Date().toISOString(), status: "new" };
    await setJson(KEY, [...list, saved]);
    return saved;
  });
}

export async function updateApplication(id: string, patch: { status: ApplicationStatus; adminNote?: string }) {
  return withLock(KEY, async () => {
    const list = await readAll();
    const a = list.find((x) => x.id === id);
    if (!a) return null;
    a.status = patch.status;
    if (patch.adminNote) a.adminNote = patch.adminNote;
    else delete a.adminNote;
    a.updatedAt = new Date().toISOString();
    await setJson(KEY, list);
    return a;
  });
}

/** Openings currently accepting applications. */
export const openJobs = () => JOBS.filter((j) => j.validThrough >= new Date().toISOString().slice(0, 10));
