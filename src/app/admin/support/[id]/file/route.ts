import { getCurrentUser } from "@/lib/dal";
import { getTicket } from "@/lib/support";
import { supportFileResponse } from "@/lib/supportFiles";

/** Admin-only: a screenshot or PDF a learner attached to a support request (?n=<stored name>). */
export async function GET(req: Request, { params }: RouteContext<"/admin/support/[id]/file">) {
  const me = await getCurrentUser();
  if (!me?.isAdmin) return new Response("Not found", { status: 404 });
  const t = await getTicket((await params).id);
  if (!t) return new Response("Not found", { status: 404 });
  return supportFileResponse(t, new URL(req.url).searchParams.get("n") ?? "");
}
