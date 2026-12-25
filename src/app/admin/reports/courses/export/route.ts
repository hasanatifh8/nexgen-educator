import { courseReport, csvResponse, ledgerRows, sortCourseRows } from "@/lib/adminReports";
import { getCatalog } from "@/lib/catalogStore";
import { getCurrentUser } from "@/lib/dal";
import { listPaymentOrders } from "@/lib/onlinePayments";
import { SEGMENT_META, isSegment } from "@/lib/segments";
import { listUsers } from "@/lib/users";

/** CSV of the course report (admins only), optionally for one segment. */
export async function GET(req: Request) {
  const admin = await getCurrentUser();
  if (!admin?.isAdmin) return new Response("Not found", { status: 404 });
  const seg = new URL(req.url).searchParams.get("segment") ?? undefined;
  const [users, catalog, orders] = await Promise.all([listUsers(), getCatalog(), listPaymentOrders()]);
  const rows = sortCourseRows(courseReport(users, catalog, ledgerRows(users, catalog, orders)), "collected", "desc").filter((r) => !isSegment(seg) || r.segment === seg);
  const header = ["Course", "Segment", "Fee before GST (₹)", "Status", "Enrolled", "Waiting to join", "Started", "Completed", "Completion %", "Paid", "Collected incl. GST (₹)", "Pending dues incl. GST (₹)", "Learners with fee due", "Checkouts not finished", "Fees waived"];
  const lines = rows.map((r) => [
    r.course.title, SEGMENT_META[r.segment].label, r.course.price, r.course.disabled ? "Retired" : "Live", r.enrolled, r.requested, r.started, r.completed,
    r.enrolled ? Math.round((r.completed / r.enrolled) * 100) : "", r.paidCount, r.collected, r.pendingDue, r.pendingCount, r.checkoutCount, r.waivedCount,
  ]);
  return csvResponse(`course-report${isSegment(seg) ? `-${seg}` : ""}`, header, lines);
}
