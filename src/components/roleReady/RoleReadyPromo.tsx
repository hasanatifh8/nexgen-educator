import Link from "next/link";
import { connection } from "next/server";
import { IconArrowRight, IconCode, IconInfo, IconLink, IconShield, IconSignal, IconSparkles, IconTarget, IconTimer, IconUsers } from "@/components/Icons";
import { launchLabel, priceShort } from "@/lib/catalog";
import { getPublicCatalog } from "@/lib/catalogStore";
import { INTERVIEWER, TRACKS_PATH } from "@/lib/roleTracks";

/** An icon per role; a new track falls back to the target mark. */
const ROLE_ICON: Record<string, typeof IconTarget> = {
  "role-ready-software-engineer": IconCode,
  "role-ready-data-analyst": IconSignal,
  "role-ready-ai-engineer": IconSparkles,
  "role-ready-soc-analyst": IconShield,
  "role-ready-agentic-ai": IconLink,
};

const POINTS = [
  { icon: IconUsers, text: `A live 1:1 mock interview with ${INTERVIEWER.short}` },
  { icon: IconTarget, text: "Lessons on exactly what the role’s tests and interviews ask" },
  { icon: IconTimer, text: "Two timed mock exams in the IT-company format" },
];

const FOOTNOTE = {
  careers:
    "Role-Ready Tracks is a paid course and is separate from hiring at NextGen Educator. You never need to buy it to apply for a job or internship here, and it has no effect on your application. It helps you prepare for interviews; it is not a job offer or a placement guarantee.",
  home: "Role-Ready Tracks help you prepare for IT interviews. They are not a job offer or a placement guarantee, and NextGen Educator is not affiliated with any employer.",
} as const;

/**
 * Banner for Role-Ready Tracks on the home and careers pages. On the careers page it says plainly that the course
 * is separate from our own hiring: that page promises we never ask candidates for money, and a paid course next to
 * job ads must never look like a fee to apply.
 */
export default async function RoleReadyPromo({ variant }: { variant: keyof typeof FOOTNOTE }) {
  await connection();
  const { programs, courses } = await getPublicCatalog();
  const tracks = programs.flatMap((p) => {
    const c = p.track && courses.find((x) => x.programId === p.id);
    return c ? [{ role: p.track!.role, course: c, Icon: ROLE_ICON[p.id] ?? IconTarget }] : [];
  });
  if (!tracks.length) return null;

  return (
    <section aria-labelledby="role-ready-promo" className="py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 text-white shadow-2xl shadow-navy-900/20">
          <div className="bg-grid absolute inset-0 opacity-60" aria-hidden="true" />
          <div className="absolute -top-24 -right-16 h-72 w-72 rounded-full bg-accent/30 blur-3xl" aria-hidden="true" />
          <div className="absolute -bottom-28 -left-10 h-72 w-72 rounded-full bg-brand/20 blur-3xl" aria-hidden="true" />

          <div className="relative grid gap-10 p-7 sm:p-10 lg:grid-cols-[1.15fr_1fr] lg:gap-14 lg:p-14">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-orange-200">
                <IconTarget className="h-4 w-4 text-accent" /> New · Role-Ready Tracks for IT jobs
              </span>
              <h2 id="role-ready-promo" className="mt-5 font-display text-3xl leading-tight font-extrabold tracking-tight text-balance sm:text-4xl">
                Preparing for IT job interviews? <span className="text-accent">Practise with a senior industry expert.</span>
              </h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Learn exactly what your target role is tested on, take two mock exams, then face a live 1:1 mock interview led by {INTERVIEWER.who}. You get a written scorecard and an honest view of what to fix.
              </p>
              <ul className="mt-6 space-y-3">
                {POINTS.map(({ icon: Icon, text }) => (
                  <li key={text} className="flex items-center gap-3 text-sm text-slate-200">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white/10 text-accent ring-1 ring-white/10"><Icon className="h-4 w-4" /></span>
                    {text}
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href={TRACKS_PATH} className="btn-primary px-7 py-3.5 text-base">
                  Explore Role-Ready Tracks <IconArrowRight className="h-4 w-4" />
                </Link>
                <Link href={`${TRACKS_PATH}#interview`} className="btn-ghost-dark px-7 py-3.5 text-base">How the interview works</Link>
              </div>
            </div>

            <div className="flex flex-col justify-center gap-3">
              <p className="text-xs font-bold tracking-[0.16em] text-slate-400 uppercase">Choose your role</p>
              {tracks.map(({ role, course, Icon }) => (
                <Link
                  key={course.id}
                  href={`/courses/${course.id}`}
                  className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-sm transition-colors hover:border-accent/50 hover:bg-white/10 sm:p-5"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-orange-400 to-accent text-white shadow-lg shadow-accent/20" aria-hidden="true">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display font-semibold text-white">{role}</span>
                    <span className="mt-0.5 block text-xs text-slate-400">
                      {priceShort(course.price)}
                      {course.launch ? ` · ${launchLabel(course.launch)}` : ""}
                    </span>
                  </span>
                  <IconArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-accent" />
                </Link>
              ))}
            </div>
          </div>

          <p className="relative flex gap-2.5 border-t border-white/10 bg-black/20 px-7 py-4 text-xs leading-relaxed text-slate-300 sm:px-10 lg:px-14">
            <IconInfo className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
            <span>{FOOTNOTE[variant]}</span>
          </p>
        </div>
      </div>
    </section>
  );
}
