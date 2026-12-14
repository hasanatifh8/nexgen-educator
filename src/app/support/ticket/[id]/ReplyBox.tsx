"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition, type FormEvent } from "react";
import { IconArrowRight, IconImage, IconX } from "@/components/Icons";
import { SUPPORT_LIMITS } from "@/lib/supportTypes";
import { learnerReplyAction, type ReplyState } from "../../actions";

/** The learner's reply under the conversation, with up to two screenshots. */
export default function ReplyBox({ ticketId, token, resolved }: { ticketId: string; token: string; resolved: boolean }) {
  const router = useRouter();
  const [state, setState] = useState<ReplyState>({});
  const [pending, start] = useTransition();
  const [text, setText] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState<string>();
  const formRef = useRef<HTMLFormElement>(null);

  const add = (list: FileList | null) => {
    setFileError(undefined);
    const picked = [...(list ?? [])].filter((f) => f.type.startsWith("image/") || f.type === "application/pdf");
    const ok = picked.filter((f) => f.size <= 2 * 1024 * 1024);
    if (ok.length < picked.length) setFileError("Files must be under 2 MB.");
    setFiles((cur) => [...cur, ...ok].slice(0, SUPPORT_LIMITS.files));
  };

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData();
    fd.set("message", text);
    files.forEach((f) => fd.append("files", f));
    start(async () => {
      const r = await learnerReplyAction(ticketId, token, {}, fd);
      setState(r);
      if (r.ok) {
        setText("");
        setFiles([]);
        router.refresh();
      }
    });
  };

  return (
    <form ref={formRef} onSubmit={submit} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
      <label htmlFor="reply" className="font-display text-lg font-bold text-navy-900">{resolved ? "Still need help? Reopen this request" : "Add a message"}</label>
      <textarea id="reply" rows={4} value={text} onChange={(e) => setText(e.target.value)} maxLength={SUPPORT_LIMITS.message}
        placeholder="Type your message to our support team…"
        className="mt-3 w-full resize-y rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-navy-900 outline-none transition placeholder:text-slate-400 focus:border-brand focus:ring-4 focus:ring-sky-100 sm:text-sm" />
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {files.map((f, i) => (
          <span key={i} className="inline-flex max-w-[220px] items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-navy-900">
            <span className="truncate">{f.name}</span>
            <button type="button" onClick={() => setFiles((c) => c.filter((_, k) => k !== i))} aria-label={`Remove ${f.name}`}><IconX className="h-3.5 w-3.5" /></button>
          </span>
        ))}
        {files.length < SUPPORT_LIMITS.files && (
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-brand-ink hover:bg-sky-50">
            <IconImage className="h-4 w-4" /> Attach screenshot
            <input type="file" accept="image/png,image/jpeg,application/pdf" multiple className="sr-only" onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
          </label>
        )}
      </div>
      {fileError && <p className="mt-1 text-sm text-red-600">{fileError}</p>}
      {state.error && <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700 ring-1 ring-red-200">{state.error}</p>}
      {state.ok && <p role="status" className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-800 ring-1 ring-emerald-200">Sent. Our team has been told and will reply by email.</p>}
      <button type="submit" disabled={pending || text.trim().length < 2} className="btn-primary mt-4 w-full py-3 sm:w-auto sm:px-7">
        {pending ? "Sending…" : resolved ? "Reopen and send" : "Send message"} {!pending && <IconArrowRight className="h-4 w-4" />}
      </button>
    </form>
  );
}
