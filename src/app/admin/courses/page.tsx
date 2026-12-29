import Link from "next/link";
import { Suspense } from "react";
import { IconSearch } from "@/components/Icons";
import { allLessons, formatINR, launchLabel, priceShort, totalPayable } from "@/lib/catalog";
import { getCatalog } from "@/lib/catalogStore";
import { isAdminEmail, requireAdmin } from "@/lib/dal";
import { getLaunchInterest } from "@/lib/launchInterest";
import { SEGMENTS, SEGMENT_META, isSegment, segmentOfCourse, type Segment } from "@/lib/segments";
import { listUsers } from "@/lib/users";
import { deleteCourseAction, emailWaitingListAction, openCourseNowAction, setCourseDisabledAction } from "../actions";
import ConfirmDelete from "../ConfirmDelete";
import { AccessDenied, AdminTitle, EmptyState, FilterPills, Flash, Pagination, SegmentBadge, adminSkeleton, one, paginate } from "../ui";

const STATUSES = [
  { id: "all", label: "All" },
  { id: "live", label: "Live" },
  { id: "soon", label: "Starting soon" },
  { id: "disabled", label: "Disabled" },
  { id: "free", label: "Free" },
  { id: "paid", label: "Paid" },
  { id: "empty", label: "No lessons" },
  { id: "waiting", label: "Waiting list" },
] as const;
type Status = (typeof STATUSES)[number]["id"];

