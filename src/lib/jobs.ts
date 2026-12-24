/**
 * Open roles on /careers. Client-safe data — edit here to add, change or close a role (set validThrough in the
 * past to close it). Pay ranges are shown publicly and sent to Google for Jobs, so keep them accurate; leave `pay` and
 * `salary` out to post a role without a package.
 */

export type Job = {
  id: string;
  title: string;
  team: "Content" | "Research & Data" | "Engineering" | "Product" | "Training" | "Marketing" | "Admissions" | "Internships";
  type: "Full-time" | "Internship" | "Contract";
  workMode: "On-site" | "Hybrid" | "Remote";
  locations: ("Vadodara" | "Pune" | "Prayagraj" | "Remote, India")[];
  experience: string;
  /** Shown as written, e.g. “₹3.6–5.4 LPA”. Optional: some roles don’t publish a package. */
  pay?: string;
  /** Machine-readable pay for structured data. Set together with `pay`. */
  salary?: { min: number; max: number; unit: "YEAR" | "MONTH" };
  openings: number;
  /** YYYY-MM-DD */
  posted: string;
  validThrough: string;
  summary: string;
  about: string[];
  responsibilities: string[];
  requirements: string[];
  niceToHave: string[];
  /** Internships: who may apply. */
  eligible?: string[];
  /** Internships: length options offered. */
  durations?: string[];
  skills: string[];
};

export const APPLICATION_STATUSES = ["new", "shortlisted", "interview", "offer", "rejected"] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

/**
 * Pauses hiring for every role and internship at once: /careers says so, job pages stop taking applications
 * and drop their Google for Jobs data, and the server refuses new applications. Set to false to reopen
 * (roles then follow their own validThrough dates again).
 */
export const HIRING_PAUSED = false;

const POSTED = "2026-12-07";
const UNTIL = "2027-03-31";

