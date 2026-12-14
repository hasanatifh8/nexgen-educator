import { OG_SIZE, ogCard } from "@/lib/ogCard";

export const alt = "Ship AI: Zero to Production — production AI engineering course by NextGen Educator";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogCard({
    eyebrow: "For tech careers · India",
    title: "Ship AI: Zero to Production — stop building demos, start shipping AI",
    details: ["FastAPI & structured outputs", "Hybrid RAG & agents", "Evals & guardrails", "Docker & streaming"],
  });
}
