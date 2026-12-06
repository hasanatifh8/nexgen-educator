"use client";

import { useActionState } from "react";
import { IconCheck, IconShield } from "@/components/Icons";
import { decideConsentAction, type ConsentState } from "./actions";

export default function ConsentForm({ token, childName, parentName }: { token: string; childName: string; parentName: string }) {
  const [state, action, pending] = useActionState<ConsentState, FormData>(decideConsentAction, {});
  const fe = state.fieldErrors ?? {};

  if (state.done) {
    return (
      <div className="py-6 text-center">
        <span className={`mx-auto grid h-16 w-16 place-items-center rounded-full ${state.done === "granted" ? "bg-emerald-100 text-emerald-600" : "bg-slate-100 text-slate-500"}`}>
          {state.done === "granted" ? <IconCheck className="h-8 w-8" /> : <IconShield className="h-8 w-8" />}
        </span>
        <h2 className="mt-5 font-display text-2xl font-bold text-navy-900">{state.done === "granted" ? "Thank you — consent recorded" : "You declined"}</h2>
        <p className="mt-2 text-slate-600">
          {state.done === "granted"
            ? `${childName}’s account is now active, and we’ve let them know by email. You can withdraw consent or ask us to delete the account at any time.`
            : `${childName}’s account stays inactive. If this was a mistake, ask them to send you a new link from their account.`}
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="token" value={token} />
      {state.error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700 ring-1 ring-red-200">{state.error}</p>}
      <div>
        <label htmlFor="signedName" className="block text-sm font-semibold text-navy-900">Your full name</label>
        <input id="signedName" name="signedName" defaultValue={parentName} maxLength={80} autoComplete="name"
          className={`mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm outline-none focus:ring-4 ${fe.signedName ? "border-red-400 focus:ring-red-100" : "border-slate-300 focus:border-brand focus:ring-sky-100"}`} />
        {fe.signedName && <p className="mt-1.5 text-xs font-medium text-red-600">{fe.signedName}</p>}
      </div>
      <label className="flex items-start gap-3 text-sm text-slate-700">
        <input type="checkbox" name="adult" className="mt-0.5 h-4 w-4 accent-brand" />
        <span>I am {childName}’s parent or legal guardian, and I am 18 years or older.</span>
      </label>
      {fe.adult && <p className="-mt-3 pl-7 text-xs font-medium text-red-600">{fe.adult}</p>}
      <label className="flex items-start gap-3 text-sm text-slate-700">
        <input type="checkbox" name="agree" className="mt-0.5 h-4 w-4 accent-brand" />
        <span>I consent to NextGen Educator processing {childName}’s personal data as described above, so they can take courses and earn certificates.</span>
      </label>
      {fe.agree && <p className="-mt-3 pl-7 text-xs font-medium text-red-600">{fe.agree}</p>}
      <div className="grid gap-3 pt-2 sm:grid-cols-[2fr_1fr]">
        <button type="submit" name="decision" value="grant" disabled={pending} className="btn-primary py-3 text-base">{pending ? "Saving…" : "Give consent"}</button>
        <button type="submit" name="decision" value="decline" disabled={pending} className="btn-secondary py-3">Decline</button>
      </div>
    </form>
  );
}
