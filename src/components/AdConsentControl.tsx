"use client";

import { setAdConsent, useAdConsent } from "@/components/AdPixel";

/* Lets a visitor see and change their advertising-cookie choice on /privacy. */
export default function AdConsentControl() {
  const choice = useAdConsent();
  if (choice === "server") return null;

  const label = choice === "granted" ? "allowed" : choice === "denied" ? "not allowed" : "not chosen yet";

  return (
    <p>
      Your choice on this browser: <strong>{label}</strong>.{" "}
      {choice === "granted" ? (
        <button
          type="button"
          onClick={() => {
            setAdConsent("denied");
            window.location.reload();
          }}
          className="font-semibold text-[#0F2A4A] underline underline-offset-2"
        >
          Turn it off
        </button>
      ) : (
        <button type="button" onClick={() => setAdConsent("granted")} className="font-semibold text-[#0F2A4A] underline underline-offset-2">
          Allow it
        </button>
      )}
    </p>
  );
}
