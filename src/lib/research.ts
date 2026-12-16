/**
 * Published research we cite on the site and in school proposals.
 *
 * Rules (UNESCO’s name and logo policy: https://www.unesco.org/en/logo-patronage):
 * - Cite publications by title, year and link, exactly as published. Quotes must be verbatim.
 * - Never use the UNESCO logo, and never say or imply that UNESCO endorses, approves, certifies,
 *   partners with or is affiliated with NextGen Educator, or that our courses are “aligned with” its
 *   framework unless a documented mapping exists. That needs UNESCO’s prior written authorisation.
 */

export type Source = { publisher: string; title: string; year: number; url: string };

export const UNESCO_AI_TEACHERS: Source = {
  publisher: "UNESCO",
  title: "AI competency framework for teachers",
  year: 2024,
  url: "https://www.unesco.org/en/articles/ai-competency-framework-teachers",
};

export const NEP_2020: Source = {
  publisher: "Ministry of Education, Government of India",
  title: "National Education Policy 2020",
  year: 2020,
  url: "https://ncert.nic.in/pdf/nep/NEP_2020.pdf",
};

/** Verbatim from NEP 2020 (teacher CPD, and the same expectation for school leaders). */
export const NEP_QUOTES = {
  teachers: "Each teacher will be expected to participate in at least 50 hours of CPD opportunities every year",
  leaders: "Such leaders will also be expected to participate in 50 hours or more of CPD modules per year",
} as const;

/** Verbatim from the publication page of UNESCO_AI_TEACHERS. */
export const UNESCO_FINDINGS = {
  gap: "few countries have defined these competencies or developed national programmes to train teachers in AI, leaving many educators without proper guidance",
  scope: "15 competencies across five dimensions",
  dimensions: ["Human-centred mindset", "Ethics of AI", "AI foundations and applications", "AI pedagogy", "AI for professional learning"],
  levels: ["Acquire", "Deepen", "Create"],
} as const;

export const NOT_AFFILIATED =
  "NextGen Educator is an independent organisation. It is not affiliated with, endorsed by or a partner of UNESCO. Publications are cited for information only.";

export const cite = (s: Source) => `${s.publisher}, ${s.title} (${s.year})`;

/**
 * What public figures have said about AI, shown as “news clippings” on the home page.
 *
 * Rules: verbatim only, from the linked source; no photos or logos of the people quoted (personality
 * rights); never imply they know of, endorse or use NextGen Educator. Re-check a quote against its
 * source before changing it, and drop it if the source disappears.
 */
export type LeaderQuote = { quote: string; name: string; role: string; context: string; date: string; url: string };

export const LEADER_QUOTES: LeaderQuote[] = [
  {
    quote: "If we harness AI carefully and share its benefits equally across society, all students can benefit.",
    name: "Sal Khan",
    role: "Founder and CEO, Khan Academy",
    context: "Khan Academy blog",
    date: "14 Mar 2023",
    url: "https://blog.khanacademy.org/harnessing-ai-so-that-all-students-benefit-a-nonprofit-approach-for-equal-access/",
  },
  {
    quote: "I believe the transition we are seeing right now with AI will be the most profound in our lifetimes, far bigger than the shift to mobile or to the web before it.",
    name: "Sundar Pichai",
    role: "CEO, Google and Alphabet",
    context: "Google blog",
    date: "6 Dec 2023",
    url: "https://blog.google/technology/ai/google-gemini-ai/",
  },
  {
    quote: "The development of AI is as fundamental as the creation of the microprocessor, the personal computer, the Internet, and the mobile phone.",
    name: "Bill Gates",
    role: "Co-founder, Microsoft",
    context: "“The Age of AI has begun”, GatesNotes",
    date: "21 Mar 2023",
    url: "https://www.gatesnotes.com/The-Age-of-AI-Has-Begun",
  },
  {
    quote: "Just as electricity transformed almost everything 100 years ago, today I actually have a hard time thinking of an industry that I don’t think AI will transform in the next several years.",
    name: "Andrew Ng",
    role: "AI scientist and educator",
    context: "Stanford Graduate School of Business",
    date: "11 Mar 2017",
    url: "https://www.gsb.stanford.edu/insights/andrew-ng-why-ai-new-electricity",
  },
];

export const QUOTES_NOT_AFFILIATED =
  "Quotes are reproduced word for word from the public sources linked above. The people quoted are not affiliated with and do not endorse NextGen Educator.";
