import { createHash, randomBytes } from "node:crypto";
import { cache } from "react";
import { SEED_CATALOG, todayIST, type Block, type Catalog, type Course, type Exam, type Module, type Program } from "./catalog";
import { EMPTY_CONTENT, SEED_CONTENT } from "./seedContent";
import { INTRO_AI_COURSE, INTRO_AI_COURSE_ID, INTRO_AI_PROGRAM } from "./seed/introAiCourse";
import { FLAGSHIP_COURSE, FLAGSHIP_PROGRAM } from "./seed/aiEducatorFlagship";
import { JOYFUL_COURSE, JOYFUL_PROGRAM } from "./seed/joyfulEarlyYears";
import { SCIENCE_COURSE, SCIENCE_PROGRAM } from "./seed/scienceAiEducators";
import { ENGLISH_COURSE, ENGLISH_PROGRAM } from "./seed/englishAiPedagogy";
import { ORIENTATION_COURSE, ORIENTATION_PROGRAM } from "./seed/orientation";
import { JUNIOR_COURSE, JUNIOR_PROGRAM, SENIOR_COURSE, SENIOR_PROGRAM } from "./seed/studentSchool";
import { COLLEGE_COURSE, COLLEGE_PROGRAM } from "./seed/studentCollege";
import { SHIP_AI_COURSE, SHIP_AI_PROGRAM } from "./seed/shipAi";
import { ROLE_TRACK_COURSES, ROLE_TRACK_PROGRAMS } from "./seed/roleTracks";
import { AI_COURSE, AI_PROGRAM } from "./seed/roleTracks/aiEngineer";
import { DA_COURSE, DA_PROGRAM } from "./seed/roleTracks/dataAnalyst";
import { BRAINMAP_COURSE, BRAINMAP_PROGRAM } from "./seed/brainmap";
import { AGENTIC_COURSE, AGENTIC_PROGRAM } from "./seed/roleTracks/agenticAi";
import { SOC_COURSE, SOC_PROGRAM } from "./seed/roleTracks/socAnalyst";
import { SE_COURSE, SE_PROGRAM } from "./seed/roleTracks/softwareEngineer";
import { PERSONALISED_STORIES, type ContentEdit } from "./seed/personalisedStories";
import { getJson, setJson, withLock } from "./store";

/** Programs and courses, stored as one document (Postgres in production, data/catalog.json locally — see ./store). */
const CATALOG_KEY = "catalog";

/** Fills in course-content fields for seed data and for catalog files written before content existed. */
function withContent(c: Partial<Course> & Pick<Course, "id">): Course {
  const seed = SEED_CONTENT[c.id] ?? EMPTY_CONTENT;
  return {
    ...c,
    overview: c.overview ?? seed.overview,
    outcomes: c.outcomes ?? seed.outcomes,
    instructor: c.instructor ?? seed.instructor,
    modules: c.modules ?? structuredClone(seed.modules),
  } as Course;
}

/**
 * Fees are set per course. Catalogs saved before that only priced programs, so a course without a fee
 * inherits its program's old price. A program's price is always the total of its courses' fees.
 */
function withPricing(programs: Program[], courses: (Partial<Course> & Pick<Course, "id" | "programId">)[]): Catalog {
  const priced = courses.map((c) => withContent({ ...c, price: c.price ?? programs.find((p) => p.id === c.programId)?.price ?? 0 }));
  return {
    programs: programs.map((p) => ({ ...p, price: priced.filter((c) => c.programId === p.id && !c.disabled).reduce((n, c) => n + c.price, 0) })),
    courses: priced,
  };
}

/**
 * Courses shipped in code after the site went live. Each pack is added to the stored catalog exactly once
 * (recorded under PACKS_KEY), so deploying makes it appear on the live site, while later admin edits —
 * including deleting it — are never undone. Only the catalog changes; user accounts are not touched.
 */
