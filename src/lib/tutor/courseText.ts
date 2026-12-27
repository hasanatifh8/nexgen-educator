import { createHash } from "node:crypto";
import type { Block, Course } from "../catalog";

/**
 * Turns a course into the plain text the AI tutor reads. Only the course's own lessons go in: never the program's
 * exam or a track's mock-exam questions (those live on the Program, not the Course), so the tutor cannot leak them.
 * The text is stable for a given course version, which keeps it cacheable on the Claude API.
 */
function blockText(b: Block): string {
  switch (b.type) {
    case "text":
      return b.body;
    case "callout":
      return `[${b.tone}: ${b.title}]\n${b.body}`;
    case "keyPoints":
      return `${b.title}:\n${b.items.map((i) => `- ${i}`).join("\n")}`;
    case "scenario":
      return `[Scenario: ${b.title}]\n${b.body}`;
    case "quiz":
      return `[Lesson quiz] ${b.question}\n${b.options.map((o, i) => `${"ABCD"[i] ?? i + 1}. ${o}`).join("\n")}\nCorrect: ${"ABCD"[b.answer] ?? b.answer + 1}. ${b.explanation}`;
    case "reflection":
      return `[Reflection] ${b.prompt}`;
    case "resource":
      return `[Resource] ${b.title}${b.description ? `: ${b.description}` : ""}`;
    case "prompt":
      return `[${b.title}]\n${b.body}`;
    case "activity":
      return `[Activity: ${b.title}]\n${b.body}`;
    case "code":
      return `[Code: ${b.title} (${b.language})]\n${b.body}`;
    case "sort":
      return `[Sorting exercise: ${b.title}] ${b.prompt}\n${b.items.map((i) => `- ${i.text} → ${b.groups[i.group]} (${i.why})`).join("\n")}`;
    case "choices":
      return `[Decision exercise: ${b.title}]\n${b.situation}\n${b.options.map((o) => `- ${o.text} [${o.tone}] ${o.feedback}`).join("\n")}`;
    case "spotMistake":
      return `[Spot the mistake: ${b.title}]\n${b.intro}\n${b.sentences.map((s) => (s.wrong ? `- WRONG: ${s.text} → ${s.fix}` : `- Correct: ${s.text}`)).join("\n")}`;
    case "flashcards":
      return `[Flashcards: ${b.title}]\n${b.cards.map((c) => `- ${c.front}: ${c.back}`).join("\n")}`;
    case "promptBuilder":
      return `[Prompt builder: ${b.title}]\n${b.parts.map((p) => `- ${p.label}: ${p.options.join(" | ")}`).join("\n")}`;
    case "video":
      return b.caption ? `[Video] ${b.caption}` : "";
    case "image":
      return `[Image] ${b.alt}${b.caption ? ` (${b.caption})` : ""}`;
    default:
      return "";
  }
}

export function courseText(course: Course) {
  const parts = [`COURSE: ${course.title}`, course.overview ?? "", course.outcomes?.length ? `Outcomes:\n${course.outcomes.map((o) => `- ${o}`).join("\n")}` : ""];
  for (const m of course.modules ?? []) {
    parts.push(`\n=== MODULE: ${m.title} ===`);
    for (const l of m.lessons) {
      parts.push(`\n--- LESSON ${l.id}: ${l.title} ---`);
      for (const b of l.blocks) {
        const t = blockText(b).trim();
        if (t) parts.push(t);
      }
    }
  }
  return parts.filter(Boolean).join("\n\n");
}

/** Memoised per course version: the hash changes when an admin edits the course, so the cache key follows it. */
const memo = new Map<string, { hash: string; text: string }>();

export function cachedCourseText(course: Course) {
  const raw = JSON.stringify([course.title, course.overview, course.outcomes, course.modules]);
  const hash = createHash("sha1").update(raw).digest("hex");
  const hit = memo.get(course.id);
  if (hit && hit.hash === hash) return hit.text;
  const text = courseText(course);
  if (memo.size > 200) memo.clear();
  memo.set(course.id, { hash, text });
  return text;
}
