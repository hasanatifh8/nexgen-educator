import type { SupportTopic } from "@/lib/supportTypes";

export type QuickAnswer = { q: string; a: string; link?: { label: string; href: string } };

/** Short self-help answers shown when a topic is picked, so many problems are solved in seconds. */
export const QUICK_ANSWERS: Record<SupportTopic, QuickAnswer[]> = {
  payment: [
    {
      q: "I paid, but my course isn’t open",
      a: "Courses open automatically within a few minutes of payment, and we email your receipt. Please check My Learning → Payments. If money was deducted and it still isn’t open after 30 minutes, send us a request below with your UPI or bank reference number — we’ll fix it quickly.",
      link: { label: "Open My Payments", href: "/my-learning/payments" },
    },
    {
      q: "Money was deducted but the payment failed",
      a: "Don’t worry. If a payment fails, the bank returns the money to your account on its own, usually within 5–7 working days. If it isn’t back by then, send us a request with the reference number and we’ll follow it up for you.",
    },
    {
      q: "I need a receipt for my payment",
      a: "Your receipt is emailed as soon as the payment goes through (please check Spam too). You can also see every payment in My Learning → Payments.",
      link: { label: "Open My Payments", href: "/my-learning/payments" },
    },
  ],
  access: [
    {
      q: "I forgot my password",
      a: "Use “Forgot password” on the login page and enter the email you registered with. We’ll email you a link to set a new password (check Spam if you don’t see it in 2 minutes).",
      link: { label: "Reset my password", href: "/forgot-password" },
    },
    {
      q: "My course isn’t showing",
      a: "Log in with the same email you used to register or pay, then open My Learning → My courses. A paid course opens within minutes of payment; a free course opens once our team approves your request.",
      link: { label: "Open My courses", href: "/my-learning/courses" },
    },
  ],
  study: [
    {
      q: "A lesson won’t open or looks broken",
      a: "Refresh the page, check your internet, and try Google Chrome. If it still doesn’t work, send us a request with the lesson name and a screenshot.",
    },
    {
      q: "Is my progress saved?",
      a: "Yes. Every lesson you finish is saved automatically. You can stop any time and continue later from My Learning, on any phone or computer.",
      link: { label: "Continue learning", href: "/my-learning" },
    },
  ],
  exam: [
    {
      q: "Where is my certificate?",
      a: "Your certificate appears in My Learning → Certificates as soon as you pass the course exam. You can download it and share it from there.",
      link: { label: "Open My certificates", href: "/my-learning/certificates" },
    },
    {
      q: "The name on my certificate is wrong",
      a: "The certificate uses the name on your account. Send us a request with the correct spelling and we’ll fix it for you.",
    },
  ],
  account: [
    {
      q: "I want to change my email or phone number",
      a: "For your safety, our team makes this change. Send a request below from your current email and phone, and tell us the new details.",
    },
    {
      q: "My profile is waiting for verification",
      a: "Our team checks profiles by hand, usually within one working day. You’ll get an email as soon as it’s done.",
      link: { label: "Open My profile", href: "/my-learning/profile" },
    },
  ],
  other: [],
};

/** Placeholder for the message box, so people know what to write for each topic. */
export const MESSAGE_HINT: Record<SupportTopic, string> = {
  payment: "e.g. I paid ₹375 by UPI on 14 Dec at 4 pm for AI Explorers. Money was deducted but the course is still locked.",
  access: "e.g. I registered with my Gmail but I can’t log in. It says “wrong password”.",
  study: "e.g. In Module 2, the lesson “Prompting basics” shows a blank page on my phone.",
  exam: "e.g. I passed the exam yesterday but the certificate is not showing.",
  account: "e.g. Please change my phone number from 98765 43210 to 91234 56789.",
  other: "Tell us what happened and what you need. The more detail, the faster we can help.",
};
