import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { IconDownload, IconEye, IconFile, IconPhone } from "@/components/Icons";
import { APPLICATION_STATUSES, JOBS, listApplications, type ApplicationStatus } from "@/lib/careers";
import { requireAdmin } from "@/lib/dal";
import { updateApplicationAction } from "../actions";
import { formatIST, requestTime, timeAgo } from "../enquiries/format";
import { AccessDenied, AdminTitle, Pagination, adminSkeleton, one, paginate } from "../ui";

const STATUS_STYLE: Record<ApplicationStatus, string> = {
  new: "bg-orange-50 text-orange-700 ring-orange-200",
  shortlisted: "bg-sky-50 text-sky-700 ring-sky-200",
  interview: "bg-violet-50 text-violet-700 ring-violet-200",
  offer: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  rejected: "bg-slate-100 text-slate-600 ring-slate-200",
};
const LABEL: Record<ApplicationStatus, string> = { new: "New", shortlisted: "Shortlisted", interview: "Interview", offer: "Offer", rejected: "Not selected" };

async function Applications({ searchParams }: { searchParams: PageProps<"/admin/careers">["searchParams"] }) {
  if (!(await requireAdmin("/admin/careers"))) return <AccessDenied />;
  await connection();
  const sp = await searchParams;
  const status = one(sp.status) ?? "new";
  const job = one(sp.job) ?? "";
  const q = (one(sp.q) ?? "").trim().toLowerCase();
  const openId = one(sp.open);

  const all = await listApplications();
  const now = requestTime();
  const counts = Object.fromEntries([["all", all.length], ...APPLICATION_STATUSES.map((s) => [s, all.filter((a) => a.status === s).length])]);
  const shown = all
    .filter((a) => (openId ? a.id === openId : true))
    .filter((a) => openId || status === "all" || a.status === status)
    .filter((a) => !job || a.jobId === job)
    .filter((a) => !q || `${a.name} ${a.email} ${a.phone} ${a.city} ${a.college ?? ""} ${a.currentRole ?? ""}`.toLowerCase().includes(q));
  const qs = (patch: Record<string, string>) => `/admin/careers?${new URLSearchParams({ status, ...(job ? { job } : {}), ...(q ? { q } : {}), ...patch })}`;
  const pg = paginate(shown, sp.page, 15);
  const back = qs(pg.page > 1 ? { page: String(pg.page) } : {});

  return (
    <>
      <AdminTitle
        title="Job applications"
        subtitle="Applications from the Careers page. Times are shown in IST."
        action={
          <div className="flex flex-wrap gap-2">
            <a href={`/admin/careers/export?${new URLSearchParams({ status: openId ? "all" : status, ...(job ? { job } : {}), ...(q ? { q } : {}) })}`} className="btn-primary py-2.5" title="Every detail except the CV, for the applications shown by the filters below">
              <IconDownload className="h-4 w-4" /> Download CSV ({openId ? all.filter((a) => (!job || a.jobId === job) && (!q || `${a.name} ${a.email} ${a.phone} ${a.city} ${a.college ?? ""} ${a.currentRole ?? ""}`.toLowerCase().includes(q))).length : shown.length})
            </a>
            <Link href="/careers" className="btn-secondary">View careers page</Link>
          </div>
        }
      />

      <div className="mt-6 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <nav className="flex gap-2 overflow-x-auto pb-1">
          {([...APPLICATION_STATUSES, "all"] as const).map((s) => (
            <Link key={s} href={qs({ status: s })}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${!openId && status === s ? "bg-navy-900 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:text-navy-900"}`}>
              {s === "all" ? "All" : LABEL[s]} <span className="ml-1 opacity-60">{counts[s]}</span>
            </Link>
          ))}
        </nav>
        <form className="flex flex-wrap gap-2">
          <input type="hidden" name="status" value={status} />
          <select name="job" defaultValue={job} className="max-w-64 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-brand">
            <option value="">All roles</option>
            {JOBS.map((j) => <option key={j.id} value={j.id}>{j.title}</option>)}
          </select>
          <input name="q" defaultValue={q} placeholder="Search name, email, phone, city" className="w-60 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-brand focus:ring-4 focus:ring-sky-100" />
          <button className="btn-secondary py-2">Filter</button>
        </form>
      </div>
      {openId && <p className="mt-4 text-sm text-slate-600">Showing one application. <Link href="/admin/careers" className="font-semibold text-brand-ink hover:underline">Show all</Link></p>}

      <div className="mt-6 space-y-4">
        {pg.items.map((a) => (
          <article key={a.id} className={`card p-5 ${a.status === "new" ? "border-l-4 border-l-accent" : ""}`}>
            <div className="grid gap-5 lg:grid-cols-[190px_1fr_280px]">
              <div>
                <p className="text-sm font-semibold text-navy-900">{formatIST(a.createdAt)}</p>
                <p className="text-xs text-slate-500">{timeAgo(a.createdAt, now)}</p>
                <span className={`mt-2 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${STATUS_STYLE[a.status]}`}>{LABEL[a.status]}</span>
                {a.updatedAt && <p className="mt-1 text-[11px] text-slate-400">Updated {formatIST(a.updatedAt)}</p>}
              </div>

              <div className="min-w-0">
                <p className="font-display text-lg font-semibold text-navy-900">{a.name} <span className="text-sm font-normal text-slate-500">· {a.city}</span></p>
                <Link href={`/careers/${a.jobId}`} className="text-sm font-semibold text-brand-ink hover:underline">{a.jobTitle}</Link>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                  <a href={`tel:+91${a.phone}`} className="flex items-center gap-1.5 font-semibold text-navy-900 hover:underline"><IconPhone className="h-4 w-4" /> +91 {a.phone}</a>
                  <a href={`https://wa.me/91${a.phone}`} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-emerald-700 hover:underline">WhatsApp</a>
                  <a href={`mailto:${a.email}`} className="break-all text-slate-600 hover:underline">{a.email}</a>
                </div>
                <dl className="mt-3 grid gap-x-6 gap-y-1 text-sm text-slate-700 sm:grid-cols-2">
                  {a.college && <div><dt className="inline text-slate-500">College: </dt><dd className="inline">{a.college}</dd></div>}
                  {a.programme && <div><dt className="inline text-slate-500">Course: </dt><dd className="inline">{a.programme} · {a.graduationYear}</dd></div>}
                  {a.availableFrom && <div><dt className="inline text-slate-500">Available: </dt><dd className="inline">{a.availableFrom} · {a.duration}</dd></div>}
                  {a.experience && <div><dt className="inline text-slate-500">Experience: </dt><dd className="inline">{a.experience}</dd></div>}
                  {a.noticePeriod && <div><dt className="inline text-slate-500">Notice: </dt><dd className="inline">{a.noticePeriod}</dd></div>}
                  {a.currentRole && <div className="sm:col-span-2"><dt className="inline text-slate-500">Now: </dt><dd className="inline">{a.currentRole}</dd></div>}
                  {a.link && <div className="sm:col-span-2"><dt className="inline text-slate-500">Link: </dt><dd className="inline"><a href={a.link} target="_blank" rel="noopener noreferrer nofollow" className="break-all text-brand-ink hover:underline">{a.link}</a></dd></div>}
                </dl>
                <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-sm whitespace-pre-line text-slate-700 ring-1 ring-slate-100">{a.coverNote}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <a href={`/admin/careers/${a.id}/resume`} target="_blank" rel="noopener noreferrer" className="btn-secondary px-3 py-1.5 text-xs"><IconEye className="h-3.5 w-3.5" /> View CV</a>
                  <a href={`/admin/careers/${a.id}/resume?download`} className="btn-secondary px-3 py-1.5 text-xs"><IconDownload className="h-3.5 w-3.5" /> Download</a>
                  <span className="flex items-center gap-1 text-xs text-slate-400"><IconFile className="h-3.5 w-3.5" /> {a.resume.originalName} · {Math.max(1, Math.round(a.resume.size / 1024))} KB</span>
                </div>
              </div>

              <form action={updateApplicationAction} className="space-y-2 self-start rounded-xl bg-slate-50 p-3 ring-1 ring-slate-100">
                <input type="hidden" name="id" value={a.id} />
                <input type="hidden" name="back" value={back} />
                <label className="block text-xs font-semibold text-slate-600" htmlFor={`st-${a.id}`}>Status</label>
                <select id={`st-${a.id}`} name="status" defaultValue={a.status} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-brand">
                  {APPLICATION_STATUSES.map((s) => <option key={s} value={s}>{LABEL[s]}</option>)}
                </select>
                <input name="note" defaultValue={a.adminNote} maxLength={300} placeholder="Note, e.g. good portfolio — call Monday" className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-brand" />
                <button className="btn-primary w-full py-2">Save</button>
              </form>
            </div>
          </article>
        ))}
        {shown.length === 0 && (
          <div className="card px-5 py-14 text-center">
            <p className="font-display text-lg font-semibold text-navy-900">No applications here</p>
            <p className="mt-1 text-sm text-slate-500">{all.length ? "Try another filter." : "Applications from the Careers page will appear here."}</p>
          </div>
        )}
        {shown.length > 0 && <div className="card overflow-hidden"><Pagination p={pg} base={qs({})} noun="applications" /></div>}
      </div>
    </>
  );
}

export default function AdminCareersPage({ searchParams }: PageProps<"/admin/careers">) {
  return <Suspense fallback={adminSkeleton}><Applications searchParams={searchParams} /></Suspense>;
}