const PACKS_KEY = "catalog-packs";
const PACKS: { id: string; programs: Program[]; courses: Course[]; before?: string }[] = [
  { id: "joyful-early-years-2026-11", programs: [JOYFUL_PROGRAM], courses: [JOYFUL_COURSE] },
  { id: "science-educators-2026-11", programs: [SCIENCE_PROGRAM], courses: [SCIENCE_COURSE] },
  { id: "english-educators-2026-11", programs: [ENGLISH_PROGRAM], courses: [ENGLISH_COURSE] },
  { id: "orientation-2026-11", programs: [ORIENTATION_PROGRAM], courses: [ORIENTATION_COURSE] },
  { id: "students-2026-12", programs: [JUNIOR_PROGRAM, SENIOR_PROGRAM, COLLEGE_PROGRAM], courses: [JUNIOR_COURSE, SENIOR_COURSE, COLLEGE_COURSE] },
  { id: "ship-ai-2026-12", programs: [SHIP_AI_PROGRAM], courses: [SHIP_AI_COURSE] },
  // Listed where the intro course was, so it leads the teacher catalog.
  { id: "teacher-flagship-2026-12", programs: [FLAGSHIP_PROGRAM], courses: [FLAGSHIP_COURSE], before: INTRO_AI_COURSE_ID },
  { id: "role-ready-tracks-2026-12", programs: ROLE_TRACK_PROGRAMS, courses: ROLE_TRACK_COURSES },
  { id: "role-ready-soc-analyst-2026-12", programs: [SOC_PROGRAM], courses: [SOC_COURSE] },
  { id: "brainmap-ai-2026-12", programs: [BRAINMAP_PROGRAM], courses: [BRAINMAP_COURSE] },
  { id: "role-ready-agentic-ai-2027-01", programs: [AGENTIC_PROGRAM], courses: [AGENTIC_COURSE] },
];

/** Adds a pack's programs and courses that aren't there yet; courses go just before `pack.before` when it is listed. */
function addPack(catalog: Catalog, pack: (typeof PACKS)[number]) {
  for (const p of pack.programs) if (!catalog.programs.some((x) => x.id === p.id)) catalog.programs.push(structuredClone(p));
  for (const c of pack.courses) {
    if (catalog.courses.some((x) => x.id === c.id)) continue;
    const at = pack.before ? catalog.courses.findIndex((x) => x.id === pack.before) : -1;
    catalog.courses.splice(at < 0 ? catalog.courses.length : at, 0, structuredClone(c));
  }
}

/**
 * One-time retirements: courses replaced by a newer one are hidden from the site, once (an admin can switch them
 * back on). Learners who already have them keep their access, progress and certificates. Visitors who open a
 * retired course's page are sent to its replacement (see REPLACED_BY in catalog.ts).
 */
const RETIREMENTS: { id: string; courses: string[] }[] = [
  // Merged into the flagship “Generative AI & Prompt Engineering for Indian Educators”.
  { id: "teacher-courses-merged-2026-12", courses: [INTRO_AI_COURSE_ID, "genai-foundations", "prompt-engineering"] },
];

function retire(catalog: Catalog, r: (typeof RETIREMENTS)[number]) {
  for (const c of catalog.courses) if (r.courses.includes(c.id)) c.disabled = true;
}

/**
 * One-time content updates to courses already in the stored catalog (same once-only bookkeeping as packs).
 * Each edit only applies if the field still has its original text, so admin changes always win.
 */
const ORIENTATION_HELP_BLOCK = "or-l8-1";
const orientationHelp = (ORIENTATION_COURSE.modules ?? []).flatMap((m) => m.lessons).flatMap((l) => l.blocks).find((b) => b.id === ORIENTATION_HELP_BLOCK) as Block & { body: string };
/** The orientation's “Getting help” text as first shipped, with the old phone number. */
const ORIENTATION_HELP_WAS = orientationHelp.body.replace(
  "- Call or WhatsApp us on **+91 90052 34996**, or email **nextgen.support@nextgeneducator.in**.",
  "- Call us on **+91 91296 04415**.",
);

