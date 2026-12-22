import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { IconClock, IconLock } from "@/components/Icons";
import Logo from "@/components/Logo";
import { getCurrentUser } from "@/lib/dal";
import { fulfilOrder, getPaymentOrder, providerOf } from "@/lib/onlinePayments";

export const metadata: Metadata = { title: "Confirming your payment", robots: { index: false, follow: false } };

type P = PageProps<"/checkout/payment-return">;

/**
 * Where Cashfree sends the learner when checkout leaves the page (some phones and in-app browsers open a full
 * page instead of the pop-up). Cashfree appends ?order_id=…; we never trust it as proof of payment and re-check
 * the order with Cashfree before unlocking the course.
 */
async function Confirm({ searchParams }: { searchParams: P["searchParams"] }) {
  const sp = await searchParams;
  await connection();
  const orderId = typeof sp.order_id === "string" ? sp.order_id.slice(0, 60) : "";
  const [session, order] = await Promise.all([getCurrentUser(), orderId ? getPaymentOrder(orderId) : undefined]);

  if (session && order && order.userId === session.id && providerOf(order) === "cashfree") {
    const r = await fulfilOrder(order.orderId).catch((e) => {
      console.error("[cashfree] return-page confirmation failed", e);
      return null;
    });
    // ?purchased lets the course page record the purchase for ad measurement (it re-checks the order itself).
    if (r?.ok) redirect(`/courses/${r.courseId}?purchased=${encodeURIComponent(order.orderId)}`);
    return (
      <Message
        title="Your payment isn’t confirmed yet"
        text="If you completed the payment, the bank may still be confirming it — your course unlocks automatically as soon as it does, and we’ll email your receipt. If you closed the payment window, nothing was charged and you can try again."
        retry={`/checkout/${order.courseId}`}
      />
    );
  }
  return (
    <Message
      title="We’re checking your payment"
      text="If money was deducted, your course unlocks automatically within a few minutes and we’ll email your receipt. You can check the status any time in My Learning → Payments."
    />
  );
}

function Message({ title, text, retry }: { title: string; text: string; retry?: string }) {
  return (
    <div className="mx-auto max-w-lg rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-amber-50 text-amber-600 ring-1 ring-amber-200">
        <IconClock className="h-7 w-7" />
      </span>
      <h1 className="mt-5 font-display text-2xl font-bold text-navy-900">{title}</h1>
      <p className="mt-3 text-slate-600">{text}</p>
      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        <Link href="/my-learning/payments" className="btn-primary py-3">View my payments</Link>
        {retry ? <Link href={retry} className="btn-secondary py-3">Try again</Link> : <Link href="/my-learning" className="btn-secondary py-3">My learning</Link>}
      </div>
      <p className="mt-6 text-sm text-slate-500">
        Money deducted but course not open? <Link href="/support?topic=payment" className="font-semibold text-brand-ink hover:underline">Contact support</Link> — we’ll sort it out quickly.
      </p>
    </div>
  );
}

export default function PaymentReturnPage({ searchParams }: P) {
  return (
    <div className="flex min-h-screen flex-1 flex-col bg-slate-100">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Logo />
          <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 sm:text-sm">
            <IconLock className="h-4 w-4 text-emerald-600" /> Secure payment
          </span>
        </div>
      </header>
      <main className="flex-1 px-4 py-10 sm:px-6">
        <Suspense fallback={<p className="text-center text-slate-600">Confirming your payment…</p>}>
          <Confirm searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}
