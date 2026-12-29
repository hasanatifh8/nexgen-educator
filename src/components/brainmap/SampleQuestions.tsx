"use client";

import { useState } from "react";
import { SKILLS, type SkillId } from "@/lib/brainmap/config";
import { SkillIcon } from "./Robo";
import k from "./kids.module.css";

/** Three examples for parents and teachers. These are never used in the real test. */
const SAMPLES: { skill: SkillId; question: string; options: [string, ...string[]]; correct: number; why: string }[] = [
  {
    skill: "detective",
    question: "An AI app told Rohan that “All birds can fly, and a penguin is a bird, so penguins can fly.” Which clue proves the app made a mistake?",
    options: ["Penguins are not really birds", "“All birds can fly” is not true", "The app’s answer was too short"],
    correct: 1,
    why: "The app began with a wrong fact. Penguins are birds, but some birds can’t fly. Checking the first line catches the mistake.",
  },
  {
    skill: "questioning",
    question: "You want help understanding Fractions before tomorrow’s test. Which message gets you the best help?",
    options: ["“Solve my homework.”", "“Explain Fractions like cutting a pizza and give me 2 practice questions.”"],
    correct: 1,
    why: "It names the topic, says how to explain it and asks for practice, so the helper knows exactly what to do.",
  },
  {
    skill: "ideas",
    question: "Your school group needs to keep an ice cube from melting for 15 minutes using only items in a school bag. Which plan works best and why?",
    options: ["Wrap it in a cotton hanky and shut it inside a tiffin box", "Hold it tightly in your hand so no air touches it", "Put it on an open notebook near the window"],
    correct: 0,
    why: "Cloth and a closed box slow down the heat. Warm hands and warm air melt the ice faster.",
  },
];

const CONFETTI = ["#ff5c8a", "#ffd43b", "#38bdf8", "#34d399", "#8b5cf6", "#ff7a45"];

export default function SampleQuestions() {
  const [tab, setTab] = useState(0);
  const [picked, setPicked] = useState<Record<number, number>>({});
  const s = SAMPLES[tab];
  const choice = picked[tab];
  const done = choice !== undefined;

  return (
    <div>
      <div role="group" aria-label="Choose a sample question" className="grid grid-cols-3 gap-2 sm:gap-4">
        {SAMPLES.map((x, i) => (
          <button key={x.skill} type="button" aria-pressed={i === tab} onClick={() => setTab(i)} style={{ background: i === tab ? "#ffd43b" : "#fff" }}
            className={`${k.pop} flex flex-col items-center gap-1 px-1.5 py-3 text-center text-sm leading-tight font-bold transition sm:flex-row sm:justify-center sm:gap-3 sm:text-lg ${i === tab ? "-translate-y-1.5" : "hover:-translate-y-0.5"}`}>
            <SkillIcon id={x.skill} className="h-10 w-10 shrink-0" /> {SKILLS[x.skill].name}
          </button>
        ))}
      </div>
      <div className={`${k.pop} mt-6 bg-white p-5 sm:p-8`}>
        <p className="text-xl leading-snug font-bold sm:text-2xl">{s.question}</p>
        <div className="mt-6 grid gap-4">
          {s.options.map((o, i) => {
            const right = done && i === s.correct;
            const wrong = done && i === choice && !right;
            return (
              <button key={o} type="button" disabled={done} onClick={() => setPicked({ ...picked, [tab]: i })}
                className={`relative flex min-h-14 items-center gap-3 rounded-2xl border-[3px] border-[#0f2a4a] px-4 py-3 text-left text-lg leading-snug font-semibold transition ${right ? `${k.boing} bg-[#a8f0cf]` : wrong ? "bg-[#ffd9d9]" : done ? "border-slate-300 bg-white text-slate-500" : "bg-white hover:-translate-y-0.5 hover:bg-[#fff3bf]"}`}>
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-[3px] border-current bg-white font-extrabold">{"ABC"[i]}</span>
                <span className="flex-1">{o}</span>
                {right && <span className="font-extrabold">Best answer</span>}
                {wrong && <span className="font-extrabold">Your pick</span>}
                {right && choice === s.correct && CONFETTI.concat(CONFETTI).map((c, j) => (
                  <span key={j} aria-hidden="true" className={`${k.burst} pointer-events-none absolute top-1/2 left-1/2 h-4 w-4 rounded-sm`}
                    style={{ background: c, "--x": `${Math.round(Math.cos(j * 0.524) * 150)}px`, "--y": `${Math.round(Math.sin(j * 0.524) * 110)}px` } as React.CSSProperties} />
                ))}
              </button>
            );
          })}
        </div>
        <div aria-live="polite">
          {done ? (
            <div className="mt-6 flex flex-col gap-4 rounded-2xl bg-[#fff3bf] p-5 text-lg leading-snug sm:flex-row sm:items-center sm:justify-between">
              <p><strong className="block text-xl font-extrabold">{choice === s.correct ? "Boom! You got it." : "Good try! Here’s the trick."}</strong> {s.why}</p>
              {tab < SAMPLES.length - 1 && <button type="button" onClick={() => setTab(tab + 1)} className={`${k.toy} shrink-0 bg-white px-6`}>Next puzzle</button>}
            </div>
          ) : (
            <p className="mt-5 text-lg font-semibold text-slate-600">Which one do you pick? Tap it!</p>
          )}
        </div>
      </div>
    </div>
  );
}
