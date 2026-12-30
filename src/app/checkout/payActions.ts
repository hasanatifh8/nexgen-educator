"use server";

import { headers } from "next/headers";
import { isProfileComplete } from "@/lib/accounts";
import { BRAINMAP_CLOSED_TEXT, BRAINMAP_COURSE_ID, brainMapClosed, brainMapEligibility } from "@/lib/brainmap/config";
import { cashfreeMode } from "@/lib/cashfree";
import { getCourse } from "@/lib/catalogStore";
import { getCurrentUser } from "@/lib/dal";
import { normalizePromoCode, type AppliedPromo } from "@/lib/enrollment";
import { fulfilOrder, getPaymentOrder, providerOf, startCoursePayment } from "@/lib/onlinePayments";
import { activeProvider, onlinePaymentsTestMode } from "@/lib/paymentProvider";
import { checkPromoCode } from "@/lib/promo";
import { razorpayKeyId, verifyPaymentSignature } from "@/lib/razorpay";
import { hit } from "@/lib/rateLimit";
import { getSettings } from "@/lib/settings";
import { findUserById } from "@/lib/users";

export type StartPaymentResult =
  | {
      ok: true;
      provider: "razorpay";
      keyId: string;
      orderId: string;
      amount: number;
      business: string;
      description: string;
      prefill: { name: string; email: string; contact: string };
      testMode: boolean;
    }
  | {
      ok: true;
      provider: "cashfree";
      orderId: string;
      /** Short-lived, order-scoped token for the browser SDK. Not a credential. */
      paymentSessionId: string;
      mode: "sandbox" | "production";
      testMode: boolean;
    }
  | { ok: false; error: string; promoError?: boolean };

/** This site's origin as the learner reached it, for Cashfree's return page and webhook URLs. */
async function requestOrigin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (!host) return undefined;
  const proto = h.get("x-forwarded-proto")?.split(",")[0]?.trim() ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

/** Prices the course on the server (with any promo code) and opens an order for it on the active gateway. */
export async function startOnlinePaymentAction(courseId: string, promoCode: string): Promise<StartPaymentResult> {
  const provider = activeProvider();
  if (!provider) return { ok: false, error: "Online payment is not available right now. Please choose “Pay after a call”." };
  const session = await getCurrentUser();
  if (!session) return { ok: false, error: "Please log in again to pay." };
  if (!hit(`pay:${session.id}`, 10, 10 * 60_000).ok) return { ok: false, error: "Too many attempts. Please wait a few minutes and try again." };

  const [user, course] = await Promise.all([findUserById(session.id), getCourse(String(courseId))]);
  if (!user || !isProfileComplete(user)) return { ok: false, error: "Please complete your profile before paying." };
  if (!course || course.disabled || course.launch || course.price <= 0) return { ok: false, error: "This course is not available for online payment." };
  if (course.id === BRAINMAP_COURSE_ID) {
    if (brainMapClosed()) return { ok: false, error: BRAINMAP_CLOSED_TEXT };
    const eligible = brainMapEligibility(user);
    if (!eligible.ok) return { ok: false, error: eligible.message };
  }
  if (user.payments?.[course.id]?.status === "paid" || user.payments?.[course.id]?.status === "waived") {
    return { ok: false, error: "You have already paid for this course." };
  }

  // The code is checked here: the browser's earlier “Apply” is only a preview.
  const code = normalizePromoCode(String(promoCode ?? "").slice(0, 40));
  const existing = user.promos?.[course.id];
  let promo: AppliedPromo | undefined;
  let promoIsNew = false;
  if (code && existing?.code === code) promo = existing;
  else if (code) {
    const r = await checkPromoCode(code, course.id);
    if (!r.ok) return { ok: false, error: `${r.error} Remove it to pay the full fee.`, promoError: true };
    promo = r.promo;
    promoIsNew = true;
  }

  const name = `${user.firstName} ${user.lastName}`.trim();
  // School students may leave their own number blank; their parent’s number is on the account then.
  const phone = String(user.profile?.phone || user.student?.phone || user.guardian?.phone || "").replace(/\D/g, "").slice(-10);
  // Cashfree needs a 10-digit mobile number on every order.
  if (provider === "cashfree" && phone.length !== 10) return { ok: false, error: "Please add your 10-digit mobile number to your profile before paying." };

  try {
    const [order, settings] = await Promise.all([
      startCoursePayment({
        provider,
        userId: user.id,
        courseId: course.id,
        courseTitle: course.title,
        price: course.price,
        platformFee: course.platformFee,
        promo,
        promoIsNew,
        customer: { name, email: user.email, phone },
        origin: provider === "cashfree" ? await requestOrigin() : undefined,
      }),
      getSettings(),
    ]);
    if (provider === "cashfree") {
      return { ok: true, provider, orderId: order.orderId, paymentSessionId: order.paymentSessionId!, mode: cashfreeMode(), testMode: onlinePaymentsTestMode() };
    }
    return {
      ok: true,
      provider,
      keyId: razorpayKeyId(),
      orderId: order.orderId,
      amount: order.amount,
      business: settings.organizationName || "NextGen Educator",
      description: course.title.replace(/^[^A-Za-z0-9]+/, "").slice(0, 120),
      prefill: { name, email: user.email, contact: phone ? `+91${phone}` : "" },
      testMode: onlinePaymentsTestMode(),
    };
  } catch (e) {
    console.error(`[${provider}] order creation failed`, e);
    return { ok: false, error: "We couldn’t start the payment. Please try again in a moment." };
  }
}

