import { BRAINMAP_RANK_DAY, PARTS, SKILLS, SKILL_IDS, type PartId, type SkillId } from "./config";

/** Scoring, Brain Styles, report text and ranks. Pure functions; no questions or answers in here. */

export type SkillScores = Record<SkillId, { got: number; max: number }>;
export type BrainMapResult = {
  userId: string;
  attemptId: string;
  /** Class and school when the test was taken; ranks are within this class for good. */
  className: string;
  school: string;
  /** Question set. Missing = the first, easier set; ranks never mix the two. */
  set?: 2;
  points: number;
  maxPoints: number;
  correct: number;
  skills: SkillScores;
  /** Which skill's hard question was right: breaks ties between equal strengths. */
  hardRight: SkillId[];
  durationMs: number;
  finishedAt: string;
  /** Admin previews never count towards anyone's rank. */
  ranked: boolean;
};

/** `right` = ids answered correctly. */
export function scoreTest(questions: { id: string; part: PartId; skill: SkillId }[], right: Set<string>) {
  const skills = Object.fromEntries(SKILL_IDS.map((s) => [s, { got: 0, max: 0 }])) as SkillScores;
  const hardRight: SkillId[] = [];
  for (const q of questions) {
    const pts = PARTS[q.part].points;
    skills[q.skill].max += pts;
    if (!right.has(q.id)) continue;
    skills[q.skill].got += pts;
    if (q.part === 3) hardRight.push(q.skill);
  }
  const sum = (k: "got" | "max") => SKILL_IDS.reduce((n, s) => n + skills[s][k], 0);
  return { skills, hardRight, points: sum("got"), maxPoints: sum("max"), correct: questions.filter((q) => right.has(q.id)).length };
}

export const skillPercent = (s: { got: number; max: number }) => (s.max ? Math.round((s.got / s.max) * 100) : 0);
export const skillBand = (pct: number) => (pct >= 75 ? "Superpower" : pct >= 45 ? "Growing strong" : "Ready to grow");

/** Skills from strongest to weakest. */
export const rankedSkills = (r: Pick<BrainMapResult, "skills" | "hardRight">): SkillId[] =>
  [...SKILL_IDS].sort(
    (a, b) =>
      skillPercent(r.skills[b]) - skillPercent(r.skills[a]) ||
      Number(r.hardRight.includes(b)) - Number(r.hardRight.includes(a)) ||
      SKILL_IDS.indexOf(a) - SKILL_IDS.indexOf(b),
  );

type Advice = {
  style: string;
  styleText: string;
  /** Shown to everyone outside the top ranks. */
  badge: string;
  /** How to study using this strength. */
  useTip: string;
  /** How to grow this skill. */
  growTip: string;
  usePrompt: { title: string; body: string };
  growPrompt: { title: string; body: string };
  habit: { title: string; body: string };
};

export const ADVICE: Record<SkillId, Advice> = {
  detective: {
    style: "Pattern Detective",
    styleText: "You look for clues, notice what doesn’t fit and like to know why. You don’t believe something just because it sounds sure.",
    badge: "Sharp-Eyed Detective",
    useTip: "Study like a detective: after each topic, write one “why?” question and find the proof in your textbook.",
    growTip: "Before you accept an answer, ask “How do I know this is true?” and check it in one more place.",
    usePrompt: { title: "Find the mistake", body: "I am in Class {class}. Write 5 short statements about [topic]. Make 2 of them wrong. Don’t tell me which ones. Let me guess, then explain each answer in simple words." },
    growPrompt: { title: "Show me the proof", body: "I am in Class {class}. Explain [topic] in 5 simple steps. After each step, ask me one question to check that I understood it before you go on." },
    habit: { title: "True or trick?", body: "At dinner, everyone says three things about their day: two true and one made up. Your child finds the made-up one and says which clue gave it away." },
  },
  visual: {
    style: "Visual Thinker",
    styleText: "You are good at seeing things in your mind: shapes, maps and how the parts fit together.",
    badge: "Bright Visual Thinker",
    useTip: "Turn each chapter into one page of pictures: a mind map, a flowchart or a labelled drawing. Then explain it aloud.",
    growTip: "Draw it before you solve it. A quick rough sketch makes maths word problems and science much clearer.",
    usePrompt: { title: "Turn it into a map", body: "I am in Class {class}. Turn [topic] into a mind map I can draw by hand. Give me one main idea, 4 branches and 2 short points on each branch, in simple words." },
    growPrompt: { title: "Help me picture it", body: "I am in Class {class}. Describe [topic] as a scene I can picture in my mind. Then tell me step by step how to draw a simple labelled diagram of it." },
    habit: { title: "Two-minute sketch", body: "Ask your child to draw one thing from the day as a small map or picture, such as the way to school or how tea is made, and explain it to you." },
  },
  questioning: {
    style: "Smart Communicator",
    styleText: "You choose your words well and ask for exactly what you need. That is a big help in class and with AI tools.",
    badge: "Clear-Question Champion",
    useTip: "Before each class, write one clear question about the chapter. Asking it helps you listen for the answer.",
    growTip: "Make questions sharper with three parts: what you want, who it is for, and how long or simple it should be.",
    usePrompt: { title: "Quiz me with questions", body: "I am in Class {class}. Be my teacher for [topic]. Don’t give me the answers. Ask me one question at a time, and give me a small hint if I get stuck." },
    growPrompt: { title: "Make my question better", body: "I am in Class {class}. My question is: “[write your question]”. Show me how to make it clearer, tell me what was missing, and then answer the better question in simple words." },
    habit: { title: "One good question", body: "Instead of “How was school?”, ask your child: “What question did you ask today?” Then ask one back about something you both don’t know." },
  },
  focus: {
    style: "Focus Champion",
    styleText: "You notice small details and hold several things in your mind at once. That helps you follow steps and avoid silly mistakes.",
    badge: "Steady Focus Star",
    useTip: "Use short, active quizzes: close the book, write what you remember, then check. Repeat after 1 day, 3 days and 7 days.",
    growTip: "Study in 20-minute rounds with the phone in another room, then take a 5-minute break and move about.",
    usePrompt: { title: "Quick recall quiz", body: "I am in Class {class}. Give me a 10-question quick quiz on [topic], one question at a time. At the end, list only the points I got wrong so I can revise them." },
    growPrompt: { title: "My 7-day revision plan", body: "I am in Class {class}. I have a test on [topic] in 7 days and 30 minutes a day. Make a simple plan with short quizzes on days 1, 3 and 7. Put it in a table." },
    habit: { title: "The tray game", body: "Put 8 small things on a tray for 20 seconds, then cover it. Your child names as many as possible. Take one away and see if they notice which." },
  },
  ideas: {
    style: "Creative Builder",
    styleText: "When one plan is blocked, you find another. You see new uses for ordinary things and enjoy making something of your own.",
    badge: "Bold Idea Builder",
    useTip: "Learn by making: turn a chapter into a small model, a comic, a song or a game for a friend.",
    growTip: "Never stop at your first idea. Write three different ways to solve a problem, then pick the best one.",
    usePrompt: { title: "Be my idea partner", body: "I am in Class {class}. I want to make a project on [topic] using things at home. Ask me 5 “what if…?” questions to start my own ideas. Don’t give me a finished project." },
    growPrompt: { title: "Three ways to solve it", body: "I am in Class {class}. My problem is: [write your problem]. Give me 3 very different hints, not full answers, so that I can work out my own solution." },
    habit: { title: "Second-use challenge", body: "Pick one thing at home, such as a spoon, a newspaper or a bottle cap. Take turns naming new uses for it until someone runs out of ideas." },
  },
};

