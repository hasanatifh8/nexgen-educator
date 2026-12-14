import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { getJson, setJson, withLock } from "./store";
import type { SupportMessage, SupportStatus, SupportTicket } from "./supportTypes";

export * from "./supportTypes";

/**
 * Support tickets raised from the public /support page. Every ticket belongs to a registered account
 * (matched by email and phone). The learner follows it through a private link (id + token, the token is
 * only stored hashed) and our team answers from Admin → Support. Replies on either side are emailed.
 */
const KEY = "support-tickets";



const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

async function readAll(): Promise<SupportTicket[]> {
  return (await getJson<SupportTicket[]>(KEY)) ?? [];
}

export async function listTickets() {
  return (await readAll()).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getTicket(id: string) {
  return (await readAll()).find((t) => t.id === id);
}

/** The ticket, if `token` is the one from its private link. */
export async function getTicketWithToken(id: string, token: string) {
  const t = await getTicket(String(id).slice(0, 40));
  if (!t || !token) return undefined;
  const a = Buffer.from(sha256(String(token)), "hex");
  return t.tokenHashes.some((h) => {
    const b = Buffer.from(h, "hex");
    return a.length === b.length && timingSafeEqual(a, b);
  })
    ? t
    : undefined;
}

export async function ticketsForUser(userId: string) {
  return (await listTickets()).filter((t) => t.userId === userId);
}

/** How many tickets this account opened in the last day (to stop accidental floods). */
export async function recentTicketCount(userId: string) {
  const since = Date.now() - 24 * 60 * 60 * 1000;
  return (await readAll()).filter((t) => t.userId === userId && Date.parse(t.createdAt) > since).length;
}

export type NewTicket = Omit<SupportTicket, "id" | "number" | "tokenHashes" | "status" | "messages" | "createdAt" | "updatedAt"> & { message: SupportMessage };

/** Saves a new ticket and returns it with the raw token for its private link (never stored). */
export async function createTicket(input: NewTicket): Promise<{ ticket: SupportTicket; token: string }> {
  const token = randomBytes(24).toString("base64url");
  const now = new Date().toISOString();
  const { message, ...rest } = input;
  return withLock(KEY, async () => {
    const all = await readAll();
    const last = all.reduce((m, t) => Math.max(m, Number(t.number.replace(/\D/g, "")) || 0), 1000);
    const ticket: SupportTicket = {
      ...rest,
      id: randomBytes(8).toString("hex"),
      number: `NGE-${last + 1}`,
      tokenHashes: [sha256(token)],
      status: "open",
      messages: [message],
      createdAt: now,
      updatedAt: now,
    };
    await setJson(KEY, [...all, ticket]);
    return { ticket, token };
  });
}

/** Adds a reply. A learner's reply reopens the ticket; ours marks it answered unless a status is given. */
export async function addTicketMessage(id: string, message: SupportMessage, status?: SupportStatus) {
  return withLock(KEY, async () => {
    const all = await readAll();
    const t = all.find((x) => x.id === id);
    if (!t) return null;
    t.messages.push(message);
    t.status = status ?? (message.from === "learner" ? "open" : "answered");
    t.updatedAt = message.at;
    await setJson(KEY, all);
    return t;
  });
}

export async function setTicketStatus(id: string, status: SupportStatus) {
  return withLock(KEY, async () => {
    const all = await readAll();
    const t = all.find((x) => x.id === id);
    if (!t) return null;
    t.status = status;
    t.updatedAt = new Date().toISOString();
    await setJson(KEY, all);
    return t;
  });
}

/** A fresh private link for a ticket, for the next email. Earlier links keep working (the last 20). */
export async function newTicketToken(id: string) {
  const token = randomBytes(24).toString("base64url");
  const ok = await withLock(KEY, async () => {
    const all = await readAll();
    const t = all.find((x) => x.id === id);
    if (!t) return false;
    t.tokenHashes = [...t.tokenHashes, sha256(token)].slice(-20);
    await setJson(KEY, all);
    return true;
  });
  return ok ? token : null;
}

