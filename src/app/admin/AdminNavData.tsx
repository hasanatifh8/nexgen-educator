import { listApplications } from "@/lib/careers";
import { getCurrentUser, isAdminEmail } from "@/lib/dal";
import { listEnquiries } from "@/lib/enquiries";
import { listTickets } from "@/lib/support";
import { listUsers } from "@/lib/users";
import AdminNav from "./AdminNav";

/** The admin sidebar with live "needs action" counts. Counts are loaded only for admins. */
export default async function AdminNavData() {
  const me = await getCurrentUser();
  if (!me?.isAdmin) return <AdminNav />;
  const [enquiries, applications, users, tickets] = await Promise.all([listEnquiries(), listApplications(), listUsers(), listTickets()]);
  const learners = users.filter((u) => !isAdminEmail(u.email));
  return (
    <AdminNav
      counts={{
        enquiries: enquiries.filter((e) => e.status === "new").length,
        support: tickets.filter((t) => t.status === "open").length,
        careers: applications.filter((a) => a.status === "new").length,
        // Profiles to verify plus learners waiting for a requested course.
        users: learners.filter((u) => (u.profile && u.verification.status === "pending") || u.requests.length > 0).length,
      }}
    />
  );
}
