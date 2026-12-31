import type { Metadata } from "next";
import Link from "next/link";
import { Baloo_2 } from "next/font/google";
import { connection } from "next/server";
import { Suspense } from "react";
import Footer from "@/components/Footer";
import { IconArrowRight, IconCheck, IconChevronDown, IconTimer } from "@/components/Icons";
import JsonLd from "@/components/JsonLd";
import SiteHeader from "@/components/SiteHeader";
import PayBox, { FeeLines } from "@/components/brainmap/PayBox";
import Robo from "@/components/brainmap/Robo";
import RoboTalk from "@/components/brainmap/RoboTalk";
import SampleQuestions from "@/components/brainmap/SampleQuestions";
import SkillsTable from "@/components/brainmap/SkillsTable";
import k from "@/components/brainmap/kids.module.css";
import { THINGS, type Thing } from "@/lib/brainmap/art";
import {
  BRAINMAP_CLOSED_TEXT, BRAINMAP_COURSE_ID, BRAINMAP_LAST_DAY, BRAINMAP_MINUTES, BRAINMAP_NAME, BRAINMAP_PATH, BRAINMAP_PLATFORM_FEE, BRAINMAP_PRICE, BRAINMAP_QUESTIONS, BRAINMAP_RANK_DAY, BRAINMAP_REPORT_PATH, BRAINMAP_TAGLINE, BRAINMAP_TEST_PATH, PARTS, SKILLS, SKILL_IDS, brainMapClosed, brainMapEligibility, ranksOut, type PartId,
} from "@/lib/brainmap/config";
import { PERCENTILE_FROM } from "@/lib/brainmap/report";
import { getAttempt, isOver } from "@/lib/brainmap/store";
import { launchLabel } from "@/lib/catalog";
import { getCourse } from "@/lib/catalogStore";
import { getCurrentUser } from "@/lib/dal";
import { activeProvider, onlinePaymentsTestMode, providerName } from "@/lib/paymentProvider";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbLd } from "@/lib/structuredData";
import { findUserById } from "@/lib/users";

export const metadata: Metadata = pageMetadata({
  title: "BrainMap AI: Brain-Strength & AI-Readiness Test (Up to Class 10)",
  description: "A fun online test for school students up to Class 10: 20 puzzle-style questions in 25 minutes. Find your Brain Style, your All India Rank in your class, a 2-page report card, a study plan using AI and a QR certificate. Open till 10 February 2027.",
  path: BRAINMAP_PATH,
  ownImage: true,
});

const kids = Baloo_2({ variable: "--font-kids", subsets: ["latin"] });

const REPORT = ["Your Brain Style", "5 skill bars", "3 study tips", "2 ready-to-use AI study prompts", "1 daily offline habit for parents"];

const FAQ: [string, string][] = [
  ["Is there anything to study first?", "No. There is no syllabus. The questions are puzzles and small real-life mysteries, so the best preparation is a good night’s sleep."],
  ["When can I take the test, and when do ranks come out?", `You can join and take the test on any day till ${BRAINMAP_LAST_DAY}. If you join, please take it by that date, because it closes at the end of the day. Your report card and certificate are ready as soon as you finish. All India Ranks come out on ${BRAINMAP_RANK_DAY}: log in on that day and open your report.`],
  ["Who can take it?", "School students up to Class 10. Accounts on this site start at Class 6. If you are under 18, your parent approves your account by email first."],
  ["What does All India Rank mean here?", `It is your rank among all the students of your class who have taken BrainMap AI on this site. More points rank higher, and if points are equal, the faster student does. Ranks come out on ${BRAINMAP_RANK_DAY}, after the test has closed, so that everyone is compared fairly. The top 10% see their exact rank. If fewer than ${PERCENTILE_FROM} students of your class take part, we show no percentile.`],
  ["Can I take it again?", "Each payment covers one attempt, so that ranks stay fair. If your internet or power fails, open the test again within the 25 minutes and carry on. Your answers are saved as you go."],
  ["Is this an IQ or medical test?", "No. It is a fun way to notice how you like to think and to pick up study ideas. It does not measure intelligence and it is not a medical or psychological assessment."],
  ["What do you do with my answers?", "We use them to make your report and rank. Only you and our team can see them. We don’t publish a list of ranks, and we show no ads on these pages."],
];

