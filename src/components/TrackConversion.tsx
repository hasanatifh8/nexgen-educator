"use client";

import { useEffect } from "react";
import { trackConversion, type Conversion } from "@/lib/adConversions";

/**
 * Records one conversion when it mounts (only if the visitor allowed the advertising cookie; see lib/adConversions).
 * `onceKey` stops a reload from counting it twice in the same tab; `clearParam` removes the query parameter that
 * triggered it, so the address bar is clean and a shared link does not count again.
 */
export default function TrackConversion({ conversion, eventId, onceKey, clearParam }: { conversion: Conversion; eventId?: string; onceKey?: string; clearParam?: string }) {
  useEffect(() => {
    const key = onceKey ? `nge-conv:${onceKey}` : "";
    try {
      if (key && window.sessionStorage.getItem(key)) return;
      if (key) window.sessionStorage.setItem(key, "1");
    } catch {
      /* storage blocked: send anyway */
    }
    trackConversion(conversion, eventId ? { eventId } : undefined);
    if (clearParam) {
      const url = new URL(window.location.href);
      if (url.searchParams.has(clearParam)) {
        url.searchParams.delete(clearParam);
        window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
      }
    }
    // Recorded once per mount by design.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
