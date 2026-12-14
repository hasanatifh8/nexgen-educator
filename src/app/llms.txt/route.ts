import { connection } from "next/server";
import { getPublicCatalog } from "@/lib/catalogStore";
import { llmsTxt } from "@/lib/llms";

/** /llms.txt — a short briefing for AI assistants (llmstxt.org), from the live catalog. See src/lib/llms.ts. */
export async function GET() {
  await connection();
  return new Response(llmsTxt(await getPublicCatalog()), { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
