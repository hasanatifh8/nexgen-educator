import type { Module } from "../../catalog";
import { shipLesson } from "./build";

export const M6: Module = {
  id: "sa-m6",
  title: "Module 6 · Capstone Blueprints & System Design Interviews",
  lessons: [
    shipLesson("sa-l16", "Capstone 1 · FinTech: GST invoice auditor", 35, {
      intro: `
        Time to combine everything. Our first blueprint is a system Indian finance teams genuinely need: an **invoice auditor** that reads vendor invoices (PDF or photo), extracts structured data, checks it against GST rules and purchase orders, and flags problems for a human — with a full audit trail.

        This capstone uses Module 1 (structured extraction), Module 3 (workflow with human review), Module 4 (evals and tracing) and Module 5 (async batch, cost control).
      `,
      myth: `
        “Upload the invoice to a chatbot and ask ‘is this correct?’.” You get a confident paragraph, no structured data, no reason codes, nothing an auditor can sign off.
      `,
      reality: `
        Finance systems need **deterministic rules wherever possible** and AI only where it adds value — reading messy documents. The LLM extracts; **code** validates GSTIN format, tax maths, PO match and duplicates; results carry reason codes; anything uncertain goes to a reviewer queue; every decision is logged immutably.
      `,
      diagram: { file: "m6-l1", alt: "Invoice auditor architecture: upload, OCR, structured extraction, rule engine with GST and PO checks, risk scoring, reviewer queue and ERP sync with an audit log", caption: "AI reads the invoice; rules decide; humans approve exceptions." },
      architecture: `
        The pipeline is **asynchronous**: upload returns a job id immediately; a worker runs OCR → extraction → rules → scoring. Low-risk invoices auto-post to the ERP; others enter a reviewer queue with highlighted issues. Each step writes to an append-only audit log. Evals use a labelled set of 200 real (anonymised) invoices.
      `,
      mermaid: `
        flowchart LR
          U[Upload PDF/photo] --> Q[(Job queue)]
          Q --> O[OCR / text layer]
          O --> X[LLM extraction<br/>Invoice schema]
          X --> R[Rule engine<br/>GSTIN · tax maths · PO match · duplicate]
          R --> S{Risk score}
          S -- low --> ERP[Post to ERP]
          S -- medium/high --> H[[Reviewer queue]]
          H --> ERP
          X & R & H --> A[(Append-only audit log)]
      `,
      imagePrompt: `
        Professional fintech architecture illustration, white background, 16:9, flat style. Left: a crumpled paper invoice and a phone photo of a receipt entering a queue. Then a scanning beam "OCR", an amber AI chip "Structured extraction → JSON", and a violet rulebook "GST rules · PO match · duplicates" with check marks and one red warning. A dial "risk score" splits into a green arrow to a ledger icon "ERP" and an orange arrow to a reviewer at a desk "exception queue". At the bottom a long chain-link strip "append-only audit log". Teal/violet/amber palette, clean labels, ₹ symbols.
      `,
      code: [
        {
          title: "auditor/rules.py",
          intro: "The rule engine is plain Python — testable, explainable and exactly what auditors want. GSTInvoice extends the Invoice model from Module 1, Lesson 2 with the tax split.",
          body: `
            from dataclasses import dataclass, field
            from decimal import Decimal
            from pydantic import Field
            from app.invoice_schema import Invoice

            STATE_CODES = {"27": "Maharashtra", "29": "Karnataka", "07": "Delhi", "33": "Tamil Nadu"}   # extend as needed


            class GSTInvoice(Invoice):
                cgst: Decimal = Field(default=Decimal(0), ge=0)
                sgst: Decimal = Field(default=Decimal(0), ge=0)
                igst: Decimal = Field(default=Decimal(0), ge=0)


            @dataclass
            class Finding:
                code: str
                severity: str       # "info" | "warn" | "block"
                message: str


            @dataclass
            class AuditResult:
                findings: list[Finding] = field(default_factory=list)

                @property
                def risk(self) -> str:
                    sev = {f.severity for f in self.findings}
                    return "high" if "block" in sev else "medium" if "warn" in sev else "low"


            def audit(inv: GSTInvoice, po: dict | None, seen_numbers: set[str], buyer_state: str) -> AuditResult:
                r = AuditResult()
                if po is None:
                    r.findings.append(Finding("NO_PO", "block", "No matching purchase order"))
                elif abs(Decimal(str(po["amount"])) - inv.total) > 1:
                    r.findings.append(Finding("PO_MISMATCH", "warn", f"PO ₹{po['amount']:,} vs invoice ₹{inv.total:,}"))
                if not inv.vendor_gstin:
                    r.findings.append(Finding("NO_GSTIN", "block", "Vendor GSTIN missing — input tax credit at risk"))
                    return r
                if f"{inv.vendor_gstin}|{inv.invoice_number}" in seen_numbers:
                    r.findings.append(Finding("DUPLICATE", "block", "Invoice number already processed for this vendor"))
                vendor_state = inv.vendor_gstin[:2]
                if vendor_state not in STATE_CODES:
                    r.findings.append(Finding("UNKNOWN_STATE", "warn", f"GSTIN state code {vendor_state} not recognised"))
                # Intra-state supply → CGST+SGST; inter-state → IGST. Wrong type is a common, costly error.
                intra = vendor_state == buyer_state
                if intra and inv.igst > 0:
                    r.findings.append(Finding("WRONG_TAX_TYPE", "block", "IGST charged on an intra-state supply"))
                if not intra and (inv.cgst > 0 or inv.sgst > 0):
                    r.findings.append(Finding("WRONG_TAX_TYPE", "block", "CGST/SGST charged on an inter-state supply"))
                return r
          `,
        },
        {
          title: "auditor/worker.py",
          intro: "The worker ties stages together and records each one. Notice every stage is traced (Module 4) and the expensive LLM step runs under a semaphore (Module 1).",
          body: `
            import json
            import time
            from app.structured import extract, ExtractionFailed
            from app.telemetry import tracer
            from auditor.rules import GSTInvoice, audit

            TASK = "Extract the invoice. Amounts in INR as numbers. Dates as YYYY-MM-DD. Use null for missing optional fields."


            async def process(job: dict, llm, repo, audit_log) -> dict:
                with tracer.start_as_current_span("invoice.process") as span:
                    span.set_attribute("job.id", job["id"])
                    text = await repo.ocr_text(job["file_id"])
                    try:
                        inv = await extract(llm, GSTInvoice, text, TASK)
                    except ExtractionFailed as e:
                        await audit_log.append(job["id"], "extraction_failed", {"errors": str(e)[:500]})
                        return {"status": "needs_review", "reason": "unreadable"}
                    po = await repo.find_po(inv.vendor_gstin, inv.total)
                    seen = await repo.seen_invoice_keys(inv.vendor_gstin)
                    result = audit(inv, po, seen, buyer_state=job["buyer_state"])
                    span.set_attribute("invoice.risk", result.risk)
                    await audit_log.append(job["id"], "audited", {
                        "invoice": json.loads(inv.model_dump_json()),
                        "findings": [f.__dict__ for f in result.findings],
                        "risk": result.risk,
                        "at": time.time(),
                    })
                    if result.risk == "low":
                        await repo.post_to_erp(inv)
                        return {"status": "posted"}
                    await repo.enqueue_review(job["id"], result.findings)
                    return {"status": "needs_review", "risk": result.risk}
          `,
        },
      ],
      takeaways: [
        "Use AI to read messy inputs; use deterministic rules to make financial decisions.",
        "Every finding gets a code, severity and message so humans and dashboards can act on it.",
        "Asynchronous jobs keep uploads fast and make retries safe.",
        "An append-only audit log is a feature finance teams will pay for.",
        "Evaluate extraction field by field on real, anonymised invoices.",
      ],
      prompts: [
        { title: "Architect prompt: design review for the auditor", body: `
          Act as a principal engineer reviewing this design for an AI invoice auditor used by Indian mid-size companies: {DESIGN_DOC}
          Evaluate: data flow, failure modes at each stage, where AI is used vs. rules, GST-specific edge cases (credit notes, reverse charge, composition dealers), security of financial data, auditability, scaling to 50,000 invoices/day, and cost per invoice. List risks by severity with mitigations.
        ` },
        { title: "Test-data prompt: tricky invoices", body: `
          Generate 12 synthetic Indian GST invoice texts for testing an extraction pipeline. Include: a credit note, an inter-state invoice wrongly charging CGST/SGST, a handwritten-style OCR error ("O" for "0" in GSTIN), missing PO reference, two line items with different GST rates, rounding off at the end, and a duplicate invoice number. For each, give the expected JSON and the expected audit finding codes.
        ` },
      ],
      useCase: { title: "Who buys this: accounts-payable teams and CA firms", body: `
        A CA firm processes invoices for 120 SME clients. The auditor cuts manual checking from ~6 minutes to ~45 seconds per invoice, catches wrong tax types before filing, and the audit log answers “who approved this and why?” in seconds.
      ` },
      challenge: { title: "Capstone deliverable", body: `
        Build the auditor end to end.

        **Acceptance criteria**
        - Upload endpoint returns a job id in < 300 ms; a worker processes jobs asynchronously.
        - 30 test invoices (use the prompt above): field-level extraction accuracy ≥ 90%; all WRONG_TAX_TYPE and DUPLICATE cases caught.
        - Reviewer UI (even a simple HTML page) lists medium/high-risk invoices with findings and an approve button.
        - Traces show each stage; cost per invoice is reported.
        - README with architecture diagram, eval results and known limitations.
      ` },
      quiz: { question: "In the auditor, who decides whether an invoice charges the wrong tax type?", options: ["Deterministic rules comparing GSTIN state codes and tax fields", "The LLM, by reading the invoice", "The reviewer, always manually", "The OCR engine"], explanation: "Rules are exact, testable and explainable — the LLM only extracts the fields." },
    }),

    shipLesson("sa-l17", "Capstone 2 · HealthTech: clinic triage & decision support", 32, {
      intro: `
        Our second blueprint works in a high-stakes domain: a **patient-intake assistant** for clinics. Patients describe symptoms in Hindi, English or Hinglish; the system structures the intake, flags red-flag symptoms for immediate attention, and drafts a summary for the doctor.

        It **does not diagnose** — and the architecture makes that boundary impossible to cross.
      `,
      myth: `
        “Build a medical chatbot that tells patients what disease they have.” It’s unsafe, legally risky, and doctors will never trust it.
      `,
      reality: `
        Healthcare AI that ships is **decision support**: it saves clinicians time while they stay in control. Red-flag detection is **rule-based and conservative** (false alarms are acceptable, misses are not), outputs are grounded in approved clinical protocols, PII is protected, every summary is reviewed, and the system is evaluated with clinicians before go-live.
      `,
      diagram: { file: "m6-l2", alt: "Clinic triage architecture: patient intake in multiple languages, PII protection, structured symptom extraction, red-flag rules, protocol retrieval, doctor-facing summary and clinician review", caption: "The assistant structures and summarises; red-flag rules escalate; doctors decide." },
      architecture: `
        Two paths run in parallel: a **safety path** (keyword and rule-based red-flag detection on the raw text, which can trigger an immediate alert) and an **assist path** (LLM extraction into a structured intake, RAG over the clinic’s approved protocols, and a draft summary). The safety path never waits for the LLM. Data is stored encrypted, with access logs and minimal retention.
      `,
      mermaid: `
        flowchart TD
          P[Patient intake<br/>Hindi · English · Hinglish] --> G[PII vault + consent]
          G --> RF[Red-flag rules<br/>chest pain · breathlessness · stroke signs]
          G --> X[LLM: structured intake<br/>symptoms · duration · meds]
          RF -- match --> AL[[Immediate alert to staff]]
          X --> K[RAG: clinic protocols]
          K --> S[Doctor summary draft<br/>with sources]
          S --> D[[Clinician review]]
      `,
      imagePrompt: `
        Calm healthcare technology illustration, white background, 16:9, flat style, soft teal and violet palette. A patient on a phone typing "seene mein dard, saans phoolna" in a chat. Arrows to a lock vault "PII + consent". Two parallel lanes: a red lane with a siren icon "Red-flag rules → immediate alert to staff", and a teal lane with an AI chip "structured intake", a book icon "clinic protocols", and a clipboard "doctor summary draft". At the end, a doctor reviewing a tablet with a check mark "clinician decides". No real logos, clean labels.
      `,
      code: [
        {
          title: "triage/red_flags.py",
          intro: "The safety path is deliberately **simple and over-sensitive**. Patterns cover English and common Hinglish phrasing. It runs on raw text before any LLM call — and can’t be talked out of firing.",
          body: `
            import re
            from dataclasses import dataclass

            RED_FLAGS = {
                "CHEST_PAIN": [r"chest (pain|tightness|pressure)", r"seene? (me|mein) dard", r"chhati (me|mein) dard"],
                "BREATHING": [r"(can'?t|cannot|difficulty) breath", r"saans (nahi|phool|lene me)", r"breathless"],
                "STROKE": [r"face droop", r"slurred speech", r"(arm|haath) (weak|kamzor)", r"bol nahi pa"],
                "SEVERE_BLEEDING": [r"(heavy|severe) bleeding", r"khoon (bahut|ruk nahi)"],
                "SUICIDAL": [r"suicid", r"kill myself", r"jeena nahi chahta", r"marna chahta"],
            }


            @dataclass
            class RedFlag:
                code: str
                evidence: str


            def detect(text: str) -> list[RedFlag]:
                t = text.lower()
                hits = []
                for code, patterns in RED_FLAGS.items():
                    for p in patterns:
                        if m := re.search(p, t):
                            hits.append(RedFlag(code, m.group(0)))
                            break
                return hits
          `,
        },
        {
          title: "triage/intake.py",
          intro: "The assist path: structured intake with Pydantic, then a doctor-facing summary grounded in clinic protocols. The schema itself forbids a diagnosis field.",
          body: `
            from typing import Literal
            from pydantic import BaseModel, ConfigDict, Field
            from app.structured import extract
            from triage.red_flags import detect


            class Symptom(BaseModel):
                name: str
                duration_days: float | None = None
                severity: Literal["mild", "moderate", "severe", "unknown"] = "unknown"


            class Intake(BaseModel):
                model_config = ConfigDict(extra="forbid")   # no 'diagnosis' or 'treatment' fields can sneak in
                chief_complaint: str = Field(max_length=200)
                symptoms: list[Symptom]
                current_medications: list[str] = []
                allergies: list[str] = []
                language: Literal["en", "hi", "hinglish", "other"]


            TASK = (
                "Structure the patient's description for a doctor. Translate to English. Do NOT suggest diagnoses, "
                "causes or treatments. Use 'unknown' when severity or duration is not stated."
            )


            async def run_intake(llm, text: str, notify_staff) -> dict:
                flags = detect(text)                       # safety path first — no LLM dependency
                if flags:
                    await notify_staff([f.__dict__ for f in flags])
                intake = await extract(llm, Intake, text, TASK)
                return {"red_flags": [f.code for f in flags], "intake": intake.model_dump(), "status": "awaiting_clinician"}
          `,
        },
      ],
      takeaways: [
        "In healthcare, build decision support, not diagnosis — and enforce it in schemas and prompts.",
        "Run safety-critical detection with simple, conservative rules that don’t depend on the LLM.",
        "Optimise red-flag detection for recall: false alarms are acceptable, misses are not.",
        "Support the languages patients actually use, including code-mixed Hinglish.",
        "Protect health data: consent, encryption, access logs, minimal retention, clinician review.",
      ],
      prompts: [
        { title: "Safety review prompt: clinical AI risk analysis", body: `
          Act as a clinical-safety officer reviewing an AI intake assistant for outpatient clinics in India: {DESIGN}
          Identify hazards (missed red flags, hallucinated history, language errors, automation bias in doctors, privacy breaches), rate each by severity and likelihood, and propose controls. Note which controls must be deterministic and which need clinician evaluation before deployment.
        ` },
        { title: "Test-set prompt: multilingual symptom descriptions", body: `
          Write 30 short patient messages describing symptoms: 10 English, 10 Hindi in Devanagari, 10 Hinglish in Roman script. Include 8 with red-flag symptoms (chest pain, breathing difficulty, stroke signs, heavy bleeding, self-harm), phrased in varied, realistic ways. Return JSON with fields text, language, expected_red_flags.
        ` },
      ],
      useCase: { title: "Who buys this: multi-specialty clinic chains and telemedicine apps", body: `
        A clinic chain with 40 outlets sees long queues at reception. Patients fill the intake on their phone while waiting; doctors open a clean summary instead of starting from scratch, saving 3–4 minutes per consultation — and red-flag patients are moved up the queue immediately.
      ` },
      challenge: { title: "Capstone deliverable", body: `
        Build the intake assistant with both paths.

        **Acceptance criteria**
        - Red-flag recall = **100%** on your 8 red-flag test messages (use the prompt above); report false-positive rate on the rest.
        - Intake JSON validates for all 30 messages; no output contains a diagnosis (check with a judge prompt).
        - Staff alert fires before the LLM call returns (show timestamps).
        - A disclaimer and consent screen precede intake; data is deleted after a configurable retention period.
      ` },
      quiz: { question: "Why does red-flag detection run on rules before the LLM call?", options: ["Safety-critical alerts must be fast, predictable and independent of model behaviour", "Rules are more creative", "LLMs cannot read Hindi", "It reduces the image size"], explanation: "The safety path must work even if the LLM is slow, down or wrong." },
    }),

    shipLesson("sa-l18", "Capstone 3 · E-commerce: autonomous support agent", 32, {
      intro: `
        The third blueprint is the one every startup asks about: a **customer-support agent** that answers policy questions from documents, checks order status, processes small refunds on its own, and hands over to humans gracefully.

        It is the full stack: hybrid RAG (Module 2), tool calling and LangGraph (Module 3), guardrails and evals (Module 4), streaming, caching and routing (Module 5).
      `,
      myth: `
        “Plug a chatbot widget into the website and it will handle support.” It invents a 60-day return policy, refunds the wrong order, and customers can’t reach a human.
      `,
      reality: `
        Successful support agents are **narrow and measurable**: a defined set of intents, grounded policy answers with citations, tools with strict limits, a clear human-handoff path with context, and dashboards for resolution rate, CSAT, escalations and cost per conversation. They launch on a fraction of traffic and expand as metrics prove out.
      `,
      diagram: { file: "m6-l3", alt: "Support agent architecture: chat widget streaming to an API with guardrails, a LangGraph router choosing between policy RAG, order tools and human handoff, backed by caches, traces and evals", caption: "Route by intent; ground policy answers; limit actions; hand off with context." },
      architecture: `
        A **router node** classifies intent: policy question, order action, or human needed. Policy questions go to hybrid RAG with citations; order actions go to a tool sub-graph with the firewall and approval limits; sensitive or angry conversations go to a **handoff node** that creates a ticket with a summary. Guardrails wrap the whole graph; traces and evals watch it.
      `,
      mermaid: `
        flowchart LR
          W[Chat widget<br/>SSE] --> G[Guardrails in/out]
          G --> RT{Intent router}
          RT -- policy --> RAG[Hybrid RAG<br/>+ citations]
          RT -- order --> TL[Tool sub-graph<br/>get_order · refund ≤ ₹2,000]
          RT -- human --> HO[Handoff<br/>ticket + summary]
          RAG --> G
          TL --> G
          C[(Semantic cache)] -.-> RAG
          T[(Traces · evals)] -.-> RT
      `,
      imagePrompt: `
        Modern SaaS architecture illustration, white background, 16:9, flat isometric. A shopping-app chat widget on a phone streams messages to a shield "Guardrails". A violet signpost "Intent router" points to three lanes: a book stack "Policy answers with citations", a toolbox "Order tools — refund ≤ ₹2,000", and a headset agent "Human handoff with summary". Side cylinders labelled "Semantic cache" and "Traces & evals" connect with dashed lines. Small KPI cards float above: "Resolution 68%", "CSAT 4.4", "₹0.9 / chat". Teal, violet and amber accents.
      `,
      code: [
        {
          title: "support/graph.py",
          intro: "The top-level graph reuses earlier modules as nodes. Each node is small; the router is a structured LLM call with a deterministic override for anger and explicit human requests.",
          body: `
            import re
            from typing import Literal, TypedDict
            from langgraph.graph import END, START, StateGraph
            from pydantic import BaseModel
            from app.structured import extract

            HUMAN_WORDS = re.compile(r"\\b(human|agent|manager|complaint|legal|consumer court)\\b", re.I)


            class S(TypedDict, total=False):
                user_id: str
                message: str
                intent: str
                reply: str
                sources: list


            class IntentOut(BaseModel):
                intent: Literal["policy", "order", "human"]
                confidence: float


            async def route(state: S, llm) -> S:
                if HUMAN_WORDS.search(state["message"]):
                    return {"intent": "human"}               # deterministic override: never trap a customer
                out = await extract(llm, IntentOut, state["message"], "Classify the support intent.")
                return {"intent": out.intent if out.confidence >= 0.6 else "human"}


            def build(llm, rag, order_agent, handoff):
                g = StateGraph(S)

                async def route_node(s):
                    return await route(s, llm)

                async def policy_node(s):
                    r = await rag(s["message"])
                    return {"reply": r["answer"], "sources": r["sources"]}

                async def order_node(s):
                    return {"reply": await order_agent(s["user_id"], s["message"])}

                async def human_node(s):
                    return {"reply": await handoff(s)}

                g.add_node("route", route_node)
                g.add_node("policy", policy_node)
                g.add_node("order", order_node)
                g.add_node("human", human_node)
                g.add_edge(START, "route")
                g.add_conditional_edges("route", lambda s: s["intent"])
                for n in ("policy", "order", "human"):
                    g.add_edge(n, END)
                return g.compile()
          `,
        },
        {
          title: "support/handoff.py",
          intro: "A good handoff is a feature, not a failure. The human agent receives a summary, the detected intent and order context — the customer never repeats themselves.",
          body: `
            async def handoff(state: dict, small_llm, tickets) -> str:
                summary = await small_llm.chat(
                    "Summarise this customer issue for a support agent in 3 bullets: problem, what was tried, what the customer wants.\\n\\n"
                    + state["message"],
                    max_tokens=150,
                )
                ticket = await tickets.create(user_id=state["user_id"], summary=summary, intent=state.get("intent", "human"))
                return f"I've passed this to our support team (ticket {ticket['id']}). They'll reply within 2 working hours — you won't need to explain again."
          `,
        },
        {
          title: "support/metrics.sql",
          language: "sql",
          intro: "The dashboard leadership will ask for on day one. Store one row per conversation with outcome, cost and CSAT.",
          body: `
            SELECT date_trunc('day', started_at)                                   AS day,
                   COUNT(*)                                                        AS conversations,
                   AVG((outcome = 'resolved')::int)                                AS resolution_rate,
                   AVG((outcome = 'handoff')::int)                                 AS handoff_rate,
                   AVG(csat) FILTER (WHERE csat IS NOT NULL)                       AS avg_csat,
                   SUM(cost_inr) / COUNT(*)                                        AS cost_per_conversation,
                   PERCENTILE_CONT(0.95) WITHIN GROUP (ORDER BY first_token_ms)    AS p95_ttft_ms
            FROM conversations
            WHERE started_at > now() - interval '14 days'
            GROUP BY 1
            ORDER BY 1;
          `,
        },
      ],
      takeaways: [
        "Keep the agent narrow: a few intents done reliably beat a general assistant.",
        "Always offer a human path; detect explicit requests and anger deterministically.",
        "Hand off with a summary and context so customers never repeat themselves.",
        "Track resolution rate, handoff rate, CSAT, cost per conversation and p95 latency.",
        "Launch to a small percentage of traffic, compare with human-only support, then expand.",
      ],
      prompts: [
        { title: "Product prompt: define the agent’s scope", body: `
          Here are 200 anonymised support conversations from {COMPANY}: {CONVERSATIONS}
          Cluster them into intents. For each: share of volume, whether it can be answered from documents, needs a tool (which), or must go to a human, and the risk if the AI gets it wrong. Recommend the 5 intents for a first launch and the success metrics for each.
        ` },
        { title: "System prompt: support agent voice", body: `
          You are the support assistant for {BRAND}, an Indian online store. Be warm, brief and specific. Reply in the customer’s language (English, Hindi or Hinglish).
          - Policy answers must come from the provided sources with citations.
          - Confirm order id and amount before any refund; refunds above ₹2,000 go to a human.
          - If the customer is upset or asks for a person, apologise once and hand off.
          - Never promise delivery dates or compensation that a tool didn’t confirm.
        ` },
      ],
      useCase: { title: "Who buys this: D2C brands and marketplaces", body: `
        A fashion D2C brand handles 2 lakh support chats in festive season. The agent resolves 65% (order status, return policy, small refunds), hands off the rest with summaries, and lets the human team focus on complex cases — at a fraction of the cost of scaling the team for peak weeks.
      ` },
      challenge: { title: "Capstone deliverable", body: `
        Assemble the support agent from your earlier modules.

        **Acceptance criteria**
        - Streaming chat UI; three intents routed correctly on ≥ 90% of a 60-message test set.
        - Policy answers carry verified citations; refunds above ₹2,000 always hand off.
        - “I want to talk to a human” hands off in one turn with a ticket summary.
        - Red-team suite from Module 4 passes; metrics query returns the six KPIs on seeded data.
        - 3-minute demo video plus README with architecture, metrics and cost per conversation.
      ` },
      quiz: { question: "Why add a deterministic override for words like “human” or “complaint” before the LLM router?", options: ["So customers are never trapped with the bot when they explicitly ask for a person", "Because LLMs can’t read those words", "To reduce image size", "To increase the cache hit rate"], explanation: "Explicit human requests must always be honoured, regardless of the model’s classification." },
    }),

    shipLesson("sa-l19", "Portfolio packaging & system design interviews", 28, {
      intro: `
        You have now built things most graduates only talk about. The last step is making that **visible** — to recruiters who spend 30 seconds on a GitHub profile and to interviewers who ask “design an AI support system for 10 million users”.

        This lesson gives you a portfolio template, a README structure that gets read, and a repeatable framework for AI system design interviews.
      `,
      myth: `
        “Recruiters want lots of projects.” Twelve half-finished tutorial clones with default READMEs tell an interviewer nothing about how you think.
      `,
      reality: `
        Hiring managers want **two or three deep projects** that show production thinking: a live demo, an architecture diagram, eval numbers, latency and cost figures, trade-offs you made and what you’d do next. In interviews, they reward **structured reasoning** — requirements, estimates, components, failure modes and trade-offs — over buzzwords.
      `,
      diagram: { file: "m6-l4", alt: "Portfolio and interview roadmap: three capstone projects, README with diagrams and metrics, live demo, and a six-step system design interview framework", caption: "Fewer, deeper projects — documented like a production system." },
      architecture: `
        Use the same **six-step framework** for any AI system design question: (1) clarify requirements and constraints, (2) estimate scale, latency and cost, (3) draw the high-level architecture, (4) deep-dive the riskiest component (usually retrieval, agents or evals), (5) cover failure modes, safety and observability, (6) state trade-offs and how you would evolve it. It works because it mirrors how real design reviews run.
      `,
      mermaid: `
        flowchart LR
          R[1 · Requirements<br/>users · SLAs · risks] --> E[2 · Estimates<br/>QPS · tokens · ₹/month]
          E --> H[3 · High-level design]
          H --> D[4 · Deep dive<br/>RAG / agents / evals]
          D --> F[5 · Failure modes<br/>safety · observability]
          F --> T[6 · Trade-offs<br/>& evolution]
      `,
      imagePrompt: `
        Motivational yet technical illustration, white background, 16:9, flat style. On the left a laptop showing a GitHub-style repository page with a README containing an architecture diagram, a metrics table and a "Live demo" button (no real logos). On the right, a whiteboard with six numbered steps connected by arrows: "Requirements", "Estimates", "High-level design", "Deep dive", "Failure modes", "Trade-offs". A young engineer in a hoodie stands confidently pointing at the whiteboard while an interviewer nods. Violet, teal and amber accents.
      `,
      code: [
        {
          title: "README.md (template)",
          language: "bash",
          intro: "A README structure that answers a reviewer’s questions in order. Put numbers near the top — they are what make a project credible.",
          body: `
            # Invoice Auditor — AI-assisted GST checks for SMEs
            # One-line pitch: Cuts invoice checking from ~6 min to ~45 s with deterministic GST rules + LLM extraction.

            ## Demo
            # Live URL · 2-minute video · test credentials (read-only)

            ## Results (on 200 anonymised invoices)
            # | Metric                    | Value  |
            # | Field extraction accuracy | 93.4%  |
            # | Wrong-tax-type recall     | 100%   |
            # | p95 latency per invoice   | 4.1 s  |
            # | Cost per invoice          | ₹0.62  |

            ## Architecture
            # Diagram (Mermaid or image) + 5 lines explaining the data flow

            ## Key decisions & trade-offs
            # - Rules decide, AI extracts — why
            # - Async queue vs. synchronous API — why
            # - Small model for extraction, large model only for retries — cost/quality data

            ## Evals & observability
            # How to run evals, CI gate threshold, tracing screenshots

            ## Limitations & next steps
            # Honest list: scanned handwritten invoices, credit notes, multi-currency

            ## Run locally
            # docker compose up · make evals
          `,
        },
        {
          title: "interview/estimate.py",
          intro: "Back-of-the-envelope estimates win interviews. Turn them into a tiny script you can reason through out loud — and reuse for real projects.",
          body: `
            from dataclasses import dataclass


            @dataclass
            class Load:
                daily_users: int
                requests_per_user: float
                input_tokens: int
                output_tokens: int
                cache_hit_rate: float
                small_model_share: float          # of the non-cached traffic


            # Example prices per 1K tokens in INR — always look up current pricing.
            SMALL = (0.01, 0.04)
            LARGE = (0.25, 1.00)


            def monthly_estimate(l: Load) -> dict:
                req_day = l.daily_users * l.requests_per_user
                peak_qps = req_day / 86_400 * 5                    # assume peak ≈ 5× average
                billable = req_day * (1 - l.cache_hit_rate)

                def cost(p):
                    return l.input_tokens / 1000 * p[0] + l.output_tokens / 1000 * p[1]

                per_day = billable * (l.small_model_share * cost(SMALL) + (1 - l.small_model_share) * cost(LARGE))
                return {"requests_per_day": int(req_day), "peak_qps": round(peak_qps, 1), "inr_per_month": round(per_day * 30)}


            if __name__ == "__main__":
                print(monthly_estimate(Load(1_000_000, 3, 2_500, 300, 0.4, 0.7)))
                # → {'requests_per_day': 3000000, 'peak_qps': 173.6, 'inr_per_month': ...}
          `,
        },
      ],
      takeaways: [
        "Show two or three deep projects with live demos, diagrams, eval numbers, latency and cost.",
        "Lead READMEs with results; explain decisions and trade-offs; be honest about limitations.",
        "Use a fixed six-step framework for AI system design interviews.",
        "Do quick estimates out loud: QPS, tokens, cost per month, cache effects.",
        "Deep-dive the riskiest component and discuss failure modes — that’s what seniors notice.",
      ],
      prompts: [
        { title: "Mock interviewer prompt", body: `
          Act as a senior AI engineer interviewing me for an AI engineer role at a product company. Ask me to design: {SYSTEM} (e.g. "a support agent for a food-delivery app with 5 million monthly users").
          Run the interview in stages: requirements, estimates, high-level design, deep dive, failure modes, trade-offs. Ask one question at a time, push back on vague answers, and at the end score me 1–5 on each stage with specific feedback and what a strong answer would have included.
        ` },
        { title: "Resume bullet prompt", body: `
          Turn this project description into 3 resume bullets for an AI engineer role. Each bullet: strong verb, what I built, the technique, and a measured result (accuracy, latency, cost, scale). No buzzwords without evidence. Max 25 words per bullet.
          Project: {PROJECT_DETAILS}
          Metrics: {METRICS}
        ` },
      ],
      useCase: { title: "Your goal: AI engineer roles at product companies and startups", body: `
        Indian product companies and funded startups are hiring engineers who can take AI features from notebook to production. A portfolio with the three capstones — each with evals, traces, costs and a live demo — puts you in a different conversation from candidates with only certificates.
      ` },
      challenge: { title: "Final challenge: launch your portfolio", body: `
        Package your work for the world.

        **Acceptance criteria**
        - At least two capstones public on GitHub with the README template filled in, including real numbers.
        - One live demo URL and one 2–3 minute video walkthrough per project.
        - Run the mock-interviewer prompt for two systems; write down your weakest stage and redo it.
        - Post a short write-up (LinkedIn or blog) on one trade-off you made and what the data showed.
      ` },
      quiz: { question: "What should come first in an AI system design interview answer?", options: ["Clarifying requirements, constraints and scale", "Naming the vector database you prefer", "Writing code", "Choosing the biggest model"], explanation: "Requirements drive every later decision — latency, cost, safety and architecture." },
    }),
  ],
};
