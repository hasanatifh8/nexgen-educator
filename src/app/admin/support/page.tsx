import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { IconPhone } from "@/components/Icons";
import { requireAdmin } from "@/lib/dal";
import { SUPPORT_TOPICS, listTickets, type SupportStatus } from "@/lib/support";
import { formatIST, requestTime, timeAgo } from "../enquiries/format";
import { AccessDenied, AdminTitle, Pagination, adminSkeleton, one, paginate } from "../ui";

const TABS = [
  { key: "open", label: "Needs reply" },
  { key: "answered", label: "Waiting on learner" },
  { key: "resolved", label: "Resolved" },
  { key: "all", label: "All" },
] as const;
const BADGE: Record<SupportStatus, string> = {
  open: "bg-orange-50 text-orange-700 ring-orange-200",
  answered: "bg-sky-50 text-sky-700 ring-sky-200",
  resolved: "bg-slate-100 text-slate-600 ring-slate-200",
};
const BADGE_LABEL: Record<SupportStatus, string> = { open: "Needs reply", answered: "Replied", resolved: "Resolved" };

async function Support({ searchParams }: { searchParams: PageProps<"/admin/support">["searchParams"] }) {
  if (!(await requireAdmin("/admin/support"))) return <AccessDenied />;
  await connection();
  const sp = await searchParams;
  const status = one(sp.status) ?? "open";
  const topic = one(sp.topic) ?? "";
  const q = (one(sp.q) ?? "").trim().toLowerCase();
  const all = await listTickets();
  const now = requestTime();
  const counts: Record<string, number> = { all: all.length, open: 0, answered: 0, resolved: 0 };
  all.forEach((t) => counts[t.status]++);
  const shown = all
    .filter((t) => status === "all" || t.status === status)
    .filter((t) => !topic || t.topic === topic)
    .filter((t) => !q || `${t.number} ${t.name} ${t.email} ${t.phone} ${t.reference ?? ""} ${t.courseTitle ?? ""} ${t.messages.map((m) => m.text).join(" ")}`.toLowerCase().includes(q))
    // Oldest waiting first in "Needs reply", so nobody is forgotten.
    .sort((a, b) => (status === "open" ? a.updatedAt.localeCompare(b.updatedAt) : b.updatedAt.localeCompare(a.updatedAt)));
  const pg = paginate(shown, sp.page, 20);
  const qs = (patch: Record<string, string>) => `/admin/support?${new URLSearchParams({ status, ...(topic ? { topic } : {}), ...(q ? { q } : {}), ...patch })}`;

  return (
    <>
      <AdminTitle title="Support requests" subtitle="Requests raised on the Help & Support page. Reply here: the learner gets your reply by email and can answer from their private link. Times are in IST." />

      <div className="mt-6 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <nav className="flex gap-2 overflow-x-auto pb-1">
          {TABS.map((tab) => (
            <Link key={tab.key} href={qs({ status: tab.key })}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${status === tab.key ? "bg-navy-900 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:text-navy-900"}`}>
              {tab.label} <span className="ml-1 opacity-60">{counts[tab.key]}</span>
            </Link>
          ))}
        </nav>
        <form className="flex flex-wrap gap-2">
          <input type="hidden" name="status" value={status} />
          <select name="topic" defaultValue={topic} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-brand">
            <option value="">All topics</option>
            {Object.entries(SUPPORT_TOPICS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
          <input name="q" defaultValue={q} placeholder="Number, name, email, phone, ref…" className="w-56 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-brand" />
          <button className="btn-secondary px-4 py-2 text-sm">Search</button>
        </form>
      </div>

      <section className="card mt-5 overflow-x-auto">
        {pg.items.length ? (
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-slate-50 text-xs tracking-wide text-slate-500 uppercase">
              <tr><th className="px-5 py-3">Request</th><th className="px-4 py-3">Learner</th><th className="px-4 py-3">Latest message</th><th className="px-4 py-3">Status</th><th className="px-5 py-3">Updated</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pg.items.map((t) => {
                const last = t.messages.at(-1)!;
                return (
                  <tr key={t.id} className="align-top hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <Link href={`/admin/support/${t.id}`} className="font-mono font-bold text-navy-900 hover:text-brand-ink">{t.number}</Link>
                      <p className="text-xs font-semibold text-slate-600">{SUPPORT_TOPICS[t.topic].label}</p>
                      {t.courseTitle && <p className="max-w-[200px] truncate text-xs text-slate-500">{t.courseTitle}</p>}
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-semibold text-navy-900">{t.name}</p>
                      <p className="text-xs text-slate-500">{t.email}</p>
                      <a href={`tel:+91${t.phone}`} className="inline-flex items-center gap-1 text-xs font-semibold text-brand-ink"><IconPhone className="h-3 w-3" /> {t.phone}</a>
                    </td>
                    <td className="px-4 py-4">
                      <Link href={`/admin/support/${t.id}`} className="line-clamp-2 max-w-sm text-slate-700 hover:text-navy-900">
                        <span className="font-semibold">{last.from === "team" ? "You: " : ""}</span>{last.text}
                      </Link>
                      <p className="mt-0.5 text-xs text-slate-400">{t.messages.length} message{t.messages.length === 1 ? "" : "s"}{t.messages.some((m) => m.files?.length) ? " · has attachments" : ""}</p>
                    </td>
                    <td className="px-4 py-4"><span className={`rounded-full px-2.5 py-0.5 text-xs font-bold whitespace-nowrap ring-1 ${BADGE[t.status]}`}>{BADGE_LABEL[t.status]}</span></td>
                    <td className="px-5 py-4 text-xs whitespace-nowrap text-slate-500">
                      <p className={t.status === "open" ? "font-semibold text-orange-700" : ""}>{timeAgo(t.updatedAt, now)}</p>
                      <p>{formatIST(t.updatedAt)}</p>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <p className="px-6 py-16 text-center text-slate-500">{status === "open" ? "All caught up — no requests waiting for a reply." : "No requests here."}</p>
        )}
        <Pagination p={pg} base={qs({})} noun="requests" />
      </section>
    </>
  );
}

export default function SupportAdminPage({ searchParams }: PageProps<"/admin/support">) {
  return <Suspense fallback={adminSkeleton}><Support searchParams={searchParams} /></Suspense>;
}
