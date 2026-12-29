import { isStudent } from "./accounts";
import { allLessons, type Catalog } from "./catalog";
import { isAdminEmail } from "./dal";
import type { StoredUser } from "./users";

/**
 * Admin progress report: one row per learner and course they can work on (assigned, started, or the
 * mandatory orientation), with lesson progress and the result of that programme’s exam.
 */
export type CourseStatus = "not-started" | "in-progress" | "completed";
export type ExamStatus = "not-attempted" | "failed" | "passed";

export type ProgressRow = {
  userId: string;
  name: string;
  email: string;
  courseId: string;
  courseTitle: string;
  programId: string;
  programTitle: string;
  orientation: boolean;
  assigned: boolean;
  done: number;
  total: number;
  percent: number;
  status: CourseStatus;
  /** Submitted attempts at this programme’s exam (or the orientation quiz). */
  attempts: number;
  exam: ExamStatus;
  bestScore?: number;
  bestTotal?: number;
  lastAttemptAt?: number;
  credentialId?: string;
  lastActive?: string;
};

export function progressRows(users: StoredUser[], { programs, courses }: Catalog): ProgressRow[] {
  const rows: ProgressRow[] = [];
  for (const u of users) {
    if (isAdminEmail(u.email)) continue;
    for (const c of courses) {
      const program = programs.find((p) => p.id === c.programId);
      if (!program) continue;
      const assigned = u.assignedCourses.includes(c.id);
      const started = (u.progress[c.id]?.length ?? 0) > 0;
      // The orientation is mandatory for teachers only, so it is listed only for them.
      if (program.orientation && isStudent(u)) continue;
      if (!assigned && !started && !program.orientation) continue;

      const lessons = allLessons(c).map((l) => l.id);
      const done = new Set(u.progress[c.id] ?? []);
      const count = lessons.filter((id) => done.has(id)).length;
      const total = lessons.length;
      const percent = total ? Math.round((count / total) * 100) : 0;

      const submitted = u.examAttempts.filter((a) => a.programId === program.id && a.submittedAt);
      const passed = submitted.filter((a) => a.passed);
      const best = [...submitted].sort((a, b) => (b.score ?? 0) / (b.total || 1) - (a.score ?? 0) / (a.total || 1))[0];
      const cert = u.certificates.find((x) => x.programId === program.id);

      rows.push({
        userId: u.id,
        name: `${u.firstName} ${u.lastName}`.trim(),
        email: u.email,
        courseId: c.id,
        courseTitle: c.title,
        programId: program.id,
        programTitle: program.title,
        orientation: !!program.orientation,
        assigned: assigned || !!program.orientation,
        done: count,
        total,
        percent,
        status: total > 0 && count === total ? "completed" : count > 0 ? "in-progress" : "not-started",
        attempts: submitted.length,
        // A certificate awarded by an admin also counts as passed.
        exam: passed.length || cert ? "passed" : submitted.length ? "failed" : "not-attempted",
        ...(best ? { bestScore: best.score, bestTotal: best.total } : {}),
        ...(submitted.length ? { lastAttemptAt: Math.max(...submitted.map((a) => a.submittedAt!)) } : {}),
        ...(cert ? { credentialId: cert.credentialId } : {}),
        ...(u.lastActive?.[c.id] ? { lastActive: u.lastActive[c.id] } : {}),
      });
    }
  }
  return rows;
}

export type ProgressFilters = { q: string; course: string; status: "" | CourseStatus; exam: "" | ExamStatus };

export function readFilters(sp: Record<string, string | string[] | undefined>): ProgressFilters {
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");
  const status = one("status");
  const exam = one("exam");
  return {
    q: one("q").trim().slice(0, 80),
    course: one("course"),
    status: (["not-started", "in-progress", "completed"] as const).find((s) => s === status) ?? "",
    exam: (["not-attempted", "failed", "passed"] as const).find((s) => s === exam) ?? "",
  };
}

export function applyFilters(rows: ProgressRow[], f: ProgressFilters) {
  const q = f.q.toLowerCase();
  return rows.filter(
    (r) =>
      (!q || r.name.toLowerCase().includes(q) || r.email.toLowerCase().includes(q)) &&
      (!f.course || r.courseId === f.course) &&
      (!f.status || r.status === f.status) &&
      (!f.exam || r.exam === f.exam),
  );
}

/** Per-course totals for the summary table. */
export function courseSummary(rows: ProgressRow[]) {
  const by = new Map<string, { courseId: string; title: string; orientation: boolean; learners: number; started: number; completed: number; examPassed: number; examFailed: number; avg: number }>();
  for (const r of rows) {
    const s = by.get(r.courseId) ?? { courseId: r.courseId, title: r.courseTitle, orientation: r.orientation, learners: 0, started: 0, completed: 0, examPassed: 0, examFailed: 0, avg: 0 };
    s.learners += 1;
    if (r.status !== "not-started") s.started += 1;
    if (r.status === "completed") s.completed += 1;
    if (r.exam === "passed") s.examPassed += 1;
    if (r.exam === "failed") s.examFailed += 1;
    s.avg += r.percent;
    by.set(r.courseId, s);
  }
  return [...by.values()].map((s) => ({ ...s, avg: s.learners ? Math.round(s.avg / s.learners) : 0 })).sort((a, b) => Number(b.orientation) - Number(a.orientation) || b.learners - a.learners);
}
