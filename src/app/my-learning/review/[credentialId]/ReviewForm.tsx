"use client";

import Link from "next/link";
import { startTransition, useActionState, useEffect, useState } from "react";
import { IconCheck, IconStar } from "@/components/Icons";
import { REVIEW_LIMITS as LIMITS, type ReviewStatus } from "@/lib/reviewOptions";
import { submitReviewAction, type ReviewFormState } from "../actions";

type Existing = {
  rating: number;
  text: string;
  roleLine: string;
  place: string;
  fullName: boolean;
  hasPhoto: boolean;
  photoUrl?: string;
  status: ReviewStatus;
};

const STATUS_NOTE: Record<ReviewStatus, string> = {
  pending: "Our team is checking your review. It will appear on the website once it’s approved.",
  published: "Your review is live on the website. Saving changes sends it back for a quick check.",
  hidden: "Your review is not shown on the website at the moment. You can edit it and send it again.",
};

const RATING_WORDS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

/** Square-crop and shrink a photo in the browser, so it uploads quickly on mobile data. */
async function preparePhoto(file: File): Promise<File> {
  if (!file.type.startsWith("image/")) throw new Error("type");
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    const out = Math.min(480, side);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = out;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, out, out);
    ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, out, out);
    const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, "image/jpeg", 0.85));
    if (!blob) throw new Error("convert");
    return new File([blob], "photo.jpg", { type: "image/jpeg" });
  } finally {
    URL.revokeObjectURL(url);
  }
}

const input = (bad?: string) =>
  `mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2.5 text-navy-900 outline-none transition focus:ring-4 ${bad ? "border-red-400 focus:border-red-500 focus:ring-red-100" : "border-slate-300 focus:border-brand focus:ring-sky-100"}`;

function FieldError({ id, msg }: { id: string; msg?: string }) {
  return msg ? <p id={id} className="mt-1.5 text-sm font-medium text-red-700">{msg}</p> : null;
}

