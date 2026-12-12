import { cashfreeEnabled, cashfreeTestMode } from "./cashfree";
import { razorpayEnabled, razorpayTestMode } from "./razorpay";

/**
 * Which gateway takes online course payments. PAYMENT_PROVIDER picks it ("cashfree", the default, or "razorpay").
 * If the chosen gateway has no keys but the other one does, the other one is used, so online payment keeps working
 * while keys are being set up. With neither configured, checkout offers only "Pay after a call".
 */
export type PaymentProvider = "cashfree" | "razorpay";

const configured: Record<PaymentProvider, () => boolean> = { cashfree: cashfreeEnabled, razorpay: razorpayEnabled };

export function activeProvider(): PaymentProvider | null {
  const preferred: PaymentProvider = process.env.PAYMENT_PROVIDER?.trim().toLowerCase() === "razorpay" ? "razorpay" : "cashfree";
  const other: PaymentProvider = preferred === "cashfree" ? "razorpay" : "cashfree";
  if (configured[preferred]()) return preferred;
  if (configured[other]()) return other;
  return null;
}

/** Online payment is offered at checkout. */
export const onlinePaymentsEnabled = () => activeProvider() !== null;

/** The active gateway is in test mode (no real money moves). */
export function onlinePaymentsTestMode() {
  const p = activeProvider();
  return p === "cashfree" ? cashfreeTestMode() : p === "razorpay" ? razorpayTestMode() : false;
}

export const providerName = (p: PaymentProvider | null | undefined) => (p === "cashfree" ? "Cashfree" : p === "razorpay" ? "Razorpay" : "our payment partner");
