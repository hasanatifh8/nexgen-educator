import { isCourseComplete } from "./access";
import type { Catalog, Course } from "./catalog";
import { paymentRows } from "./learner";
import { placeOf } from "./location";
import type { PaymentOrder } from "./onlinePayments";
import { segmentOfAccount, segmentOfCourse, type Segment } from "./segments";
import type { PaymentStatus, StoredUser } from "./users";

/**
 * Admin reports: the payments ledger (one row per learner and paid course) and the course-wise report.
 * Collected amounts count the same records as the dashboard's "Fees received" (paid records with an amount),
 * so the numbers agree everywhere.
 */

export type PayMethod = "cashfree" | "razorpay" | "recorded";
export const METHOD_LABEL: Record<PayMethod, string> = { cashfree: "Online · Cashfree", razorpay: "Online · Razorpay", recorded: "Recorded by our team" };

export type LedgerRow = {
  key: string;
  userId: string;
  name: string;
  email: string;
  place?: string;
  segment: Segment;
  courseId: string;
  courseTitle: string;
  status: PaymentStatus;
  /** Enrolled (assigned) in the course, or only asked to join / started a checkout. */
  enrolled: boolean;
  /** What the learner owes or owed, incl. GST and after any promo code. */
  due: number;
  /** Received, incl. GST. Absent for very old paid records saved without an amount. */
  paid?: number;
  promo?: string;
  method?: PayMethod;
  reference?: string;
  orderId?: string;
  /** Paid on (paid), waived on (waived), or asked / checkout started on (pending). ISO. */
  date: string;
  /** A pending row whose learner opened an online checkout and didn't finish paying. */
  checkoutStarted?: string;
};

const fullName = (u: StoredUser) => `${u.firstName} ${u.lastName}`.trim();

export function ledgerRows(users: StoredUser[], catalog: Catalog, orders: PaymentOrder[]): LedgerRow[] {
  const rows: LedgerRow[] = [];
  const byKey = new Map<string, LedgerRow>();
  const courseById = new Map(catalog.courses.map((c) => [c.id, c]));
  const userById = new Map(users.map((u) => [u.id, u]));

  for (const u of users) {
    const requestedAt = new Map(u.requests.map((r) => [r.courseId, r.at]));
    for (const p of paymentRows(u, catalog)) {
      const r = p.record;
      const paid = p.status === "paid";
      const course = courseById.get(p.course.id);
      const row: LedgerRow = {
        key: `${u.id}:${p.course.id}`,
        userId: u.id,
        name: fullName(u),
        email: u.email,
        place: placeOf(u),
        segment: course ? segmentOfCourse(course) : segmentOfAccount(u.accountType),
        courseId: p.course.id,
        courseTitle: p.course.title,
        status: p.status,
        enrolled: p.assigned,
        due: p.amountDue,
        ...(paid && r?.amount ? { paid: r.amount } : {}),
        ...(p.promo ? { promo: p.promo.code } : {}),
        ...(paid ? { method: r?.method ?? "recorded" } : {}),
        ...(r?.reference ? { reference: r.reference } : {}),
        ...(r?.orderId ? { orderId: r.orderId } : {}),
        date: (paid ? r?.paidAt : undefined) ?? r?.updatedAt ?? requestedAt.get(p.course.id) ?? u.createdAt,
      };
      rows.push(row);
      byKey.set(row.key, row);
    }
  }

  // Online checkouts that were opened but never paid: a lead worth a call.
  for (const o of orders) {
    if (o.status !== "created") continue;
    const key = `${o.userId}:${o.courseId}`;
    const existing = byKey.get(key);
    if (existing) {
      if (existing.status === "pending" && (!existing.checkoutStarted || o.createdAt > existing.checkoutStarted)) {
        existing.checkoutStarted = o.createdAt;
        existing.orderId ??= o.orderId;
      }
      continue;
    }
    const u = userById.get(o.userId);
    if (!u) continue;
    const course = courseById.get(o.courseId);
    const row: LedgerRow = {
      key,
      userId: u.id,
      name: fullName(u),
      email: u.email,
      place: placeOf(u),
      segment: course ? segmentOfCourse(course) : segmentOfAccount(u.accountType),
      courseId: o.courseId,
      courseTitle: course?.title ?? o.courseTitle,
      status: "pending",
      enrolled: u.assignedCourses.includes(o.courseId),
      due: o.amount / 100,
      ...(o.promo ? { promo: o.promo.code } : {}),
      orderId: o.orderId,
      date: o.createdAt,
      checkoutStarted: o.createdAt,
    };
    rows.push(row);
    byKey.set(key, row);
  }
  return rows;
}

