import type { Report } from "./report";

export type ReportPdfInput = {
  student: { name: string; className: string; school: string; date: string };
  report: Report;
  standing: { big: string; label: string; small: string };
  score: { points: number; max: number; correct: number };
};

const rgb = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const NAVY = "#0f2a4a", INK = "#334155", MUTED = "#64748b", VIOLET = "#6d28d9";
const M = 18, W = 210, TW = W - M * 2;

/** The 2-page A4 report card. Page 1: who you are. Page 2: what to do next. */
export async function buildReportPdf({ student, report, standing, score }: ReportPdfInput) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4", compress: true });
  /** Writes wrapped text and returns the y just below it. */
  const write = (t: string, x: number, y: number, o: { size?: number; bold?: boolean; color?: string; width?: number } = {}) => {
    const { size = 11, bold = false, color = INK, width = TW } = o;
    doc.setFont("helvetica", bold ? "bold" : "normal").setFontSize(size).setTextColor(...rgb(color));
    const lines = doc.splitTextToSize(t, width) as string[];
    const lh = size * 0.3528 * 1.4;
    lines.forEach((l, i) => doc.text(l, x, y + i * lh));
    return y + lines.length * lh;
  };
  const box = (x: number, y: number, w: number, h: number, fill: string) => doc.setFillColor(...rgb(fill)).roundedRect(x, y, w, h, 3, 3, "F");
  const footer = (page: number) => {
    write("BrainMap AI is for fun and self-discovery. It is not an IQ, medical or psychological test.", M, 286, { size: 8, color: MUTED });
    doc.text(`Page ${page} of 2`, W - M, 286, { align: "right" });
  };

  // ── Page 1 ──
  doc.setFillColor(...rgb(NAVY)).rect(0, 0, W, 44, "F");
  write("BrainMap AI", M, 19, { size: 24, bold: true, color: "#ffffff" });
  write("Personal Report Card", M, 28, { size: 12, color: "#ddd6fe" });
  write("NextGen Educator", M, 36, { size: 9, color: "#cbd5e1" });
  let y = write(student.name, M, 58, { size: 18, bold: true, color: NAVY });
  y = write([`Class ${student.className}`, student.school, student.date].filter(Boolean).join("  ·  "), M, y, { size: 10.5, color: MUTED });

  y += 5;
  box(M, y, TW, 47, "#f5f3ff");
  write("Your Brain Style", M + 7, y + 9, { size: 10, color: MUTED });
  write(report.style, M + 7, y + 19, { size: 24, bold: true, color: VIOLET });
  write(report.styleText, M + 7, y + 29, { width: TW - 14 });
  y += 53;
  box(M, y, TW, 39, "#fffbeb");
  write(standing.label, M + 7, y + 9, { size: 10, color: MUTED });
  write(standing.big, M + 7, y + 18, { size: 18, bold: true, color: NAVY });
  write(`${standing.small} (On ${new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })})`, M + 7, y + 26, { size: 9.5, width: TW - 14 });
  y += 51;
  y = write("Your 5 brain skills", M, y, { size: 15, bold: true, color: NAVY }) + 3;
  for (const b of report.bars) {
    write(b.name, M, y + 3, { size: 11, bold: true, color: NAVY });
    doc.setFont("helvetica", "normal").setFontSize(10).setTextColor(...rgb(INK)).text(`${b.band}  ·  ${b.pct}%`, W - M, y + 3, { align: "right" });
    doc.setFillColor(...rgb("#e2e8f0")).roundedRect(M, y + 5.5, TW, 4, 2, 2, "F");
    doc.setFillColor(...rgb(b.color)).roundedRect(M, y + 5.5, Math.max(4, (TW * b.pct) / 100), 4, 2, 2, "F");
    y += 15.5;
  }
  write(`${score.points} of ${score.max} points  ·  ${score.correct} of 20 questions right. Each bar comes from four puzzles: a friendly hint, not a verdict.`, M, y + 2, { size: 9, color: MUTED });
  footer(1);

  // ── Page 2 ──
  doc.addPage();
  doc.setFillColor(...rgb(NAVY)).rect(0, 0, W, 24, "F");
  write(`${student.name}: my simple study plan`, M, 15.5, { size: 15, bold: true, color: "#ffffff", width: TW });
  y = write("3 study tips for you", M, 38, { size: 15, bold: true, color: NAVY }) + 2;
  report.tips.forEach((t, i) => {
    doc.setFillColor(...rgb("#ede9fe")).circle(M + 4, y + 2, 4, "F");
    doc.setFont("helvetica", "bold").setFontSize(11).setTextColor(...rgb(VIOLET)).text(String(i + 1), M + 4, y + 3.3, { align: "center" });
    y = write(t, M + 13, y + 3, { width: TW - 13 }) + 4;
  });
  y = write("2 AI prompts, ready to use", M, y + 6, { size: 15, bold: true, color: NAVY });
  y = write("Replace the words in [brackets]. Never share your address, phone number or passwords with an AI app.", M, y, { size: 9.5, color: MUTED }) + 2;
  for (const p of report.prompts) {
    doc.setFont("helvetica", "normal").setFontSize(11);
    const h = (doc.splitTextToSize(p.body, TW - 14) as string[]).length * 5.44 + 17;
    box(M, y, TW, h, "#f5f3ff");
    write(p.title, M + 7, y + 8.5, { size: 11.5, bold: true, color: NAVY });
    write(p.body, M + 7, y + 15.5, { width: TW - 14 });
    y += h + 5;
  }
  y += 3;
  doc.setFont("helvetica", "normal").setFontSize(11);
  const hh = (doc.splitTextToSize(report.habit.body, TW - 14) as string[]).length * 5.44 + 25;
  box(M, y, TW, hh, "#fffbeb");
  write("For parents: one daily habit, no screens", M + 7, y + 9, { size: 13, bold: true, color: NAVY });
  write(report.habit.title, M + 7, y + 17, { bold: true, color: "#92400e" });
  write(report.habit.body, M + 7, y + 23.5, { width: TW - 14 });
  footer(2);
  doc.setProperties({ title: `BrainMap AI report card: ${student.name}`, author: "NextGen Educator" });
  return doc;
}

export async function downloadReportPdf(d: ReportPdfInput) {
  (await buildReportPdf(d)).save(`BrainMap-AI-Report-${d.student.name.replace(/[^\p{L}\p{N}]+/gu, "-")}.pdf`);
}
