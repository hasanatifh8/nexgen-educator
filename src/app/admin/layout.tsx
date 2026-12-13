import type { Metadata } from "next";
import { Suspense } from "react";
import SiteHeader from "@/components/SiteHeader";
import AdminNavData from "./AdminNavData";

export const metadata: Metadata = { title: "Admin Portal", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-slate-50">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[232px_minmax(0,1fr)] lg:px-8 lg:py-12">
          <Suspense fallback={<div className="h-14 animate-pulse rounded-xl bg-white/60 lg:h-96" />}>
            <AdminNavData />
          </Suspense>
          <div className="min-w-0">{children}</div>
        </div>
      </main>
    </>
  );
}
