"use client";

import { startTransition, useActionState, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { trackConversion } from "@/lib/adConversions";
import { submitDemoRequest, type EnquiryState } from "@/app/actions/enquiry";
import { CALL_TIMES, DEMO_ROLES, DEMO_TEACHER_COUNTS } from "@/lib/enquiryOptions";
import { LIMITS, MOBILE_ERROR, emailError, nameError, normalizeMobile } from "@/lib/validation";
import { IconArrowRight, IconBuilding, IconCheck, IconPhone, IconX } from "./Icons";

const inputCls = (bad?: boolean) =>
  `mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-navy-900 outline-none transition placeholder:text-slate-400 focus:ring-4 ${
    bad ? "border-red-400 focus:ring-red-100" : "border-slate-300 focus:border-brand focus:ring-sky-100"
  }`;

const EMPTY = {
  name: "",
  role: "",
  school: "",
  city: "",
  phone: "",
  email: "",
  teachers: "",
  callTime: CALL_TIMES[0] as string,
  message: "",
  consent: true,
  website: "",
};
type Values = typeof EMPTY;

function Field({ id, label, optional, error, children }: { id: string; label: string; optional?: boolean; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-navy-900">
        {label} {optional && <span className="font-normal text-slate-500">(optional)</span>}
      </label>
      {children}
      {error && <p id={`${id}-err`} className="mt-1 text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}

function DemoForm({ onClose }: { onClose: () => void }) {
  const [state, dispatch, pending] = useActionState<EnquiryState, FormData>(submitDemoRequest, {});
  const [v, setV] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [seen, setSeen] = useState(state);
  if (state !== seen) {
    setSeen(state);
    setErrors(state.fieldErrors ?? {});
  }
  const set = (k: keyof Values, val: string | boolean) => {
    setV((s) => ({ ...s, [k]: val }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };
  const aria = (k: string) => ({ "aria-invalid": !!errors[k] || undefined, "aria-describedby": errors[k] ? `demo-${k}-err` : undefined });

  const onSubmit = (ev: FormEvent) => {
    ev.preventDefault();
    // Quick checks for instant feedback; the server checks everything again.
    const e: Record<string, string> = {};
    const nameErr = nameError(v.name, "name", { min: 2, max: LIMITS.fullName });
    if (nameErr) e.name = nameErr;
    if (!v.role) e.role = "Choose your role.";
    if (v.school.trim().length < 3) e.school = "Enter your school or institution’s name.";
    if (v.city.trim().length < 2) e.city = "Enter your city.";
    if (!normalizeMobile(v.phone)) e.phone = MOBILE_ERROR;
    const emailErr = emailError(v.email);
    if (emailErr) e.email = emailErr;
    if (!v.teachers) e.teachers = "Choose how many teachers.";
    if (!v.consent) e.consent = "Please allow us to contact you.";
    setErrors(e);
    if (Object.keys(e).length) {
      document.getElementById(`demo-${Object.keys(e)[0]}`)?.focus();
      return;
    }
    const fd = new FormData();
    Object.entries({ ...v, consent: v.consent ? "on" : "" }).forEach(([k, val]) => fd.set(k, String(val)));
    startTransition(() => dispatch(fd));
  };

  useEffect(() => {
    if (state.ok) trackConversion({ event: "lead_created", data: { type: "customer_action" } });
  }, [state.ok]);

  if (state.ok) {
    return (
      <div className="animate-fade-up px-6 py-10 text-center sm:px-10" role="status">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-100 text-emerald-600"><IconCheck className="h-8 w-8" /></span>
        <h2 className="mt-5 font-display text-2xl font-bold text-navy-900">Thank you{state.firstName ? `, ${state.firstName}` : ""}!</h2>
        <p className="mt-2 text-slate-600">We’ve received your demo request for <span className="font-semibold text-navy-900">{v.school}</span>.</p>
        <p className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-sky-50 px-4 py-3 text-sm font-semibold text-sky-900 ring-1 ring-sky-100">
          <IconPhone className="h-4 w-4" /> Our team will call you within 1 working day to set up your demo.
        </p>
        <button type="button" onClick={onClose} className="btn-primary mt-6 w-full">Done</button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4 px-6 pt-2 pb-6 sm:px-8 sm:pb-8">
      {state.error && !Object.values(errors).some(Boolean) && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700 ring-1 ring-red-200">{state.error}</p>
      )}
      {/* Honeypot for bots — hidden from people and screen readers. */}
      <input type="text" name="website" value={v.website} onChange={(e) => set("website", e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 opacity-0" />

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="demo-name" label="Your name" error={errors.name}>
          <input id="demo-name" autoComplete="name" maxLength={80} value={v.name} onChange={(e) => set("name", e.target.value)} className={inputCls(!!errors.name)} {...aria("name")} />
        </Field>
        <Field id="demo-role" label="Your role" error={errors.role}>
          <select id="demo-role" value={v.role} onChange={(e) => set("role", e.target.value)} className={inputCls(!!errors.role)} {...aria("role")}>
            <option value="" disabled>Choose…</option>
            {DEMO_ROLES.map((r) => <option key={r}>{r}</option>)}
          </select>
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-[1.4fr_1fr]">
        <Field id="demo-school" label="School / institution" error={errors.school}>
          <input id="demo-school" autoComplete="organization" maxLength={120} placeholder="e.g. Sunrise Public School" value={v.school} onChange={(e) => set("school", e.target.value)} className={inputCls(!!errors.school)} {...aria("school")} />
        </Field>
        <Field id="demo-city" label="City" error={errors.city}>
          <input id="demo-city" autoComplete="address-level2" maxLength={60} value={v.city} onChange={(e) => set("city", e.target.value)} className={inputCls(!!errors.city)} {...aria("city")} />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="demo-phone" label="Mobile number" error={errors.phone}>
          <div className="relative">
            <span className="absolute top-1/2 left-3.5 mt-0.75 -translate-y-1/2 text-sm text-slate-500">+91</span>
            <input id="demo-phone" type="tel" inputMode="tel" autoComplete="tel-national" maxLength={20} placeholder="98765 43210" value={v.phone}
              onChange={(e) => set("phone", e.target.value)} className={`${inputCls(!!errors.phone)} pl-12`} {...aria("phone")} />
          </div>
        </Field>
        <Field id="demo-email" label="Work email" error={errors.email}>
          <input id="demo-email" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} maxLength={254} placeholder="principal@school.edu.in" value={v.email}
            onChange={(e) => set("email", e.target.value)} className={inputCls(!!errors.email)} {...aria("email")} />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="demo-teachers" label="Number of teachers" error={errors.teachers}>
          <select id="demo-teachers" value={v.teachers} onChange={(e) => set("teachers", e.target.value)} className={inputCls(!!errors.teachers)} {...aria("teachers")}>
            <option value="" disabled>Choose…</option>
            {DEMO_TEACHER_COUNTS.map((t) => <option key={t}>{t}</option>)}
          </select>
        </Field>
        <Field id="demo-time" label="Best time to call">
          <select id="demo-time" value={v.callTime} onChange={(e) => set("callTime", e.target.value)} className={inputCls()}>
            {CALL_TIMES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </Field>
      </div>
      <Field id="demo-message" label="What would you like to see?" optional error={errors.message}>
        <textarea id="demo-message" rows={3} maxLength={500} value={v.message} onChange={(e) => set("message", e.target.value)}
          placeholder="e.g. AI training for 40 primary teachers before the new session, with certificates." className={inputCls(!!errors.message)} />
      </Field>
      <label className="flex items-start gap-2.5 text-xs text-slate-600">
        <input type="checkbox" checked={v.consent} onChange={(e) => set("consent", e.target.checked)} className="mt-0.5 h-4 w-4 accent-brand" />
        I agree to be contacted by NextGen Educator by phone, email or WhatsApp about this demo.
      </label>
      {errors.consent && <p className="-mt-2 text-xs font-medium text-red-600">{errors.consent}</p>}

      <button type="submit" disabled={pending} className="btn-primary w-full py-3 text-base">
        {pending ? "Sending…" : "Request my demo"}
      </button>
      <p className="text-center text-xs text-slate-500">Free, no obligation · We usually call within 1 working day</p>
    </form>
  );
}

/** "Request a Demo" button for schools: opens a short form that reaches our team as an enquiry. */
export default function DemoRequestDialog({ className = "btn-primary px-6 py-3", label = "Request a Demo" }: { className?: string; label?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [session, setSession] = useState(0);

  const show = () => {
    setSession((s) => s + 1); // fresh, empty form every time it opens
    setOpen(true);
    ref.current?.showModal();
  };
  const close = () => ref.current?.close();

  return (
    <>
      <button type="button" onClick={show} className={className} aria-haspopup="dialog">
        {label} <IconArrowRight className="h-4 w-4" />
      </button>
      <dialog
        ref={ref}
        onClose={() => setOpen(false)}
        onClick={(e) => e.target === ref.current && close()}
        aria-labelledby="demo-title"
        className="m-auto w-[calc(100%-2rem)] max-w-xl overflow-hidden rounded-2xl p-0 text-left shadow-2xl backdrop:bg-navy-950/60 backdrop:backdrop-blur-sm"
      >
        {open && (
          <div className="max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4 bg-navy-900 px-6 py-5 text-white sm:px-8">
              <div>
                <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-sky-300 uppercase"><IconBuilding className="h-4 w-4" /> For schools &amp; principals</p>
                <h2 id="demo-title" className="mt-1 font-display text-xl leading-snug font-bold">Request a free demo</h2>
                <p className="mt-1 text-sm text-slate-300">See courses, staff dashboards and certificates for your school — in a short call with our team.</p>
              </div>
              <button type="button" onClick={close} className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white" aria-label="Close">
                <IconX className="h-5 w-5" />
              </button>
            </div>
            <div className="pt-4">
              <DemoForm key={session} onClose={close} />
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
