import { isDemoId, type Block, type ChoiceTone } from "./catalog";

const MAX_BLOCKS = 80;
const s = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max + 1);
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const obj = (v: unknown) => (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
/** An optional string field nested inside a block (e.g. a sorting card’s explanation). */
const short = (v: unknown, max: number, label: string) => {
  const x = s(v, max);
  if (x.length > max) throw new Error(`${label} must be under ${max} characters.`);
  return x;
};

/** Absolute http(s) links, or paths on this site (e.g. /courses/…/diagram.svg) — blocks javascript:, data: and other schemes. */
export function safeUrl(v: unknown): string | null {
  const raw = String(v ?? "").trim();
  if (!raw) return "";
  if (/^\/(?!\/)[\w\-./%]+$/.test(raw) && !raw.includes("..")) return raw;
  try {
    const u = new URL(raw);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : null;
  } catch {
    return null;
  }
}

export function validateBlocks(raw: unknown): { blocks: Block[] } | { error: string } {
  if (!Array.isArray(raw)) return { error: "Could not read the lesson content." };
  if (raw.length > MAX_BLOCKS) return { error: `A lesson can have at most ${MAX_BLOCKS} blocks.` };

  const blocks: Block[] = [];
  const ids = new Set<string>();
  for (const [i, item] of raw.entries()) {
    const n = `Block ${i + 1}`;
    const b = (item ?? {}) as Record<string, unknown>;
    let id = typeof b.id === "string" && /^[\w-]{1,40}$/.test(b.id) ? b.id : `b-${i}-${Date.now().toString(36)}`;
    if (ids.has(id)) id = `${id}-${i}`;
    ids.add(id);

    const long = (k: string, max: number, label: string, required = true) => {
      const v = s(b[k], max);
      if (v.length > max) throw new Error(`${n}: ${label} must be under ${max} characters.`);
      if (required && !v) throw new Error(`${n}: ${label} can’t be empty.`);
      return v;
    };
    const url = (required: boolean) => {
      const u = safeUrl(b.url);
      if (u === null) throw new Error(`${n}: enter a full link starting with https://`);
      if (required && !u) throw new Error(`${n}: add a link.`);
      return u;
    };

    try {
      switch (b.type) {
        case "text":
          blocks.push({ id, type: "text", body: long("body", 20000, "text") });
          break;
        case "video": {
          blocks.push({ id, type: "video", url: url(false), caption: long("caption", 300, "caption", false) });
          break;
        }
        case "image":
          blocks.push({ id, type: "image", url: url(true), alt: long("alt", 300, "alt text"), caption: long("caption", 300, "caption", false) });
          break;
        case "callout": {
          const tone = b.tone === "note" || b.tone === "warning" ? b.tone : "tip";
          blocks.push({ id, type: "callout", tone, title: long("title", 120, "title"), body: long("body", 3000, "text") });
          break;
        }
        case "keyPoints": {
          const items = (Array.isArray(b.items) ? b.items : []).map((x) => s(x, 400)).filter(Boolean);
          if (!items.length) throw new Error(`${n}: add at least one key point.`);
          if (items.length > 20 || items.some((x) => x.length > 400)) throw new Error(`${n}: up to 20 points, 400 characters each.`);
          blocks.push({ id, type: "keyPoints", title: long("title", 120, "title"), items });
          break;
        }
        case "scenario":
          blocks.push({ id, type: "scenario", title: long("title", 120, "title"), body: long("body", 3000, "scenario") });
          break;
        case "quiz": {
          const options = (Array.isArray(b.options) ? b.options : []).map((x) => s(x, 300));
          if (options.length < 2 || options.length > 6 || options.some((o) => !o || o.length > 300))
            throw new Error(`${n}: the knowledge check needs 2–6 filled-in options.`);
          const answer = Number(b.answer);
          if (!Number.isInteger(answer) || answer < 0 || answer >= options.length) throw new Error(`${n}: mark the correct option.`);
          blocks.push({ id, type: "quiz", question: long("question", 500, "question"), options, answer, explanation: long("explanation", 1000, "explanation", false) });
          break;
        }
        case "reflection":
          blocks.push({ id, type: "reflection", prompt: long("prompt", 500, "prompt") });
          break;
        case "prompt":
          blocks.push({ id, type: "prompt", title: long("title", 120, "title"), body: long("body", 4000, "prompt text") });
          break;
        case "activity":
          blocks.push({ id, type: "activity", title: long("title", 120, "title"), body: long("body", 3000, "activity") });
          break;
        case "code":
          blocks.push({
            id,
            type: "code",
            title: long("title", 120, "file name", false),
            language: long("language", 20, "language", false).toLowerCase().replace(/[^a-z0-9+#-]/g, ""),
            body: long("body", 20000, "code"),
          });
          break;
        case "resource":
          blocks.push({ id, type: "resource", title: long("title", 160, "title"), url: url(true), description: long("description", 400, "description", false) });
          break;
        case "sort": {
          const groups = list(b.groups).map((x) => s(x, 60));
          if (groups.length < 2 || groups.length > 4 || groups.some((g) => !g || g.length > 60)) throw new Error(`${n}: the sorting game needs 2–4 groups, each under 60 characters.`);
          const items = list(b.items).map((raw, j) => {
            const it = obj(raw);
            const text = s(it.text, 200);
            const group = Number(it.group);
            if (!text || text.length > 200) throw new Error(`${n}: card ${j + 1} needs text under 200 characters.`);
            if (!Number.isInteger(group) || group < 0 || group >= groups.length) throw new Error(`${n}: choose the right group for card ${j + 1}.`);
            return { text, group, why: short(it.why, 500, `${n}: card ${j + 1}’s explanation`) };
          });
          if (items.length < 2 || items.length > 20) throw new Error(`${n}: the sorting game needs 2–20 cards.`);
          blocks.push({ id, type: "sort", title: long("title", 120, "title"), prompt: long("prompt", 500, "instructions", false), groups, items });
          break;
        }
        case "choices": {
          const options = list(b.options).map((raw, j) => {
            const o = obj(raw);
            const text = s(o.text, 300);
            if (!text || text.length > 300) throw new Error(`${n}: choice ${j + 1} needs text under 300 characters.`);
            const tone: ChoiceTone = o.tone === "best" || o.tone === "okay" ? o.tone : "risky";
            return { text, tone, feedback: short(o.feedback, 800, `${n}: choice ${j + 1}’s feedback`) };
          });
          if (options.length < 2 || options.length > 6) throw new Error(`${n}: add 2–6 choices.`);
          if (!options.some((o) => o.tone === "best")) throw new Error(`${n}: mark at least one choice as the best one.`);
          blocks.push({ id, type: "choices", title: long("title", 120, "title"), situation: long("situation", 2000, "situation"), options });
          break;
        }
        case "spotMistake": {
          const sentences = list(b.sentences).map((raw, j) => {
            const x = obj(raw);
            const text = s(x.text, 400);
            if (!text || text.length > 400) throw new Error(`${n}: sentence ${j + 1} needs text under 400 characters.`);
            const wrong = x.wrong === true;
            return { text, wrong, fix: wrong ? short(x.fix, 500, `${n}: sentence ${j + 1}’s correction`) : "" };
          });
          if (sentences.length < 2 || sentences.length > 20) throw new Error(`${n}: add 2–20 sentences.`);
          if (!sentences.some((x) => x.wrong)) throw new Error(`${n}: mark at least one sentence as wrong.`);
          blocks.push({ id, type: "spotMistake", title: long("title", 120, "title"), intro: long("intro", 1000, "introduction", false), sentences });
          break;
        }
        case "promptBuilder": {
          const parts = list(b.parts).map((raw, j) => {
            const p = obj(raw);
            const label = s(p.label, 80);
            const options = list(p.options).map((o) => s(o, 300)).filter(Boolean);
            if (!label || label.length > 80) throw new Error(`${n}: row ${j + 1} needs a label under 80 characters.`);
            if (options.length < 1 || options.length > 8 || options.some((o) => o.length > 300)) throw new Error(`${n}: row ${j + 1} needs 1–8 options, each under 300 characters.`);
            return { label, options };
          });
          if (parts.length < 1 || parts.length > 8) throw new Error(`${n}: the prompt builder needs 1–8 rows.`);
          blocks.push({ id, type: "promptBuilder", title: long("title", 120, "title"), parts });
          break;
        }
        case "flashcards": {
          const cards = list(b.cards).map((raw, j) => {
            const c = obj(raw);
            const front = s(c.front, 200);
            const back = s(c.back, 600);
            if (!front || front.length > 200 || !back || back.length > 600) throw new Error(`${n}: card ${j + 1} needs a front (under 200 characters) and a back (under 600).`);
            return { front, back };
          });
          if (cards.length < 1 || cards.length > 30) throw new Error(`${n}: add 1–30 flashcards.`);
          blocks.push({ id, type: "flashcards", title: long("title", 120, "title"), cards });
          break;
        }
        case "demo":
          if (!isDemoId(b.demo)) throw new Error(`${n}: choose a demo.`);
          blocks.push({ id, type: "demo", demo: b.demo });
          break;
        default:
          return { error: `${n}: unknown block type.` };
      }
    } catch (e) {
      return { error: (e as Error).message };
    }
  }
  return { blocks };
}