const CONTENT_UPDATES: { id: string; edits: ContentEdit[] }[] = [
  { id: "personalised-stories-2026-12", edits: PERSONALISED_STORIES },
  // New public phone number and support email in the orientation's “Getting help” lesson.
  { id: "orientation-contact-2026-12", edits: [{ course: ORIENTATION_COURSE.id, block: ORIENTATION_HELP_BLOCK, body: [ORIENTATION_HELP_WAS, orientationHelp.body] }] },
];

/**
 * Order-independent JSON (Postgres jsonb does not keep key order), hashed: tells whether stored content is unchanged.
 * Ignores \r, because an admin form save turns every line break into \r\n without changing any words.
 */
const canonical = (v: unknown): string =>
  Array.isArray(v) ? `[${v.map(canonical).join(",")}]`
  : v && typeof v === "object"
    ? `{${Object.entries(v).filter(([, x]) => x !== undefined).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([k, x]) => `${JSON.stringify(k)}:${canonical(x)}`).join(",")}}`
    : JSON.stringify(typeof v === "string" ? v.replace(/\r/g, "") : v);
const fingerprint = (v: unknown) => createHash("sha256").update(canonical(v)).digest("hex").slice(0, 32);
const courseText = (c: Course) => ({ blurb: c.blurb, hours: c.hours, overview: c.overview, outcomes: c.outcomes, modules: c.modules });
const programText = (p: Program) => ({ description: p.description, exam: p.exam });

/**
 * One-time rewrites of a whole course (and its program’s description and exam) already in the stored catalog.
 * Each is replaced only if it still matches the fingerprint of the version it replaces, so admin edits always win.
 * Lesson ids are kept where a lesson carries on, so learners’ progress is kept.
 */
const AI_EXPLORERS_WAS = { course: "3200f55766c7c2160015cfb343f40109", program: "049e5fb58dfd1fb48ea4bfa3636103ba" };
const COURSE_REWRITES: { id: string; course: Course; program: Program; was: { course: string; program: string } }[] = [
  { id: "ai-explorers-interactive-2026-12", course: JUNIOR_COURSE, program: JUNIOR_PROGRAM, was: AI_EXPLORERS_WAS },
  // Runs the same rewrite again where the first pass skipped the course only because an admin had saved the
  // course form (e.g. to set a price), which turned its overview's line breaks into \r\n. Already-updated
  // courses and programs no longer match the old fingerprint, so this changes nothing for them.
  { id: "ai-explorers-interactive-2026-12-retry", course: JUNIOR_COURSE, program: JUNIOR_PROGRAM, was: AI_EXPLORERS_WAS },
  // Classes 9–12: rebuilt as 12 hands-on lessons in 4 modules, with an 18-question exam.
  {
    id: "ai-smarter-studying-interactive-2026-12",
    course: SENIOR_COURSE,
    program: SENIOR_PROGRAM,
    was: { course: "796435e59750d397235f612de729d9c6", program: "630224e411983be8bf74f5ae306974d3" },
  },
  // Role-Ready Tracks are interview preparation: no certificate. Drops “Passing earns a QR-verifiable certificate”.
  { id: "role-ready-no-certificate-se-2026-12", course: SE_COURSE, program: SE_PROGRAM, was: { course: "9cf146e3e59a8ccdc7a3273d533f0aac", program: "54b428d47562e2ab429f7e458f3743cc" } },
  { id: "role-ready-no-certificate-da-2026-12", course: DA_COURSE, program: DA_PROGRAM, was: { course: "4d53c09d34b5bfe8eb799dd5d7b87b4a", program: "9fb9f82bc7a28520b1bd5ed421a76710" } },
  { id: "role-ready-no-certificate-ai-2026-12", course: AI_COURSE, program: AI_PROGRAM, was: { course: "22d8077662660e2a31fcbf014c3da8f2", program: "81978451c84ff58d127de1821f90d2bc" } },
  // Role-Ready Tracks rebuilt as full curricula (18–21 lessons each, with code, scenarios and real interview questions).
  // Matches the certificate-free text above, so it applies once wherever that version is stored.
  { id: "role-ready-full-curriculum-se-2026-12", course: SE_COURSE, program: SE_PROGRAM, was: { course: "21547861ecff6fbd991bbb27315e5e32", program: "54b428d47562e2ab429f7e458f3743cc" } },
  { id: "role-ready-full-curriculum-da-2026-12", course: DA_COURSE, program: DA_PROGRAM, was: { course: "8cc1faaa2237451446ecca58b96004f7", program: "9fb9f82bc7a28520b1bd5ed421a76710" } },
  { id: "role-ready-full-curriculum-ai-2026-12", course: AI_COURSE, program: AI_PROGRAM, was: { course: "b5df6375065cf1761b1572a13e5de577", program: "81978451c84ff58d127de1821f90d2bc" } },
];

