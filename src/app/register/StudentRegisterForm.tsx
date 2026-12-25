"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useActionState, useState, type FormEvent, type ReactNode } from "react";
import LocationFields from "@/components/LocationFields";
import PasswordInput from "@/components/PasswordInput";
import { IconArrowRight, IconCheck, IconShield } from "@/components/Icons";
import { COLLEGE_YEARS, DEV_EXPERIENCE, GUARDIAN_RELATIONS, SCHOOL_BOARDS, SCHOOL_CLASSES, ageOn } from "@/lib/accounts";
import { registerStudent } from "./studentActions";
import { readStudentForm, validateStudent, type StudentErrors, type StudentState, type StudentTrack } from "./studentValidation";
import { PASSWORD_RULES } from "./validation";

const cls = (bad: boolean) =>
  `mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-navy-900 outline-none transition placeholder:text-slate-400 focus:ring-4 ${
    bad ? "border-red-400 focus:border-red-500 focus:ring-red-100" : "border-slate-300 focus:border-brand focus:ring-sky-100"
  }`;

function Field({ id, label, error, hint, children }: { id: string; label: ReactNode; error?: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-navy-900">{label}</label>
      {children}
      {error ? <p id={`${id}-error`} className="mt-1.5 text-xs font-medium text-red-600">{error}</p> : hint ? <p className="mt-1.5 text-xs text-slate-500">{hint}</p> : null}
    </div>
  );
}

const optional = <span className="font-normal text-slate-500">(optional)</span>;
const today = () => new Date().toISOString().slice(0, 10);

