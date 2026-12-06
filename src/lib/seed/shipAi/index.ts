import type { Course, ExamQuestion, Program } from "../../catalog";
import { md } from "../kit";
import { M1 } from "./m1";
import { M2 } from "./m2";
import { M3 } from "./m3";
import { M4 } from "./m4";
import { M5 } from "./m5";
import { M6 } from "./m6";

/**
 * “Ship AI: Zero to Production” — an advanced, read-only engineering course for B.Tech/BCA/MCA students and
 * junior developers. Every lesson follows the same five sections (see build.ts). Code is provider-neutral:
 * it talks to any OpenAI-compatible Chat Completions endpoint.
 */

/** Marketing lines used on the course and the /engineering page. */
export const SHIP_AI_TAGLINES = {
  headline: "Stop building demos. Start shipping AI.",
  sub: "Your college project called an API. Your first job will ask you to run AI in production — with real users, real bills and real failures.",
  lines: [
    "From notebook to production in 19 lessons.",
    "The AI engineering your syllabus skipped.",
    "Build what product companies actually ship.",
    "Your CGPA gets you the interview. Your production project gets you the offer.",
  ],
};

let examIndex = 0;
const q = (id: string, prompt: string, options: string[], explanation: string): ExamQuestion => {
  const target = [1, 3, 0, 2][examIndex++ % 4] % options.length;
  const wrong = options.slice(1);
  return { id, prompt, options: [...wrong.slice(0, target), options[0], ...wrong.slice(target)], answer: target, explanation };
};

