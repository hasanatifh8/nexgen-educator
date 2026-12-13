import Link from "next/link";
import { formatINR } from "@/lib/catalog";
import type { ProductCardData } from "@/lib/productCard";
import { IconArrowRight, IconBadge, IconBook, IconCheck, IconClock, IconSparkles } from "./Icons";

const launchLabel = (on?: string) =>
  on ? `Starts ${new Date(`${on}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}` : "Starting soon";

/** A course shown like a product: coloured cover, key numbers, a clear price and one button. */
export default function CourseProductCard({ c }: { c: ProductCardData }) {
  const stats = [
    ...(c.lessons ? [{ Icon: IconBook, value: c.lessons, label: "lessons" }] : []),
    { Icon: IconClock, value: c.hours, label: c.hours === 1 ? "hour" : "hours" },
    ...(c.questions ? [{ Icon: IconCheck, value: c.questions, label: "MCQ exam" }] : []),
  ];
  return (
    <Link
      href={`/courses/${c.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-200 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-300/50 hover:ring-slate-300"
    >
      <div className={`relative overflow-hidden bg-gradient-to-br p-5 text-white ${c.cover}`}>
        <div className="bg-grid absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="absolute -right-10 -bottom-14 h-44 w-44 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-110" aria-hidden="true" />
        <IconSparkles className="absolute top-5 right-5 h-16 w-16 text-white/25 transition-transform duration-500 group-hover:rotate-12" aria-hidden="true" />
        <div className="relative flex flex-wrap items-center gap-2 pr-16 text-xs font-semibold">
          {c.grade && <span className="rounded-full bg-white px-2.5 py-1 text-navy-900 shadow-sm">{c.grade}</span>}
          <span className="rounded-full bg-white/15 px-2.5 py-1 ring-1 ring-white/30 backdrop-blur">{c.level}</span>
          {c.launch && <span className="rounded-full bg-amber-300 px-2.5 py-1 text-amber-950">{launchLabel(c.launch.on)}</span>}
        </div>
        {c.certificate && (
          <div className="relative mt-10 flex items-center gap-2.5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/15 ring-1 ring-white/30 backdrop-blur"><IconBadge className="h-5 w-5" /></span>
            <span className="min-w-0 leading-tight">
              <span className="block text-[11px] font-semibold tracking-[0.14em] text-white/75 uppercase">Certificate</span>
              <span className="line-clamp-2 block font-display font-semibold">{c.certificate}</span>
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-6">
        <p className="line-clamp-3 font-display text-xl leading-snug font-bold text-navy-900 group-hover:text-brand-ink">{c.name}</p>
        <p className="mt-2 mb-5 line-clamp-3 text-sm leading-relaxed text-slate-600">{c.blurb}</p>
        <dl className={`mt-auto grid divide-x divide-slate-200 rounded-2xl bg-slate-50 py-3 text-center ring-1 ring-slate-100 ${stats.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
          {stats.map(({ Icon, value, label }) => (
            <div key={label} className="flex flex-col-reverse px-2">
              <dt className="mt-1.5 text-xs text-slate-500">{label}</dt>
              <dd className="flex items-center justify-center gap-1.5 font-display text-lg leading-none font-bold text-navy-900"><Icon className="h-4 w-4 text-brand-ink" />{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-slate-100 bg-slate-50/70 px-6 py-4">
        {c.price === 0 ? (
          <span className="font-display text-2xl font-bold text-emerald-700">Free</span>
        ) : (
          <span className="leading-none">
            <span className="font-display text-3xl font-bold tracking-tight text-navy-900">{formatINR(c.price)}</span>
            <span className="ml-1 text-sm font-medium text-slate-500">+ GST</span>
          </span>
        )}
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition group-hover:bg-accent-strong">
          View course <IconArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