/** Sign-up for school students, college students and developers. Under-18s add a parent, who must approve by email. */
export default function StudentRegisterForm({ track }: { track: StudentTrack }) {
  const [state, action, pending] = useActionState<StudentState, FormData>(registerStudent, { status: "idle" });
  const [errors, setErrors] = useState<StudentErrors>({});
  const [seen, setSeen] = useState(state);
  const [round, setRound] = useState(0);
  const [confirm, setConfirm] = useState("");
  const v = state.values ?? {};
  const next = useSearchParams().get("next") ?? "";
  const [dob, setDob] = useState(v.dob ?? "");
  const [password, setPassword] = useState("");
  const age = ageOn(dob);
  // Show the parent section for school students until a date of birth shows they are 18 or older.
  const minor = age === null ? track === "school" : age < 18;

  if (state !== seen) {
    setSeen(state);
    setErrors(state.errors ?? {});
    // React resets a form after its action returns, which wipes dropdowns back to “Select…”. Remounting the
    // form (new key) rebuilds every field from the values the server echoed back instead.
    setRound((r) => r + 1);
  }

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    const errs = validateStudent(readStudentForm(new FormData(e.currentTarget)));
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      e.preventDefault();
      e.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    }
  };
  const clear = (e: FormEvent<HTMLFormElement>) => {
    const n = (e.target as HTMLInputElement).name as keyof StudentErrors;
    if (errors[n]) setErrors((p) => ({ ...p, [n]: undefined }));
  };
  const aria = (n: keyof StudentErrors) => ({ "aria-invalid": !!errors[n], "aria-describedby": errors[n] ? `${n}-error` : undefined });

  return (
    <form key={round} action={action} onSubmit={onSubmit} onInput={clear} noValidate className="space-y-5">
      <input type="hidden" name="track" value={track} />
      <input type="hidden" name="next" value={next} />
      {state.status === "error" && state.message && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700 ring-1 ring-red-200">{state.message}</p>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="firstName" label="First name" error={errors.firstName}>
          <input id="firstName" name="firstName" autoComplete="given-name" maxLength={50} defaultValue={v.firstName} className={cls(!!errors.firstName)} {...aria("firstName")} />
        </Field>
        <Field id="lastName" label="Last name" error={errors.lastName}>
          <input id="lastName" name="lastName" autoComplete="family-name" maxLength={50} defaultValue={v.lastName} className={cls(!!errors.lastName)} {...aria("lastName")} />
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="email" label="Your email" error={errors.email}>
          <input id="email" name="email" type="email" inputMode="email" autoCapitalize="none" autoCorrect="off" spellCheck={false} autoComplete="email" maxLength={254} defaultValue={v.email} className={cls(!!errors.email)} {...aria("email")} />
        </Field>
        <Field id="dob" label="Date of birth" error={errors.dob} hint={age !== null ? `You are ${age}.` : undefined}>
          <input id="dob" name="dob" type="date" max={today()} value={dob} onChange={(e) => setDob(e.target.value)} className={cls(!!errors.dob)} {...aria("dob")} />
        </Field>
      </div>

      {track === "school" ? (
        <>
          <Field id="school" label="School name" error={errors.school}>
            <input id="school" name="school" maxLength={120} defaultValue={v.school} placeholder="e.g. Kendriya Vidyalaya, Lucknow" className={cls(!!errors.school)} {...aria("school")} />
          </Field>
          <div className="grid gap-5 sm:grid-cols-3">
            <Field id="className" label="Class" error={errors.className}>
              <select id="className" name="className" defaultValue={v.className ?? ""} className={cls(!!errors.className)} {...aria("className")}>
                <option value="" disabled>Select…</option>
                {SCHOOL_CLASSES.map((c) => <option key={c} value={c}>Class {c}</option>)}
              </select>
            </Field>
            <Field id="board" label="Board" error={errors.board}>
              <select id="board" name="board" defaultValue={v.board ?? ""} className={cls(!!errors.board)} {...aria("board")}>
                <option value="" disabled>Select…</option>
                {SCHOOL_BOARDS.map((b) => <option key={b}>{b}</option>)}
              </select>
            </Field>
            <Field id="phone" label={<>Your mobile {optional}</>} error={errors.phone}>
              <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel-national" maxLength={20} placeholder="98765 43210" defaultValue={v.phone} className={cls(!!errors.phone)} {...aria("phone")} />
            </Field>
          </div>
        </>
      ) : track === "developer" ? (
        <>
          <Field id="organisation" label="Company or college" error={errors.organisation} hint="Where you work now — or your college if you are in your final year.">
            <input id="organisation" name="organisation" maxLength={120} defaultValue={v.organisation} placeholder="e.g. Infosys, a startup, or IIT Kanpur" className={cls(!!errors.organisation)} {...aria("organisation")} />
          </Field>
          <div className="grid gap-5 sm:grid-cols-3">
            <Field id="jobRole" label="Your role" error={errors.jobRole}>
              <input id="jobRole" name="jobRole" maxLength={80} defaultValue={v.jobRole} placeholder="e.g. Backend developer" className={cls(!!errors.jobRole)} {...aria("jobRole")} />
            </Field>
            <Field id="experience" label="Experience" error={errors.experience}>
              <select id="experience" name="experience" defaultValue={v.experience ?? ""} className={cls(!!errors.experience)} {...aria("experience")}>
                <option value="" disabled>Select…</option>
                {DEV_EXPERIENCE.map((x) => <option key={x}>{x}</option>)}
              </select>
            </Field>
            <Field id="phone" label="Mobile number" error={errors.phone}>
              <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel-national" maxLength={20} placeholder="98765 43210" defaultValue={v.phone} className={cls(!!errors.phone)} {...aria("phone")} />
            </Field>
          </div>
        </>
      ) : (
        <>
          <Field id="college" label="College or university" error={errors.college}>
            <input id="college" name="college" maxLength={120} defaultValue={v.college} placeholder="e.g. Delhi University" className={cls(!!errors.college)} {...aria("college")} />
          </Field>
          <div className="grid gap-5 sm:grid-cols-3">
            <Field id="programme" label="Your course" error={errors.programme}>
              <input id="programme" name="programme" maxLength={80} defaultValue={v.programme} placeholder="e.g. B.Tech CSE" className={cls(!!errors.programme)} {...aria("programme")} />
            </Field>
            <Field id="year" label="Year" error={errors.year}>
              <select id="year" name="year" defaultValue={v.year ?? ""} className={cls(!!errors.year)} {...aria("year")}>
                <option value="" disabled>Select…</option>
                {COLLEGE_YEARS.map((y) => <option key={y}>{y}</option>)}
              </select>
            </Field>
            <Field id="phone" label="Mobile number" error={errors.phone}>
              <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel-national" maxLength={20} placeholder="98765 43210" defaultValue={v.phone} className={cls(!!errors.phone)} {...aria("phone")} />
            </Field>
          </div>
        </>
      )}

      <LocationFields values={v} errors={errors} />

      {minor && (
        <fieldset className="rounded-2xl border border-violet-200 bg-violet-50/60 p-4 sm:p-5">
          <legend className="sr-only">Parent or guardian</legend>
          <p className="flex items-center gap-2 text-sm font-bold text-violet-900"><IconShield className="h-4 w-4" /> Your parent or guardian</p>
          <p className="mt-1 text-xs text-violet-900/80">Because you are under 18, we’ll email them a link to approve your account. You can start learning as soon as they approve.</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field id="guardianName" label="Their full name" error={errors.guardianName}>
              <input id="guardianName" name="guardianName" maxLength={80} defaultValue={v.guardianName} className={cls(!!errors.guardianName)} {...aria("guardianName")} />
            </Field>
            <Field id="guardianRelation" label="They are my…" error={errors.guardianRelation}>
              <select id="guardianRelation" name="guardianRelation" defaultValue={v.guardianRelation ?? ""} className={cls(!!errors.guardianRelation)} {...aria("guardianRelation")}>
                <option value="" disabled>Select…</option>
                {GUARDIAN_RELATIONS.map((r) => <option key={r}>{r}</option>)}
              </select>
            </Field>
            <Field id="guardianEmail" label="Their email" error={errors.guardianEmail}>
              <input id="guardianEmail" name="guardianEmail" type="email" inputMode="email" autoCapitalize="none" autoCorrect="off" spellCheck={false} maxLength={254} defaultValue={v.guardianEmail} className={cls(!!errors.guardianEmail)} {...aria("guardianEmail")} />
            </Field>
            <Field id="guardianPhone" label="Their mobile" error={errors.guardianPhone}>
              <input id="guardianPhone" name="guardianPhone" type="tel" inputMode="tel" maxLength={20} placeholder="98765 43210" defaultValue={v.guardianPhone} className={cls(!!errors.guardianPhone)} {...aria("guardianPhone")} />
            </Field>
          </div>
        </fieldset>
      )}

      <Field id="password" label="Password" error={errors.password}>
        <PasswordInput id="password" name="password" maxLength={128} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className={cls(!!errors.password)} {...aria("password")} />
      </Field>
      <ul className="-mt-2 grid grid-cols-2 gap-x-4 gap-y-1">
        {PASSWORD_RULES.map((r) => (
          <li key={r.label} className={`flex items-center gap-1.5 text-xs ${r.test(password) ? "text-emerald-600" : "text-slate-400"}`}><IconCheck className="h-3.5 w-3.5" /> {r.label}</li>
        ))}
      </ul>
      <Field id="confirmPassword" label="Confirm password" error={errors.confirmPassword}>
        <PasswordInput id="confirmPassword" name="confirmPassword" maxLength={128} autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={cls(!!errors.confirmPassword)} {...aria("confirmPassword")} />
      </Field>

      <label className="flex items-start gap-3 text-sm text-slate-600">
        <input type="checkbox" name="terms" defaultChecked={v.terms} className="mt-0.5 h-4 w-4 accent-brand" {...aria("terms")} />
        <span>
          I agree to the <a href="/terms" target="_blank" rel="noopener" className="font-semibold text-brand-ink hover:underline">Terms of Service</a> and <a href="/privacy" target="_blank" rel="noopener" className="font-semibold text-brand-ink hover:underline">Privacy Policy</a>
          {minor ? ", and I have my parent’s permission to sign up." : "."}
        </span>
      </label>
      {errors.terms && <p id="terms-error" className="-mt-3 pl-7 text-xs font-medium text-red-600">{errors.terms}</p>}

      <button type="submit" disabled={pending} className="btn-primary w-full py-3 text-base">
        {pending ? "Creating your account…" : <>{track === "developer" ? "Create my account" : "Create my student account"} <IconArrowRight className="h-4 w-4" /></>}
      </button>
      <p className="text-center text-sm text-slate-600">
        Already have an account? <Link href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"} className="font-semibold text-brand-ink hover:underline">Log in</Link>
      </p>
    </form>
  );
}
