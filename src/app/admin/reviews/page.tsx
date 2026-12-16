import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { IconBadge, IconStar } from "@/components/Icons";
import { requireAdmin } from "@/lib/dal";
import { listReviews, type ReviewStatus } from "@/lib/reviews";
import { listUsers } from "@/lib/users";
import ConfirmDelete from "../ConfirmDelete";
import { formatIST } from "../enquiries/format";
import { AccessDenied, AdminTitle, EmptyState, FilterPills, Pagination, adminSkeleton, one, paginate } from "../ui";
import { deleteReviewAction, removeReviewPhotoAction, setReviewStatusAction } from "./actions";

type Filter = ReviewStatus | "all";

const STATUS: Record<ReviewStatus, { label: string; style: string }> = {
  pending: { label: "Waiting for approval", style: "bg-orange-50 text-orange-700 ring-orange-200" },
  published: { label: "Published", style: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  hidden: { label: "Unpublished", style: "bg-slate-100 text-slate-600 ring-slate-200" },
};

const FLASH: Record<string, string> = {
  published: "Review published. It is now on the home page.",
  unpublished: "Review unpublished. It is no longer shown on the website.",
  "photo-removed": "Photo removed. The review text stays as it is.",
  deleted: "Review deleted.",
};

function Stars({ n }: { n: number }) {
  return (
    <span className="flex items-center gap-0.5" role="img" aria-label={`${n} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => <IconStar key={i} className={`h-4 w-4 ${i <= n ? "fill-amber-400 text-amber-500" : "text-slate-300"}`} />)}
    </span>
  );
}

async function Reviews({ searchParams }: { searchParams: PageProps<"/admin/reviews">["searchParams"] }) {
  if (!(await requireAdmin("/admin/reviews"))) return <AccessDenied />;
  await connection();
  const sp = await searchParams;
  const filter = (one(sp.status) ?? "pending") as Filter;
  const flash = FLASH[one(sp.done) ?? ""];

  const [all, users] = await Promise.all([listReviews(), listUsers()]);
  const byId = new Map(users.map((u) => [u.id, u]));
  const count = (s: Filter) => (s === "all" ? all.length : all.filter((r) => r.status === s).length);
  const shown = all.filter((r) => filter === "all" || r.status === filter);
  const pg = paginate(shown, sp.page, 15);
  const back = `/admin/reviews?status=${filter}${pg.page > 1 ? `&page=${pg.page}` : ""}`;

  return (
    <>
      <AdminTitle
        title="Learner reviews"
        subtitle="Reviews written by learners who earned a certificate. Nothing appears on the website until you publish it. You can unpublish or delete a review at any time."
      />

      {flash && <p role="status" className="mt-6 rounded-lg bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 ring-1 ring-emerald-200">{flash}</p>}

      <div className="mt-6">
        <FilterPills<Filter>
          options={[
            { id: "pending", label: "Waiting", count: count("pending") },
            { id: "published", label: "Published", count: count("published") },
            { id: "hidden", label: "Unpublished", count: count("hidden") },
            { id: "all", label: "All", count: count("all") },
          ]}
          active={filter}
          href={(id) => `/admin/reviews?status=${id}`}
        />
      </div>

      <div className="mt-6 space-y-4">
        {pg.items.length === 0 && (
          <EmptyState
            title={filter === "pending" ? "No reviews waiting" : "No reviews here yet"}
            text="Learners are asked for a review on their Certificates page after they earn a certificate."
          />
        )}
        {pg.items.map((r) => {
          const u = byId.get(r.userId);
          const stillHeld = !!u?.certificates.some((c) => c.credentialId === r.credentialId);
          return (
            <article key={r.id} className={`card p-5 ${r.status === "pending" ? "border-l-4 border-l-accent" : ""}`}>
              <div className="grid gap-5 lg:grid-cols-[1fr_240px]">
                <div className="flex min-w-0 gap-4">
                  {r.photo ? (
                    // eslint-disable-next-line @next/next/no-img-element -- private photo served by an auth-checked route
                    <img src={`/reviews/${r.id}/photo?v=${encodeURIComponent(r.updatedAt)}`} alt={`Photo of ${r.displayName}`} width={64} height={64} className="h-16 w-16 shrink-0 rounded-full object-cover ring-1 ring-slate-200" />
                  ) : (
                    <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-slate-100 font-display text-xl font-bold text-slate-500" aria-hidden="true">{r.displayName[0]}</span>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Stars n={r.rating} />
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${STATUS[r.status].style}`}>{STATUS[r.status].label}</span>
                      {r.minor && <span className="rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-semibold text-violet-700 ring-1 ring-violet-200">Under 18 · first name only</span>}
                      {!stillHeld && <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-700 ring-1 ring-red-200">Certificate revoked · not shown</span>}
                    </div>
                    <p className="mt-3 whitespace-pre-line text-slate-800">“{r.text}”</p>
                    <p className="mt-3 text-sm">
                      <span className="font-semibold text-navy-900">{r.displayName}</span>
                      <span className="text-slate-600"> · {r.roleLine}{r.place ? ` · ${r.place}` : ""}</span>
                    </p>
                    <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                      <span className="flex items-center gap-1"><IconBadge className="h-3.5 w-3.5" /> {r.programTitle}</span>
                      <Link href={`/verify/${r.credentialId}`} className="font-semibold text-brand-ink hover:underline">{r.credentialId}</Link>
                      {u && <Link href={`/admin/users/${u.id}`} className="font-semibold text-brand-ink hover:underline">{u.firstName} {u.lastName} · {u.email}</Link>}
                      <span>Sent {formatIST(r.updatedAt)}</span>
                      {r.reviewedBy && r.reviewedAt && <span>Last action by {r.reviewedBy}, {formatIST(r.reviewedAt)}</span>}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-2 rounded-xl bg-slate-50 p-3 ring-1 ring-slate-100">
                  {r.status !== "published" ? (
                    <form action={setReviewStatusAction}>
                      <input type="hidden" name="id" value={r.id} />
                      <input type="hidden" name="back" value={back} />
                      <input type="hidden" name="status" value="published" />
                      <button className="btn-primary w-full py-2" disabled={!stillHeld}>Publish</button>
                    </form>
                  ) : (
                    <form action={setReviewStatusAction}>
                      <input type="hidden" name="id" value={r.id} />
                      <input type="hidden" name="back" value={back} />
                      <input type="hidden" name="status" value="hidden" />
                      <button className="btn-secondary w-full py-2">Unpublish</button>
                    </form>
                  )}
                  {r.status === "pending" && (
                    <form action={setReviewStatusAction}>
                      <input type="hidden" name="id" value={r.id} />
                      <input type="hidden" name="back" value={back} />
                      <input type="hidden" name="status" value="hidden" />
                      <button className="btn-secondary w-full py-2">Don’t publish</button>
                    </form>
                  )}
                  {r.photo && (
                    <form action={removeReviewPhotoAction}>
                      <input type="hidden" name="id" value={r.id} />
                      <input type="hidden" name="back" value={back} />
                      <button className="w-full rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-white">Remove photo only</button>
                    </form>
                  )}
                  <div className="flex justify-center">
                    <ConfirmDelete action={deleteReviewAction} id={r.id} name={`review by ${r.displayName}`} label="Delete review" />
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <Pagination p={pg} base={`/admin/reviews?status=${filter}`} noun="reviews" />
    </>
  );
}

export default function ReviewsPage(props: PageProps<"/admin/reviews">) {
  return <Suspense fallback={adminSkeleton}><Reviews searchParams={props.searchParams} /></Suspense>;
}