function applyCourseRewrite(catalog: Catalog, r: (typeof COURSE_REWRITES)[number]) {
  const course = catalog.courses.find((c) => c.id === r.course.id);
  if (course && fingerprint(courseText(course)) === r.was.course) Object.assign(course, structuredClone(courseText(r.course)));
  const program = catalog.programs.find((p) => p.id === r.program.id);
  if (program && fingerprint(programText(program)) === r.was.program) Object.assign(program, structuredClone(programText(r.program)));
}

function applyContentEdits(catalog: Catalog, edits: ContentEdit[]) {
  for (const e of edits) {
    const block = catalog.courses.find((c) => c.id === e.course)?.modules?.flatMap((m) => m.lessons).flatMap((l) => l.blocks).find((b) => b.id === e.block) as
      | (Block & { title?: string; body?: string })
      | undefined;
    if (!block) continue;
    if (e.title && block.title === e.title[0]) block.title = e.title[1];
    if (e.body && block.body === e.body[0]) block.body = e.body[1];
  }
}

/** Once a server instance has seen every pack installed, it stops checking. */
let packsInstalled = false;

async function installPacks(raw: Catalog): Promise<Catalog> {
  if (packsInstalled) return raw;
  const installed = (await getJson<string[]>(PACKS_KEY)) ?? [];
  if ([...PACKS, ...CONTENT_UPDATES, ...COURSE_REWRITES, ...RETIREMENTS].every((p) => installed.includes(p.id))) {
    packsInstalled = true;
    return raw;
  }
  return withLock(PACKS_KEY, async () => {
    const done = (await getJson<string[]>(PACKS_KEY)) ?? [];
    const catalog = (await getJson<Catalog>(CATALOG_KEY)) ?? raw;
    for (const pack of PACKS.filter((p) => !done.includes(p.id))) {
      addPack(catalog, pack);
      done.push(pack.id);
    }
    for (const update of CONTENT_UPDATES.filter((u) => !done.includes(u.id))) {
      applyContentEdits(catalog, update.edits);
      done.push(update.id);
    }
    for (const rewrite of COURSE_REWRITES.filter((r) => !done.includes(r.id))) {
      applyCourseRewrite(catalog, rewrite);
      done.push(rewrite.id);
    }
    for (const r of RETIREMENTS.filter((x) => !done.includes(x.id))) {
      retire(catalog, r);
      done.push(r.id);
    }
    await setJson(CATALOG_KEY, catalog);
    await setJson(PACKS_KEY, done);
    packsInstalled = true;
    return catalog;
  });
}

/** A course whose start date has arrived is open: its launch marker is dropped as the catalog is read. */
function openLaunched(catalog: Catalog): Catalog {
  const today = todayIST();
  for (const c of catalog.courses) if (c.launch?.on && c.launch.on <= today) delete c.launch;
  return catalog;
}

