"use client";

import { useState } from "react";
import { confirmCashfreePaymentAction, confirmOnlinePaymentAction, startOnlinePaymentAction, type StartPaymentResult } from "@/app/checkout/payActions";
import { IconArrowRight, IconLock } from "./Icons";

/* ---------- Script loading (once per page) ---------- */

const scripts = new Map<string, Promise<void>>();
function loadScript(src: string, ready: () => boolean) {
  if (ready()) return Promise.resolve();
  let p = scripts.get(src);
  if (!p) {
    p = new Promise<void>((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => {
        scripts.delete(src);
        s.remove();
        reject(new Error(`Could not load ${src}`));
      };
      document.body.appendChild(s);
    });
    scripts.set(src, p);
  }
  return p;
}

/* ---------- Razorpay Checkout ---------- */

type RazorpaySuccess = { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string };
type RazorpayFailure = { error?: { description?: string } };
type RazorpayInstance = { open: () => void; on: (event: "payment.failed", cb: (r: RazorpayFailure) => void) => void };

/* ---------- Cashfree.js v3 (Drop-in) ---------- */

type CashfreeResult = { error?: { message?: string }; redirect?: boolean; paymentDetails?: { paymentMessage?: string } };
type CashfreeInstance = { checkout: (o: { paymentSessionId: string; redirectTarget: "_modal" | "_self" }) => Promise<CashfreeResult> };

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
    Cashfree?: (o: { mode: "sandbox" | "production" }) => CashfreeInstance;
  }
}

const RAZORPAY_JS = "https://checkout.razorpay.com/v1/checkout.js";
const CASHFREE_JS = "https://sdk.cashfree.com/js/v3/cashfree.js";

// One Cashfree instance per mode, created once and reused for every checkout on the page.
const cashfreeInstances = new Map<string, CashfreeInstance>();
async function cashfreeFor(mode: "sandbox" | "production") {
  await loadScript(CASHFREE_JS, () => !!window.Cashfree);
  if (!window.Cashfree) throw new Error("Cashfree unavailable");
  let cf = cashfreeInstances.get(mode);
  if (!cf) cashfreeInstances.set(mode, (cf = window.Cashfree({ mode })));
  return cf;
}

type Props = {
  courseId: string;
  promoCode?: string;
  /** Shown on the button, e.g. "Pay ₹531 securely". */
  label: string;
  /** Gateway name for the "complete payment in the … window" message. */
  providerName: string;
  className?: string;
  onPaid: (courseId: string) => void;
  /** The server rejected the promo code; the parent can offer to remove it. */
  onPromoError?: (message: string) => void;
};

type Msg = { tone: "error" | "info"; text: string } | null;
const CLOSED = "Payment window closed. If you didn’t finish paying, nothing was charged — you can try again whenever you’re ready.";

/**
 * Pays for a course priced on the server, through whichever gateway the server picked (Cashfree or Razorpay),
 * and unlocks it only after the server has confirmed the payment with the gateway.
 */
export default function PayOnline({ courseId, promoCode = "", label, providerName, className = "btn-primary w-full py-3.5 text-base", onPaid, onPromoError }: Props) {
  const [busy, setBusy] = useState<"starting" | "open" | "confirming" | null>(null);
  const [message, setMessage] = useState<Msg>(null);

  const payWithCashfree = async (start: Extract<StartPaymentResult, { ok: true; provider: "cashfree" }>) => {
    const cf = await cashfreeFor(start.mode);
    setBusy("open");
    const result = await cf.checkout({ paymentSessionId: start.paymentSessionId, redirectTarget: "_modal" });
    if (result.redirect) return; // the page is moving to Cashfree; /checkout/payment-return takes over
    if (result.error && !result.paymentDetails) {
      // Closed without paying, or an SDK error — not necessarily a failed payment, so no "payment failed".
      setMessage({ tone: "info", text: CLOSED });
      setBusy(null);
      return;
    }
    // A payment was attempted. It may have succeeded or failed at the bank: only the server can tell.
    setBusy("confirming");
    const res = await confirmCashfreePaymentAction(start.orderId);
    if (res.ok) onPaid(res.courseId);
    else {
      setMessage({ tone: res.pending ? "info" : "error", text: `${res.error} Order ID: ${start.orderId}` });
      setBusy(null);
    }
  };

  const payWithRazorpay = async (start: Extract<StartPaymentResult, { ok: true; provider: "razorpay" }>) => {
    await loadScript(RAZORPAY_JS, () => !!window.Razorpay);
    if (!window.Razorpay) throw new Error("Razorpay unavailable");
    const rzp = new window.Razorpay({
      key: start.keyId,
      amount: start.amount,
      currency: "INR",
      name: start.business,
      description: start.description,
      image: `${window.location.origin}/logo-512.png`,
      order_id: start.orderId,
      prefill: start.prefill,
      notes: { courseId },
      theme: { color: "#0f2a4a" },
      modal: {
        confirm_close: true,
        ondismiss: () => {
          setBusy((b) => (b === "open" ? null : b));
          setMessage((m) => m ?? { tone: "info", text: CLOSED });
        },
      },
      handler: async (r: RazorpaySuccess) => {
        setBusy("confirming");
        const res = await confirmOnlinePaymentAction({ orderId: r.razorpay_order_id, paymentId: r.razorpay_payment_id, signature: r.razorpay_signature });
        if (res.ok) onPaid(res.courseId);
        else {
          setMessage({ tone: "error", text: `${res.error} Payment ID: ${r.razorpay_payment_id}` });
          setBusy(null);
        }
      },
    });
    rzp.on("payment.failed", (r) => {
      const why = r.error?.description || "The payment did not go through.";
      setMessage({ tone: "error", text: `${why} Please try again or choose another payment method. If any amount was debited for a failed payment, your bank returns it automatically.` });
    });
    setBusy("open");
    rzp.open();
  };

  const pay = async () => {
    setMessage(null);
    setBusy("starting");
    try {
      const start = await startOnlinePaymentAction(courseId, promoCode);
      if (!start.ok) {
        if (start.promoError) onPromoError?.(start.error);
        setMessage({ tone: "error", text: start.error });
        setBusy(null);
        return;
      }
      if (start.provider === "cashfree") await payWithCashfree(start);
      else await payWithRazorpay(start);
    } catch {
      setMessage({ tone: "error", text: "We couldn’t open the payment window. Check your internet connection and try again." });
      setBusy(null);
    }
  };

  return (
    <div>
      <button type="button" onClick={pay} disabled={busy !== null} className={`${className} disabled:opacity-60`}>
        {busy === "starting" ? "Opening secure payment…" : busy === "open" ? `Complete payment in the ${providerName} window…` : busy === "confirming" ? "Confirming your payment…" : (
          <><IconLock className="h-4 w-4" /> {label} <IconArrowRight className="h-4 w-4" /></>
        )}
      </button>
      {message && (
        <p role={message.tone === "error" ? "alert" : "status"} className={`mt-3 rounded-xl px-4 py-3 text-sm ring-1 ${message.tone === "error" ? "bg-red-50 text-red-800 ring-red-200" : "bg-sky-50 text-sky-900 ring-sky-100"}`}>
          {message.text}
        </p>
      )}
    </div>
  );
}
