import Link from "next/link";
import { connection } from "next/server";
import { publishedReviews } from "@/lib/reviews";
import { IconBadge, IconStar } from "../Icons";

/**
 * Reviews from real learners: each one is tied to a certificate they earned and was approved by an
 * admin before it appears. Renders nothing until at least one review is published.
 */
export default async function LearnerReviews() {
  await connection();
  const reviews = await publishedReviews(6);
  if (!reviews.length) return null;

  return (
    <section id="reviews" aria-labelledby="reviews-title" className="bg-white py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow"><IconStar className="h-3.5 w-3.5" /> Learner reviews</span>
          <h2 id="reviews-title" className="section-title mt-4">What our learners say</h2>
          <p className="section-lede">Every review comes from someone who finished a course and passed the exam. Tap “Verified learner” to check their certificate.</p>
        </div>

        <ul className="mt-14 flex flex-wrap justify-center gap-6">
          {reviews.map((r) => (
            <li key={r.id} className="w-full md:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)]">
              <figure className="card flex h-full flex-col p-6">
                <span className="flex items-center gap-0.5" role="img" aria-label={`Rated ${r.rating} out of 5`}>
                  {[1, 2, 3, 4, 5].map((i) => <IconStar key={i} className={`h-5 w-5 ${i <= r.rating ? "fill-amber-400 text-amber-500" : "text-slate-300"}`} />)}
                </span>
                <blockquote className="mt-4 flex-1 whitespace-pre-line text-slate-700">“{r.text}”</blockquote>
                <figcaption className="mt-6 flex items-center gap-3 border-t border-slate-100 pt-5">
                  {r.photo ? (
                    // eslint-disable-next-line @next/next/no-img-element -- served by our own route, already square and small
                    <img src={`/reviews/${r.id}/photo?v=${encodeURIComponent(r.updatedAt)}`} alt="" width={48} height={48} loading="lazy" className="h-12 w-12 shrink-0 rounded-full object-cover ring-2 ring-white shadow" />
                  ) : (
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-sky-50 font-display text-lg font-bold text-brand-ink ring-1 ring-sky-100" aria-hidden="true">{r.displayName[0]}</span>
                  )}
                  <span className="min-w-0">
                    <span className="block font-semibold text-navy-900">{r.displayName}</span>
                    <span className="block text-sm text-slate-600">{r.roleLine}{r.place ? `, ${r.place}` : ""}</span>
                  </span>
                </figcaption>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-slate-600">{r.programTitle}</span>
                  <Link href={`/verify/${r.credentialId}`} className="inline-flex min-h-11 items-center gap-1 font-semibold text-emerald-700 hover:underline">
                    <IconBadge className="h-4 w-4" /> Verified learner
                  </Link>
                </div>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
