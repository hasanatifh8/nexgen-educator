export const QUALIFICATIONS = ["D.El.Ed / Diploma", "B.Ed", "M.Ed", "Graduate (B.A./B.Sc./B.Com)", "Postgraduate (M.A./M.Sc.)", "Ph.D.", "Other"] as const;

export { STATES } from "@/lib/location";

export type ProfileState = { error?: string; fieldErrors?: Record<string, string> };
