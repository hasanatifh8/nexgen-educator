import { Fragment, type ReactNode } from "react";

/**
 * Tiny, safe formatter for lesson text — never renders raw HTML.
 * Supports: "## Heading", "### Subheading", "- bullets", "1. numbered", "| tables |" (header row, then a |---| row),
 * **bold**, *italic*, blank-line paragraphs. Inside one paragraph, a lead-in line followed by list lines renders as
 * a paragraph and then the list.
 */
function inline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\*\*(.+?)\*\*|\*(.+?)\*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push(m[1] ? <strong key={m.index} className="font-semibold text-navy-900">{m[1]}</strong> : <em key={m.index}>{m[2]}</em>);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

type Kind = "ul" | "ol" | "table" | "p";
const kindOf = (l: string): Kind => (/^[-*] /.test(l) ? "ul" : /^\d+\. /.test(l) ? "ol" : /^\|.*\|\s*$/.test(l) ? "table" : "p");

/** Splits a block's lines into runs of the same kind, in order. */
function runs(lines: string[]) {
  const out: { kind: Kind; lines: string[] }[] = [];
  for (const l of lines) {
    const kind = kindOf(l);
    const prev = out[out.length - 1];
    if (prev && prev.kind === kind) prev.lines.push(l);
    else out.push({ kind, lines: [l] });
  }
  return out;
}

const cells = (row: string) => row.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());

function Table({ lines }: { lines: string[] }) {
  const rows = lines.filter((l) => !/^\|[\s:|-]+\|\s*$/.test(l)).map(cells);
  const hasHeader = lines.length > 1 && /^\|[\s:|-]+\|\s*$/.test(lines[1]);
  const [head, body] = hasHeader ? [rows[0], rows.slice(1)] : [null, rows];
  return (
    <div className="overflow-x-auto rounded-xl ring-1 ring-slate-200">
      <table className="w-full min-w-[32rem] border-collapse text-left text-[0.9375rem]">
        {head && (
          <thead className="bg-slate-50">
            <tr>{head.map((c, j) => <th key={j} scope="col" className="border-b border-slate-200 px-4 py-2.5 font-semibold text-navy-900">{inline(c)}</th>)}</tr>
          </thead>
        )}
        <tbody>
          {body.map((r, j) => (
            <tr key={j} className="border-b border-slate-100 last:border-0">
              {r.map((c, k) => <td key={k} className="px-4 py-2.5 align-top">{inline(c)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Run({ kind, lines }: { kind: Kind; lines: string[] }) {
  if (kind === "table") return <Table lines={lines} />;
  if (kind === "ul")
    return (
      <ul className="space-y-2">
        {lines.map((l, j) => (
          <li key={j} className="flex gap-3"><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" /><span className="min-w-0">{inline(l.slice(2))}</span></li>
        ))}
      </ul>
    );
  if (kind === "ol")
    return (
      <ol className="space-y-2.5">
        {lines.map((l, j) => (
          <li key={j} className="flex gap-3">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-sky-50 text-xs font-bold text-brand-ink ring-1 ring-sky-100">{j + 1}</span>
            <span>{inline(l.replace(/^\d+\. /, ""))}</span>
          </li>
        ))}
      </ol>
    );
  return <p>{lines.map((l, j) => <Fragment key={j}>{j > 0 && <br />}{inline(l)}</Fragment>)}</p>;
}

export default function RichText({ text, className = "" }: { text: string; className?: string }) {
  // Headings always stand alone, even without surrounding blank lines.
  const blocks = text.replace(/\r\n/g, "\n").replace(/^(#{2,3} .*)$/gm, "\n$1\n").trim().split(/\n{2,}/);
  return (
    <div className={`space-y-4 text-[1.0625rem] leading-relaxed text-slate-700 ${className}`}>
      {blocks.map((raw, i) => {
        const lines = raw.split("\n").filter((l) => l.trim());
        if (!lines.length) return null;
        if (lines.length === 1 && lines[0].startsWith("## "))
          return <h2 key={i} className="pt-2 font-display text-2xl font-bold tracking-tight text-navy-900">{inline(lines[0].slice(3))}</h2>;
        if (lines.length === 1 && lines[0].startsWith("### "))
          return <h3 key={i} className="pt-1 font-display text-lg font-semibold text-navy-900">{inline(lines[0].slice(4))}</h3>;
        const parts = runs(lines);
        if (parts.length === 1) return <Run key={i} {...parts[0]} />;
        return <div key={i} className="space-y-3">{parts.map((r, j) => <Run key={j} {...r} />)}</div>;
      })}
    </div>
  );
}
