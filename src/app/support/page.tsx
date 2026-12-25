import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import Footer from "@/components/Footer";
import { IconClock, IconMail, IconPhone } from "@/components/Icons";
import JsonLd from "@/components/JsonLd";
import SiteHeader from "@/components/SiteHeader";
import { getCatalog } from "@/lib/catalogStore";
import { getCurrentUser } from "@/lib/dal";
import { breadcrumbLd } from "@/lib/structuredData";
import { SUPPORT_STATUS_LABEL, SUPPORT_TOPICS, isSupportTopic, ticketsForUser } from "@/lib/support";
import { findUserById } from "@/lib/users";
import { normalizeMobile } from "@/lib/validation";
import { supportContacts } from "./contacts";
import SupportCenter, { WhatsAppIcon } from "./SupportCenter";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Help & Support",
  description: "Get help with payments, course access, lessons, exams and certificates on NextGen Educator. Raise a request and our team replies quickly.",
  path: "/support",
});

const fmt = (iso: string) => new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

async function Center({ searchParams }: { searchParams: PageProps<"/support">["searchParams"] }) {
  await connection();
  const [sp, contacts, catalog, me] = await Promise.all([searchParams, supportContacts(), getCatalog(), getCurrentUser()]);
  const user = me ? await findUserById(me.id) : undefined;
  const topic = typeof sp.topic === "string" && isSupportTopic(sp.topic) ? sp.topic : null;

  // Signed-in learners see their own courses first; everyone else sees the full list.
  const visible = catalog.courses.filter((c) => !c.disabled);
  const mine = user ? visible.filter((c) => user.assignedCourses.includes(c.id) || user.payments?.[c.id]) : [];
  const courses = (mine.length ? [...mine, ...visible.filter((c) => !mine.includes(c))] : visible).map((c) => ({ id: c.id, title: c.title }));
  const phone = user ? [user.profile?.phone, user.student?.phone, user.guardian?.phone].map((p) => normalizeMobile(String(p ?? ""))).find(Boolean) ?? "" : "";
  const tickets = user ? (await ticketsForUser(user.id)).slice(0, 5) : [];

  return (
    <SupportCenter
      contacts={contacts}
      courses={courses}
      prefill={user ? { email: user.email, phone } : null}
      initialTopic={topic}
      myTickets={tickets.map((t) => ({ id: t.id, number: t.number, topic: SUPPORT_TOPICS[t.topic].label, status: SUPPORT_STATUS_LABEL[t.status], resolved: t.status === "resolved", updated: `Updated ${fmt(t.updatedAt)}` }))}
    />
  );
}

async function HeroContacts() {
  await connection();
  const c = await supportContacts();
  return (
    <div className="mt-7 flex flex-wrap gap-3">
      {c.whatsappHref && (
        <a href={c.whatsappHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-bold text-[#052e16] shadow-sm transition hover:brightness-105">
          <WhatsAppIcon className="h-4 w-4" /> WhatsApp
        </a>
      )}
      <a href={c.phoneHref} className="inline-flex items-center gap-2 rounded-full bg-white/10 px-5 py-2.5 text-sm font-bold text-white ring-1 ring-white/20 transition hover:bg-white/15">
        <IconPhone className="h-4 w-4" /> {c.phone}
      </a>
      {c.email && (
        <a href={`mailto:${c.email}`} className="inline-flex max-w-full items-center gap-2 rounded-full bg-white/10 px-5 py-2.5 text-sm font-bold text-white ring-1 ring-white/20 transition hover:bg-white/15">
          <IconMail className="h-4 w-4 shrink-0" /> <span className="min-w-0 break-all">{c.email}</span>
        </a>
      )}
    </div>
  );
}

const skeleton = (
  <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:px-8 lg:py-12">
    <div className="space-y-6">
      <div className="h-72 animate-pulse rounded-2xl bg-white ring-1 ring-slate-200" />
      <div className="h-96 animate-pulse rounded-2xl bg-white ring-1 ring-slate-200" />
    </div>
    <div className="h-64 animate-pulse rounded-2xl bg-navy-900/80" />
  </div>
);

export default function SupportPage({ searchParams }: PageProps<"/support">) {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-slate-50">
        <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: "Help & Support", path: "/support" }])} />
        <section className="relative overflow-hidden bg-navy-900 text-white">
          <div className="bg-grid absolute inset-0" aria-hidden="true" />
          <div className="absolute -top-32 -right-24 h-80 w-80 rounded-full bg-brand/30 blur-3xl" aria-hidden="true" />
          <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
            <nav aria-label="Breadcrumb" className="text-sm text-slate-400">
              <Link href="/" className="-my-2 inline-block py-2 hover:text-white">Home</Link>
              <span className="mx-2">/</span>
              <span className="text-slate-200">Help & Support</span>
            </nav>
            <h1 className="mt-3 max-w-3xl font-display text-3xl font-extrabold tracking-tight sm:text-5xl">How can we help you today?</h1>
            <p className="mt-3 max-w-2xl text-base text-slate-300 sm:text-lg">
              Payment, login, lessons or certificates — tell us what’s wrong and a real person from our team will sort it out.
            </p>
            <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-emerald-400/15 px-3 py-1 text-sm font-semibold text-emerald-300 ring-1 ring-emerald-400/30">
              <IconClock className="h-4 w-4" /> We usually reply within a few hours
            </p>
            <Suspense fallback={<div className="mt-7 h-11" />}>
              <HeroContacts />
            </Suspense>
          </div>
        </section>
        <Suspense fallback={skeleton}>
          <Center searchParams={searchParams} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
