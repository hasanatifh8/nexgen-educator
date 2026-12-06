import { findApplication } from "@/lib/careers";
import { getCurrentUser } from "@/lib/dal";
import { readUpload } from "@/lib/uploads";

/** Admin-only access to an applicant's CV. */
export async function GET(req: Request, ctx: RouteContext<"/admin/careers/[id]/resume">) {
  const admin = await getCurrentUser();
  if (!admin?.isAdmin) return new Response("Not found", { status: 404 });
  const app = await findApplication((await ctx.params).id);
  const data = app ? await readUpload(app.id, app.resume) : null;
  if (!app || !data) return new Response("Not found", { status: 404 });
  const download = new URL(req.url).searchParams.has("download");
  const inline = !download && app.resume.mime === "application/pdf";
  const name = `${app.name}-${app.jobId}-CV.${app.resume.stored.split(".").pop()}`.replace(/[^\w.-]/g, "_");
  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": app.resume.mime,
      "Content-Length": String(data.length),
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${name}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      // Uploaded files can never run scripts, even if a malicious PDF slipped through.
      "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox",
      "Referrer-Policy": "no-referrer",
    },
  });
}
