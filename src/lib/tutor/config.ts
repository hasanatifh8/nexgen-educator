/**
 * AI course tutor settings. The tutor appears only when the server has Claude API credentials, so a deploy without
 * ANTHROPIC_API_KEY simply hides it. Set TUTOR_ENABLED=0 to switch it off without removing the key.
 *
 * TUTOR_MODEL picks the Claude model. The default is Claude Haiku 5.5, the low-cost model, chosen to keep Guru cheap.
 * Haiku has no server-side refusal fallback, so if learners (e.g. on the security track) see "can't answer" replies
 * often, set TUTOR_MODEL=claude-sonnet-5-6, which does. claude-opus-5-6 is the most capable option, and needs the
 * Anthropic organisation to allow 30-day data retention.
 */
export const TUTOR_MODEL = process.env.TUTOR_MODEL?.trim() || "claude-haiku-5-5";

export const tutorEnabled = () => process.env.TUTOR_ENABLED !== "0" && !!(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);

/** Server-side refusal fallbacks exist for the Opus, Sonnet and Fable 5.x families, not for Haiku. */
export const supportsFallbacks = (model: string) => /^claude-(opus|sonnet|fable)-5/.test(model);
