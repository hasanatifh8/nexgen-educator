import type { Metadata } from "next";
import Link from "next/link";
import AdConsentControl from "@/components/AdConsentControl";
import LegalPage, { LegalContact } from "@/components/LegalPage";
import { ORG } from "@/lib/organization";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description: "How NextGen Educator collects, uses, stores and protects your personal data under India's Digital Personal Data Protection Act, 2023.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" path="/privacy" updated="30 December 2026">
      <section>
        <p>
          {ORG.name} is run by {ORG.parent.name} (“we”, “us”). This policy explains what personal data we collect when you use{" "}
          nextgeneducator.in, why we collect it, who we share it with and the choices you have. We process personal data in line with
          India’s Digital Personal Data Protection Act, 2023 (DPDP Act).
        </p>
      </section>

      <section aria-labelledby="collect">
        <h2 id="collect">What we collect</h2>
        <ul>
          <li><strong>Account details:</strong> your name, email address, mobile number, password (stored only as a secure hash), the type of account you choose, your city or town, state and PIN code (no street address), and, if you give them, your school, college or workplace. We use your city, state and PIN code to understand which areas our learners come from.</li>
          <li><strong>Teacher profile:</strong> city, state, highest qualification and years of teaching experience. We do not ask for ID documents, a photo or a CV.</li>
          <li><strong>Student details:</strong> class and school, or programme and college. For learners under 18, the name and email address of a parent or guardian.</li>
          <li><strong>Learning records:</strong> courses you request or are given, lesson progress, exam attempts, scores and certificates. For the BrainMap AI test, also your answers, skill scores, time taken and rank in your class. Only you and our team can see your report and rank.</li>
          <li><strong>Payments:</strong> the amount, status and reference of each payment. Card, UPI and bank details are entered on our payment partner’s page; we never see or store them.</li>
          <li><strong>Messages:</strong> enquiries, demo requests, support requests and any files you attach to them, and the call time you prefer.</li>
          <li><strong>Guru, the AI course guide:</strong> if you ask Guru a question in a lesson, the questions you type are sent to answer them. We don’t keep your questions or the answers. We store only how many questions you asked each day and how much answering them cost, so we can apply the daily limit.</li>
        </ul>
      </section>

      <section aria-labelledby="use">
        <h2 id="use">How we use it</h2>
        <ul>
          <li>To create and secure your account and keep you signed in.</li>
          <li>To review your profile before we issue a certificate, so that certificates can be trusted by schools and employers.</li>
          <li>To give you your courses, run exams, issue certificates and let anyone verify a certificate’s credential ID.</li>
          <li>To take payments and keep the records that GST and tax law require.</li>
          <li>To reply to your enquiries and support requests, and to call you when you ask us to.</li>
          <li>To send emails about your account, your courses and your payments. We send newsletters only if you opt in, and you can opt out at any time.</li>
        </ul>
        <p>We do not sell your personal data.</p>
      </section>

      <section aria-labelledby="earlier">
        <h2 id="earlier">Documents uploaded before December 2026</h2>
        <p>
          Until December 2026 we asked teachers for a masked Aadhaar or PAN card, a passport-size photo and a CV. We no longer ask for
          them. If you uploaded them, they are still stored privately and only authorised members of our team can open them. Ask us
          and we will delete them.
        </p>
      </section>

      <section aria-labelledby="share">
        <h2 id="share">Who we share it with</h2>
        <p>We share personal data only with service providers that help us run the site, and only as much as each one needs:</p>
        <ul>
          <li><strong>Hosting and database:</strong> Vercel (website hosting) and Neon (database).</li>
          <li><strong>Payments:</strong> Cashfree Payments and Razorpay, which process online payments.</li>
          <li><strong>Email:</strong> Resend, which delivers the emails the site sends.</li>
          <li><strong>Advertising and site measurement:</strong> Google (through Google Tag Manager, for example Google Analytics and Google Ads) and OpenAI, only if you allow advertising cookies. See “Cookies and browser storage” below.</li>
          <li><strong>Guru, the AI course guide:</strong> Anthropic, which provides the Claude AI model behind Guru. When you ask a question, Anthropic receives your question, your recent questions and answers in that chat, and the course’s lesson text. It does not receive your name, email address or other account details. Under Anthropic’s commercial terms, it does not use this data to train its AI models and deletes it after a limited period (currently up to 30 days, unless it is needed for a safety review).</li>
        </ul>
        <p>
          Some of these providers may store data outside India. When a certificate is verified, the verification page shows the holder’s
          name, the programme, the score (or the Brain Style, for BrainMap AI) and the issue date. A student’s class and school are never shown there. It never shows contact details or documents. We may also disclose data
          when the law requires it.
        </p>
      </section>

      <section aria-labelledby="protect">
        <h2 id="protect">How we protect it</h2>
        <p>
          Your profile is visible only to you and authorised members of our team. Passwords are hashed, the site uses HTTPS, and files
          you attach to support requests are checked before saving and are never stored in a public folder.
        </p>
      </section>

      <section aria-labelledby="children">
        <h2 id="children">Learners under 18</h2>
        <p>
          When a school student under 18 signs up, we email their parent or guardian and ask for consent before the student can start
          learning. A parent or guardian can contact us at any time to see, correct or delete their child’s data.
        </p>
      </section>

      <section aria-labelledby="keep">
        <h2 id="keep">How long we keep it</h2>
        <p>
          We keep your data while your account is open. If you ask us to delete your account, we delete your profile and any files you
          gave us. We keep payment records for as long as tax law requires, and a record of issued certificates so that they can still be
          verified, unless you ask us to withdraw them.
        </p>
      </section>

      <section aria-labelledby="rights">
        <h2 id="rights">Your rights</h2>
        <p>Under the DPDP Act you can ask us to:</p>
        <ul>
          <li>tell you what personal data we hold about you and how we use it;</li>
          <li>correct or update it;</li>
          <li>delete it, and withdraw any consent you gave;</li>
          <li>name someone to exercise these rights for you if you die or cannot act yourself.</li>
        </ul>
        <p>You can also raise a complaint with us, and if you are not satisfied, with the Data Protection Board of India.</p>
      </section>

      <section id="cookies" aria-labelledby="cookies-title" className="scroll-mt-24">
        <h2 id="cookies-title">Cookies and browser storage</h2>
        <p>
          We use one essential cookie, <code>nge_session</code>, to keep you signed in. Lessons may also save your answers and ticks in your
          browser’s local storage so you don’t lose them. If you use Guru, the AI course guide, your chat is kept in your browser tab’s session
          storage, so it stays while you move between lessons and is deleted when you close the tab.
        </p>
        <p>
          <strong>Optional advertising cookies.</strong> We advertise online, for example on Facebook, Instagram and ChatGPT. If you allow it, our pages
          load Google Tag Manager (which runs Google’s measurement tools, such as Google Analytics) and OpenAI’s advertising
          pixel. Together they tell us which of our ads brought you to the site, which pages you viewed and
          whether you then signed up or bought a course. This lets us stop paying for ads that don’t help. If you fill in a form on our
          site, a pixel may also send a scrambled code (a SHA-256 hash) made from the email address or phone number you typed, so Google
          or OpenAI can match your visit to an ad you saw. Your actual email address and phone number are not sent. Google may also use this
          information to show you our ads later. The pixels load only after you choose
          “Allow” on the banner, and never on our school-student pages, parental consent pages or inside your learning area. If you are
          under 18, please don’t allow it. We remember your choice in your browser’s local storage.
        </p>
        <AdConsentControl />
      </section>

      <section aria-labelledby="contact">
        <h2 id="contact">Contact and grievances</h2>
        <p>For any privacy question, request or complaint:</p>
        <LegalContact />
        <p>
          We will reply within 30 days. See also our <Link href="/terms">Terms of Service</Link>.
        </p>
      </section>

      <section aria-labelledby="changes">
        <h2 id="changes">Changes to this policy</h2>
        <p>If we change this policy, we will update the date at the top of this page and, for important changes, email registered users.</p>
      </section>
    </LegalPage>
  );
}
