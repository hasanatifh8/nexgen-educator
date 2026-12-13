import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getCatalog } from "@/lib/catalogStore";
import { requireAdmin } from "@/lib/dal";
import { fmtDate } from "@/lib/learner";
import { getOutreach } from "@/lib/outreach/store";
import { getPromoCode } from "@/lib/promo";
import ConfirmDelete from "../../ConfirmDelete";
import { AccessDenied, adminSkeleton } from "../../ui";
import OutreachEditor from "../OutreachEditor";
import { deleteOutreachAction } from "../actions";
import { outreachBrand, outreachCourses } from "../data";

type P = PageProps<"/admin/outreach/[id]">;

async function EditOutreach({ params }: { params: P["params"] }) {
  const { id } = await params;
  if (!(await requireAdmin(`/admin/outreach/${id}`))) return <AccessDenied />;
  const [o, catalog, brand] = await Promise.all([getOutreach(id), getCatalog(), outreachBrand()]);
  if (!o) notFound();
  const promo = await getPromoCode(o.promoCode);
  const { emails, createdAt, to, cc, college, shortName, city, courseId, percent, promoCode, codeExpiresOn, maxUses, subject, message } = o;
  const rest = { college, shortName, city, courseId, percent, promoCode, codeExpiresOn, maxUses, subject, message };

  return (
    <>
      <Link href="/admin/outreach" className="text-sm font-semibold text-brand-ink hover:underline">← All colleges</Link>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-3xl font-bold tracking-tight text-navy-900">{o.college}</h1>
          <p className="mt-1 text-slate-600">{o.city} · created {fmtDate(createdAt)}{emails?.length ? ` · emailed ${emails.length}×` : " · not emailed yet"}</p>
        </div>
        <ConfirmDelete action={deleteOutreachAction} id={o.id} name={o.college} label="Delete" question={`Delete “${o.college}” from this list? The promo code ${o.promoCode} keeps working; switch it off in Promo codes if you need to.`} />
      </div>
      <div className="mt-6">
        <OutreachEditor
          key={o.id}
          savedId={o.id}
          initial={{ ...rest, to: to.join(", "), cc: cc.join(", ") }}
          courses={outreachCourses(catalog)}
          brand={brand}
          emails={emails}
          codeUses={promo ? { uses: promo.uses, maxUses: promo.maxUses } : undefined}
        />
      </div>
    </>
  );
}

export default function EditOutreachPage({ params }: P) {
  return <Suspense fallback={adminSkeleton}><EditOutreach params={params} /></Suspense>;
}
