import type { Block, Lesson } from "../../catalog";
import { md, type B } from "../kit";

/**
 * Builds a “Ship AI” lesson in the mandatory five-section format:
 *   1. The College Myth vs. Industry Reality
 *   2. System Architecture Visual (diagram + Mermaid source + image-generation prompt)
 *   3. Production Code Walkthrough
 *   4. The Builder’s Prompt Vault
 *   5. Real-World Application Idea & Mini-Challenge
 */
export type Spec = {
  intro: string;
  myth: string;
  reality: string;
  diagram: { file: string; alt: string; caption: string };
  mermaid: string;
  imagePrompt: string;
  architecture: string;
  code: { title: string; language?: string; intro?: string; body: string }[];
  takeaways: string[];
  prompts: { title: string; body: string }[];
  useCase: { title: string; body: string };
  challenge: { title: string; body: string };
  quiz?: { question: string; options: string[]; explanation: string };
};

let quizN = 0;
const quiz = (question: string, options: string[], explanation: string): B => {
  const target = [2, 0, 3, 1][quizN++ % 4] % options.length;
  const wrong = options.slice(1);
  return { type: "quiz", question, options: [...wrong.slice(0, target), options[0], ...wrong.slice(target)], answer: target, explanation };
};

const h = (n: number, title: string): B => ({ type: "text", body: `## ${n} · ${title}` });

export function shipLesson(id: string, title: string, minutes: number, s: Spec): Lesson {
  const blocks: B[] = [
    { type: "text", body: md(s.intro) },

    h(1, "The College Myth vs. Industry Reality"),
    { type: "callout", tone: "warning", title: "College myth", body: md(s.myth) },
    { type: "callout", tone: "tip", title: "Industry reality", body: md(s.reality) },

    h(2, "System Architecture Visual"),
    { type: "image", url: `/courses/ship-ai/${s.diagram.file}.svg`, alt: s.diagram.alt, caption: s.diagram.caption },
    { type: "text", body: md(s.architecture) },
    { type: "code", title: "architecture.mmd — paste into mermaid.live", language: "mermaid", body: md(s.mermaid) },
    { type: "prompt", title: "Image generation prompt — for a polished illustration", body: md(s.imagePrompt) },

    h(3, "Production Code Walkthrough"),
    ...s.code.flatMap((c): B[] => [
      ...(c.intro ? [{ type: "text", body: md(c.intro) } as B] : []),
      { type: "code", title: c.title, language: c.language ?? "python", body: md(c.body) },
    ]),
    { type: "keyPoints", title: "Production notes", items: s.takeaways },

    h(4, "The Builder’s Prompt Vault"),
    ...s.prompts.map((p): B => ({ type: "prompt", title: p.title, body: md(p.body) })),

    h(5, "Real-World Application Idea & Mini-Challenge"),
    { type: "scenario", title: s.useCase.title, body: md(s.useCase.body) },
    { type: "activity", title: s.challenge.title, body: md(s.challenge.body) },
    ...(s.quiz ? [quiz(s.quiz.question, s.quiz.options, s.quiz.explanation)] : []),
  ];
  return { id, title, minutes, blocks: blocks.map((b, i) => ({ ...b, id: `${id}-${i + 1}` }) as Block) };
}
