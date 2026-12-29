import { SKILLS, SKILL_IDS } from "@/lib/brainmap/config";
import { SkillIcon } from "./Robo";
import k from "./kids.module.css";

/** The five brain skills. A real table on wide screens; one card per skill on phones. */
export default function SkillsTable() {
  return (
    <>
      <div className={`${k.pop} hidden overflow-hidden bg-white md:block`}>
        <table className="w-full text-left text-lg leading-snug">
          <thead className="bg-[#0f2a4a] text-white">
            <tr>
              <th scope="col" className="w-[31%] px-6 py-4 font-bold">Brain skill</th>
              <th scope="col" className="px-6 py-4 font-bold">What the questions feel like (not a regular exam!)</th>
              <th scope="col" className="w-[32%] px-6 py-4 font-bold">Why this matters in the AI age</th>
            </tr>
          </thead>
          <tbody>
            {SKILL_IDS.map((id) => {
              const s = SKILLS[id];
              return (
                <tr key={id} style={{ background: s.soft }} className="border-t-[3px] border-[#0f2a4a] align-middle">
                  <th scope="row" className="px-6 py-5 font-normal">
                    <span className="flex items-center gap-4">
                      <SkillIcon id={id} className="h-16 w-16 shrink-0" />
                      <span className="leading-tight">
                        <span className="block text-xl font-extrabold">{s.name}</span>
                        <span className="text-base font-medium">{s.sub}</span>
                      </span>
                    </span>
                  </th>
                  <td className="px-6 py-5 font-medium">{s.feels}</td>
                  <td className="px-6 py-5 font-medium">{s.why}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <ul className="space-y-6 md:hidden">
        {SKILL_IDS.map((id) => {
          const s = SKILLS[id];
          return (
            <li key={id} style={{ background: s.soft }} className={`${k.pop} p-5 text-lg leading-snug`}>
              <p className="flex items-center gap-4">
                <SkillIcon id={id} className="h-16 w-16 shrink-0" />
                <span className="leading-tight">
                  <span className="block text-2xl font-extrabold">{s.name}</span>
                  <span className="text-base font-medium">{s.sub}</span>
                </span>
              </p>
              <p className="mt-3 font-medium">{s.feels}</p>
              <p className="mt-3 rounded-2xl bg-white/80 p-3 text-base"><strong>Why it matters:</strong> {s.why}</p>
            </li>
          );
        })}
      </ul>
    </>
  );
}
