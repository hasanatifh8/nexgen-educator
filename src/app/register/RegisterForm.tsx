"use client";

import Link from "next/link";
import LocationFields from "@/components/LocationFields";
import PasswordInput from "@/components/PasswordInput";
import { useSearchParams } from "next/navigation";
import { useActionState, useState, type FormEvent, type ReactNode } from "react";
import { IconArrowRight, IconCheck } from "@/components/Icons";
import { register } from "./actions";
import { PASSWORD_RULES, ROLES, WORK_STATUSES, isWorkStatus, readRegisterForm, validateRegistration, type FieldErrors, type RegisterState } from "./validation";

const initialState: RegisterState = { status: "idle" };

export type PickedCourse = { id: string; title: string; meta: string };

const inputBase =
  "mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-navy-900 outline-none transition placeholder:text-slate-400 focus:ring-4";
const inputClass = (invalid: boolean) =>
  `${inputBase} ${invalid ? "border-red-400 focus:border-red-500 focus:ring-red-100" : "border-slate-300 focus:border-brand focus:ring-sky-100"}`;

function Field({ id, label, error, hint, children }: { id: string; label: ReactNode; error?: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-navy-900">{label}</label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-xs font-medium text-red-600">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
}

/** “You’re enrolling for”: the course finder’s picks, saved to the new account. Learners can untick any. */
function PickedCourses({ picks, chosen, toggle }: { picks: PickedCourse[]; chosen: string[]; toggle: (id: string) => void }) {
  return (
    <fieldset className="rounded-2xl border border-brand/30 bg-gradient-to-br from-sky-50 to-white p-4 sm:p-5">
      <legend className="sr-only">Courses you are enrolling for</legend>
      <p className="flex items-center gap-2 text-xs font-bold tracking-wide text-brand-ink uppercase">
        <IconCheck className="h-4 w-4" /> You’re enrolling for
      </p>
      <ul className="mt-3 space-y-2">
        {picks.map((c, i) => (
          <li key={c.id}>
            <label className={`flex cursor-pointer items-start gap-3 rounded-xl bg-white p-3 ring-1 transition-colors ${chosen.includes(c.id) ? "ring-brand/40" : "opacity-60 ring-slate-200"}`}>
              <input type="checkbox" name="interest" value={c.id} checked={chosen.includes(c.id)} onChange={() => toggle(c.id)} className="mt-1 h-4 w-4 accent-brand" />
              <span className="min-w-0 flex-1">
                {i === 0 && <span className="block text-[11px] font-bold tracking-wide text-accent-strong uppercase">Best match</span>}
                <span className="block text-sm leading-snug font-semibold text-navy-900">{c.title}</span>
                <span className="text-xs text-slate-500">{c.meta}</span>
              </span>
            </label>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-slate-500">We’ll save these to your account. After you register and complete your profile, our team unlocks them for you.</p>
    </fieldset>
  );
}

export default function RegisterForm({ picks = [] }: { picks?: PickedCourse[] }) {
  const [chosen, setChosen] = useState(picks.map((c) => c.id));
  const toggle = (id: string) => setChosen((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));
  const [state, formAction, pending] = useActionState(register, initialState);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [seenState, setSeenState] = useState(state);
  const [round, setRound] = useState(0);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [workStatus, setWorkStatus] = useState(state.values?.workStatus ?? "");
  const ws = isWorkStatus(workStatus) ? WORK_STATUSES[workStatus] : null;
  const next = useSearchParams().get("next") ?? "";

  // Adopt server-side errors whenever a new action result arrives.
  if (state !== seenState) {
    setSeenState(state);
    setErrors(state.errors ?? {});
    // React resets a form after its action returns, which wipes dropdowns back to “Select…”. Remounting the
    // form (new key) rebuilds every field from the values the server echoed back instead.
    setRound((r) => r + 1);
  }

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    const errs = validateRegistration(readRegisterForm(new FormData(e.currentTarget)));
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      e.preventDefault();
      e.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    }
  };

  const clearError = (e: FormEvent<HTMLFormElement>) => {
    const name = (e.target as HTMLInputElement).name as keyof FieldErrors;
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  if (state.status === "success" && state.user) {
    return (
      <div className="animate-fade-up text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-100 text-emerald-600">
          <IconCheck className="h-8 w-8" />
        </span>
        <h2 className="mt-6 font-display text-2xl font-bold text-navy-900">Welcome aboard, {state.user.firstName}!</h2>
        <p className="mt-2 text-slate-600">
          Your account has been created for <span className="font-semibold text-navy-900">{state.user.email}</span>.
        </p>
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <Link href="/my-learning" className="btn-primary py-3">Go to My Learning</Link>
          <Link href="/courses" className="btn-secondary py-3">Browse Courses</Link>
        </div>
      </div>
    );
  }

  const v = state.values ?? {};
  const aria = (name: keyof FieldErrors) => ({
    "aria-invalid": !!errors[name],
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });

  return (
    <form key={round} action={formAction} onSubmit={onSubmit} onInput={clearError} noValidate className="space-y-5">
      <input type="hidden" name="next" value={next} />
      {picks.length > 0 && <PickedCourses picks={picks} chosen={chosen} toggle={toggle} />}
      {state.status === "error" && state.message && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700 ring-1 ring-red-200">
          {state.message}
        </p>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="firstName" label="First name" error={errors.firstName}>
          <input id="firstName" name="firstName" autoComplete="given-name" maxLength={50} defaultValue={v.firstName} className={inputClass(!!errors.firstName)} {...aria("firstName")} />
        </Field>
        <Field id="lastName" label="Last name" error={errors.lastName}>
          <input id="lastName" name="lastName" autoComplete="family-name" maxLength={50} defaultValue={v.lastName} className={inputClass(!!errors.lastName)} {...aria("lastName")} />
        </Field>
      </div>

      <Field id="email" label="Email" error={errors.email}>
        <input id="email" name="email" type="email" inputMode="email" autoCapitalize="none" autoCorrect="off" spellCheck={false} autoComplete="email" maxLength={254} placeholder="you@example.com" defaultValue={v.email} className={inputClass(!!errors.email)} {...aria("email")} />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="role" label="I am a…" error={errors.role}>
          <select id="role" name="role" defaultValue={v.role ?? ""} className={inputClass(!!errors.role)} {...aria("role")}>
            <option value="" disabled>Select your role</option>
            {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </Field>
        <Field id="workStatus" label="Current work status" error={errors.workStatus}>
          <select id="workStatus" name="workStatus" value={workStatus} onChange={(e) => setWorkStatus(e.target.value)} className={inputClass(!!errors.workStatus)} {...aria("workStatus")}>
            <option value="" disabled>Select…</option>
            {Object.entries(WORK_STATUSES).map(([k, w]) => <option key={k} value={k}>{w.label}</option>)}
          </select>
        </Field>
      </div>

      <Field
        id="institution"
        label={<>{ws?.institution ?? "School / institution"} {(!ws || ws.optional) && <span className="font-normal text-slate-500">(optional)</span>}</>}
        error={errors.institution}
      >
        <input id="institution" name="institution" autoComplete="organization" maxLength={120} placeholder={ws?.placeholder} defaultValue={v.institution} className={inputClass(!!errors.institution)} {...aria("institution")} />
      </Field>

      <LocationFields values={v} errors={errors} />

      <Field id="password" label="Password" error={errors.password}>
        <PasswordInput
          id="password"
          maxLength={128}
          name="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={inputClass(!!errors.password)}
          {...aria("password")}
        />
      </Field>
      <ul className="-mt-2 grid grid-cols-2 gap-x-4 gap-y-1">
        {PASSWORD_RULES.map((r) => {
          const ok = r.test(password);
          return (
            <li key={r.label} className={`flex items-center gap-1.5 text-xs transition-colors ${ok ? "text-emerald-600" : "text-slate-400"}`}>
              <IconCheck className="h-3.5 w-3.5" /> {r.label}
            </li>
          );
        })}
      </ul>

      <Field id="confirmPassword" label="Confirm password" error={errors.confirmPassword}>
        <PasswordInput
          id="confirmPassword"
          maxLength={128}
          name="confirmPassword"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className={inputClass(!!errors.confirmPassword)}
          {...aria("confirmPassword")}
        />
      </Field>

      <div className="space-y-3 pt-1">
        <label className="flex items-start gap-3 text-sm text-slate-600">
          <input type="checkbox" name="terms" defaultChecked={v.terms} className="mt-0.5 h-4 w-4 accent-brand" {...aria("terms")} />
          <span>
            I agree to the <a href="/terms" target="_blank" rel="noopener" className="font-semibold text-brand-ink hover:underline">Terms of Service</a> and{" "}
            <a href="/privacy" target="_blank" rel="noopener" className="font-semibold text-brand-ink hover:underline">Privacy Policy</a>.
          </span>
        </label>
        {errors.terms && <p id="terms-error" className="-mt-1 pl-7 text-xs font-medium text-red-600">{errors.terms}</p>}
        <label className="flex items-start gap-3 text-sm text-slate-600">
          <input type="checkbox" name="newsletter" defaultChecked={v.newsletter ?? true} className="mt-0.5 h-4 w-4 accent-brand" />
          <span>Send me The Educator’s Brief — weekly teaching strategies and new certifications.</span>
        </label>
      </div>

      <button type="submit" disabled={pending} className="btn-primary w-full py-3 text-base">
        {pending ? "Creating your account…" : <>Create Account <IconArrowRight className="h-4 w-4" /></>}
      </button>

      <p className="text-center text-sm text-slate-600">
        Already have an account?{" "}
        <Link href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"} className="font-semibold text-brand-ink hover:underline">Log in</Link>
      </p>
    </form>
  );
}
