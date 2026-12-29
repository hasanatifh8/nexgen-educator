import { randomBytes } from "node:crypto";
import * as cashfree from "./cashfree";
import { formatINR, totalPayable } from "./catalog";
import { getCourse } from "./catalogStore";
import { paymentReceivedEmail } from "./emails";
import { discountedFee, type AppliedPromo } from "./enrollment";
import { emailBrand, sendMail } from "./mailer";
import type { PaymentProvider } from "./paymentProvider";
import { recordPromoUse } from "./promo";
import * as razorpay from "./razorpay";
import { getJson, setJson, withLock } from "./store";
import { findUserById, recordOnlinePayment } from "./users";

/**
 * Online course payments, through Cashfree or Razorpay. Every order we create is stored here with the learner,
 * course and the exact amount, so a payment is only ever matched to what our server priced — never to amounts
 * sent by the browser. Fulfilment is idempotent: the browser confirmation, the return page and the webhook may
 * all arrive for the same order.
 */
const KEY = "payment-orders";

export type PaymentOrder = {
  orderId: string;
  /** Which gateway the order lives on. Absent on orders created before Cashfree was added (all Razorpay). */
  provider?: PaymentProvider;
  userId: string;
  courseId: string;
  courseTitle: string;
  /** Amount in paise: everything the learner pays, including GST or the platform fee. */
  amount: number;
  promo?: AppliedPromo;
  /** Whether the promo code is new to this learner and course (so its use must be counted on payment). */
  promoIsNew?: boolean;
  status: "created" | "paid";
  paymentId?: string;
  createdAt: string;
  paidAt?: string;
};

export const providerOf = (o: Pick<PaymentOrder, "provider">): PaymentProvider => o.provider ?? "razorpay";

async function readAll(): Promise<PaymentOrder[]> {
  return (await getJson<PaymentOrder[]>(KEY)) ?? [];
}

export async function getPaymentOrder(orderId: string) {
  return (await readAll()).find((o) => o.orderId === orderId);
}

const newOrderId = () => `nge_${Date.now().toString(36)}_${randomBytes(3).toString("hex")}`;

export type StartedPayment = PaymentOrder & { paymentSessionId?: string };

/**
 * Creates an order for a course at the server's price on the given gateway.
 * `origin` is this site's https origin, used for Cashfree's return page and webhook; skipped when not https.
 */
export async function startCoursePayment(input: {
  provider: PaymentProvider;
  userId: string;
  courseId: string;
  courseTitle: string;
  price: number;
  /** Flat fee charged instead of GST (see Course.platformFee). */
  platformFee?: number;
  promo?: AppliedPromo;
  promoIsNew?: boolean;
  customer: { name: string; email: string; phone: string };
  origin?: string;
}): Promise<StartedPayment> {
  const total = totalPayable(discountedFee(input.price, input.promo?.percent), input.platformFee);
  const amount = Math.round(total * 100);
  let orderId: string;
  let paymentSessionId: string | undefined;

  if (input.provider === "cashfree") {
    const https = input.origin?.startsWith("https://") ? input.origin : undefined;
    const order = await cashfree.createOrder({
      orderId: newOrderId(),
      amount: amount / 100, // Cashfree takes rupees, not paise
      customer: { id: input.userId, ...input.customer },
      note: input.courseTitle,
      returnUrl: https && `${https}/checkout/payment-return`,
      notifyUrl: https && `${https}/api/cashfree/webhook`,
      tags: { courseId: input.courseId.slice(0, 200), ...(input.promo ? { promo: input.promo.code } : {}) },
    });
    if (Math.round(order.order_amount * 100) !== amount || !order.payment_session_id) throw new Error("Cashfree order amount mismatch or missing session");
    orderId = order.order_id;
    paymentSessionId = order.payment_session_id;
  } else {
    const order = await razorpay.createOrder({
      amount,
      receipt: newOrderId(),
      notes: { userId: input.userId, courseId: input.courseId, course: input.courseTitle.slice(0, 200), ...(input.promo ? { promo: input.promo.code } : {}) },
    });
    if (order.amount !== amount) throw new Error("Razorpay order amount mismatch");
    orderId = order.id;
  }

  const record: PaymentOrder = {
    orderId,
    provider: input.provider,
    userId: input.userId,
    courseId: input.courseId,
    courseTitle: input.courseTitle,
    amount,
    ...(input.promo ? { promo: input.promo, promoIsNew: !!input.promoIsNew } : {}),
    status: "created",
    createdAt: new Date().toISOString(),
  };
  await withLock(KEY, async () => setJson(KEY, [...(await readAll()), record]));
  return { ...record, paymentSessionId };
}

