"use client";

import Link from "next/link";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { AD_CONSENT_KEY, GTM_ID, META_PIXEL_ID, discardConversions, flushPendingConversions, googleConsent, isAdOffPath, metaPageView, metaPause } from "@/lib/adConversions";

/* OpenAI Ads and Meta (Facebook/Instagram) pixels, loaded only after the visitor says yes (see /privacy#cookies). */
const PIXEL_ID = process.env.NEXT_PUBLIC_OAI_PIXEL_ID || "K29iq4w534u344ad7S37He";
const DEBUG = process.env.NODE_ENV !== "production";

const KEY = AD_CONSENT_KEY;
const CHANGE = "nge-ad-consent-change";

type Choice = "granted" | "denied" | "unset" | "server";

function read(): Choice {
  try {
    const v = window.localStorage.getItem(KEY);
    return v === "granted" || v === "denied" ? v : "unset";
  } catch {
    return "unset";
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE, onChange);
  };
}

export function useAdConsent(): Choice {
  return useSyncExternalStore(subscribe, read, () => "server");
}

export function setAdConsent(choice: "granted" | "denied" | null) {
  try {
    if (choice) window.localStorage.setItem(KEY, choice);
    else window.localStorage.removeItem(KEY);
  } catch {
    /* storage blocked: the banner simply shows again next visit */
  }
  if (choice !== "granted") discardConversions();
  window.dispatchEvent(new Event(CHANGE));
}

// The pixel only loads after "Allow"; consent(true) clears a denial it stored if the visitor once turned it off.
const PIXEL_CODE = `!function(w,d,s,u){if(w.oaiq)return;var q=function(){q.q.push(arguments)};q.q=[];w.oaiq=q;var j=d.createElement(s);j.async=1;j.src=u;var f=d.getElementsByTagName(s)[0];f.parentNode.insertBefore(j,f);}(window,document,"script","https://bzrcdn.openai.com/sdk/oaiq.min.js");oaiq("init",{pixelId:${JSON.stringify(PIXEL_ID)},debug:${DEBUG}});oaiq("consent",true);`;

/*
 * Meta's standard snippet, with three changes: no PageView here (we send one per page, below, so client-side
 * navigation is counted and off-limits pages are not); disablePushState stops the pixel counting route changes by
 * itself; autoConfig off stops it collecting button clicks and page details automatically. There is no <noscript>
 * image, because it would track visitors who never saw the consent banner.
 */
const META_CODE = `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq.disablePushState=true;fbq('set','autoConfig',false,${JSON.stringify(META_PIXEL_ID)});fbq('init',${JSON.stringify(META_PIXEL_ID)});`;

/*
 * Google Tag Manager, as Google gave it to us (gtm.js plus gtag), with consent mode set to granted first: it only
 * ever loads after the visitor chose "Allow". No <noscript> iframe, for the same reason as the Meta pixel.
 */
const GTM_CODE = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('consent','default',{ad_storage:'granted',analytics_storage:'granted',ad_user_data:'granted',ad_personalization:'granted'});gtag('js',new Date());(function(d){var j=d.createElement('script');j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+${JSON.stringify(GTM_ID)};var f=d.getElementsByTagName('script')[0];f.parentNode.insertBefore(j,f);})(document);`;

export default function AdPixel() {
  const choice = useAdConsent();
  const path = usePathname() ?? "/";
  const off = isAdOffPath(path);
  const live = choice === "granted" && !off;

  // Events that happened before the visitor chose are sent once they allow the pixel.
  useEffect(() => {
    if (live) flushPendingConversions();
  }, [live]);

  // One Meta page view per page opened; on pages where tracking is never allowed, an already loaded pixel is paused.
  useEffect(() => {
    if (live) metaPageView();
    else metaPause();
  }, [live, path]);

  // Tag Manager stays loaded across client-side page changes, so it is told when a page is off limits.
  useEffect(() => {
    googleConsent(live);
  }, [live]);

  return (
    <>
      {live && (
        <>
          <Script id="oai-ads-pixel" strategy="afterInteractive">
            {PIXEL_CODE}
          </Script>
          <Script id="meta-pixel" strategy="afterInteractive">
            {META_CODE}
          </Script>
          <Script id="google-tag-manager" strategy="afterInteractive">
            {GTM_CODE}
          </Script>
        </>
      )}
      {choice === "unset" && !off && (
        <div
          role="region"
          aria-label="Cookie choice"
          className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-4 shadow-xl sm:p-5"
        >
          <p className="text-sm leading-relaxed text-slate-700">
            <strong className="text-[#0F2A4A]">Can we use advertising cookies?</strong> They tell us which of our online ads (for example on
            Facebook, Instagram or ChatGPT) brought you here and how our pages are used, so we spend less on ads that don’t help, and Meta may show you our ads later. If you fill in a form, Google, Meta and OpenAI may get a scrambled
            code made from your email or phone number, never the details themselves. If you are under 18, please choose “No thanks”.{" "}
            <Link href="/privacy#cookies" className="font-semibold text-[#0F2A4A] underline underline-offset-2">
              Read more
            </Link>
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setAdConsent("granted")}
              className="min-h-11 rounded-full bg-[#0F2A4A] px-5 text-sm font-semibold text-white transition hover:bg-[#16385f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F97316]"
            >
              Allow
            </button>
            <button
              type="button"
              onClick={() => setAdConsent("denied")}
              className="min-h-11 rounded-full border border-slate-300 px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F97316]"
            >
              No thanks
            </button>
          </div>
        </div>
      )}
    </>
  );
}
