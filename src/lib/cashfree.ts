import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Cashfree Payment Gateway, server side, over its REST API (https://www.cashfree.com/docs/api-reference/payments/latest/overview).
 * The secret key never reaches the browser: the browser only gets an order's short-lived payment_session_id.
 *
 *   CASHFREE_APP_ID       App ID from Merchant Dashboard → Developers → API Keys
 *   CASHFREE_SECRET_KEY   the matching secret key (also signs webhooks)
 *   CASHFREE_ENV          "sandbox" (test money) or "production"; anything else is treated as sandbox
 */
const APP_ID = process.env.CASHFREE_APP_ID ?? "";
const SECRET = process.env.CASHFREE_SECRET_KEY ?? "";
const PRODUCTION = process.env.CASHFREE_ENV === "production";
const API = PRODUCTION ? "https://api.cashfree.com/pg" : "https://sandbox.cashfree.com/pg";
const API_VERSION = "2026-01-01";

export const cashfreeEnabled = () => APP_ID.length > 0 && SECRET.length > 0;
export const cashfreeTestMode = () => !PRODUCTION;
/** The mode the browser SDK must use; it has to match the keys the server uses. */
export const cashfreeMode = (): "sandbox" | "production" => (PRODUCTION ? "production" : "sandbox");

async function api<T>(path: string, init?: { method?: "GET" | "POST"; body?: unknown }): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    method: init?.method ?? "GET",
    headers: {
      "x-client-id": APP_ID,
      "x-client-secret": SECRET,
      "x-api-version": API_VERSION,
      Accept: "application/json",
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
    },
    body: init?.body ? JSON.stringify(init.body) : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  const data = (await res.json().catch(() => ({}))) as T & { message?: string; code?: string };
  if (!res.ok) throw new Error(`Cashfree ${path}: ${res.status} ${data.code ?? ""} ${data.message ?? ""}`.trim());
  return data;
}

export type CashfreeOrder = {
  cf_order_id: string;
  order_id: string;
  /** Rupees, as a decimal (not paise). */
  order_amount: number;
  order_currency: string;
  order_status: "ACTIVE" | "PAID" | "EXPIRED" | "TERMINATED" | "TERMINATION_REQUESTED";
  payment_session_id?: string;
};

export type CashfreePayment = {
  cf_payment_id: string | number;
  order_id: string;
  payment_amount: number;
  payment_currency: string;
  payment_status: "SUCCESS" | "FAILED" | "PENDING" | "NOT_ATTEMPTED" | "USER_DROPPED" | "VOID" | "CANCELLED" | "FLAGGED";
  payment_group?: string;
};

/**
 * `orderId` is ours (letters, digits, `_` and `-`, at most 45 characters). `amount` is in RUPEES.
 * Cashfree requires a customer id and a 10-digit phone number.
 */
export const createOrder = (o: {
  orderId: string;
  amount: number;
  customer: { id: string; name: string; email: string; phone: string };
  note: string;
  returnUrl?: string;
  notifyUrl?: string;
  tags?: Record<string, string>;
}) =>
  api<CashfreeOrder>("/orders", {
    method: "POST",
    body: {
      order_id: o.orderId,
      order_amount: o.amount,
      order_currency: "INR",
      customer_details: {
        customer_id: o.customer.id.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 50) || "learner",
        customer_name: o.customer.name.slice(0, 100),
        customer_email: o.customer.email,
        customer_phone: o.customer.phone,
      },
      order_note: o.note.slice(0, 200),
      ...(o.returnUrl || o.notifyUrl ? { order_meta: { ...(o.returnUrl ? { return_url: o.returnUrl } : {}), ...(o.notifyUrl ? { notify_url: o.notifyUrl } : {}) } } : {}),
      ...(o.tags ? { order_tags: o.tags } : {}),
    },
  });

export const fetchOrder = (orderId: string) => api<CashfreeOrder>(`/orders/${encodeURIComponent(orderId)}`);

export const fetchOrderPayments = (orderId: string) => api<CashfreePayment[]>(`/orders/${encodeURIComponent(orderId)}/payments`);

/**
 * Webhook signature: Base64(HMAC-SHA256(x-webhook-timestamp + raw body, secret key)), sent as x-webhook-signature.
 * Must be checked against the raw body, byte for byte: re-serialised JSON can change `170.00` to `170`.
 */
export function verifyWebhookSignature(rawBody: string, timestamp: string | null, signature: string | null) {
  if (!SECRET || !timestamp || !signature) return false;
  const expected = Buffer.from(createHmac("sha256", SECRET).update(timestamp + rawBody).digest("base64"), "utf8");
  const given = Buffer.from(signature, "utf8");
  return expected.length === given.length && timingSafeEqual(expected, given);
}
