import Link from "next/link";
import { Suspense } from "react";
import { IconDownload, IconImage, IconPencil } from "@/components/Icons";
import { getCatalog } from "@/lib/catalogStore";
import { requireAdmin } from "@/lib/dal";
import { fmtDate } from "@/lib/learner";
import { listPosters } from "@/lib/posters/store";
import ConfirmDelete from "../ConfirmDelete";
import { AccessDenied, AdminTitle, Flash, Pagination, adminSkeleton, paginate } from "../ui";
import { deletePosterAction } from "./actions";

async function Posters({ searchParams }: { searchParams: PageProps<"/admin/posters">["searchParams"] }) {
  if (!(await requireAdmin("/admin/posters"))) return <AccessDenied />;
  const [list, catalog, sp] = await Promise.all([listPosters(), getCatalog(), searchParams]);
  const titles = new Map(catalog.courses.map((c) => [c.id, c.title]));
  const pg = paginate(list, sp.page);

  return (
    <>
      <AdminTitle
        title="Partner posters"
        subtitle="Make a print-ready A4 poster for a school or coaching centre: their logo, your courses at today’s prices, their promo code, and QR codes that open each course."
        action={<Link href="/admin/posters/new" className="btn-primary">+ New poster</Link>}
      />
      <Flash deleted={sp.deleted === "1"} />

      {list.length ? (
        <>
          <section className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {pg.items.map((p) => {
              const name = p.partnerName || "Untitled poster";
              return (
                <article key={p.id} className="card flex flex-col overflow-hidden">
                  <Link href={`/admin/posters/${p.id}`} className="block bg-slate-100 p-4">
                    {/* eslint-disable-next-line @next/next/no-img-element -- drawn on request by the admin image route */}
                    <img src={`/admin/posters/${p.id}/image?w=400&v=${encodeURIComponent(p.updatedAt)}`} alt={`Poster for ${name}`} loading="lazy" className="mx-auto aspect-[1240/1754] w-full max-w-[260px] rounded bg-white object-cover shadow" />
                  </Link>
                  <div className="flex flex-1 flex-col p-4">
                    <Link href={`/admin/posters/${p.id}`} className="font-semibold text-navy-900 hover:text-brand-ink">{name}</Link>
                    <p className="mt-0.5 text-xs text-slate-500">{p.courseIds.map((id) => titles.get(id) ?? id).join(" · ")}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {p.promoCode ? <><span className="font-mono font-bold text-navy-900">{p.promoCode}</span> · {p.percent}% off · </> : null}saved {fmtDate(p.updatedAt)}
                    </p>
                    <div className="mt-auto flex items-center gap-1 pt-3">
                      <Link href={`/admin/posters/${p.id}`} className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-semibold text-navy-900 hover:bg-slate-100"><IconPencil className="h-3.5 w-3.5" /> Edit</Link>
                      <a href={`/admin/posters/${p.id}/image?w=2480&download=1`} className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-semibold text-navy-900 hover:bg-slate-100"><IconDownload className="h-3.5 w-3.5" /> HD PNG</a>
                      <span className="ml-auto"><ConfirmDelete action={deletePosterAction} id={p.id} name={name} question={`Delete the poster for “${name}”? Printed copies keep working; the promo code stays in Promo codes.`} /></span>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
          <div className="card mt-5"><Pagination p={pg} base="/admin/posters" noun="posters" /></div>
        </>
      ) : (
        <section className="card mt-6 px-6 py-16 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-sky-50 text-brand-ink"><IconImage className="h-6 w-6" /></span>
          <p className="mt-3 font-semibold text-navy-900">No posters yet</p>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">Type a school or coaching centre’s name, upload its logo and pick the courses. You get an HD poster with working QR codes, ready to print or send on WhatsApp.</p>
          <Link href="/admin/posters/new" className="btn-primary mt-5">Make your first poster</Link>
        </section>
      )}
    </>
  );
}

export default function PostersPage({ searchParams }: PageProps<"/admin/posters">) {
  return <Suspense fallback={adminSkeleton}><Posters searchParams={searchParams} /></Suspense>;
}
