"use client";

import { IconX } from "@/components/Icons";
import { DEMOS, type Block, type ChoiceTone, type DemoId } from "@/lib/catalog";
import { Field, inputCls } from "../../../../fields";

/** Editor fields for the interactive block types (sorting game, choices, spot the mistake, prompt builder, flashcards, demos). */

type Interactive = Extract<Block, { type: "sort" | "choices" | "spotMistake" | "promptBuilder" | "flashcards" | "demo" }>;

/** A repeatable list of rows with Remove and Add buttons. */
function Rows<T>({ rows, min, max, onChange, blank, addLabel, render }: {
  rows: T[]; min: number; max: number; onChange: (rows: T[]) => void; blank: () => T; addLabel: string;
  render: (row: T, set: (row: T) => void, i: number) => React.ReactNode;
}) {
  return (
    <div>
      <ul className="space-y-2">
        {rows.map((row, i) => (
          <li key={i} className="flex items-start gap-2 rounded-lg border border-slate-200 p-2.5">
            <span className="mt-2 w-5 shrink-0 text-xs font-bold text-slate-400">{i + 1}</span>
            <div className="min-w-0 flex-1 space-y-2">{render(row, (r) => onChange(rows.map((x, j) => (j === i ? r : x))), i)}</div>
            <button type="button" disabled={rows.length <= min} onClick={() => onChange(rows.filter((_, j) => j !== i))} className="mt-1.5 rounded p-1 text-slate-400 hover:text-red-500 disabled:opacity-30" aria-label="Remove">
              <IconX className="h-4 w-4" />
            </button>
          </li>
        ))}
      </ul>
      {rows.length < max && <button type="button" onClick={() => onChange([...rows, blank()])} className="mt-2 text-xs font-semibold text-brand-ink hover:underline">+ {addLabel}</button>}
    </div>
  );
}

const small = `${inputCls()} !mt-0 !py-2 text-sm`;
const TONES: { id: ChoiceTone; label: string; cls: string }[] = [
  { id: "best", label: "Best", cls: "bg-emerald-50 text-emerald-800 ring-emerald-200" },
  { id: "okay", label: "Okay", cls: "bg-amber-50 text-amber-800 ring-amber-200" },
  { id: "risky", label: "Risky", cls: "bg-red-50 text-red-800 ring-red-200" },
];

