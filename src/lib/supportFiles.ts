import { readUpload } from "./uploads";
import type { SupportTicket } from "./support";

/** Streams one file attached to a ticket. Callers must have authorised the viewer first. */
export async function supportFileResponse(t: SupportTicket, stored: string) {
  const file = t.messages.flatMap((m) => m.files ?? []).find((f) => f.stored === stored);
  const data = file ? await readUpload(t.userId, file) : null;
  if (!file || !data) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": file.mime,
      "Content-Length": String(data.length),
      "Content-Disposition": `inline; filename="${t.number}-${file.originalName.replace(/[^\w.-]/g, "_")}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      // Uploaded files can never run scripts, even if a malicious PDF/image slipped through.
      "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox",
      "Referrer-Policy": "no-referrer",
    },
  });
}
