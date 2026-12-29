"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { checkPromoAction } from "@/app/courses/actions";
import { IconArrowRight, IconCheck, IconShield } from "@/components/Icons";
import PayOnline from "@/components/PayOnline";
import { BRAINMAP_COURSE_ID, BRAINMAP_TEST_PATH } from "@/lib/brainmap/config";
import { chargeOn, formatINR, totalPayable } from "@/lib/catalog";
import { discountedFee, type AppliedPromo } from "@/lib/enrollment";

export function FeeLines({ price, platformFee, promo }: { price: number; platformFee?: number; promo?: AppliedPromo | null }) {
  const fee = discountedFee(price, promo?.percent);
  const charge = chargeOn(fee, platformFee);
  return (
    <dl className="space-y-2">
      <div className="flex justify-between gap-4"><dt className="text-slate-600">Test fee</dt><dd className="font-semibold text-navy-900">{formatINR(price)}</dd></div>
      {promo && <div className="flex justify-between gap-4 text-emerald-700"><dt>Code {promo.code} ({promo.percent}% off)</dt><dd className="font-semibold">− {formatINR(price - fee)}</dd></div>}
      <div className="flex justify-between gap-4"><dt className="text-slate-600">{charge.label}</dt><dd className="font-semibold text-navy-900">{formatINR(charge.amount)}</dd></div>
      <div className="flex items-end justify-between gap-4 border-t border-dashed border-slate-300 pt-3">
        <dt className="font-semibold text-navy-900">Total to pay</dt>
        <dd className="font-display text-3xl leading-none font-bold text-navy-900">{formatINR(totalPayable(fee, platformFee))}</dd>
      </div>
    </dl>
  );
}

/** Pay ₹99 + ₹10 and start: no course wizard, no call. The server sets the amount again before the order is made. */
export default function PayBox({ price, platformFee, providerName, testMode, savedPromo }: { price: number; platformFee?: number; providerName: string; testMode: boolean; savedPromo?: AppliedPromo }) {
  const [paid, setPaid] = useState(false);
  const [promo, setPromo] = useState<AppliedPromo | null>(savedPromo ?? null);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [checking, startCheck] = useTransition();

  if (paid) {
    return (
      <div role="status" className="text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-100 text-emerald-700"><IconCheck className="h-7 w-7" /></span>
        <p className="mt-4 font-display text-2xl font-bold text-navy-900">You’re in!</p>
        <p className="mt-1 text-slate-600">Payment received. Start now, or come back when you have 25 quiet minutes.</p>
        <Link href={BRAINMAP_TEST_PATH} className="btn-primary mt-6 w-full py-3.5 text-base">Go to the test <IconArrowRight className="h-4 w-4" /></Link>
      </div>
    );
  }
  const apply = () =>
    startCheck(async () => {
      const r = await checkPromoAction(code, BRAINMAP_COURSE_ID);
      if (!r.ok) return setError(r.error);
      setPromo({ code: r.code, percent: r.percent });
      setError("");
      setCode("");
    });
  return (
    <div>
      <FeeLines price={price} platformFee={platformFee} promo={promo} />
      {promo ? (
        <button type="button" onClick={() => setPromo(null)} className="mt-2 min-h-10 text-sm font-semibold text-brand-ink hover:underline">Remove code</button>
      ) : (
        <details className="mt-3">
          <summary className="flex min-h-10 cursor-pointer items-center text-sm font-semibold text-brand-ink">Have a school or promo code?</summary>
          <div className="mt-1 flex gap-2">
            <input aria-label="Promo code" value={code} maxLength={20} autoComplete="off" onChange={(e) => { setCode(e.target.value.toUpperCase()); setError(""); }}
              onKeyDown={(e) => { if (e.key === "Enter" && code.trim()) apply(); }}
              className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2.5 font-semibold tracking-wider" />
            <button type="button" onClick={apply} disabled={!code.trim() || checking} className="btn-secondary">{checking ? "Checking…" : "Apply"}</button>
          </div>
          {error && <p role="alert" className="mt-1.5 text-sm text-red-700">{error}</p>}
        </details>
      )}
      {testMode && <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900 ring-1 ring-amber-200"><strong>Test mode:</strong> no real money is charged.</p>}
      <div className="mt-5">
        <PayOnline courseId={BRAINMAP_COURSE_ID} promoCode={promo?.code ?? ""} label={`Pay ${formatINR(totalPayable(discountedFee(price, promo?.percent), platformFee))}`} providerName={providerName} onPaid={() => setPaid(true)} onPromoError={() => setPromo(null)} />
      </div>
      <p className="mt-3 flex items-start justify-center gap-1.5 text-xs text-slate-500"><IconShield className="h-4 w-4 shrink-0" /> UPI, card or netbanking through {providerName}. Ask your parent before you pay.</p>
    </div>
  );
}
