"use client";

import Link from "next/link";
import { startTransition, useActionState, useRef, useState, type FormEvent, type ReactNode } from "react";
import { IconArrowRight, IconBadge, IconBook, IconCheck, IconChevronDown, IconImage, IconInfo, IconLock, IconMail, IconPhone, IconShield, IconUser, IconWallet, IconX } from "@/components/Icons";
import { SUPPORT_LIMITS, SUPPORT_TOPICS, type SupportTopic } from "@/lib/supportTypes";
import { raiseTicketAction, type RaiseTicketState } from "./actions";
import { MESSAGE_HINT, QUICK_ANSWERS } from "./content";

export type SupportContacts = { phone?: string; phoneHref?: string; altPhone?: string; altPhoneHref?: string; whatsappHref?: string; email?: string };
export type MyTicket = { id: string; number: string; topic: string; status: string; resolved: boolean; updated: string };

const TOPIC_ICON: Record<SupportTopic, (p: { className?: string }) => ReactNode> = {
  payment: IconWallet, access: IconLock, study: IconBook, exam: IconBadge, account: IconUser, other: IconInfo,
};
const MAX_BYTES = 2 * 1024 * 1024;

const inputCls = (bad?: boolean) =>
  `mt-1.5 w-full rounded-xl border bg-white px-4 py-3 text-base text-navy-900 outline-none transition placeholder:text-slate-400 focus:ring-4 sm:text-sm ${
    bad ? "border-red-400 focus:border-red-500 focus:ring-red-100" : "border-slate-300 focus:border-brand focus:ring-sky-100"
  }`;

export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.05-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.91-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.06 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.18-1.41-.07-.13-.27-.2-.57-.35M12.04 21.5h-.01a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.57.93.95-3.48-.22-.36a9.43 9.43 0 1 1 8 4.42m8.03-17.46A11.32 11.32 0 0 0 12.04.7C5.78.7.69 5.79.69 12.04c0 2 .52 3.95 1.52 5.67L.6 23.3l5.7-1.5a11.33 11.33 0 0 0 5.74 1.46c6.26 0 11.35-5.09 11.35-11.34 0-3.03-1.18-5.88-3.32-8.02" />
    </svg>
  );
}

/** Photos are shrunk to a sharp JPEG in the browser, so big phone screenshots upload fast on mobile data. */
async function prepareFile(file: File): Promise<File> {
  if (file.type === "application/pdf") return file;
  if (!file.type.startsWith("image/")) throw new Error("type");
  if ((file.type === "image/jpeg" || file.type === "image/png") && file.size <= 900 * 1024) return file;
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const k = Math.min(1, 1800 / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.naturalWidth * k);
    canvas.height = Math.round(img.naturalHeight * k);
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, "image/jpeg", 0.85));
    if (!blob) throw new Error("convert");
    return new File([blob], `${file.name.replace(/\.[^.]+$/, "") || "screenshot"}.jpg`, { type: "image/jpeg" });
  } finally {
    URL.revokeObjectURL(url);
  }
}

