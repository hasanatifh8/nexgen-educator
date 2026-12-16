import { getCurrentUser } from "@/lib/dal";
import { getReview } from "@/lib/reviews";
import { readUpload } from "@/lib/uploads";

/**
 * A reviewer's photo. Public once the review is published; before that only the reviewer and admins
 * can see it. Unpublishing or deleting a review takes the photo off the site with it.
 */
export async function GET(_req: Request, { params }: RouteContext<"/reviews/[id]/photo">) {
  const review = await getReview((await params).id);
  if (!review?.photo) return new Response("Not found", { status: 404 });

  const isPublic = review.status === "published";
  if (!isPublic) {
    const me = await getCurrentUser();
    if (!me || (!me.isAdmin && me.id !== review.userId)) return new Response("Not found", { status: 404 });
  }

  const data = await readUpload(review.userId, review.photo);
  if (!data) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": review.photo.mime,
      "Cache-Control": isPublic ? "public, max-age=300, s-maxage=300" : "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Disposition": "inline",
    },
  });
}
