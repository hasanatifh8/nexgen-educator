"use client";

import { useActionState, useEffect } from "react";
import { trackConversion } from "@/lib/adConversions";
import { submitEnquiry, type EnquiryState } from "@/app/actions/enquiry";
import { IconCheck } from "@/components/Icons";
import { CALL_TIMES } from "@/lib/enquiryOptions";

const field =
  "mt-1.5 block w-full rounded-xl border border-white/15 bg-white/10 px-3.5 py-3 text-sm text-white placeholder:text-slate-400 outline-none transition focus:border-accent focus:ring-4 focus:ring-accent/25";
const label = "block text-sm font-semibold text-white";

/** “Preparing for a specific interview?” — saved as an enquiry (source: role-ready) for the team to call back. */
export default function CallbackForm({ roles }: { roles: { courseId: string; role: string }[] }) {
  const [state, action, pending] = useActionState<EnquiryState, FormData>(submitEnquiry, {});
  const err = (k: string) => state.fieldErrors?.[k] && <p id={`cb-${k}-error`} className="mt-1.5 text-sm font-medium text-orange-200">{state.fieldErrors[k]}</p>;
  const described = (k: string) => (state.fieldErrors?.[k] ? { "aria-invalid": true, "aria-describedby": `cb-${k}-error` } : {});

  useEffect(() => {
    if (state.ok) trackConversion({ event: "lead_created", data: { type: "customer_action" } });
  }, [state.ok]);

  if (state.ok) {
    return (
      <div role="status" className="rounded-2xl bg-white/10 p-6 ring-1 ring-white/15">
        <p className="flex items-center gap-2 font-display text-xl font-bold text-white"><IconCheck className="h-6 w-6 text-emerald-300" /> Thank you{state.firstName ? `, ${state.firstName}` : ""}.</p>
        <p className="mt-2 text-slate-300">Our team will call you at the time you chose to talk about your interview and the right track.</p>
      </div>
    );
  }

  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2" noValidate>
      <input type="hidden" name="source" value="role-ready" />
      {/* Honeypot: hidden from people, filled by bots. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <label className={label}>Your name
        <input name="name" required autoComplete="name" maxLength={80} className={field} placeholder="e.g. Rohan Verma" {...described("name")} />
        {err("name")}
      </label>
      <label className={label}>Mobile number
        <input name="phone" type="tel" inputMode="tel" required autoComplete="tel" className={field} placeholder="10-digit mobile" {...described("phone")} />
        {err("phone")}
      </label>
      <label className={label}>Email <span className="font-normal text-slate-400">(optional)</span>
        <input name="email" type="email" autoComplete="email" className={field} placeholder="you@example.com" {...described("email")} />
        {err("email")}
      </label>
      <label className={label}>Target role
        <select name="courseId" required className={field} defaultValue={roles[0]?.courseId}>
          {roles.map((r) => <option key={r.courseId} value={r.courseId} className="text-navy-900">{r.role}</option>)}
        </select>
      </label>
      <label className={`${label} sm:col-span-2`}>The job you’re preparing for <span className="font-normal text-slate-400">(optional)</span>
        <textarea name="message" rows={3} maxLength={500} className={field} placeholder="Company, role and interview date, or paste the key lines of the job description" {...described("message")} />
        {err("message")}
      </label>
      <label className={label}>Best time to call
        <select name="callTime" className={field} defaultValue={CALL_TIMES[0]}>
          {CALL_TIMES.map((t) => <option key={t} value={t} className="text-navy-900">{t}</option>)}
        </select>
      </label>
      <div className="flex flex-col justify-end">
        <label className="flex min-h-11 items-start gap-3 text-sm text-slate-300">
          <input type="checkbox" name="consent" defaultChecked className="mt-0.5 h-5 w-5 shrink-0 accent-orange-500" {...described("consent")} />
          I agree to be called about NextGen Educator courses.
        </label>
        {err("consent")}
      </div>
      {state.error && <p role="alert" className="rounded-xl bg-orange-500/15 px-4 py-3 text-sm font-medium text-orange-100 ring-1 ring-orange-400/30 sm:col-span-2">{state.error}</p>}
      <div className="sm:col-span-2">
        <button type="submit" disabled={pending} className="btn-primary w-full px-6 py-3.5 text-base sm:w-auto">{pending ? "Sending…" : "Request a callback"}</button>
      </div>
    </form>
  );
}
