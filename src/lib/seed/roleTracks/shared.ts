import type { ExamQuestion } from "../../catalog";

/**
 * Shared pieces for the Role-Ready Tracks. Each question builder rotates the correct option across A–D,
 * so authors can always write the right answer first.
 */
export function questions(prefix: string) {
  let n = 0;
  return (id: string, prompt: string, options: string[], explanation: string, scenario?: string): ExamQuestion => {
    const target = [1, 3, 0, 2][n++ % 4] % options.length;
    const wrong = options.slice(1);
    return { id: `${prefix}-${id}`, prompt, ...(scenario ? { scenario } : {}), options: [...wrong.slice(0, target), options[0], ...wrong.slice(target)], answer: target, explanation };
  };
}

/**
 * The common first round at mass recruiters (TCS NQT Foundation, Accenture Cognitive, Capgemini, Cognizant GenC):
 * quantitative aptitude, logical reasoning and English. Mock exam 1 of every track opens with these.
 */
export function aptitudeSet(prefix: string): ExamQuestion[] {
  const q = questions(`${prefix}-apt`);
  return [
    q("01", "A laptop’s price goes up by 20% and then comes down by 20%. Compared with the original price, the final price is…", ["4% lower", "The same", "4% higher", "2% lower"], "Multiply the changes: 1.20 × 0.80 = 0.96, so the final price is 96% of the original, 4% lower. A rise and an equal fall never cancel out."),
    q("02", "A shopkeeper buys a phone for ₹800 and sells it for ₹1,000. What is the profit percentage?", ["25%", "20%", "200%", "12.5%"], "Profit % is always on the cost price: profit ₹200 ÷ cost ₹800 × 100 = 25%. Dividing by the selling price (₹1,000) gives the common wrong answer of 20%."),
    q("03", "Asha can finish a task in 12 days and Ravi can finish it in 6 days. Working together, how many days will they take?", ["4 days", "9 days", "3 days", "6 days"], "Add their work per day: 1/12 + 1/6 = 1/12 + 2/12 = 3/12 = 1/4 of the task per day, so 4 days."),
    q("04", "A car travels at 60 km/h for 2 hours and then at 40 km/h for 3 hours. What is its average speed for the whole journey?", ["48 km/h", "50 km/h", "45 km/h", "52 km/h"], "Average speed = total distance ÷ total time = (120 + 120) km ÷ 5 h = 48 km/h. Simply averaging 60 and 40 gives 50, which is wrong because the car spent longer at 40 km/h."),
    q("05", "₹1,200 is shared between two friends in the ratio 3 : 5. What is the smaller share?", ["₹450", "₹400", "₹750", "₹360"], "3 + 5 = 8 parts, so one part is ₹1,200 ÷ 8 = ₹150. The smaller share is 3 × ₹150 = ₹450."),
    q("06", "The average of five numbers is 20. When one number, 40, is removed, what is the average of the remaining four?", ["15", "20", "16", "10"], "The five numbers add up to 5 × 20 = 100. Removing 40 leaves 60, and 60 ÷ 4 = 15."),
    q("07", "Find the next number: 2, 6, 12, 20, 30, ?", ["42", "40", "36", "44"], "The gaps are 4, 6, 8, 10, so the next gap is 12: 30 + 12 = 42. (Each term is n × (n + 1): 1×2, 2×3, 3×4 …)"),
    q("08", "If CAT is written as DBU in a code, how is DOG written?", ["EPH", "EPG", "CNF", "DPH"], "Each letter moves one place forward: C→D, A→B, T→U. So D→E, O→P, G→H gives EPH."),
    q("09", "Pointing to a man, Riya says, “He is the son of my mother’s only brother.” How is the man related to Riya?", ["Cousin", "Brother", "Uncle", "Nephew"], "Riya’s mother’s only brother is Riya’s maternal uncle. The uncle’s son is Riya’s cousin."),
    q(
      "10",
      "Statements: All analysts are graduates. Some graduates are engineers. Which conclusion follows?",
      ["Neither “Some analysts are engineers” nor “No analyst is an engineer” definitely follows", "Some analysts are engineers", "No analyst is an engineer", "All engineers are analysts"],
      "The engineers who are graduates may or may not include any analysts. When a conclusion is only possible, not certain, it does not follow. Draw a quick Venn diagram to check.",
    ),
    q("11", "Choose the correct word: “Neither the manager nor the developers ___ available for the call.”", ["were", "was", "is", "has been"], "With “neither … nor”, the verb agrees with the nearer subject. “Developers” is plural, so “were” is correct."),
    q(
      "12",
      "You are replying to a recruiter’s email. Which line is correct, professional English?",
      ["Thank you for the update. I will share the documents by Friday.", "Kindly revert back with the needful at the earliest.", "Pls send me the details asap.", "I am having the documents, will do the needful."],
      "“Revert back” and “do the needful” are common Indian-English habits that sound unclear to many employers (“revert” already means “reply”), and text-message shortcuts look careless. Short, specific sentences work best, and communication rounds score exactly this.",
    ),
  ];
}

/** Every track's interview closes with the HR round; these are the questions Indian IT recruiters ask most. */
export const HR_PREP = [
  { q: "Tell me about yourself.", hint: "60–90 seconds: who you are (degree, college), what you have built or done (one project with a result), and why this role. Don’t recite your CV or family details." },
  { q: "Are you comfortable with relocation, night shifts and a service agreement (bond)?", hint: "Answer honestly. If you have a limit, say it calmly with the reason. Read the offer’s bond terms before you agree to anything." },
  { q: "Why should we hire you over other freshers?", hint: "Give one proof, not adjectives: a project, a score, a certificate an employer can verify, or a time you learned something hard quickly." },
  { q: "Explain the gap in your education or career.", hint: "Be brief and truthful, then move to what you did in that time to build skills (courses, projects, this track)." },
];
