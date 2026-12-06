"use client";

import { useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import { IconCheck, IconClock } from "@/components/Icons";

/**
 * “Mark complete” that unlocks after a minimum reading time. The countdown only runs while the tab is
 * visible, so leaving the lesson open in the background doesn’t count. The server checks the time too.
 */
export default function CompleteButton({ label, seconds = 0 }: { label: string; seconds?: number }) {
  const { pending } = useFormStatus();
  const [left, setLeft] = useState(seconds);

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setInterval(() => {
      if (document.visibilityState === "visible") setLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [seconds]);

  if (left > 0) {
    const pct = ((seconds - left) / seconds) * 100;
    return (
      <div className="flex w-full flex-col items-stretch gap-1.5 sm:w-auto sm:items-end">
        <button type="button" disabled aria-disabled="true" className="btn relative w-full overflow-hidden bg-slate-200 px-6 py-3 text-slate-700 disabled:cursor-wait disabled:opacity-100 sm:w-auto">
          <span className="absolute inset-y-0 left-0 bg-gradient-to-r from-brand/25 to-brand-teal/25 transition-all duration-1000" style={{ width: `${pct}%` }} aria-hidden="true" />
          <span className="relative flex items-center gap-2">
            <IconClock className="h-4 w-4" /> Keep reading · {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
          </span>
        </button>
        <p className="text-xs text-slate-500" aria-live="polite">
          {left > 5 ? "Take a moment with this lesson — you can continue soon." : "Almost there…"}
        </p>
      </div>
    );
  }

  return (
    <button type="submit" disabled={pending} className="btn-primary w-full px-6 py-3 sm:w-auto">
      <IconCheck className="h-4 w-4" /> {pending ? "Saving…" : label}
    </button>
  );
}
