import type { Module } from "../../catalog";
import { shipLesson } from "./build";

export const M1: Module = {
  id: "sa-m1",
  title: "Module 1 · Production Backend & Structured AI",
  lessons: [
    shipLesson("sa-l1", "From script to service: FastAPI + Pydantic v2 contracts", 25, {
      intro: `
        Welcome to **Ship AI: Zero to Production**, {{name}}. Every module in this course ends with code you can run, a diagram you can draw in an interview, prompts you can reuse and a challenge with acceptance criteria.

        We start where most student projects stop: a Python script that calls an LLM and prints the answer. It works on your laptop. It falls apart the moment a second user, a slow network or a malformed input shows up. In this lesson you turn it into a **service** with a typed contract — the foundation every other module builds on.
      `,
      myth: `
        “I’ll put my OpenAI key in the notebook, call the API in a loop and wrap it in Flask later.” One file, global variables, no input validation, errors printed to the console, and the API key committed to GitHub by Friday.
      `,
      reality: `
        Production teams start from the **contract**: typed request and response models, validated at the edge. Business logic lives in a service layer, the LLM sits behind an adapter so the provider can change, configuration comes from the environment, and every failure maps to a clear HTTP status. The LLM call is the *least* interesting part of the system.
      `,
      diagram: { file: "m1-l1", alt: "Layered FastAPI service: client, router with Pydantic models, service layer, LLM adapter, LLM provider, settings, error mapper and logging", caption: "A layered AI service: validation at the edge, logic in the middle, the model behind an adapter." },
      architecture: `
        Read the diagram left to right. The **router** only knows about HTTP and schemas. The **service layer** owns business rules (“summaries must be under 120 words”, “only paying tenants get the large model”). The **LLM adapter** is the single place that talks to a provider — swap OpenAI for a local model by changing one class. **Settings** are injected, never imported as globals, so tests can override them. The **error mapper** turns provider timeouts into a 504 and bad input into a 422, instead of a 500 stack trace.

        Why this shape? Because the things that change most often in AI products — the provider, the model, the prompt — are isolated behind boundaries you can test.
      `,
      mermaid: `
        flowchart LR
          C[Client] -->|POST /v1/summarise| R[FastAPI router<br/>Pydantic models]
          R --> S[Service layer<br/>business rules]
          S --> A[LLM adapter]
          A -->|httpx + timeout| P[(LLM provider)]
          CFG[Settings from env] -. injected .-> R
          A -- on failure --> E[Error mapper<br/>422 / 502 / 504]
          P -.-> L[Logs + metrics]
      `,
      imagePrompt: `
        A clean, modern technical architecture illustration on a white background, isometric flat style, for a software engineering course. Left to right: a laptop labelled "Client", a violet API gateway block labelled "FastAPI router — Pydantic models", a violet block "Service layer", a violet plug-shaped block "LLM adapter", and an amber glowing cloud labelled "LLM provider". Below: a grey gear labelled "Settings (env)" with a dotted arrow into the router, and a red shield labelled "Error mapper 422/504". Thin dark-slate arrows with small labels, soft shadows, rounded corners, brand colours teal (#0e7490), violet (#7c3aed), amber (#d97706). No people, no logos, crisp sans-serif labels, 16:9.
      `,
      code: [
        {
          title: "app/settings.py",
          intro: "Start with configuration. **pydantic-settings** reads environment variables, validates their types at startup and fails fast if a secret is missing — far better than a KeyError at 2 a.m.",
          body: `
            from functools import lru_cache
            from pydantic import Field, SecretStr
            from pydantic_settings import BaseSettings, SettingsConfigDict


            class Settings(BaseSettings):
                # Read from environment variables (or a local .env file in development).
                model_config = SettingsConfigDict(env_file=".env", env_prefix="APP_", extra="ignore")

                llm_base_url: str = "https://api.openai.com/v1"   # any OpenAI-compatible endpoint
                llm_api_key: SecretStr                             # required: startup fails without it
                llm_model: str = "gpt-4o-mini"
                llm_timeout_s: float = Field(30.0, gt=0, le=120)
                max_input_chars: int = 20_000                      # protects cost and latency


            @lru_cache
            def get_settings() -> Settings:
                # Cached so we parse the environment once per process.
                return Settings()
          `,
        },
        {
          title: "app/schemas.py",
          intro: "The **contract**. These models are your API documentation, your input validation and your test fixtures — in one place. extra=\"forbid\" rejects unknown fields so typos never pass silently.",
          body: `
            from typing import Literal
            from pydantic import BaseModel, ConfigDict, Field


            class SummariseRequest(BaseModel):
                model_config = ConfigDict(extra="forbid")

                text: str = Field(min_length=20, description="The document to summarise")
                audience: Literal["executive", "engineer", "student"] = "engineer"
                max_words: int = Field(120, ge=30, le=400)


            class SummariseResponse(BaseModel):
                summary: str
                word_count: int
                model: str
                latency_ms: int
          `,
        },
        {
          title: "app/llm.py",
          intro: "The **adapter**. It speaks the OpenAI-compatible Chat Completions format, which OpenAI, Groq, Together, OpenRouter, vLLM and Ollama all accept. One shared async client reuses connections; every call has a timeout.",
          body: `
            import time
            import httpx
            from app.settings import Settings


            class LLMError(Exception):
                """Raised for provider failures the API layer should translate into 5xx responses."""


            class LLMClient:
                def __init__(self, settings: Settings, http: httpx.AsyncClient):
                    self.s = settings
                    self.http = http  # shared client = connection pooling (saves ~100 ms per call)

                async def chat(self, messages: list[dict], *, temperature: float = 0.2, json_mode: bool = False) -> tuple[str, dict]:
                    payload = {"model": self.s.llm_model, "messages": messages, "temperature": temperature}
                    if json_mode:
                        payload["response_format"] = {"type": "json_object"}
                    started = time.perf_counter()
                    try:
                        r = await self.http.post(
                            f"{self.s.llm_base_url}/chat/completions",
                            json=payload,
                            headers={"Authorization": f"Bearer {self.s.llm_api_key.get_secret_value()}"},
                            timeout=self.s.llm_timeout_s,
                        )
                    except httpx.TimeoutException as e:
                        raise LLMError("timeout") from e
                    if r.status_code >= 400:
                        # Never log the full prompt here: it may contain user data.
                        raise LLMError(f"provider returned {r.status_code}")
                    data = r.json()
                    usage = data.get("usage", {}) | {"latency_ms": int((time.perf_counter() - started) * 1000)}
                    return data["choices"][0]["message"]["content"], usage
          `,
        },
        {
          title: "app/main.py",
          intro: "The **router and wiring**. The lifespan hook creates and closes the HTTP client once; dependencies make every piece swappable in tests.",
          body: `
            from contextlib import asynccontextmanager
            import httpx
            from fastapi import Depends, FastAPI, HTTPException, Request
            from app.llm import LLMClient, LLMError
            from app.schemas import SummariseRequest, SummariseResponse
            from app.settings import Settings, get_settings


            @asynccontextmanager
            async def lifespan(app: FastAPI):
                app.state.http = httpx.AsyncClient(limits=httpx.Limits(max_connections=50))
                yield
                await app.state.http.aclose()   # graceful shutdown, no leaked sockets


            app = FastAPI(title="Summariser", version="1.0.0", lifespan=lifespan)


            def get_llm(request: Request, settings: Settings = Depends(get_settings)) -> LLMClient:
                return LLMClient(settings, request.app.state.http)


            @app.post("/v1/summarise", response_model=SummariseResponse)
            async def summarise(body: SummariseRequest, llm: LLMClient = Depends(get_llm), settings: Settings = Depends(get_settings)):
                if len(body.text) > settings.max_input_chars:
                    raise HTTPException(413, "Text too long for this endpoint")   # cost guard
                messages = [
                    {"role": "system", "content": f"Summarise for a {body.audience}. At most {body.max_words} words. No preamble."},
                    {"role": "user", "content": body.text},
                ]
                try:
                    summary, usage = await llm.chat(messages)
                except LLMError as e:
                    status = 504 if str(e) == "timeout" else 502
                    raise HTTPException(status, "The AI provider is unavailable. Please retry.") from e
                return SummariseResponse(summary=summary.strip(), word_count=len(summary.split()), model=settings.llm_model, latency_ms=usage["latency_ms"])


            @app.get("/healthz")
            async def health():
                return {"ok": True}   # used by Docker / Kubernetes health checks (Module 5)
          `,
        },
      ],
      takeaways: [
        "Validate at the edge with Pydantic; reject unknown fields (extra=\"forbid\") so bad input fails with a 422, not a 500.",
        "Keep the provider behind an adapter — you will change models more often than you think.",
        "One shared httpx.AsyncClient per process: connection reuse cuts latency and avoids socket exhaustion.",
        "Map failures deliberately: timeouts → 504, provider errors → 502, oversized input → 413.",
        "Never log raw prompts or keys; log request ids, model, latency and token counts instead.",
      ],
      prompts: [
        { title: "Coding assistant: scaffold a typed AI endpoint", body: `
          You are a senior Python backend engineer. Create a FastAPI service with this structure: app/settings.py (pydantic-settings, env prefix APP_), app/schemas.py (Pydantic v2 request/response models with extra="forbid"), app/llm.py (async httpx client for an OpenAI-compatible /chat/completions endpoint with a configurable timeout), app/main.py (lifespan-managed shared AsyncClient, dependency injection, error mapping: timeout→504, provider error→502). Endpoint: POST /v1/{TASK}. Request fields: {FIELDS}. Write type hints everywhere, no global mutable state, and a pytest test that overrides the LLM dependency with a fake.
        ` },
        { title: "System prompt: deterministic summariser", body: `
          You are a precise summarisation engine for {AUDIENCE} readers.
          Rules:
          - Use at most {MAX_WORDS} words.
          - Keep every number, date and named entity exactly as written.
          - Do not add facts that are not in the input.
          - No preamble such as "Here is a summary".
          - If the input is not a document (for example, it is a question), reply exactly: NOT_A_DOCUMENT
        ` },
        { title: "Code review prompt: production readiness", body: `
          Review this FastAPI + LLM service as a principal engineer preparing it for production. List concrete issues under: (1) input validation, (2) timeouts and retries, (3) secrets handling, (4) error mapping and status codes, (5) logging and PII, (6) cost controls, (7) testability. For each issue give the file, the risk in one sentence and a minimal code fix. Code: {PASTE_CODE}
        ` },
      ],
      useCase: { title: "SaaS: meeting-notes summariser for a B2B CRM", body: `
        A CRM startup wants a “Summarise call” button. Sales reps paste transcripts of up to 20,000 characters and pick an audience (manager or engineer). The summary is stored on the deal record, so the API must be typed, fast and must never crash the CRM when the AI provider has an outage.
      ` },
      challenge: { title: "Mini-challenge: ship the summariser API", body: `
        Build the service above and extend it.

        **Acceptance criteria**
        - POST /v1/summarise returns a SummariseResponse; an unknown field in the request returns **422**.
        - Text longer than APP_MAX_INPUT_CHARS returns **413** without calling the LLM.
        - A pytest test overrides get_llm with a fake client and passes **without network access**.
        - Simulate a provider timeout (fake client raises LLMError("timeout")) and assert the API returns **504**.
        - The API key appears nowhere in logs or in the repository (use .env and .gitignore).
      ` },
      quiz: { question: "Why put the LLM call behind an adapter class?", options: ["So the provider or model can change without touching business logic, and tests can use a fake", "Because FastAPI requires it", "It makes the model more accurate", "To avoid using async"], explanation: "Adapters isolate the most volatile dependency in an AI system and make it trivially mockable." },
    }),

    shipLesson("sa-l2", "Strict JSON outputs: schemas, validation and repair loops", 25, {
      intro: `
        Your downstream code expects JSON. The model returns “Sure! Here is the JSON you asked for:” followed by almost-JSON with a trailing comma. In production that is a crashed worker and an angry on-call engineer.

        This lesson makes structured output **boring and reliable**: one schema, one validator, one bounded repair loop, and a clear failure path.
      `,
      myth: `
        “I asked nicely for JSON, so I’ll json.loads() the response and hope.” When it fails, wrap it in try/except and return an empty dict — silently corrupting the database.
      `,
      reality: `
        Teams define a **Pydantic schema** first and generate the prompt from it. They ask for JSON mode (or the provider’s strict structured-output feature), set temperature to 0, validate every response, and on failure send the **exact validation errors** back to the model for at most one or two repairs. If it still fails, the item goes to a review queue with a 422 — never to the database.
      `,
      diagram: { file: "m1-l2", alt: "Strict JSON pipeline: prompt builder, LLM in JSON mode, Pydantic validation, typed object on success, repair prompt loop on failure, fallback to review queue", caption: "Generate → validate → repair, with a hard limit on retries." },
      architecture: `
        The schema is the **single source of truth**: it produces the JSON Schema you put in the prompt and it validates the response. Validation is not just “is it JSON” — it is types, enums, ranges and cross-field rules (line items must add up to the total). The repair loop is bounded because each retry costs tokens and latency; after two failures the problem is usually the input, not the model.
      `,
      mermaid: `
        flowchart LR
          R[Request] --> PB[Prompt builder<br/>schema + examples]
          PB --> L[LLM<br/>JSON mode, temp 0]
          L -->|raw text| V{Pydantic v2<br/>valid?}
          V -- yes --> OK[Typed object]
          V -- no --> RP[Repair prompt<br/>with exact errors]
          RP -->|attempt < 3| L
          RP -->|attempt = 3| F[422 + review queue]
      `,
      imagePrompt: `
        Modern flat technical diagram, white background, 16:9. A document icon flows into a violet "Prompt builder" card showing a small JSON schema, then into an amber AI chip labelled "LLM — JSON mode". An arrow leads to a red shield labelled "Pydantic validator". A green check path goes to a clean card "Typed Invoice object"; a red cross path loops back through an orange wrench card "Repair prompt (validation errors)" with a small counter badge "max 2". A final dashed path leads to a pink "Human review" inbox. Teal and violet accents, rounded corners, crisp labels, no logos.
      `,
      code: [
        {
          title: "app/invoice_schema.py",
          intro: "A realistic schema with cross-field validation. **model_validator** checks that the line items add up — the kind of business rule a regex can’t catch.",
          body: `
            from datetime import date
            from decimal import Decimal
            from typing import Literal
            from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator


            class LineItem(BaseModel):
                model_config = ConfigDict(extra="forbid")
                description: str = Field(min_length=1)
                quantity: Decimal = Field(gt=0)
                unit_price: Decimal = Field(ge=0)


            class Invoice(BaseModel):
                model_config = ConfigDict(extra="forbid")
                invoice_number: str
                invoice_date: date
                currency: Literal["INR", "USD", "EUR"]
                vendor_gstin: str | None = Field(default=None, description="15-character GSTIN if present")
                line_items: list[LineItem] = Field(min_length=1)
                total: Decimal = Field(ge=0)

                @field_validator("vendor_gstin")
                @classmethod
                def gstin_shape(cls, v: str | None) -> str | None:
                    if v is not None and len(v) != 15:
                        raise ValueError("GSTIN must be exactly 15 characters")
                    return v

                @model_validator(mode="after")
                def totals_match(self) -> "Invoice":
                    computed = sum(i.quantity * i.unit_price for i in self.line_items)
                    if abs(computed - self.total) > Decimal("1.00"):   # allow rounding differences
                        raise ValueError(f"line items sum to {computed}, but total is {self.total}")
                    return self
          `,
        },
        {
          title: "app/structured.py",
          intro: "The generic **extract-with-repair** helper. It works for any Pydantic model, so every extraction feature in your product gets the same guarantees.",
          body: `
            import json
            from typing import TypeVar
            from pydantic import BaseModel, ValidationError
            from app.llm import LLMClient

            T = TypeVar("T", bound=BaseModel)
            MAX_REPAIRS = 2


            class ExtractionFailed(Exception):
                def __init__(self, errors: str):
                    super().__init__("structured output failed validation")
                    self.errors = errors


            async def extract(llm: LLMClient, model: type[T], text: str, task: str) -> T:
                schema = json.dumps(model.model_json_schema(), indent=2)
                messages = [
                    {"role": "system", "content": (
                        f"{task}\\nReturn ONLY a JSON object that matches this JSON Schema. "
                        f"Use null for missing optional fields. Never invent values.\\n{schema}"
                    )},
                    {"role": "user", "content": text},
                ]
                last_errors = ""
                for attempt in range(MAX_REPAIRS + 1):
                    raw, _usage = await llm.chat(messages, temperature=0, json_mode=True)
                    try:
                        return model.model_validate_json(raw)          # parses AND validates in one step
                    except ValidationError as e:
                        last_errors = e.json(include_url=False)        # machine-readable, compact
                        # Feed the exact errors back. Cheaper than re-sending a longer prompt each time.
                        messages += [
                            {"role": "assistant", "content": raw},
                            {"role": "user", "content": f"Your JSON failed validation:\\n{last_errors}\\nReturn the corrected JSON only."},
                        ]
                raise ExtractionFailed(last_errors)
          `,
        },
        {
          title: "app/routes_invoices.py",
          intro: "Routers should not import from app.main (main imports the routers, so that would be circular). Move get_llm from Lesson 1 into **app/deps.py** and import it from there.",
          body: `
            from fastapi import APIRouter, Depends, HTTPException
            from app.invoice_schema import Invoice
            from app.llm import LLMClient
            from app.deps import get_llm   # get_llm moved out of main.py to avoid a circular import
            from app.structured import ExtractionFailed, extract

            router = APIRouter()


            @router.post("/v1/invoices/extract", response_model=Invoice)
            async def extract_invoice(payload: dict, llm: LLMClient = Depends(get_llm)):
                text = str(payload.get("text", ""))[:20_000]
                try:
                    return await extract(llm, Invoice, text, "Extract the invoice fields from the document.")
                except ExtractionFailed as e:
                    # 422 tells the caller the input could not be turned into a valid invoice.
                    # In production, also enqueue the document for human review here.
                    raise HTTPException(422, {"message": "Could not extract a valid invoice", "errors": e.errors})
          `,
        },
      ],
      takeaways: [
        "Generate the prompt’s schema from the same Pydantic model that validates the output.",
        "Use JSON mode or your provider’s strict structured outputs, and temperature 0 for extraction.",
        "Validate business rules (totals, formats), not just JSON syntax.",
        "Repair with the exact validation errors, at most 1–2 times; each retry costs tokens and latency.",
        "Never write unvalidated model output to a database — fail with 422 and route to review.",
      ],
      prompts: [
        { title: "System prompt: schema-locked extractor", body: `
          You are a data extraction engine. You output JSON only — no markdown, no comments, no prose.
          Follow this JSON Schema exactly: {JSON_SCHEMA}
          Rules:
          - If a required value is truly absent from the text, use the best literal match from the text; never invent numbers.
          - Use null for missing optional fields.
          - Dates in ISO format YYYY-MM-DD. Money as plain decimal numbers without currency symbols.
          - Copy identifiers (invoice numbers, GSTIN) character for character.
        ` },
        { title: "Repair prompt template", body: `
          The JSON you returned did not pass validation. Here are the errors, as a list of {location, message}:
          {VALIDATION_ERRORS}
          Fix only what the errors describe. Keep every other value exactly the same. Return the full corrected JSON object only.
        ` },
        { title: "Coding assistant: generate a schema + property tests", body: `
          Write a Pydantic v2 model for {DOMAIN_OBJECT} with these fields: {FIELDS}. Add field_validators for formats and a model_validator for cross-field rules: {RULES}. Then write pytest tests using hypothesis that generate valid and invalid payloads and assert validation behaves correctly. Use extra="forbid" and Decimal for money.
        ` },
      ],
      useCase: { title: "FinTech: accounts-payable invoice extraction", body: `
        A mid-size distributor receives 3,000 supplier invoices a month as PDFs. Clerks retype them into the ERP. An extraction service that returns **validated** Invoice objects — and routes the rest to a clerk with the exact reason — cuts manual entry by 70% without ever posting a wrong total.
      ` },
      challenge: { title: "Mini-challenge: bullet-proof extraction", body: `
        Build /v1/invoices/extract with the helper above.

        **Acceptance criteria**
        - 10 sample invoices (write them yourself; include 2 with mismatched totals and 1 with a 14-character GSTIN).
        - Valid invoices return 200 with a typed Invoice; the 3 broken ones return **422** with readable errors.
        - Log how many repair attempts each request needed; the average should be below 0.5.
        - A unit test fakes an LLM that returns invalid JSON first and valid JSON second, and asserts exactly **one** repair happened.
      ` },
      quiz: { question: "The model returns JSON that parses but the line items don’t add up to the total. What should happen?", options: ["Validation fails; send the specific error back for a bounded repair, then 422 + review if it still fails", "Accept it — the JSON is valid", "Silently fix the total in code", "Retry forever until it matches"], explanation: "Business-rule validation is part of the contract; repairs are bounded and failures are explicit." },
    }),

    shipLesson("sa-l3", "Async calls, retries, timeouts and back-pressure", 25, {
      intro: `
        LLM providers are slow (seconds, not milliseconds), rate-limited and occasionally down. A synchronous loop that processes 500 documents one by one takes an hour; a naive asyncio.gather of 500 calls gets you rate-limited in four seconds.

        This lesson is about calling unreliable, expensive dependencies **politely and resiliently**.
      `,
      myth: `
        “Make it async and gather everything — faster!” Then: 429 Too Many Requests, retry immediately in a tight loop, get banned harder, and the whole batch fails because one call timed out.
      `,
      reality: `
        Production clients **bound concurrency** with a semaphore, set a **timeout** on every call, retry **only retryable errors** (429, 5xx, timeouts) with **exponential backoff and jitter**, respect Retry-After, and stop hammering a provider that is clearly down (**circuit breaker**), routing to a fallback model instead. Failures are per-item, never all-or-nothing.
      `,
      diagram: { file: "m1-l3", alt: "Async request flow with a semaphore, async client with timeout, primary model, retry policy loop, circuit breaker and fallback model", caption: "Bounded concurrency, selective retries and a circuit breaker with a fallback route." },
      architecture: `
        The **semaphore** is back-pressure: it caps in-flight calls so you stay under the provider’s rate limit and your own memory budget. The **retry policy** distinguishes transient errors (retry) from permanent ones (400 bad request — never retry). **Jitter** spreads retries out so thousands of clients don’t retry at the same instant. The **circuit breaker** counts recent failures; once open, it fails fast for a cool-down period and sends traffic to a fallback, protecting both your latency and the provider.
      `,
      mermaid: `
        sequenceDiagram
          participant H as Handler
          participant S as Semaphore (8)
          participant C as Async client
          participant P as Primary model
          participant F as Fallback model
          H->>S: acquire
          S->>C: call with 30 s timeout
          C->>P: POST /chat/completions
          P-->>C: 429 Too Many Requests
          C->>C: wait 1–2 s (exp. backoff + jitter)
          C->>P: retry
          P-->>C: 200 OK
          C-->>H: result
          Note over C,F: after 5 consecutive failures the circuit opens → route to fallback
      `,
      imagePrompt: `
        Technical illustration, white background, flat modern style, 16:9. A violet "FastAPI handler" block sends arrows through a cyan turnstile labelled "Semaphore — 8 in flight" into a violet "Async client (30 s timeout)". The client points to an amber cloud "Primary LLM" which emits a red "429" badge. A curved orange arrow labelled "exponential backoff + jitter" loops back to the client. To the right, a red circuit-breaker switch icon labelled "Circuit breaker" redirects a dashed arrow to a second amber cloud "Fallback model". Small clock icons on arrows indicate timeouts. Teal/violet/amber palette, rounded shapes, crisp labels.
      `,
      code: [
        {
          title: "app/resilience.py",
          intro: "Retries with **tenacity**, a tiny circuit breaker and bounded batch processing. Note what is *not* retried: 400-level client errors (except 408 and 429) mean your request is wrong — retrying only wastes money.",
          body: `
            import asyncio
            import time
            import httpx
            from tenacity import retry, retry_if_exception, stop_after_attempt, wait_random_exponential

            RETRYABLE_STATUS = {408, 409, 429, 500, 502, 503, 504}


            class ProviderError(Exception):
                def __init__(self, status: int):
                    super().__init__(f"provider error {status}")
                    self.status = status


            def _is_retryable(exc: BaseException) -> bool:
                if isinstance(exc, (httpx.TimeoutException, httpx.ConnectError)):
                    return True
                return isinstance(exc, ProviderError) and exc.status in RETRYABLE_STATUS


            class CircuitBreaker:
                """Opens after N consecutive failures; half-opens after a cool-down."""

                def __init__(self, threshold: int = 5, cooldown_s: float = 30.0):
                    self.threshold, self.cooldown_s = threshold, cooldown_s
                    self.failures, self.opened_at = 0, 0.0

                def allow(self) -> bool:
                    if self.failures < self.threshold:
                        return True
                    return time.monotonic() - self.opened_at > self.cooldown_s   # half-open: let one try through

                def record(self, ok: bool) -> None:
                    if ok:
                        self.failures = 0
                    else:
                        self.failures += 1
                        if self.failures == self.threshold:
                            self.opened_at = time.monotonic()


            class ResilientLLM:
                def __init__(self, http: httpx.AsyncClient, primary: dict, fallback: dict, max_concurrency: int = 8):
                    self.http, self.primary, self.fallback = http, primary, fallback
                    self.sem = asyncio.Semaphore(max_concurrency)   # back-pressure
                    self.breaker = CircuitBreaker()

                @retry(retry=retry_if_exception(_is_retryable), wait=wait_random_exponential(multiplier=0.5, max=20), stop=stop_after_attempt(4), reraise=True)
                async def _call(self, target: dict, messages: list[dict]) -> str:
                    r = await self.http.post(
                        f"{target['base_url']}/chat/completions",
                        json={"model": target["model"], "messages": messages, "temperature": 0.2},
                        headers={"Authorization": f"Bearer {target['api_key']}"},
                        timeout=httpx.Timeout(30.0, connect=5.0),   # connect fast, allow slow generation
                    )
                    if r.status_code >= 400:
                        raise ProviderError(r.status_code)
                    return r.json()["choices"][0]["message"]["content"]

                async def complete(self, messages: list[dict]) -> str:
                    async with self.sem:
                        if self.breaker.allow():
                            try:
                                out = await self._call(self.primary, messages)
                                self.breaker.record(True)
                                return out
                            except Exception:
                                self.breaker.record(False)
                        # Primary is unhealthy or failed after retries: degrade gracefully.
                        return await self._call(self.fallback, messages)
          `,
        },
        {
          title: "app/batch.py",
          intro: "Process a batch **without** letting one failure sink the rest. return_exceptions=True turns every item into a result or an error you can report.",
          body: `
            import asyncio
            from app.resilience import ResilientLLM


            async def summarise_all(llm: ResilientLLM, docs: list[str]) -> list[dict]:
                async def one(i: int, doc: str) -> dict:
                    text = await llm.complete([
                        {"role": "system", "content": "Summarise in 2 sentences."},
                        {"role": "user", "content": doc[:8000]},
                    ])
                    return {"index": i, "summary": text}

                results = await asyncio.gather(*(one(i, d) for i, d in enumerate(docs)), return_exceptions=True)
                report = []
                for i, r in enumerate(results):
                    report.append({"index": i, "error": type(r).__name__} if isinstance(r, Exception) else r)
                return report   # caller can retry just the failed indexes later
          `,
        },
      ],
      takeaways: [
        "Every network call needs a timeout; separate connect timeout (short) from read timeout (long).",
        "Retry only transient failures (timeouts, 408, 429, 5xx) with exponential backoff and jitter.",
        "Bound concurrency with a semaphore — it is your rate limiter and memory guard.",
        "A circuit breaker plus fallback model keeps the product working during provider incidents.",
        "Batches should report per-item failures instead of failing as a whole.",
      ],
      prompts: [
        { title: "Coding assistant: add resilience to an LLM client", body: `
          Refactor this async LLM client for production. Add: per-call httpx.Timeout (connect 5 s, read {READ_TIMEOUT} s); tenacity retries only for timeouts, connection errors and HTTP 408/429/5xx with wait_random_exponential(max=20) and stop_after_attempt(4); honour the Retry-After header when present; an asyncio.Semaphore limiting concurrency to {N}; a simple circuit breaker with fallback to {FALLBACK_MODEL}. Add pytest tests using respx to simulate 429, 503 and timeouts. Code: {PASTE_CODE}
        ` },
        { title: "Incident analysis prompt", body: `
          You are an SRE reviewing an LLM provider incident. Given these logs (timestamps, status codes, latencies, retry counts): {LOGS}
          1) Identify when the incident started and whether our retries amplified load.
          2) Estimate how many user requests failed and how many succeeded via fallback.
          3) Recommend concrete changes to timeouts, retry policy, concurrency limits and circuit-breaker thresholds, with reasoning.
        ` },
      ],
      useCase: { title: "E-commerce: nightly product-description rewriter", body: `
        An Indian marketplace rewrites 40,000 product descriptions every night for SEO. The provider allows 500 requests per minute and has occasional 5-minute outages. The job must finish before 6 a.m., stay within the rate limit, and resume only the failed items — not restart from zero.
      ` },
      challenge: { title: "Mini-challenge: chaos-test your client", body: `
        Build ResilientLLM and a fake provider (a small FastAPI app) that randomly returns 429 (20%), 503 (10%) or sleeps 40 s (5%).

        **Acceptance criteria**
        - Processing 200 documents completes with **≥ 98%** success and never more than 8 concurrent requests (log the peak).
        - 400 errors are **never** retried (assert with a counter).
        - When the fake provider is fully down for 60 s, the circuit opens and requests go to the fallback within **1 s** each.
        - The batch report lists failed indexes so a second run retries only those.
      ` },
      quiz: { question: "Which response should NOT be retried automatically?", options: ["400 Bad Request", "429 Too Many Requests", "503 Service Unavailable", "A read timeout"], explanation: "A 400 means the request itself is invalid; retrying only burns money. Fix the request instead." },
    }),
  ],
};
