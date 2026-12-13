import { connection } from "next/server";
import { audienceOf, toCourseOutline, toPublicProgram, type Catalog } from "@/lib/catalog";

/** The teacher home page only shows teacher courses (students have their own page). */
const forTeachers = ({ programs, courses }: Catalog): Catalog => ({
  programs: programs.filter((p) => audienceOf(p.category) === "teachers"),
  courses: courses.filter((c) => audienceOf(c.category) === "teachers"),
});
import { getPublicCatalog } from "@/lib/catalogStore";
import CourseExplorer from "./CourseExplorer";
import TeacherCourses from "./TeacherCourses";
import { toProductCard } from "@/lib/productCard";
import CredentialShowcase from "./CredentialShowcase";
import Certificate from "../Certificate";
import ExamEngine from "../ExamEngine";
import { getSettings } from "@/lib/settings";

/** Live catalog sections for the home page — reflect admin changes without a rebuild. */
export async function HomeExplorer() {
  await connection();
  const { courses, programs } = forTeachers(await getPublicCatalog());
  return <CourseExplorer courses={courses.map(toCourseOutline)} programs={programs.map(toPublicProgram)} />;
}

/** Teacher courses as product cards, near the top of /teachers. Courses open for enrollment come first. */
export async function HomeCourses() {
  await connection();
  const { courses, programs } = forTeachers(await getPublicCatalog());
  const cards = courses.map((c) => toProductCard(c, programs.find((p) => p.id === c.programId)));
  return <TeacherCourses courses={[...cards.filter((c) => !c.launch), ...cards.filter((c) => c.launch)]} />;
}

/** Program cards with curriculum path, competencies and a live certificate preview. */
export async function HomeCredentials() {
  await connection();
  const [catalog, settings] = await Promise.all([getPublicCatalog(), getSettings()]);
  const { courses, programs } = forTeachers(catalog);
  return <CredentialShowcase courses={courses.map(toCourseOutline)} programs={programs.map(toPublicProgram)} settings={settings} />;
}

export function SectionSkeleton({ dark = false }: { dark?: boolean }) {
  return <div className={`h-[40rem] animate-pulse ${dark ? "bg-navy-900" : "bg-slate-50"}`} />;
}

/** Free diagnostic with the admin's certificate branding. */
export async function HomeExamEngine() {
  await connection();
  return <ExamEngine settings={await getSettings()} />;
}

/** The real certificate design in the hero, with the admin's branding (organisation, signatories). */
export async function HeroCertificate() {
  await connection();
  const settings = await getSettings();
  return (
    <Certificate
      settings={settings}
      className="!shadow-black/40"
      data={{ name: "Priya Sharma", title: "Certified AI-Ready Educator", score: 23, total: 25, credentialId: "SAMPLE-2026-48A1F2C9", issuedOn: "12 October 2026", sample: true }}
    />
  );
}
