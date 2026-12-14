import { getCurrentUser } from "@/lib/dal";
import { renderPoster } from "@/lib/posters/render";
import { getPoster } from "@/lib/posters/store";
import { posterRenderData } from "../../data";

/** A 300 dpi A4 print is ~9 megapixels; give the rasteriser room on a cold, busy server. */
export const maxDuration = 120;

/** A saved poster as a PNG: ?w= sets the width (thumbnail up to 2480 px print size); ?download=1 saves it as a file. */
export async function GET(req: Request, { params }: RouteContext<"/admin/posters/[id]/image">) {
  const user = await getCurrentUser();
  if (!user?.isAdmin) return new Response("Not authorized", { status: 403 });
  const poster = await getPoster((await params).id);
  if (!poster) return new Response("Not found", { status: 404 });
  const url = new URL(req.url);
  const width = Math.min(2480, Math.max(200, Math.round(Number(url.searchParams.get("w")) || 400)));
  const res = await renderPoster(await posterRenderData(poster), width);
  if (url.searchParams.get("download") === "1") {
    const name = `${poster.partnerName.replace(/[^\w-]+/g, "-").replace(/^-|-$/g, "") || "poster"}-nextgen-poster.png`;
    res.headers.set("Content-Disposition", `attachment; filename="${name}"`);
  }
  return res;
}
