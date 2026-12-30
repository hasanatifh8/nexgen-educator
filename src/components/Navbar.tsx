"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ComponentType, type ReactNode, type SVGProps } from "react";
import { logout } from "@/app/actions/auth";
import Logo from "./Logo";
import {
  IconArrowRight,
  IconBook,
  IconBuilding,
  IconChevronDown,
  IconCode, IconTarget,
  IconLifebuoy,
  IconLightbulb,
  IconLogout,
  IconMenu,
  IconSearch,
  IconShield,
  IconSignal,
  IconSparkles,
  IconX,
} from "./Icons";

const FINDER = "/find-my-course";
const BRAINMAP = { label: "BrainMap", href: "/brainmap" };
const ALL_COURSES = { label: "All courses", href: "/courses" };
const SUPPORT = { label: "Support", href: "/support" };
const FREE_PROMPTS = { label: "Free AI prompts", href: "/prompts" };

type CourseLink = { label: string; href: string; blurb: string; icon: ComponentType<SVGProps<SVGSVGElement>> };

/**
 * The "Courses" menu, grouped by what people want to do rather than who they are,
 * so a teacher never lands in a coding course by mistake. Add new tracks here.
 */
const COURSE_GROUPS: { title: string; tag: string; tone: string; links: CourseLink[] }[] = [
  {
    title: "AI for classrooms & study",
    tag: "No coding",
    tone: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    links: [
      { label: "For school teachers", href: "/teachers", blurb: "Use AI for lesson plans, checking work and everyday teaching", icon: IconBook },
      { label: "For school students", href: "/students#school", blurb: "Classes 6–12: a smart, safe and honest study buddy", icon: IconLightbulb },
      { label: "For schools & principals", href: "/teachers#institutions", blurb: "Bring AI training to your whole school and request a demo", icon: IconBuilding },
    ],
  },
  {
    title: "Build & code with AI",
    tag: "Technical",
    tone: "bg-violet-50 text-violet-700 ring-violet-200",
    links: [
      { label: "For college students", href: "/students#college", blurb: "Any degree: understand AI and build your first projects", icon: IconSignal },
      { label: "For tech careers", href: "/engineering", blurb: "B.E., B.Tech, BCA, MCA, working pros & job seekers: ship production AI", icon: IconCode },
      { label: "Role-Ready Tracks", href: "/role-ready", blurb: "IT job seekers: learn a role, two mock exams and a live mock interview", icon: IconTarget },
    ],
  },
];

const COURSE_PATHS = ["/teachers", "/students", "/engineering", "/role-ready"];

export type NavUser = { firstName: string; lastName: string; plan: "free" | "pro"; isAdmin?: boolean } | null;

const NewBadge = () => <span className="rounded-full bg-accent-strong px-1.5 py-0.5 text-[10px] leading-none font-bold text-white uppercase">New</span>;

function Avatar({ user }: { user: NonNullable<NavUser> }) {
  return (
    <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-brand to-brand-teal text-sm font-bold text-white">
      {user.firstName[0]}{user.lastName[0]}
    </span>
  );
}

type NavbarProps = { user: NavUser; loading?: boolean };

export default function Navbar(props: NavbarProps) {
  return <NavbarView {...props} pathname={usePathname()} />;
}

