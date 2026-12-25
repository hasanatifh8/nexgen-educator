"use client";

import { startTransition, useActionState, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { IconShield } from "@/components/Icons";
import { saveProfileAction } from "./actions";
import { MOBILE_ERROR, normalizeMobile, placeError } from "@/lib/validation";
import { QUALIFICATIONS, STATES, type ProfileState } from "./constants";

type Existing = { phone: string; city: string; state: string; qualification: string; experienceYears: number } | null;

type Values = { phone: string; city: string; state: string; qualification: string; experienceYears: string };
type Errors = Partial<Record<keyof Values, string>>;

const inputCls = (bad?: boolean) =>
  `mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-navy-900 outline-none transition placeholder:text-slate-400 focus:ring-4 ${
    bad ? "border-red-400 focus:ring-red-100" : "border-slate-300 focus:border-brand focus:ring-sky-100"
  }`;

function Field({ id, label, error, hint, children }: { id: string; label: ReactNode; error?: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <div data-field={id}>
      <label htmlFor={id} className="block text-sm font-semibold text-navy-900">{label}</label>
      {children}
      {error ? <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p> : hint ? <p className="mt-1.5 text-xs text-slate-500">{hint}</p> : null}
    </div>
  );
}

type Props = {
  existing: Existing;
  /** City and state from the sign-up form, used until the profile has its own. */
  prefill?: { city: string; state: string };
  next?: string;
  /** "admin": an administrator fills the profile in for a learner (wording changes, plus a verify-now option). */
  mode?: "learner" | "admin";
  action?: (prev: ProfileState, fd: FormData) => Promise<ProfileState>;
  /** Extra fields sent with the form, e.g. the learner's id for the admin action. */
  hidden?: Record<string, string>;
  learnerName?: string;
};

/** The teacher profile: contact and teaching details only. No ID document, CV or photo is asked for. */
export default function ProfileForm({ existing, prefill, next = "", mode = "learner", action = saveProfileAction, hidden = {}, learnerName = "the learner" }: Props) {
  const admin = mode === "admin";
  const [verifyNow, setVerifyNow] = useState(false);
  const [state, dispatch, pending] = useActionState<ProfileState, FormData>(action, {});
  const [v, setV] = useState<Values>({
    phone: existing?.phone ?? "",
    city: existing?.city ?? prefill?.city ?? "",
    state: existing?.state ?? prefill?.state ?? "",
    qualification: existing?.qualification ?? "",
    experienceYears: String(existing?.experienceYears ?? ""),
  });
  const [errors, setErrors] = useState<Errors>({});
  const [seen, setSeen] = useState(state);
  const formRef = useRef<HTMLFormElement>(null);
  // Until hydration finishes, a click would do a plain page reload; keep the button disabled until then.
  const [ready, setReady] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- flips once after hydration
  useEffect(() => setReady(true), []);

  // Show server-side errors when a new action result arrives.
  if (state !== seen) {
    setSeen(state);
    setErrors((state.fieldErrors ?? {}) as Errors);
  }

  const set = <K extends keyof Values>(k: K, val: Values[K]) => {
    setV((s) => ({ ...s, [k]: val }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const validate = (): Errors => {
    const e: Errors = {};
    if (!normalizeMobile(v.phone)) e.phone = MOBILE_ERROR;
    const cityErr = placeError(v.city, "city");
    if (cityErr) e.city = cityErr;
    if (!v.state) e.state = "Select your state.";
    if (!v.qualification) e.qualification = "Select your highest qualification.";
    const exp = Number(v.experienceYears);
    if (v.experienceYears === "" || !Number.isInteger(exp) || exp < 0 || exp > 50) e.experienceYears = "Enter whole years from 0 to 50.";
    return Object.fromEntries(Object.entries(e).filter(([, m]) => m)) as Errors;
  };

  const onSubmit = (ev: FormEvent) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) {
      formRef.current?.querySelector(`[data-field="${first}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    // Build the payload ourselves (instead of <form action>) so React never resets the form —
    // nothing the user typed is lost if the server sends back an error.
    const fd = new FormData();
    fd.set("next", next);
    fd.set("phone", v.phone);
    fd.set("city", v.city);
    fd.set("state", v.state);
    fd.set("qualification", v.qualification);
    fd.set("experienceYears", v.experienceYears);
    for (const [k, val] of Object.entries(hidden)) fd.set(k, val);
    if (admin && verifyNow) fd.set("verifyNow", "on");
    startTransition(() => dispatch(fd));
  };

  const errorCount = Object.values(errors).filter(Boolean).length;

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="space-y-8">
      {(state.error || errorCount > 0) && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700 ring-1 ring-red-200">
          {errorCount > 0 ? `Please fix ${errorCount} highlighted field${errorCount > 1 ? "s" : ""} below.` : state.error}
        </p>
      )}

      <fieldset className="space-y-5">
        <legend className="font-display text-lg font-semibold text-navy-900">{admin ? `About ${learnerName}` : "About you"}</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="phone" label="Mobile number" error={errors.phone}>
            <div className="relative">
              <span className="absolute top-1/2 left-3.5 mt-0.75 -translate-y-1/2 text-sm text-slate-500">+91</span>
              <input id="phone" type="tel" inputMode="tel" autoComplete="tel-national" placeholder="98765 43210" value={v.phone}
                onChange={(e) => set("phone", e.target.value)} className={`${inputCls(!!errors.phone)} pl-12`} />
            </div>
          </Field>
          <Field id="experienceYears" label="Teaching experience (years)" error={errors.experienceYears}>
            <input id="experienceYears" type="number" min={0} max={50} placeholder="e.g. 3" value={v.experienceYears}
              onChange={(e) => set("experienceYears", e.target.value)} className={inputCls(!!errors.experienceYears)} />
          </Field>
          <Field id="city" label="City" error={errors.city}>
            <input id="city" autoComplete="address-level2" maxLength={60} value={v.city} onChange={(e) => set("city", e.target.value)} className={inputCls(!!errors.city)} />
          </Field>
          <Field id="state" label="State / UT" error={errors.state}>
            <select id="state" value={v.state} onChange={(e) => set("state", e.target.value)} className={inputCls(!!errors.state)}>
              <option value="" disabled>Select…</option>
              {STATES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
        </div>
        <Field id="qualification" label="Highest qualification" error={errors.qualification}>
          <select id="qualification" value={v.qualification} onChange={(e) => set("qualification", e.target.value)} className={inputCls(!!errors.qualification)}>
            <option value="" disabled>Select…</option>
            {QUALIFICATIONS.map((q) => <option key={q}>{q}</option>)}
          </select>
        </Field>
      </fieldset>

      {admin && (
        <label className="flex items-start gap-3 rounded-xl bg-emerald-50/60 p-4 text-sm text-emerald-900 ring-1 ring-emerald-200">
          <input type="checkbox" checked={verifyNow} onChange={(e) => setVerifyNow(e.target.checked)} className="mt-0.5 h-4 w-4 accent-emerald-600" />
          <span>
            <span className="font-semibold">I have checked these details — mark the profile as verified.</span> Leave unticked to send it to the normal review queue.
          </span>
        </label>
      )}

      <button type="submit" disabled={pending || !ready} className="btn-primary w-full py-3.5 text-base">
        {!ready ? "Loading…" : pending ? "Saving…" : admin ? (existing ? "Save profile changes" : "Complete profile for learner") : existing ? "Save profile" : "Save and continue"}
      </button>
      <p className="flex items-center justify-center gap-1.5 text-xs text-slate-500"><IconShield className="h-4 w-4" /> Your details are private and never shown publicly.</p>
    </form>
  );
}