export const SHIP_AI_PROGRAM: Program = {
  id: "ship-ai-production-engineer",
  title: "Ship AI: Production AI Engineer",
  category: "AI Engineering",
  level: "Advanced",
  price: 0,
  description:
    "An advanced certification for engineering students and junior developers: production LLM backends, structured outputs, hybrid RAG, agents and MCP, evals and guardrails, deployment, latency and cost — finished with three industry capstones and system design interview prep.",
  exam: {
    minutes: 45,
    passPercent: 70,
    questions: [
      q("sa01", "Why does an AI endpoint validate LLM output with a Pydantic model before returning it?", ["The model can return malformed or invalid data; validation turns that into a handled error instead of a broken client", "Pydantic makes the model smarter", "It reduces token cost", "FastAPI requires every response to come from an LLM"], "Treat model output like untrusted input: validate, repair or fail cleanly."),
      q("sa02", "A structured extraction fails validation. What is the production-grade response?", ["Send the validation errors back to the model for a bounded number of repair attempts, then fail with a clear error", "Retry forever until it works", "Return whatever the model produced", "Lower the temperature to 2.0"], "Repair loops with a hard cap balance reliability and cost."),
      q("sa03", "Which errors should an LLM client normally retry?", ["Timeouts, 429 rate limits and 5xx server errors — with exponential backoff and jitter", "400 bad request errors", "401 authentication errors", "Every error, immediately"], "Retry only transient failures; client errors won’t fix themselves."),
      q("sa04", "What does an asyncio.Semaphore protect against in a batch of LLM calls?", ["Sending too many concurrent requests and hitting provider rate limits", "Prompt injection", "Wrong JSON schemas", "Large Docker images"], "Back-pressure keeps concurrency within what the provider allows."),
      q("sa05", "What is the main benefit of semantic chunking over fixed-size chunking?", ["Chunks keep complete ideas together, so retrieved passages make sense on their own", "It always produces fewer tokens", "It removes the need for embeddings", "It encrypts documents"], "Splitting where meaning shifts improves retrieval quality."),
      q("sa06", "Why store tenant and access metadata on every chunk?", ["So retrieval can filter to what the current user is allowed to see before similarity search", "To make vectors smaller", "Because embeddings need it", "To speed up OCR"], "Metadata filters are a data-isolation control, not just a ranking trick."),
      q("sa07", "Why combine BM25 keyword search with vector search?", ["Keywords catch exact terms like error codes and SKUs that embeddings blur; vectors catch paraphrases", "BM25 is a newer embedding model", "Vector search cannot run on CPUs", "It removes the need for a reranker"], "Hybrid retrieval improves recall across both kinds of queries."),
      q("sa08", "Reciprocal Rank Fusion combines result lists using…", ["Each document’s rank positions, so incompatible score scales don’t matter", "The average of raw BM25 and cosine scores", "A neural network trained on clicks", "Document length"], "RRF sums 1/(k + rank) across retrievers."),
      q("sa09", "Why is a cross-encoder reranker applied only to a shortlist?", ["It reads query and passage together, which is accurate but too slow for the whole corpus", "It only works on 10 documents", "It is less accurate than BM25", "It cannot handle metadata"], "Retrieve wide for recall, rerank narrow for precision."),
      q("sa10", "How can a server cheaply verify an LLM’s citations?", ["Require short verbatim quotes and check each appears in the cited source", "Ask the model whether it is confident", "Count the citations", "Use a larger model"], "Deterministic string checks catch fabricated citations."),
      q("sa11", "In tool calling, who executes the tool?", ["Your application code, after validating the model’s proposed call", "The LLM provider", "The user’s browser", "The vector database"], "The model only proposes; your code decides and executes."),
      q("sa12", "Where should the user identity for authorising a tool call come from?", ["The server-side session", "An argument chosen by the model", "The system prompt", "The tool description"], "Never trust identities or ownership claims produced by the model."),
      q("sa13", "Why add idempotency keys to side-effecting tools such as refunds?", ["So a repeated call doesn’t perform the action twice", "To make the tool faster", "To hide it from the model", "To reduce token usage"], "Retries and repeated requests must not double-charge or double-refund."),
      q("sa14", "In LangGraph, what does a checkpointer provide?", ["Saved state after each step, so workflows can pause, survive restarts and resume by thread id", "Faster embeddings", "Automatic prompt writing", "Encryption of tool outputs"], "Durable state makes human-in-the-loop workflows practical."),
      q("sa15", "What is the Model Context Protocol (MCP) mainly for?", ["A standard way to expose tools, resources and prompts to any compatible AI client", "Compressing model weights", "Training models faster", "Replacing HTTP"], "Write an integration once; reuse it across clients."),
      q("sa16", "In an eval pipeline, why run deterministic checks before an LLM judge?", ["They are free, exact and fast, so judge tokens are spent only where needed", "Judges cannot read JSON", "CI forbids LLM calls", "They are more creative"], "Cheap checks first, nuanced judging second."),
      q("sa17", "A good LLM-as-a-judge rubric…", ["Asks one narrow question with structured output and a reason, and is validated against human labels", "Asks the judge to rate overall quality from 1 to 10", "Uses the same prompt as the system under test", "Never includes the context"], "Narrow, checkable rubrics produce reliable scores."),
      q("sa18", "Which attributes are most useful on an LLM span in a trace?", ["Model, input/output tokens, latency, cost and prompt version", "The user’s full name and phone number", "The Docker image size", "The developer’s IDE"], "These answer “what got slower or more expensive, and why?”."),
      q("sa19", "What is the most robust defence against prompt injection?", ["Layered controls — isolation, least privilege, output and action guards — so manipulation can’t cause harm", "A longer system prompt", "A bigger model", "Hiding the system prompt"], "Assume the model can be manipulated and limit the blast radius."),
      q("sa20", "Why strip non-allow-listed links from model output?", ["Injected instructions can exfiltrate data through URLs such as image links", "Links increase token cost", "Browsers can’t render them", "Links break JSON"], "Output guards close a common exfiltration channel."),
      q("sa21", "Streaming responses with Server-Sent Events mainly improves…", ["Time to first token — perceived latency", "Model accuracy", "Total tokens generated", "Docker build time"], "Users see the answer begin within a second."),
      q("sa22", "Why use a multi-stage Docker build?", ["Build tools and caches stay out of the small, more secure runtime image", "It makes Python faster", "It is required for FastAPI", "It encrypts environment variables"], "Smaller images deploy faster and expose less."),
      q("sa23", "Why should a semantic cache use a high similarity threshold and per-tenant keys?", ["A wrong cached answer is worse than a miss, and tenants must never see each other’s answers", "To make Redis faster", "To increase the number of cache entries", "Because embeddings require it"], "Precision and isolation first; hit rate second."),
      q("sa24", "Which practice best controls token cost per user?", ["Cap max_tokens, trim or summarise history, and enforce per-user daily budgets in code", "Always use the largest model", "Resend the whole conversation every turn", "Remove all system prompts"], "Measure slices, trim the largest, and enforce budgets."),
      q("sa25", "In an AI system design interview, what should you do first?", ["Clarify requirements, constraints and scale", "Name your favourite vector database", "Start writing code", "Pick the largest model"], "Requirements drive every later decision."),
    ],
  },
};