// ---------- Filters (shared by the page and its CSV download) ----------

export const LEDGER_STATUSES = ["all", "paid", "pending", "checkout", "waived"] as const;
export type LedgerStatus = (typeof LEDGER_STATUSES)[number];
export const LEDGER_STATUS_LABEL: Record<LedgerStatus, string> = { all: "All records", paid: "Paid", pending: "Pending dues", checkout: "Checkout not finished", waived: "Fee waived" };

export const PERIODS = ["all", "this-month", "last-month", "30d", "fy"] as const;
export type Period = (typeof PERIODS)[number];
export const PERIOD_LABEL: Record<Period, string> = { all: "All time", "this-month": "This month", "last-month": "Last month", "30d": "Last 30 days", fy: "This financial year" };

export const LEDGER_SORTS = ["date", "amount", "learner", "course"] as const;
export type LedgerSort = (typeof LEDGER_SORTS)[number];

export type LedgerFilters = { status: LedgerStatus; period: Period; course: string; method: "" | "online" | "recorded"; q: string; sort: LedgerSort; dir: "asc" | "desc" };

const pick = <T extends string>(v: string | null | undefined, allowed: readonly T[], fallback: T): T => (v && (allowed as readonly string[]).includes(v) ? (v as T) : fallback);

export function readLedgerFilters(get: (k: string) => string | null | undefined): LedgerFilters {
  const method = get("method");
  return {
    status: pick(get("status"), LEDGER_STATUSES, "all"),
    period: pick(get("period"), PERIODS, "all"),
    course: (get("course") ?? "").slice(0, 120),
    method: method === "online" || method === "recorded" ? method : "",
    q: (get("q") ?? "").trim().toLowerCase().slice(0, 100),
    sort: pick(get("sort"), LEDGER_SORTS, "date"),
    dir: get("dir") === "asc" ? "asc" : "desc",
  };
}

/** Query string for the filters, leaving defaults out. */
export function ledgerQuery(f: LedgerFilters, patch: Partial<LedgerFilters> = {}) {
  const v = { ...f, ...patch };
  const qs = new URLSearchParams();
  if (v.status !== "all") qs.set("status", v.status);
  if (v.period !== "all") qs.set("period", v.period);
  if (v.course) qs.set("course", v.course);
  if (v.method) qs.set("method", v.method);
  if (v.q) qs.set("q", v.q);
  if (v.sort !== "date") qs.set("sort", v.sort);
  if (v.dir !== "desc") qs.set("dir", v.dir);
  return qs.toString();
}

/** IST calendar parts, so months and financial years turn over at Indian midnight. */
const IST_MS = 5.5 * 3_600_000;
const ist = (t: number) => new Date(t + IST_MS);
export const monthKey = (iso: string | number) => ist(new Date(iso).getTime()).toISOString().slice(0, 7);

function periodRange(p: Period, now: number): [number, number] | null {
  if (p === "all") return null;
  const d = ist(now);
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth();
  const at = (yy: number, mm: number) => Date.UTC(yy, mm, 1) - IST_MS;
  if (p === "this-month") return [at(y, m), now + 1];
  if (p === "last-month") return [at(y, m - 1), at(y, m)];
  if (p === "30d") return [now - 30 * 86_400_000, now + 1];
  const fyStart = m >= 3 ? y : y - 1; // Indian financial year: April to March
  return [at(fyStart, 3), now + 1];
}

