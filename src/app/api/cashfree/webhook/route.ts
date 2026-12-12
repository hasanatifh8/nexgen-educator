import { verifyWebhookSignature } from "@/lib/cashfree";
import { fulfilOrder, getPaymentOrder, providerOf } from "@/lib/onlinePayments";

/**
 * Cashfree webhook (Merchant Dashboard → Developers → Webhooks → https://<site>/api/cashfree/webhook, version 2025-01-01,
 * event PAYMENT_SUCCESS_WEBHOOK). Orders created from an https site also carry this URL as their notify_url.
 * A safety net for learners who close the tab before checkout reports back: the course still unlocks.
 * We take only the order id from the event and re-check the order with Cashfree's API before fulfilling.
 */
export async function POST(req: Request) {
  const raw = await req.text(); // the signature covers the raw body, byte for byte
  if (!verifyWebhookSignature(raw, req.headers.get("x-webhook-timestamp"), req.headers.get("x-webhook-signature"))) {
    return new Response("Invalid signature", { status: 400 });
  }

  let event: { type?: string; data?: { order?: { order_id?: string }; payment?: { payment_status?: string } } };
  try {
    event = JSON.parse(raw);
  } catch {
    return new Response("Bad JSON", { status: 400 });
  }
  // Failed and dropped payments need no action: the learner can simply try again.
  if (event.type !== "PAYMENT_SUCCESS_WEBHOOK" || event.data?.payment?.payment_status !== "SUCCESS") return Response.json({ ignored: event.type ?? null });

  const orderId = event.data?.order?.order_id;
  if (!orderId) return Response.json({ ignored: "no order id" });
  const order = await getPaymentOrder(orderId);
  // Unknown orders (e.g. from another site on the same Cashfree account) are acknowledged so Cashfree stops retrying.
  if (!order || providerOf(order) !== "cashfree") return Response.json({ ok: false, reason: "unknown-order" });
  try {
    const r = await fulfilOrder(orderId);
    return Response.json({ ok: r.ok, ...(r.ok ? { alreadyDone: r.alreadyDone } : { reason: r.reason }) });
  } catch (e) {
    console.error("[cashfree] webhook fulfilment failed", e);
    return new Response("Temporary error", { status: 500 }); // Cashfree retries
  }
}
