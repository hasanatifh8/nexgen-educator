"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { IconCheck, IconDownload, IconImage, IconX } from "@/components/Icons";
import { formatINR } from "@/lib/catalog";
import { POSTER_LIMITS, defaultEyebrow, type PosterErrors, type PosterInput } from "@/lib/posters/types";
import { Field, FormError, inputCls } from "../fields";
import { createPosterCodeAction, posterCodeStatusAction, savePosterAction, uploadPosterLogoAction } from "./actions";
import type { CodeStatus, PosterCourseOption } from "./data";

const AUDIENCE_LABEL: Record<string, string> = { school: "School students", college: "College students", teachers: "Teachers", developers: "Tech careers" };

/** Any image the browser can open → a PNG at most `max` px on its longest side (keeps transparency). */
async function toPng(file: File, max: number): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const k = Math.min(1, max / Math.max(img.naturalWidth || max, img.naturalHeight || max));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round((img.naturalWidth || max) * k));
    canvas.height = Math.max(1, Math.round((img.naturalHeight || max) * k));
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((ok, fail) => canvas.toBlob((b) => (b ? ok(b) : fail(new Error("convert"))), "image/png"));
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function renderPng(input: PosterInput, width: number) {
  const res = await fetch("/admin/posters/render", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ input, width }) });
  if (!res.ok) throw new Error((await res.text()) || "Could not draw the poster.");
  return res.blob();
}

