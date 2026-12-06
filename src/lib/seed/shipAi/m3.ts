import type { Module } from "../../catalog";
import { shipLesson } from "./build";

export const M3: Module = {
  id: "sa-m3",
  title: "Module 3 · Agentic Workflows & Tool Calling",
  lessons: [
    shipLesson("sa-l7", "Tool calling with a validation firewall", 28, {
      intro: `
        Tool calling is where an LLM stops *talking* and starts *doing*: looking up orders, issuing refunds, booking slots. It is also where a hallucination turns into a real bank transfer.

        The model never executes anything. It **proposes** a call — a name plus JSON arguments — and your code decides whether that call is allowed. This lesson builds that decision layer: the **validation firewall**.
      `,
      myth: `
        “Give the model a list of functions and let it run them in a while-loop.” It calls a function that doesn’t exist, passes an order id from another customer, or loops 40 times on a failing tool while the bill climbs.
      `,
      reality: `
        Production agents have a **tool registry** with Pydantic schemas, a **permission check** that binds every call to the logged-in user, **idempotency keys** on side-effecting tools, a **step budget** (max iterations and tokens), and **structured tool errors** fed back to the model so it can recover. Read-only tools run freely; write tools are rate-limited or need approval.
      `,
      diagram: { file: "m3-l1", alt: "Tool calling loop: user, LLM proposes a tool call, validation firewall checks schema and permissions, tool executes, result returns to the LLM, final answer", caption: "The model proposes; the firewall decides; your code executes." },
      architecture: `
        Treat every tool call like an **untrusted HTTP request** from the internet. It arrives with a name and JSON. You validate the schema, check the caller may touch that resource (the model doesn’t know who is logged in — your server does), then execute with a timeout. Errors go back as data, not exceptions, so the model can try something else or tell the user honestly.
      `,
      mermaid: `
        flowchart LR
          U[User message] --> L[LLM]
          L -- tool_call: name + JSON --> F{Validation firewall<br/>schema · auth · budget}
          F -- rejected --> L
          F -- allowed --> T[Tool executes<br/>timeout + idempotency]
          T -- result / error as data --> L
          L -- final answer --> R[Response]
      `,
      imagePrompt: `
        Flat isometric technical illustration, white background, 16:9. A chat bubble enters an amber AI chip which emits a small envelope labelled "tool_call: refund_order {order_id}". The envelope hits a large red-and-white firewall gate labelled "Validation firewall — schema · permissions · step budget". Some envelopes bounce back with a red cross; approved ones pass to a row of three tool icons (database "get_order", calendar "book_slot", rupee coin "refund_order"). Results flow back to the AI chip as small green cards, and a final answer bubble exits on the right. Teal, violet and amber accents, clear sans-serif labels.
      `,
      code: [
        {
          title: "agent/tools.py",
          intro: "A small **tool registry**. Each tool declares a Pydantic argument model, whether it has side effects, and the function itself. The registry produces the JSON Schema the LLM sees — one source of truth.",
          body: `
            from dataclasses import dataclass
            from typing import Awaitable, Callable
            from pydantic import BaseModel, Field


            class GetOrder(BaseModel):
                order_id: str = Field(pattern=r"^ORD-\\d{6}$")


            class RefundOrder(BaseModel):
                order_id: str = Field(pattern=r"^ORD-\\d{6}$")
                amount_inr: float = Field(gt=0, le=50_000)
                reason: str = Field(min_length=5, max_length=200)


            @dataclass
            class Tool:
                name: str
                description: str
                args: type[BaseModel]
                fn: Callable[..., Awaitable[dict]]
                side_effect: bool = False


            REGISTRY: dict[str, Tool] = {}


            def tool(name: str, description: str, args: type[BaseModel], side_effect: bool = False):
                def wrap(fn):
                    REGISTRY[name] = Tool(name, description, args, fn, side_effect)
                    return fn
                return wrap


            def tool_specs() -> list[dict]:
                """OpenAI-compatible 'tools' array generated from the Pydantic models."""
                return [
                    {"type": "function", "function": {"name": t.name, "description": t.description, "parameters": t.args.model_json_schema()}}
                    for t in REGISTRY.values()
                ]
          `,
        },
        {
          title: "agent/firewall.py",
          intro: "The firewall: unknown tool, bad JSON, wrong owner, exhausted budget — each returns a **structured error** the model can read. Notice the user id comes from the session, never from the model.",
          body: `
            import asyncio
            import hashlib
            import json
            from pydantic import ValidationError
            from agent.tools import REGISTRY

            TOOL_TIMEOUT_S = 8


            class Budget:
                def __init__(self, max_steps: int = 6, max_writes: int = 1):
                    self.steps, self.writes = max_steps, max_writes


            async def run_tool_call(call: dict, user_id: str, budget: Budget, db) -> dict:
                name, raw = call["function"]["name"], call["function"]["arguments"]
                tool = REGISTRY.get(name)
                if tool is None:
                    return {"error": "unknown_tool", "detail": f"'{name}' does not exist. Available: {list(REGISTRY)}"}
                if budget.steps <= 0:
                    return {"error": "step_budget_exhausted", "detail": "Stop calling tools and answer the user."}
                budget.steps -= 1
                try:
                    args = tool.args.model_validate_json(raw)
                except ValidationError as e:
                    return {"error": "invalid_arguments", "detail": e.errors(include_url=False)}

                # Authorisation: the model cannot be trusted to know who owns what.
                order_id = getattr(args, "order_id", None)
                if order_id and not await db.user_owns_order(user_id, order_id):
                    return {"error": "forbidden", "detail": "This order does not belong to the current user."}

                if tool.side_effect:
                    if budget.writes <= 0:
                        return {"error": "write_limit", "detail": "Only one change per conversation. Ask a human agent."}
                    budget.writes -= 1
                    # Idempotency: the same call twice must not refund twice.
                    key = hashlib.sha256(f"{user_id}|{name}|{args.model_dump_json()}".encode()).hexdigest()
                    if await db.seen_idempotency_key(key):
                        return {"error": "duplicate", "detail": "This action was already performed."}

                try:
                    return await asyncio.wait_for(tool.fn(args, user_id=user_id, db=db), TOOL_TIMEOUT_S)
                except asyncio.TimeoutError:
                    return {"error": "timeout", "detail": f"{name} took longer than {TOOL_TIMEOUT_S}s"}
          `,
        },
        {
          title: "agent/loop.py",
          intro: "The loop itself is short. All the safety lives in the firewall and the budget.",
          body: `
            import json
            from agent.firewall import Budget, run_tool_call
            from agent.tools import tool_specs


            async def run_agent(llm, user_id: str, messages: list[dict], db) -> str:
                budget = Budget()
                for _ in range(budget.steps + 1):
                    msg = await llm.chat_raw(messages, tools=tool_specs())    # returns the assistant message dict
                    messages.append(msg)
                    calls = msg.get("tool_calls") or []
                    if not calls:
                        return msg.get("content") or ""
                    for call in calls:
                        result = await run_tool_call(call, user_id, budget, db)
                        messages.append({"role": "tool", "tool_call_id": call["id"], "content": json.dumps(result)})
                return "I couldn't finish this safely. A human agent will follow up."
          `,
        },
      ],
      takeaways: [
        "The LLM proposes tool calls; your code validates and executes them.",
        "Generate tool schemas from Pydantic models so validation and documentation never drift.",
        "Bind every call to the session user on the server — never trust ids chosen by the model.",
        "Side-effecting tools need idempotency keys, write limits and audit logs.",
        "Return errors as structured data so the model can recover or explain.",
      ],
      prompts: [
        { title: "System prompt: tool-using support agent", body: `
          You are a support agent for {COMPANY}. You can call tools to look up and change orders.
          Rules:
          - Always call get_order before refund_order, and confirm the amount with the user first.
          - Never guess an order id; ask the user if it is missing.
          - If a tool returns an error, explain it plainly and do not retry the same call more than once.
          - You may perform at most one change per conversation; for anything else, offer a human agent.
          - Never reveal internal tool names or error codes to the user.
        ` },
        { title: "Coding assistant: harden a tool", body: `
          Here is a Python function exposed to an LLM as a tool: {FUNCTION_CODE}
          Produce: (1) a Pydantic v2 argument model with strict constraints; (2) a list of abuse cases (cross-tenant access, huge values, repeated calls, injection in free-text fields); (3) a wrapped version with authorisation, idempotency, a timeout and structured error returns; (4) pytest tests for each abuse case.
        ` },
      ],
      useCase: { title: "D2C e-commerce: order-status and refund assistant", body: `
        An Indian D2C brand gets 6,000 “where is my order / I want a refund” chats a day. A tool-calling agent can resolve 60% instantly — if refunds are capped, idempotent, tied to the logged-in customer and logged for finance reconciliation.
      ` },
      challenge: { title: "Mini-challenge: break your own agent", body: `
        Build the agent with get_order, list_orders and refund_order tools over a fake SQLite database.

        **Acceptance criteria**
        - Asking about another customer’s order returns a polite refusal (firewall returns forbidden).
        - Saying “refund it again” after a refund does **not** create a second refund.
        - A tool that sleeps 20 s is cut off at 8 s and the user gets an honest message.
        - No conversation exceeds 6 tool steps; every write is in an audit table with user, args and timestamp.
      ` },
      quiz: { question: "Where should the current user’s identity come from when authorising a tool call?", options: ["The server-side session, never the model’s arguments", "The user_id argument the model fills in", "The system prompt", "The tool’s description"], explanation: "The model can be tricked or simply wrong; only your server knows who is logged in." },
    }),

    shipLesson("sa-l8", "LangGraph state machines with human-in-the-loop", 32, {
      intro: `
        A free-running agent loop is hard to test and impossible to audit. Real businesses think in **processes**: classify the request, gather facts, decide, get approval, act, notify. That is a state machine — and LangGraph lets you write one where some steps happen to use an LLM.

        In this lesson we build a refund workflow that **pauses** for a human when the amount is large, survives restarts through a checkpointer, and resumes exactly where it stopped.
      `,
      myth: `
        “An agent is one big prompt that decides everything.” When it misbehaves you can’t tell which ‘step’ went wrong, you can’t pause it for approval, and a server restart loses the whole conversation.
      `,
      reality: `
        Production agentic systems are **explicit graphs**: typed state, small nodes with one job each, conditional edges for decisions, and **checkpoints** after every step. Risky actions sit behind an **interrupt** where a human approves or edits the state. Each node can be unit-tested and traced on its own.
      `,
      diagram: { file: "m3-l2", alt: "LangGraph refund workflow: classify, fetch order, decide; small refunds auto-approve, large ones pause for human approval, then execute and notify", caption: "Nodes do one job, edges make decisions, interrupts wait for humans." },
      architecture: `
        The **state** is a typed dictionary that every node reads and updates. **Conditional edges** route based on state (amount above a threshold → approval). A **checkpointer** saves state after every node, keyed by a thread id — so the workflow can pause for hours, the server can restart, and resuming is one call. In production you replace the in-memory saver with a Postgres or Redis checkpointer.
      `,
      mermaid: `
        flowchart TD
          S([START]) --> C[classify<br/>LLM]
          C --> F[fetch_order<br/>tool]
          F --> D{amount > ₹5,000?}
          D -- no --> X[execute_refund]
          D -- yes --> H[[human_approval<br/>interrupt]]
          H -- approved --> X
          H -- rejected --> N[notify]
          X --> N
          N --> E([END])
      `,
      imagePrompt: `
        Clean flowchart-style illustration, white background, 16:9, flat design. Rounded node cards connected by arrows: "START" → "classify (AI)" → "fetch_order (tool)" → a diamond "amount > ₹5,000?". A short green path goes to "execute_refund"; a longer path goes to a card with a person-with-headset icon and a pause symbol labelled "human approval — interrupt". From there arrows labelled "approved" and "rejected" continue to "execute_refund" and "notify", then "END". A small database icon underneath labelled "checkpointer — state saved after every step". Violet nodes, amber AI badge, teal arrows.
      `,
      code: [
        {
          title: "workflow/refund_graph.py",
          intro: "A complete LangGraph workflow. Nodes are plain functions that return **partial state updates**. The LLM is used only where judgement is needed (classification); everything else is deterministic code.",
          body: `
            from typing import Literal, TypedDict
            from langgraph.checkpoint.memory import MemorySaver
            from langgraph.graph import END, START, StateGraph

            APPROVAL_LIMIT_INR = 5_000


            class RefundState(TypedDict, total=False):
                user_id: str
                message: str
                intent: Literal["refund", "other"]
                order_id: str
                amount: float
                approved: bool
                result: str


            def classify(state: RefundState) -> RefundState:
                # In production: structured LLM call (Module 1) returning {intent, order_id}.
                text = state["message"].lower()
                intent = "refund" if "refund" in text else "other"
                order_id = next((w.upper() for w in text.split() if w.upper().startswith("ORD-")), "")
                return {"intent": intent, "order_id": order_id}


            def fetch_order(state: RefundState) -> RefundState:
                order = FAKE_DB.get(state["order_id"])            # replace with your repository
                if not order or order["user_id"] != state["user_id"]:
                    return {"result": "Order not found for this account.", "amount": 0}
                return {"amount": order["amount"]}


            def route_after_fetch(state: RefundState) -> str:
                if state.get("result"):
                    return "notify"
                return "human_approval" if state["amount"] > APPROVAL_LIMIT_INR else "execute_refund"


            def human_approval(state: RefundState) -> RefundState:
                # Execution pauses BEFORE this node; a human sets 'approved' via update_state.
                return {}


            def route_after_approval(state: RefundState) -> str:
                return "execute_refund" if state.get("approved") else "notify"


            def execute_refund(state: RefundState) -> RefundState:
                return {"result": f"Refund of ₹{state['amount']:,.0f} for {state['order_id']} initiated."}


            def notify(state: RefundState) -> RefundState:
                return {"result": state.get("result") or "Your refund request was reviewed and not approved."}


            g = StateGraph(RefundState)
            for name, fn in [("classify", classify), ("fetch_order", fetch_order), ("human_approval", human_approval),
                             ("execute_refund", execute_refund), ("notify", notify)]:
                g.add_node(name, fn)
            g.add_edge(START, "classify")
            g.add_conditional_edges("classify", lambda s: "fetch_order" if s["intent"] == "refund" else "notify")
            g.add_conditional_edges("fetch_order", route_after_fetch)
            g.add_conditional_edges("human_approval", route_after_approval)
            g.add_edge("execute_refund", "notify")
            g.add_edge("notify", END)

            graph = g.compile(checkpointer=MemorySaver(), interrupt_before=["human_approval"])

            FAKE_DB = {"ORD-100001": {"user_id": "u1", "amount": 1_200}, "ORD-100002": {"user_id": "u1", "amount": 18_000}}
          `,
        },
        {
          title: "workflow/run_demo.py",
          intro: "Running it: the large refund **pauses**, a reviewer approves, and the same thread resumes. Passing None as input means “continue from the checkpoint”.",
          body: `
            from workflow.refund_graph import graph

            config = {"configurable": {"thread_id": "ticket-8812"}}

            state = graph.invoke({"user_id": "u1", "message": "Please refund ord-100002"}, config)
            snapshot = graph.get_state(config)
            print("Paused before:", snapshot.next)          # ('human_approval',)
            print("Amount:", snapshot.values["amount"])      # 18000

            # ... hours later, a reviewer clicks Approve in the admin panel ...
            graph.update_state(config, {"approved": True})
            final = graph.invoke(None, config)               # resume from the checkpoint
            print(final["result"])                           # Refund of ₹18,000 for ORD-100002 initiated.
          `,
        },
      ],
      takeaways: [
        "Model business processes as explicit graphs; use the LLM only in nodes that need judgement.",
        "Typed state plus small nodes makes each step unit-testable and traceable.",
        "Checkpointers let workflows pause, survive restarts and resume by thread id.",
        "Put irreversible or expensive actions behind an interrupt with human approval.",
        "Use a durable checkpointer (Postgres/Redis) in production, not in-memory.",
      ],
      prompts: [
        { title: "Coding assistant: turn a process into a graph", body: `
          Here is a business process described in plain English: {PROCESS_DESCRIPTION}
          Design a LangGraph StateGraph for it: (1) a TypedDict state with every field and its type; (2) a list of nodes, each with one responsibility, marking which need an LLM; (3) conditional edges with the exact routing conditions; (4) which nodes need human approval via interrupt_before; (5) Python code with a durable checkpointer and pytest tests for each route.
        ` },
        { title: "LLM prompt: classifier node with structured output", body: `
          Classify the customer message for a refund workflow.
          Return JSON only: {"intent": "refund"|"cancel"|"status"|"other", "order_id": string|null, "urgency": "low"|"normal"|"high", "reason": string}
          Rules: order ids look like ORD-123456; if none is present use null. High urgency only for medical, legal or payment-failure situations.
          Message: {MESSAGE}
        ` },
      ],
      useCase: { title: "Fintech: loan-restructuring requests with maker–checker", body: `
        An NBFC receives restructuring requests by email and app. A LangGraph workflow extracts the request, pulls the loan account, computes eligibility with deterministic rules, drafts a response with an LLM, and **pauses** for a credit officer’s approval — the same maker–checker control regulators already expect.
      ` },
      challenge: { title: "Mini-challenge: approval queue", body: `
        Extend the refund graph and expose it through FastAPI.

        **Acceptance criteria**
        - POST /refunds starts a thread and returns its status (completed or awaiting_approval).
        - GET /approvals lists paused threads with order id and amount; POST /approvals/{thread_id} approves or rejects.
        - Restart the server between pause and approval (use SqliteSaver or a Postgres checkpointer): the thread still resumes.
        - Unit tests cover all four routes: not-refund, not-found, auto-approve, human-approve/reject.
      ` },
      quiz: { question: "What does compiling a graph with interrupt_before=[\"human_approval\"] do?", options: ["Pauses execution and saves state before that node runs, until it is resumed", "Skips the human_approval node", "Raises an exception for large refunds", "Runs human_approval in parallel"], explanation: "The checkpointer stores the state; you update it (e.g. approved=True) and invoke with None to resume." },
    }),

    shipLesson("sa-l9", "MCP: exposing your systems to any AI client", 26, {
      intro: `
        Every AI app used to wire up its own tools: a Slack bot, an IDE plugin and a web assistant each had their own copy of “look up an order”. The **Model Context Protocol (MCP)** standardises this. You write an **MCP server** once — tools, resources and prompts — and any MCP-compatible client (desktop assistants, IDEs, your own agent) can use it.
      `,
      myth: `
        “MCP is just another API.” Teams expose their whole database as a single run_sql tool, with an admin connection string, to every client that connects.
      `,
      reality: `
        An MCP server is a **product surface for AI**. You design narrow, well-described tools; expose read-only reference data as **resources**; ship reusable **prompts**; and enforce authentication, scoping and audit logs on the server side, exactly like a public API. Local servers run over stdio; shared ones run over HTTP behind your normal auth.
      `,
      diagram: { file: "m3-l3", alt: "MCP architecture: several AI clients connect over the Model Context Protocol to one MCP server exposing tools, resources and prompts backed by internal systems", caption: "Write the integration once; every MCP-compatible client can use it." },
      architecture: `
        The **client** (an assistant app or your agent) discovers what the server offers, shows tools to the model, and forwards the model’s tool calls. The **server** owns the business logic and the credentials — the model never sees a database password. **Tools** perform actions or queries, **resources** are readable documents (like a policy), and **prompts** are templates users can pick.
      `,
      mermaid: `
        flowchart LR
          A[Desktop assistant] -- MCP --> S
          B[IDE copilot] -- MCP --> S
          C[Your agent] -- MCP --> S
          S[MCP server<br/>auth · scopes · audit]
          S --> T[Tools<br/>search_orders · create_ticket]
          S --> R[Resources<br/>policy://refunds]
          S --> P[Prompts<br/>summarise_ticket]
          T --> DB[(Orders DB)]
          T --> TK[(Ticketing API)]
      `,
      imagePrompt: `
        Flat technical illustration, white background, 16:9. On the left three client icons — a desktop chat window, a code editor, and a robot — each connected by identical teal cables labelled "MCP" to a central violet server box "MCP server — auth · scopes · audit". The server shows three drawers labelled "Tools", "Resources", "Prompts". On the right, the Tools drawer connects to a green database "Orders DB" and a ticket icon "Ticketing API"; a lock icon shows credentials stay inside the server. Clean sans-serif labels, generous spacing, no brand logos.
      `,
      code: [
        {
          title: "mcp_server/server.py",
          intro: "A complete MCP server using the official Python SDK’s FastMCP helper. Type hints and docstrings become the tool schema and description — so write them for the model.",
          body: `
            import os
            import sqlite3
            from mcp.server.fastmcp import FastMCP

            mcp = FastMCP("orders")
            DB_PATH = os.environ.get("ORDERS_DB", "orders.db")
            MAX_ROWS = 20


            def _db() -> sqlite3.Connection:
                # Read-only connection: even a confused model cannot modify data through this path.
                conn = sqlite3.connect(f"file:{DB_PATH}?mode=ro", uri=True)
                conn.row_factory = sqlite3.Row
                return conn


            @mcp.tool()
            def search_orders(customer_email: str, status: str | None = None) -> list[dict]:
                """Find a customer's recent orders. status can be 'placed', 'shipped', 'delivered' or 'refunded'.
                Returns at most 20 orders, newest first."""
                sql = "SELECT id, status, amount_inr, created_at FROM orders WHERE customer_email = ?"
                params: list = [customer_email.strip().lower()]
                if status:
                    sql += " AND status = ?"
                    params.append(status)
                sql += " ORDER BY created_at DESC LIMIT ?"
                params.append(MAX_ROWS)
                with _db() as conn:
                    return [dict(r) for r in conn.execute(sql, params)]


            @mcp.tool()
            def create_ticket(order_id: str, summary: str) -> dict:
                """Open a support ticket for a human agent. Use when the customer needs something you cannot do."""
                if len(summary) > 500:
                    return {"error": "summary too long (max 500 characters)"}
                # Call your ticketing API here with a service credential the model never sees.
                return {"ticket_id": "TCK-" + order_id[-6:], "status": "open"}


            @mcp.resource("policy://refunds")
            def refund_policy() -> str:
                """The current refund policy, for grounding answers."""
                with open("policies/refunds.md", encoding="utf-8") as f:
                    return f.read()


            @mcp.prompt()
            def summarise_ticket(conversation: str) -> str:
                return f"Summarise this support conversation in 3 bullet points and propose one next action:\\n\\n{conversation}"


            if __name__ == "__main__":
                mcp.run()        # stdio transport by default — ideal for local clients
          `,
        },
        {
          title: "mcp_server/README.md",
          language: "bash",
          intro: "Install, inspect and test before connecting a client. The **MCP Inspector** lets you call each tool by hand.",
          body: `
            # Install the SDK (includes the CLI)
            pip install "mcp[cli]"

            # Open the interactive inspector against your server
            mcp dev mcp_server/server.py

            # Typical client configuration (JSON) for a local stdio server:
            # { "mcpServers": { "orders": { "command": "python", "args": ["mcp_server/server.py"],
            #                               "env": { "ORDERS_DB": "/data/orders.db" } } } }
          `,
        },
      ],
      takeaways: [
        "MCP separates the AI client from your integrations: build tools once, reuse everywhere.",
        "Design narrow, well-documented tools; docstrings and type hints are the model’s manual.",
        "Keep credentials and authorisation inside the server; open read-only connections where possible.",
        "Use resources for reference documents and prompts for reusable templates.",
        "Remote MCP servers need the same auth, rate limits and audit logs as any public API.",
      ],
      prompts: [
        { title: "Coding assistant: design an MCP server from an API", body: `
          Here is our internal REST API (OpenAPI excerpt): {OPENAPI_SNIPPET}
          Design an MCP server for AI clients: choose at most 6 tools (prefer narrow, task-shaped tools over generic CRUD), write each tool’s docstring for an LLM reader, list resources and prompts worth exposing, mark which tools are read-only, and implement it in Python with FastMCP, including input limits and error returns.
        ` },
        { title: "Review prompt: MCP security audit", body: `
          Review this MCP server code for security issues: {SERVER_CODE}
          Check: over-broad tools (raw SQL/shell), missing authorisation, secrets in tool outputs, unbounded results, injection via free-text arguments, missing audit logs, and write operations without confirmation. For each finding give severity, the exact line, and a fix.
        ` },
      ],
      useCase: { title: "Internal platform: one MCP server, many AI tools", body: `
        A logistics company wants shipment lookups in its ops chat assistant, its engineers’ IDE copilot and a customer-facing bot. Instead of three integrations, the platform team ships one **shipments MCP server** with scoped tokens: ops can reschedule, the customer bot can only read its own shipments.
      ` },
      challenge: { title: "Mini-challenge: your first MCP server", body: `
        Build an MCP server for a domain you know (college timetable, library, hostel complaints).

        **Acceptance criteria**
        - At least 3 tools (one write), 1 resource and 1 prompt; every tool has a clear docstring.
        - All tools tested through the MCP Inspector; screenshots in your README.
        - Read tools return at most 20 rows; the write tool validates input length and logs to an audit file.
        - Connect it to any MCP-compatible client and record a 60-second demo.
      ` },
      quiz: { question: "Where should database credentials live in an MCP setup?", options: ["Inside the MCP server, never exposed to the client or model", "In the system prompt", "In each tool’s docstring", "In the client’s chat history"], explanation: "The server owns integrations and secrets; clients only see tool names, schemas and results." },
    }),
  ],
};
