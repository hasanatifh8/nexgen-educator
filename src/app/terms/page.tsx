import { BRAINMAP_LAST_DAY, BRAINMAP_RANK_DAY } from "@/lib/brainmap/config";
import type { Metadata } from "next";
import Link from "next/link";
import LegalPage, { LegalContact } from "@/components/LegalPage";
import { ORG } from "@/lib/organization";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Terms of Service",
  description: "The terms for using NextGen Educator: accounts, course fees and GST, exams, certificates and acceptable use.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service" path="/terms" updated="30 December 2026">
      <section>
        <p>
          These terms apply when you use nextgeneducator.in, which {ORG.parent.name} runs as {ORG.name} (“we”, “us”). By creating an
          account or buying a course you agree to them. Please also read our <Link href="/privacy">Privacy Policy</Link>.
        </p>
      </section>

      <section aria-labelledby="accounts">
        <h2 id="accounts">Your account</h2>
        <ul>
          <li>Give true and current details. A certificate issued on false details may be withdrawn.</li>
          <li>Keep your password private. You are responsible for what happens in your account.</li>
          <li>One account is for one person. Do not share it or let someone else take exams for you.</li>
          <li>Learners under 18 need a parent’s or guardian’s consent before they can start.</li>
        </ul>
      </section>

      <section aria-labelledby="fees">
        <h2 id="fees">Course fees and payment</h2>
        <ul>
          <li>Registration is free. Each paid course has a one-time fee, shown on the course page, plus 18% GST. There is no subscription.</li>
          <li>The BrainMap AI test has a one-time fee plus a flat platform fee, both shown before you pay. No GST is added on top.</li>
          <li>You can pay online by UPI, card or net banking through our payment partners, or ask our representative to call you first.</li>
          <li>A paid course unlocks after we receive your payment.</li>
          <li>If a payment fails or you are charged twice, contact us and we will put it right.</li>
          <li>If you are unhappy with a paid course, contact us. We review every refund request individually.</li>
        </ul>
      </section>

      <section aria-labelledby="exams">
        <h2 id="exams">Exams and certificates</h2>
        <ul>
          <li>Exams are timed and taken online. You may attempt an exam up to 3 times in any 24 hours.</li>
          <li>The BrainMap AI test can be taken once per payment, so that ranks are fair. It can be taken till {BRAINMAP_LAST_DAY}, and ranks are shown in each student’s report from {BRAINMAP_RANK_DAY}. It is for self-discovery and fun. It is not a medical, psychological or IQ assessment, and “All India Rank” means the rank among students of the same class who have taken this test.</li>
          <li>Exams must be your own work. We may cancel results or withdraw a certificate if we find cheating or impersonation.</li>
          <li>Every certificate has a credential ID and QR code that anyone can check on our <Link href="/verify">verify page</Link>.</li>
          <li>
            Our certificates are professional-development credentials. They are not a government teaching licence or a university degree,
            and recognition for CPD hours depends on your school or authority.
          </li>
        </ul>
      </section>

      <section aria-labelledby="use">
        <h2 id="use">Using the content</h2>
        <p>
          Course content belongs to us or our licensors. You may use it for your own learning and in your own teaching, but you may not
          copy, resell or republish the courses or exam questions. Do not try to break into, overload or misuse the site.
        </p>
        <p>
          Our courses explain AI tools made by other companies. We are not affiliated with them, and those tools have their own terms.
          AI tools can be wrong: always check their output before you use it with students.
        </p>
      </section>

      <section aria-labelledby="liability">
        <h2 id="liability">Our responsibility</h2>
        <p>
          We work to keep the site available and the content accurate, but we cannot promise that it will always be free of errors or
          interruptions. As far as the law allows, our total liability to you is limited to the fees you paid us for the course in
          question.
        </p>
      </section>

      <section aria-labelledby="law">
        <h2 id="law">Law and disputes</h2>
        <p>These terms are governed by the laws of India. We will first try to settle any dispute with you directly.</p>
      </section>

      <section aria-labelledby="contact">
        <h2 id="contact">Contact</h2>
        <LegalContact />
      </section>
    </LegalPage>
  );
}
