import type { jsPDF as JsPDF } from "jspdf";
import type { FontKey, ProposalAssets } from "./proposal/pdf";
import type { PromptLibrary } from "./promptLibraries";

/**
 * The prompt-library PDF: A4 portrait, vector text in Poppins (so ₹ and curly quotes print), personalised
 * with the learner's name. Pure: takes the jsPDF constructor and the fonts/logo loaded by proposal/assets.
 */

const C = {
  navy950: "#081a30", navy900: "#0f2a4a", brand: "#0ea5e9", ink: "#0670ab", accent: "#f97316",
  violet: "#7c3aed", violet50: "#f5f3ff", violet200: "#ddd6fe",
  s900: "#0f172a", s700: "#334155", s600: "#475569", s500: "#64748b", s200: "#e2e8f0", sky50: "#f0f9ff", sky100: "#e0f2fe",
  emerald: "#047857", white: "#ffffff", slate300: "#cbd5e1",
};
const rgb = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

const W = 210, H = 297, M = 18, CW = W - 2 * M, TOP = 24, BOTTOM = 278;
const PT = 0.3528;
const FONT: Record<FontKey, [string, string]> = {
  regular: ["Poppins", "normal"], medium: ["PoppinsMedium", "normal"], semibold: ["PoppinsSemiBold", "normal"], bold: ["Poppins", "bold"], italic: ["Poppins", "italic"],
};
const FILES: Record<FontKey, string> = { regular: "Poppins-Regular.ttf", medium: "Poppins-Medium.ttf", semibold: "Poppins-SemiBold.ttf", bold: "Poppins-Bold.ttf", italic: "Poppins-Italic.ttf" };

type T = { size: number; font?: FontKey; color?: string; lh?: number };

