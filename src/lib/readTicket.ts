import type { ReadTicket } from "./readTime";
import { signValue } from "./sessionToken";

/** Signs the moment a learner opened a lesson. Server-only (uses the session secret). */
export const issueReadTicket = (uid: string, courseId: string, lessonId: string, seconds: number) =>
  signValue({ uid, c: courseId, l: lessonId, t: Date.now(), s: seconds } satisfies ReadTicket);
