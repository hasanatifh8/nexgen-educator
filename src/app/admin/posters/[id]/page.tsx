import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getCatalog } from "@/lib/catalogStore";
import { requireAdmin } from "@/lib/dal";
import { fmtDate } from "@/lib/learner";
import { getPoster } from "@/lib/posters/store";
import ConfirmDelete from "../../ConfirmDelete";
import { AccessDenied, adminSkeleton } from "../../ui";
import PosterEditor from "../PosterEditor";
import { deletePosterAction } from "../actions";
import { posterCourseOptions } from "../data";

type P = PageProps<"/admin/posters/[id]">;

async function EditPoster({ params }: { params: P["params"] }) {
  const { id } = await params;
  if (!(await requireAdmin(`/admin/posters/${id}`))) return <AccessDenied />;
  const [p, catalog] = await Promise.all([getPoster(id), getCatalog()]);
  if (!p) notFound();
  const { id: _id, createdAt, updatedAt, ...input } = p;
  const name = p.partnerName || "this poster";

  return (
    <>
      <Link href="/admin/posters" className="text-sm font-semibold text-brand-ink hover:underline">← All posters</Link>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-3xl font-bold tracking-tight text-navy-900">{p.partnerName || "Untitled poster"}</h1>
          <p className="mt-1 text-slate-600">Created {fmtDate(createdAt)}{updatedAt !== createdAt ? ` · last saved ${fmtDate(updatedAt)}` : ""}</p>
        </div>
        <ConfirmDelete action={deletePosterAction} id={_id} name={name} label="Delete" question={`Delete the poster for “${name}”? Printed copies keep working; the promo code stays in Promo codes.`} />
      </div>
      <div className="mt-6">
        <PosterEditor key={_id} savedId={_id} initial={input} courses={posterCourseOptions(catalog)} />
      </div>
    </>
  );
}

export default function EditPosterPage({ params }: P) {
  return <Suspense fallback={adminSkeleton}><EditPoster params={params} /></Suspense>;
}
