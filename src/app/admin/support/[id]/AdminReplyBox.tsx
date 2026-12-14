"use client";

import { useActionState, useEffect, useRef } from "react";
import { adminReplyAction, type AdminReplyState } from "../actions";

/** Templates for the replies we send most, so the team answers fast and in the same friendly tone. */
const TEMPLATES: { label: string; text: string }[] = [
  { label: "Course is now open", text: "Thank you for your patience. I have checked your payment and your course is now open. Please log in and go to My Learning → My courses to start. If you face any trouble, just reply here." },
  { label: "Need payment reference", text: "To check this payment quickly, please send us the UPI reference number (or a screenshot of the payment) from your GPay, PhonePe, Paytm or bank SMS. You can attach it here." },
  { label: "Failed payment refund", text: "We checked and this payment did not complete on our side, so no course was charged. When a payment fails, the bank returns the money automatically, usually within 5–7 working days. If it is not back by then, reply here and we will follow up with the bank for you." },
  { label: "Password reset", text: "Please open the login page and tap “Forgot password”, then enter your registered email. You will get a link to set a new password (please check Spam too). Reply here if the email does not arrive." },
];

export default function AdminReplyBox({ ticketId, resolved }: { ticketId: string; resolved: boolean }) {
  const [state, action, pending] = useActionState<AdminReplyState, FormData>(adminReplyAction.bind(null, ticketId), {});
  const ref = useRef<HTMLTextAreaElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={action} className="card p-5">
      <label htmlFor="reply" className="font-display text-lg font-bold text-navy-900">Reply to the learner</label>
      <div className="mt-2 flex flex-wrap gap-2">
        {TEMPLATES.map((t) => (
          <button key={t.label} type="button" onClick={() => { if (ref.current) { ref.current.value = t.text; ref.current.focus(); } }}
            className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-sky-50 hover:text-brand-ink">{t.label}</button>
        ))}
      </div>
      <textarea ref={ref} id="reply" name="message" rows={6} maxLength={2000} required placeholder="Write a clear, friendly reply. It is emailed to the learner."
        className="mt-3 w-full resize-y rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 outline-none focus:border-brand focus:ring-4 focus:ring-sky-100" />
      <label className="mt-3 flex items-center gap-2 text-sm text-slate-700">
        <input type="checkbox" name="resolve" defaultChecked={!resolved} className="h-4 w-4 accent-sky-700" /> Mark as resolved (the learner can still reply to reopen)
      </label>
      {state.error && <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700 ring-1 ring-red-200">{state.error}</p>}
      {state.notice && <p role="status" className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-800 ring-1 ring-emerald-200">{state.notice}</p>}
      <button type="submit" disabled={pending} className="btn-primary mt-4">{pending ? "Sending…" : "Send reply by email"}</button>
    </form>
  );
}