export default function InteractiveFields({ block, onChange }: { block: Interactive; onChange: (b: Block) => void }) {
  const set = (patch: Record<string, unknown>) => onChange({ ...block, ...patch } as Block);
  const id = (k: string) => `${block.id}-${k}`;
  const title = (placeholder: string) => (
    <Field id={id("title")} label="Title">
      <input id={id("title")} value={"title" in block ? block.title : ""} onChange={(e) => set({ title: e.target.value })} placeholder={placeholder} className={inputCls()} />
    </Field>
  );

  switch (block.type) {
    case "sort":
      return (
        <div className="space-y-4">
          {title("e.g. AI or not AI?")}
          <Field id={id("prompt")} label="Instructions (optional)">
            <input id={id("prompt")} value={block.prompt} onChange={(e) => set({ prompt: e.target.value })} placeholder="e.g. Decide whether each thing uses AI." className={inputCls()} />
          </Field>
          <div>
            <p className="text-sm font-semibold text-navy-900">Groups <span className="font-normal text-slate-500">— 2 to 4 buttons learners sort into</span></p>
            <Rows rows={block.groups} min={2} max={4} blank={() => ""} addLabel="Add group"
              onChange={(groups) => set({ groups, items: block.items.map((it) => ({ ...it, group: Math.min(it.group, groups.length - 1) })) })}
              render={(g, setG, i) => <input value={g} onChange={(e) => setG(e.target.value)} aria-label={`Group ${i + 1}`} placeholder="e.g. Uses AI" className={small} />} />
          </div>
          <div>
            <p className="text-sm font-semibold text-navy-900">Cards</p>
            <Rows rows={block.items} min={2} max={20} blank={() => ({ text: "", group: 0, why: "" })} addLabel="Add card" onChange={(items) => set({ items })}
              render={(it, setIt, i) => (
                <>
                  <div className="flex gap-2">
                    <input value={it.text} onChange={(e) => setIt({ ...it, text: e.target.value })} aria-label={`Card ${i + 1} text`} placeholder="Card text" className={`${small} flex-1`} />
                    <select value={it.group} onChange={(e) => setIt({ ...it, group: Number(e.target.value) })} aria-label={`Card ${i + 1} correct group`} className={`${small} !w-auto`}>
                      {block.groups.map((g, gi) => <option key={gi} value={gi}>{g || `Group ${gi + 1}`}</option>)}
                    </select>
                  </div>
                  <input value={it.why} onChange={(e) => setIt({ ...it, why: e.target.value })} aria-label={`Card ${i + 1} explanation`} placeholder="Why? (shown after answering)" className={small} />
                </>
              )} />
          </div>
        </div>
      );
    case "choices":
      return (
        <div className="space-y-4">
          {title("e.g. A message from a stranger")}
          <Field id={id("situation")} label="Situation" hint="{{name}} becomes the learner’s name.">
            <textarea id={id("situation")} rows={3} value={block.situation} onChange={(e) => set({ situation: e.target.value })} className={inputCls()} />
          </Field>
          <div>
            <p className="text-sm font-semibold text-navy-900">Choices <span className="font-normal text-slate-500">— mark at least one as Best</span></p>
            <Rows rows={block.options} min={2} max={6} blank={() => ({ text: "", tone: "risky" as ChoiceTone, feedback: "" })} addLabel="Add choice" onChange={(options) => set({ options })}
              render={(o, setO, i) => (
                <>
                  <input value={o.text} onChange={(e) => setO({ ...o, text: e.target.value })} aria-label={`Choice ${i + 1}`} placeholder="What the learner could do" className={small} />
                  <div className="flex gap-1.5">
                    {TONES.map((t) => (
                      <button key={t.id} type="button" aria-pressed={o.tone === t.id} onClick={() => setO({ ...o, tone: t.id })}
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${o.tone === t.id ? t.cls : "bg-white text-slate-500 ring-slate-200"}`}>{t.label}</button>
                    ))}
                  </div>
                  <textarea rows={2} value={o.feedback} onChange={(e) => setO({ ...o, feedback: e.target.value })} aria-label={`Choice ${i + 1} feedback`} placeholder="What happens if they choose this" className={small} />
                </>
              )} />
          </div>
        </div>
      );
    case "spotMistake":
      return (
        <div className="space-y-4">
          {title("e.g. The space-facts mix-up")}
          <Field id={id("intro")} label="Introduction (optional)">
            <textarea id={id("intro")} rows={2} value={block.intro} onChange={(e) => set({ intro: e.target.value })} className={inputCls()} />
          </Field>
          <div>
            <p className="text-sm font-semibold text-navy-900">The AI’s answer, one sentence per row <span className="font-normal text-slate-500">— tick the wrong ones and give the correct fact</span></p>
            <Rows rows={block.sentences} min={2} max={20} blank={() => ({ text: "", wrong: false, fix: "" })} addLabel="Add sentence" onChange={(sentences) => set({ sentences })}
              render={(x, setX, i) => (
                <>
                  <input value={x.text} onChange={(e) => setX({ ...x, text: e.target.value })} aria-label={`Sentence ${i + 1}`} className={small} />
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                    <input type="checkbox" checked={x.wrong} onChange={(e) => setX({ ...x, wrong: e.target.checked })} className="h-4 w-4 accent-red-600" /> This sentence is wrong
                  </label>
                  {x.wrong && <input value={x.fix} onChange={(e) => setX({ ...x, fix: e.target.value })} aria-label={`Sentence ${i + 1} correction`} placeholder="The correct fact" className={small} />}
                </>
              )} />
          </div>
        </div>
      );
    case "promptBuilder":
      return (
        <div className="space-y-4">
          {title("e.g. Build your study-buddy prompt")}
          <div>
            <p className="text-sm font-semibold text-navy-900">Rows <span className="font-normal text-slate-500">— learners pick one option per row; options are joined into one prompt</span></p>
            <Rows rows={block.parts} min={1} max={8} blank={() => ({ label: "", options: [""] })} addLabel="Add row" onChange={(parts) => set({ parts })}
              render={(p, setP, i) => (
                <>
                  <input value={p.label} onChange={(e) => setP({ ...p, label: e.target.value })} aria-label={`Row ${i + 1} label`} placeholder="Row label, e.g. Who I am" className={`${small} font-semibold`} />
                  <textarea rows={Math.max(2, p.options.length)} value={p.options.join("\n")} onChange={(e) => setP({ ...p, options: e.target.value.split("\n") })}
                    aria-label={`Row ${i + 1} options`} placeholder={"One option per line, e.g.\nI am in Class 6.\nI am in Class 7."} className={small} />
                </>
              )} />
          </div>
        </div>
      );
    case "flashcards":
      return (
        <div className="space-y-4">
          {title("e.g. AI word bank")}
          <Rows rows={block.cards} min={1} max={30} blank={() => ({ front: "", back: "" })} addLabel="Add card" onChange={(cards) => set({ cards })}
            render={(c, setC, i) => (
              <div className="grid gap-2 sm:grid-cols-[1fr_2fr]">
                <input value={c.front} onChange={(e) => setC({ ...c, front: e.target.value })} aria-label={`Card ${i + 1} front`} placeholder="Front (word)" className={small} />
                <input value={c.back} onChange={(e) => setC({ ...c, back: e.target.value })} aria-label={`Card ${i + 1} back`} placeholder="Back (meaning)" className={small} />
              </div>
            )} />
        </div>
      );
    case "demo":
      return (
        <div className="space-y-2">
          {(Object.keys(DEMOS) as DemoId[]).map((d) => (
            <label key={d} className={`flex cursor-pointer gap-3 rounded-xl border p-3 ${block.demo === d ? "border-brand bg-sky-50" : "border-slate-200"}`}>
              <input type="radio" name={id("demo")} checked={block.demo === d} onChange={() => set({ demo: d })} className="mt-1 h-4 w-4 accent-sky-600" />
              <span>
                <span className="block text-sm font-semibold text-navy-900">{DEMOS[d].label}</span>
                <span className="block text-xs text-slate-500">{DEMOS[d].description}</span>
              </span>
            </label>
          ))}
        </div>
      );
  }
}
