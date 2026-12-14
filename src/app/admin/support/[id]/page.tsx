import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { IconMail, IconPhone } from "@/components/Icons";
import { formatINR } from "@/lib/catalog";
import { getCatalog } from "@/lib/catalogStore";
import { requireAdmin } from "@/lib/dal";
import { listPaymentOrders } from "@/lib/onlinePayments";
import { SUPPORT_STATUS_LABEL, SUPPORT_TOPICS, getTicket } from "@/lib/support";
import { findUserById } from "@/lib/users";
import Thread from "../../../support/Thread";
import { formatIST } from "../../enquiries/format";
import { AccessDenied, adminSkeleton } from "../../ui";
import { setSupportStatusAction } from "../actions";
import AdminReplyBox from "./AdminReplyBox";

type P = PageProps<"/admin/support/[id]">;

async function Ticket({ params }: { params: P["params"] }) {
  const { id } = await params;
  if (!(await requireAdmin(`/admin/support/${id}`))) return <AccessDenied />;
  await connection();
  const t = await getTicket(id);
  if (!t) notFound();
  const [user, orders, catalog] = await Promise.all([findUserById(t.userId), listPaymentOrders(), getCatalog()]);
  const title = new Map(catalog.courses.map((c) => [c.id, c.title]));
  const attempts = orders.filter((o) => o.userId === t.userId).slice(0, 8);
  const payments = Object.entries(user?.payments ?? {});

  return (
    <>
      <Link href="/admin/support" className="text-sm font-semibold text-brand-ink hover:underline">← All requests</Link>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-3xl font-bold tracking-tight text-navy-900"><span className="font-mono">{t.number}</span> · {SUPPORT_TOPICS[t.topic].label}</h1>
          <p className="mt-1 text-slate-600">
            {SUPPORT_STATUS_LABEL[t.status]} · raised {formatIST(t.createdAt)}{t.courseTitle ? ` · ${t.courseTitle}` : ""}{t.reference ? ` · Ref ${t.reference}` : ""}
          </p>
        </div>
        <form action={setSupportStatusAction} className="flex gap-2">
          <input type="hidden" name="id" value={t.id} />
          {t.status !== "resolved" ? (
            <button name="status" value="resolved" className="btn-secondary px-4 py-2 text-sm">Mark resolved</button>
          ) : (
            <button name="status" value="open" className="btn-secondary px-4 py-2 text-sm">Reopen</button>
          )}
        </form>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-6">
          <div className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200 sm:p-5">
            <Thread ticket={t} viewer="team" fileHref={(stored) => `/admin/support/${t.id}/file?n=${encodeURIComponent(stored)}`} />
          </div>
          <AdminReplyBox ticketId={t.id} resolved={t.status === "resolved"} />
        </div>

        <aside className="space-y-5">
          <section className="card p-5">
            <h2 className="font-display font-bold text-navy-900">Learner</h2>
            <p className="mt-2 font-semibold text-navy-900">{t.name}</p>
            <a href={`mailto:${t.email}`} className="mt-1 flex items-center gap-1.5 text-sm text-brand-ink hover:underline"><IconMail className="h-4 w-4" /> {t.email}</a>
            <a href={`tel:+91${t.phone}`} className="mt-1 flex items-center gap-1.5 text-sm text-brand-ink hover:underline"><IconPhone className="h-4 w-4" /> {t.phone}</a>
            {!t.phoneMatched && <p className="mt-1 text-xs text-amber-700">No phone was saved on this account, so only the email was matched.</p>}
            {user && <Link href={`/admin/users/${user.id}`} className="btn-secondary mt-4 w-full py-2 text-sm">Open learner record</Link>}
          </section>

          <section className="card p-5">
            <h2 className="font-display font-bold text-navy-900">Courses</h2>
            {user?.assignedCourses.length ? (
              <ul className="mt-2 space-y-1 text-sm text-slate-700">{user.assignedCourses.map((c) => <li key={c}>✓ {title.get(c) ?? c}</li>)}</ul>
            ) : <p className="mt-2 text-sm text-slate-500">No courses open yet.</p>}
            {user?.requests.length ? <p className="mt-2 text-xs text-amber-700">Waiting for approval: {user.requests.map((r) => title.get(r.courseId) ?? r.courseId).join(", ")}</p> : null}
          </section>

          <section className="card p-5">
            <h2 className="font-display font-bold text-navy-900">Payments</h2>
            {payments.length ? (
              <ul className="mt-2 space-y-2 text-sm">
                {payments.map(([cid, p]) => (
                  <li key={cid} className="rounded-lg bg-slate-50 px-3 py-2">
                    <p className="font-semibold text-navy-900">{title.get(cid) ?? cid}</p>
                    <p className="text-xs text-slate-600">{p.status}{p.amount ? ` · ${formatINR(p.amount)}` : ""}{p.method ? ` · ${p.method}` : ""}{p.paidAt ? ` · ${formatIST(p.paidAt)}` : ""}</p>
                    {p.reference && <p className="font-mono text-xs break-all text-slate-500">Ref {p.reference}{p.orderId ? ` · ${p.orderId}` : ""}</p>}
                  </li>
                ))}
              </ul>
            ) : <p className="mt-2 text-sm text-slate-500">No payments recorded.</p>}
            {attempts.length > 0 && (
              <>
                <h3 className="mt-4 text-xs font-bold tracking-wide text-slate-500 uppercase">Online payment attempts</h3>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-600">
                  {attempts.map((o) => (
                    <li key={o.orderId}>
                      <span className={`mr-1.5 rounded px-1.5 py-0.5 font-bold ${o.status === "paid" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{o.status === "paid" ? "PAID" : "not paid"}</span>
                      {formatINR(o.amount / 100)} · {o.courseTitle} · {formatIST(o.createdAt)}
                      <span className="block font-mono text-[11px] text-slate-400">{o.orderId}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-xs text-slate-500">“not paid” means the learner opened checkout but the gateway hasn’t confirmed money for that order.</p>
              </>
            )}
          </section>
        </aside>
      </div>
    </>
  );
}

export default function SupportTicketAdminPage({ params }: P) {
  return <Suspense fallback={adminSkeleton}><Ticket params={params} /></Suspense>;
}
