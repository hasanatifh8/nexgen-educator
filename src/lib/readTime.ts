import type { Block } from "./catalog";

/**
 * Minimum time a learner must spend on a lesson before “Mark complete” unlocks, so content can’t be skipped.
 * Scales with the amount of text, between 40 and 60 seconds. Client-safe: used by the countdown and the server.
 */
export const MIN_READ_SECONDS = 40;
export const MAX_READ_SECONDS = 60;

const SKIP = new Set(["id", "type", "url", "tone", "demo"]);

/** Every readable string in a block, including those nested in interactive blocks (sort items, flashcards…). */
const textOf = (v: unknown): string =>
  typeof v === "string" ? v
  : Array.isArray(v) ? v.map(textOf).join(" ")
  : v && typeof v === "object" ? Object.entries(v).filter(([k]) => !SKIP.has(k)).map(([, x]) => textOf(x)).join(" ")
  : "";

export function minReadSeconds(blocks: Block[]) {
  const words = blocks.map(textOf).join(" ").split(/\s+/).filter(Boolean).length;
  // Short lessons (~120 words or fewer) need 40 s; long ones (~280 words or more) 60 s; in between it scales.
  return Math.min(MAX_READ_SECONDS, Math.max(MIN_READ_SECONDS, Math.round(MIN_READ_SECONDS + (words - 120) / 8)));
}

/** Signed when the lesson page is shown; the server refuses completion until enough time has passed. */
export type ReadTicket = { uid: string; c: string; l: string; t: number; s: number };
