"use client";

import Link from "next/link";
import { useState } from "react";
import CourseProductCard from "../CourseProductCard";
import { IconArrowRight, IconChevronDown, IconSparkles } from "../Icons";
import type { Category } from "@/lib/catalog";
import type { ProductCardData } from "@/lib/productCard";

/** Short, plain names for the topic filters. */
const TOPIC: Partial<Record<Category, string>> = {
  "AI Tools for Teachers": "AI in teaching",
  "Assessment Design": "Assessment",
  "Classroom Management": "Classroom management",
  "Early Years & Primary": "Early years & primary",
};

/** Cards shown before “Show all”, so the rest of the page stays close. */
const FIRST = 6;

type Filter = "all" | "free" | Category;

/** The teacher course catalog near the top of /teachers: topic filters and product cards. */
export default function TeacherCourses({ courses }: { courses: ProductCardData[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [showAll, setShowAll] = useState(false);

  const topics = [...new Set(courses.map((c) => c.category))];
  const free = courses.filter((c) => c.price === 0).length;
  const soon = courses.filter((c) => c.launch).length;
  const open = courses.length - soon;
  const chips: { id: Filter; label: string; count: number }[] = [
    { id: "all", label: "All courses", count: courses.length },
    ...topics.map((t) => ({ id: t, label: TOPIC[t] ?? t, count: courses.filter((c) => c.category === t).length })),
    ...(free ? [{ id: "free" as const, label: "Free", count: free }] : []),
  ];
  const list = filter === "all" ? courses : filter === "free" ? courses.filter((c) => c.price === 0) : courses.filter((c) => c.category === filter);
  const shown = showAll ? list : list.slice(0, FIRST);

  return (
    <section id="courses" aria-labelledby="courses-title" className="scroll-mt-20 bg-white py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <span className="eyebrow">Choose your course</span>
            <h2 id="courses-title" className="section-title mt-4">AI and teaching courses for teachers</h2>
            <p className="section-lede">
              {open} self-paced {open === 1 ? "course" : "courses"} open now{soon ? `, ${soon} more starting soon` : ""}, in simple language. Each one ends with an online exam and a certificate you can share.
            </p>
          </div>
          <Link href="/find-my-course?who=teacher" className="inline-flex shrink-0 items-center gap-2 self-start rounded-xl bg-orange-50 px-4 py-3 text-sm font-semibold text-accent-deep ring-1 ring-orange-100 hover:bg-orange-100 lg:self-auto">
            <IconSparkles className="h-4 w-4" /> Not sure? Find my course in 3 questions <IconArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {chips.length > 2 && (
          <div role="group" aria-label="Filter courses by topic" className="mt-8 -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {chips.map((chip) => {
              const active = filter === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => { setFilter(chip.id); setShowAll(false); }}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap ring-1 transition ${
                    active ? "bg-navy-900 text-white ring-navy-900" : "bg-white text-slate-700 ring-slate-200 hover:bg-slate-50 hover:ring-slate-300"
                  }`}
                >
                  {chip.label}
                  <span className={`rounded-full px-1.5 text-xs ${active ? "bg-white/20" : "bg-slate-100 text-slate-500"}`}>{chip.count}</span>
                </button>
              );
            })}
          </div>
        )}

        <ul className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((c) => (
            <li key={c.id}><CourseProductCard c={c} /></li>
          ))}
        </ul>

        <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          {list.length > FIRST && !showAll && (
            <button type="button" onClick={() => setShowAll(true)} className="btn-secondary px-6 py-3">
              Show all {list.length} courses <IconChevronDown className="h-4 w-4" />
            </button>
          )}
          <a href="#explore" className="inline-flex min-h-11 items-center text-sm font-semibold text-brand-ink hover:underline">Compare full syllabuses ↓</a>
        </div>
      </div>
    </section>
  );
}
