import { OG_SIZE, ogCard } from "@/lib/ogCard";

export const alt = "NextGen Educator — AI training and certification for Indian teachers";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogCard({
    eyebrow: "For teachers · India",
    title: "Practical AI courses, certification exams and verifiable certificates for teachers",
    details: ["AI for teachers", "Assessment design", "Early years & primary", "CBSE & ICSE"],
  });
}