export const JOBS: Job[] = [
  {
    id: "digital-marketing-manager",
    title: "Digital Marketing Manager",
    team: "Marketing",
    type: "Full-time",
    workMode: "Remote",
    locations: ["Remote, India"],
    experience: "3–6 years",
    openings: 1,
    posted: "2026-12-25",
    validThrough: UNTIL,
    summary: "Own digital marketing for two of our major units, Cliccx and DocSlot: SEO, paid ads, social media and content, working remotely from anywhere in India.",
    about: [
      "This role looks after marketing for two of our major units: Cliccx and DocSlot.",
      "It is a fully remote, full-time role. You will work directly with the founders and own marketing results for both units, from planning to reporting.",
    ],
    responsibilities: [
      "Plan and run digital marketing for Cliccx and DocSlot across search, social, email and paid channels.",
      "Grow organic traffic with SEO: keyword research, on-page improvements, content briefs and link building.",
      "Run and optimise Google Ads, Meta Ads and LinkedIn Ads campaigns, and report cost per lead.",
      "Manage the social media calendar and content for LinkedIn, Instagram and YouTube.",
      "Create landing pages and email campaigns with clear calls to action, and A/B test them.",
      "Track results in Google Analytics 4 and Google Search Console, and share a clear monthly report.",
    ],
    requirements: [
      "3–6 years in digital marketing, with hands-on SEO and paid ads experience.",
      "Campaigns you have planned and run yourself, with results you can talk through.",
      "Working knowledge of Google Analytics 4, Google Search Console, Google Ads and Meta Ads Manager.",
      "Excellent written English.",
      "Comfortable working remotely: organised, self-driven and clear in written updates.",
    ],
    niceToHave: ["B2B or SaaS marketing experience", "Using AI tools for content and campaign work", "MBA / PGDM in Marketing"],
    skills: ["Digital marketing", "SEO", "Google Ads", "Meta Ads", "Social media marketing", "Content marketing", "Email marketing", "Google Analytics 4"],
  },
  {
    id: "content-correction-specialist",
    title: "Content Correction Specialist — Course QA",
    team: "Content",
    type: "Full-time",
    workMode: "Hybrid",
    locations: ["Vadodara", "Remote, India"],
    experience: "1–3 years",
    pay: "₹3.6–5.4 LPA",
    salary: { min: 360000, max: 540000, unit: "YEAR" },
    openings: 2,
    posted: POSTED,
    validThrough: UNTIL,
    summary: "Be the last pair of eyes on every lesson, quiz and exam question before thousands of teachers and students see it.",
    about: [
      "Our courses are read by teachers in small towns and big cities, by Class 7 students and by B.Tech engineers. Every one of them deserves content that is accurate, clear and free of errors.",
      "As a Content Correction Specialist you will review new and updated lessons, check facts and examples, fix grammar and tone, and make sure exam questions have one clearly correct answer. You will work closely with our subject experts and the AI Studio team.",
    ],
    responsibilities: [
      "Proofread and edit lessons, quizzes, exam questions and certificates for grammar, spelling, clarity and consistency (Indian English).",
      "Fact-check examples, dates, NEP 2020 and CBSE/ICSE references, and flag anything that needs a subject expert.",
      "Check that each exam question has exactly one defensible answer and a helpful explanation.",
      "Simplify language for teachers with low tech confidence without dumbing down the idea.",
      "Review AI-assisted drafts for hallucinations, bias and copied text before they go live.",
      "Maintain the style guide and a log of recurring errors so writers stop repeating them.",
    ],
    requirements: [
      "Graduate in English, Education, Journalism or a related field.",
      "1–3 years of proofreading, copy-editing or academic content experience (ed-tech, publishing or coaching).",
      "Excellent written English; a sharp eye for small mistakes.",
      "Comfortable with Google Docs/Sheets and tracked changes.",
      "Ability to review 15–20 lessons a week to a high standard.",
    ],
    niceToHave: ["B.Ed. or classroom teaching experience", "Working knowledge of Hindi", "Experience reviewing AI-generated text"],
    skills: ["Proofreading", "Copy-editing", "Fact-checking", "Style guides", "Google Docs"],
  },
  {
    id: "ai-research-analytics-associate",
    title: "AI Research & Analytics Associate",
    team: "Research & Data",
    type: "Full-time",
    workMode: "Hybrid",
    locations: ["Pune"],
    experience: "1–3 years",
    pay: "₹6–10 LPA",
    salary: { min: 600000, max: 1000000, unit: "YEAR" },
    openings: 1,
    posted: POSTED,
    validThrough: UNTIL,
    summary: "Turn learner data and AI research into decisions: which lessons work, where learners drop off, and what to build next.",
    about: [
      "We collect rich signals — lesson progress, quiz attempts, exam scores, enquiries and course-finder answers. We need someone who can turn them into clear answers for the founders, the content team and our school partners.",
      "You will also track research on AI in education (UNESCO, OECD, NCERT and academic papers) and summarise what it means for our courses.",
    ],
    responsibilities: [
      "Build and maintain dashboards for enrolments, completion, exam pass rates and drop-off by lesson.",
      "Run analyses such as: which personalised lessons improve completion, which exam questions are too easy or ambiguous.",
      "Design and analyse A/B tests on pages, emails and lesson formats.",
      "Prepare monthly progress reports for partner schools.",
      "Write short research briefs on AI-in-education studies and policy for the content and sales teams.",
      "Evaluate AI features (course finder, personalisation) with test sets and clear metrics.",
    ],
    requirements: [
      "Degree in Statistics, Economics, Computer Science, Engineering or similar.",
      "1–3 years in analytics or research.",
      "Strong SQL and Excel/Sheets; Python (pandas) for analysis.",
      "Experience with a BI tool such as Metabase, Looker Studio or Power BI.",
      "Can explain a chart to a non-technical founder in two sentences.",
    ],
    niceToHave: ["Experience with LLM evaluation or prompt testing", "Ed-tech or survey research background", "Basic statistics for experiments (confidence intervals, significance)"],
    skills: ["SQL", "Python", "pandas", "Dashboards", "A/B testing", "Research writing"],
  },
  {
    id: "forward-deployed-engineer",
    title: "Forward Deployed Engineer (FDE)",
    team: "Engineering",
    type: "Full-time",
    workMode: "Hybrid",
    locations: ["Pune", "Vadodara"],
    experience: "2–5 years",
    pay: "₹12–20 LPA",
    salary: { min: 1200000, max: 2000000, unit: "YEAR" },
    openings: 1,
    posted: POSTED,
    validThrough: UNTIL,
    summary: "Sit with our school and institution partners, understand their problems, and ship AI solutions on our platform that they actually use.",
    about: [
      "Schools and colleges that work with us want more than a course: bulk enrolment, progress reports for principals, custom AI tools for their teachers, integrations with their ERP. An FDE makes that happen.",
      "You will split your time between partner meetings (in person and online) and writing production code in our Next.js and Python stack. You own the outcome for each partner, end to end.",
    ],
    responsibilities: [
      "Run discovery with principals, coordinators and IT teams; turn their needs into a small, clear scope.",
      "Build and ship features and integrations: bulk onboarding, SSO, reporting exports, custom AI assistants grounded in a school’s own material.",
      "Deploy and monitor LLM features with evals, guardrails and cost controls.",
      "Lead training sessions so partner staff can use what you built.",
      "Feed what you learn back to the core product team, and turn one-off work into reusable product.",
      "Travel to partner institutions in Gujarat, Maharashtra and Uttar Pradesh (about 20–30% of the time).",
    ],
    requirements: [
      "B.Tech/B.E./MCA in Computer Science or a related field.",
      "2–5 years building and shipping web applications in production.",
      "Strong TypeScript/React (Next.js preferred) and Python.",
      "Hands-on experience with LLM APIs: structured outputs, RAG, tool calling.",
      "Clear communicator in English and Hindi; comfortable presenting to non-technical people.",
    ],
    niceToHave: ["Customer-facing engineering or solutions experience", "PostgreSQL, Docker and cloud deployment", "Experience in ed-tech or with schools"],
    skills: ["TypeScript", "Next.js", "Python", "LLM APIs", "RAG", "PostgreSQL", "Customer discovery"],
  },
  {
    id: "ai-studio-expert",
    title: "AI Studio Expert — Generative AI Content & Tools",
    team: "Product",
    type: "Full-time",
    workMode: "Remote",
    locations: ["Remote, India"],
    experience: "1–4 years",
    pay: "₹5–9 LPA",
    salary: { min: 500000, max: 900000, unit: "YEAR" },
    openings: 2,
    posted: POSTED,
    validThrough: UNTIL,
    summary: "Use the best AI tools — text, image, video and voice — to create lesson visuals, explainers and prompt libraries for our courses.",
    about: [
      "Our AI Studio produces the diagrams, illustrations, short explainer videos and ready-to-use prompts inside every course. We are looking for people who know AI tools deeply and have taste.",
      "You will prototype new formats, write and test prompts, and build repeatable workflows so a small team can produce high-quality content quickly and safely.",
    ],
    responsibilities: [
      "Create lesson illustrations, diagrams, infographics and short explainer videos with generative AI tools, then polish them.",
      "Write, test and document prompts for teachers and students (our Prompt Vaults), with clear examples.",
      "Compare AI tools and models for quality, cost and safety; recommend what we should use.",
      "Build simple workflows that turn a lesson outline into visuals and quiz drafts for review.",
      "Check outputs for copyright, bias, cultural fit for India and factual accuracy.",
      "Keep a library of reusable styles, templates and prompts.",
    ],
    requirements: [
      "1–4 years in design, content creation or AI-assisted production.",
      "A portfolio of work made with AI tools (images, video, presentations or prompt libraries).",
      "Expert user of major chat assistants and at least one image or video generation tool.",
      "Good visual sense and basic editing skills (Canva, Figma or similar).",
      "Strong written English.",
    ],
    niceToHave: ["Experience with education content", "Basic scripting or automation (Apps Script, Zapier, Python)", "Voice-over or video editing skills"],
    skills: ["Prompt engineering", "Image generation", "Video generation", "Canva/Figma", "Content design"],
  },
  {
    id: "ai-trainer",
    title: "AI Trainer — Teacher & Student Workshops",
    team: "Training",
    type: "Full-time",
    workMode: "On-site",
    locations: ["Prayagraj", "Vadodara"],
    experience: "2+ years teaching or training",
    pay: "₹4.2–7.2 LPA + travel allowance",
    salary: { min: 420000, max: 720000, unit: "YEAR" },
    openings: 3,
    posted: POSTED,
    validThrough: UNTIL,
    summary: "Lead hands-on AI workshops for school teachers and students — in classrooms, staff rooms and online — in English and Hindi.",
    about: [
      "Many teachers are worried that AI will make them irrelevant. Our trainers show them, patiently and practically, how AI can save them hours and make them better teachers.",
      "You will deliver workshops at partner schools, run live online sessions, and support teachers while they finish their certification.",
    ],
    responsibilities: [
      "Deliver 2–4 workshops a week for teachers and students (in person and online).",
      "Demonstrate AI tools for lesson planning, worksheets, assessment and feedback, using examples from Indian classrooms.",
      "Adapt sessions for different audiences: pre-primary teachers, subject teachers, principals and students.",
      "Collect feedback and report attendance, questions and outcomes after each session.",
      "Help teachers complete their courses and prepare for the certification exam.",
      "Travel to schools within your region (about 40% of the time).",
    ],
    requirements: [
      "Graduate; B.Ed. or teaching certification preferred.",
      "2+ years of classroom teaching or corporate training.",
      "Confident, warm presenter in English and Hindi.",
      "Daily user of AI tools such as ChatGPT, Gemini or Copilot.",
      "Willing to travel within the region.",
    ],
    niceToHave: ["Experience training adults", "Knowledge of a third Indian language (Gujarati, Marathi…)", "Content creation for social media"],
    skills: ["Training delivery", "Classroom pedagogy", "AI tools", "Public speaking", "Hindi & English"],
  },
  {
    id: "telecaller-admissions",
    title: "Telecaller — Admissions & Course Counselling",
    team: "Admissions",
    type: "Full-time",
    workMode: "On-site",
    locations: ["Vadodara"],
    experience: "0–2 years (freshers welcome)",
    pay: "₹2.4–3.6 LPA + monthly incentives",
    salary: { min: 240000, max: 360000, unit: "YEAR" },
    openings: 4,
    posted: POSTED,
    validThrough: UNTIL,
    summary: "Call teachers, parents and students who asked for help, understand their goals, and guide them to the right course.",
    about: [
      "Every day, teachers and students ask us to call them back. Many are nervous about technology. Our counsellors listen first, explain simply and never push — and that is why people trust us.",
      "You will work from our Vadodara office with a supportive team lead, a clear script and full training on our courses.",
    ],
    responsibilities: [
      "Call back enquiries from the website within one working day (60–80 calls a day).",
      "Understand each person’s role, goal and budget; recommend suitable courses honestly.",
      "Explain registration, profile completion, payment and certification in simple language.",
      "Follow up by phone and WhatsApp, and update every call in our admin portal.",
      "Meet weekly enrolment targets and earn monthly incentives.",
    ],
    requirements: [
      "12th pass or graduate.",
      "Clear, polite spoken Hindi and English; Gujarati is a plus.",
      "Basic computer and smartphone skills.",
      "Patience and a genuine wish to help people.",
      "Available Monday to Saturday, 10 am – 7 pm.",
    ],
    niceToHave: ["Experience in ed-tech, insurance or banking tele-sales", "Familiarity with CRM tools", "Teaching background"],
    skills: ["Communication", "Counselling", "Follow-up", "CRM", "Hindi & English"],
  },
  {
    id: "intern-software-engineering",
    title: "Software Engineering Intern — AI Products",
    team: "Internships",
    type: "Internship",
    workMode: "Hybrid",
    locations: ["Pune", "Remote, India"],
    experience: "Students & recent graduates",
    pay: "₹10,000–20,000 / month stipend",
    salary: { min: 10000, max: 20000, unit: "MONTH" },
    openings: 4,
    posted: POSTED,
    validThrough: UNTIL,
    summary: "Ship real features to real users: AI course tools, admin dashboards and APIs on a modern Next.js and Python stack.",
    about: [
      "You will join our engineering team as a full contributor, not a spectator. Interns here write code that goes to production in their first month, with code review and a mentor.",
      "Strong interns receive a pre-placement offer (PPO).",
    ],
    responsibilities: [
      "Build features in Next.js (React, TypeScript) and Python services, with tests.",
      "Work on AI features: prompts, retrieval, evaluation and guardrails.",
      "Fix bugs, improve performance and accessibility on mobile.",
      "Write clear pull requests and take part in code reviews.",
      "Present a demo of your work at the end of the internship.",
    ],
    requirements: [
      "Pursuing or recently completed B.Tech/B.E. (CSE, IT, ECE) or MCA/BCA.",
      "Solid programming fundamentals in JavaScript/TypeScript or Python.",
      "At least one project you built yourself (GitHub link).",
      "Available full-time for 3 or 6 months.",
    ],
    niceToHave: ["React or Next.js experience", "Has called an LLM API in a project", "SQL basics"],
    eligible: ["B.Tech / B.E. — CSE", "B.Tech / B.E. — IT", "B.Tech / B.E. — ECE / allied", "MCA", "BCA", "M.Tech / M.Sc. CS"],
    durations: ["3 months", "6 months"],
    skills: ["TypeScript", "React", "Python", "Git", "LLM APIs"],
  },
  {
    id: "intern-marketing",
    title: "Marketing Intern — Growth & Content",
    team: "Internships",
    type: "Internship",
    workMode: "Hybrid",
    locations: ["Vadodara", "Remote, India"],
    experience: "Students & recent graduates",
    pay: "₹8,000–15,000 / month stipend",
    salary: { min: 8000, max: 15000, unit: "MONTH" },
    openings: 3,
    posted: POSTED,
    validThrough: UNTIL,
    summary: "Help teachers and students across India discover NextGen Educator — through social media, campaigns, school outreach and partnerships.",
    about: [
      "You will work with the founders on real campaigns with real budgets and see exactly which ideas bring in learners.",
      "Strong interns receive a pre-placement offer (PPO).",
    ],
    responsibilities: [
      "Plan and create posts, reels and carousels for Instagram, LinkedIn, YouTube and WhatsApp channels.",
      "Run small paid campaigns and report cost per enquiry and per enrolment.",
      "Research schools and colleges, and help prepare partnership proposals.",
      "Write landing-page copy and emails; test what converts.",
      "Organise webinars and campus events for students.",
    ],
    requirements: [
      "Pursuing or recently completed MBA/PGDM (Marketing) or BBA/BMS.",
      "Excellent written English; Hindi is a plus.",
      "Comfortable with Canva and social media analytics.",
      "Available for 3 or 6 months.",
    ],
    niceToHave: ["A personal page or portfolio with growing followers", "Google Ads or Meta Ads basics", "Interest in education"],
    eligible: ["MBA / PGDM — Marketing", "BBA / BMS", "Mass Communication / Journalism"],
    durations: ["3 months", "6 months"],
    skills: ["Social media", "Content writing", "Canva", "Campaign analytics", "Outreach"],
  },
  {
    id: "intern-hr",
    title: "HR Intern — Talent Acquisition & People Ops",
    team: "Internships",
    type: "Internship",
    workMode: "On-site",
    locations: ["Vadodara"],
    experience: "Students & recent graduates",
    pay: "₹8,000–12,000 / month stipend",
    salary: { min: 8000, max: 12000, unit: "MONTH" },
    openings: 2,
    posted: POSTED,
    validThrough: UNTIL,
    summary: "Help us hire trainers, telecallers and engineers — and make NextGen Educator a great place to work as we grow.",
    about: [
      "We are hiring across several teams this quarter. You will own parts of the hiring process end to end and learn how a growing ed-tech company builds its team.",
      "Strong interns receive a pre-placement offer (PPO).",
    ],
    responsibilities: [
      "Screen applications from this careers page and schedule interviews.",
      "Source candidates on LinkedIn, Naukri and campus networks.",
      "Coordinate onboarding: documents, induction, first-week plans.",
      "Maintain HR records and help draft policies.",
      "Plan employee engagement activities.",
    ],
    requirements: [
      "Pursuing or recently completed MBA/PGDM (HR) or BBA.",
      "Organised, discreet and good with people.",
      "Good spoken and written English and Hindi.",
      "Available for 3 or 6 months, on-site in Vadodara.",
    ],
    niceToHave: ["Experience with an ATS or Google Sheets trackers", "Campus placement committee experience"],
    eligible: ["MBA / PGDM — HR", "BBA", "MA / MSW — HR"],
    durations: ["3 months", "6 months"],
    skills: ["Recruiting", "Screening", "Onboarding", "HR operations", "Communication"],
  },
];

export const jobById = (id: string) => JOBS.find((j) => j.id === id);

/** Is this role taking applications today? (IST dates are close enough to UTC here: roles close at day end.) */
export const isJobOpen = (j: Job) => !HIRING_PAUSED && j.validThrough >= new Date().toISOString().slice(0, 10);

export const isInternship = (j: Job) => j.type === "Internship";

export const NOTICE_PERIODS = ["Immediately", "15 days", "30 days", "60 days", "90 days"] as const;
export const EXPERIENCE_BANDS = ["Fresher", "Less than 1 year", "1–2 years", "2–3 years", "3–5 years", "5–8 years", "8+ years"] as const;
