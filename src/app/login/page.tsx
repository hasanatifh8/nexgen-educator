import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { IconArrowLeft, IconBadge, IconBook, IconTimer } from "@/components/Icons";
import { LogoMark } from "@/components/Logo";
import LoginForm from "./LoginForm";

export const metadata: Metadata = {
  title: "Log in",
  description: "Log in to access your courses, practice tests, and certifications.",
  // A login form has nothing to rank for; keep it (and its ?next= variants) out of search, but let links be followed.
  alternates: { canonical: "/login" },
  robots: { index: false, follow: true },
};

/** Decorative shapes and a wavy line for the brand panel. The line draws in; the shapes float (both off for reduced motion). */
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
        <filter id="login-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      {/* A blurred copy under the line gives it a soft neon glow. */}
      <path
        d="M-20 260c35 15 55 35 85 5s50-40 70 5 40 40 70 35 30 25 20 70-25 65 0 105 35 55 5 90-45 45-40 90 5 70-35 75-55 20-85 35-40 30-55 50-35 20-50 0"
        fill="none"
        stroke="url(#login-wave)"
        strokeWidth="12"
        strokeLinecap="round"
        opacity=".45"
        filter="url(#login-glow)"
        pathLength={1}
        className="login-wave"
      />
      <path
        d="M-20 260c35 15 55 35 85 5s50-40 70 5 40 40 70 35 30 25 20 70-25 65 0 105 35 55 5 90-45 45-40 90 5 70-35 75-55 20-85 35-40 30-55 50-35 20-50 0"
        fill="none"
        stroke="url(#login-wave)"
        strokeWidth="8"
        strokeLinecap="round"
        pathLength={1}
        className="login-wave"
      />
      <g className="animate-float">
        <circle cx="190" cy="215" r="20" fill="#0ea5e9" />
      </g>
      <g className="animate-float-slow">
        <path d="M228 150h44v58h-14a30 30 0 0 1-30-30Z" fill="#f97316" />
      </g>
      <g className="animate-float-slow">
        <rect x="128" y="680" width="28" height="28" rx="8" fill="#38bdf8" />
      </g>
      <g className="animate-float">
        <path d="M60 720l9 14 16-3-3 16 13 10-13 9 3 16-16-3-9 14-9-14-16 3 3-16-13-9 13-10-3-16 16 3Z" fill="#fbbf24" />
      </g>
    </svg>
  );
}

const POINTS = [
  { icon: IconBook, text: "Short, practical lessons with real examples" },
  { icon: IconTimer, text: "Practice tests and mock exams" },
  { icon: IconBadge, text: "QR-verified certificates on certification courses" },
];

export default function LoginPage() {
  return (
    <main className="flex min-h-dvh flex-1 flex-col bg-white lg:flex-row">
      {/* Brand panel: full height beside the form on large screens, a short band above it on phones. */}
      <section className="relative isolate overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 text-white lg:flex lg:w-[56%] lg:items-center">
        <div className="bg-grid absolute inset-0 -z-10 [mask-image:radial-gradient(70%_60%_at_60%_45%,black,transparent)]" aria-hidden="true" />
        <div className="absolute -top-32 left-1/3 -z-10 h-96 w-96 rounded-full bg-sky-500/20 blur-3xl" aria-hidden="true" />
        <div className="absolute -right-24 -bottom-40 -z-10 h-[28rem] w-[28rem] rounded-full bg-orange-500/20 blur-3xl" aria-hidden="true" />
        <div className="hidden lg:block">
          <BrandArt />
        </div>

        <div className="relative px-6 py-8 sm:px-10 lg:ml-[30%] lg:max-w-xl lg:py-24 lg:pr-10 lg:pl-0 xl:ml-[32%]">
          <Link href="/" className="inline-flex items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-300">
            <LogoMark className="h-11 w-11 rounded-[10px] shadow-lg shadow-sky-500/20 ring-1 ring-white/15" />
            <span className="font-display text-base leading-tight">
              <span className="block font-medium text-sky-200">NextGen</span>
              <span className="block font-semibold">Educator</span>
            </span>
          </Link>

          <h2 className="mt-10 hidden font-display text-5xl leading-[1.08] font-light tracking-tight text-balance lg:block xl:text-6xl">
            Build your skills{" "}
            <span className="bg-gradient-to-r from-sky-300 via-sky-200 to-orange-300 bg-clip-text font-semibold text-transparent">with AI</span>
          </h2>
          <p className="mt-6 hidden max-w-md text-lg leading-relaxed text-slate-300 lg:block">
            Practical AI courses for teachers, students and tech job seekers. Learn at your own pace, practise with real tasks and
            show what you can do.
          </p>

          <ul className="mt-10 hidden max-w-md space-y-3 lg:block">
            {POINTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3.5 rounded-xl bg-white/[0.06] px-4 py-3 text-[0.9375rem] text-slate-100 ring-1 ring-white/10 backdrop-blur-sm">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-sky-400/25 to-orange-400/20 text-sky-200 ring-1 ring-white/10">
                  <Icon className="h-5 w-5" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Form panel */}
      <section className="relative flex flex-1 flex-col overflow-hidden px-6 py-8 sm:px-10 lg:justify-center lg:px-16 lg:py-12 xl:px-24">
        <div className="absolute -top-40 -right-40 h-96 w-96 rounded-full bg-sky-100/70 blur-3xl" aria-hidden="true" />
        <div className="animate-fade-up relative mx-auto w-full max-w-md">
          <Link href="/" className="group inline-flex items-center gap-3 text-sm font-medium text-slate-600 hover:text-navy-900">
            <span className="grid h-11 w-11 place-items-center rounded-lg bg-slate-100 text-navy-900 transition-colors group-hover:bg-slate-200">
              <IconArrowLeft className="h-5 w-5 transition-transform group-hover:-translate-x-0.5" />
            </span>
            Go back
          </Link>

          <h1 className="mt-10 font-display text-4xl font-bold tracking-tight text-navy-900">
            Welcome back<span className="text-accent">!</span>
          </h1>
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