export default function ReviewForm({ credentialId, minor, firstName, lastName, existing, defaults }: {
  credentialId: string;
  minor: boolean;
  firstName: string;
  lastName: string;
  existing?: Existing;
  defaults: { roleLine: string; place: string };
}) {
  const [state, dispatch, pending] = useActionState<ReviewFormState, FormData>(submitReviewAction, {});
  const [rating, setRating] = useState(existing?.rating ?? 0);
  const [hover, setHover] = useState(0);
  const [text, setText] = useState(existing?.text ?? "");
  const [fullName, setFullName] = useState(existing?.fullName ?? false);
  const [photo, setPhoto] = useState<{ file: File; preview: string } | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [photoError, setPhotoError] = useState<string>();
  const [consent, setConsent] = useState(!!existing);
  const raw: Record<string, string | undefined> = state.fieldErrors ?? {};
  // Hide an error as soon as its field is fixed, rather than waiting for the next submit.
  const fe: Record<string, string | undefined> = {
    ...raw,
    rating: rating ? undefined : raw.rating,
    text: text.trim().length >= LIMITS.text.min && text.trim().length <= LIMITS.text.max ? undefined : raw.text,
    consent: consent ? undefined : raw.consent,
  };

  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo.preview); }, [photo]);

  if (state.ok) {
    return (
      <div role="status" className="rounded-xl bg-emerald-50 p-6 ring-1 ring-emerald-200">
        <p className="flex items-center gap-2 font-display text-lg font-semibold text-emerald-900"><IconCheck className="h-5 w-5" /> Thank you, {firstName}!</p>
        <p className="mt-2 text-emerald-900">Our team will read your review and put it on the website once it’s approved. This usually takes a day or two.</p>
        <Link href="/my-learning/certificates" className="btn-primary mt-5">Back to my certificates</Link>
      </div>
    );
  }

  const shownName = minor || !lastName ? firstName : fullName ? `${firstName} ${lastName}` : `${firstName} ${lastName[0]?.toUpperCase()}.`;
  const currentPhoto = photo?.preview ?? (existing?.hasPhoto && !removePhoto ? existing.photoUrl : undefined);
  const shown = hover || rating;

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        fd.delete("photo");
        if (photo) fd.set("photo", photo.file);
        startTransition(() => dispatch(fd));
      }}
      className="space-y-7"
    >
      <input type="hidden" name="credentialId" value={credentialId} />

      {existing && <p className="rounded-lg bg-sky-50 px-4 py-3 text-sm text-sky-900 ring-1 ring-sky-100">{STATUS_NOTE[existing.status]}</p>}
      {state.error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700 ring-1 ring-red-200">{state.error}</p>}

      {/* Rating: real radio buttons, drawn as stars */}
      <fieldset aria-describedby={fe.rating ? "rating-error" : undefined}>
        <legend className="font-semibold text-navy-900">How would you rate the course?</legend>
        <div className="mt-2 flex items-center gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} onMouseEnter={() => setHover(n)} className="grid h-12 w-12 cursor-pointer place-items-center rounded-lg has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-ink">
              <input type="radio" name="rating" value={n} checked={rating === n} onChange={() => setRating(n)} className="sr-only" />
              <IconStar className={`h-9 w-9 transition ${n <= shown ? "fill-amber-400 text-amber-500" : "text-slate-300"}`} />
              <span className="sr-only">{n} {n === 1 ? "star" : "stars"} — {RATING_WORDS[n]}</span>
            </label>
          ))}
          <span className="ml-2 text-sm font-semibold text-slate-600" aria-hidden="true">{RATING_WORDS[shown]}</span>
        </div>
        <FieldError id="rating-error" msg={fe.rating} />
      </fieldset>

      <div>
        <label htmlFor="text" className="font-semibold text-navy-900">Your review</label>
        <p id="text-hint" className="mt-0.5 text-sm text-slate-600">What did you learn? What can you do now that you couldn’t before? Write in your own words, in any language you like.</p>
        <textarea
          id="text" name="text" rows={6} value={text} onChange={(e) => setText(e.target.value)} maxLength={LIMITS.text.max + 50}
          aria-describedby={`text-hint${fe.text ? " text-error" : ""}`} aria-invalid={!!fe.text}
          placeholder="For example: I now plan my weekly lessons with AI in half the time, and my students enjoy the activities more."
          className={input(fe.text)}
        />
        <p className={`mt-1 text-right text-xs ${text.length > LIMITS.text.max ? "font-semibold text-red-700" : "text-slate-500"}`}>{text.length}/{LIMITS.text.max}</p>
        <FieldError id="text-error" msg={fe.text} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="roleLine" className="font-semibold text-navy-900">What do you do?</label>
          <input id="roleLine" name="roleLine" defaultValue={existing?.roleLine ?? defaults.roleLine} maxLength={LIMITS.roleLine.max}
            placeholder={minor ? "e.g. Class 9 student" : "e.g. Maths teacher"} aria-invalid={!!fe.roleLine} aria-describedby={fe.roleLine ? "role-error" : undefined} className={input(fe.roleLine)} />
          <FieldError id="role-error" msg={fe.roleLine} />
        </div>
        {!minor && (
          <div>
            <label htmlFor="place" className="font-semibold text-navy-900">School, college or city <span className="font-normal text-slate-500">(optional)</span></label>
            <input id="place" name="place" defaultValue={existing?.place ?? defaults.place} maxLength={LIMITS.place}
              placeholder="e.g. Govt. HSS, Kozhikode" aria-invalid={!!fe.place} aria-describedby={fe.place ? "place-error" : undefined} className={input(fe.place)} />
            <FieldError id="place-error" msg={fe.place} />
          </div>
        )}
      </div>

      {minor ? (
        <p className="rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-700 ring-1 ring-slate-200">
          To keep you safe, we show only your first name (<span className="font-semibold">{firstName}</span>) — no photo and no school name.
        </p>
      ) : (
        <>
          <label className="flex min-h-11 items-center gap-3 text-sm text-slate-700">
            <input type="checkbox" name="fullName" checked={fullName} onChange={(e) => setFullName(e.target.checked)} className="h-5 w-5 rounded border-slate-300 accent-brand-ink" />
            <span>Show my full name <span className="text-slate-500">(otherwise shown as <span className="font-semibold text-navy-900">{shownName}</span>)</span></span>
          </label>

          <div>
            <p className="font-semibold text-navy-900">Your photo <span className="font-normal text-slate-500">(optional)</span></p>
            <p className="mt-0.5 text-sm text-slate-600">A clear photo of your face helps others trust your review. Only add a photo of yourself.</p>
            <div className="mt-3 flex flex-wrap items-center gap-4">
              {currentPhoto ? (
                // eslint-disable-next-line @next/next/no-img-element -- local preview / private photo
                <img src={currentPhoto} alt="Your photo" width={72} height={72} className="h-18 w-18 rounded-full object-cover ring-2 ring-white shadow" />
              ) : (
                <span className="grid h-18 w-18 place-items-center rounded-full bg-slate-100 font-display text-xl font-bold text-slate-500" aria-hidden="true">{firstName[0]?.toUpperCase()}</span>
              )}
              <label className="btn-secondary cursor-pointer has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand-ink">
                {currentPhoto ? "Change photo" : "Add a photo"}
                <input
                  type="file" name="photo" accept="image/*" className="sr-only"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    e.target.value = "";
                    if (!f) return;
                    setPhotoError(undefined);
                    try {
                      const file = await preparePhoto(f);
                      setPhoto({ file, preview: URL.createObjectURL(file) });
                      setRemovePhoto(false);
                    } catch {
                      setPhotoError("That file isn’t a photo we can use. Please choose a JPG or PNG picture.");
                    }
                  }}
                />
              </label>
              {currentPhoto && (
                <button type="button" onClick={() => { setPhoto(null); setRemovePhoto(true); }} className="min-h-11 text-sm font-semibold text-red-700 hover:underline">Remove photo</button>
              )}
              {removePhoto && <input type="hidden" name="removePhoto" value="on" />}
            </div>
            <FieldError id="photo-error" msg={photoError ?? fe.photo} />
          </div>
        </>
      )}

      <div>
        <label className="flex gap-3 text-sm text-slate-700">
          <input type="checkbox" name="consent" checked={consent} onChange={(e) => setConsent(e.target.checked)} aria-invalid={!!fe.consent} aria-describedby={fe.consent ? "consent-error" : undefined} className="mt-0.5 h-5 w-5 shrink-0 rounded border-slate-300 accent-brand-ink" />
          <span>
            I agree that NextGen Educator may show this review, my name{minor ? "" : ", photo, role and school"} on its website.
            It will be marked as a verified learner and linked to my certificate. I can ask for it to be removed at any time.
          </span>
        </label>
        <FieldError id="consent-error" msg={fe.consent} />
      </div>

      <button type="submit" disabled={pending} className="btn-primary w-full px-6 py-3 text-base sm:w-auto">
        {pending ? "Sending…" : existing ? "Save and send for approval" : "Send my review"}
      </button>
    </form>
  );
}
