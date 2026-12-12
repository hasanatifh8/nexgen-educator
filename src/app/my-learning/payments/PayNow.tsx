"use client";

import { useRouter } from "next/navigation";
import PayOnline from "@/components/PayOnline";

/** “Pay now” for a pending course fee; refreshes the page once the payment is confirmed. */
export default function PayNow({ courseId, promoCode, label, providerName }: { courseId: string; promoCode?: string; label: string; providerName: string }) {
  const router = useRouter();
  return (
    <PayOnline
      courseId={courseId}
      promoCode={promoCode}
      label={label}
      providerName={providerName}
      className="btn-primary w-full px-4 py-2 text-sm"
      onPaid={() => router.refresh()}
    />
  );
}
