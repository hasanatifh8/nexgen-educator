import type { StoredFile } from "./users";

/** Support constants shared by the browser and the server (no Node imports here). */
export const SUPPORT_TOPICS = {
  payment: { label: "Payment", hint: "Paid but course not open, failed payment, receipt, refund" },
  access: { label: "Login & course access", hint: "Can’t log in, password, course not showing" },
  study: { label: "Lessons & studying", hint: "A lesson won’t open, video or page problem, progress" },
  exam: { label: "Exam & certificate", hint: "Exam attempt, result, certificate name or download" },
  account: { label: "My account & profile", hint: "Change name, phone or email, profile verification" },
  other: { label: "Something else", hint: "Anything we haven’t listed" },
} as const;
export type SupportTopic = keyof typeof SUPPORT_TOPICS;
export const isSupportTopic = (v: string): v is SupportTopic => v in SUPPORT_TOPICS;

export type SupportStatus = "open" | "answered" | "resolved";
export const SUPPORT_STATUS_LABEL: Record<SupportStatus, string> = { open: "Waiting for our reply", answered: "We replied", resolved: "Resolved" };

export type SupportMessage = { from: "learner" | "team"; text: string; at: string; by?: string; files?: StoredFile[] };

export type SupportTicket = {
  id: string;
  /** Short, human number for phone calls and email subjects, e.g. NGE-1042. */
  number: string;
  /** sha256 of each private link we have emailed (the raw tokens only live in those links). */
  tokenHashes: string[];
  userId: string;
  name: string;
  email: string;
  phone: string;
  /** False when the account had no phone saved, so only the email could be matched. */
  phoneMatched: boolean;
  topic: SupportTopic;
  courseId?: string;
  courseTitle?: string;
  /** Payment or order reference the learner typed in, if any. */
  reference?: string;
  status: SupportStatus;
  messages: SupportMessage[];
  createdAt: string;
  updatedAt: string;
};

export const SUPPORT_LIMITS = { message: 2000, reference: 60, files: 2 } as const;

export const ticketPath = (t: { id: string }, token: string) => `/support/ticket/${t.id}?k=${encodeURIComponent(token)}`;
