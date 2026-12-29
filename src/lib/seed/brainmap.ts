import type { Course, Program } from "../catalog";
import { BRAINMAP_COURSE_ID, BRAINMAP_LESSON_ID, BRAINMAP_MINUTES, BRAINMAP_PLATFORM_FEE, BRAINMAP_PRICE, BRAINMAP_PROGRAM_ID } from "../brainmap/config";
import { md } from "./kit";

/**
 * The catalog entry that sells BrainMap AI, so payments, promo codes, admin reports and access work as for any
 * course. The test itself is in lib/brainmap and app/brainmap; the single “lesson” is marked done when it is finished.
 */
export const BRAINMAP_PROGRAM: Program = {
  id: BRAINMAP_PROGRAM_ID,
  title: "BrainMap AI",
  category: "AI for School Students",
  level: "Beginner",
  price: BRAINMAP_PRICE,
  description: "A fun 20-question brain-strength and AI-readiness test for school students up to Class 10. The questions are built in, so there is no exam to edit here.",
  exam: { minutes: BRAINMAP_MINUTES, passPercent: 0, questions: [] },
};

export const BRAINMAP_COURSE: Course = {
  id: BRAINMAP_COURSE_ID,
  programId: BRAINMAP_PROGRAM_ID,
  title: "BrainMap AI: Brain-Strength & AI-Readiness Test (Up to Class 10)",
  category: "AI for School Students",
  subject: "all",
  hours: 0.5,
  level: "Beginner",
  blurb: "20 fun questions in 25 minutes. Find out how you think best, check your All India Rank in your class, and get a simple study plan using AI.",
  price: BRAINMAP_PRICE,
  platformFee: BRAINMAP_PLATFORM_FEE,
  overview: md(`
    There is no syllabus to memorise. Every question is a small puzzle or a real-life mystery that shows how you think.

    After the test you get your All India standing in your class, a 2-page report card and a certificate with a QR code.
  `),
  outcomes: ["Find your Brain Style", "See your five brain skills", "Get study tips and AI prompts made for you"],
  modules: [{ id: "bm-m1", title: "The test", lessons: [{ id: BRAINMAP_LESSON_ID, title: "Take the BrainMap AI test", minutes: BRAINMAP_MINUTES, blocks: [] }] }],
};