async function readCatalog(): Promise<Catalog> {
  const raw = await getJson<Catalog>(CATALOG_KEY);
  if (raw) {
    const catalog = await installPacks(raw);
    return openLaunched(withPricing(catalog.programs, catalog.courses));
  }
  // The flagship teacher course leads the catalog as the starting point (packs placed `before` the intro course).
  const base: Catalog = {
    programs: [structuredClone(INTRO_AI_PROGRAM), ...structuredClone(SEED_CATALOG.programs)],
    courses: [structuredClone(INTRO_AI_COURSE), ...(structuredClone(SEED_CATALOG.courses) as Course[])],
  };
  PACKS.forEach((p) => addPack(base, p));
  RETIREMENTS.forEach((r) => retire(base, r));
  const seeded = withPricing(base.programs, base.courses);
  await writeCatalog(seeded);
  await setJson(PACKS_KEY, [...PACKS.map((p) => p.id), ...COURSE_REWRITES.map((r) => r.id), ...RETIREMENTS.map((r) => r.id)]);
  return seeded;
}

async function writeCatalog(catalog: Catalog) {
  await setJson(CATALOG_KEY, catalog);
}

/** Memoized per request. */
export const getCatalog = cache(readCatalog);

/**
 * What the public course lists show: disabled courses removed, and programs with no course on offer hidden.
 * BrainMap AI is a test, not a course, so it is left out here and promoted through its own page (/brainmap).
 * Memoized per request.
 */
export const getPublicCatalog = cache(async (): Promise<Catalog> => {
  const { programs, courses } = await getCatalog();
  // The mandatory orientation is reached from My Learning, never listed or sold.
  const hidden = new Set(programs.filter((p) => p.orientation || p.id === BRAINMAP_PROGRAM.id).map((p) => p.id));
  const offered = courses.filter((c) => !c.disabled && !hidden.has(c.programId));
  return { programs: programs.filter((p) => !hidden.has(p.id) && offered.some((c) => c.programId === p.id)), courses: offered };
});

export async function getProgram(id: string) {
  return (await getCatalog()).programs.find((p) => p.id === id);
}

export async function getCourse(id: string) {
  return (await getCatalog()).courses.find((c) => c.id === id);
}

export function slugId(title: string, taken: Set<string>) {
  const base = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48) || "item";
  return taken.has(base) ? `${base}-${randomBytes(2).toString("hex")}` : base;
}

// --- Mutations (always read fresh, never the request-memoized copy) ----------

export async function upsertProgram(input: Omit<Program, "id" | "exam" | "price"> & { id?: string }) {
  const catalog = await readCatalog();
  const existing = input.id ? catalog.programs.find((p) => p.id === input.id) : undefined;
  if (input.id && !existing) return null;

  if (existing) {
    Object.assign(existing, { ...input, id: existing.id });
    // Keep course categories in sync with their program.
    catalog.courses.forEach((c) => c.programId === existing.id && (c.category = existing.category));
  } else {
    const id = slugId(input.title, new Set(catalog.programs.map((p) => p.id)));
    catalog.programs.push({ ...input, id, price: 0, exam: { minutes: 15, passPercent: 70, questions: [] } });
  }
  await writeCatalog(catalog);
  return existing ?? catalog.programs.at(-1)!;
}

export async function deleteProgram(id: string) {
  const catalog = await readCatalog();
  if (catalog.courses.some((c) => c.programId === id)) return { error: "Move or delete this program’s courses first." };
  catalog.programs = catalog.programs.filter((p) => p.id !== id);
  await writeCatalog(catalog);
  return {};
}

type CourseInput = Omit<Course, "id" | "category" | "modules"> & { id?: string };

