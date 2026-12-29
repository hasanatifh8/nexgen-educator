"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  IconBadge, IconBarChart, IconBook, IconBuilding, IconTarget, IconChevronDown, IconFile, IconGrid, IconImage, IconLifebuoy, IconLightbulb, IconMail, IconNotes, IconPencil, IconPhone, IconShield, IconSignal, IconStar, IconTag, IconUsers, IconWallet,
} from "@/components/Icons";

export type NavCounts = Partial<Record<"enquiries" | "careers" | "users" | "support" | "reviews" | "interviews", number>>;
type NavItem = { href: string; label: string; icon: (p: { className?: string }) => ReactNode; count?: keyof NavCounts };

const GROUPS: { title: string; items: NavItem[] }[] = [
  { title: "Overview", items: [{ href: "/admin", label: "Dashboard", icon: IconSignal }] },
  {
    title: "Reports",
    items: [
      { href: "/admin/payments", label: "Payments", icon: IconWallet },
      { href: "/admin/reports/courses", label: "Course report", icon: IconBarChart },
    ],
  },
  {
    title: "Leads",
    items: [
      { href: "/admin/support", label: "Support requests", icon: IconLifebuoy, count: "support" },
      { href: "/admin/enquiries", label: "Enquiries", icon: IconPhone, count: "enquiries" },
      { href: "/admin/proposals", label: "School proposals", icon: IconBuilding },
      { href: "/admin/outreach", label: "College outreach", icon: IconMail },
      { href: "/admin/posters", label: "Partner posters", icon: IconImage },
      { href: "/admin/careers", label: "Job applications", icon: IconFile, count: "careers" },
    ],
  },
  {
    title: "Learners",
    items: [
      { href: "/admin/users", label: "Learners", icon: IconUsers, count: "users" },
      { href: "/admin/progress", label: "Learner progress", icon: IconGrid },
      { href: "/admin/interviews", label: "Mock interviews", icon: IconTarget, count: "interviews" },
      { href: "/admin/brainmap", label: "BrainMap AI", icon: IconLightbulb },
      { href: "/admin/reviews", label: "Reviews", icon: IconStar, count: "reviews" },
    ],
  },
  {
    title: "Catalog",
    items: [
      { href: "/admin/courses", label: "Courses", icon: IconBook },
      { href: "/admin/programs", label: "Programs & Exams", icon: IconBadge },
      { href: "/admin/notes", label: "PDF notes", icon: IconNotes },
      { href: "/admin/promo-codes", label: "Promo codes", icon: IconTag },
    ],
  },
  { title: "Settings", items: [{ href: "/admin/settings", label: "Site & certificate", icon: IconPencil }] },
];

const ALL = GROUPS.flatMap((g) => g.items);
const isActive = (href: string, pathname: string) => (href === "/admin" ? pathname === href : pathname.startsWith(href));

function Count({ n, active }: { n?: number; active: boolean }) {
  if (!n) return null;
  return (
    <span className={`ml-auto grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[11px] font-bold tabular-nums ${active ? "bg-white text-navy-900" : "bg-accent text-white"}`}>
      {n > 99 ? "99+" : n}
    </span>
  );
}

export default function AdminNav({ counts = {} }: { counts?: NavCounts }) {
  const pathname = usePathname();
  // The phone menu is open for the page it was opened on, so it closes by itself after navigating.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const current = ALL.find((i) => isActive(i.href, pathname)) ?? ALL[0];
  const totalCount = Object.values(counts).reduce((s, n) => s + (n ?? 0), 0);

  return (
    <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
      {/* Phone / tablet: a compact menu button showing where you are */}
      <button
        type="button"
        onClick={() => setOpenOn(open ? null : pathname)}
        aria-expanded={open}
        aria-controls="admin-nav"
        className="flex w-full items-center gap-3 rounded-xl bg-white px-4 py-3 text-left shadow-sm ring-1 ring-slate-200 lg:hidden"
      >
        <current.icon className="h-5 w-5 text-brand-ink" />
        <span className="flex-1">
          <span className="block text-[11px] font-bold tracking-wide text-accent-strong uppercase">Admin</span>
          <span className="block font-semibold text-navy-900">{current.label}</span>
        </span>
        {totalCount > 0 && <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-white">{totalCount}</span>}
        <IconChevronDown className={`h-5 w-5 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      <div id="admin-nav" className={`${open ? "mt-2 block" : "hidden"} rounded-2xl bg-white p-3 shadow-sm ring-1 ring-slate-200 lg:mt-0 lg:block lg:bg-transparent lg:p-0 lg:shadow-none lg:ring-0`}>
        <p className="hidden items-center gap-2 px-3 text-xs font-bold tracking-[0.15em] text-accent-deep uppercase lg:flex">
          <IconShield className="h-4 w-4" /> Power Admin
        </p>
        <nav className="space-y-4 lg:mt-4" aria-label="Admin">
          {GROUPS.map((g) => (
            <div key={g.title}>
              <p className="px-3 pb-1 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">{g.title}</p>
              <ul className="space-y-0.5">
                {g.items.map(({ href, label, icon: Icon, count }) => {
                  const active = isActive(href, pathname);
                  const n = count ? counts[count] : undefined;
                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        aria-current={active ? "page" : undefined}
                        className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
                          active ? "bg-navy-900 text-white shadow-sm" : "text-slate-600 hover:bg-white hover:text-navy-900 lg:hover:shadow-sm"
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" /> <span className="truncate">{label}</span>
                        <Count n={n} active={active} />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
        <Link href="/courses" className="mt-5 block px-3 text-xs font-semibold text-brand-ink hover:underline">View live courses page →</Link>
      </div>
    </aside>
  );
}
