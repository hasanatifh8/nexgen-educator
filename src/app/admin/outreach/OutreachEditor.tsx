"use client";

import { useDeferredValue, useState, useTransition, type ReactNode } from "react";
import { IconCheck, IconMail, IconTag } from "@/components/Icons";
import { formatINR } from "@/lib/catalog";
import { discountedFee } from "@/lib/enrollment";
import { outreachEmailHtml, type OutreachBrand } from "@/lib/outreach/emailHtml";
import { PLACEHOLDERS, fillTemplate, suggestCode, type OutreachEmail, type OutreachErrors, type OutreachInput } from "@/lib/outreach/types";
import { Field, FormError, inputCls } from "../fields";
import { saveOutreachAction, sendOutreachAction } from "./actions";
import type { OutreachCourse } from "./data";

const fmt = (iso: string) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

/** The real email HTML in a frame, sized to its content. Links open in a new tab. */
function EmailFrame({ html }: { html: string }) {
  const [height, setHeight] = useState(900);
  const doc = html.replace("<head>", '<head><base target="_blank">');
  return (
    <iframe
      title="Email preview"
      srcDoc={doc}
      sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox"
      onLoad={(e) => {
        const d = e.currentTarget.contentDocument;
        if (d) setHeight(d.documentElement.scrollHeight);
      }}
      style={{ height }}
      className="block w-full border-0"
    />
  );
}

function Notice({ tone, children }: { tone: "ok" | "info"; children: ReactNode }) {
  return (
    <p role="status" className={`rounded-lg px-4 py-3 text-sm font-medium ring-1 ${tone === "ok" ? "bg-emerald-50 text-emerald-800 ring-emerald-200" : "bg-sky-50 text-sky-900 ring-sky-200"}`}>
      {children}
    </p>
  );
}

