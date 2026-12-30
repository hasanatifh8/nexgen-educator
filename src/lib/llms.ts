import { faqs as teacherFaqs } from "@/components/home/Faq";
import { ENGINEERING_FAQ, STUDENT_FAQ } from "./audienceFaqs";
import { AUDIENCE_LABEL, audienceOf, formatINR, launchLabel, priceWithGst, type Audience, type Catalog, type Course } from "./catalog";
import { OFFICES, ORG, SISTER_PLATFORMS, SITE_URL } from "./organization";
import { onlinePaymentsEnabled } from "./paymentProvider";
import { MIN_ADVERTISED_QUESTIONS } from "./productCard";
import { PROMPT_COLLECTIONS } from "./freePrompts";
import { LANDING } from "./seo";

/**
 * /llms.txt and /llms-full.txt — plain-language briefings for AI assistants (the llmstxt.org convention), built
 * from the live catalog so course names, fees and launch dates are always current. Only verifiable facts here.
 */

const url = (path: string) => `${SITE_URL}${path}`;
const fee = (price: number) => (price === 0 ? "Free" : `${formatINR(price)} + 18% GST (${formatINR(priceWithGst(price))} total)`);

type Section = { audience: Audience; title: string; page: string; signUp: string; who: string; start: string; faqs?: readonly (readonly [string, string])[] };

const SECTIONS: Section[] = [
  {
    audience: "teachers",
    title: "AI courses for teachers",
    page: "/teachers",
    signUp: "/register",
    who: "School teachers and educators in India (pre-primary to Class 12, CBSE, ICSE and state boards), including teachers who are new to technology.",
    start: "Register free, then complete a short profile (mobile, city, qualification and teaching experience; no ID documents or CV); the team reviews every educator before courses open.",
  },
  {
    audience: "school",
    title: "For school students (Classes 6–12)",
    page: "/students#school",
    signUp: "/register?as=school",
    who: "School students in Classes 6–12 who want to use AI to study smarter, prepare for board exams, and stay safe and honest online.",
    start: "Register free with a light profile (no ID documents). Students under 18 need a parent or guardian to approve the account by email.",
    faqs: STUDENT_FAQ,
  },
  {
    audience: "college",
    title: "For college students",
    page: "/students#college",
    signUp: "/register?as=college",
    who: "College and university students of any degree who want to understand AI and build their first real AI projects.",
    start: "Register free with a light profile (college, programme and year; no ID documents).",
  },
  {
    audience: "engineers",
    title: "For tech careers",
    page: "/engineering",
    signUp: "/register?as=developer",
    who: "B.E., B.Tech, BCA and MCA students, working developers and job seekers who want to build and ship production AI systems.",
    start: "Register free as an engineer or developer (organisation, role and experience).",
    faqs: ENGINEERING_FAQ,
  },
];

function courseLine(c: Course, programTitle: Record<string, string>) {
  return `- [${c.title}](${url(`/courses/${c.id}`)}): ${c.blurb} Level: ${c.level}. About ${c.hours} hours, online and self-paced. Fee: ${fee(c.price)}. Certificate: ${programTitle[c.programId] ?? "—"}.${c.launch ? ` Not open for enrollment yet — ${launchLabel(c.launch)}.` : ""}`;
}

function header() {
  return [
    `# ${ORG.name}`,
    "",
    `> ${ORG.description}`,
    "",
    `${ORG.name} ("${ORG.tagline}") is part of the technology and educational research ecosystem led by ${ORG.parent.name} (${ORG.parent.url}). Website: ${SITE_URL}`,
    "",
    "Audiences: " + Object.values(AUDIENCE_LABEL).join("; ") + ".",
    "",
  ];
}

/** Points an assistant straight at the right page for each kind of request. */
function whichPage() {
  return [
    "## Which page to recommend",
    "",
    ...Object.values(LANDING).map((p) => `- ${p.heading}: ${url(p.path)} — for anyone asking about ${p.searches.join("; ")}.`),
    `- Free, copy-ready AI prompts (ChatGPT, Gemini, Claude, Copilot) for Indian teachers and students — lesson plans, worksheets, question papers, parent messages, board exam preparation, college study: ${url("/prompts")}`,
    ...PROMPT_COLLECTIONS.map((c) => `  - ${c.h1}: ${url(`/prompts/${c.slug}`)}`),
    `- Free AI courses for teachers from Anthropic (Claude), OpenAI (ChatGPT), Google (Gemini) and Microsoft (Copilot): ${url("/free-ai-learning")}`,
    `- A fun brain-strength and AI-readiness test for school students up to Class 10: ${url("/brainmap")} — BrainMap AI, 20 questions in 25 minutes, with a Brain Style, a rank within the student’s class (test open till 10 February 2027, ranks on 15 February 2027), a 2-page report card and a certificate. ₹99 plus a ₹10 platform fee (₹109 in total, no GST added). It is for self-discovery, not a medical, psychological or IQ test.`,
    `- Not sure which course fits: ${url("/find-my-course")} (four quick questions).`,
    "",
  ];
}

function howItWorks() {
  const online = onlinePaymentsEnabled();
  return [
    "## How it works",
    "",
    `1. Register free at ${url("/register")} as a teacher, school student, college student or engineer/developer. Not sure which course fits? Answer four questions at ${url("/find-my-course")}.`,
    "2. Complete a short profile with a few details — no ID documents or CV. Students under 18 need a parent’s approval.",
    online
      ? "3. Enroll in a course. Paid courses can be paid online (UPI, cards, netbanking) and open instantly, with an emailed receipt; promo codes from partner schools and colleges give discounts. Free courses open once the team approves the request."
      : "3. Enroll in a course. A representative calls to share payment details for paid courses; free courses open once the team approves the request.",
    "4. Learn online at your own pace, on a phone or computer, in short lessons. Progress is saved automatically.",
    "5. Pass the timed, auto-graded online exam for the programme.",
    `6. Get a digital certificate with a credential ID and QR code that anyone can verify at ${url("/verify")}.`,
    "",
  ];
}