export function buildPromptLibraryPdf(JsPDFCtor: typeof JsPDF, lib: PromptLibrary, opts: { learner: string; courseTitle: string; siteUrl: string }, assets: ProposalAssets): JsPDF {
  const doc = new JsPDFCtor({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
  for (const k of Object.keys(FILES) as FontKey[]) {
    doc.addFileToVFS(FILES[k], assets.fonts[k]);
    doc.addFont(FILES[k], FONT[k][0], FONT[k][1]);
  }
  doc.setProperties({ title: lib.title, subject: opts.courseTitle, author: "NextGen Educator", creator: "NextGen Educator" });

  const set = (o: T) => {
    doc.setFont(...FONT[o.font ?? "regular"]);
    doc.setFontSize(o.size);
    doc.setTextColor(...rgb(o.color ?? C.s700));
  };
  const lh = (o: T) => o.size * PT * (o.lh ?? 1.45);
  /** Wraps text to a width, keeping the author's own line breaks. */
  const wrap = (text: string, w: number, o: T) => {
    set(o);
    return text.split("\n").flatMap((p) => (p.trim() ? (doc.splitTextToSize(p, w) as string[]) : [""]));
  };
  /** Draws wrapped lines with their first baseline at y; returns the y below the block. */
  const lines = (ls: string[], x: number, y: number, o: T) => {
    set(o);
    ls.forEach((l, i) => doc.text(l, x, y + i * lh(o)));
    return y + ls.length * lh(o);
  };

  // ── Cover band ──
  doc.setFillColor(...rgb(C.navy950));
  doc.rect(0, 0, W, 70, "F");
  doc.setFillColor(...rgb(C.brand));
  doc.rect(0, 70, W, 1.6, "F");
  const logoH = 9;
  doc.addImage(assets.logoDark.data, "PNG", M, 13, logoH * assets.logoDark.ratio, logoH, undefined, "FAST");
  set({ size: 8.5, font: "semibold", color: C.brand });
  doc.setCharSpace(0.6);
  doc.text("FREE PROMPT LIBRARY", M, 34);
  doc.setCharSpace(0);
  let y = lines(wrap(lib.title, CW, { size: 19, font: "bold" }), M, 43, { size: 19, font: "bold", color: C.white, lh: 1.2 });
  y = lines(wrap(`Included with: ${opts.courseTitle}`, CW, { size: 9 }), M, y + 1, { size: 9, color: C.slate300 });
  set({ size: 9, font: "medium", color: C.white });
  doc.text(`Prepared for ${opts.learner}`, M, Math.min(y + 3, 66));

  // ── Intro and rules ──
  y = 82;
  y = lines(wrap(lib.intro, CW, { size: 10.5 }), M, y, { size: 10.5, color: C.s700 }) + 4;

  const ruleO: T = { size: 9.5, color: C.s700, lh: 1.4 };
  const ruleLines = lib.rules.map((r) => wrap(r, CW - 16, ruleO));
  const rulesH = 12 + ruleLines.reduce((n, ls) => n + ls.length * lh(ruleO) + 1.6, 0);
  doc.setFillColor(...rgb(C.sky50));
  doc.setDrawColor(...rgb(C.sky100));
  doc.roundedRect(M, y, CW, rulesH, 3, 3, "FD");
  set({ size: 10.5, font: "semibold", color: C.navy900 });
  doc.text("Before you start: the golden rules", M + 6, y + 7.5);
  let ry = y + 13.5;
  for (const ls of ruleLines) {
    doc.setFillColor(...rgb(C.brand));
    doc.circle(M + 8, ry - 1.1, 0.9, "F");
    ry = lines(ls, M + 11, ry, ruleO) + 1.6;
  }
  y += rulesH + 9;

  // ── Prompts ──
  const titleO: T = { size: 12.5, font: "semibold", color: C.navy900, lh: 1.25 };
  const whenO: T = { size: 9.5, font: "italic", color: C.s600 };
  const promptO: T = { size: 10, color: C.s900, lh: 1.5 };
  const tipO: T = { size: 9, font: "medium", color: C.emerald };
  const textX = M + 11, textW = CW - 11, boxPad = 4.5;

  lib.prompts.forEach((p, i) => {
    const tl = wrap(p.title, textW, titleO);
    const wl = wrap(`Use it when: ${p.when}`, textW, whenO);
    const pl = wrap(p.prompt, textW - 2 * boxPad, promptO);
    const tipL = p.tip ? wrap(`Tip: ${p.tip}`, textW, tipO) : [];
    const boxH = pl.length * lh(promptO) + 2 * boxPad - 1;
    const h = tl.length * lh(titleO) + wl.length * lh(whenO) + 3 + boxH + (tipL.length ? 3 + tipL.length * lh(tipO) : 0) + 9;
    if (y + h > BOTTOM && y > TOP + 10) {
      doc.addPage();
      y = TOP + 6;
    }
    // number badge
    doc.setFillColor(...rgb(C.violet));
    doc.circle(M + 4, y + 0.6, 4, "F");
    set({ size: 9.5, font: "bold", color: C.white });
    const n = String(i + 1);
    doc.text(n, M + 4 - doc.getTextWidth(n) / 2, y + 2);

    let by = lines(tl, textX, y + 2, titleO);
    by = lines(wl, textX, by + 0.5, whenO) + 1.5;
    doc.setFillColor(...rgb(C.violet50));
    doc.setDrawColor(...rgb(C.violet200));
    doc.roundedRect(textX, by, textW, boxH, 2.5, 2.5, "FD");
    lines(pl, textX + boxPad, by + boxPad + promptO.size * PT * 0.8, promptO);
    by += boxH;
    if (tipL.length) by = lines(tipL, textX, by + 4.5, tipO) - 1.5;
    y = by + 9;
  });

  // ── Write your own ──
  const stepO: T = { size: 10, color: C.s700, lh: 1.4 };
  const exO: T = { size: 9.5, font: "italic", color: C.s600 };
  const stepLines = lib.recipe.steps.map(([, what]) => wrap(what, CW - 52, stepO));
  const exLines = wrap(lib.recipe.example, CW - 12, exO);
  const recipeH = 15 + stepLines.reduce((n, ls) => n + ls.length * lh(stepO) + 2, 0) + 3 + exLines.length * lh(exO) + 4;
  if (y + recipeH > BOTTOM) {
    doc.addPage();
    y = TOP + 6;
  }
  doc.setFillColor(...rgb(C.navy900));
  doc.roundedRect(M, y, CW, recipeH, 3, 3, "F");
  set({ size: 12, font: "semibold", color: C.white });
  doc.text(lib.recipe.title, M + 6, y + 9);
  let sy = y + 16;
  lib.recipe.steps.forEach(([name], i) => {
    set({ size: 10, font: "semibold", color: C.brand });
    doc.text(`${i + 1}. ${name}`, M + 6, sy);
    sy = lines(stepLines[i], M + 46, sy, { ...stepO, color: C.slate300 }) + 2;
  });
  lines(exLines, M + 6, sy + 3, { ...exO, color: C.white });

  // ── Running header and footer ──
  const pages = doc.getNumberOfPages();
  for (let pg = 1; pg <= pages; pg++) {
    doc.setPage(pg);
    if (pg > 1) {
      set({ size: 8, font: "medium", color: C.s500 });
      doc.text(lib.title, M, 13);
      doc.setDrawColor(...rgb(C.s200));
      doc.setLineWidth(0.3);
      doc.line(M, 16, W - M, 16);
    }
    doc.setDrawColor(...rgb(C.s200));
    doc.setLineWidth(0.3);
    doc.line(M, H - 14, W - M, H - 14);
    set({ size: 7.5, color: C.s500 });
    doc.text(`NextGen Educator · For the personal use of ${opts.learner} · ${opts.siteUrl.replace(/^https?:\/\//, "")}`, M, H - 9);
    const pn = `Page ${pg} of ${pages}`;
    doc.text(pn, W - M - doc.getTextWidth(pn), H - 9);
  }
  return doc;
}
