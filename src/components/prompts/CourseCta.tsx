import Link from "next/link";
import { connection } from "next/server";
import { IconArrowRight, IconBadge } from "@/components/Icons";
import { priceShort } from "@/lib/catalog";
import { getPublicCatalog } from "@/lib/catalogStore";

/** “Want more?” cards for the courses that go deeper than a free prompt page. Only courses on offer are shown. */
export default async function CourseCta({ courseIds, heading }: { courseIds: string[]; heading: string }) {
  await connection();
  const { courses } = await getPublicCatalog();
  const picks = courseIds.map((id) => courses.find((c) => c.id === id && !c.launch)).filter((c) => !!c);
  if (!picks.length) return null;
  return (
    <section className="rounded-3xl bg-navy-900 p-6 text-white sm:p-10">
      <p className="text-xs font-bold tracking-wider text-sky-300 uppercase">Go further</p>
      <h2 className="mt-1 font-display text-2xl font-bold text-balance sm:text-3xl">{heading}</h2>
      <p className="mt-2 max-w-2xl text-slate-300">
        Short lessons in simple English, a printable prompt library to keep, and a certificate with a QR code anyone can verify.
      </p>
      <ul className="mt-6 grid gap-4 md:grid-cols-2">
        {picks.map((c) => (
          <li key={c.id}>
            <Link href={`/courses/${c.id}`} className="flex h-full flex-col rounded-2xl bg-white p-5 text-navy-900 ring-1 ring-white/10 transition hover:-translate-y-0.5 hover:shadow-lg">
              <span className="flex items-center gap-2 text-xs font-semibold text-brand-ink"><IconBadge className="h-4 w-4" /> {c.hours} hours · {priceShort(c.price)}</span>
              <span className="mt-2 font-display text-lg leading-snug font-bold">{c.title}</span>
              <span className="mt-2 flex-1 text-sm text-slate-600">{c.blurb}</span>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-ink">See the course <IconArrowRight className="h-4 w-4" /></span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
