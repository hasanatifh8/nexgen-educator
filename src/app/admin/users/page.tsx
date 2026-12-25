import Link from "next/link";
import { Suspense } from "react";
import { IconSearch } from "@/components/Icons";
import { isAdminEmail, requireAdmin } from "@/lib/dal";
import { SEGMENTS, SEGMENT_META, isSegment, segmentOfAccount } from "@/lib/segments";
import { placeOf } from "@/lib/location";
import { listUsers } from "@/lib/users";
import { AccessDenied, AdminTitle, EmptyState, FilterPills, Pagination, SegmentBadge, adminSkeleton, one, paginate } from "../ui";
import { ProfileBadge } from "./badges";

const FILTERS = [
  { id: "all", label: "All learners" },
  { id: "review", label: "Awaiting review" },
  { id: "requests", label: "Course requests" },
  { id: "incomplete", label: "Profile incomplete" },
] as const;
type Filter = (typeof FILTERS)[number]["id"];

const fmtDay = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric" });

async function Users({ searchParams }: { searchParams: PageProps<"/admin/users">["searchParams"] }) {
  if (!(await requireAdmin("/admin/users"))) return <AccessDenied />;
  const sp = await searchParams;
  const filterParam = one(sp.filter) as Filter | undefined;
  const filter: Filter = FILTERS.some((f) => f.id === filterParam) ? filterParam! : "all";
  const segParam = one(sp.segment);
  const segment = isSegment(segParam) ? segParam : "all";
  const q = (one(sp.q) ?? "").toLowerCase().trim();

  const learners = (await listUsers()).filter((u) => !isAdminEmail(u.email)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const inSegment = learners.filter((u) => segment === "all" || segmentOfAccount(u.accountType) === segment);
  const match = (u: (typeof learners)[number], f: Filter) =>
    f === "review" ? !!u.profile && u.verification.status === "pending" : f === "requests" ? u.requests.length > 0 : f === "incomplete" ? !u.profile && !u.student?.completedAt : true;
  const shown = inSegment
    .filter((u) => match(u, filter))
    .filter((u) => !q || `${u.firstName} ${u.lastName} ${u.email} ${u.profile?.phone ?? u.student?.phone ?? ""} ${placeOf(u) ?? ""} ${u.id}`.toLowerCase().includes(q));
  const p = paginate(shown, sp.page);

  const qs = (patch: Record<string, string>) => {
    const params = new URLSearchParams({ ...(filter !== "all" ? { filter } : {}), ...(segment !== "all" ? { segment } : {}), ...(q ? { q } : {}), ...patch });
    for (const [k, v] of [...params]) if (!v || v === "all") params.delete(k);
    const s = params.toString();
    return s ? `/admin/users?${s}` : "/admin/users";
  };

  return (
    <>
      <AdminTitle eyebrow="Learners" title="Learners" subtitle="Verify profiles, answer course requests and assign free or paid courses." />

      {/* Segment summary */}
      <nav aria-label="Segments" className="mt-6 flex gap-2 overflow-x-auto pb-1">
        {(["all", ...SEGMENTS] as const).map((s) => {
          const active = segment === s;
          const count = s === "all" ? learners.length : learners.filter((u) => segmentOfAccount(u.accountType) === s).length;
          return (
            <Link key={s} href={qs({ segment: s, page: "" })} aria-current={active ? "true" : undefined}
              className={`flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold ring-1 ${active ? "bg-navy-900 text-white ring-navy-900" : "bg-white text-slate-600 ring-slate-200 hover:text-navy-900"}`}>
              {s !== "all" && <span className={`h-2 w-2 rounded-full ${SEGMENT_META[s].dot}`} />}
              {s === "all" ? "Everyone" : SEGMENT_META[s].label}
              <span className="opacity-60 tabular-nums">{count}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-4 flex flex-col gap-3 2xl:flex-row 2xl:items-center 2xl:justify-between">
        <FilterPills options={FILTERS.map((f) => ({ id: f.id, label: f.label, count: inSegment.filter((u) => match(u, f.id)).length }))} active={filter} href={(id) => qs({ filter: id, page: "" })} />
        <form className="flex gap-2" role="search">
          {filter !== "all" && <input type="hidden" name="filter" value={filter} />}
          {segment !== "all" && <input type="hidden" name="segment" value={segment} />}
          <label className="relative">
            <span className="sr-only">Search learners</span>
            <IconSearch className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input name="q" defaultValue={q} placeholder="Search name, email, phone, city, PIN" className="w-64 rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm outline-none focus:border-brand focus:ring-4 focus:ring-sky-100" />
          </label>
          <button className="btn-secondary py-2">Search</button>
        </form>
      </div>

      <div className="card mt-5 overflow-hidden">
        {shown.length === 0 ? (
          <EmptyState title="No learners match" text={q ? "Try a different search." : "Nobody in this list yet."} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="bg-slate-50 text-xs tracking-wide text-slate-500 uppercase">
                <tr><th className="px-5 py-3">Learner</th><th className="px-4 py-3">Segment</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Courses</th><th className="px-4 py-3">Joined</th><th className="px-5 py-3" /></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {p.items.map((u) => {
                  const seg = segmentOfAccount(u.accountType);
                  const place = placeOf(u) ?? u.student?.school ?? "";
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/60">
                      <td className="px-5 py-3.5">
                        <Link href={`/admin/users/${u.id}`} className="flex items-center gap-3">
                          <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-xs font-bold ${SEGMENT_META[seg].soft} ${SEGMENT_META[seg].text}`}>
                            {(u.firstName[0] ?? "").toUpperCase()}{(u.lastName[0] ?? "").toUpperCase()}
                          </span>
                          <span className="min-w-0 max-w-[260px]">
                            <span className="block font-semibold text-navy-900 hover:text-brand-ink">{u.firstName} {u.lastName}</span>
                            <span className="block truncate text-xs text-slate-500">{u.email}{place ? ` · ${place}` : ""}</span>
                          </span>
                        </Link>
                      </td>
                      <td className="px-4 py-3.5"><SegmentBadge segment={seg} short /></td>
                      <td className="px-4 py-3.5"><ProfileBadge user={u} /></td>
                      <td className="px-4 py-3.5 text-slate-600">
                        <span className="whitespace-nowrap"><span className="tabular-nums">{u.assignedCourses.length}</span> assigned</span>
                        {u.requests.length > 0 && <span className="mt-1 block w-fit rounded-full bg-orange-50 px-2 py-0.5 text-xs font-bold whitespace-nowrap text-orange-700 ring-1 ring-orange-200">{u.requests.length} requested</span>}
                        {u.certificates.length > 0 && <span className="mt-0.5 block text-xs text-amber-700">{u.certificates.length} certificate{u.certificates.length === 1 ? "" : "s"}</span>}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-slate-500">{fmtDay(u.createdAt)}</td>
                      <td className="px-4 py-3.5 text-right"><Link href={`/admin/users/${u.id}`} className="rounded-md px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-brand-ink hover:bg-sky-50">Manage →</Link></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <Pagination p={p} base={qs({})} noun="learners" />
      </div>
    </>
  );
}

export default function AdminUsersPage({ searchParams }: PageProps<"/admin/users">) {
  return <Suspense fallback={adminSkeleton}><Users searchParams={searchParams} /></Suspense>;
}
