import { randomBytes } from "node:crypto";
import { deleteFile, getFile, getJson, putFile, setJson, withLock } from "../store";
import { LOGO_KEY_RE, type Poster, type PosterInput } from "./types";

/** Partner posters, stored as one document (Postgres in production, data/partner-posters.json locally — see ../store). */
const KEY = "partner-posters";

async function readAll(): Promise<Poster[]> {
  return (await getJson<Poster[]>(KEY)) ?? [];
}

export async function listPosters() {
  return (await readAll()).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getPoster(id: string) {
  return (await readAll()).find((p) => p.id === id);
}

/** Creates (no id) or updates a poster. Returns null if the id no longer exists. Input must be validated. */
export async function savePoster(input: PosterInput, id?: string): Promise<Poster | null> {
  return withLock(KEY, async () => {
    const list = await readAll();
    const now = new Date().toISOString();
    if (id) {
      const i = list.findIndex((p) => p.id === id);
      if (i < 0) return null;
      const old = list[i].logoKey;
      list[i] = { ...list[i], ...input, updatedAt: now };
      await setJson(KEY, list);
      if (old && old !== input.logoKey) await deletePosterLogo(old);
      return list[i];
    }
    const created: Poster = { ...input, id: randomBytes(8).toString("hex"), createdAt: now, updatedAt: now };
    await setJson(KEY, [...list, created]);
    return created;
  });
}

export async function deletePoster(id: string) {
  await withLock(KEY, async () => {
    const list = await readAll();
    const gone = list.find((p) => p.id === id);
    await setJson(KEY, list.filter((p) => p.id !== id));
    if (gone?.logoKey) await deletePosterLogo(gone.logoKey);
  });
}

/** Stores a partner logo (already checked to be a PNG) and returns its key. */
export async function putPosterLogo(png: Buffer) {
  const key = `posters/logo-${randomBytes(12).toString("hex")}.png`;
  await putFile(key, png, "image/png");
  return key;
}

export async function getPosterLogo(key: string) {
  return LOGO_KEY_RE.test(key) ? getFile(key) : null;
}

async function deletePosterLogo(key: string) {
  if (LOGO_KEY_RE.test(key)) await deleteFile(key);
}
