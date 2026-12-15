import type { Metadata } from "next";
import LegalPage, { LegalContact } from "@/components/LegalPage";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Accessibility",
  description: "NextGen Educator's commitment to an accessible website for every teacher and student, and how to tell us about a barrier.",
  path: "/accessibility",
});

export default function AccessibilityPage() {
  return (
    <LegalPage title="Accessibility" path="/accessibility" updated="16 December 2026">
      <section>
        <p>
          We want every teacher and student to be able to learn on NextGen Educator, including people who use a screen reader, a
          keyboard instead of a mouse, magnification, or a slow mobile connection. We aim to meet the Web Content Accessibility
          Guidelines (WCAG) 2.1 at level AA.
        </p>
      </section>

      <section aria-labelledby="what">
        <h2 id="what">What we do</h2>
        <ul>
          <li>Lessons are short, in simple English, and work on any phone or computer.</li>
          <li>Pages use proper headings, labelled form fields and descriptive link text.</li>
          <li>Buttons and links are large enough to tap, and can be reached with a keyboard.</li>
          <li>We respect your device’s “reduce motion” setting.</li>
        </ul>
      </section>

      <section aria-labelledby="limits">
        <h2 id="limits">Known limits</h2>
        <p>
          Some older lesson images and downloadable certificate PDFs may not yet have full text alternatives. Timed exams have a fixed
          time limit. If you need more time because of a disability, contact us before your exam so we can talk about how to help.
        </p>
      </section>

      <section aria-labelledby="contact">
        <h2 id="contact">Tell us about a barrier</h2>
        <p>If something on the site is hard to use, please tell us which page and what happened, and we will try to fix it or help you another way.</p>
        <LegalContact />
      </section>
    </LegalPage>
  );
}