export type ConfirmPaymentResult = { ok: true; courseId: string } | { ok: false; error: string; pending?: boolean };

/** Called by Razorpay Checkout's success handler. Verifies Razorpay's signature, then unlocks the course. */
export async function confirmOnlinePaymentAction(input: { orderId: string; paymentId: string; signature: string }): Promise<ConfirmPaymentResult> {
  const session = await getCurrentUser();
  if (!session) return { ok: false, error: "Please log in again. If money was deducted, your course will unlock automatically within a few minutes." };
  const orderId = String(input?.orderId ?? "");
  const paymentId = String(input?.paymentId ?? "");
  const order = await getPaymentOrder(orderId);
  if (!order || order.userId !== session.id || providerOf(order) !== "razorpay") {
    return { ok: false, error: "We couldn’t match this payment to your order. Please contact us with your payment ID." };
  }
  if (!verifyPaymentSignature(order.orderId, paymentId, String(input?.signature ?? ""))) {
    return { ok: false, error: "We couldn’t verify this payment. If money was deducted, please contact us with your payment ID." };
  }
  try {
    const r = await fulfilOrder(order.orderId, paymentId);
    if (r.ok) return { ok: true, courseId: r.courseId };
    return { ok: false, pending: true, error: "Your payment is still being confirmed by the bank. Your course will unlock automatically as soon as it is." };
  } catch (e) {
    console.error("[razorpay] confirmation failed", e);
    return { ok: false, error: "Your payment went through, but we couldn’t confirm it just now. It will unlock automatically within a few minutes." };
  }
}

/**
 * Called after the Cashfree checkout closes with a payment attempt. Nothing from the browser is trusted:
 * the order is re-fetched from Cashfree and unlocked only if it is PAID for the amount we priced.
 */
export async function confirmCashfreePaymentAction(orderId: string): Promise<ConfirmPaymentResult> {
  const session = await getCurrentUser();
  if (!session) return { ok: false, error: "Please log in again. If money was deducted, your course will unlock automatically within a few minutes." };
  const order = await getPaymentOrder(String(orderId ?? ""));
  if (!order || order.userId !== session.id || providerOf(order) !== "cashfree") {
    return { ok: false, error: "We couldn’t match this payment to your order. Please contact us with your order ID." };
  }
  if (!hit(`pay-confirm:${session.id}`, 30, 10 * 60_000).ok) return { ok: false, pending: true, error: "We’re still confirming your payment. Please check My Learning → Payments in a few minutes." };
  try {
    const r = await fulfilOrder(order.orderId);
    if (r.ok) return { ok: true, courseId: r.courseId };
    return { ok: false, pending: true, error: "Your payment was not completed, or the bank is still confirming it. If money was deducted, your course unlocks automatically as soon as it is confirmed." };
  } catch (e) {
    console.error("[cashfree] confirmation failed", e);
    return { ok: false, pending: true, error: "We couldn’t confirm your payment just now. If money was deducted, your course will unlock automatically within a few minutes." };
  }
}
