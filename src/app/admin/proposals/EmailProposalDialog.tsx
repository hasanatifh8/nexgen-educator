"use client";

import { useEffect, useRef, useState } from "react";
import { IconFile, IconX } from "@/components/Icons";
import { Field, inputCls } from "../fields";

export type EmailDraft = { to: string; cc: string; subject: string; message: string };

type Props = {
  initial: EmailDraft;
  fileName: string;
  onClose: () => void;
  /** Builds the PDF and sends it. Resolves with an error message, or nothing on success. */
  onSend: (draft: EmailDraft) => Promise<string | void>;
};

export default function EmailProposalDialog({ initial, fileName, onClose, onSend }: Props) {
  const [draft, setDraft] = useState(initial);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string>();
  const firstField = useRef<HTMLInputElement>(null);

  useEffect(() => firstField.current?.focus(), []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !sending && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose, sending]);

  const set = (key: keyof EmailDraft) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setDraft((d) => ({ ...d, [key]: e.target.value }));
    setError(undefined);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setError(undefined);
    try {
      const problem = await onSend(draft);
      if (problem) setError(problem);
    } catch {
      setError("Could not send. Check your connection and try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-navy-950/50 sm:items-center sm:p-4" onClick={() => !sending && onClose()}>
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="email-proposal-title"
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:max-w-2xl sm:rounded-2xl sm:p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="email-proposal-title" className="font-display text-xl font-semibold text-navy-900">Email this proposal</h2>
            <p className="mt-1 text-sm text-slate-500">The PDF is attached automatically. Replies come to the “prepared by” email.</p>
          </div>
          <button type="button" onClick={onClose} disabled={sending} className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-slate-500 hover:bg-slate-100" aria-label="Close">
            <IconX className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <Field id="email-to" label="To" hint="Separate several addresses with commas (up to 5).">
            <input ref={firstField} id="email-to" type="text" inputMode="email" autoComplete="email" value={draft.to} onChange={set("to")} placeholder="principal@school.edu.in" required className={inputCls()} />
          </Field>
          <Field id="email-cc" label="CC (optional)">
            <input id="email-cc" type="text" inputMode="email" value={draft.cc} onChange={set("cc")} placeholder="coordinator@school.edu.in" className={inputCls()} />
          </Field>
          <Field id="email-subject" label="Subject">
            <input id="email-subject" value={draft.subject} onChange={set("subject")} maxLength={200} required className={inputCls()} />
          </Field>
          <Field id="email-message" label="Message">
            <textarea id="email-message" value={draft.message} onChange={set("message")} maxLength={5000} rows={11} required className={`${inputCls()} leading-relaxed`} />
          </Field>
          <p className="flex items-center gap-2 rounded-lg bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700 ring-1 ring-slate-200">
            <IconFile className="h-4 w-4 shrink-0 text-brand-ink" /> <span className="truncate font-medium">{fileName}</span>
          </p>
        </div>

        {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700 ring-1 ring-red-200">{error}</p>}

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} disabled={sending} className="btn-secondary py-3">Cancel</button>
          <button type="submit" disabled={sending} className="btn-primary py-3 disabled:opacity-60">{sending ? "Sending…" : "Send email"}</button>
        </div>
      </form>
    </div>
  );
}
