"use client";

import { useState } from "react";
import Robo from "./Robo";
import k from "./kids.module.css";

const LINES = [
  "Hi, I’m Robo! Tap me!",
  "I know a lot, but I make mistakes too. Can you catch me?",
  "Riddle time! What has keys but can’t open a door?",
  "A piano! Did you get it?",
  "One more! What gets wetter the more it dries?",
  "A towel! Your brain is warmed up now.",
];

/** Robo in the hero. Each tap brings the next line. */
export default function RoboTalk() {
  const [n, setN] = useState(0);
  return (
    <button type="button" onClick={() => setN((n + 1) % LINES.length)} className="mx-auto flex w-full max-w-sm cursor-pointer flex-col items-center rounded-3xl text-left">
      <span aria-live="polite" className="flex min-h-20 items-end lg:min-h-24">
        <span key={n} className={`${k.pop} ${k.boing} relative block max-w-72 bg-white px-5 py-3 text-center text-lg leading-snug font-bold`}>
          {LINES[n]}
          <svg viewBox="0 0 30 22" className="absolute -bottom-[24px] left-1/2 h-[24px] w-8 -translate-x-1/2" aria-hidden="true"><path d="M2 0 L15 19 L28 0" fill="#fff" stroke="#0f2a4a" strokeWidth="3" /><path d="M3 0 H27" stroke="#fff" strokeWidth="6" /></svg>
        </span>
      </span>
      <Robo className="mt-6 w-40 sm:w-52 lg:w-80" />
    </button>
  );
}
