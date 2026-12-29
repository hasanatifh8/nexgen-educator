import type { SkillId } from "@/lib/brainmap/config";
import k from "./kids.module.css";

const INK = "#0f2a4a";
const line = { stroke: INK, strokeWidth: 5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

/** Robo, the BrainMap buddy: a robot whose brain you can see. */
export default function Robo({ className = "" }: { className?: string }) {
  const arm = (d: string) => (
    <>
      <path d={d} fill="none" stroke={INK} strokeWidth="24" strokeLinecap="round" />
      <path d={d} fill="none" stroke="#c4b5fd" strokeWidth="14" strokeLinecap="round" />
    </>
  );
  return (
    <svg viewBox="0 0 320 364" className={className} aria-hidden="true">
      {/* brain under glass */}
      <path d="M94 108 V90 a66 66 0 0 1 132 0 V108 z" fill="#e0f5ff" {...line} />
      <path d="M112 98 q-16 -18 2 -34 q0 -21 24 -20 q11 -14 26 -5 q22 -8 30 10 q21 3 18 24 q12 14 -4 25 z" fill="#ff8fc4" {...line} strokeWidth="4" />
      <path d="M160 42 q-8 14 0 26 q8 14 0 28 M130 62 q12 -4 14 8 M122 82 q12 -8 20 2 M190 60 q-13 -2 -13 10 M200 82 q-12 -8 -20 2" fill="none" {...line} strokeWidth="4" />
      <path d="M108 74 q6 -22 24 -32" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
      {/* arms */}
      {arm("M100 248 Q60 264 44 238")}
      <path d="M40 226 L32 208" {...line} strokeWidth="9" />
      <circle cx="27" cy="186" r="21" fill="#e0f5ff" {...line} />
      <circle cx="42" cy="234" r="14" fill="#ffd43b" {...line} />
      <g className={k.wave}>
        {arm("M222 246 Q264 238 270 202")}
        <circle cx="271" cy="192" r="16" fill="#ffd43b" {...line} />
      </g>
      {/* legs and body */}
      <rect x="116" y="300" width="30" height="40" rx="8" fill="#cbd5e1" {...line} />
      <rect x="174" y="300" width="30" height="40" rx="8" fill="#cbd5e1" {...line} />
      <rect x="104" y="334" width="50" height="22" rx="11" fill="#ff7a45" {...line} />
      <rect x="166" y="334" width="50" height="22" rx="11" fill="#ff7a45" {...line} />
      <rect x="96" y="214" width="128" height="92" rx="28" fill="#8b5cf6" {...line} />
      <circle cx="160" cy="260" r="25" fill="#ffd43b" {...line} strokeWidth="4" />
      <path d="M165 243 l-16 20 h11 l-5 15 l17 -21 h-11 z" fill="#fff" {...line} strokeWidth="3" />
      {/* head */}
      <circle cx="66" cy="156" r="15" fill="#ff7a45" {...line} />
      <circle cx="254" cy="156" r="15" fill="#ff7a45" {...line} />
      <rect x="70" y="104" width="180" height="104" rx="34" fill="#38bdf8" {...line} />
      <rect x="90" y="121" width="140" height="70" rx="24" fill="#fff" {...line} strokeWidth="4" />
      <g className={k.blink}>
        <ellipse cx="133" cy="150" rx="10" ry="13" fill={INK} />
        <ellipse cx="187" cy="150" rx="10" ry="13" fill={INK} />
        <circle cx="137" cy="145" r="4" fill="#fff" />
        <circle cx="191" cy="145" r="4" fill="#fff" />
      </g>
      <circle cx="112" cy="169" r="7" fill="#ffa8cf" />
      <circle cx="208" cy="169" r="7" fill="#ffa8cf" />
      <path d="M146 168 q14 16 28 0" fill="#ff5c8a" {...line} strokeWidth="4" />
    </svg>
  );
}

/** One little drawing for each brain skill. */
export function SkillIcon({ id, className = "h-14 w-14" }: { id: SkillId; className?: string }) {
  const s = { ...line, strokeWidth: 3.5 };
  const art: Record<SkillId, React.ReactNode> = {
    detective: <><path d="M40 40 L54 54" {...s} strokeWidth="9" /><circle cx="26" cy="26" r="18" fill="#fff" {...s} /><path d="M18 25 q8 -9 16 0 M22 33 h8" fill="none" {...s} /></>,
    visual: <><path d="M32 8 C14 8 6 20 6 32 c0 14 12 24 25 24 c7 0 6 -6 4 -9 c-3 -5 1 -9 6 -9 h7 c6 0 10 -4 10 -10 C58 16 46 8 32 8 z" fill="#fff" {...s} /><circle cx="19" cy="25" r="4.5" fill="#ff5c8a" /><circle cx="33" cy="18" r="4.5" fill="#ffd43b" /><circle cx="46" cy="25" r="4.5" fill="#38bdf8" /><circle cx="17" cy="39" r="4.5" fill="#34d399" /></>,
    questioning: <><path d="M8 10 h48 v34 h-28 l-12 11 v-11 h-8 z" fill="#fff" {...s} /><path d="M25 22 q1 -7 8 -6 q8 1 5 8 q-2 3 -6 5 v2" fill="none" {...s} /><circle cx="32" cy="38" r="2.6" fill={INK} /></>,
    focus: <><circle cx="32" cy="33" r="24" fill="#ff7a45" {...s} /><circle cx="32" cy="33" r="15" fill="#fff" {...s} /><circle cx="32" cy="33" r="6" fill="#ff5c8a" {...s} /><path d="M32 33 L54 9 M54 9 l-1 8 M54 9 l-8 1" fill="none" {...s} /></>,
    ideas: <><path d="M20 42 q-10 -8 -10 -18 a22 20 0 0 1 44 0 q0 10 -10 18 z" fill="#ffd43b" {...s} /><path d="M22 48 h20 M25 55 h14" {...s} strokeWidth="5" /><path d="M26 28 l6 6 l6 -6 M32 34 v8" fill="none" {...s} /></>,
  };
  return <svg viewBox="0 0 64 64" className={className} aria-hidden="true">{art[id]}</svg>;
}
