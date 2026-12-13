import Link from "next/link";
import { Suspense } from "react";
import { IconMail, IconPencil } from "@/components/Icons";
import { requireAdmin } from "@/lib/dal";
import { fmtDate } from "@/lib/learner";
import { listOutreach } from "@/lib/outreach/store";
import { listPromoCodes } from "@/lib/promo";
import ConfirmDelete from "../ConfirmDelete";
import { AccessDenied, AdminTitle, Flash, Pagination, adminSkeleton, paginate } from "../ui";
import { deleteOutreachAction } from "./actions";

async function Outreach({ searchParams }: { searchParams: PageProps<"/admin/outreach">["searchParams"] }) {
  if (!(await requireAdmin("/admin/outreach"))) return <AccessDenied />;
  const [list, codes, sp] = await Promise.all([listOutreach(), listPromoCodes(), searchParams]);
  const byCode = new Map(codes.map((c) => [c.code, c]));
  const pg = paginate(list, sp.page);

  return (
    <>
      <AdminTitle
        title="College outreach"
        subtitle="Email a college’s Training & Placement cell a scholarship offer for its students, with a promo code made just for that college."
        action={<Link href="/admin/outreach/new" className="btn-primary">+ Email a college</Link>}
      />
      <Flash deleted={sp.deleted === "1"} />

      <section className="card mt-6 overflow-x-auto">
        {list.length ? (
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-slate-50 text-xs tracking-wide text-slate-500 uppercase">
              <tr><th className="px-5 py-3">College</th><th className="px-4 py-3">Promo code</th><th className="px-4 py-3">Students enrolled</th><th className="px-4 py-3">Status</th><th className="px-5 py-3 text-right">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pg.items.map((o) => {
                const promo = byCode.get(o.promoCode);
                const last = o.emails?.at(-1);
                return (
                  <tr key={o.id} className="align-top">
                    <td className="px-5 py-4">
                      <Link href={`/admin/outreach/${o.id}`} className="font-semibold text-navy-900 hover:text-brand-ink">{o.college}</Link>
                      <p className="text-xs text-slate-500">{o.shortName} · {o.city}</p>
                      <p className="text-xs text-slate-400">{o.to.join(", ")}</p>
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-mono font-bold text-navy-900">{o.promoCode}</p>
                      <p className="text-xs font-semibold text-orange-700">{o.percent}% off</p>
                      {promo && !promo.active && <p className="text-xs font-semibold text-red-600">Switched off</p>}
                    </td>
                    <td className="px-4 py-4 text-slate-700">
                      {promo ? <>{promo.uses}{promo.maxUses ? <span className="text-slate-400"> / {promo.maxUses}</span> : null}</> : <span className="text-xs text-slate-400">Code created on first send</span>}
                    </td>
                    <td className="px-4 py-4 text-xs">
                      <span className={`rounded-full px-2 py-0.5 font-bold whitespace-nowrap ring-1 ${last ? "bg-sky-50 text-sky-800 ring-sky-200" : "bg-amber-50 text-amber-700 ring-amber-200"}`}>
                        {last ? "Emailed" : "Draft"}
                      </span>
                      {last && <p className="mt-1.5 text-slate-500">Last sent {fmtDate(last.sentAt)}{o.emails!.length > 1 ? ` (${o.emails!.length}×)` : ""}</p>}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <Link href={`/admin/outreach/${o.id}`} className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-navy-900 hover:bg-slate-100">
                          <IconPencil className="h-3.5 w-3.5" /> Open
                        </Link>
                        <ConfirmDelete action={deleteOutreachAction} id={o.id} name={o.college} question={`Delete “${o.college}” from this list? The promo code ${o.promoCode} keeps working; switch it off in Promo codes if you need to.`} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <div className="px-6 py-16 text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-sky-50 text-brand-ink"><IconMail className="h-6 w-6" /></span>
            <p className="mt-3 font-semibold text-navy-900">No colleges yet</p>
            <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
              Type a college’s name, city and placement-cell email. We fill in your scholarship email, make a promo code just for that college, and send it.
            </p>
            <Link href="/admin/outreach/new" className="btn-primary mt-5">Email your first college</Link>
          </div>
        )}
        <Pagination p={pg} base="/admin/outreach" noun="colleges" />
      </section>
    </>
  );
}

export default function OutreachPage({ searchParams }: PageProps<"/admin/outreach">) {
  return <Suspense fallback={adminSkeleton}><Outreach searchParams={searchParams} /></Suspense>;
}
