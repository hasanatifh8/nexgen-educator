import Link from "next/link";
import { connection } from "next/server";
import { IconArrowRight, IconSparkles } from "@/components/Icons";
import { BRAINMAP_COURSE_ID, BRAINMAP_LAST_DAY, BRAINMAP_PATH, brainMapClosed } from "@/lib/brainmap/config";
import { priceShort } from "@/lib/catalog";
import { getCourse } from "@/lib/catalogStore";

/** A one-line invitation to BrainMap AI for other pages. Disappears after the last day, or if an admin switches the test off. */
export default async function BrainMapPromo({ className = "" }: { className?: string }) {
  await connection();
  const c = await getCourse(BRAINMAP_COURSE_ID);
  if (!c || c.disabled || brainMapClosed()) return null;
  return (
    <Link href={BRAINMAP_PATH} className={`group flex flex-col gap-4 rounded-2xl bg-gradient-to-br from-navy-900 to-violet-900 p-6 text-white transition hover:shadow-xl sm:flex-row sm:items-center sm:p-7 ${className}`}>
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-white/10 text-amber-300 ring-1 ring-white/20"><IconSparkles className="h-6 w-6" /></span>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-xl font-bold">BrainMap AI: how does your brain think best?</span>
        <span className="mt-1 block text-slate-200">20 fun questions in 25 minutes, up to Class 10. Get your Brain Style, class rank, report card and certificate. Open till {BRAINMAP_LAST_DAY}.</span>
      </span>
      <span className="flex shrink-0 items-center gap-4">
        <span className="text-sm font-semibold text-violet-100">{priceShort(c.price, c.platformFee)}</span>
        <span className="btn bg-white text-navy-900">See the test <IconArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" /></span>
      </span>
    </Link>
  );
}