/** The card that knows where this visitor is: sign up, get approval, pay, take the test or open the report. */
async function JoinCard() {
  await connection();
  const [course, session] = await Promise.all([getCourse(BRAINMAP_COURSE_ID), getCurrentUser()]);
  const user = session ? await findUserById(session.id) : undefined;
  const go = (title: string, text: string, href: string, cta: string, extra?: React.ReactNode) => (
    <div>
      <p className="font-display text-2xl font-bold text-navy-900">{title}</p>
      <p className="mt-1.5 text-slate-600">{text}</p>
      {extra}
      <Link href={href} className="btn-primary mt-6 w-full py-3.5 text-base">{cta} <IconArrowRight className="h-4 w-4" /></Link>
    </div>
  );

  const closed = brainMapClosed();
  if (session && user) {
    const owns = session.isAdmin || session.assignedCourses.includes(BRAINMAP_COURSE_ID);
    if (owns) {
      const attempt = await getAttempt(session.id);
      if (attempt && isOver(attempt)) {
        return go("Your BrainMap is ready", ranksOut() ? "Ranks are out! Open your result, report card and certificate." : `Open your report card and certificate. Ranks come out on ${BRAINMAP_RANK_DAY}.`, BRAINMAP_REPORT_PATH, "Open my report",
          session.isAdmin ? <Link href={BRAINMAP_TEST_PATH} className="mt-3 inline-flex min-h-10 items-center text-sm font-semibold text-brand-ink hover:underline">Admin: preview the test again</Link> : undefined);
      }
      if (attempt) return go("Your test is running", "The clock is still ticking. Carry on from where you stopped.", BRAINMAP_TEST_PATH, "Carry on");
      if (closed && !session.isAdmin) return go("The test has closed", `${BRAINMAP_CLOSED_TEXT} If you paid but could not take it, please write to us.`, "/support", "Contact us");
      return go(`Hello, ${session.firstName}!`, `Your test is unlocked. Take it by ${BRAINMAP_LAST_DAY}. Pick a quiet time: you need 25 minutes and can take it once.`, BRAINMAP_TEST_PATH, session.isAdmin ? "Preview the test" : "Go to the test");
    }
  }
  if (!course || course.disabled || course.launch) {
    return (
      <div>
        <p className="font-display text-2xl font-bold text-navy-900">{course?.launch ? launchLabel(course.launch) : "Not open right now"}</p>
        <p className="mt-1.5 text-slate-600">BrainMap AI is not taking new students at the moment. Please check again soon.</p>
      </div>
    );
  }
  if (closed) {
    return (
      <div>
        <p className="font-display text-2xl font-bold text-navy-900">The test has closed</p>
        <p className="mt-1.5 text-slate-600">{BRAINMAP_CLOSED_TEXT} {ranksOut() ? "Ranks are out." : `Ranks come out on ${BRAINMAP_RANK_DAY}.`} If you took the test, log in to open your report.</p>
        <Link href={session ? "/students#school" : `/login?next=${encodeURIComponent(BRAINMAP_REPORT_PATH)}`} className="btn-secondary mt-6 w-full">{session ? "See courses for school students" : "Log in"}</Link>
      </div>
    );
  }
  const fees = <div className="mt-5"><FeeLines price={course.price} platformFee={course.platformFee} /></div>;
  if (!session || !user) {
    return (
      <>
        {go("Join BrainMap AI", `One payment, one attempt. Take the test by ${BRAINMAP_LAST_DAY}.`, `/register?as=school&next=${encodeURIComponent(`${BRAINMAP_PATH}#join`)}`, "Sign up as a school student", fees)}
        <Link href={`/login?next=${encodeURIComponent(`${BRAINMAP_PATH}#join`)}`} className="btn-secondary mt-3 w-full">I already have an account</Link>
      </>
    );
  }
  const eligible = brainMapEligibility(user);
  if (!eligible.ok) {
    return (
      <div>
        <p className="font-display text-2xl font-bold text-navy-900">For school students up to Class 10</p>
        <p className="mt-1.5 text-slate-600">{eligible.message}</p>
        <Link href={eligible.reason === "class" ? "/students#school" : "/courses"} className="btn-secondary mt-6 w-full">See courses for you</Link>
      </div>
    );
  }
  if (!session.profileComplete) return go("Waiting for your parent", "We emailed your parent a link to approve your account. You can join as soon as they say yes.", `/onboarding?next=${encodeURIComponent(`${BRAINMAP_PATH}#join`)}`, "Check approval", fees);
  const provider = activeProvider();
  if (!provider) return go("Join BrainMap AI", "Online payment is not available right now. Our team can help you join.", "/support?topic=payment", "Contact us", fees);
  return (
    <div>
      <p className="font-display text-2xl font-bold text-navy-900">Join BrainMap AI</p>
      <p className="mt-1.5 mb-5 text-slate-600">One payment, one attempt. The test unlocks as soon as you pay. Take it by {BRAINMAP_LAST_DAY}.</p>
      <PayBox price={course.price} platformFee={course.platformFee} providerName={providerName(provider)} testMode={onlinePaymentsTestMode()} savedPromo={user.promos?.[BRAINMAP_COURSE_ID]} />
    </div>
  );
}

/** Small drawings that float around the hero. */
function Floaty({ thing, className, delay = 0 }: { thing: Thing; className: string; delay?: number }) {
  return <svg viewBox="0 0 60 60" aria-hidden="true" className={`${k.bob} pointer-events-none absolute ${className}`} style={{ animationDelay: `${-delay}s` }} fill="none" strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: THINGS[thing] }} />;
}

const PART_COLOR: Record<PartId, string> = { 1: "#a8f0cf", 2: "#ffd43b", 3: "#ffa8cf" };
const partOf = (n: number): PartId => (n <= 7 ? 1 : n <= 15 ? 2 : 3);

/** The 20 questions as a board-game path that snakes back and forth. A picture only: the levels below say the same in words. */
function Board({ cols, className }: { cols: number; className: string }) {
  return (
    <div aria-hidden="true" className={className} style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
      {Array.from({ length: BRAINMAP_QUESTIONS }, (_, i) => {
        const row = Math.floor(i / cols);
        const col = row % 2 ? cols - (i % cols) : (i % cols) + 1;
        return (
          <span key={i} style={{ gridRow: row + 1, gridColumn: col, background: PART_COLOR[partOf(i + 1)] }}
            className="relative grid aspect-square place-items-center border-[3px] border-[#0f2a4a] text-2xl font-extrabold first:rounded-l-3xl last:rounded-l-3xl sm:text-3xl">
            {i + 1}
            {i === 0 && <span className="absolute -top-5 -left-2 -rotate-6 rounded-full border-[3px] border-[#0f2a4a] bg-white px-2.5 text-base">Start</span>}
            {i === BRAINMAP_QUESTIONS - 1 && <span className="absolute -bottom-5 -left-3 z-10 rotate-6 rounded-full border-[3px] border-[#0f2a4a] bg-white px-2.5 text-base">Finish</span>}
          </span>
        );
      })}
    </div>
  );
}

/** The report as a collector's card, with an example student. */
function StyleCard() {
  const bars = [71, 100, 63, 63, 88];
  return (
    <figure className={`${k.pop} bg-[#ede9fe] p-5`}>
      <figcaption className="flex items-center justify-between font-bold"><span>Your Brain Style</span><span className="rounded-full bg-white px-3 text-sm">Example</span></figcaption>
      <p className="mt-1 text-4xl leading-none font-extrabold text-[#6d28d9]">Visual Thinker</p>
      <ul className="mt-4 space-y-2 rounded-2xl bg-white p-4">
        {SKILL_IDS.map((id, i) => (
          <li key={id}>
            <p className="flex justify-between leading-tight font-semibold"><span>{SKILLS[id].name}</span><span className="tabular-nums">{bars[i]}%</span></p>
            <div className="mt-1 h-4 overflow-hidden rounded-full border-2 border-[#0f2a4a] bg-white"><div className="h-full" style={{ width: `${bars[i]}%`, background: SKILLS[id].color }} /></div>
          </li>
        ))}
      </ul>
    </figure>
  );
}

const MedalArt = () => (
  <svg viewBox="0 0 200 150" className="mx-auto h-36" aria-hidden="true" stroke="#0f2a4a" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
    <path d="M12 142 V96 H68 V142 z" fill="#9bdcff" /><path d="M132 142 V108 H188 V142 z" fill="#ffa8cf" /><path d="M68 142 V74 H132 V142 z" fill="#a8f0cf" />
    <path d="M78 4 L94 34 M122 4 L106 34" stroke="#6d28d9" strokeWidth="13" /><circle cx="100" cy="48" r="23" fill="#ffd43b" /><path d="M100 35 l4 9 l10 1 l-7 6 l2 10 l-9 -5 l-9 5 l2 -10 l-7 -6 l10 -1 z" fill="#fff" strokeWidth="2.5" />
    <path d="M100 96 v26 M93 101 l7 -5" fill="none" strokeWidth="6" />
  </svg>
);
const CertificateArt = () => (
  <svg viewBox="0 0 200 150" className="mx-auto h-36" aria-hidden="true" stroke="#0f2a4a" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
    <rect x="8" y="10" width="184" height="124" rx="10" fill="#fff" /><rect x="18" y="20" width="164" height="104" rx="5" fill="none" stroke="#ffd43b" />
    <path d="M62 40 H138" stroke="#6d28d9" strokeWidth="8" /><path d="M48 60 H152 M66 74 H134" stroke="#94a3b8" />
    <path d="M40 104 l-6 26 l12 -7 l12 7 l-6 -26" fill="#ff7a45" /><circle cx="46" cy="98" r="15" fill="#ffd43b" />
    <g strokeWidth="0" fill="#0f2a4a"><path d="M138 86 h12 v12 h-12 z M158 86 h12 v12 h-12 z M138 106 h12 v12 h-12 z M155 103 h6 v6 h-6 z M164 110 h6 v8 h-6 z" /></g>
  </svg>
);

const h2 = "text-4xl leading-[1.05] font-extrabold tracking-tight text-balance sm:text-5xl lg:text-6xl";
const lede = "mt-3 max-w-2xl text-xl leading-snug font-medium";
const wrap = "mx-auto max-w-6xl px-4 sm:px-6";
const Drip = ({ from }: { from: string }) => <div aria-hidden="true" className={k.drip} style={{ "--from": from } as React.CSSProperties} />;

export default function BrainMapPage() {
  return (
    <>
      <SiteHeader />
      <main className={`${kids.variable} ${k.world} flex-1`}>
        <JsonLd data={[
          breadcrumbLd([{ name: "Home", path: "/" }, { name: "AI courses for students", path: "/students" }, { name: BRAINMAP_NAME, path: BRAINMAP_PATH }]),
          { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
        ]} />

        <section className="bg-[var(--sun)]">
          <div className={`${wrap} grid gap-x-6 pt-8 pb-10 lg:grid-cols-[1.25fr_1fr] lg:grid-rows-[1fr_auto_auto_1fr] lg:pt-12`}>
            <h1 className="lg:row-start-2">
              <span className="block text-[clamp(2.7rem,14.5vw,6.25rem)] leading-none font-extrabold tracking-tight whitespace-nowrap">BrainMap <span className="inline-block -rotate-6 rounded-[0.22em] border-4 border-[#0f2a4a] bg-[#6d28d9] px-[0.16em] pt-[0.12em] leading-[0.9] text-white">AI</span></span>
              <span className="mt-3 block max-w-xl text-2xl leading-tight font-bold text-balance sm:text-3xl">{BRAINMAP_TAGLINE.split(/(AI-Readiness)/).map((t) => (t === "AI-Readiness" ? <span key={t} className="whitespace-nowrap">{t}</span> : t))}</span>
            </h1>
            <div className="relative mt-3 self-center lg:col-start-2 lg:row-span-4 lg:row-start-1 lg:mt-0">
              <Floaty thing="cup" className="top-32 left-2 h-14 w-14 -rotate-12 sm:left-[18%] lg:-left-2 lg:h-20 lg:w-20" />
              <Floaty thing="book" className="top-24 right-1 h-14 w-14 rotate-12 sm:right-[18%] lg:right-0 lg:h-20 lg:w-20" delay={1.3} />
              <Floaty thing="leaf" className="bottom-4 left-4 h-12 w-12 -rotate-12 sm:left-[20%] lg:bottom-14 lg:left-0 lg:h-16 lg:w-16" delay={2.1} />
              <Floaty thing="ball" className="right-4 bottom-4 h-12 w-12 sm:right-[20%] lg:right-2 lg:bottom-14 lg:h-16 lg:w-16" delay={3} />
              <RoboTalk />
            </div>
            <div className="lg:row-start-3">
              <p className="mt-5 max-w-xl text-xl leading-snug font-medium lg:mt-4">Find out how your brain thinks best. See your All India Rank. Get a simple study plan using AI. No syllabus, nothing to learn by heart!</p>
              <div className="mt-6 flex flex-col gap-4 sm:flex-row">
                <a href="#samples" className={`${k.toy} bg-[#d6156b] px-7 text-white`}>Try a puzzle now <IconArrowRight className="h-5 w-5" /></a>
                <a href="#join" className={`${k.toy} bg-white px-7`}>Take the test for ₹{BRAINMAP_PRICE}</a>
              </div>
              <p className="mt-5 text-lg leading-snug font-semibold">₹{BRAINMAP_PRICE} + ₹{BRAINMAP_PLATFORM_FEE} platform fee. No other charges.</p>
              <dl className="mt-6 grid max-w-xl grid-cols-2 gap-3 sm:gap-4">
                {[["Test open till", BRAINMAP_LAST_DAY, "bg-white"], ["Ranks come out on", BRAINMAP_RANK_DAY, "bg-[var(--mint)]"]].map(([t, d, bg]) => (
                  <div key={t} className={`rounded-2xl border-[3px] border-[#0f2a4a] px-4 py-2.5 ${bg}`}><dt className="font-semibold">{t}</dt><dd className="text-xl leading-tight font-extrabold sm:text-2xl">{d}</dd></div>
                ))}
              </dl>
            </div>
          </div>
        </section>
        <div className="bg-[var(--cream)]"><Drip from="var(--sun)" /></div>

        <section id="samples" className={`${k.dots} scroll-mt-20 bg-[var(--cream)] pt-10 pb-16 lg:pt-14 lg:pb-24`}>
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <h2 className={h2}>See a sample question</h2>
            <p className={`${lede} mb-10`}>Three puzzles, free to try. Parents and teachers, you can play too!</p>
            <SampleQuestions />
          </div>
        </section>

        <section className="bg-[var(--sky)]">
          <div className="bg-[var(--sky)]"><Drip from="var(--cream)" /></div>
          <div className={`${wrap} pt-10 pb-16 lg:pb-24`}>
            <h2 className={h2}>{BRAINMAP_QUESTIONS} questions. {BRAINMAP_MINUTES} minutes. 3 levels.</h2>
            <p className={lede}>It starts tricky and gets tougher. How far can your brain go?</p>
            <Board cols={5} className="mx-auto mt-12 grid max-w-md sm:hidden" />
            <Board cols={10} className="mt-12 hidden sm:grid" />
            <ol className="mt-14 grid gap-6 md:grid-cols-3">
              {([1, 2, 3] as PartId[]).map((p) => (
                <li key={p} className={`${k.pop} flex flex-col p-6`} style={{ background: PART_COLOR[p] }}>
                  <p className="flex items-center justify-between gap-3 font-bold"><span className="rounded-full bg-[#0f2a4a] px-3 text-white">Level {p}: {PARTS[p].level}</span><span>{PARTS[p].range}</span></p>
                  <h3 className="mt-3 text-3xl font-extrabold">{PARTS[p].title}</h3>
                  <p className="mt-1 flex-1 text-lg leading-snug font-medium">{PARTS[p].text}</p>
                  <p className="mt-4 text-lg font-extrabold">{PARTS[p].points} {PARTS[p].points === 1 ? "point" : "points"} for each right answer</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="bg-white">
          <Drip from="var(--sky)" />
          <div className={`${wrap} pt-10 pb-16 lg:pb-24`}>
            <h2 className={h2}>5 brain powers. Which is yours?</h2>
            <p className={`${lede} mb-10`}>Every question uses one of these skills. It feels like a mini game or a real-life mystery.</p>
            <SkillsTable />
          </div>
        </section>

        <section className="bg-[var(--pink)]">
          <Drip from="#fff" />
          <div className={`${wrap} pt-10 pb-20 lg:pb-28`}>
            <h2 className={h2}>What every student gets</h2>
            <p className={lede}>Your report card and certificate are ready as soon as you finish. Ranks come out on {BRAINMAP_RANK_DAY}.</p>
            <div className="mt-12 grid items-start gap-10 md:grid-cols-2 lg:grid-cols-[1fr_1.25fr_1fr] lg:gap-7">
              <div className={`${k.pop} bg-white p-6 lg:mt-10 lg:-rotate-2`}>
                <MedalArt />
                <h3 className="mt-4 text-2xl leading-tight font-extrabold">All India Rank &amp; Percentile</h3>
                <p className="mt-2 text-lg leading-snug font-medium">Out on {BRAINMAP_RANK_DAY}. You are ranked only with your own class. The top 10% see their exact rank. Everyone else gets a strength badge.</p>
              </div>
              <div className="md:row-span-2 lg:row-span-1">
                <StyleCard />
                <h3 className="mt-7 text-2xl leading-tight font-extrabold">2-page personal report card</h3>
                <ul className="mt-2 space-y-1 text-lg leading-snug font-medium">{REPORT.map((x) => <li key={x} className="flex gap-2.5"><IconCheck className="mt-1 h-5 w-5 shrink-0" /> {x}</li>)}</ul>
              </div>
              <div className={`${k.pop} bg-white p-6 lg:mt-10 lg:rotate-2`}>
                <CertificateArt />
                <h3 className="mt-4 text-2xl leading-tight font-extrabold">Certificate with QR code</h3>
                <p className="mt-2 text-lg leading-snug font-medium">With your name, class and school. Print it for your wall, or share it on WhatsApp.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-[var(--grape)] text-white">
          <Drip from="var(--pink)" />
          <div className={`${wrap} grid items-center gap-10 pt-10 pb-20 lg:grid-cols-[1fr_1fr] lg:pb-28`}>
            <div>
              <h2 className={h2}>Ready to meet your brain?</h2>
              <p className={lede}>Pick a quiet place, take a deep breath and have fun. Parents, please help with the payment.</p>
              <p className="mt-6 flex items-center gap-2 text-lg font-semibold"><IconTimer className="h-6 w-6" /> Works on a phone, tablet or computer</p>
            </div>
            <div className="relative pt-36">
              <div aria-hidden="true" className="absolute top-0 left-1/2 h-40 w-56 -translate-x-1/2 overflow-hidden"><Robo className="w-56" /></div>
              <div id="join" className={`${k.pop} ${k.join} relative scroll-mt-60 bg-white p-6 text-lg text-[#0f2a4a] sm:p-8`}>
                <Suspense fallback={<div className="h-72 animate-pulse rounded-xl bg-slate-100" />}>
                  <JoinCard />
                </Suspense>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-[var(--cream)]">
          <Drip from="var(--grape)" />
          <div className="mx-auto max-w-3xl px-4 pt-10 pb-20 sm:px-6">
            <h2 className={h2}>Questions from parents and students</h2>
            <div className="mt-10 space-y-5">
              {FAQ.map(([q, a]) => (
                <details key={q} className={`group ${k.pop} overflow-hidden bg-white`}>
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-xl leading-tight font-bold sm:px-6 [&::-webkit-details-marker]:hidden">
                    {q}
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-[3px] border-[#0f2a4a] bg-[var(--sun)]"><IconChevronDown className="h-5 w-5 transition-transform group-open:rotate-180" /></span>
                  </summary>
                  <p className="px-5 pb-5 text-lg leading-snug font-medium sm:px-6">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