/** A Razorpay payment that really belongs to this order, for the full amount, and is (or can be) captured. */
async function settledRazorpayPayment(order: PaymentOrder, payment: razorpay.RazorpayPayment): Promise<razorpay.RazorpayPayment | null> {
  if (payment.order_id !== order.orderId || payment.amount !== order.amount || payment.currency !== "INR") return null;
  if (payment.status === "captured") return payment;
  // Auto-capture is Razorpay's default; capture ourselves if the account has it switched off.
  if (payment.status === "authorized") return razorpay.capturePayment(payment.id, order.amount).catch(() => null);
  return null;
}

/** The gateway's payment reference if the order is fully paid, checked on the gateway's own API. */
async function confirmedPaymentReference(order: PaymentOrder, paymentId?: string): Promise<string | null> {
  if (providerOf(order) === "cashfree") {
    // Cashfree's word on the order is the proof: PAID, in rupees, for exactly what we priced.
    const cf = await cashfree.fetchOrder(order.orderId);
    if (cf.order_status !== "PAID" || cf.order_currency !== "INR" || Math.round(cf.order_amount * 100) !== order.amount) return null;
    const payments = await cashfree.fetchOrderPayments(order.orderId).catch(() => []);
    const ok = payments.find((p) => p.payment_status === "SUCCESS");
    return ok ? String(ok.cf_payment_id) : `cf_order_${cf.cf_order_id}`;
  }
  const candidates = paymentId ? [await razorpay.fetchPayment(paymentId)] : (await razorpay.fetchOrderPayments(order.orderId)).items;
  for (const p of candidates) {
    const paid = await settledRazorpayPayment(order, p);
    if (paid) return paid.id;
  }
  return null;
}

export type FulfilResult = { ok: true; courseId: string; alreadyDone: boolean } | { ok: false; reason: "unknown-order" | "not-paid" };

/**
 * Marks the order paid, records the payment and unlocks the course, then emails a receipt.
 * Razorpay: `paymentId` comes from Checkout (already signature-checked); without it (webhook) we look the payment up.
 * Cashfree: always re-fetches the order from Cashfree, whoever is asking.
 */
export async function fulfilOrder(orderId: string, paymentId?: string): Promise<FulfilResult> {
  const order = await getPaymentOrder(orderId);
  if (!order) return { ok: false, reason: "unknown-order" };
  if (order.status === "paid") return { ok: true, courseId: order.courseId, alreadyDone: true };

  const reference = await confirmedPaymentReference(order, paymentId);
  if (!reference) return { ok: false, reason: "not-paid" };

  // Flip the order under a lock so only one caller records the payment and sends emails.
  const won = await withLock(KEY, async () => {
    const all = await readAll();
    const o = all.find((x) => x.orderId === orderId);
    if (!o || o.status === "paid") return false;
    o.status = "paid";
    o.paymentId = reference;
    o.paidAt = new Date().toISOString();
    await setJson(KEY, all);
    return true;
  });
  if (!won) return { ok: true, courseId: order.courseId, alreadyDone: true };

  const paidAt = new Date().toISOString();
  const result = await recordOnlinePayment(
    order.userId,
    order.courseId,
    { status: "paid", amount: order.amount / 100, reference, paidAt, updatedAt: paidAt, method: providerOf(order), orderId },
    order.promo,
  );
  // The learner has paid the discounted fee, so the code's use is counted even if it closed in the meantime.
  if (order.promo && order.promoIsNew) await recordPromoUse(order.promo.code).catch(() => false);

  // Emails are best-effort: the payment is already recorded and the course unlocked.
  try {
    const [brand, course, user] = await Promise.all([emailBrand(), getCourse(order.courseId), findUserById(order.userId)]);
    if (brand && user) {
      const date = new Date(paidAt).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric" });
      // One email: the receipt, plus a "Start learning" button when the course is open.
      const unlocked = !!course && !!result?.user.assignedCourses.includes(course.id);
      await sendMail({
        to: user.email,
        ...paymentReceivedEmail(user.firstName, brand, { courseTitle: order.courseTitle, amount: formatINR(order.amount / 100), reference, date, orderId, taxNote: course?.platformFee === undefined ? "including GST" : `including ${formatINR(course.platformFee)} platform fee`, ...(unlocked ? { courseId: order.courseId } : {}) }),
      }).catch(() => {});
    }
  } catch (e) {
    console.error(`[${providerOf(order)}] receipt email failed`, e);
  }
  return { ok: true, courseId: order.courseId, alreadyDone: false };
}

/** Recent online payments, newest first (admin view). */
export async function listPaymentOrders() {
  return (await readAll()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