export async function upsertCourse(input: CourseInput) {
  const catalog = await readCatalog();
  const program = catalog.programs.find((p) => p.id === input.programId);
  if (!program) return null;
  const existing = input.id ? catalog.courses.find((c) => c.id === input.id) : undefined;
  if (input.id && !existing) return null;

  if (existing) {
    // Course details never touch the curriculum.
    Object.assign(existing, { ...input, id: existing.id, category: program.category, modules: existing.modules });
    if (!input.instructor) delete existing.instructor;
    if (!input.enrolled) delete existing.enrolled;
    if (!input.launch) delete existing.launch;
  } else {
    const id = slugId(input.title, new Set(catalog.courses.map((c) => c.id)));
    catalog.courses.push({ ...input, id, category: program.category, modules: [] });
  }
  await writeCatalog(catalog);
  return existing ?? catalog.courses.at(-1)!;
}

export async function setCourseDisabled(id: string, disabled: boolean) {
  const catalog = await readCatalog();
  const course = catalog.courses.find((c) => c.id === id);
  if (!course) return null;
  if (disabled) course.disabled = true;
  else delete course.disabled;
  await writeCatalog(catalog);
  return course;
}

/** Opens a course for enrollment now (`null`), or marks it “starting soon” / “starts on” a date. */
export async function setCourseLaunch(id: string, launch: { on?: string } | null) {
  const catalog = await readCatalog();
  const course = catalog.courses.find((c) => c.id === id);
  if (!course) return null;
  if (launch) course.launch = launch;
  else delete course.launch;
  await writeCatalog(catalog);
  return course;
}

export async function deleteCourse(id: string) {
  const catalog = await readCatalog();
  catalog.courses = catalog.courses.filter((c) => c.id !== id);
  await writeCatalog(catalog);
}

export async function saveExam(programId: string, exam: Exam) {
  const catalog = await readCatalog();
  const program = catalog.programs.find((p) => p.id === programId);
  if (!program) return null;
  program.exam = exam;
  await writeCatalog(catalog);
  return program;
}

export type CurriculumInput = {
  id?: string;
  title: string;
  lessons: { id?: string; title: string; minutes: number; template?: Block[] }[];
}[];

/**
 * Saves module/lesson structure. Existing lessons (matched by id) keep their content;
 * new lessons start with the blocks of the template they were created from.
 */
export async function saveCurriculum(courseId: string, input: CurriculumInput) {
  const catalog = await readCatalog();
  const course = catalog.courses.find((c) => c.id === courseId);
  if (!course) return null;
  const oldLessons = new Map(course.modules.flatMap((m) => m.lessons).map((l) => [l.id, l]));
  const usedLessonIds = new Set<string>();
  const usedModuleIds = new Set<string>();
  const newId = (prefix: string, used: Set<string>) => {
    let id;
    do id = `${prefix}-${randomBytes(3).toString("hex")}`;
    while (used.has(id));
    return id;
  };

  course.modules = input.map((m): Module => {
    const moduleId = m.id && !usedModuleIds.has(m.id) ? m.id : newId("m", usedModuleIds);
    usedModuleIds.add(moduleId);
    return {
      id: moduleId,
      title: m.title,
      lessons: m.lessons.map((l) => {
        const prev = l.id ? oldLessons.get(l.id) : undefined;
        const id = prev && !usedLessonIds.has(prev.id) ? prev.id : newId("l", usedLessonIds);
        usedLessonIds.add(id);
        return { id, title: l.title, minutes: l.minutes, blocks: prev?.blocks ?? l.template ?? [] };
      }),
    };
  });
  await writeCatalog(catalog);
  return course;
}

export async function saveLesson(courseId: string, lessonId: string, patch: { title: string; minutes: number; blocks: Block[] }) {
  const catalog = await readCatalog();
  const course = catalog.courses.find((c) => c.id === courseId);
  const lesson = course?.modules.flatMap((m) => m.lessons).find((l) => l.id === lessonId);
  if (!course || !lesson) return null;
  Object.assign(lesson, patch);
  await writeCatalog(catalog);
  return lesson;
}
