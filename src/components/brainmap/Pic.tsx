import type { Picture } from "@/lib/brainmap/config";

/** One of our own static question drawings. The words in `alt` carry the same information for screen readers. */
export default function Pic({ p, className = "" }: { p: Picture; className?: string }) {
  return <div role="img" aria-label={p.alt} className={`[&>svg]:block [&>svg]:h-auto [&>svg]:w-full ${className}`} dangerouslySetInnerHTML={{ __html: p.svg }} />;
}
