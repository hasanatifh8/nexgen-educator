import Link from "next/link";
import type { ReactNode } from "react";
import SiteHeader from "./SiteHeader";
import Footer from "./Footer";
import JsonLd from "./JsonLd";
import { breadcrumbLd } from "@/lib/structuredData";
import { ORG, PRIMARY_OFFICE } from "@/lib/organization";

/** Shared layout for the legal pages (privacy, terms, accessibility): quiet, readable, one column. */
export default function LegalPage({ title, path, updated, children }: { title: string; path: string; updated: string; children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-white">
        <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: title, path }])} />
        <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
          <nav aria-label="Breadcrumb" className="text-xs text-slate-400">
            <Link href="/" className="hover:text-slate-600">Home</Link>
            <span className="mx-1.5">/</span>
            <span className="text-slate-500">{title}</span>
          </nav>
          <header className="mt-4 border-b border-slate-200 pb-6">
            <h1 className="font-display text-3xl font-bold tracking-tight text-navy-900">{title}</h1>
            <p className="mt-2 text-sm text-slate-500">Last updated: {updated}</p>
          </header>
          <div className="legal mt-8 space-y-8 text-[15px] leading-relaxed text-slate-700 [&_a]:font-semibold [&_a]:text-brand-ink [&_a:hover]:underline [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-navy-900 [&_li]:mt-1.5 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5">
            {children}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

/** How to reach us: same on every legal page. */
export function LegalContact() {
  return (
    <>
      <p>
        Raise a request on our <Link href="/support">Help &amp; Support</Link> page (sign in first so we can find your account), or call{" "}
        <a href={`tel:${ORG.phone.e164}`}>{ORG.phone.label}</a> or <a href={`tel:${ORG.altPhone.e164}`}>{ORG.altPhone.label}</a>.
      </p>
      <p>
        By post: {ORG.name} ({ORG.parent.name}), {PRIMARY_OFFICE.lines.join(", ")}.
      </p>
    </>
  );
}