/** Everything written on the report, worked out from the result. */
export function reportFor(r: Pick<BrainMapResult, "skills" | "hardRight" | "className">) {
  const order = rankedSkills(r);
  const top = order[0];
  const low = order[order.length - 1];
  const low2 = order[order.length - 2];
  const fill = (p: { title: string; body: string }) => ({ title: p.title, body: p.body.replaceAll("{class}", r.className) });
  return {
    top,
    style: ADVICE[top].style,
    styleText: ADVICE[top].styleText,
    badge: ADVICE[top].badge,
    bars: SKILL_IDS.map((id) => {
      const pct = skillPercent(r.skills[id]);
      return { id, name: SKILLS[id].name, pct, band: skillBand(pct), color: SKILLS[id].color };
    }),
    tips: [ADVICE[top].useTip, ADVICE[low].growTip, ADVICE[low2].growTip],
    prompts: [fill(ADVICE[top].usePrompt), fill(ADVICE[low].growPrompt)],
    habit: ADVICE[low].habit,
  };
}
export type Report = ReturnType<typeof reportFor>;

// ───────────── All India Rank ─────────────

/** Fewer finishers than this in a class: a percentile would mean little, so none is shown yet. */
export const PERCENTILE_FROM = 20;

/** More points first; equal points: less time first. */
const better = (a: BrainMapResult, b: BrainMapResult) => b.points - a.points || a.durationMs - b.durationMs;

/** Students ranked against each other: same class, same question set. */
export const sameGroup = (a: BrainMapResult, b: BrainMapResult) => a.className === b.className && a.set === b.set;

/** Before the rank day the browser gets only the date, never a provisional rank. */
export type Standing = { pending: string } | Ranked;
type Ranked = {
  pending?: undefined;
  className: string;
  /** Students of the same class who took the test. */
  of: number;
  /** Exact rank for the top 10% of the class. While the class is small: the top 3, if also in the top half. */
  rank?: number;
  /** Share of the other students in the class ranked below this one. Only when it is encouraging (50 or more). */
  percentile?: number;
};

export function standingOf(mine: BrainMapResult, all: BrainMapResult[], declared: boolean): Standing | null {
  if (!mine.ranked) return null;
  if (!declared) return { pending: BRAINMAP_RANK_DAY };
  const group = all.filter((r) => r.ranked && sameGroup(r, mine));
  const of = group.length;
  const rank = group.filter((r) => better(r, mine) < 0).length + 1;
  const below = group.filter((r) => better(mine, r) < 0).length;
  const early = of < PERCENTILE_FROM;
  const percentile = early ? undefined : Math.floor((below / (of - 1)) * 1000) / 10;
  return {
    className: mine.className,
    of,
    ...(rank === 1 || rank <= Math.ceil(of * 0.1) || (rank <= 3 && rank * 2 <= of) ? { rank } : {}),
    ...(percentile !== undefined && percentile >= 50 ? { percentile } : {}),
  };
}
