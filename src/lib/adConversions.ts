/**
 * Conversion events for the OpenAI Ads pixel and the Meta (Facebook/Instagram) pixel (see components/AdPixel.tsx and
 * /privacy#cookies).
 *
 * Nothing is sent unless the visitor chose "Allow" on the cookie banner. An event that happens before they
 * choose waits in this tab's sessionStorage and is sent only if they then allow it; "No thanks" discards it.
 * Never call these for under-18 learners (DPDP Act s.9).
 *
 * Event names and data shapes: https://developers.openai.com/ads/measurement-pixel
 * Money is kept as integers in the currency's minor unit (paise for INR); Meta gets rupees, as its standard events expect.
 */

type Oaiq = (...args: unknown[]) => void;
type Fbq = (...args: unknown[]) => void;
declare global {
  interface Window {
    oaiq?: Oaiq;
    fbq?: Fbq;
    /** Google Tag Manager's command function, defined by the GTM snippet in components/AdPixel.tsx. */
    gtag?: (...args: unknown[]) => void;
  }
}

export const AD_CONSENT_KEY = "nge-ad-consent";

export const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || "1186357890953180";
export const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID || "GTM-TVXGT4WZ";

/*
 * Pages where the pixel never loads and no event is recorded: pages for school students (DPDP Act s.9 bars
 * tracking and targeted ads aimed at children), parental consent pages, the signed-in learning area and admin.
 */
const OFF_PREFIXES = ["/students", "/consent", "/my-learning", "/admin"];

export function isAdOffPath(path: string) {
  return OFF_PREFIXES.some((p) => path === p || path.startsWith(`${p}/`));
}

const PENDING_KEY = "nge-ad-pending";
const MAX_PENDING = 10;

type Item = { id: string; name: string; content_type: "product"; quantity: 1; amount: number; currency: "INR" };

export type Conversion =
  | { event: "lead_created" | "registration_completed"; data: { type: "customer_action" } }
  | { event: "checkout_started" | "order_created"; data: { type: "contents"; amount: number; currency: "INR"; contents: Item[] } };

type Queued = Conversion & { options?: { event_id: string } };

/** Rupees (may have paise, e.g. 588.82 with GST) to whole paise. */
export const toPaise = (rupees: number) => Math.round(rupees * 100);

/** The contents payload for one course. */
export function courseContents(course: { id: string; title: string }, paise: number) {
  return {
    type: "contents" as const,
    amount: paise,
    currency: "INR" as const,
    contents: [{ id: course.id, name: course.title, content_type: "product" as const, quantity: 1 as const, amount: paise, currency: "INR" as const }],
  };
}

function consent(): "granted" | "denied" | "unset" {
  try {
    const v = window.localStorage.getItem(AD_CONSENT_KEY);
    return v === "granted" || v === "denied" ? v : "unset";
  } catch {
    return "unset";
  }
}

function readPending(): Queued[] {
  try {
    const list = JSON.parse(window.sessionStorage.getItem(PENDING_KEY) ?? "[]");
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function writePending(list: Queued[]) {
  try {
    if (list.length) window.sessionStorage.setItem(PENDING_KEY, JSON.stringify(list.slice(-MAX_PENDING)));
    else window.sessionStorage.removeItem(PENDING_KEY);
  } catch {
    /* storage blocked: the event is simply not measured */
  }
}

/** Runs `fn` once the pixel snippet has defined its global (the snippets load after the page is interactive). */
function whenReady(ready: () => boolean, fn: () => void, tries = 0) {
  if (ready()) fn();
  else if (tries < 40) window.setTimeout(() => whenReady(ready, fn, tries + 1), 250);
}

/** Our conversion names as Meta standard events. */
const META_EVENT: Record<Conversion["event"], string> = {
  lead_created: "Lead",
  registration_completed: "CompleteRegistration",
  checkout_started: "InitiateCheckout",
  order_created: "Purchase",
};

function metaData(c: Conversion) {
  if (c.data.type !== "contents") return {};
  return {
    value: c.data.amount / 100,
    currency: c.data.currency,
    content_ids: c.data.contents.map((i) => i.id),
    content_type: "product",
    num_items: c.data.contents.length,
  };
}

function send(q: Queued) {
  whenReady(
    () => !!window.oaiq,
    () => (q.options ? window.oaiq!("measure", q.event, q.data, q.options) : window.oaiq!("measure", q.event, q.data)),
  );
  whenReady(
    () => !!window.fbq,
    () =>
      q.options
        ? window.fbq!("trackSingle", META_PIXEL_ID, META_EVENT[q.event], metaData(q), { eventID: q.options.event_id })
        : window.fbq!("trackSingle", META_PIXEL_ID, META_EVENT[q.event], metaData(q)),
  );
}

/*
 * A Meta page view, sent on each page the visitor opens (the pixel's own history tracking is switched off). Uses
 * trackSingle: after a client-side page change with history tracking off, the pixel silently drops plain "track" calls.
 */
export function metaPageView() {
  whenReady(
    () => !!window.fbq,
    () => {
      window.fbq!("consent", "grant");
      window.fbq!("trackSingle", META_PIXEL_ID, "PageView");
    },
  );
}

/** Stops the Meta pixel sending anything, e.g. on a page where tracking is never allowed. */
export function metaPause() {
  window.fbq?.("consent", "revoke");
}

/*
 * Google consent mode for the tags inside Tag Manager. Granted on pages where measurement is allowed, denied on the
 * others (and after "No thanks"). Google's own tags obey it; a custom HTML tag added in GTM does not, so keep those
 * out of the container.
 */
export function googleConsent(granted: boolean) {
  const v = granted ? "granted" : "denied";
  window.gtag?.("consent", "update", { ad_storage: v, analytics_storage: v, ad_user_data: v, ad_personalization: v });
}

export function trackConversion(c: Conversion, options?: { eventId?: string }) {
  if (typeof window === "undefined" || isAdOffPath(window.location.pathname)) return;
  const q: Queued = { ...c, ...(options?.eventId ? { options: { event_id: options.eventId } } : {}) };
  const choice = consent();
  if (choice === "granted") send(q);
  else if (choice === "unset") writePending([...readPending(), q]);
}

/** Called once the visitor allows the pixel: sends events that happened before they chose. */
export function flushPendingConversions() {
  const list = readPending();
  writePending([]);
  list.forEach((q) => send(q));
}

/** Called when the visitor says no, or turns the pixel off: drops queued events and the pixel's cookies. */
export function discardConversions() {
  writePending([]);
  window.oaiq?.("consent", false);
  window.fbq?.("consent", "revoke");
  googleConsent(false);
}

/** Whether a learner's actions may be measured at all: never for school-student or under-18 (guardian) accounts. */
export const adTrackingAllowed = (u: { accountType?: string; guardian?: unknown }) => (u.accountType ?? "teacher") !== "school" && !u.guardian;
