import Link from "next/link";
import { connection } from "next/server";
import { audienceOf, formatINR, priceWithGst } from "@/lib/catalog";
import { getPublicCatalog } from "@/lib/catalogStore";
import { LANDING } from "@/lib/seo";
import { IconArrowRight } from "../Icons";

/**
 * "AI courses for teachers — at a glance": a short, factual answer to the search the page is built for, in the
 * plain sentences Google snippets and AI assistants quote. Counts, hours and fees come from the live catalog.
 */
export default async function TeacherAtAGlance() {
  await connection();
  const { courses } = await getPublicCatalog();
  const open = courses.filter((c) => audienceOf(c.category) === "teachers" && !c.launch);
  if (!open.length) return null;

  const paid = open.filter((c) => c.price > 0).map((c) => priceWithGst(c.price));
  const hours = open.map((c) => Math.round(c.hours));
  const [minH, maxH] = [Math.min(...hours), Math.max(...hours)];
  const fee = paid.length
    ? `Free to register. Course fees start at ${formatINR(Math.min(...paid))} including 18% GST, paid once — no subscription.`
    : "Free to register.";

  const facts: [string, string][] = [
    ["Who it is for", "School teachers in India, from pre-primary to Class 12, in CBSE, ICSE and state-board schools — including teachers who have never used AI and are not confident with computers."],
    ["What you learn", "How to use AI tools such as ChatGPT and Gemini to plan lessons, make worksheets and question papers, and give feedback faster — and how to use AI safely: check its mistakes and protect students’ data."],
    ["How it works", `Online and self-paced, in simple English, on any phone or computer. Lessons take 10–15 minutes; a course takes about ${minH === maxH ? minH : `${minH}–${maxH}`} hours in all.`],
    ["Fee", fee],
    ["Certificate", "Pass the online exam to get a certificate with a QR code and credential ID that any school can verify. It is a professional-development certificate, not a government qualification."],
  ];

  return (
    <section id="ai-courses-for-teachers" aria-labelledby="glance-title" className="scroll-mt-20 bg-slate-50 py-20 lg:py-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="text-center">
          <span className="eyebrow">At a glance</span>
          <h2 id="glance-title" className="section-title mt-4">{LANDING.teachers.heading}</h2>
          <p className="section-lede">
            NextGen Educator offers {open.length} online {open.length === 1 ? "course" : "courses"} that teach school teachers in India how to use AI in their everyday work, step by step, with a certificate at the end.
          </p>
        </div>
        <dl className="mt-10 divide-y divide-slate-200 overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200">
          {facts.map(([k, v]) => (
            <div key={k} className="grid gap-1 px-6 py-5 sm:grid-cols-[11rem_1fr] sm:gap-6">
              <dt className="font-semibold text-navy-900">{k}</dt>
              <dd className="text-slate-600">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <a href="#courses" className="btn-primary px-6 py-3">See the courses <IconArrowRight className="h-4 w-4 -rotate-90" /></a>
          <Link href="/find-my-course" className="btn-secondary px-6 py-3">Which course suits me?</Link>
        </div>
      </div>
    </section>
  );
}
