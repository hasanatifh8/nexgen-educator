"use client";

import { useActionState } from "react";
import { requestInterviewAction, type InterviewFormState } from "./actions";

const field = "mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-brand focus:ring-2 focus:ring-brand/20 focus:outline-none";

/** Asks for a live mock interview: three times that suit the learner, a phone number and an optional focus. */
export default function InterviewRequest({ programId, phone }: { programId: string; phone?: string }) {
  const [state, action, pending] = useActionState<InterviewFormState, FormData>(requestInterviewAction, {});
  if (state.done) {
    return <p className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800 ring-1 ring-emerald-100">Request sent. Our team will confirm a time within two working days and email you the video link.</p>;
  }
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="programId" value={programId} />
      <fieldset>
        <legend className="text-sm font-semibold text-navy-900">When are you free? Suggest 2–3 times (India time)</legend>
        <div className="mt-2 grid gap-3 sm:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <label key={i} className="text-xs font-medium text-slate-600">
              Option {i}{i === 3 ? " (optional)" : ""}
              <input name={`time${i}`} required={i < 3} maxLength={80} placeholder={["e.g. Sat 10am–1pm", "e.g. Mon after 6pm", "e.g. Wed 3–5pm"][i - 1]} className={field} />
            </label>
          ))}
        </div>
      </fieldset>
      <label className="block text-sm font-semibold text-navy-900">
        Mobile number
        <input name="phone" type="tel" inputMode="tel" required defaultValue={phone} placeholder="10-digit mobile" className={field} />
      </label>
      <label className="block text-sm font-semibold text-navy-900">
        Anything to focus on? <span className="font-normal text-slate-500">(optional)</span>
        <textarea name="note" rows={2} maxLength={300} placeholder="e.g. I have a TCS interview next month, and I get nervous in the HR round" className={field} />
      </label>
      {state.error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700 ring-1 ring-red-100">{state.error}</p>}
      <button type="submit" disabled={pending} className="btn-primary">{pending ? "Sending…" : "Request my live mock interview"}</button>
    </form>
  );
}
