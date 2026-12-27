"use client";

import { Fragment, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import Image from "next/image";
import { IconX } from "../Icons";
import RichText from "./RichText";

type Turn = { role: "user" | "assistant"; content: string; note?: "refused" | "error" | "cut" };

const STARTERS = ["Explain this lesson in simple words", "Give me a real-life example from this lesson", "Quiz me with 3 questions on this lesson"];

/** Renders a tutor answer: ``` fenced code as preformatted blocks, everything else through the safe RichText. */
function Answer({ text }: { text: string }) {
  const parts = text.split(/```[a-zA-Z0-9_+-]*\n?/);
  return (
    <div className="space-y-3">
      {parts.map((p, i) =>
        i % 2 ? (
          <pre key={i} className="overflow-x-auto rounded-lg bg-navy-950 p-3 text-[0.8rem] leading-relaxed text-slate-100"><code>{p.replace(/\n$/, "")}</code></pre>
        ) : p.trim() ? (
          <RichText key={i} text={p} className="!space-y-2 !text-[0.9375rem]" />
        ) : (
          <Fragment key={i} />
        ),
      )}
    </div>
  );
}

/**
 * The AI course tutor on lesson pages. It only answers about this course (the server enforces enrolment and scope).
 * The chat lives in sessionStorage, so it survives moving between lessons and is gone when the tab closes.
 */
export default function TutorPanel({ courseId, courseTitle, lessonId, storageKey }: { courseId: string; courseTitle: string; lessonId: string; storageKey: string }) {
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [left, setLeft] = useState<number | null>(null);
  const loadedRef = useRef(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  /** Opens the panel, restoring this tab's earlier chat for the course the first time. */
  function openPanel() {
    if (!loadedRef.current) {
      loadedRef.current = true;
      try {
        const saved = sessionStorage.getItem(storageKey);
        if (saved) setTurns(JSON.parse(saved));
      } catch {}
    }
    setOpen(true);
  }

  useEffect(() => {
    if (loadedRef.current && !busy) try { sessionStorage.setItem(storageKey, JSON.stringify(turns.slice(-30))); } catch {}
  }, [turns, busy, storageKey]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [turns]);

  useEffect(() => () => abortRef.current?.abort(), []);

  async function ask(question: string) {
    const q = question.trim();
    if (!q || busy) return;
    // Leave out exchanges that failed (and the question that led to them), so the history alternates cleanly.
    const history: { role: Turn["role"]; content: string }[] = [];
    for (const t of turns) {
      if (t.role === "assistant" && (!t.content || t.note === "error" || t.note === "refused")) history.pop();
      else history.push({ role: t.role, content: t.content });
    }
    setTurns((ts) => [...ts, { role: "user", content: q }, { role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    const patch = (fn: (t: Turn) => Turn) => setTurns((ts) => [...ts.slice(0, -1), fn(ts[ts.length - 1])]);
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId, lessonId, question: q, history }),
        signal: controller.signal,
      });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        patch((t) => ({ ...t, content: data.error ?? "Something went wrong. Please try again.", note: "error" }));
        return;
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.trim()) continue;
          const m = JSON.parse(line);
          if (typeof m.t === "string") patch((t) => ({ ...t, content: t.content + m.t }));
          else if (m.refused) patch((t) => ({ ...t, content: "I can’t help with that one. Try asking about the lesson in a different way.", note: "refused" }));
          else if (m.error) patch((t) => ({ ...t, content: t.content ? `${t.content}\n\n${m.error}` : m.error, note: "error" }));
          else if (m.done) {
            setLeft(m.left);
            if (m.cut) patch((t) => ({ ...t, note: "cut" }));
          }
        }
      }
    } catch (e) {
      if ((e as Error).name !== "AbortError") patch((t) => ({ ...t, content: "The connection dropped. Please try again.", note: "error" }));
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  }

  const submit = (e: FormEvent) => {
    e.preventDefault();
    ask(input);
  };
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      ask(input);
    }
  };

  if (!open)
    return (
      <button
        type="button"
        onClick={openPanel}
        className="fixed right-4 bottom-4 z-50 inline-flex min-h-12 items-center gap-2.5 rounded-full bg-navy-900 py-2.5 pr-5 pl-3 text-sm font-semibold text-white shadow-xl shadow-navy-900/25 ring-1 ring-white/10 transition-colors hover:bg-navy-800 focus-visible:ring-4 focus-visible:ring-sky-300 focus-visible:outline-none sm:right-6 sm:bottom-6"
      >
        <Image src="/brand/guru.png" alt="" width={28} height={28} className="h-7 w-7 rounded-lg" /> Ask Guru
      </button>
    );

  return (
    <section
      aria-label="Guru, your course guide"
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
      className="fixed inset-x-0 bottom-0 z-50 flex h-[85dvh] flex-col rounded-t-2xl bg-white shadow-2xl ring-1 ring-slate-200 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:h-[38rem] sm:max-h-[calc(100dvh-7rem)] sm:w-[26rem] sm:rounded-2xl"
    >
      <header className="flex items-start justify-between gap-3 border-b border-slate-100 px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <Image src="/brand/guru.png" alt="" width={40} height={40} className="h-10 w-10 shrink-0 rounded-xl" />
          <div className="min-w-0">
            <p className="font-display font-semibold text-navy-900">Guru</p>
            <p className="truncate text-xs text-slate-500">Your AI guide for {courseTitle}</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {turns.length > 0 && !busy && (
            <button type="button" onClick={() => setTurns([])} className="rounded-lg px-2 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100">New chat</button>
          )}
          <button type="button" onClick={() => setOpen(false)} aria-label="Close Guru" className="grid h-10 w-10 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-navy-900">
            <IconX className="h-5 w-5" />
          </button>
        </div>
      </header>

      <div ref={logRef} role="log" aria-live="polite" className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
        {turns.length === 0 && (
          <div>
            <p className="text-sm text-slate-600">Namaste! I’m Guru. Stuck on something in this course? Ask me in English, Hindi or Hinglish. I can only help with this course’s topics.</p>
            <div className="mt-4 flex flex-col gap-2">
              {STARTERS.map((s) => (
                <button key={s} type="button" onClick={() => ask(s)} className="rounded-xl border border-slate-200 px-3 py-2.5 text-left text-sm text-navy-900 transition-colors hover:border-brand hover:bg-sky-50">
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {turns.map((t, i) =>
          t.role === "user" ? (
            <p key={i} className="ml-8 rounded-2xl rounded-br-sm bg-navy-900 px-3.5 py-2.5 text-[0.9375rem] whitespace-pre-wrap text-white">{t.content}</p>
          ) : (
            <div key={i} className={`mr-4 rounded-2xl rounded-bl-sm px-3.5 py-2.5 ${t.note === "error" || t.note === "refused" ? "bg-amber-50 text-amber-900 ring-1 ring-amber-200" : "bg-slate-50 ring-1 ring-slate-200"}`}>
              {t.content ? <Answer text={t.content} /> : <p className="text-sm text-slate-500 motion-safe:animate-pulse">Thinking…</p>}
              {t.note === "cut" && <p className="mt-2 text-xs text-slate-500">That answer was long and got cut short. Ask me to continue.</p>}
            </div>
          ),
        )}
      </div>

      <form onSubmit={submit} className="border-t border-slate-100 p-3">
        <label htmlFor="tutor-input" className="sr-only">Your question about this course</label>
        <div className="flex items-end gap-2">
          <textarea
            id="tutor-input"
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKey}
            rows={2}
            maxLength={1500}
            placeholder="Ask Guru about this course…"
            className="min-h-12 flex-1 resize-none rounded-xl border border-slate-300 px-3 py-2.5 text-[0.9375rem] text-navy-900 placeholder:text-slate-400 focus:border-brand focus:ring-2 focus:ring-sky-200 focus:outline-none"
          />
          <button type="submit" disabled={busy || !input.trim()} className="btn-primary min-h-12 px-4 disabled:opacity-50">{busy ? "…" : "Send"}</button>
        </div>
        <p className="mt-2 text-[11px] leading-snug text-slate-500">
          AI can make mistakes, so check important points against the lesson. Please don’t share personal details.
          {left !== null && <> · {left} question{left === 1 ? "" : "s"} left today</>}
        </p>
      </form>
    </section>
  );
}
