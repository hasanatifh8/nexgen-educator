import { connection } from "next/server";
import { getPublicCatalog } from "@/lib/catalogStore";
import { llmsFullTxt } from "@/lib/llms";

/** /llms-full.txt — every course's overview, outcomes, syllabus and exam, for AI assistants. See src/lib/llms.ts. */
export async function GET() {
  await connection();
  return new Response(llmsFullTxt(await getPublicCatalog()), { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