/** Every filter except status: what the summary tiles count. */
export function scopeRows(rows: LedgerRow[], f: LedgerFilters, now: number) {
  const range = periodRange(f.period, now);
  return rows.filter((r) => {
    if (f.course && r.courseId !== f.course) return false;
    if (f.method === "online" && !(r.method === "cashfree" || r.method === "razorpay")) return false;
    if (f.method === "recorded" && r.method !== "recorded") return false;
    if (range) {
      const t = new Date(r.date).getTime();
      if (t < range[0] || t >= range[1]) return false;
    }
    if (f.q && !`${r.name} ${r.email} ${r.courseTitle} ${r.reference ?? ""} ${r.orderId ?? ""} ${r.promo ?? ""} ${r.place ?? ""}`.toLowerCase().includes(f.q)) return false;
    return true;
  });
}

export function statusMatch(r: LedgerRow, s: LedgerStatus) {
  return s === "all" || (s === "checkout" ? r.status === "pending" && !!r.checkoutStarted : r.status === s);
}

export function sortRows(rows: LedgerRow[], f: LedgerFilters) {
  const sign = f.dir === "asc" ? 1 : -1;
  const amount = (r: LedgerRow) => r.paid ?? r.due;
  const cmp: Record<LedgerSort, (a: LedgerRow, b: LedgerRow) => number> = {
    date: (a, b) => a.date.localeCompare(b.date),
    amount: (a, b) => amount(a) - amount(b),
    learner: (a, b) => a.name.localeCompare(b.name, "en-IN"),
    course: (a, b) => a.courseTitle.localeCompare(b.courseTitle, "en-IN"),
  };
  return [...rows].sort((a, b) => sign * cmp[f.sort](a, b) || b.date.localeCompare(a.date));
}

export function ledgerSummary(rows: LedgerRow[]) {
  const sum = (xs: LedgerRow[], f: (r: LedgerRow) => number) => Math.round(xs.reduce((s, r) => s + f(r), 0) * 100) / 100;
  const paid = rows.filter((r) => r.status === "paid");
  const pending = rows.filter((r) => r.status === "pending");
  const waived = rows.filter((r) => r.status === "waived");
  const online = paid.filter((r) => r.method === "cashfree" || r.method === "razorpay");
  const recorded = paid.filter((r) => r.method === "recorded");
  return {
    collected: sum(paid, (r) => r.paid ?? 0),
    paidCount: paid.length,
    pendingDue: sum(pending, (r) => r.due),
    pendingCount: pending.length,
    checkoutCount: pending.filter((r) => r.checkoutStarted).length,
    waivedValue: sum(waived, (r) => r.due),
    waivedCount: waived.length,
    online: sum(online, (r) => r.paid ?? 0),
    onlineCount: online.length,
    recorded: sum(recorded, (r) => r.paid ?? 0),
    recordedCount: recorded.length,
  };
}

/** Fees collected per IST month for the last `n` months, oldest first. */
export function monthlyCollected(rows: LedgerRow[], now: number, n = 12) {
  const d = ist(now);
  const months = Array.from({ length: n }, (_, i) => {
    const t = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - (n - 1 - i), 1);
    return new Date(t).toISOString().slice(0, 7);
  });
  const total = new Map(months.map((m) => [m, { amount: 0, count: 0 }]));
  for (const r of rows) {
    if (r.status !== "paid" || !r.paid) continue;
    const slot = total.get(monthKey(r.date));
    if (slot) {
      slot.amount = Math.round((slot.amount + r.paid) * 100) / 100;
      slot.count++;
    }
  }
  return months.map((m) => ({ month: m, ...total.get(m)! }));
}

export const monthLabel = (m: string, style: "short" | "long" = "short") =>
  new Date(`${m}-01T00:00:00Z`).toLocaleDateString("en-IN", { month: style, year: style === "long" ? "numeric" : "2-digit", timeZone: "UTC" });

// ---------- Course-wise report ----------

export type CourseReportRow = {
  course: Pick<Course, "id" | "title" | "price" | "platformFee" | "category" | "disabled">;
  segment: Segment;
  enrolled: number;
  /** Asked to join, not enrolled yet. */
  requested: number;
  started: number;
  completed: number;
  paidCount: number;
  collected: number;
  pendingCount: number;
  pendingDue: number;
  waivedCount: number;
  checkoutCount: number;
};