export default function OutreachEditor({ initial, savedId, courses, brand, emails: initialEmails = [], codeUses }: {
  initial: OutreachInput;
  brand: OutreachBrand;
  savedId?: string;
  courses: OutreachCourse[];
  emails?: OutreachEmail[];
  /** Enrollments that used this college's code so far (undefined before the code exists). */
  codeUses?: { uses: number; maxUses?: number };
}) {
  const [v, setV] = useState(initial);
  const [id, setId] = useState(savedId ?? null);
  // The code follows the short name and discount until the admin types their own.
  const [codeTouched, setCodeTouched] = useState(!!initial.promoCode && initial.promoCode !== suggestCode(initial.shortName, initial.percent));
  const [errors, setErrors] = useState<OutreachErrors>({});
  const [error, setError] = useState<string>();
  const [notice, setNotice] = useState<{ tone: "ok" | "info"; text: string }>();
  const [confirming, setConfirming] = useState(false);
  const [emails, setEmails] = useState(initialEmails);
  const [pending, start] = useTransition();

  const set = <K extends keyof OutreachInput>(k: K, value: OutreachInput[K]) =>
    setV((cur) => {
      const next = { ...cur, [k]: value };
      if (!codeTouched && (k === "shortName" || k === "percent")) next.promoCode = suggestCode(next.shortName, next.percent);
      return next;
    });

  const course = courses.find((c) => c.id === v.courseId);
  const vars = { college: v.college || "{college}", short: v.shortName || "{short}", city: v.city || "{city}", percent: v.percent, code: v.promoCode || "{code}", link: course?.link ?? "{link}" };
  const subject = fillTemplate(v.subject, vars);
  const body = fillTemplate(v.message, vars);
  // Typing stays smooth: the frame re-renders a beat behind the form.
  const previewHtml = useDeferredValue(outreachEmailHtml({ message: body, subject, brand, courseId: v.courseId, courseLink: course?.link ?? "" }));

  const save = async () => {
    setError(undefined);
    setNotice(undefined);
    const r = await saveOutreachAction(id, v);
    if (!r.ok) {
      setErrors(r.fieldErrors ?? {});
      setError(r.error);
      return null;
    }
    setErrors({});
    if (!id) {
      setId(r.id);
      // Update the address without a navigation, so the editor (and a send in progress) stays put.
      window.history.replaceState(null, "", `/admin/outreach/${r.id}`);
    }
    return r.id;
  };

  const onSave = () =>
    start(async () => {
      if (await save()) setNotice({ tone: "ok", text: "Saved." });
    });

  const onSend = () =>
    start(async () => {
      setConfirming(false);
      const savedAs = await save();
      if (!savedAs) return;
      const r = await sendOutreachAction(savedAs);
      if (!r.ok) {
        setError(r.error);
        return;
      }
      const code = r.codeCreated ? ` The code ${v.promoCode} was created: ${v.percent}% off ${course?.title ?? "the course"}.` : "";
      if (r.sent && r.entry) {
        setEmails((list) => [...list, r.entry!]);
        setNotice({ tone: "ok", text: `Email sent to ${r.entry.to.join(", ")}.${code}` });
      } else {
        setNotice({ tone: "info", text: `No email service is set up on this server, so the email was printed to the server log instead of being sent.${code}` });
      }
    });

  const lastSent = emails.at(-1);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="card space-y-5 p-5 sm:p-6">
        <h2 className="font-display text-lg font-bold text-navy-900">College</h2>
        <Field id="college" label="College’s full name" error={errors.college}>
          <input id="college" value={v.college} onChange={(e) => set("college", e.target.value)} placeholder="Shambhunath Institute of Engineering and Technology" className={inputCls(!!errors.college)} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="shortName" label="Short name" error={errors.shortName} hint="Used in the subject and the code">
            <input id="shortName" value={v.shortName} onChange={(e) => set("shortName", e.target.value)} placeholder="SIET" className={inputCls(!!errors.shortName)} />
          </Field>
          <Field id="city" label="City" error={errors.city}>
            <input id="city" value={v.city} onChange={(e) => set("city", e.target.value)} placeholder="Prayagraj" className={inputCls(!!errors.city)} />
          </Field>
        </div>

        <h2 className="border-t border-slate-100 pt-5 font-display text-lg font-bold text-navy-900">Offer</h2>
        <Field id="courseId" label="Course" error={errors.courseId}>
          <select id="courseId" value={v.courseId} onChange={(e) => set("courseId", e.target.value)} className={inputCls(!!errors.courseId)}>
            {courses.map((c) => <option key={c.id} value={c.id}>{c.title} — {c.price ? `${formatINR(c.price)} + GST` : "Free"}</option>)}
          </select>
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="percent" label="Discount (%)" error={errors.percent}>
            <input id="percent" type="number" min={1} max={100} value={v.percent || ""} onChange={(e) => set("percent", Number(e.target.value))} className={inputCls(!!errors.percent)} />
          </Field>
          <Field id="promoCode" label="Promo code" error={errors.promoCode} hint="Works only for the course above">
            <input id="promoCode" value={v.promoCode} onChange={(e) => { setCodeTouched(true); set("promoCode", e.target.value.toUpperCase().replace(/\s+/g, "")); }} className={`${inputCls(!!errors.promoCode)} font-mono font-bold tracking-wider`} />
          </Field>
          <Field id="codeExpiresOn" label="Code valid until (optional)" error={errors.codeExpiresOn} hint="Empty = no expiry">
            <input id="codeExpiresOn" type="date" value={v.codeExpiresOn} onChange={(e) => set("codeExpiresOn", e.target.value)} className={inputCls(!!errors.codeExpiresOn)} />
          </Field>
          <Field id="maxUses" label="Maximum students (optional)" error={errors.maxUses} hint="0 = unlimited">
            <input id="maxUses" type="number" min={0} value={v.maxUses} onChange={(e) => set("maxUses", Number(e.target.value))} className={inputCls(!!errors.maxUses)} />
          </Field>
        </div>
        {course && (
          course.price > 0 ? (
            <p className="flex items-center gap-2 rounded-lg bg-orange-50 px-3.5 py-2.5 text-sm text-orange-900 ring-1 ring-orange-100">
              <IconTag className="h-4 w-4 shrink-0" />
              Students pay {formatINR(discountedFee(course.price, v.percent))} + GST instead of {formatINR(course.price)} + GST.
            </p>
          ) : (
            <p className="rounded-lg bg-amber-50 px-3.5 py-2.5 text-sm text-amber-900 ring-1 ring-amber-200">This course is free here, so the discount has no effect. Set a price in Courses first.</p>
          )
        )}
        {codeUses && (
          <p className="text-sm text-slate-600">
            <span className="font-semibold text-navy-900">{codeUses.uses}{codeUses.maxUses ? ` / ${codeUses.maxUses}` : ""}</span> {codeUses.uses === 1 ? "student has" : "students have"} enrolled with {v.promoCode} so far.
          </p>
        )}

        <h2 className="border-t border-slate-100 pt-5 font-display text-lg font-bold text-navy-900">Email</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="to" label="To" error={errors.to} hint="Up to 5, separated by commas">
            <input id="to" value={v.to} onChange={(e) => set("to", e.target.value)} placeholder="tpo@college.ac.in" className={inputCls(!!errors.to)} />
          </Field>
          <Field id="cc" label="CC (optional)" error={errors.cc}>
            <input id="cc" value={v.cc} onChange={(e) => set("cc", e.target.value)} className={inputCls(!!errors.cc)} />
          </Field>
        </div>
        <Field id="subject" label="Subject" error={errors.subject}>
          <input id="subject" value={v.subject} onChange={(e) => set("subject", e.target.value)} className={inputCls(!!errors.subject)} />
        </Field>
        <Field id="message" label="Message" error={errors.message} hint={`These fill in automatically: ${PLACEHOLDERS.join(" ")}`}>
          <textarea id="message" rows={18} value={v.message} onChange={(e) => set("message", e.target.value)} className={`${inputCls(!!errors.message)} font-mono text-[13px] leading-relaxed`} />
        </Field>

        <FormError error={error} />
        {notice && <Notice tone={notice.tone}>{notice.text}</Notice>}

        {confirming ? (
          <div className="rounded-xl bg-slate-50 p-4 ring-1 ring-slate-200">
            <p className="text-sm text-navy-900">
              Send this email to <span className="font-semibold">{v.to}</span>{v.cc ? <> (CC {v.cc})</> : null}?
              {lastSent && <span className="mt-1 block text-amber-800">It was already sent on {fmt(lastSent.sentAt)}.</span>}
            </p>
            <div className="mt-3 flex gap-2">
              <button type="button" onClick={onSend} disabled={pending} className="btn-primary"><IconMail className="h-4 w-4" /> Yes, send it</button>
              <button type="button" onClick={() => setConfirming(false)} className="btn-secondary">Cancel</button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={() => setConfirming(true)} disabled={pending} className="btn-primary"><IconMail className="h-4 w-4" /> {pending ? "Working…" : lastSent ? "Send again" : "Send email"}</button>
            <button type="button" onClick={onSave} disabled={pending} className="btn-secondary">Save draft</button>
          </div>
        )}
      </div>

      <div className="space-y-6 lg:sticky lg:top-6 lg:self-start">
        <div className="card overflow-hidden">
          <div className="border-b border-slate-100 bg-slate-50 px-5 py-3 text-sm">
            <p className="text-xs font-bold tracking-wide text-slate-500 uppercase">Preview</p>
            <p className="mt-1 font-semibold text-navy-900">{subject}</p>
            <p className="text-xs text-slate-500">To: {v.to || "—"}{v.cc ? ` · CC: ${v.cc}` : ""}</p>
          </div>
          <div className="max-h-[75vh] overflow-y-auto bg-slate-100">
            <EmailFrame html={previewHtml} />
          </div>
        </div>

        <div className="card p-5">
          <h2 className="font-display text-base font-bold text-navy-900">Sent</h2>
          {emails.length ? (
            <ul className="mt-3 space-y-2 text-sm">
              {[...emails].reverse().map((e) => (
                <li key={e.sentAt} className="flex gap-2">
                  <IconCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span><span className="font-medium text-navy-900">{fmt(e.sentAt)}</span> to {e.to.join(", ")}{e.cc.length ? ` (CC ${e.cc.join(", ")})` : ""} · by {e.sentBy}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-slate-500">Not sent yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