/** Desktop "Courses ▾" menu: opens on click or hover, closes on Escape or a click outside. */
function CoursesMenu({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLLIElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  // A mouse hover opens the menu first, so the click that follows must not close it again.
  const hovered = useRef(false);
  const active = COURSE_PATHS.some((p) => pathname.startsWith(p));

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <li
      ref={wrap}
      className="relative"
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse") return;
        hovered.current = true;
        setOpen(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== "mouse") return;
        hovered.current = false;
        setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        onClick={() => {
          if (hovered.current) {
            hovered.current = false;
            setOpen(true);
          } else setOpen((o) => !o);
        }}
        aria-expanded={open}
        aria-controls="courses-menu"
        className={`flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-slate-50 hover:text-navy-900 ${
          active || open ? "text-brand-ink" : "text-slate-600"
        } ${active ? "bg-sky-50" : ""}`}
      >
        Courses
        <IconChevronDown className={`h-4 w-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        // pt-3 keeps the hover area continuous between the button and the panel.
        <div id="courses-menu" className="absolute top-full -left-4 w-[680px] pt-3">
          <div className="animate-fade-up overflow-hidden rounded-2xl bg-white shadow-xl ring-1 ring-slate-200">
            <div className="grid grid-cols-2 gap-2 p-4">
              {COURSE_GROUPS.map((g) => (
                <div key={g.title}>
                  <p className="flex items-center gap-2 px-3 pt-1 pb-2 text-xs font-bold tracking-wide text-slate-500 uppercase">
                    {g.title}
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-normal normal-case ring-1 ${g.tone}`}>{g.tag}</span>
                  </p>
                  <ul>
                    {g.links.map((l) => {
                      const Icon = l.icon;
                      return (
                        <li key={l.href}>
                          <Link
                            href={l.href}
                            onClick={() => setOpen(false)}
                            className="group flex gap-3 rounded-xl p-3 transition-colors hover:bg-slate-50"
                          >
                            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-sky-50 text-brand-ink ring-1 ring-sky-100 transition-colors group-hover:bg-white">
                              <Icon className="h-5 w-5" />
                            </span>
                            <span>
                              <span className="block text-sm font-semibold text-navy-900 group-hover:text-brand-ink">{l.label}</span>
                              <span className="mt-0.5 block text-sm leading-snug text-slate-500">{l.blurb}</span>
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between gap-4 border-t border-slate-100 bg-slate-50 px-7 py-3.5 text-sm">
              <span className="text-slate-600">Not sure which one fits you?</span>
              <span className="flex items-center gap-5">
                <Link href={FINDER} onClick={() => setOpen(false)} className="flex items-center gap-1.5 font-semibold text-accent-strong hover:underline">
                  <IconSparkles className="h-4 w-4" /> Find my course in 30 seconds
                </Link>
                <Link href={ALL_COURSES.href} onClick={() => setOpen(false)} className="flex items-center gap-1 font-semibold text-brand-ink hover:underline">
                  See all courses <IconArrowRight className="h-4 w-4" />
                </Link>
              </span>
            </div>
          </div>
        </div>
      )}
    </li>
  );
}

function FinderButton({ pathname, className = "" }: { pathname: string; className?: string }) {
  return (
    <Link
      href={FINDER}
      aria-current={pathname === FINDER ? "page" : undefined}
      className={`items-center gap-1.5 rounded-full bg-gradient-to-r from-orange-50 to-amber-50 px-3.5 py-2 text-sm font-semibold whitespace-nowrap text-accent-deep ring-1 ring-orange-200 transition-all hover:shadow-sm hover:ring-orange-300 ${className}`}
    >
      <IconSparkles className="h-4 w-4" /> Find my course
    </Link>
  );
}

/** URL-free variant, so the loading placeholder can render outside any Suspense boundary. */
export function NavbarView({ user, loading = false, pathname }: NavbarProps & { pathname: string }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const plainLink = (l: { label: string; href: string }, badge?: ReactNode) => (
    <Link
      href={l.href}
      aria-current={pathname === l.href ? "page" : undefined}
      className={`flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors hover:bg-slate-50 hover:text-navy-900 ${
        pathname === l.href ? "bg-sky-50 text-brand-ink" : "text-slate-600"
      }`}
    >
      {l.label}
      {badge}
    </Link>
  );

  const mobileLink = (l: { label: string; href: string }, extra?: ReactNode, badge?: ReactNode) => (
    <Link
      href={l.href}
      onClick={() => setOpen(false)}
      aria-current={pathname === l.href ? "page" : undefined}
      className={`flex items-center gap-2 rounded-md px-3 py-3 text-base font-medium hover:bg-slate-50 ${
        pathname === l.href ? "text-brand-ink" : "text-slate-700"
      }`}
    >
      {extra}
      {l.label}
      {badge}
    </Link>
  );

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-all duration-300 ${
        scrolled ? "border-slate-200 bg-white/90 shadow-sm backdrop-blur-lg" : "border-transparent bg-white"
      }`}
    >
      <nav aria-label="Main" className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="shrink-0"><Logo /></div>

        <ul className="hidden items-center gap-1 lg:flex">
          <CoursesMenu pathname={pathname} />
          <li>{plainLink(BRAINMAP, <NewBadge />)}</li>
          {/* Signed out, laptops have no room for this one; the Courses menu has it too. */}
          <li className={user ? "" : "hidden xl:block"}>{plainLink(ALL_COURSES)}</li>
          {/* Wide screens and signed-out visitors only: otherwise the bar is already full. */}
          <li className={user ? "hidden" : "hidden xl:block"}>{plainLink(FREE_PROMPTS)}</li>
          <li>{plainLink(SUPPORT)}</li>
        </ul>

        <div className="hidden items-center justify-end gap-2 lg:flex">
          {/* Signed-in people have less room on the right, so the finder waits for wider screens. */}
          <FinderButton pathname={pathname} className={user ? "hidden xl:flex" : "flex"} />
          {loading ? (
            <span className="h-9 w-40 animate-pulse rounded-lg bg-slate-100" />
          ) : user ? (
            <>
              {user.isAdmin && (
                <Link
                  href="/admin"
                  className={`btn px-3 ${pathname.startsWith("/admin") ? "bg-orange-50 text-accent-deep" : "text-accent-strong hover:bg-orange-50 hover:text-accent-deep"}`}
                >
                  <IconShield className="h-4 w-4" /> Admin
                </Link>
              )}
              <Link href={user.isAdmin ? "/admin" : "/my-learning"} title="My Learning" className="flex items-center gap-2.5 rounded-lg px-1.5 py-1 hover:bg-slate-50">
                <Avatar user={user} />
                <span className="text-sm leading-tight">
                  <span className="block font-semibold text-navy-900">{user.firstName}</span>
                  <span className="text-xs font-semibold whitespace-nowrap text-brand-ink">{user.isAdmin ? "Administrator" : "My Learning"}</span>
                </span>
              </Link>
              <form action={logout}>
                <button type="submit" className="btn-secondary px-3" aria-label="Log out">
                  <IconLogout className="h-4 w-4" /> <span className="hidden xl:inline">Log out</span>
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="btn px-3 whitespace-nowrap text-navy-900 hover:text-brand-ink">Log In</Link>
              <Link href="/register" className="btn-primary whitespace-nowrap">Register free</Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="rounded-lg p-2 text-navy-900 hover:bg-slate-100 lg:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <IconX className="h-6 w-6" /> : <IconMenu className="h-6 w-6" />}
        </button>
      </nav>

      {open && (
        <div id="mobile-menu" className="animate-fade-up max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-slate-100 bg-white px-4 pb-6 pt-2 shadow-lg lg:hidden">
          {user && (
            <div className="flex items-center gap-3 border-b border-slate-100 px-3 py-4">
              <Avatar user={user} />
              <div className="text-sm">
                <p className="font-semibold text-navy-900">{user.firstName} {user.lastName}</p>
                <p className="text-xs text-slate-500">{user.isAdmin ? "Administrator" : "Learner"}</p>
              </div>
            </div>
          )}

          <Link
            href={FINDER}
            onClick={() => setOpen(false)}
            className="mt-3 flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-50 to-amber-50 px-3 py-3 text-base font-semibold text-accent-strong ring-1 ring-orange-200"
          >
            <IconSparkles className="h-5 w-5" /> Find my course
            <span className="ml-auto rounded-full bg-white px-2 py-0.5 text-xs font-semibold ring-1 ring-orange-200">30 sec</span>
          </Link>

          <div className="mt-2">{mobileLink(BRAINMAP, <IconLightbulb className="h-5 w-5 text-brand-ink" />, <NewBadge />)}</div>

          {COURSE_GROUPS.map((g) => (
            <div key={g.title} className="mt-4">
              <p className="flex items-center gap-2 px-3 pb-1 text-xs font-bold tracking-wide text-slate-500 uppercase">
                {g.title}
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-normal normal-case ring-1 ${g.tone}`}>{g.tag}</span>
              </p>
              <ul>
                {g.links.map((l) => {
                  const Icon = l.icon;
                  return <li key={l.href}>{mobileLink(l, <Icon className="h-5 w-5 text-brand-ink" />)}</li>;
                })}
              </ul>
            </div>
          ))}

          <ul className="mt-3 border-t border-slate-100 pt-3">
            {user && !user.isAdmin && <li>{mobileLink({ label: "My Learning", href: "/my-learning" }, <IconBook className="h-5 w-5 text-slate-500" />)}</li>}
            <li>{mobileLink(ALL_COURSES, <IconSearch className="h-5 w-5 text-slate-500" />)}</li>
            <li>{mobileLink(FREE_PROMPTS, <IconSparkles className="h-5 w-5 text-slate-500" />)}</li>
            <li>{mobileLink({ label: "Help & Support", href: SUPPORT.href }, <IconLifebuoy className="h-5 w-5 text-slate-500" />)}</li>
          </ul>

          <div className="mt-4 grid gap-3">
            {user?.isAdmin && (
              <Link href="/admin" onClick={() => setOpen(false)} className="btn bg-orange-50 text-accent-deep">
                <IconShield className="h-4 w-4" /> Admin Portal
              </Link>
            )}
            {user ? (
              <form action={logout}>
                <button type="submit" className="btn-secondary w-full"><IconLogout className="h-4 w-4" /> Log out</button>
              </form>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <Link href="/login" onClick={() => setOpen(false)} className="btn-secondary">Log In</Link>
                  <Link href="/register" onClick={() => setOpen(false)} className="btn-primary">Register free</Link>
                </div>
                <Link href="/teachers#practice-tests" onClick={() => setOpen(false)} className="btn bg-navy-900 text-white hover:bg-navy-800">Try a free practice test</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
