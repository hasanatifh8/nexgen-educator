import { LEDGER_STATUS_LABEL, METHOD_LABEL, csvResponse, ledgerRows, readLedgerFilters, scopeRows, sortRows, statusMatch } from "@/lib/adminReports";
import { getCatalog } from "@/lib/catalogStore";
import { getCurrentUser } from "@/lib/dal";
import { SEGMENT_META } from "@/lib/segments";
import { listPaymentOrders } from "@/lib/onlinePayments";
import { listUsers } from "@/lib/users";

const ist = (iso?: string) => (iso ? new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" }) : "");

/** CSV of the payments ledger with the same filters as /admin/payments (admins only). */
export async function GET(req: Request) {
  const admin = await getCurrentUser();
  if (!admin?.isAdmin) return new Response("Not found", { status: 404 });
  const params = new URL(req.url).searchParams;
  const f = readLedgerFilters((k) => params.get(k));
  const [users, catalog, orders] = await Promise.all([listUsers(), getCatalog(), listPaymentOrders()]);
  const rows = sortRows(scopeRows(ledgerRows(users, catalog, orders), f, Date.now()).filter((r) => statusMatch(r, f.status)), f);
  const header = ["Date (IST)", "Learner", "Email", "Location", "Course", "Segment", "Status", "Enrolled", "Amount due incl. GST (₹)", "Amount paid incl. GST (₹)", "Promo code", "Paid by", "Reference", "Order ID", "Checkout opened (IST)"];
  const lines = rows.map((r) => [
    ist(r.date), r.name, r.email, r.place, r.courseTitle, SEGMENT_META[r.segment].label,
    r.status === "pending" && r.checkoutStarted ? "Due · checkout not finished" : r.status === "pending" ? "Due" : r.status === "paid" ? "Paid" : "Waived",
    r.enrolled ? "Yes" : "No", r.due, r.paid ?? "", r.promo, r.method ? METHOD_LABEL[r.method] : "", r.reference, r.orderId, ist(r.checkoutStarted),
  ]);
  return csvResponse(`payments-${LEDGER_STATUS_LABEL[f.status].toLowerCase().replace(/\s+/g, "-")}`, header, lines);
}
