"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { IconCheck, IconRefresh, IconShield } from "@/components/Icons";
import { resendConsentAction } from "@/app/register/studentActions";

type Props = {
  firstName: string;
  status: "ready" | "pending" | "declined";
  /** Masked, e.g. "pr••••@gmail.com". */
  parentEmail?: string;
};

/** Where a student stands: ready to learn, or waiting for (or declined by) a parent. */
export default function StudentStatus({ firstName, status, parentEmail }: Props) {
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const resend = () => start(async () => { const r = await resendConsentAction(); setMsg({ ok: r.ok, text: r.message }); });

  if (status === "ready") {
    return (
      <div className="card p-8 text-center sm:p-10">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-100 text-emerald-600"><IconCheck className="h-8 w-8" /></span>
        <h1 className="mt-5 font-display text-2xl font-bold text-navy-900">You’re all set, {firstName}!</h1>
        <p className="mt-2 text-slate-600">Your account is active. Pick a course and start learning.</p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/students" className="btn-primary">Browse student courses</Link>
          <Link href="/my-learning" className="btn-secondary">Go to My Learning</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="card p-8 sm:p-10">
      <span className="grid h-14 w-14 place-items-center rounded-full bg-violet-100 text-violet-700"><IconShield className="h-7 w-7" /></span>
      <h1 className="mt-5 font-display text-2xl font-bold text-navy-900">
        {status === "declined" ? "Your parent declined the request" : "Waiting for your parent’s approval"}
      </h1>
      <p className="mt-2 text-slate-600">
        {status === "declined"
          ? "Your account stays inactive for now. If this was a mistake, talk to your parent and send them a new link."
          : `Hi ${firstName}! Because you are under 18, we emailed your parent or guardian${parentEmail ? ` (${parentEmail})` : ""} a link to approve your account. As soon as they approve it, you can start learning.`}
      </p>
      <ol className="mt-6 space-y-3 text-sm text-slate-700">
        {["Ask your parent to open the email from NextGen Educator (check spam too)", "They review what we keep and tap “Give consent”", "Log in again — your courses are ready"].map((t, i) => (
          <li key={t} className="flex items-start gap-3">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-violet-100 text-xs font-bold text-violet-700">{i + 1}</span> {t}
          </li>
        ))}
      </ol>
      <div className="mt-7 flex flex-col gap-3 sm:flex-row">
        <button type="button" onClick={resend} disabled={pending} className="btn-primary"><IconRefresh className="h-4 w-4" /> {pending ? "Sending…" : "Send the email again"}</button>
        <Link href="/students" className="btn-secondary">Look at the courses meanwhile</Link>
      </div>
      {msg && <p role="status" className={`mt-4 rounded-lg px-4 py-3 text-sm ring-1 ${msg.ok ? "bg-emerald-50 text-emerald-800 ring-emerald-200" : "bg-amber-50 text-amber-900 ring-amber-200"}`}>{msg.text}</p>}
    </div>
  );
}
