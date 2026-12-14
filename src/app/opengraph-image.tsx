import { OG_SIZE, ogCard } from "@/lib/ogCard";

export const alt = "NextGen Educator — AI courses and certification for teachers, students and tech careers in India";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogCard({
    eyebrow: "Online courses · India",
    title: "Learn AI the right way — whether you teach, study or build",
    details: ["For teachers", "School students (Classes 6–12)", "College students", "Tech careers"],
  });
}
