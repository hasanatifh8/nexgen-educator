import { csvResponse } from "@/lib/adminReports";
import { APPLICATION_STATUSES, jobById, listApplications, type ApplicationStatus } from "@/lib/careers";
import { getCurrentUser } from "@/lib/dal";
import { formatIST } from "../../enquiries/format";

const LABEL: Record<ApplicationStatus, string> = { new: "New", shortlisted: "Shortlisted", interview: "Interview", offer: "Offer", rejected: "Not selected" };

/**
 * CSV of job applications with the same filters as /admin/careers (admins only). Every field the candidate
 * gave is included except the CV, which stays in private storage and is downloaded one at a time.
 */
export async function GET(req: Request) {
  const admin = await getCurrentUser();
  if (!admin?.isAdmin) return new Response("Not found", { status: 404 });
  const p = new URL(req.url).searchParams;
  const status = p.get("status") ?? "all";
  const job = p.get("job") ?? "";
  const q = (p.get("q") ?? "").trim().toLowerCase();

  const rows = (await listApplications())
    .filter((a) => status === "all" || !(APPLICATION_STATUSES as readonly string[]).includes(status) || a.status === status)
    .filter((a) => !job || a.jobId === job)
    .filter((a) => !q || `${a.name} ${a.email} ${a.phone} ${a.city} ${a.college ?? ""} ${a.currentRole ?? ""}`.toLowerCase().includes(q));

  const header = [
    "Applied on (IST)", "Status", "Role applied for", "Team", "Role type", "Name", "Email", "Mobile (+91)", "City",
    "Experience", "Current role", "Notice period", "College", "Degree / programme", "Graduation year", "Available from", "Internship length",
    "Portfolio / LinkedIn link", "Cover note", "Admin note", "Last updated (IST)", "Application ID",
  ];
  const lines = rows.map((a) => {
    const j = jobById(a.jobId);
    return [
      formatIST(a.createdAt), LABEL[a.status] ?? a.status, a.jobTitle, j?.team, j?.type, a.name, a.email, a.phone, a.city,
      a.experience, a.currentRole, a.noticePeriod, a.college, a.programme, a.graduationYear, a.availableFrom, a.duration,
      a.link, a.coverNote, a.adminNote, a.updatedAt ? formatIST(a.updatedAt) : "", a.id,
    ];
  });
  const role = job ? `-${job}` : "";
  return csvResponse(`job-applications-${status}${role}`, header, lines);
}
