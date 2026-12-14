import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import Footer from "@/components/Footer";
import { IconCheck, IconClock } from "@/components/Icons";
import SiteHeader from "@/components/SiteHeader";
import { getCurrentUser } from "@/lib/dal";
import { SUPPORT_STATUS_LABEL, SUPPORT_TOPICS, getTicket, getTicketWithToken } from "@/lib/support";
import { supportContacts } from "../../contacts";
import { ContactCard } from "../../SupportCenter";
import Thread from "../../Thread";
import ReplyBox from "./ReplyBox";

export const metadata: Metadata = { title: "Your support request", robots: { index: false, follow: false } };

type P = PageProps<"/support/ticket/[id]">;

async function Ticket({ params, searchParams }: { params: P["params"]; searchParams: P["searchParams"] }) {
  await connection();
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const token = typeof sp.k === "string" ? sp.k.slice(0, 100) : "";
  const [byToken, me, contacts] = await Promise.all([getTicketWithToken(id, token), getCurrentUser(), supportContacts()]);
  const t = byToken ?? (me ? await getTicket(id) : undefined);

  if (!t || (!byToken && t.userId !== me?.id)) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
        <h1 className="font-display text-2xl font-bold text-navy-900">We couldn’t open this request</h1>
        <p className="mt-3 text-slate-600">The link may be incomplete. Please open it again from our latest email, or log in with the account you used to raise it.</p>
        <div className="mt-7 grid gap-3 sm:grid-cols-2">
          <Link href={`/login?next=${encodeURIComponent(`/support/ticket/${id}`)}`} className="btn-primary py-3">Log in</Link>
          <Link href="/support" className="btn-secondary py-3">Raise a new request</Link>
        </div>
      </div>
    );
  }

  const resolved = t.status === "resolved";
  const fileHref = (stored: string) => `/support/ticket/${t.id}/file?n=${encodeURIComponent(stored)}${byToken ? `&k=${encodeURIComponent(token)}` : ""}`;

  return (
    <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0 space-y-6">
        <header className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
          <p className="text-sm font-semibold text-slate-500">Support request</p>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h1 className="font-mono text-2xl font-extrabold tracking-wide text-navy-900">{t.number}</h1>
            <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold ring-1 ${resolved ? "bg-slate-100 text-slate-700 ring-slate-200" : t.status === "answered" ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : "bg-amber-50 text-amber-800 ring-amber-200"}`}>
              {resolved || t.status === "answered" ? <IconCheck className="h-4 w-4" /> : <IconClock className="h-4 w-4" />} {SUPPORT_STATUS_LABEL[t.status]}
            </span>
          </div>
          <p className="mt-2 text-sm text-slate-600">
            {SUPPORT_TOPICS[t.topic].label}{t.courseTitle ? ` · ${t.courseTitle}` : ""}{t.reference ? ` · Ref ${t.reference}` : ""}
          </p>
          {t.status === "open" && <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">Our team is looking into this. You’ll get an email as soon as we reply.</p>}
        </header>

        <Thread ticket={t} viewer="learner" fileHref={fileHref} />
        <ReplyBox ticketId={t.id} token={byToken ? token : ""} resolved={resolved} />
      </div>
      <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
        <ContactCard contacts={contacts} />
        <p className="text-sm text-slate-500">Quote <b className="text-navy-900">{t.number}</b> if you call us. <Link href="/support" className="font-semibold text-brand-ink hover:underline">Raise another request</Link></p>
      </aside>
    </div>
  );
}

export default function TicketPage({ params, searchParams }: P) {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-slate-50 px-4 py-8 sm:px-6 lg:py-12">
        <Suspense fallback={<div className="mx-auto h-96 max-w-6xl animate-pulse rounded-2xl bg-white ring-1 ring-slate-200" />}>
          <Ticket params={params} searchParams={searchParams} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
