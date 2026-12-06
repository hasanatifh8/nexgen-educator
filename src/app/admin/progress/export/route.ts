import { getCatalog } from "@/lib/catalogStore";
import { getCurrentUser } from "@/lib/dal";
import { applyFilters, progressRows, readFilters } from "@/lib/progressReport";
import { listUsers } from "@/lib/users";

/** CSV of the learner progress report, with the same filters as the page (admins only). */
export async function GET(req: Request) {
  const admin = await getCurrentUser();
  if (!admin?.isAdmin) return new Response("Not found", { status: 404 });
  const sp = Object.fromEntries(new URL(req.url).searchParams);
  const [users, catalog] = await Promise.all([listUsers(), getCatalog()]);
  const rows = applyFilters(progressRows(users, catalog), readFilters(sp));

  // Quote every cell and neutralise spreadsheet formulas (=, +, -, @) from user input.
  const cell = (v: unknown) => {
    let s = String(v ?? "");
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
  };
  const day = (d?: string | number) => (d ? new Date(d).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" }) : "");
  const header = ["Learner", "Email", "Course", "Programme", "Lessons done", "Lessons total", "Progress %", "Status", "Exam", "Attempts", "Best score", "Certificate ID", "Last active"];
  const lines = rows.map((r) =>
    [
      r.name, r.email, r.courseTitle, r.orientation ? "Mandatory orientation" : r.programTitle, r.done, r.total, r.percent, r.status, r.exam, r.attempts,
      r.bestTotal ? `${r.bestScore}/${r.bestTotal}` : "", r.credentialId ?? "", day(r.lastActive ?? r.lastAttemptAt),
    ].map(cell).join(","),
  );
  const csv = "﻿" + [header.map(cell).join(","), ...lines].join("\r\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="learner-progress-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
