import { OG_SIZE, ogCard } from "@/lib/ogCard";

export const alt = "NextGen Educator — AI courses for school and college students in India";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogCard({
    eyebrow: "For students · India",
    title: "Use AI to study smarter — safely and honestly",
    details: ["Classes 6–8", "Classes 9–12 & board exams", "College students", "Verifiable certificate"],
  });
}
