import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { IconArrowLeft } from "@/components/Icons";
import { LogoMark } from "@/components/Logo";
import LoginForm from "./LoginForm";

export const metadata: Metadata = {
  title: "Log in",
  description: "Log in to access your courses, practice tests, and certifications.",
  // A login form has nothing to rank for; keep it (and its ?next= variants) out of search, but let links be followed.
  alternates: { canonical: "/login" },
  robots: { index: false, follow: true },
};

/** Decorative shapes and a wavy line for the brand panel. */
function BrandArt() {
  return (
    <svg viewBox="0 0 300 900" preserveAspectRatio="xMinYMid meet" className="absolute inset-y-0 left-0 h-full w-[27%]" aria-hidden="true">
      <defs>
        <linearGradient id="login-wave" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#38bdf8" />
          <stop offset=".6" stopColor="#0ea5e9" />
          <stop offset=".85" stopColor="#f97316" />
          <stop offset="1" stopColor="#fb923c" />
        </linearGradient>
      </defs>
      <path
        d="M-20 260c35 15 55 35 85 5s50-40 70 5 40 40 70 35 30 25 20 70-25 65 0 105 35 55 5 90-45 45-40 90 5 70-35 75-55 20-85 35-40 30-55 50-35 20-50 0"
        fill="none"
        stroke="url(#login-wave)"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <circle cx="190" cy="215" r="20" fill="#0ea5e9" />
      <path d="M228 150h44v58h-14a30 30 0 0 1-30-30Z" fill="#f97316" />
      <rect x="128" y="680" width="28" height="28" rx="8" fill="#38bdf8" />
      <path d="M60 720l9 14 16-3-3 16 13 10-13 9 3 16-16-3-9 14-9-14-16 3 3-16-13-9 13-10-3-16 16 3Z" fill="#fbbf24" />
    </svg>
  );
}

export default function LoginPage() {
  return (
    <main className="flex min-h-dvh flex-1 flex-col bg-white lg:flex-row">
      {/* Brand panel: full height beside the form on large screens, a short band above it on phones. */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 text-white lg:flex lg:w-[56%] lg:items-center">
        <div className="absolute inset-0 bg-[radial-gradient(60%_40%_at_70%_100%,rgba(249,115,22,0.18),transparent_70%)]" aria-hidden="true" />
        <div className="hidden lg:block">
          <BrandArt />
        </div>
        <div className="relative px-6 py-8 sm:px-10 lg:ml-[30%] lg:max-w-xl lg:py-24 lg:pr-10 lg:pl-0 xl:ml-[32%]">
          <Link href="/" className="inline-flex items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-300">
            <LogoMark className="h-10 w-10 ring-1 ring-white/15 rounded-[10px]" />
            <span className="font-display text-base leading-tight">
              <span className="block font-medium text-sky-200">NextGen</span>
              <span className="block font-semibold">Educator</span>
            </span>
          </Link>
          <h2 className="mt-8 hidden font-display text-5xl leading-[1.1] font-light tracking-tight text-balance lg:block xl:text-6xl">
            Build your skills <span className="font-semibold">with AI</span>
          </h2>
          <p className="mt-6 hidden max-w-md text-lg leading-relaxed text-slate-200 lg:block">
            Practical AI courses for teachers, students and tech job seekers. Learn at your own pace, practise with real tasks and
            show what you can do.
          </p>
        </div>
      </section>

      {/* Form panel */}
      <section className="flex flex-1 flex-col px-6 py-8 sm:px-10 lg:justify-center lg:px-16 lg:py-12 xl:px-24">
        <div className="mx-auto w-full max-w-md">
          <Link href="/" className="group inline-flex items-center gap-3 text-sm font-medium text-slate-600 hover:text-navy-900">
            <span className="grid h-11 w-11 place-items-center rounded-lg bg-slate-100 text-navy-900 transition-colors group-hover:bg-slate-200">
              <IconArrowLeft className="h-5 w-5" />
            </span>
            Go back
          </Link>

          <h1 className="mt-10 font-display text-4xl font-bold tracking-tight text-navy-900">Welcome back!</h1>
          <p className="mt-2 text-lg text-slate-600">Please log in to your account.</p>

          <div className="mt-8">
            <Suspense fallback={<div className="h-80 animate-pulse rounded-xl bg-slate-100" />}>
              <LoginForm />
            </Suspense>
          </div>
        </div>
      </section>
    </main>
  );
}
