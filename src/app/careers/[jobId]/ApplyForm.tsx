"use client";

import Link from "next/link";
import { useActionState, useState, type FormEvent, type ReactNode } from "react";
import { IconArrowRight, IconCheck, IconFile, IconShield } from "@/components/Icons";
import { EXPERIENCE_BANDS, NOTICE_PERIODS, isInternship, type Job } from "@/lib/jobs";
import { MAX_UPLOAD_BYTES, MAX_UPLOAD_LABEL } from "@/lib/uploadLimits";
import { applyForJob } from "../actions";
import { COVER_MAX, COVER_MIN, graduationYears, readApplyForm, validateApplication, type ApplyErrors, type ApplyState } from "../applyValidation";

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

const optional = <span className="font-normal text-slate-400">(optional)</span>;
const RESUME_TYPES = /\.(pdf|docx?)$/i;

export default function ApplyForm({ job }: { job: Job }) {
  const [state, action, pending] = useActionState<ApplyState, FormData>(applyForJob, {});
  const [errors, setErrors] = useState<ApplyErrors>({});
  const [seen, setSeen] = useState(state);
  const [round, setRound] = useState(0);
  const [fileName, setFileName] = useState("");
  const [cover, setCover] = useState(state.values?.coverNote ?? "");
  const v = state.values ?? {};
  const intern = isInternship(job);
  const today = new Date().toISOString().slice(0, 10);

  if (state !== seen) {
    setSeen(state);
    setErrors(state.errors ?? {});
    // The browser clears file inputs after a submit, so ask for the CV again rather than show a stale name.
    setFileName("");
    // React resets a form after its action returns, which wipes dropdowns back to “Select…”. Remounting the
    // form (new key) rebuilds every field from the values the server echoed back instead.
    setRound((r) => r + 1);
  }

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    const fd = new FormData(e.currentTarget);
    const errs = validateApplication(job, readApplyForm(fd));
    const file = fd.get("resume");
    if (!(file instanceof File) || file.size === 0) errs.resume = "Attach your CV (PDF, DOC or DOCX, up to 2 MB).";
    else if (file.size > MAX_UPLOAD_BYTES) errs.resume = `Your CV must be ${MAX_UPLOAD_LABEL} or smaller.`;
    else if (!RESUME_TYPES.test(file.name)) errs.resume = "Your CV must be a PDF, DOC or DOCX file.";
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      e.preventDefault();
      e.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    }
  };
  const clear = (e: FormEvent<HTMLFormElement>) => {
    const n = (e.target as HTMLInputElement).name as keyof ApplyErrors;
    if (errors[n]) setErrors((p) => ({ ...p, [n]: undefined }));
  };
  const aria = (n: keyof ApplyErrors) => ({ "aria-invalid": !!errors[n], "aria-describedby": errors[n] ? `${n}-error` : undefined });

  if (state.ok) {
    return (
      <div className="animate-fade-up rounded-2xl bg-emerald-50 p-8 text-center ring-1 ring-emerald-200">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-600 text-white"><IconCheck className="h-7 w-7" /></span>
        <h3 className="mt-4 font-display text-2xl font-bold text-navy-900">Application sent{state.firstName ? `, ${state.firstName}` : ""}!</h3>
        <p className="mt-2 text-slate-700">We’ve emailed you a confirmation. If your profile matches, our team will contact you within 7 working days.</p>
        <Link href="/careers" className="btn-secondary mt-6">See other open roles</Link>
      </div>
    );
  }

  return (
    <form key={round} action={action} onSubmit={onSubmit} onInput={clear} noValidate className="space-y-5">
      <input type="hidden" name="jobId" value={job.id} />
      {/* Honeypot for bots — hidden from people and screen readers. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 opacity-0" />
      {state.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700 ring-1 ring-red-200">{state.error}</p>
      )}

      <Field id="name" label="Full name" error={errors.name}>
        <input id="name" name="name" autoComplete="name" maxLength={80} defaultValue={v.name} className={cls(!!errors.name)} {...aria("name")} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="email" label="Email" error={errors.email}>
          <input id="email" name="email" type="email" inputMode="email" autoCapitalize="none" autoCorrect="off" spellCheck={false} autoComplete="email" maxLength={254} defaultValue={v.email} className={cls(!!errors.email)} {...aria("email")} />
        </Field>
        <Field id="phone" label="Mobile number" error={errors.phone}>
          <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel-national" maxLength={20} placeholder="98765 43210" defaultValue={v.phone} className={cls(!!errors.phone)} {...aria("phone")} />
        </Field>
      </div>
      <Field id="city" label="Current city" error={errors.city}>
        <input id="city" name="city" autoComplete="address-level2" maxLength={60} placeholder="e.g. Vadodara" defaultValue={v.city} className={cls(!!errors.city)} {...aria("city")} />
      </Field>

      {intern ? (
        <>
          <Field id="college" label="College or university" error={errors.college}>
            <input id="college" name="college" maxLength={120} placeholder="e.g. MS University of Baroda" defaultValue={v.college} className={cls(!!errors.college)} {...aria("college")} />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="programme" label="Your course" error={errors.programme}>
              <select id="programme" name="programme" defaultValue={v.programme ?? ""} className={cls(!!errors.programme)} {...aria("programme")}>
                <option value="" disabled>Select…</option>
                {job.eligible?.map((p) => <option key={p}>{p}</option>)}
              </select>
            </Field>
            <Field id="graduationYear" label="Graduation year" error={errors.graduationYear}>
              <select id="graduationYear" name="graduationYear" defaultValue={v.graduationYear ?? ""} className={cls(!!errors.graduationYear)} {...aria("graduationYear")}>
                <option value="" disabled>Select…</option>
                {graduationYears().map((y) => <option key={y}>{y}</option>)}
              </select>
            </Field>
            <Field id="availableFrom" label="I can start on" error={errors.availableFrom}>
              <input id="availableFrom" name="availableFrom" type="date" min={today} defaultValue={v.availableFrom} className={cls(!!errors.availableFrom)} {...aria("availableFrom")} />
            </Field>
            <Field id="duration" label="Internship length" error={errors.duration}>
              <select id="duration" name="duration" defaultValue={v.duration ?? ""} className={cls(!!errors.duration)} {...aria("duration")}>
                <option value="" disabled>Select…</option>
                {job.durations?.map((d) => <option key={d}>{d}</option>)}
              </select>
            </Field>
          </div>
        </>
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="experience" label="Total experience" error={errors.experience}>
              <select id="experience" name="experience" defaultValue={v.experience ?? ""} className={cls(!!errors.experience)} {...aria("experience")}>
                <option value="" disabled>Select…</option>
                {EXPERIENCE_BANDS.map((x) => <option key={x}>{x}</option>)}
              </select>
            </Field>
            <Field id="noticePeriod" label="Notice period" error={errors.noticePeriod}>
              <select id="noticePeriod" name="noticePeriod" defaultValue={v.noticePeriod ?? ""} className={cls(!!errors.noticePeriod)} {...aria("noticePeriod")}>
                <option value="" disabled>Select…</option>
                {NOTICE_PERIODS.map((x) => <option key={x}>{x}</option>)}
              </select>
            </Field>
          </div>
          <Field id="currentRole" label={<>Current role and company {optional}</>} error={errors.currentRole}>
            <input id="currentRole" name="currentRole" maxLength={120} placeholder="e.g. Content Editor at ABC Publications" defaultValue={v.currentRole} className={cls(!!errors.currentRole)} {...aria("currentRole")} />
          </Field>
        </>
      )}

      <Field id="link" label={<>LinkedIn, GitHub or portfolio {optional}</>} error={errors.link}>
        <input id="link" name="link" type="url" inputMode="url" autoCapitalize="none" spellCheck={false} maxLength={300} placeholder="linkedin.com/in/your-name" defaultValue={v.link} className={cls(!!errors.link)} {...aria("link")} />
      </Field>

      <Field id="resume" label="CV / résumé" error={errors.resume} hint={state.values ? "Please attach your CV again before resubmitting." : `PDF, DOC or DOCX · up to ${MAX_UPLOAD_LABEL}`}>
        <label htmlFor="resume" className={`mt-1.5 flex cursor-pointer items-center gap-3 rounded-lg border border-dashed px-4 py-3.5 text-sm transition hover:border-brand hover:bg-sky-50/50 ${errors.resume ? "border-red-400" : "border-slate-300"}`}>
          <IconFile className="h-5 w-5 shrink-0 text-brand-ink" />
          <span className={`min-w-0 flex-1 truncate ${fileName ? "font-semibold text-navy-900" : "text-slate-500"}`}>{fileName || "Choose a file from your phone or computer"}</span>
          <span className="shrink-0 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">Browse</span>
        </label>
        <input id="resume" name="resume" type="file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" className="sr-only" onChange={(e) => setFileName(e.target.files?.[0]?.name ?? "")} {...aria("resume")} />
      </Field>

      <Field id="coverNote" label={intern ? "Why do you want this internship?" : "Why are you a good fit for this role?"} error={errors.coverNote} hint={`${cover.trim().length}/${COVER_MAX} · at least ${COVER_MIN} characters`}>
        <textarea id="coverNote" name="coverNote" rows={5} maxLength={COVER_MAX} value={cover} onChange={(e) => setCover(e.target.value)}
          placeholder={intern ? "Tell us about a project you’re proud of and what you want to learn here." : "Tell us about relevant work you’ve done and what you’d bring to the team."}
          className={cls(!!errors.coverNote)} {...aria("coverNote")} />
      </Field>

      <label className="flex items-start gap-3 text-sm text-slate-600">
        <input type="checkbox" name="consent" defaultChecked={v.consent} className="mt-0.5 h-4 w-4 accent-brand" {...aria("consent")} />
        <span>I confirm these details are true, and I agree that NextGen Educator may store my application and contact me about this and similar roles.</span>
      </label>
      {errors.consent && <p id="consent-error" className="-mt-3 pl-7 text-xs font-medium text-red-600">{errors.consent}</p>}

      <button type="submit" disabled={pending} className="btn-primary w-full py-3.5 text-base">
        {pending ? "Sending your application…" : <>Submit application <IconArrowRight className="h-4 w-4" /></>}
      </button>
      <p className="flex items-start justify-center gap-1.5 text-center text-xs text-slate-500">
        <IconShield className="mt-0.5 h-3.5 w-3.5 shrink-0" /> We never charge candidates any fee. Your CV is stored privately and seen only by our hiring team.
      </p>
    </form>
  );
}
