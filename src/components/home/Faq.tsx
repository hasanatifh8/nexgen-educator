import { IconChevronDown } from "../Icons";
import JsonLd from "../JsonLd";
import { faqLd } from "@/lib/structuredData";
import { onlinePaymentsEnabled } from "@/lib/paymentProvider";
import { EXAM_ATTEMPT_POLICY } from "@/lib/access";

/** FAQ entries. Payment answers follow whether online payment (Cashfree or Razorpay) is switched on. */
export function faqs(): [question: string, answer: string][] {
  const online = onlinePaymentsEnabled();
  return [
  ["I am not good with computers. Can I really do this?", "Yes. The courses are made for teachers who are new to technology. Beginner courses start from the very basics in simple English, and if you can use WhatsApp on your phone, you can follow the lessons."],
  ["Which AI course should a teacher start with?", "If you are new to AI, start with a Beginner course — it assumes no technical knowledge and shows you, step by step, how to use AI for everyday school work. After that, choose the course for your subject or stage, such as science, English, or pre-primary and primary teaching. Not sure? Answer four quick questions on our “Find my course” page."],
  ["What will I learn in an AI course for teachers?", "How to use AI tools such as ChatGPT and Gemini to plan lessons, make worksheets and question papers, explain topics in new ways and give feedback faster — with examples from Indian CBSE and ICSE classrooms. You also learn to use AI safely: to check its answers for mistakes and to protect your students’ data."],
  ["I teach full-time. How much time will it take?", "Most lessons take 10–15 minutes and courses are self-paced, so you can learn in a free period, on the way home or on a weekend. Your progress is saved, so you continue exactly where you stopped."],
  ["Can I learn on my mobile phone?", "Yes. The website works in any smartphone browser. There is no app to download and you don’t need a laptop."],
  ["Will this help my career?", "Your certificate gives you proof of modern teaching skills that you can add to your CV and LinkedIn, and any school can verify it in seconds. We can’t promise a job or promotion — that depends on each school — but you will walk into interviews and appraisals with evidence instead of claims."],
  ["What if I fail the exam?", `Don’t worry, it happens. You can revise the lessons and try again. You get up to ${EXAM_ATTEMPT_POLICY.maxAttempts} attempts in any 24 hours, and after that you simply wait a day and try again.`],
  ["Is NextGen Educator free?", online
    ? "Registration is free. Each course has a one-time fee plus 18% GST, shown on the course before you pay; any free course is clearly marked Free. You can pay securely online by UPI, card or netbanking and start the course straight away — or, if you prefer, our representative calls you first and shares the payment details."
    : "Registration is free. Each course has a one-time fee plus 18% GST, shown on the course before you pay; any free course is clearly marked Free. Nothing is paid on the website — our representative calls you first and shares the payment details."],
  ["Are there free AI courses for teachers?", "Registering with NextGen Educator is free, and each of our courses has a small one-time fee. If you would like to explore first, our “Free AI courses” page lists the free courses that Anthropic (Claude), OpenAI (ChatGPT), Google (Gemini) and Microsoft (Copilot) offer teachers. Our courses add Indian classroom examples, simple step-by-step lessons and a certificate schools can verify."],
  ["Is the certificate approved by the government?", "No, and we want to be clear about that. It is a professional-development certificate that shows you have learned and been tested on these skills. It does not replace a B.Ed., TET or any government qualification. Any school can check that it is genuine by scanning its QR code or entering its credential ID on our website."],
  ["Why do you ask for Aadhaar or PAN and my CV?", "We verify every educator so our certificates are trustworthy for schools and employers. For Aadhaar we only need the masked version (last 4 digits visible). Documents are stored privately and only authorised administrators can view them."],
  ["How do I get access to a course?", online
    ? "Browse the catalog, open any course to see its full syllabus, and click “Request access” (free courses) or “Enroll now” (paid courses). Once your profile is complete, a paid course unlocks the moment you pay online — or you can ask our representative to call you first. Free courses are assigned by our team and appear in My Learning."
    : "Browse the catalog, open any course to see its full syllabus, and click “Request access” (free courses) or “Enroll now” (paid courses). For a paid course, our representative calls you for a short telephonic round first. Once your profile is complete, our team assigns the course and it appears in My Learning."],
  ["When can I take the certification exam?", "After you finish every lesson in every course of a program. The exam is timed and auto-graded, and passing gives you a QR-verified certificate instantly."],
  ["Can my school enrol a whole team?", "Yes — see “For Institutions” below for bulk enrolment, progress dashboards and custom exams."],
];
}

export default function Faq() {
  const list = faqs();
  return (
    <section id="faq" className="py-20 lg:py-28">
      {/* The institutions answer describes features still being built, so it stays out of structured data. */}
      <JsonLd data={faqLd(list.filter(([q]) => !q.startsWith("Can my school")))} />
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div className="text-center">
          <span className="eyebrow">FAQ</span>
          <h2 className="section-title mt-4">Questions teachers ask about our AI courses</h2>
        </div>
        <div className="mt-10 space-y-3">
          {list.map(([q, a]) => (
            <details key={q} className="group card overflow-hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 font-semibold text-navy-900 [&::-webkit-details-marker]:hidden">
                {q}
                <IconChevronDown className="h-5 w-5 shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
              </summary>
              <p className="px-6 pb-5 text-slate-600">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
