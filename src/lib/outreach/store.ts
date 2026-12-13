import { randomBytes } from "node:crypto";
import { getJson, setJson, withLock } from "../store";
import { parseEmailList, type CollegeOutreach, type OutreachEmail, type OutreachInput } from "./types";

/** College outreach emails, stored as one document (Postgres in production, data/college-outreach.json locally — see ../store). */
const KEY = "college-outreach";

async function readAll(): Promise<CollegeOutreach[]> {
  return (await getJson<CollegeOutreach[]>(KEY)) ?? [];
}

export async function listOutreach() {
  return (await readAll()).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getOutreach(id: string) {
  return (await readAll()).find((o) => o.id === id);
}

/** Creates (no id) or updates an outreach. Returns null if the id no longer exists. Input must be validated. */
export async function saveOutreach(input: OutreachInput, id?: string): Promise<CollegeOutreach | null> {
  return withLock(KEY, async () => {
    const list = await readAll();
    const now = new Date().toISOString();
    const fields = { ...input, to: parseEmailList(input.to) ?? [], cc: parseEmailList(input.cc) ?? [] };
    if (id) {
      const i = list.findIndex((o) => o.id === id);
      if (i < 0) return null;
      list[i] = { ...list[i], ...fields, updatedAt: now };
      await setJson(KEY, list);
      return list[i];
    }
    const created: CollegeOutreach = { ...fields, id: randomBytes(8).toString("hex"), createdAt: now, updatedAt: now };
    await setJson(KEY, [...list, created]);
    return created;
  });
}

export async function recordOutreachEmail(id: string, entry: OutreachEmail) {
  await withLock(KEY, async () => {
    const list = await readAll();
    const o = list.find((x) => x.id === id);
    if (o) {
      o.emails = [...(o.emails ?? []), entry].slice(-50);
      await setJson(KEY, list);
    }
  });
}

export async function deleteOutreach(id: string) {
  await withLock(KEY, async () => {
    await setJson(KEY, (await readAll()).filter((o) => o.id !== id));
  });
}
