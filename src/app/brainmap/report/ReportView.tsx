"use client";

import { useRef, useState } from "react";
import Certificate, { useEffectiveSettings } from "@/components/Certificate";
import CertificateDownload from "@/components/CertificateDownload";
import { IconCheck, IconDownload, IconHome, IconLightbulb, IconSparkles, IconStar } from "@/components/Icons";
import { PERCENTILE_FROM, type Report, type Standing } from "@/lib/brainmap/report";
import type { ReportPdfInput } from "@/lib/brainmap/reportPdf";
import type { CertificateData } from "@/lib/certificate/design";
import { verifyUrl, type SiteSettings } from "@/lib/siteSettings";

type Props = {
  student: { name: string; className: string; school: string; date: string };
  report: Report;
  score: { points: number; max: number; correct: number };
  standing: Standing | null;
  certificate: CertificateData | null;
  settings: SiteSettings;
};

const count = (n: number) => n.toLocaleString("en-IN");

/** Rank for the top of the class, otherwise a badge: what the page and the PDF both say. */
export function standingText(s: Standing | null, badge: string) {
  if (!s) return { big: badge, label: "Strength badge", small: "Admin preview: not ranked." };
  const among = `${count(s.of)} Class ${s.className} ${s.of === 1 ? "student" : "students"} so far`;
  const pct = s.percentile !== undefined ? `Percentile ${s.percentile}: ahead of ${s.percentile}% of Class ${s.className} students who have taken this test. ` : "";
  const later = s.early ? `Percentiles begin once ${PERCENTILE_FROM} students of your class have finished.` : "Ranks move as more students join.";
  return s.rank
    ? { big: `Rank ${count(s.rank)}`, label: "All India Rank", small: `Among ${among}. ${pct}${later}` }
    : { big: badge, label: "Your strength badge", small: `Earned among ${among}. ${pct}${s.early ? later : ""}`.trim() };
}

export default function ReportView({ student, report, score, standing, certificate, settings }: Props) {
  const st = standingText(standing, report.badge);
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <section className="grid gap-8 rounded-3xl bg-gradient-to-br from-navy-900 to-violet-900 p-6 text-white sm:p-10 md:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="text-violet-200">{student.name}, your Brain Style is</p>
          <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">{report.style}</h1>
          <p className="mt-4 max-w-xl text-lg text-slate-200">{report.styleText}</p>
          <p className="mt-4 text-sm text-violet-200">{score.points} of {score.max} points · {score.correct} of 20 right · {student.date}</p>
        </div>
        <div className="self-center rounded-2xl bg-white/10 p-6 ring-1 ring-white/20">
          <p className="flex items-center gap-2 text-sm font-semibold text-amber-300"><IconStar className="h-5 w-5" /> {st.label}</p>
          <p className="mt-1 font-display text-3xl font-bold">{st.big}</p>
          <p className="mt-2 text-sm text-slate-200">{st.small}</p>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold text-navy-900">Your 5 brain skills</h2>
          <ul className="mt-5 space-y-5">
            {report.bars.map((b) => (
              <li key={b.id}>
                <p className="flex items-baseline justify-between gap-3"><span className="font-semibold text-navy-900">{b.name}</span><span className="text-sm text-slate-600">{b.band} · <span className="font-semibold tabular-nums">{b.pct}%</span></span></p>
                <div className="mt-2 h-3 rounded-full bg-slate-100"><div className="h-full rounded-full" style={{ width: `${Math.max(3, b.pct)}%`, background: b.color }} /></div>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-sm text-slate-500">Each bar comes from four puzzles, so read it as a friendly hint. Skills grow with practice.</p>
        </section>

        <section className="card p-6 sm:p-8">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold text-navy-900"><IconLightbulb className="h-5 w-5 text-amber-600" /> 3 study tips for you</h2>
          <ol className="mt-5 space-y-5">
            {report.tips.map((t, i) => (
              <li key={t} className="flex gap-4"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-violet-100 font-display font-bold text-violet-800">{i + 1}</span><span className="text-slate-700">{t}</span></li>
            ))}
          </ol>
        </section>
      </div>

      <section className="card p-6 sm:p-8">
        <h2 className="flex items-center gap-2 font-display text-xl font-bold text-navy-900"><IconSparkles className="h-5 w-5 text-violet-700" /> 2 AI prompts, ready to use</h2>
        <p className="mt-1 text-slate-600">Replace the words in [brackets], then paste into any AI app. Never share your address, phone number or passwords with it.</p>
        <div className="mt-5 grid gap-4 md:grid-cols-2">{report.prompts.map((p) => <PromptBox key={p.title} {...p} />)}</div>
      </section>

      <section className="flex flex-col gap-4 rounded-2xl bg-amber-50 p-6 ring-1 ring-amber-200 sm:flex-row sm:p-8">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-white text-amber-700 ring-1 ring-amber-200"><IconHome className="h-6 w-6" /></span>
        <div>
          <h2 className="font-display text-xl font-bold text-navy-900">For parents: one daily habit, no screens</h2>
          <p className="mt-1.5 text-slate-700"><strong className="text-navy-900">{report.habit.title}.</strong> {report.habit.body}</p>
        </div>
      </section>

      <Downloads data={{ student, report, standing: st, score }} />
      {certificate && <CertificateBlock data={certificate} settings={settings} style={report.style} />}
      <p className="pb-4 text-center text-sm text-slate-500">BrainMap AI is for fun and self-discovery. It is not an IQ, medical or psychological test.</p>
    </div>
  );
}

function PromptBox({ title, body }: { title: string; body: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex flex-col rounded-xl bg-violet-50 p-5 ring-1 ring-violet-100">
      <h3 className="font-semibold text-navy-900">{title}</h3>
      <p className="mt-2 flex-1 text-slate-700">{body}</p>
      <button type="button" className="btn-secondary mt-4 self-start"
        onClick={() => void navigator.clipboard?.writeText(body).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2500); }, () => {})}>
        {copied ? <><IconCheck className="h-4 w-4 text-emerald-700" /> Copied</> : "Copy prompt"}
      </button>
    </div>
  );
}

