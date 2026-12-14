import { getCurrentUser } from "@/lib/dal";
import { renderPoster } from "@/lib/posters/render";
import { cleanPoster } from "@/lib/posters/types";
import { posterRenderData } from "../data";

/** A 300 dpi A4 print is ~9 megapixels; give the rasteriser room on a cold, busy server. */
export const maxDuration = 120;

/** Renders the poster being edited (unsaved changes included) as a PNG. Admins only. */
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user?.isAdmin) return new Response("Not authorized", { status: 403 });
  const body = (await req.json().catch(() => null)) as { input?: unknown; width?: unknown } | null;
  if (!body?.input || typeof body.input !== "object") return new Response("Bad request", { status: 400 });
  const input = cleanPoster(body.input as Record<string, unknown>);
  const width = Math.min(2480, Math.max(300, Math.round(Number(body.width) || 800)));
  const data = await posterRenderData(input);
  if (!data.courses.length) return new Response("Choose at least one course", { status: 422 });
  return renderPoster(data, width);
}
