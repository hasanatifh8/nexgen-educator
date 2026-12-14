/**
 * FAQs for the student and tech-career pages. Shared by the pages, their FAQPage structured data and /llms.txt,
 * so search engines and AI assistants read exactly what visitors read.
 */
export const STUDENT_FAQ: [string, string][] = [
  ["Is it free?", "Signing up is free. Each course has a small fee, shown on its card above and on the course page, plus 18% GST. You see the full amount before you pay, and nothing is charged until you choose to enroll."],
  ["Do I need my parent’s permission?", "If you are under 18, yes. When you sign up, we email your parent or guardian a link to approve your account. You can start learning as soon as they approve."],
  ["What information do you keep?", "Your name, email, date of birth, school or college details, and your lesson progress and exam results — only to run your account and issue certificates. We never ask students for ID documents, and we never show ads or sell data."],
  ["Isn’t using AI for studies cheating?", "Not when you use it the right way. Our courses teach you to use AI to understand, practise and get feedback — and to write your own answers and follow your school’s rules."],
  ["Will I get a certificate?", "Yes. Finish the lessons, pass the online exam, and you get a certificate with a QR code and credential ID that anyone can verify."],
];

export const ENGINEERING_FAQ: [string, string][] = [
  ["Do I need machine-learning or maths background?", "No. This is an engineering course, not a model-training course. If you can write Python functions, use pip and call an HTTP API, you are ready. We explain every new library as we use it."],
  ["Which AI provider does the code use?", "The code talks to any OpenAI-compatible Chat Completions endpoint through httpx, so you can use the provider of your choice — including free tiers and local models — by changing a URL and a key in your .env file."],
  ["Is there video?", "It is a read-and-build course: detailed text, diagrams and code you run yourself. Each lesson needs at least a minute of reading before you can mark it complete — real progress comes from doing the mini-challenges."],
  ["I’m a working developer, not a student. Can I join?", "Yes. Choose “Engineer or developer” when you sign up and enter your company and role. Junior developers are exactly who this course is for."],
  ["Will I get a certificate?", "Yes. Finish the lessons and pass a 25-question online exam (70% to pass) to earn the Ship AI: Production AI Engineer certificate with a QR code anyone can verify."],
];