function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export default function PosterEditor({ initial, savedId, courses }: { initial: PosterInput; savedId?: string; courses: PosterCourseOption[] }) {
  const [v, setV] = useState(initial);
  const [id, setId] = useState(savedId ?? null);
  const [eyebrowTouched, setEyebrowTouched] = useState(initial.eyebrow !== defaultEyebrow(initial.partnerName));
  const [errors, setErrors] = useState<PosterErrors>({});
  const [error, setError] = useState<string>();
  const [notice, setNotice] = useState<string>();
  const [preview, setPreview] = useState<string>();
  const [drawing, setDrawing] = useState(false);
  const [previewError, setPreviewError] = useState<string>();
  const [logoBusy, setLogoBusy] = useState(false);
  const [codeStatus, setCodeStatus] = useState<CodeStatus | null>(null);
  const [busy, setBusy] = useState<string>();
  const [pending, start] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);
  // The last print-size render, so "PDF" right after "HD PNG" (or a second click) doesn't redraw it.
  const hdCache = useRef<{ key: string; blob: Blob } | null>(null);

  const set = <K extends keyof PosterInput>(k: K, value: PosterInput[K]) =>
    setV((cur) => {
      const next = { ...cur, [k]: value };
      if (k === "partnerName" && !eyebrowTouched) next.eyebrow = defaultEyebrow(String(value));
      return next;
    });

  // Live preview: redraw shortly after the admin stops typing.
  useEffect(() => {
    if (!v.courseIds.length) return;
    let gone = false;
    const timer = setTimeout(async () => {
      setDrawing(true);
      try {
        const blob = await renderPng(v, 900);
        if (gone) return;
        setPreview((old) => {
          if (old) URL.revokeObjectURL(old);
          return URL.createObjectURL(blob);
        });
        setPreviewError(undefined);
      } catch (e) {
        if (!gone) setPreviewError(e instanceof Error ? e.message : "Could not draw the poster.");
      } finally {
        if (!gone) setDrawing(false);
      }
    }, 650);
    return () => {
      gone = true;
      clearTimeout(timer);
    };
  }, [v]);

  // Check the promo code against Promo codes whenever the offer changes.
  const codeKey = `${v.promoCode}|${v.percent}|${v.courseIds.join(",")}`;
  useEffect(() => {
    let gone = false;
    const timer = setTimeout(async () => {
      const s = v.promoCode ? await posterCodeStatusAction(v.promoCode, v.percent, v.courseIds) : null;
      if (!gone) setCodeStatus(s);
    }, 500);
    return () => {
      gone = true;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- codeKey covers the fields used
  }, [codeKey]);

  const toggleCourse = (cid: string) =>
    set("courseIds", v.courseIds.includes(cid) ? v.courseIds.filter((x) => x !== cid) : v.courseIds.length < POSTER_LIMITS.maxCourses ? [...v.courseIds, cid] : v.courseIds);

  const onLogo = async (file: File | undefined) => {
    if (!file) return;
    setLogoBusy(true);
    setError(undefined);
    try {
      let png = await toPng(file, 1000);
      if (png.size > 900 * 1024) png = await toPng(file, 600);
      const fd = new FormData();
      fd.append("logo", new File([png], "logo.png", { type: "image/png" }));
      const r = await uploadPosterLogoAction(fd);
      if (r.ok) set("logoKey", r.key);
      else setError(r.error);
    } catch {
      setError("That file couldn’t be opened as an image. Try a PNG or JPG.");
    } finally {
      setLogoBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const onSave = () =>
    start(async () => {
      setError(undefined);
      setNotice(undefined);
      const r = await savePosterAction(id, v);
      if (!r.ok) {
        setErrors(r.fieldErrors ?? {});
        setError(r.error);
        return;
      }
      setErrors({});
      setNotice("Saved.");
      if (!id) {
        setId(r.id);
        // Update the address without a navigation, so the editor and its preview stay put.
        window.history.replaceState(null, "", `/admin/posters/${r.id}`);
      }
    });

  const fileBase = `${(v.partnerName || "poster").replace(/[^\w-]+/g, "-").replace(/^-|-$/g, "")}-nextgen-poster`;
  const download = async (kind: "print" | "share" | "pdf") => {
    setBusy(kind);
    setError(undefined);
    try {
      const width = kind === "share" ? 1240 : 2480;
      const key = `${width}:${JSON.stringify(v)}`;
      const blob = hdCache.current?.key === key ? hdCache.current.blob : await renderPng(v, width);
      if (width === 2480) hdCache.current = { key, blob };
      if (kind === "pdf") {
        const { jsPDF } = await import("jspdf");
        const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait", compress: true });
        const data = new Uint8Array(await blob.arrayBuffer());
        pdf.addImage(data, "PNG", 0, 0, 210, 297, undefined, "FAST");
        pdf.save(`${fileBase}.pdf`);
      } else save(blob, `${fileBase}${kind === "share" ? "-whatsapp" : "-print"}.png`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not create the file.");
    } finally {
      setBusy(undefined);
    }
  };

  const createCode = () =>
    start(async () => {
      const r = await createPosterCodeAction(v);
      if (!r.ok) setError(r.error);
      else {
        setCodeStatus(await posterCodeStatusAction(v.promoCode, v.percent, v.courseIds));
        setNotice(`Created the code ${v.promoCode}: ${v.percent}% off the courses on this poster.`);
      }
    });

  // School courses first: they are what schools and coaching centres usually promote.
  const ORDER = ["school", "college", "teachers", "developers"];
  const groups = Object.entries(Object.groupBy(courses, (c) => c.audience)).sort(([a], [b]) => (ORDER.indexOf(a) + 1 || 9) - (ORDER.indexOf(b) + 1 || 9));

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="card space-y-5 p-5 sm:p-6">
        <h2 className="font-display text-lg font-bold text-navy-900">School or coaching centre</h2>
        <Field id="partnerName" label="Name" error={errors.partnerName}>
          <input id="partnerName" value={v.partnerName} onChange={(e) => set("partnerName", e.target.value)} placeholder="Young Minds Academy" className={inputCls(!!errors.partnerName)} />
        </Field>
        <div>
          <p className="text-sm font-semibold text-navy-900">Logo <span className="font-normal text-slate-500">(optional)</span></p>
          <div className="mt-1.5 flex flex-wrap items-center gap-3">
            {v.logoKey ? (
              <span className="inline-flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-800 ring-1 ring-emerald-200"><IconCheck className="h-4 w-4" /> Logo added</span>
            ) : (
              <span className="text-sm text-slate-500">Without a logo, the name is shown instead.</span>
            )}
            <label className={`btn-secondary cursor-pointer px-4 py-2 text-sm ${logoBusy ? "pointer-events-none opacity-60" : ""}`}>
              <IconImage className="h-4 w-4" /> {logoBusy ? "Uploading…" : v.logoKey ? "Change logo" : "Upload logo"}
              <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" className="sr-only" onChange={(e) => onLogo(e.target.files?.[0])} />
            </label>
            {v.logoKey && (
              <button type="button" onClick={() => set("logoKey", "")} className="inline-flex items-center gap-1 text-sm font-semibold text-red-600 hover:underline"><IconX className="h-4 w-4" /> Remove</button>
            )}
          </div>
          <p className="mt-1.5 text-xs text-slate-500">PNG, JPG, WebP or SVG. A logo on a transparent or white background looks best.</p>
        </div>

        <h2 className="border-t border-slate-100 pt-5 font-display text-lg font-bold text-navy-900">Headline</h2>
        <Field id="eyebrow" label="Orange label" hint="Follows the name until you change it">
          <input id="eyebrow" value={v.eyebrow} maxLength={POSTER_LIMITS.eyebrow} onChange={(e) => { setEyebrowTouched(true); set("eyebrow", e.target.value); }} className={inputCls()} />
        </Field>
        <Field id="headline" label="Headline" error={errors.headline}>
          <input id="headline" value={v.headline} maxLength={POSTER_LIMITS.headline} onChange={(e) => set("headline", e.target.value)} className={inputCls(!!errors.headline)} />
        </Field>
        <Field id="subheadline" label="Line under the headline">
          <input id="subheadline" value={v.subheadline} maxLength={POSTER_LIMITS.subheadline} onChange={(e) => set("subheadline", e.target.value)} className={inputCls()} />
        </Field>

        <h2 className="border-t border-slate-100 pt-5 font-display text-lg font-bold text-navy-900">Courses <span className="text-sm font-medium text-slate-500">(up to {POSTER_LIMITS.maxCourses})</span></h2>
        {errors.courseIds && <p className="text-sm font-medium text-red-600">{errors.courseIds}</p>}
        <div className="space-y-4">
          {groups.map(([audience, list]) => (
            <fieldset key={audience}>
              <legend className="text-xs font-bold tracking-wide text-slate-500 uppercase">{AUDIENCE_LABEL[audience] ?? audience}</legend>
              <div className="mt-2 grid gap-2">
                {list!.map((c) => {
                  const at = v.courseIds.indexOf(c.id);
                  const full = at < 0 && v.courseIds.length >= POSTER_LIMITS.maxCourses;
                  return (
                    <label key={c.id} className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm ring-1 transition ${at >= 0 ? "bg-sky-50 ring-sky-300" : "bg-white ring-slate-200 hover:bg-slate-50"} ${full ? "cursor-not-allowed opacity-50" : ""}`}>
                      <input type="checkbox" checked={at >= 0} disabled={full} onChange={() => toggleCourse(c.id)} className="h-4 w-4 accent-sky-700" />
                      <span className="min-w-0 flex-1 font-medium text-navy-900">{c.title}</span>
                      <span className="shrink-0 text-xs text-slate-500">{c.price ? `${formatINR(c.price)} + GST` : "Free"}</span>
                      {at >= 0 && <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-navy-900 text-xs font-bold text-white">{at + 1}</span>}
                    </label>
                  );
                })}
              </div>
            </fieldset>
          ))}
        </div>

        <h2 className="border-t border-slate-100 pt-5 font-display text-lg font-bold text-navy-900">Offer</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="promoCode" label="Promo code (optional)" error={errors.promoCode} hint="Empty = no offer on the poster">
            <input id="promoCode" value={v.promoCode} onChange={(e) => set("promoCode", e.target.value.toUpperCase().replace(/\s+/g, ""))} placeholder="YMAPRAYAG" className={`${inputCls(!!errors.promoCode)} font-mono font-bold tracking-wider`} />
          </Field>
          <Field id="percent" label="Discount (%)" error={errors.percent}>
            <input id="percent" type="number" min={1} max={100} value={v.percent || ""} onChange={(e) => set("percent", Number(e.target.value))} className={inputCls(!!errors.percent)} />
          </Field>
        </div>
        {codeStatus && (
          <div className={`flex flex-wrap items-center justify-between gap-3 rounded-lg px-3.5 py-2.5 text-sm ring-1 ${codeStatus.tone === "ok" ? "bg-emerald-50 text-emerald-800 ring-emerald-200" : "bg-amber-50 text-amber-900 ring-amber-200"}`}>
            <span>{codeStatus.text}</span>
            {codeStatus.tone === "missing" && (
              <button type="button" onClick={createCode} disabled={pending} className="btn-primary px-3 py-1.5 text-xs">Create {v.promoCode} ({v.percent}% off these courses)</button>
            )}
          </div>
        )}

        <h2 className="border-t border-slate-100 pt-5 font-display text-lg font-bold text-navy-900">Why choose us</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {v.points.map((pt, i) => (
            <input key={i} aria-label={`Point ${i + 1}`} value={pt} maxLength={POSTER_LIMITS.point} onChange={(e) => set("points", v.points.map((x, k) => (k === i ? e.target.value : x)))} placeholder="Leave empty to hide" className={inputCls()} />
          ))}
        </div>

        <h2 className="border-t border-slate-100 pt-5 font-display text-lg font-bold text-navy-900">Footer</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="phone" label="Phone for queries" error={errors.phone}>
            <input id="phone" value={v.phone} onChange={(e) => set("phone", e.target.value)} placeholder="90052 34996" className={inputCls(!!errors.phone)} />
          </Field>
          <Field id="footerNote" label="Small line at the bottom">
            <input id="footerNote" value={v.footerNote} maxLength={POSTER_LIMITS.footerNote} onChange={(e) => set("footerNote", e.target.value)} className={inputCls()} />
          </Field>
        </div>

        <FormError error={error} />
        {notice && <p role="status" className="rounded-lg bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 ring-1 ring-emerald-200">{notice}</p>}
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={onSave} disabled={pending} className="btn-primary">{pending ? "Saving…" : "Save poster"}</button>
        </div>
      </div>

      <div className="space-y-4 xl:sticky xl:top-6 xl:self-start">
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-5 py-3">
            <p className="text-xs font-bold tracking-wide text-slate-500 uppercase">Preview · A4</p>
            {drawing && <p className="text-xs font-semibold text-brand-ink">Updating…</p>}
          </div>
          <div className="relative bg-slate-100 p-4">
            {v.courseIds.length === 0 ? (
              <p className="grid aspect-[1240/1754] place-items-center text-sm text-slate-500">Choose at least one course.</p>
            ) : preview ? (
              // eslint-disable-next-line @next/next/no-img-element -- a blob: URL drawn by the server
              <img src={preview} alt="Poster preview" className={`mx-auto w-full max-w-[620px] rounded shadow-lg transition-opacity ${drawing ? "opacity-70" : ""}`} />
            ) : (
              <div className="mx-auto aspect-[1240/1754] w-full max-w-[620px] animate-pulse rounded bg-white" />
            )}
            {previewError && <p className="mt-3 text-center text-sm font-medium text-red-600">{previewError}</p>}
          </div>
        </div>
        <div className="card p-5">
          <p className="font-display font-bold text-navy-900">Download</p>
          <p className="mt-1 text-sm text-slate-600">The QR codes open each course’s page. Downloads use what you see, even before saving.</p>
          <p className="mt-1 text-xs text-slate-500"><b>HD PNG</b> and <b>PDF</b> are print quality (A4, 300 dpi) and take up to a minute to prepare. <b>WhatsApp size</b> is quick and fine for phones.</p>
          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            <button type="button" onClick={() => download("print")} disabled={!!busy || !v.courseIds.length} className="btn-primary px-3 py-2.5 text-sm"><IconDownload className="h-4 w-4" /> {busy === "print" ? "Preparing (up to 1 min)…" : "HD PNG (print)"}</button>
            <button type="button" onClick={() => download("pdf")} disabled={!!busy || !v.courseIds.length} className="btn-secondary px-3 py-2.5 text-sm"><IconDownload className="h-4 w-4" /> {busy === "pdf" ? "Preparing…" : "PDF (A4)"}</button>
            <button type="button" onClick={() => download("share")} disabled={!!busy || !v.courseIds.length} className="btn-secondary px-3 py-2.5 text-sm"><IconDownload className="h-4 w-4" /> {busy === "share" ? "Preparing…" : "WhatsApp size"}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