export function courseReport(users: StoredUser[], catalog: Catalog, ledger: LedgerRow[]): CourseReportRow[] {
  const orientation = new Set(catalog.programs.filter((p) => p.orientation).map((p) => p.id));
  const money = new Map<string, LedgerRow[]>();
  for (const r of ledger) money.set(r.courseId, [...(money.get(r.courseId) ?? []), r]);

  return catalog.courses
    .filter((c) => !orientation.has(c.programId))
    .map((c) => {
      const enrolledUsers = users.filter((u) => u.assignedCourses.includes(c.id));
      const s = ledgerSummary(money.get(c.id) ?? []);
      return {
        course: { id: c.id, title: c.title, price: c.price, category: c.category, disabled: c.disabled },
        segment: segmentOfCourse(c),
        enrolled: enrolledUsers.length,
        requested: users.filter((u) => !u.assignedCourses.includes(c.id) && u.requests.some((r) => r.courseId === c.id)).length,
        started: enrolledUsers.filter((u) => (u.progress[c.id]?.length ?? 0) > 0).length,
        completed: enrolledUsers.filter((u) => isCourseComplete(u, c)).length,
        paidCount: s.paidCount,
        collected: s.collected,
        pendingCount: s.pendingCount,
        pendingDue: s.pendingDue,
        waivedCount: s.waivedCount,
        checkoutCount: s.checkoutCount,
      };
    })
    // Retired courses only while someone is still in them.
    .filter((r) => !r.course.disabled || r.enrolled + r.requested + r.paidCount + r.pendingCount > 0);
}

export const COURSE_SORTS = ["collected", "enrolled", "pending", "completion", "title"] as const;
export type CourseSort = (typeof COURSE_SORTS)[number];

export function sortCourseRows(rows: CourseReportRow[], sort: CourseSort, dir: "asc" | "desc") {
  const sign = dir === "asc" ? 1 : -1;
  const rate = (r: CourseReportRow) => (r.enrolled ? r.completed / r.enrolled : -1);
  const key: Record<CourseSort, (a: CourseReportRow, b: CourseReportRow) => number> = {
    collected: (a, b) => a.collected - b.collected,
    enrolled: (a, b) => a.enrolled - b.enrolled,
    pending: (a, b) => a.pendingDue - b.pendingDue,
    completion: (a, b) => rate(a) - rate(b),
    title: (a, b) => a.course.title.localeCompare(b.course.title, "en-IN"),
  };
  return [...rows].sort((a, b) => sign * key[sort](a, b) || b.enrolled - a.enrolled);
}

/** One learner's line on a course's detail page. */
export type CourseLearnerRow = {
  userId: string;
  name: string;
  email: string;
  place?: string;
  enrolled: boolean;
  joinedAt: string;
  lessonsDone: number;
  lessonsTotal: number;
  completed: boolean;
  lastActive?: string;
  payment?: LedgerRow;
};

export function courseLearners(users: StoredUser[], course: Course, ledger: LedgerRow[]): CourseLearnerRow[] {
  const total = course.modules.flatMap((m) => m.lessons).length;
  const pay = new Map(ledger.filter((r) => r.courseId === course.id).map((r) => [r.userId, r]));
  return users
    .filter((u) => u.assignedCourses.includes(course.id) || u.requests.some((r) => r.courseId === course.id) || pay.has(u.id))
    .map((u) => ({
      userId: u.id,
      name: fullName(u),
      email: u.email,
      place: placeOf(u),
      enrolled: u.assignedCourses.includes(course.id),
      joinedAt: u.requests.find((r) => r.courseId === course.id)?.at ?? pay.get(u.id)?.date ?? u.createdAt,
      lessonsDone: Math.min(total, u.progress[course.id]?.length ?? 0),
      lessonsTotal: total,
      completed: isCourseComplete(u, course),
      lastActive: u.lastActive?.[course.id],
      payment: pay.get(u.id),
    }))
    .sort((a, b) => b.joinedAt.localeCompare(a.joinedAt));
}

/** Quote every cell and neutralise spreadsheet formulas (=, +, -, @) from user input. */
export function csvCell(v: unknown) {
  let s = String(v ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export function csvResponse(name: string, header: string[], lines: unknown[][]) {
  const csv = "\ufeff" + [header, ...lines].map((l) => l.map(csvCell).join(",")).join("\r\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${name}-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