export default function SupportCenter({
  contacts, courses, prefill, myTickets, initialTopic,
}: {
  contacts: SupportContacts;
  courses: { id: string; title: string }[];
  prefill: { email: string; phone: string } | null;
  myTickets: MyTicket[];
  initialTopic: SupportTopic | null;
}) {
  const [state, dispatch, pending] = useActionState<RaiseTicketState, FormData>(raiseTicketAction, {});
  const [topic, setTopic] = useState<SupportTopic | null>(initialTopic);
  const [message, setMessage] = useState("");
  const [files, setFiles] = useState<{ file: File; preview?: string }[]>([]);
  const [fileError, setFileError] = useState<string>();
  const [preparing, setPreparing] = useState(false);
  const [topicError, setTopicError] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const detailsRef = useRef<HTMLDivElement>(null);
  const fe = state.fieldErrors ?? {};

  const pickTopic = (t: SupportTopic) => {
    setTopic(t);
    setTopicError(false);
    // On phones, bring the answers and the form into view.
    if (window.matchMedia("(max-width: 1023px)").matches) setTimeout(() => detailsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  };

  const addFiles = async (list: FileList | null) => {
    if (!list?.length) return;
    setFileError(undefined);
    const room = SUPPORT_LIMITS.files - files.length;
    if (room <= 0) return setFileError(`You can attach up to ${SUPPORT_LIMITS.files} files.`);
    setPreparing(true);
    const next: { file: File; preview?: string }[] = [];
    for (const f of [...list].slice(0, room)) {
      try {
        const ready = await prepareFile(f);
        if (ready.size > MAX_BYTES) {
          setFileError(`“${f.name}” is too big. Please attach a file under 2 MB.`);
          continue;
        }
        next.push({ file: ready, preview: ready.type.startsWith("image/") ? URL.createObjectURL(ready) : undefined });
      } catch {
        setFileError(`“${f.name}” couldn’t be attached. Please use a photo, screenshot or PDF.`);
      }
    }
    if (list.length > room) setFileError(`You can attach up to ${SUPPORT_LIMITS.files} files.`);
    setFiles((cur) => [...cur, ...next]);
    setPreparing(false);
  };

  const removeFile = (i: number) =>
    setFiles((cur) => {
      if (cur[i]?.preview) URL.revokeObjectURL(cur[i].preview!);
      return cur.filter((_, k) => k !== i);
    });

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!topic) {
      setTopicError(true);
      document.getElementById("topics")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    const fd = new FormData(e.currentTarget);
    fd.delete("files");
    files.forEach((f) => fd.append("files", f.file));
    startTransition(() => dispatch(fd));
  };

  const answers = topic ? QUICK_ANSWERS[topic] : [];
  const showCourse = topic && topic !== "account";

  return (
    <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8 lg:px-8 lg:py-12">
      <div className="min-w-0">
        {state.ok ? (
          <Success number={state.number!} link={state.link!} emailedTo={state.emailedTo} contacts={contacts} />
        ) : (
          <form ref={formRef} onSubmit={onSubmit} noValidate className="space-y-6">
            {/* Step 1: topic */}
            <section id="topics" className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-7">
              <Step n={1} title="What do you need help with?" />
              <div role="radiogroup" aria-label="Topic" className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {(Object.keys(SUPPORT_TOPICS) as SupportTopic[]).map((t) => {
                  const Icon = TOPIC_ICON[t];
                  const on = topic === t;
                  return (
                    <label key={t} className={`group relative flex cursor-pointer flex-col gap-2 rounded-xl p-3.5 ring-1 transition sm:p-4 ${on ? "bg-sky-50 ring-2 ring-brand" : "bg-white ring-slate-200 hover:bg-slate-50 hover:ring-slate-300"}`}>
                      <input type="radio" name="topic" value={t} checked={on} onChange={() => pickTopic(t)} className="sr-only" />
                      <span className={`grid h-10 w-10 place-items-center rounded-lg ${on ? "bg-brand text-white" : "bg-slate-100 text-navy-900 group-hover:bg-white"}`}><Icon className="h-5 w-5" /></span>
                      <span className="text-sm font-bold text-navy-900 sm:text-base">{SUPPORT_TOPICS[t].label}</span>
                      <span className="hidden text-xs leading-snug text-slate-500 sm:block">{SUPPORT_TOPICS[t].hint}</span>
                      {on && <span className="absolute top-3 right-3 grid h-5 w-5 place-items-center rounded-full bg-brand text-white"><IconCheck className="h-3.5 w-3.5" /></span>}
                    </label>
                  );
                })}
              </div>
              {(topicError || fe.topic) && <p role="alert" className="mt-3 text-sm font-semibold text-red-600">Please choose what you need help with.</p>}
            </section>

            <div ref={detailsRef} className="scroll-mt-20 space-y-6">
              {/* Quick answers */}
              {answers.length > 0 && (
                <section className="rounded-2xl bg-amber-50/60 p-5 ring-1 ring-amber-200 sm:p-7">
                  <p className="flex items-center gap-2 text-sm font-bold text-amber-900"><IconInfo className="h-4 w-4" /> Quick answers — this may solve it right away</p>
                  <div className="mt-3 divide-y divide-amber-200/70">
                    {answers.map((a, i) => (
                      <details key={a.q} open={i === 0} className="group py-3">
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-semibold text-navy-900 [&::-webkit-details-marker]:hidden">
                          {a.q}
                          <IconChevronDown className="h-4 w-4 shrink-0 text-slate-500 transition group-open:rotate-180" />
                        </summary>
                        <p className="mt-2 text-sm leading-relaxed text-slate-700">{a.a}</p>
                        {a.link && <Link href={a.link.href} className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-brand-ink hover:underline">{a.link.label} <IconArrowRight className="h-3.5 w-3.5" /></Link>}
                      </details>
                    ))}
                  </div>
                  <p className="mt-2 text-sm text-slate-600">Still need help? Fill in the details below and our team will reply.</p>
                </section>
              )}

              {/* Step 2: details */}
              <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-7">
                <Step n={2} title="Tell us about it" />
                <p className="mt-1 text-sm text-slate-500">Use the email and mobile number you registered with, so we can find your account straight away.</p>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="s-email" className="text-sm font-semibold text-navy-900">Registered email</label>
                    <input id="s-email" name="email" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} required maxLength={254}
                      defaultValue={prefill?.email} placeholder="you@gmail.com" className={inputCls(!!fe.email)} aria-invalid={!!fe.email} />
                    {fe.email?.trim() && <p className="mt-1 text-sm text-red-600">{fe.email}</p>}
                  </div>
                  <div>
                    <label htmlFor="s-phone" className="text-sm font-semibold text-navy-900">Registered mobile number</label>
                    <input id="s-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel-national" required maxLength={20}
                      defaultValue={prefill?.phone} placeholder="98765 43210" className={inputCls(!!fe.phone)} aria-invalid={!!fe.phone} />
                    {fe.phone?.trim() && <p className="mt-1 text-sm text-red-600">{fe.phone}</p>}
                  </div>
                </div>

                {showCourse && courses.length > 0 && (
                  <div className="mt-4">
                    <label htmlFor="s-course" className="text-sm font-semibold text-navy-900">Which course? <span className="font-normal text-slate-500">(if it’s about a course)</span></label>
                    <select id="s-course" name="courseId" defaultValue="" className={inputCls()}>
                      <option value="">Not about a specific course</option>
                      {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                    </select>
                  </div>
                )}

                {topic === "payment" && (
                  <div className="mt-4">
                    <label htmlFor="s-ref" className="text-sm font-semibold text-navy-900">Payment reference <span className="font-normal text-slate-500">(optional, but it helps a lot)</span></label>
                    <input id="s-ref" name="reference" maxLength={SUPPORT_LIMITS.reference} placeholder="UPI reference / transaction ID, e.g. 434512345678" className={inputCls()} />
                    <p className="mt-1 text-xs text-slate-500">You’ll find it in your UPI app (GPay, PhonePe, Paytm) or bank SMS for this payment.</p>
                  </div>
                )}

                <div className="mt-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <label htmlFor="s-msg" className="text-sm font-semibold text-navy-900">What happened?</label>
                    <span className={`text-xs ${message.length > SUPPORT_LIMITS.message ? "font-semibold text-red-600" : "text-slate-500"}`}>{message.length}/{SUPPORT_LIMITS.message}</span>
                  </div>
                  <textarea id="s-msg" name="message" rows={5} required value={message} onChange={(e) => setMessage(e.target.value)}
                    placeholder={topic ? MESSAGE_HINT[topic] : "Choose a topic above, then tell us what happened."} className={`${inputCls(!!fe.message)} resize-y`} aria-invalid={!!fe.message} />
                  {fe.message && <p className="mt-1 text-sm text-red-600">{fe.message}</p>}
                </div>

                <div className="mt-4">
                  <p className="text-sm font-semibold text-navy-900">Screenshot or photo <span className="font-normal text-slate-500">(optional, up to {SUPPORT_LIMITS.files})</span></p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-3">
                    {files.map((f, i) => (
                      <div key={i} className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-xl bg-slate-100 ring-1 ring-slate-200">
                        {/* eslint-disable-next-line @next/next/no-img-element -- local preview of the learner's own file */}
                        {f.preview ? <img src={f.preview} alt={f.file.name} className="h-full w-full object-cover" /> : <span className="px-1 text-center text-[11px] font-semibold break-all text-slate-600">PDF</span>}
                        <button type="button" onClick={() => removeFile(i)} aria-label={`Remove ${f.file.name}`} className="absolute top-1 right-1 grid h-6 w-6 place-items-center rounded-full bg-navy-900/80 text-white hover:bg-navy-900"><IconX className="h-3.5 w-3.5" /></button>
                      </div>
                    ))}
                    {files.length < SUPPORT_LIMITS.files && (
                      <label className={`flex h-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-slate-300 px-4 text-sm font-semibold text-slate-600 transition hover:border-brand hover:text-brand-ink ${preparing ? "pointer-events-none opacity-60" : ""}`}>
                        <IconImage className="h-5 w-5" />
                        {preparing ? "Adding…" : "Add screenshot"}
                        <input type="file" name="files" accept="image/*,application/pdf" multiple className="sr-only" onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
                      </label>
                    )}
                  </div>
                  {(fileError || fe.files) && <p className="mt-1 text-sm text-red-600">{fileError || fe.files}</p>}
                  <p className="mt-1 text-xs text-slate-500">A screenshot of the problem or the payment helps us fix it in one go.</p>
                </div>

                {/* Honeypot for bots: hidden from people and screen readers. */}
                <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

                {state.error && (
                  <div role="alert" className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">
                    <p className="font-semibold">{state.error}</p>
                    {contacts.phone && <p className="mt-1">Can’t sort it out? Call or WhatsApp us on <a href={contacts.phoneHref} className="font-semibold underline">{contacts.phone}</a>.</p>}
                  </div>
                )}

                <button type="submit" disabled={pending || preparing} className="btn-primary mt-6 w-full py-3.5 text-base sm:w-auto sm:px-8">
                  {pending ? "Sending…" : "Send to support"} {!pending && <IconArrowRight className="h-4 w-4" />}
                </button>
                <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500"><IconShield className="h-4 w-4 text-emerald-600" /> Only our support team sees your request. Never share your password or OTP with anyone.</p>
              </section>
            </div>
          </form>
        )}
      </div>

      <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
        <ContactCard contacts={contacts} />
        {myTickets.length > 0 && (
          <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <h2 className="font-display text-lg font-bold text-navy-900">Your requests</h2>
            <ul className="mt-3 divide-y divide-slate-100">
              {myTickets.map((t) => (
                <li key={t.id}>
                  <Link href={`/support/ticket/${t.id}`} className="flex items-center justify-between gap-3 py-3 hover:text-brand-ink">
                    <span className="min-w-0">
                      <span className="block font-semibold text-navy-900">{t.number} · {t.topic}</span>
                      <span className="block text-xs text-slate-500">{t.updated}</span>
                    </span>
                    <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 ${t.resolved ? "bg-slate-100 text-slate-600 ring-slate-200" : t.status === "We replied" ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : "bg-amber-50 text-amber-800 ring-amber-200"}`}>{t.status}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <h2 className="font-display text-lg font-bold text-navy-900">What happens next</h2>
          <ol className="mt-4 space-y-4">
            {[
              ["You get a request number", "By email, straight away, with a link to follow your request."],
              ["Our team looks into it", "We check your account and payments, so you don’t need to repeat yourself."],
              ["We reply by email", "Usually within a few hours. Reply from the same link if you need more help."],
            ].map(([t, d], i) => (
              <li key={t} className="flex gap-3">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-navy-900 text-sm font-bold text-white">{i + 1}</span>
                <span><span className="block font-semibold text-navy-900">{t}</span><span className="text-sm text-slate-600">{d}</span></span>
              </li>
            ))}
          </ol>
        </section>
      </aside>
    </div>
  );
}

function Step({ n, title }: { n: number; title: string }) {
  return (
    <h2 className="flex items-center gap-3 font-display text-xl font-bold text-navy-900">
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-orange-100 text-sm font-extrabold text-orange-700">{n}</span>
      {title}
    </h2>
  );
}

export function ContactCard({ contacts }: { contacts: SupportContacts }) {
  if (!contacts.phone && !contacts.email) return null;
  return (
    <section className="rounded-2xl bg-navy-900 p-5 text-white shadow-sm">
      <h2 className="font-display text-lg font-bold">Prefer to talk?</h2>
      <p className="mt-1 text-sm text-slate-300">Reach our support team directly.</p>
      <div className="mt-4 grid gap-2.5">
        {contacts.whatsappHref && (
          <a href={contacts.whatsappHref} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-xl bg-[#25D366] px-4 py-3 font-semibold text-[#052e16] transition hover:brightness-105">
            <WhatsAppIcon className="h-5 w-5" /> WhatsApp us
          </a>
        )}
        {contacts.phone && (
          <a href={contacts.phoneHref} className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3 font-semibold ring-1 ring-white/15 transition hover:bg-white/15">
            <IconPhone className="h-5 w-5 text-orange-300" /> Call {contacts.phone}
          </a>
        )}
        {contacts.altPhone && (
          <a href={contacts.altPhoneHref} className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3 font-semibold ring-1 ring-white/15 transition hover:bg-white/15">
            <IconPhone className="h-5 w-5 text-orange-300" /> Call {contacts.altPhone}
          </a>
        )}
        {contacts.email && (
          <a href={`mailto:${contacts.email}`} className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3 font-semibold ring-1 ring-white/15 transition hover:bg-white/15">
            <IconMail className="h-5 w-5 text-sky-300" /> <span className="truncate">{contacts.email}</span>
          </a>
        )}
      </div>
    </section>
  );
}

function Success({ number, link, emailedTo, contacts }: { number: string; link: string; emailedTo?: string; contacts: SupportContacts }) {
  return (
    <section role="status" className="rounded-2xl bg-white p-6 text-center shadow-sm ring-1 ring-slate-200 sm:p-10">
      <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-100 text-emerald-600"><IconCheck className="h-8 w-8" /></span>
      <h2 className="mt-5 font-display text-2xl font-bold text-navy-900 sm:text-3xl">We’ve got your request</h2>
      <p className="mt-2 text-slate-600">Your request number is</p>
      <p className="mt-1 font-mono text-3xl font-extrabold tracking-wider text-navy-900">{number}</p>
      <p className="mx-auto mt-4 max-w-md text-slate-600">
        Our team has been told and will reply by email as soon as possible{emailedTo ? <> — we’ve sent a copy to <b className="text-navy-900">{emailedTo}</b></> : null}.
      </p>
      <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
        <Link href={link} className="btn-primary py-3">View my request</Link>
        <Link href="/my-learning" className="btn-secondary py-3">Back to My Learning</Link>
      </div>
      {contacts.phone && <p className="mt-6 text-sm text-slate-500">Urgent? Call us on <a href={contacts.phoneHref} className="font-semibold text-brand-ink">{contacts.phone}</a> and quote {number}.</p>}
    </section>
  );
}