async function Courses({ searchParams }: { searchParams: PageProps<"/admin/courses">["searchParams"] }) {
  if (!(await requireAdmin("/admin/courses"))) return <AccessDenied />;
  const sp = await searchParams;
  const [{ programs, courses }, interest, users] = await Promise.all([getCatalog(), getLaunchInterest(), listUsers()]);
  const programById = Object.fromEntries(programs.map((p) => [p.id, p]));
  const learners = users.filter((u) => !isAdminEmail(u.email));

  const segParam = one(sp.segment);
  const segment: Segment | "all" = isSegment(segParam) ? segParam : "all";
  const statusParam = one(sp.status) as Status | undefined;
  const status: Status = STATUSES.some((s) => s.id === statusParam) ? statusParam! : "all";
  const q = (one(sp.q) ?? "").trim().toLowerCase();

  const waitingFor = (id: string) => interest[id]?.length ?? 0;
  const lessonsOf = (c: (typeof courses)[number]) => allLessons(c).length;
  const matchStatus = (c: (typeof courses)[number], s: Status) =>
    s === "all" ? true
    : s === "live" ? !c.disabled && !c.launch
    : s === "soon" ? !!c.launch
    : s === "disabled" ? !!c.disabled
    : s === "free" ? c.price === 0
    : s === "paid" ? c.price > 0
    : s === "empty" ? !c.disabled && lessonsOf(c) === 0
    : waitingFor(c.id) > 0;

  const order = (s: Segment) => SEGMENTS.indexOf(s);
  const inSegment = courses.filter((c) => segment === "all" || segmentOfCourse(c) === segment);
  const filtered = inSegment
    .filter((c) => matchStatus(c, status))
    .filter((c) => !q || `${c.title} ${c.category} ${programById[c.programId]?.title ?? ""} ${c.id}`.toLowerCase().includes(q))
    .sort((a, b) => order(segmentOfCourse(a)) - order(segmentOfCourse(b)) || a.title.localeCompare(b.title));
  const p = paginate(filtered, sp.page);

  const segCount = (s: Segment | "all") => (s === "all" ? courses.length : courses.filter((c) => segmentOfCourse(c) === s).length);
  const enrolled = (id: string) => learners.filter((u) => u.assignedCourses.includes(id)).length;
  const requested = (id: string) => learners.filter((u) => u.requests.some((r) => r.courseId === id)).length;

  const qs = (patch: Record<string, string>) => {
    const params = new URLSearchParams({ ...(segment !== "all" ? { segment } : {}), ...(status !== "all" ? { status } : {}), ...(q ? { q } : {}), ...patch });
    for (const [k, v] of [...params]) if (!v || v === "all") params.delete(k);
    const s = params.toString();
    return s ? `/admin/courses?${s}` : "/admin/courses";
  };

  return (
    <>
      <AdminTitle
        eyebrow="Catalog"
        title="Courses"
        subtitle="Every course, grouped by who it’s for. Set fees and availability, build content, and see how many learners each course has."
        action={<Link href="/admin/courses/new" className="btn-primary">+ New course</Link>}
      />
      <Flash saved={one(sp.saved)} deleted={sp.deleted === "1"} error={one(sp.error)} />
      {(one(sp.opened) || one(sp.notified)) && (
        <p role="status" className="mt-6 rounded-lg bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 ring-1 ring-emerald-200">
          {one(sp.opened)
            ? `“${one(sp.opened)}” is open for enrollment now.`
            : `Emailed ${one(sp.notified)} learner${one(sp.notified) === "1" ? "" : "s"} that “${one(sp.course)}” is open.`}
        </p>
      )}
      {(one(sp.disabled) || one(sp.enabled)) && (
        <p role="status" className="mt-6 rounded-lg bg-sky-50 px-4 py-3 text-sm font-medium text-sky-900 ring-1 ring-sky-100">
          {one(sp.disabled)
            ? `“${one(sp.disabled)}” is disabled. It is hidden from the website, the course finder and new requests; learners already assigned keep access.`
            : `“${one(sp.enabled)}” is enabled and visible on the website again.`}
        </p>
      )}

      {/* Segment tabs */}
      <nav aria-label="Segments" className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {(["all", ...SEGMENTS] as const).map((s) => {
          const active = segment === s;
          const m = s === "all" ? null : SEGMENT_META[s];
          return (
            <Link
              key={s}
              href={qs({ segment: s, page: "" })}
              aria-current={active ? "true" : undefined}
              className={`relative overflow-hidden rounded-xl p-3.5 ring-1 transition ${active ? "bg-navy-900 text-white shadow-md ring-navy-900" : "bg-white ring-slate-200 hover:ring-slate-300"}`}
            >
              {m && <span className={`absolute inset-x-0 top-0 h-1 ${m.bar}`} />}
              <span className={`flex items-center gap-1.5 text-xs font-semibold ${active ? "text-sky-200" : "text-slate-500"}`}>
                {m && <span className={`h-2 w-2 rounded-full ${m.dot}`} />} {s === "all" ? "All segments" : m!.label}
              </span>
              <span className="mt-1 block font-display text-2xl font-bold tabular-nums">{segCount(s)}</span>
              <span className={`text-[11px] ${active ? "text-slate-300" : "text-slate-400"}`}>course{segCount(s) === 1 ? "" : "s"}</span>
            </Link>
          );
        })}
      </nav>

      {/* Status + search */}
      <div className="mt-5 flex flex-col gap-3 2xl:flex-row 2xl:items-center 2xl:justify-between">
        <FilterPills
          options={STATUSES.map((s) => ({ id: s.id, label: s.label, count: inSegment.filter((c) => matchStatus(c, s.id)).length }))}
          active={status}
          href={(id) => qs({ status: id, page: "" })}
        />
        <form className="flex gap-2" role="search">
          {segment !== "all" && <input type="hidden" name="segment" value={segment} />}
          {status !== "all" && <input type="hidden" name="status" value={status} />}
          <label className="relative">
            <span className="sr-only">Search courses</span>
            <IconSearch className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input name="q" defaultValue={q} placeholder="Search title, program, category" className="w-64 rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm outline-none focus:border-brand focus:ring-4 focus:ring-sky-100" />
          </label>
          <button className="btn-secondary py-2">Search</button>
        </form>
      </div>

      <div className="card mt-5 overflow-hidden">
        {filtered.length === 0 ? (
          <EmptyState
            title="No courses match"
            text={q || status !== "all" ? "Try another filter or clear the search." : "There are no courses in this segment yet."}
            action={<Link href={segment === "all" ? "/admin/courses/new" : "/admin/courses"} className="btn-secondary">{segment === "all" ? "+ New course" : "Show all segments"}</Link>}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] text-left text-sm">
              <thead className="bg-slate-50 text-xs tracking-wide text-slate-500 uppercase">
                <tr>
                  <th className="min-w-[280px] px-5 py-3">Course</th><th className="w-[130px] px-4 py-3">Segment</th><th className="px-4 py-3">Fee</th>
                  <th className="px-4 py-3">Content</th><th className="px-4 py-3">Learners</th><th className="w-[200px] px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {p.items.map((c, i) => {
                  const seg = segmentOfCourse(c);
                  const prog = programById[c.programId];
                  const n = lessonsOf(c);
                  const showHeader = segment === "all" && (i === 0 || segmentOfCourse(p.items[i - 1]) !== seg);
                  const segTotal = filtered.filter((x) => segmentOfCourse(x) === seg).length;
                  return [
                    showHeader && (
                      <tr key={`h-${seg}`} className={SEGMENT_META[seg].soft}>
                        <td colSpan={6} className="px-5 py-2">
                          <span className={`flex items-center gap-2 text-xs font-bold tracking-wide uppercase ${SEGMENT_META[seg].text}`}>
                            <span className={`h-2 w-2 rounded-full ${SEGMENT_META[seg].dot}`} /> {SEGMENT_META[seg].label}
                            <span className="font-semibold text-slate-500 normal-case">· {segTotal} course{segTotal === 1 ? "" : "s"}</span>
                          </span>
                        </td>
                      </tr>
                    ),
                    <tr key={c.id} className={`border-t border-slate-100 align-top ${c.disabled ? "bg-slate-50/80 text-slate-400" : "hover:bg-slate-50/50"}`}>
                      <td className="px-5 py-4">
                        <p className="flex flex-wrap items-center gap-2 font-semibold text-navy-900">
                          <Link href={`/admin/courses/${c.id}`} className="hover:text-brand-ink">{c.title}</Link>
                          {c.disabled && <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[11px] font-bold text-slate-600">Disabled</span>}
                          {c.launch && <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[11px] font-bold whitespace-nowrap text-violet-700 ring-1 ring-violet-200">{launchLabel(c.launch)}</span>}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">{prog?.title ?? <span className="text-red-600">Missing program</span>} · {c.level}</p>
                        {waitingFor(c.id) > 0 ? (
                          <Link href={`/admin/courses/${c.id}/waitlist`} className="mt-1 inline-block text-xs font-semibold text-violet-700 hover:underline">{waitingFor(c.id)} waiting to be notified →</Link>
                        ) : c.launch ? (
                          <Link href={`/admin/courses/${c.id}/waitlist`} className="mt-1 inline-block text-xs text-slate-400 hover:text-violet-700 hover:underline">Waiting list (0)</Link>
                        ) : null}
                      </td>
                      <td className="px-4 py-4">
                        <SegmentBadge segment={seg} short />
                        <p className="mt-1 text-[11px] text-slate-400">{c.category}</p>
                      </td>
                      <td className="px-4 py-4">
                        {c.price === 0 ? (
                          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 ring-1 ring-emerald-100">Free</span>
                        ) : (
                          <>
                            <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-bold whitespace-nowrap text-orange-700 ring-1 ring-orange-100">{priceShort(c.price, c.platformFee)}</span>
                            <span className="mt-1 block text-xs whitespace-nowrap text-slate-500">{formatINR(totalPayable(c.price, c.platformFee))} {c.platformFee === undefined ? "incl. GST" : "in total"}</span>
                          </>
                        )}
                      </td>
                      <td className="px-4 py-4 text-slate-600">
                        {n ? <><span className="block font-semibold whitespace-nowrap text-navy-900">{n} lessons</span><span className="text-xs whitespace-nowrap text-slate-500">in {c.modules.length} module{c.modules.length === 1 ? "" : "s"}</span></> : <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap text-amber-700 ring-1 ring-amber-200">No lessons</span>}
                      </td>
                      <td className="px-4 py-4">
                        <Link href={`/admin/progress?course=${c.id}`} className="font-semibold text-navy-900 tabular-nums hover:text-brand-ink">{enrolled(c.id)}</Link>
                        <span className="text-xs text-slate-500"> enrolled</span>
                        {requested(c.id) > 0 && <span className="mt-0.5 block text-xs font-semibold text-orange-700">{requested(c.id)} requesting</span>}
                      </td>
                      <td className="px-5 py-4">
                        <div className="ml-auto grid w-40 grid-cols-2 gap-1 text-center [&_button]:w-full">
                          <Link href={`/admin/courses/${c.id}`} className="rounded-md px-2.5 py-1.5 text-xs font-semibold text-navy-900 ring-1 ring-slate-200 hover:bg-slate-100">Edit</Link>
                          <Link href={`/admin/courses/${c.id}/content`} className="rounded-md px-2.5 py-1.5 text-xs font-semibold text-brand-ink ring-1 ring-sky-200 hover:bg-sky-50">Content</Link>
                          {c.launch && (
                            <form action={openCourseNowAction} className="col-span-2">
                              <input type="hidden" name="id" value={c.id} />
                              <button type="submit" title="Open this course for enrollment today" className="rounded-md px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-violet-700 hover:bg-violet-50">Open now</button>
                            </form>
                          )}
                          {!c.launch && !c.disabled && waitingFor(c.id) > 0 && (
                            <form action={emailWaitingListAction} className="col-span-2">
                              <input type="hidden" name="id" value={c.id} />
                              <button type="submit" title="Tell everyone on the waiting list that this course is open" className="rounded-md px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-violet-700 hover:bg-violet-50">Email {waitingFor(c.id)} waiting</button>
                            </form>
                          )}
                          <form action={setCourseDisabledAction}>
                            <input type="hidden" name="id" value={c.id} />
                            <input type="hidden" name="disabled" value={c.disabled ? "0" : "1"} />
                            <button type="submit" title={c.disabled ? "Show this course on the website again" : "Hide from the website; assigned learners keep access"} className={`rounded-md px-2.5 py-1.5 text-xs font-semibold ${c.disabled ? "text-emerald-700 hover:bg-emerald-50" : "text-amber-700 hover:bg-amber-50"}`}>
                              {c.disabled ? "Enable" : "Disable"}
                            </button>
                          </form>
                          <ConfirmDelete action={deleteCourseAction} id={c.id} name={c.title} />
                        </div>
                      </td>
                    </tr>,
                  ];
                })}
              </tbody>
            </table>
          </div>
        )}
        <Pagination p={p} base={qs({})} noun="courses" />
      </div>
      <p className="mt-3 text-xs text-slate-500">A course’s segment follows its program’s category. To move a course to another segment, put it in a program from that segment, or change the program’s category.</p>
    </>
  );
}

export default function AdminCoursesPage({ searchParams }: PageProps<"/admin/courses">) {
  return <Suspense fallback={adminSkeleton}><Courses searchParams={searchParams} /></Suspense>;
}
