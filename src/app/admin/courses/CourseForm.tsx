"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { DEFAULT_PREMIUM_PRICE, LEVELS, SUBJECTS, chargeOn, courseSubject, formatINR, totalPayable, type CourseSummary } from "@/lib/catalog";
import { SEGMENT_META, segmentOfCourse } from "@/lib/segments";
import { saveCourseAction, type FormState } from "../actions";
import { Field, FormError, inputCls } from "../fields";

type ProgramOption = { id: string; title: string; category: string };

export default function CourseForm({ course, programs }: { course?: CourseSummary; programs: ProgramOption[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveCourseAction, {});
  const fe = state.fieldErrors ?? {};
  const [free, setFree] = useState(course ? course.price === 0 : true);
  const [price, setPrice] = useState(String(course && course.price > 0 ? course.price : DEFAULT_PREMIUM_PRICE));
  const amount = Number(price);
  const charge = chargeOn(amount, course?.platformFee);
  const [availability, setAvailability] = useState<"open" | "soon" | "date">(course?.launch ? (course.launch.on ? "date" : "soon") : "open");

  return (
    <form action={action} className="card mt-6 space-y-5 p-6 sm:p-8">
      <FormError error={state.error} />
      {course && <input type="hidden" name="id" value={course.id} />}

      <Field id="title" label="Course title" error={fe.title}>
        <input id="title" name="title" defaultValue={course?.title} placeholder="e.g. Universal Design for Learning" className={inputCls(!!fe.title)} />
      </Field>

      <Field id="programId" label="Certification program" error={fe.programId} hint="Sets the course’s category, its segment (Teachers, School, College or Engineers) and which certificate it counts towards.">
        <select id="programId" name="programId" defaultValue={course?.programId ?? ""} className={inputCls(!!fe.programId)}>
          <option value="" disabled>Select a program…</option>
          {programs.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title} ({SEGMENT_META[segmentOfCourse(p)].short} · {p.category})
            </option>
          ))}
        </select>
      </Field>

      <Field id="subject" label="Subject" error={fe.subject} hint="Subject courses are recommended only to teachers of that subject in the course finder. Choose “All subjects” for general courses.">
        <select id="subject" name="subject" defaultValue={course ? courseSubject(course) : "all"} className={inputCls(!!fe.subject)}>
          {Object.entries(SUBJECTS).map(([v, label]) => <option key={v} value={v}>{label}</option>)}
        </select>
      </Field>

      <div className="grid gap-5 sm:grid-cols-3">
        <Field id="hours" label="Duration (hours)" error={fe.hours}>
          <input id="hours" name="hours" type="number" min="0.5" max="200" step="0.5" defaultValue={course?.hours ?? 4} className={inputCls(!!fe.hours)} />
        </Field>
        <Field id="level" label="Level" error={fe.level}>
          <select id="level" name="level" defaultValue={course?.level ?? ""} className={inputCls(!!fe.level)}>
            <option value="" disabled>Select…</option>
            {LEVELS.map((l) => <option key={l}>{l}</option>)}
          </select>
        </Field>
        <Field id="enrolled" label={<>Enrolled label <span className="font-normal text-slate-500">(optional)</span></>} error={fe.enrolled} hint="Not shown on the public site. The course cards no longer display hand-typed enrolment figures.">
          <input id="enrolled" name="enrolled" defaultValue={course?.enrolled} className={inputCls(!!fe.enrolled)} />
        </Field>
      </div>

      <fieldset>
        <legend className="text-sm font-semibold text-navy-900">Course fee</legend>
        <input type="hidden" name="pricing" value={free ? "free" : "paid"} />
        <div className="mt-2 inline-flex rounded-lg bg-slate-100 p-1">
          {[["Free", true], ["Paid", false]].map(([label, val]) => (
            <button
              key={String(label)}
              type="button"
              onClick={() => setFree(val as boolean)}
              aria-pressed={free === val}
              className={`rounded-md px-4 py-1.5 text-sm font-semibold transition-colors ${free === val ? "bg-white text-navy-900 shadow-sm" : "text-slate-500"}`}
            >
              {label as string}
            </button>
          ))}
        </div>
        {free ? (
          <p className="mt-2 text-xs text-slate-500">Learners can request this course at no cost.</p>
        ) : (
          <div className="mt-3 max-w-xs">
            <Field
              id="price"
              label={course?.platformFee === undefined ? "Fee in ₹ (before GST)" : "Fee in ₹ (before the platform fee, no GST)"}
              error={fe.price}
              hint={amount > 0 ? `${formatINR(amount)} + ${formatINR(charge.amount)} ${charge.label} = ${formatINR(totalPayable(amount, course?.platformFee))} total` : undefined}
            >
              <div className="relative">
                <span className="absolute top-1/2 left-3.5 mt-0.75 -translate-y-1/2 text-sm text-slate-500">₹</span>
                <input id="price" name="price" type="number" min="1" max="100000" step="1" value={price} onChange={(e) => setPrice(e.target.value)} className={`${inputCls(!!fe.price)} pl-7`} />
              </div>
            </Field>
          </div>
        )}
      </fieldset>

      <fieldset>
        <legend className="text-sm font-semibold text-navy-900">Availability</legend>
        <input type="hidden" name="availability" value={availability} />
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          {([
            ["open", "Open now", "Learners can enroll today."],
            ["soon", "Starting soon", "Shown with a “Starting soon” badge; no date yet."],
            ["date", "Starts on a date", "Opens for enrollment automatically on that day."],
          ] as const).map(([val, label, hint]) => (
            <button
              key={val}
              type="button"
              onClick={() => setAvailability(val)}
              aria-pressed={availability === val}
              className={`rounded-xl border p-3 text-left transition ${availability === val ? "border-brand bg-sky-50 ring-2 ring-brand/30" : "border-slate-200 hover:border-slate-300"}`}
            >
              <span className="block text-sm font-semibold text-navy-900">{label}</span>
              <span className="mt-0.5 block text-xs text-slate-500">{hint}</span>
            </button>
          ))}
        </div>
        {availability === "date" && (
          <div className="mt-3 max-w-xs">
            <Field id="launchOn" label="Enrollment opens on" error={fe.launchOn} hint="India time. The course page shows a countdown until then.">
              <input id="launchOn" name="launchOn" type="date" defaultValue={course?.launch?.on} className={inputCls(!!fe.launchOn)} />
            </Field>
          </div>
        )}
        {availability !== "open" && (
          <p className="mt-2 text-xs text-slate-500">The course stays visible on the website, but no one can enroll until it opens. Learners can tap “Notify me” and you can email them all when it launches.</p>
        )}
      </fieldset>

      <Field id="blurb" label="Card description" error={fe.blurb} hint="Shown on the course card (10–300 characters).">
        <textarea id="blurb" name="blurb" rows={3} defaultValue={course?.blurb} className={inputCls(!!fe.blurb)} />
      </Field>

      <div className="border-t border-slate-100 pt-5">
        <p className="font-display text-lg font-semibold text-navy-900">Course page</p>
        <p className="text-sm text-slate-500">Shown on the course overview page learners see before starting.</p>
      </div>

      <Field id="overview" label="About this course" error={fe.overview} hint="Supports ## headings, - bullet lists, 1. numbered lists, **bold** and *italic*.">
        <textarea id="overview" name="overview" rows={6} defaultValue={course?.overview} className={`${inputCls(!!fe.overview)} font-mono text-[13px]`} />
      </Field>

      <Field id="outcomes" label="What learners will learn" error={fe.outcomes} hint="One outcome per line (up to 12).">
        <textarea id="outcomes" name="outcomes" rows={4} defaultValue={course?.outcomes.join("\n")} placeholder={"Design a tiered task\nUse flexible grouping"} className={inputCls(!!fe.outcomes)} />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="instructorName" label={<>Instructor name <span className="font-normal text-slate-500">(optional)</span></>} error={fe.instructorName}>
          <input id="instructorName" name="instructorName" defaultValue={course?.instructor?.name} className={inputCls(!!fe.instructorName)} />
        </Field>
        <Field id="instructorTitle" label={<>Instructor title <span className="font-normal text-slate-500">(optional)</span></>}>
          <input id="instructorTitle" name="instructorTitle" defaultValue={course?.instructor?.title} placeholder="e.g. Assessment Specialist" className={inputCls()} />
        </Field>
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
        <Link href="/admin/courses" className="btn-secondary">Cancel</Link>
        <button type="submit" disabled={pending} className="btn-primary">{pending ? "Saving…" : course ? "Save changes" : "Create & add content →"}</button>
      </div>
    </form>
  );
}
