import type { Module } from "../../catalog";
import { shipLesson } from "./build";

export const M5: Module = {
  id: "sa-m5",
  title: "Module 5 · Deployment, Latency & Cost Engineering",
  lessons: [
    shipLesson("sa-l13", "Containers and streaming: Docker + Server-Sent Events", 28, {
      intro: `
        Your API works on your laptop. Production needs it to start the same way on any machine, run as a non-root user, report health, shut down cleanly — and feel fast even when the model takes eight seconds to finish.

        This lesson ships the service in a **small, secure Docker image** and **streams tokens** to the browser with Server-Sent Events, so users see the first words in under a second.
      `,
      myth: `
        “Latency is the model’s problem; users can wait for the spinner.” Users abandon after ~3 seconds of nothing. And “FROM python, COPY ., pip install” produces a 1.4 GB image running as root with your .env baked in.
      `,
      reality: `
        Teams optimise **time-to-first-token (TTFT)**, not just total time, by streaming. They build **multi-stage images** (build tools stay out of the runtime), run as non-root, read secrets from the environment at runtime, add a health check, and set worker timeouts that match streaming responses. Proxies are configured not to buffer the stream.
      `,
      diagram: { file: "m5-l1", alt: "Deployment path: a multi-stage Docker build producing a slim image, deployed behind a load balancer, streaming tokens to the browser over Server-Sent Events", caption: "Slim image, health checks, and tokens streamed to the user as they’re generated." },
      architecture: `
        **Server-Sent Events (SSE)** is a one-way HTTP stream: the server writes lines starting with “data:” and the browser’s EventSource (or fetch with a reader) consumes them. It works through most proxies, needs no WebSocket infrastructure, and fits LLM output perfectly. The provider streams chunks to your API; your API re-streams them to the user — while still logging, counting tokens and enforcing timeouts.
      `,
      mermaid: `
        flowchart LR
          subgraph Build[Docker multi-stage build]
            B1[builder<br/>compile wheels] --> B2[runtime<br/>slim · non-root]
          end
          B2 --> LB[Load balancer<br/>buffering off]
          LB --> API[FastAPI<br/>StreamingResponse]
          API -- stream=true --> P[LLM provider]
          P -- chunks --> API
          API -- SSE data: tokens --> UI[Browser<br/>renders as they arrive]
      `,
      imagePrompt: `
        Flat technical illustration, white background, 16:9. Left: two stacked shipping containers labelled "builder stage" (large, with tools) and "runtime stage — slim, non-root" (small, with a shield). An arrow carries the small container to a cloud server behind a load balancer icon. From the server, a stream of small glowing word tiles flows along a teal pipe labelled "SSE — data: tokens" into a laptop browser window where a chat answer is appearing word by word. A tiny stopwatch reads "first token 600 ms". Violet, teal and amber accents, clean labels.
      `,
      code: [
        {
          title: "Dockerfile",
          language: "dockerfile",
          intro: "A production-grade multi-stage Dockerfile. Dependencies are installed in a separate layer, so code changes rebuild in seconds.",
          body: `
            # ---------- builder: has compilers, never shipped ----------
            FROM python:3.12-slim AS builder
            ENV PIP_NO_CACHE_DIR=1 PIP_DISABLE_PIP_VERSION_CHECK=1
            WORKDIR /build
            COPY requirements.txt .
            RUN pip wheel --wheel-dir /wheels -r requirements.txt

            # ---------- runtime: small, non-root ----------
            FROM python:3.12-slim
            ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
            RUN useradd --create-home --uid 10001 app
            WORKDIR /app
            COPY --from=builder /wheels /wheels
            RUN pip install --no-cache-dir /wheels/* && rm -rf /wheels
            COPY --chown=app:app app ./app
            USER app
            EXPOSE 8000
            HEALTHCHECK --interval=30s --timeout=3s CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/healthz')"
            # Long timeout for streaming; graceful shutdown lets in-flight streams finish.
            CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "2", "--timeout-keep-alive", "75", "--timeout-graceful-shutdown", "30"]
          `,
        },
        {
          title: ".dockerignore",
          language: "bash",
          body: `
            .env
            .git
            __pycache__/
            .venv/
            tests/
            evals/report.json
            *.pdf
          `,
        },
        {
          title: "app/stream.py",
          intro: "Streaming endpoint: read the provider’s stream, forward each token as an SSE event, and finish with usage and a done event. Client disconnects stop generation — you don’t pay for tokens nobody reads.",
          body: `
            import json
            import time
            from fastapi import APIRouter, Depends, Request
            from fastapi.responses import StreamingResponse
            from app.deps import get_llm

            router = APIRouter()


            def sse(event: str, data: dict) -> str:
                return f"event: {event}\\ndata: {json.dumps(data, ensure_ascii=False)}\\n\\n"


            @router.post("/v1/chat/stream")
            async def chat_stream(body: dict, request: Request, llm=Depends(get_llm)):
                messages = [{"role": "user", "content": body["message"][:8000]}]

                async def events():
                    start, first, n = time.perf_counter(), None, 0
                    try:
                        async for delta in llm.stream(messages):           # yields text chunks
                            if await request.is_disconnected():
                                break                                       # stop paying for unread tokens
                            if first is None:
                                first = time.perf_counter() - start
                                yield sse("meta", {"ttft_ms": int(first * 1000)})
                            n += 1
                            yield sse("token", {"t": delta})
                        yield sse("done", {"chunks": n, "total_ms": int((time.perf_counter() - start) * 1000)})
                    except Exception:
                        yield sse("error", {"message": "The assistant is unavailable. Please retry."})

                headers = {"Cache-Control": "no-cache", "X-Accel-Buffering": "no"}   # disable proxy buffering (nginx)
                return StreamingResponse(events(), media_type="text/event-stream", headers=headers)
          `,
        },
        {
          title: "app/llm_stream.py",
          intro: "The provider side: OpenAI-compatible APIs stream lines prefixed with “data:”, ending with “[DONE]”.",
          body: `
            import json
            import httpx


            class StreamingLLM:
                def __init__(self, client: httpx.AsyncClient, base_url: str, api_key: str, model: str):
                    self.client, self.url, self.model = client, base_url.rstrip("/") + "/chat/completions", model
                    self.headers = {"Authorization": f"Bearer {api_key}"}

                async def stream(self, messages: list[dict]):
                    payload = {"model": self.model, "messages": messages, "stream": True, "max_tokens": 800}
                    async with self.client.stream("POST", self.url, json=payload, headers=self.headers, timeout=60) as r:
                        r.raise_for_status()
                        async for line in r.aiter_lines():
                            if not line.startswith("data: "):
                                continue
                            data = line[6:]
                            if data == "[DONE]":
                                return
                            delta = json.loads(data)["choices"][0].get("delta", {}).get("content")
                            if delta:
                                yield delta
          `,
        },
        {
          title: "web/stream.js",
          language: "js",
          intro: "Browser side using fetch (EventSource can’t send a POST body).",
          body: `
            async function ask(message, onToken) {
              const res = await fetch("/v1/chat/stream", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ message }),
              });
              const reader = res.body.getReader();
              const decoder = new TextDecoder();
              let buffer = "";
              for (;;) {
                const { value, done } = await reader.read();
                if (done) break;
                buffer += decoder.decode(value, { stream: true });
                const events = buffer.split("\\n\\n");
                buffer = events.pop();                       // keep any partial event for the next chunk
                for (const e of events) {
                  const data = e.split("\\n").find((l) => l.startsWith("data: "));
                  if (data && e.startsWith("event: token")) onToken(JSON.parse(data.slice(6)).t);
                }
              }
            }
          `,
        },
      ],
      takeaways: [
        "Optimise time-to-first-token with streaming; it changes perceived speed dramatically.",
        "Multi-stage builds keep compilers and caches out of the runtime image.",
        "Run as non-root, keep secrets out of images (.dockerignore), and add a health check.",
        "Disable proxy buffering for SSE and set keep-alive/graceful-shutdown timeouts for long streams.",
        "Stop generation when the client disconnects — unread tokens still cost money.",
      ],
      prompts: [
        { title: "Coding assistant: production Dockerfile review", body: `
          Review this Dockerfile and docker-compose for a Python AI API: {FILES}
          Check: image size, multi-stage use, non-root user, secrets leakage, layer caching order, health check, signal handling and graceful shutdown, streaming-friendly timeouts. Output a corrected Dockerfile and a table of each change with its impact.
        ` },
        { title: "Coding assistant: add streaming to an endpoint", body: `
          Convert this FastAPI endpoint, which returns the full LLM response, into a Server-Sent Events stream: {CODE}
          Requirements: event types meta (ttft_ms), token, done (usage, total_ms), error; stop on client disconnect; no-cache and X-Accel-Buffering headers; a JavaScript fetch-based client; and a pytest test using httpx.AsyncClient that asserts the event order.
        ` },
      ],
      useCase: { title: "Legal-tech: drafting assistant for law firms", body: `
        Contract drafts take 20–40 seconds to generate. With streaming, lawyers start reading clause 1 within a second and can stop generation early if the direction is wrong — saving both time and tokens. The service runs as a hardened container inside the firm’s own cloud account.
      ` },
      challenge: { title: "Mini-challenge: ship it", body: `
        Containerise your API and add a streaming endpoint.

        **Acceptance criteria**
        - Final image under **250 MB**; docker run as a non-root user (verify with whoami).
        - docker inspect shows a passing health check.
        - TTFT under 1.5 s on your network; record TTFT and total time for 10 requests.
        - Closing the browser tab mid-answer stops the upstream request (show it in logs).
        - Deploy to any free tier (Render, Railway, Fly.io or a cloud VM) and share the URL.
      ` },
      quiz: { question: "Which metric does streaming improve most?", options: ["Time to first token — how quickly the user sees a response begin", "Total tokens generated", "Model accuracy", "Docker image size"], explanation: "Total generation time is similar, but perceived latency drops sharply." },
    }),

    shipLesson("sa-l14", "Semantic caching and model routing", 28, {
      intro: `
        In most products, a large share of questions are **near-duplicates**: “how do I reset my password”, “forgot password what to do”, “password reset steps”. Sending each to a large model is like hiring a senior engineer to answer the same FAQ all day.

        Two levers cut cost and latency at the same time: a **semantic cache** that recognises similar questions, and a **router** that sends easy requests to small, cheap models and only hard ones to big models.
      `,
      myth: `
        “Use the best model for everything — quality first.” The bill grows linearly with users, latency is high for trivial questions, and the startup’s runway shrinks.
      `,
      reality: `
        Mature systems use a **cascade**: exact cache → semantic cache (with a strict similarity threshold and per-tenant scope) → small model → large model only when needed (complex, long context, low confidence). Each tier is measured: hit rate, cost saved, and quality on the eval set so cheap paths don’t silently lower quality.
      `,
      diagram: { file: "m5-l2", alt: "Request cascade: exact cache, semantic cache, a router choosing between a small fast model and a large model, with results written back to the cache", caption: "Answer from cache when you can, from a small model when it’s enough, from a large model when it matters." },
      architecture: `
        A semantic cache stores (embedding of question, answer, metadata). On a new question, you embed it and look for a stored question above a similarity threshold **within the same tenant and context version**. A router classifies difficulty cheaply — rules, a tiny classifier or a small model — and picks the model. Cached answers must expire when source documents change.
      `,
      mermaid: `
        flowchart LR
          Q[Question] --> E{Exact cache?}
          E -- hit --> R[Answer]
          E -- miss --> S{Semantic cache<br/>sim ≥ 0.92, same tenant?}
          S -- hit --> R
          S -- miss --> RT{Router<br/>complexity · length}
          RT -- simple --> SM[Small model<br/>fast · cheap]
          RT -- complex --> LM[Large model<br/>accurate · costly]
          SM --> W[Write to cache]
          LM --> W
          W --> R
      `,
      imagePrompt: `
        Flat technical illustration, white background, 16:9. A question card enters a funnel of three stacked layers: a small green box "Exact cache", a larger teal box "Semantic cache — similar questions" with a few connected dots representing nearby embeddings, and a violet traffic-signal router "Router". From the router two roads: a short fast lane to a small hare-shaped chip labelled "Small model ₹" and a longer lane to a large elephant-shaped chip labelled "Large model ₹₹₹". Results loop back into the cache with a curved arrow "write-back". A small gauge shows "cost −58%". Clean sans-serif labels.
      `,
      code: [
        {
          title: "app/semantic_cache.py",
          intro: "A Redis-backed semantic cache, kept simple: embeddings stored per tenant, cosine similarity computed in Python for a modest number of entries. At scale, use a vector index (Redis vector search or pgvector) with the same interface.",
          body: `
            import hashlib
            import json
            import time
            import numpy as np
            import redis.asyncio as redis
            from sentence_transformers import SentenceTransformer

            embedder = SentenceTransformer("all-MiniLM-L6-v2")
            THRESHOLD = 0.92          # high on purpose: a wrong cached answer is worse than a miss
            TTL_S = 24 * 3600
            MAX_ENTRIES = 2_000


            class SemanticCache:
                def __init__(self, r: redis.Redis, kb_version: str):
                    self.r, self.kb_version = r, kb_version    # bump kb_version when documents change

                def _key(self, tenant: str) -> str:
                    return f"semcache:{tenant}:{self.kb_version}"

                @staticmethod
                def _exact(tenant: str, q: str) -> str:
                    return "exact:" + hashlib.sha256(f"{tenant}|{q.strip().lower()}".encode()).hexdigest()

                async def get(self, tenant: str, question: str) -> str | None:
                    if hit := await self.r.get(self._exact(tenant, question)):
                        return hit.decode()
                    q = embedder.encode([question], normalize_embeddings=True)[0]
                    best, best_sim = None, 0.0
                    for raw in await self.r.lrange(self._key(tenant), 0, MAX_ENTRIES - 1):
                        e = json.loads(raw)
                        if time.time() - e["ts"] > TTL_S:
                            continue
                        sim = float(np.dot(q, np.array(e["v"], dtype=np.float32)))
                        if sim > best_sim:
                            best, best_sim = e, sim
                    return best["a"] if best and best_sim >= THRESHOLD else None

                async def put(self, tenant: str, question: str, answer: str) -> None:
                    v = embedder.encode([question], normalize_embeddings=True)[0].round(4).tolist()
                    await self.r.set(self._exact(tenant, question), answer, ex=TTL_S)
                    await self.r.lpush(self._key(tenant), json.dumps({"v": v, "a": answer, "ts": time.time()}))
                    await self.r.ltrim(self._key(tenant), 0, MAX_ENTRIES - 1)
          `,
        },
        {
          title: "app/router.py",
          intro: "A transparent rule-based router — start here before training a classifier. Rules are cheap, explainable and easy to evaluate. Escalate when the small model signals low confidence.",
          body: `
            import re
            from dataclasses import dataclass

            HARD_HINTS = re.compile(r"\\b(compare|analy[sz]e|why|calculate|plan|step[- ]by[- ]step|legal|contract|code)\\b", re.I)


            @dataclass
            class Route:
                model: str
                reason: str


            def choose_model(question: str, context_tokens: int) -> Route:
                if context_tokens > 6_000:
                    return Route("large-model", "long context")
                if HARD_HINTS.search(question) or len(question) > 400:
                    return Route("large-model", "complex request")
                return Route("small-model", "simple request")


            async def answer_with_cascade(question: str, tenant: str, cache, llms: dict, build_messages, count_tokens) -> dict:
                if cached := await cache.get(tenant, question):
                    return {"answer": cached, "route": "cache"}
                messages = build_messages(question)
                route = choose_model(question, count_tokens(messages))
                out = await llms[route.model].chat_json(messages)     # expects {"answer", "confidence"}
                if route.model == "small-model" and out.get("confidence", 1) < 0.6:
                    route = Route("large-model", "low confidence escalation")
                    out = await llms["large-model"].chat_json(messages)
                await cache.put(tenant, question, out["answer"])
                return {"answer": out["answer"], "route": route.model, "reason": route.reason}
          `,
        },
      ],
      takeaways: [
        "Put an exact cache in front of a semantic cache; both scoped by tenant and knowledge-base version.",
        "Use a high similarity threshold — a wrong cached answer is worse than a miss.",
        "Route simple requests to small models and escalate on complexity or low confidence.",
        "Invalidate caches when documents change (version keys) and set TTLs.",
        "Measure each tier’s hit rate, savings and eval-set quality before trusting it.",
      ],
      prompts: [
        { title: "LLM prompt: difficulty classifier for routing", body: `
          Classify how much reasoning this request needs.
          - simple: a fact lookup, greeting, FAQ, or short rewrite.
          - complex: multi-step reasoning, comparison, calculation, code, legal or medical nuance, or long documents.
          Return JSON only: {"difficulty": "simple"|"complex", "reason": string (max 15 words)}
          Request: {REQUEST}
        ` },
        { title: "Analysis prompt: cache-hit audit", body: `
          Below are 50 pairs of (new question, cached question it matched, similarity). For each, judge whether reusing the cached answer is SAFE (same intent and same answer) or UNSAFE (different intent, entity, date or number).
          Return JSON: {"pairs": [{"i": int, "verdict": "SAFE"|"UNSAFE", "why": string}], "recommended_threshold": number}
          Pairs: {PAIRS}
        ` },
      ],
      useCase: { title: "Telecom: customer-care bot for 50 lakh subscribers", body: `
        A telecom’s chatbot gets millions of questions about recharges, data balance and roaming. 45% are served from the semantic cache, 40% by a small model, 15% by a large model for billing disputes. Cost per conversation falls from ₹1.10 to ₹0.38 with no drop on the eval set.
      ` },
      challenge: { title: "Mini-challenge: cut cost without cutting quality", body: `
        Add caching and routing to your RAG API.

        **Acceptance criteria**
        - Replay 200 questions (with natural duplicates): report cache hit rate, model mix and total cost vs. large-model-only.
        - Eval pass rate (from Module 4) drops by **no more than 2 points**.
        - Manually audit 30 semantic hits; zero UNSAFE reuses at your chosen threshold.
        - Changing kb_version makes all old cache entries unused.
      ` },
      quiz: { question: "Why should the semantic cache key include the tenant and knowledge-base version?", options: ["So one customer never gets another’s answer and stale answers disappear when docs change", "To make embeddings faster", "Because Redis requires it", "To increase the hit rate"], explanation: "Scoping protects data isolation; versioning prevents serving outdated answers." },
    }),

    shipLesson("sa-l15", "Token economics: budgets, compression and cost controls", 24, {
      intro: `
        AI features have a unit cost that classic web features don’t: **every request burns tokens**. A careless prompt that adds 3,000 tokens of chat history to every call can multiply your monthly bill — and nobody notices until the invoice arrives.

        This lesson teaches you to **count, budget and trim** tokens like a senior engineer, and to put hard limits in code.
      `,
      myth: `
        “Tokens are cheap, don’t worry about it.” Then a free-tier user pastes a 200-page PDF in a loop, the agent re-sends the entire conversation each turn, and the month’s budget is gone by the 12th.
      `,
      reality: `
        Teams know their **cost per request** and per user. They cap **max_tokens**, trim or summarise history, retrieve fewer but better chunks, keep system prompts lean and stable (so provider-side **prompt caching** can apply), use **batch APIs** for offline jobs, and enforce **per-user daily budgets** with friendly limits in the UI.
      `,
      diagram: { file: "m5-l3", alt: "Token budget breakdown: system prompt, history, retrieved context and output tokens, with techniques to reduce each and a per-user budget guard", caption: "Know where your tokens go, then shrink the biggest slice first." },
      architecture: `
        Break a request into **slices**: system prompt, conversation history, retrieved context, user message, and output. Measure each slice in tokens per request; optimise the largest first. Input tokens are usually cheaper than output tokens, but there are far more of them. Stable prefixes (system prompt + tools) are what providers can cache, so keep variable data at the **end** of the prompt.
      `,
      mermaid: `
        pie title Tokens per request (before optimisation)
          "System prompt" : 900
          "Chat history" : 3200
          "Retrieved context" : 2400
          "User message" : 150
          "Output" : 650
      `,
      imagePrompt: `
        Clean infographic, white background, 16:9. A large horizontal stacked bar labelled "Tokens per request" split into coloured segments: violet "system prompt 900", amber "chat history 3,200", teal "retrieved context 2,400", grey "user 150", green "output 650". Below, a second shorter bar "after optimisation" with each segment shrunk, and small icons with labels: scissors "trim history", compress icon "summarise", funnel "top-3 chunks", cap icon "max_tokens". On the right, a rupee wallet gauge "per-user daily budget". Flat modern style, crisp labels.
      `,
      code: [
        {
          title: "app/tokens.py",
          intro: "Count tokens before you send them. tiktoken gives exact counts for OpenAI-family tokenizers and good estimates for others; always confirm with the provider’s returned usage.",
          body: `
            import tiktoken

            _enc = tiktoken.get_encoding("cl100k_base")


            def count_tokens(messages: list[dict]) -> int:
                # ~4 tokens of overhead per message for role/formatting; good enough for budgeting.
                return sum(len(_enc.encode(m.get("content") or "")) + 4 for m in messages)


            def trim_history(messages: list[dict], budget: int) -> list[dict]:
                """Keep the system prompt and the most recent turns that fit in 'budget' tokens."""
                system, rest = messages[:1], messages[1:]
                kept, used = [], count_tokens(system)
                for m in reversed(rest):
                    t = count_tokens([m])
                    if used + t > budget:
                        break
                    kept.append(m)
                    used += t
                return system + list(reversed(kept))
          `,
        },
        {
          title: "app/budget.py",
          intro: "A per-user daily budget enforced in Redis with atomic increments. It runs **before** the LLM call (estimate) and is corrected **after** (actual usage).",
          body: `
            import datetime as dt
            import redis.asyncio as redis

            DAILY_LIMIT_TOKENS = {"free": 50_000, "pro": 500_000}


            class BudgetExceeded(Exception):
                pass


            class TokenBudget:
                def __init__(self, r: redis.Redis):
                    self.r = r

                def _key(self, user_id: str) -> str:
                    return f"tokens:{user_id}:{dt.date.today().isoformat()}"

                async def reserve(self, user_id: str, plan: str, estimate: int) -> None:
                    key = self._key(user_id)
                    used = await self.r.incrby(key, estimate)
                    await self.r.expire(key, 2 * 24 * 3600)
                    if used > DAILY_LIMIT_TOKENS[plan]:
                        await self.r.decrby(key, estimate)          # give it back; request is refused
                        raise BudgetExceeded("Daily AI limit reached. It resets at midnight.")

                async def settle(self, user_id: str, estimate: int, actual: int) -> None:
                    await self.r.incrby(self._key(user_id), actual - estimate)
          `,
        },
        {
          title: "app/summarise_history.py",
          intro: "When history is long but still matters, compress old turns into a running summary with a **small** model, instead of resending everything to a large one.",
          body: `
            from app.tokens import count_tokens

            SUMMARY_TRIGGER = 2_500     # tokens of history before we compress


            async def compact(messages: list[dict], small_llm) -> list[dict]:
                system, history = messages[0], messages[1:]
                if count_tokens(history) < SUMMARY_TRIGGER:
                    return messages
                old, recent = history[:-4], history[-4:]          # always keep the last 2 exchanges verbatim
                transcript = "\\n".join(f"{m['role']}: {m['content']}" for m in old)
                summary = await small_llm.chat(
                    "Summarise this conversation in under 150 words. Keep names, numbers, decisions and open questions.\\n\\n" + transcript,
                    max_tokens=250,
                )
                return [system, {"role": "system", "content": "Conversation so far: " + summary}] + recent
          `,
        },
      ],
      takeaways: [
        "Measure tokens per slice (system, history, context, output) and fix the biggest first.",
        "Always set max_tokens; trim or summarise history; retrieve fewer, better chunks.",
        "Keep stable content at the start of prompts so provider prompt caching can help.",
        "Enforce per-user budgets in code with reserve-then-settle accounting.",
        "Use batch APIs and small models for offline or simple workloads.",
      ],
      prompts: [
        { title: "Coding assistant: cost audit of a codebase", body: `
          Here are the files that build prompts and call LLMs in our service: {FILES}
          Produce a cost audit: for each call site estimate tokens per slice (system, history, context, user, output), calls per user action, and monthly cost at {REQUESTS_PER_DAY} requests/day using these prices {PRICES}. Then list the top 5 optimisations with estimated savings and any quality risk.
        ` },
        { title: "System prompt: compress a long system prompt", body: `
          Rewrite the system prompt below to use at most 40% of its tokens while keeping every rule, constraint and output format. Remove repetition, examples that teach the same thing twice, and polite filler. Return the new prompt and a checklist mapping each original rule to where it now appears.
          Prompt: {SYSTEM_PROMPT}
        ` },
      ],
      useCase: { title: "Bootstrapped startup: AI resume reviewer on a ₹50,000/month budget", body: `
        A two-person startup offers free resume reviews to students. With max_tokens caps, top-3 retrieval, summarised history, a small model for formatting checks and 30,000 tokens per free user per day, they serve 20,000 students a month within budget — and the paid plan unlocks deeper reviews.
      ` },
      challenge: { title: "Mini-challenge: halve the bill", body: `
        Take your chat endpoint and run a 100-request benchmark conversation set.

        **Acceptance criteria**
        - Report tokens per slice and cost per request before and after optimisation.
        - Reduce average cost per request by **at least 40%**.
        - Eval pass rate drops by no more than 2 points.
        - A user exceeding the daily budget gets a friendly 429 with reset time; the counter is visible in an admin endpoint.
      ` },
      quiz: { question: "Why place stable instructions at the start of the prompt and variable data at the end?", options: ["Providers can cache a stable prefix, cutting cost and latency", "Models ignore the end of prompts", "It reduces output tokens", "Tokenizers work right to left"], explanation: "Prompt caching applies to identical prefixes; changing early content breaks the cache." },
    }),
  ],
};
