import type { Metadata } from "next";
import { Suspense } from "react";
import SiteHeader from "@/components/SiteHeader";
import Hero from "@/components/Hero";
import Institutions from "@/components/Institutions";
import Footer from "@/components/Footer";
import HowItWorks from "@/components/home/HowItWorks";
import Faq from "@/components/home/Faq";
import CareerOutcomes from "@/components/home/CareerOutcomes";
import TeacherWorries from "@/components/home/TeacherWorries";
import BuiltForYou from "@/components/home/BuiltForYou";
import ResearchEvidence from "@/components/home/ResearchEvidence";
import FreeAiStrip from "@/components/home/FreeAiStrip";
import TeacherPersonas from "@/components/home/TeacherPersonas";
import FinalCta from "@/components/home/FinalCta";
import FinderCta from "@/components/home/FinderCta";
import { HomeCourses, HomeCredentials, HomeExamEngine, HomeExplorer, SectionSkeleton } from "@/components/home/HomeCatalog";
import AudienceJsonLd from "@/components/AudienceJsonLd";
import { pageMetadata } from "@/lib/seo";

/**
 * Story order for the target visitor (an experienced Indian school teacher, anxious about their career and
 * not confident with technology): show the courses → name the worry → remove the fear → "this is for you" → proof → act.
 */
export const metadata: Metadata = pageMetadata({
  title: "For teachers — AI training and certification for Indian teachers",
  description: "Simple, self-paced courses that help Indian school teachers use AI and modern teaching methods, with a QR-verifiable certificate. Made for teachers who are new to technology.",
  path: "/teachers", ownImage: true,
});

export default function TeachersHome() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <AudienceJsonLd audiences={["teachers"]} listName="AI and teaching courses for teachers" crumb={{ name: "For teachers", path: "/teachers" }} />
        <Hero />
        {/* Courses come straight after the hero, so teachers who already know what they want don't have to scroll. */}
        <Suspense fallback={<SectionSkeleton />}>
          <HomeCourses />
        </Suspense>
        <TeacherWorries />
        <ResearchEvidence />
        <FreeAiStrip />
        <BuiltForYou />
        <TeacherPersonas />
        <HowItWorks />
        <FinderCta />
        <CareerOutcomes />
        <Suspense fallback={<SectionSkeleton />}>
          <HomeCredentials />
        </Suspense>
        <Suspense fallback={<SectionSkeleton />}>
          <HomeExplorer />
        </Suspense>
        <Suspense fallback={<SectionSkeleton />}>
          <HomeExamEngine />
        </Suspense>
        <Institutions />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