function Downloads({ data }: { data: ReportPdfInput }) {
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");
  return (
    <section className="card flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
      <div>
        <h2 className="font-display text-xl font-bold text-navy-900">Keep your report card</h2>
        <p className="mt-1 text-slate-600">Two pages, ready to print for home or school.</p>
        {state === "failed" && <p role="alert" className="mt-1 text-sm text-red-700">We couldn’t make the PDF. Please try again.</p>}
      </div>
      <button type="button" disabled={state === "busy"} className="btn-primary shrink-0 px-6 py-3"
        onClick={async () => {
          setState("busy");
          try {
            await (await import("@/lib/brainmap/reportPdf")).downloadReportPdf(data);
            setState("idle");
          } catch (e) {
            console.error(e);
            setState("failed");
          }
        }}>
        <IconDownload className="h-4 w-4" /> {state === "busy" ? "Preparing PDF…" : "Download report card (PDF)"}
      </button>
    </section>
  );
}

/** The on-screen certificate as a PNG, for sharing as a picture. */
async function certificatePng(svg: SVGSVGElement): Promise<File> {
  const copy = svg.cloneNode(true) as SVGSVGElement;
  const [w, h] = [1782, 1260]; // 6 px per mm of the A4 page
  copy.setAttribute("width", String(w));
  copy.setAttribute("height", String(h));
  copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  copy.removeAttribute("class");
  // Page fonts can't be reached from a stand-alone image; the named system fonts that follow can.
  const xml = new XMLSerializer().serializeToString(copy).replaceAll("var(--font-inter), ", "");
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;
  await img.decode();
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  canvas.getContext("2d")!.drawImage(img, 0, 0, w, h);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/png"));
  if (!blob) throw new Error("No image");
  return new File([blob], "BrainMap-AI-certificate.png", { type: "image/png" });
}

function CertificateBlock({ data, settings, style }: { data: CertificateData; settings: SiteSettings; style: string }) {
  const s = useEffectiveSettings(settings);
  const box = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const share = async () => {
    setBusy(true);
    const link = s.siteUrl && !data.sample ? ` ${verifyUrl(s.siteUrl, data.credentialId)}` : "";
    const text = `I took the BrainMap AI test! My Brain Style: ${style}.${link}`;
    try {
      // Phones: share the certificate itself as a picture. Elsewhere: WhatsApp with the verification link.
      const svg = box.current?.querySelector("svg");
      const file = svg && typeof navigator.canShare === "function" ? await certificatePng(svg).catch(() => null) : null;
      if (file && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], text });
      else window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
    } catch {
      // The student closed the share sheet.
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className="card p-6 sm:p-8">
      <h2 className="font-display text-xl font-bold text-navy-900">Your certificate</h2>
      <p className="mt-1 text-slate-600">Anyone can scan the QR code to check that it is real. It shows your name and Brain Style there, never your marks, class or school.</p>
      <div ref={box} className="mx-auto mt-6 max-w-3xl"><Certificate data={data} settings={settings} /></div>
      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
        <CertificateDownload data={data} settings={settings} className="btn-primary px-6 py-3" label="Download certificate (PDF)" />
        <button type="button" onClick={() => void share()} disabled={busy} className="btn bg-emerald-700 px-6 py-3 text-white hover:bg-emerald-800">{busy ? "Opening…" : "Share on WhatsApp"}</button>
      </div>
    </section>
  );
}
