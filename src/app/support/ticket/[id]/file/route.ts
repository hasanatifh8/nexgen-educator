import { getCurrentUser } from "@/lib/dal";
import { getTicket, getTicketWithToken } from "@/lib/support";
import { supportFileResponse } from "@/lib/supportFiles";

/** A file the learner attached to their own ticket: ?n=<stored name>&k=<link token>, or while logged in as the owner. */
export async function GET(req: Request, { params }: RouteContext<"/support/ticket/[id]/file">) {
  const { id } = await params;
  const url = new URL(req.url);
  const [byToken, me] = await Promise.all([getTicketWithToken(id, url.searchParams.get("k") ?? ""), getCurrentUser()]);
  const t = byToken ?? (me ? await getTicket(id) : undefined);
  if (!t || (!byToken && t.userId !== me?.id && !me?.isAdmin)) return new Response("Not found", { status: 404 });
  return supportFileResponse(t, url.searchParams.get("n") ?? "");
}
