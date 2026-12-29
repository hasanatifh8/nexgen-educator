"use client";

import Link from "next/link";
import PasswordInput from "@/components/PasswordInput";
import { useSearchParams } from "next/navigation";
import { useActionState } from "react";
import { login, type LoginState } from "@/app/actions/auth";
import { IconArrowRight, IconLock, IconMail } from "@/components/Icons";
import TrackConversion from "@/components/TrackConversion";

const input =
  "peer w-full rounded-xl border border-slate-300 bg-white py-3.5 pr-4 pl-12 text-base text-navy-900 shadow-sm shadow-slate-900/[0.03] outline-none transition placeholder:text-slate-400 hover:border-slate-400 focus:border-brand-ink focus:ring-4 focus:ring-sky-100";
/** The icon inside a field, tinted when the field is focused (it follows the input as a peer). */
const fieldIcon = "pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-slate-400 transition-colors peer-focus:text-brand-ink";

export default function LoginForm() {
  const [state, formAction, pending] = useActionState<LoginState, FormData>(login, {});
  const params = useSearchParams();
  const next = params.get("next") ?? "";
  const justReset = params.get("reset") === "1";
  const justRegistered = params.get("registered") === "1";

  return (
    <>
      {justReset && !state.error && (
        <p role="status" className="mb-5 rounded-lg bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 ring-1 ring-emerald-200">
          Password updated. Log in with your new password.
        </p>
      )}
      {/* A new account (never an under-18 one waiting for a parent's consent) counts as a sign-up for ad measurement. */}
      {justRegistered && params.get("consent") !== "1" && (
        <TrackConversion conversion={{ event: "registration_completed", data: { type: "customer_action" } }} onceKey="registered" />
      )}
      {justRegistered && !state.error && (
        <div role="status" className="mb-5 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800 ring-1 ring-emerald-200">
          <p className="font-semibold">Your account has been created successfully.</p>
          <p className="mt-1">
            {params.get("consent") === "1"
              ? "We’ve emailed your parent or guardian a link to approve your account. Log in to check its status — you can start learning as soon as they approve."
              : params.get("as") === "student"
                ? "Log in to start learning. We have also sent a confirmation to your email."
                : "Please log in to complete your educator profile. Once our team verifies it, we will assign your courses. We have also sent a confirmation to your email."}
          </p>
        </div>
      )}
      {next && !justReset && !justRegistered && !state.error && (
        <p className="mb-5 rounded-lg bg-sky-50 px-4 py-3 text-sm text-sky-800 ring-1 ring-sky-100">
          Please log in or create a free account to access courses and certifications.
        </p>
      )}
      <form action={formAction} className="space-y-5">
        <input type="hidden" name="next" value={next} />
        {state.error && (
          <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700 ring-1 ring-red-200">
            {state.error}
          </p>
        )}
        <div>
          <label htmlFor="email" className="block text-base font-medium text-navy-900">Email <span className="text-slate-500" aria-hidden="true">*</span></label>
          <div className="relative mt-2">
            <input id="email" name="email" type="email" inputMode="email" autoCapitalize="none" autoCorrect="off" spellCheck={false} autoComplete="email" required maxLength={254} defaultValue={state.email} placeholder="you@example.com" className={input} />
            <IconMail className={fieldIcon} />
          </div>
        </div>
        <div>
          <label htmlFor="password" className="block text-base font-medium text-navy-900">Password <span className="text-slate-500" aria-hidden="true">*</span></label>
          <div className="relative mt-2">
            <PasswordInput id="password" name="password" autoComplete="current-password" required maxLength={128} placeholder="Your password" className={input} />
            <IconLock className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-slate-400" />
          </div>
          <div className="mt-3 text-right">
            <Link href="/forgot-password" className="-my-2 inline-block py-2 text-base font-medium text-brand-ink hover:underline">Forgot or reset password</Link>
          </div>
        </div>
        <button
          type="submit"
          disabled={pending}
          className="group inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-navy-900 to-navy-700 px-8 text-lg font-semibold text-white shadow-lg shadow-navy-900/25 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-navy-900/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 sm:w-auto sm:min-w-56"
        >
          {pending ? "Logging in…" : <>Log in <IconArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5" /></>}
        </button>
      </form>
      <p className="mt-12 rounded-2xl bg-gradient-to-br from-slate-50 to-sky-50/60 px-6 py-6 text-lg text-slate-700 ring-1 ring-slate-200/80">
        Don’t have an account?{" "}
        <Link href={next ? `/register?next=${encodeURIComponent(next)}` : "/register"} className="font-bold whitespace-nowrap text-accent-strong hover:underline">
          Sign up free
        </Link>
      </p>
    </>
  );
}