export const SHIP_AI_COURSE: Course = {
  id: "ship-ai-zero-to-production",
  programId: SHIP_AI_PROGRAM.id,
  price: 0,
  title: "Ship AI: Zero to Production",
  category: "AI Engineering",
  subject: "computer",
  hours: 24,
  level: "Advanced",
  instructor: { name: "NextGen Engineering Faculty", title: "Production AI practitioners" },
  blurb:
    "Stop building demos. Start shipping AI. Production backends, structured outputs, hybrid RAG, agents and MCP, evals, guardrails, Docker, streaming and cost engineering — for B.Tech, BCA and MCA students and junior developers.",
  overview: md(`
    **${SHIP_AI_TAGLINES.headline}** ${SHIP_AI_TAGLINES.sub}

    This is the AI engineering your syllabus skipped. Over **19 hands-on lessons in 6 modules**, you go from a script that calls an API to systems that product companies actually run: typed FastAPI services, strict JSON outputs with repair loops, hybrid retrieval with reranking and verifiable citations, tool-calling agents with LangGraph and MCP, evals in CI, tracing, guardrails against prompt injection, Docker and streaming, semantic caching, model routing and token budgets.

    **Every lesson follows the same five-part format:**
    1. **The College Myth vs. Industry Reality** — why the textbook approach breaks in production.
    2. **System Architecture Visual** — a diagram, Mermaid source you can edit, and an image-generation prompt.
    3. **Production Code Walkthrough** — clean, modular Python with comments on edge cases, latency and cost.
    4. **The Builder’s Prompt Vault** — ready-to-use prompts for coding assistants and LLM features.
    5. **Real-World Application & Mini-Challenge** — a concrete SaaS or enterprise use case and a task with acceptance criteria.

    We finish with **three capstone blueprints** — a GST invoice auditor, a clinic triage assistant and an e-commerce support agent — plus portfolio packaging and a framework for AI system design interviews.

    **Who it’s for:** B.Tech (CSE, IT, ECE and allied branches), BCA/MCA students and junior developers who know basic Python and have called an API before.
  `),
  outcomes: [
    "Build typed FastAPI services around LLMs with Pydantic v2 contracts, timeouts and clean error mapping",
    "Get reliable JSON from models with schema validation, bounded repair loops, retries and circuit breakers",
    "Ship hybrid RAG: semantic chunking, metadata filters, BM25 + vectors, RRF, reranking and verified citations",
    "Design safe agents with tool firewalls, LangGraph state machines, human approval and MCP servers",
    "Measure quality with golden sets, LLM judges and CI gates; trace every token with OpenTelemetry",
    "Defend against prompt injection with layered guardrails and red-team tests",
    "Deploy with Docker and SSE streaming; cut cost with caching, routing and token budgets",
    "Present three production-grade capstones and answer AI system design interviews with confidence",
  ],
  modules: [M1, M2, M3, M4, M5, M6],
};
