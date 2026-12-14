import { IconFile, IconImage } from "@/components/Icons";
import type { SupportTicket } from "@/lib/supportTypes";

const when = (iso: string) => new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

/** The conversation on a ticket, oldest first. `fileHref` builds the link for an attached file. */
export default function Thread({ ticket, viewer, fileHref }: { ticket: Pick<SupportTicket, "messages" | "name">; viewer: "learner" | "team"; fileHref: (stored: string) => string }) {
  return (
    <ol className="space-y-4">
      {ticket.messages.map((m, i) => {
        const mine = m.from === viewer;
        const who = m.from === "team" ? (viewer === "team" && m.by ? `Support team · ${m.by}` : "NextGen support team") : viewer === "learner" ? "You" : ticket.name;
        return (
          <li key={i} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[92%] rounded-2xl px-4 py-3 sm:max-w-[80%] ${m.from === "team" ? "bg-sky-50 ring-1 ring-sky-200" : "bg-white ring-1 ring-slate-200"} ${mine ? "rounded-br-md" : "rounded-bl-md"}`}>
              <p className="text-xs font-bold text-slate-500">
                <span className={m.from === "team" ? "text-brand-ink" : "text-navy-900"}>{who}</span> · {when(m.at)}
              </p>
              <p className="mt-1.5 text-[15px] leading-relaxed whitespace-pre-wrap text-navy-900">{m.text}</p>
              {m.files?.length ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {m.files.map((f) => (
                    <a key={f.stored} href={fileHref(f.stored)} target="_blank" rel="noopener noreferrer" className="inline-flex max-w-full items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-navy-900 ring-1 ring-slate-200 hover:ring-brand">
                      {f.mime.startsWith("image/") ? <IconImage className="h-4 w-4 shrink-0 text-brand-ink" /> : <IconFile className="h-4 w-4 shrink-0 text-brand-ink" />}
                      <span className="truncate">{f.originalName}</span>
                    </a>
                  ))}
                </div>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
