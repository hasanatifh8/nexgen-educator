import { ACCOUNT_TYPES } from "@/lib/accounts";
import type { StoredUser } from "@/lib/users";

export function ProfileBadge({ user }: { user: StoredUser }) {
  // Students: account type, and whether a parent has consented (under-18s).
  if (user.accountType && user.accountType !== "teacher") {
    const type = ACCOUNT_TYPES[user.accountType].short;
    const g = user.guardian?.status;
    const [label, cls] = !g ? [type, "bg-violet-50 text-violet-700 ring-violet-200"] : g === "granted" ? [`${type} · parent approved`, "bg-emerald-50 text-emerald-700 ring-emerald-200"] : g === "declined" ? [`${type} · parent declined`, "bg-red-50 text-red-700 ring-red-200"] : [`${type} · awaiting parent`, "bg-amber-50 text-amber-700 ring-amber-200"];
    return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ring-1 ${cls}`}>{label}</span>;
  }
  if (!user.profile) return <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap text-slate-600">Profile incomplete</span>;
  const v = user.verification.status;
  const cls = v === "verified" ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : v === "rejected" ? "bg-red-50 text-red-700 ring-red-200" : "bg-amber-50 text-amber-700 ring-amber-200";
  const label = v === "verified" ? "Verified" : v === "rejected" ? "Needs changes" : "Awaiting review";
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ring-1 ${cls}`}>{label}</span>;
}