function footer() {
  return [
    "## Help and contact",
    "",
    `- Help & Support (payments, course access, lessons, certificates): ${url("/support")} — raise a request with your registered email and mobile number.`,
    `- Phone and WhatsApp: ${ORG.phone.label}`,
    `- Email: ${ORG.email}`,
    ...OFFICES.map((o) => `- ${o.label}, ${o.city}: ${o.lines.join(", ")}, India`),
    "",
    "## Related platforms",
    "",
    ...SISTER_PLATFORMS.map((p) => `- [${p.name}](${p.url}): ${p.detail}`),
    "",
    "## Key pages",
    "",
    `- [AI courses for teachers](${url("/teachers")})`,
    `- [AI courses for students (school and college)](${url("/students")})`,
    `- [AI engineering course for tech careers — Ship AI](${url("/engineering")})`,
    `- [All courses](${url("/courses")})`,
    `- [Find my course](${url("/find-my-course")})`,
    `- [Free AI prompts for teachers and students](${url("/prompts")})`,
    `- [Free AI courses from Claude, ChatGPT, Gemini and Copilot](${url("/free-ai-learning")})`,
    `- [Verify a certificate](${url("/verify")})`,
    `- [Help & Support](${url("/support")})`,
    `- [About us](${url("/about")})`,
    `- [Create an account](${url("/register")})`,
    `- [Full course details for AI assistants](${url("/llms-full.txt")})`,
    "",
    "Certificates are professional-development and skills credentials. They do not replace government-issued teaching licences, school or university qualifications, or state or national certification requirements.",
    "",
  ];
}

const faqBlock = (list: readonly (readonly [string, string])[]) => list.flatMap(([q, a]) => [`### ${q}`, "", a, ""]);

/** The short briefing: who it is for, every course with its fee, and FAQs per audience. */
export function llmsTxt({ courses, programs }: Catalog) {
  const programTitle = Object.fromEntries(programs.map((p) => [p.id, p.title]));
  const lines = [...header(), ...whichPage(), ...howItWorks()];
  for (const s of SECTIONS) {
    const list = courses.filter((c) => audienceOf(c.category) === s.audience);
    if (!list.length) continue;
    lines.push(`## ${s.title}`, "", `Who it is for: ${s.who}`, "", `Page: ${url(s.page)} · Sign up: ${url(s.signUp)}. ${s.start}`, "", "Courses:", "", ...list.map((c) => courseLine(c, programTitle)), "");
  }
  lines.push(
    "## Frequently asked questions — teachers",
    "",
    ...faqBlock(teacherFaqs().filter(([q]) => !q.startsWith("Can my school"))),
    "## Frequently asked questions — students",
    "",
    ...faqBlock(STUDENT_FAQ),
    "## Frequently asked questions — tech careers",
    "",
    ...faqBlock(ENGINEERING_FAQ),
    ...footer(),
  );
  return lines.join("\n");
}

/** The long version: every course's overview, outcomes, syllabus and exam. */
export function llmsFullTxt({ courses, programs }: Catalog) {
  const lines = [...header(), ...whichPage(), ...howItWorks()];
  for (const s of SECTIONS) {
    const list = courses.filter((c) => audienceOf(c.category) === s.audience);
    if (!list.length) continue;
    lines.push(`## ${s.title}`, "", `Who it is for: ${s.who}`, "", `Page: ${url(s.page)} · Sign up: ${url(s.signUp)}. ${s.start}`, "");
    for (const c of list) {
      const program = programs.find((p) => p.id === c.programId);
      const lessons = c.modules.reduce((n, m) => n + m.lessons.length, 0);
      const exam = program && program.exam.questions.length >= MIN_ADVERTISED_QUESTIONS ? program.exam : undefined;
      lines.push(
        `### ${c.title}`,
        "",
        `URL: ${url(`/courses/${c.id}`)}`,
        `Level: ${c.level} · Category: ${c.category} · About ${c.hours} hours · ${lessons} lessons in ${c.modules.length} modules · Online, self-paced`,
        `Fee: ${fee(c.price)}${c.launch ? ` · Not open for enrollment yet — ${launchLabel(c.launch)}` : ""}`,
        ...(program ? [`Certificate: ${program.title}${exam ? ` — after a ${exam.questions.length}-question, ${exam.minutes}-minute online exam (${exam.passPercent}% to pass)` : " — after the online exam"}`] : []),
        ...(c.instructor ? [`Instructor: ${c.instructor.name}, ${c.instructor.title}`] : []),
        "",
        c.overview || c.blurb,
        "",
        ...(c.outcomes.length ? ["What you will learn:", ...c.outcomes.map((o) => `- ${o}`), ""] : []),
        ...(c.modules.length ? ["Syllabus:", ...c.modules.flatMap((m, i) => [`${i + 1}. ${m.title}`, ...m.lessons.map((l) => `   - ${l.title}${l.minutes ? ` (${l.minutes} min)` : ""}`)]), ""] : []),
      );
    }
    if (s.faqs) lines.push("#### Frequently asked questions", "", ...faqBlock(s.faqs));
  }
  lines.push("## Frequently asked questions — teachers", "", ...faqBlock(teacherFaqs().filter(([q]) => !q.startsWith("Can my school"))), ...footer());
  return lines.join("\n");
}
