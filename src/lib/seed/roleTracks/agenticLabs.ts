/**
 * The lab programs for the Agentic AI track, exactly as they were run and tested (January 2027: mcp 2.4, a2a-sdk 1.4,
 * langgraph 1.3, @modelcontextprotocol/server 2.6). Keep them as whole files: if you change one, run it again first.
 */
export const LABS = {
  diskServer: `import shutil

from mcp.server import MCPServer
from mcp.server.mcpserver.exceptions import ToolError

mcp = MCPServer("Disk Monitor")


@mcp.tool()
def check_disk_space(path: str = "/") -> dict[str, float]:
    """Report total, used and free disk space in GB for a folder on this computer."""
    try:
        total, used, free = shutil.disk_usage(path)
    except FileNotFoundError:
        raise ToolError(f"No such folder: {path}")
    gb = 1024**3
    return {
        "total_gb": round(total / gb, 1),
        "used_gb": round(used / gb, 1),
        "free_gb": round(free / gb, 1),
    }


if __name__ == "__main__":
    mcp.run()`,

  testDisk: `import asyncio

from mcp import Client
from disk_server import mcp


async def main():
    async with Client(mcp) as client:
        tools = await client.list_tools()
        print([t.name for t in tools.tools])

        ok = await client.call_tool("check_disk_space", {"path": "/"})
        assert ok.structured_content["free_gb"] > 0

        bad = await client.call_tool("check_disk_space", {"path": "/no/such/place"})
        assert bad.is_error
        print("All checks passed")


asyncio.run(main())`,

  diskServerTs: `import { statfs } from "node:fs/promises";
import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import * as z from "zod/v4";

const gb = (bytes: number) => Math.round((bytes / 1024 ** 3) * 10) / 10;

serveStdio(() => {
  const server = new McpServer({ name: "disk-monitor", version: "1.0.0" });

  server.registerTool(
    "check_disk_space",
    {
      description: "Report total and free disk space in GB for a folder on this computer",
      inputSchema: z.object({ path: z.string().default("/").describe("Folder to check") }),
    },
    async ({ path }) => {
      try {
        const d = await statfs(path);
        const report = { total_gb: gb(d.blocks * d.bsize), free_gb: gb(d.bavail * d.bsize) };
        return { content: [{ type: "text", text: JSON.stringify(report) }] };
      } catch {
        return { content: [{ type: "text", text: \`No such folder: \${path}\` }], isError: true };
      }
    },
  );
  return server;
});

console.error("disk-monitor is listening on stdio"); // stderr, never stdout`,

  localAgent: `import asyncio
import sys

from mcp import Client, StdioServerParameters
from ollama import AsyncClient

MODEL = "qwen3:4b"  # any Ollama model that supports tools
SERVER = StdioServerParameters(command="python", args=["disk_server.py"])


async def main(question: str):
    llm = AsyncClient()
    messages = [{"role": "user", "content": question}]
    async with Client(SERVER) as mcp:
        # 1. Discover: turn MCP tools into the format the model expects
        tools = [
            {
                "type": "function",
                "function": {"name": t.name, "description": t.description, "parameters": t.input_schema},
            }
            for t in (await mcp.list_tools()).tools
        ]
        for _ in range(5):  # never loop without a limit
            reply = (await llm.chat(model=MODEL, messages=messages, tools=tools)).message
            messages.append(reply)
            if not reply.tool_calls:
                print(reply.content)
                return
            # 2. The model only ASKS. This program decides, and makes the call
            for call in reply.tool_calls:
                result = await mcp.call_tool(call.function.name, dict(call.function.arguments))
                print("tool:", call.function.name, call.function.arguments, file=sys.stderr)
                text = "\\n".join(c.text for c in result.content if c.type == "text")
                messages.append({"role": "tool", "tool_name": call.function.name, "content": text})
    print("Stopped: too many steps")


asyncio.run(main("How much free disk space do I have?"))`,

  makeDb: `import sqlite3

db = sqlite3.connect("patang.db")
db.executescript("""
DROP TABLE IF EXISTS app_logs;
DROP TABLE IF EXISTS incidents;
CREATE TABLE app_logs (ts TEXT, service TEXT, level TEXT, message TEXT);
CREATE TABLE incidents (id INTEGER PRIMARY KEY, title TEXT, status TEXT);
INSERT INTO app_logs VALUES
 ('2027-01-04 10:38', 'invoicing', 'INFO',  'deploy 4.2.0 finished'),
 ('2027-01-04 10:41', 'invoicing', 'ERROR', 'PDF render failed: font NotoSansDevanagari not found'),
 ('2027-01-04 10:42', 'invoicing', 'ERROR', 'PDF render failed: font NotoSansDevanagari not found'),
 ('2027-01-04 10:44', 'payments',  'INFO',  'settlement batch ok'),
 ('2027-01-04 10:47', 'invoicing', 'ERROR', 'PDF render failed: font NotoSansDevanagari not found');
INSERT INTO incidents VALUES (71, 'Hindi invoices fail to download', 'open');
""")
db.commit()`,

  logsServer: `import sqlite3
from pathlib import Path
from typing import Annotated, Literal

from pydantic import BaseModel, Field

from mcp.server import MCPServer
from mcp.server.mcpserver import Elicit, Resolve

DB = Path(__file__).parent / "patang.db"
mcp = MCPServer("Patang Logs")


def read_only() -> sqlite3.Connection:
    # mode=ro: even a badly written query cannot change data
    return sqlite3.connect(f"file:{DB}?mode=ro", uri=True)


@mcp.tool()
def search_logs(
    service: Literal["invoicing", "payments"],
    level: Literal["INFO", "ERROR"] = "ERROR",
    limit: Annotated[int, Field(ge=1, le=50)] = 20,
) -> list[str]:
    """Newest log lines for one service at one level."""
    with read_only() as db:
        rows = db.execute(
            "SELECT ts, message FROM app_logs WHERE service = ? AND level = ? "
            "ORDER BY ts DESC LIMIT ?",
            (service, level, limit),
        )
        return [f"{ts} {message}" for ts, message in rows]


class Approval(BaseModel):
    approve: bool = Field(description="Apply this change?")


async def ask_human(incident_id: int, status: str) -> Elicit[Approval]:
    return Elicit(f"Set incident {incident_id} to '{status}'?", Approval)


@mcp.tool()
async def set_incident_status(
    incident_id: int,
    status: Literal["open", "mitigated", "resolved"],
    approval: Annotated[Approval, Resolve(ask_human)],
) -> str:
    """Change the status of one incident. A person must approve first."""
    if not approval.approve:
        return "Not changed: the reviewer said no."
    with sqlite3.connect(DB) as db:
        cur = db.execute("UPDATE incidents SET status = ? WHERE id = ?", (status, incident_id))
    return f"{cur.rowcount} incident updated"


if __name__ == "__main__":
    mcp.run()`,

  notesServer: `from collections import deque
from pathlib import Path

from mcp.server import MCPServer
from mcp.server.mcpserver.exceptions import ToolError

NOTES = Path(__file__).parent / "notes"
LOG = Path(__file__).parent / "app.log"

mcp = MCPServer("Team Notes")


@mcp.resource("notes://index")
def list_notes() -> str:
    """The name of every note, one per line."""
    return "\\n".join(sorted(p.stem for p in NOTES.glob("*.md")))


@mcp.resource("notes://{name}", mime_type="text/markdown")
def read_note(name: str) -> str:
    """One note, read from disk at the moment it is asked for."""
    return (NOTES / f"{name}.md").read_text(encoding="utf-8")


@mcp.resource("logs://app/tail")
def log_tail() -> str:
    """Only the last 50 lines of the application log."""
    with LOG.open(encoding="utf-8") as f:
        return "".join(deque(f, maxlen=50))


@mcp.tool()
def search_notes(query: str, limit: int = 5) -> list[str]:
    """Find notes that contain a phrase. Returns names and one matching line, not whole notes."""
    if len(query) < 3:
        raise ToolError("Use at least 3 characters")
    hits = []
    for p in sorted(NOTES.glob("*.md")):
        for line in p.read_text(encoding="utf-8").splitlines():
            if query.lower() in line.lower():
                hits.append(f"{p.stem}: {line.strip()[:160]}")
                break
    return hits[:limit]


@mcp.prompt()
def incident_review(service: str) -> str:
    """A reusable brief for reviewing one service after an incident."""
    return (
        f"Review the {service} service. First read logs://app/tail. "
        "List the facts with their log lines, then the most likely cause, "
        "then one next step. Say 'not enough evidence' if the logs don't show it."
    )


if __name__ == "__main__":
    mcp.run()`,

  delegateApi: `import asyncio
import uuid

from fastapi import BackgroundTasks, FastAPI, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

app = FastAPI()
tasks: dict[str, dict] = {}


class Delegation(BaseModel):
    goal: str


async def work(task_id: str) -> None:
    tasks[task_id]["state"] = "processing"
    await asyncio.sleep(5)  # pretend this takes two days
    tasks[task_id].update(state="completed", result="Supplier report ready")


@app.post("/tasks/delegate", status_code=202)
async def delegate(body: Delegation, background: BackgroundTasks):
    task_id = str(uuid.uuid4())
    tasks[task_id] = {"state": "queued", "goal": body.goal, "result": None}
    background.add_task(work, task_id)
    return {"task_id": task_id, "state": "queued"}


@app.get("/tasks/{task_id}")
async def status(task_id: str):
    if task_id not in tasks:
        raise HTTPException(404)
    return tasks[task_id]


@app.get("/tasks/{task_id}/events")
async def events(task_id: str):
    if task_id not in tasks:
        raise HTTPException(404)

    async def stream():
        last = None
        while last != "completed":
            state = tasks[task_id]["state"]
            if state != last:
                yield f"data: {state}\\n\\n"
                last = state
            await asyncio.sleep(0.5)

    return StreamingResponse(stream(), media_type="text/event-stream")`,

  triageAgent: `import os

import httpx
import uvicorn
from starlette.applications import Starlette

from a2a.helpers import get_message_text, new_task_from_user_message, new_text_message, new_text_part
from a2a.server.agent_execution import AgentExecutor
from a2a.server.request_handlers import DefaultRequestHandler
from a2a.server.routes import create_agent_card_routes, create_jsonrpc_routes
from a2a.server.tasks import (
    BasePushNotificationSender,
    InMemoryPushNotificationConfigStore,
    InMemoryTaskStore,
    TaskUpdater,
)
from a2a.types import AgentCapabilities, AgentCard, AgentInterface, AgentSkill
from mcp import Client, StdioServerParameters

URL = os.environ.get("AGENT_URL", "http://127.0.0.1:9001")
LOGS = StdioServerParameters(command="python", args=["logs_server.py"])

card = AgentCard(
    name="Technical Triage Specialist",
    description="Finds the likely cause of a Patang Cloud problem from its logs.",
    version="1.0.0",
    default_input_modes=["text/plain"],
    default_output_modes=["text/plain"],
    capabilities=AgentCapabilities(streaming=True, push_notifications=True),
    supported_interfaces=[AgentInterface(protocol_binding="JSONRPC", url=URL, protocol_version="1.0")],
    skills=[
        AgentSkill(
            id="triage-invoicing",
            name="Invoicing triage",
            description="Explains invoice failures with log evidence.",
            tags=["logs", "invoicing"],
            examples=["Hindi invoices have failed since this morning"],
        )
    ],
)


class TriageExecutor(AgentExecutor):
    async def execute(self, context, event_queue):
        task = context.current_task or new_task_from_user_message(context.message)
        if not context.current_task:
            await event_queue.enqueue_event(task)
        updater = TaskUpdater(event_queue, task.id, task.context_id)
        await updater.start_work(new_text_message("Reading the logs"))

        print("Asked:", get_message_text(context.message))
        async with Client(LOGS) as logs:  # MCP: this agent's own tool
            found = await logs.call_tool("search_logs", {"service": "invoicing"})
        lines = (found.structured_content or {}).get("result", [])

        # Put your model call here. A fixed rule keeps the first run easy to debug.
        report = f"{len(lines)} errors. Latest: {lines[0]}" if lines else "No errors found in the logs."
        await updater.add_artifact([new_text_part(report)], name="triage-report")
        await updater.complete()

    async def cancel(self, context, event_queue):
        await TaskUpdater(event_queue, context.task_id, context.context_id).cancel()


configs = InMemoryPushNotificationConfigStore()
handler = DefaultRequestHandler(
    agent_executor=TriageExecutor(),
    task_store=InMemoryTaskStore(),
    agent_card=card,
    push_config_store=configs,
    push_sender=BasePushNotificationSender(httpx.AsyncClient(timeout=15), configs),
)
app = Starlette(routes=[*create_agent_card_routes(card), *create_jsonrpc_routes(handler, "/")])

if __name__ == "__main__":
    uvicorn.run(app, host=os.environ.get("HOST", "127.0.0.1"), port=9001)`,

  orchestrator: `import os
import secrets

from fastapi import FastAPI, Header, HTTPException, Request

from a2a.client import ClientConfig, create_client
from a2a.helpers import get_artifact_text, new_text_message
from a2a.types import (
    AuthenticationInfo,
    GetTaskRequest,
    Role,
    SendMessageConfiguration,
    SendMessageRequest,
    TaskPushNotificationConfig,
)

TRIAGE = os.environ.get("TRIAGE_URL", "http://127.0.0.1:9001")
CALLBACK = os.environ.get("CALLBACK_URL", "http://127.0.0.1:9000/a2a/callback")

app = FastAPI()
tickets: dict[str, dict] = {}  # token -> ticket. Use a database in production.


@app.post("/tickets", status_code=202)
async def open_ticket(ticket: dict):
    token = secrets.token_urlsafe(32)  # one secret for this task only
    # Save BEFORE sending: a fast agent can call back before send_message returns
    tickets[token] = {"customer": ticket["customer"], "task_id": None, "reply": None}
    request = SendMessageRequest(
        message=new_text_message(ticket["problem"], role=Role.ROLE_USER),
        configuration=SendMessageConfiguration(
            return_immediately=True,
            task_push_notification_config=TaskPushNotificationConfig(
                url=CALLBACK,
                authentication=AuthenticationInfo(scheme="Bearer", credentials=token),
            ),
        ),
    )
    async with await create_client(TRIAGE, ClientConfig(streaming=False)) as agent:
        async for reply in agent.send_message(request):
            tickets[token]["task_id"] = reply.task.id
    return {"task_id": tickets[token]["task_id"]}


@app.post("/a2a/callback")
async def callback(request: Request, authorization: str = Header("")):
    ticket = tickets.get(authorization.removeprefix("Bearer "))
    if not ticket:
        raise HTTPException(401)

    event = await request.json()
    update = event.get("statusUpdate", {})
    done = update.get("status", {}).get("state") == "TASK_STATE_COMPLETED"
    if done and ticket["task_id"] in (None, update["taskId"]) and not ticket["reply"]:
        # Use the message only as a signal, then fetch the result from the agent itself
        async with await create_client(TRIAGE) as agent:
            task = await agent.get_task(GetTaskRequest(id=update["taskId"]))
        ticket["reply"] = f"Hello {ticket['customer']}, we found it. {get_artifact_text(task.artifacts[0])}"
    return {"ok": True}


@app.get("/tickets/{task_id}")
async def show(task_id: str):
    for ticket in tickets.values():
        if ticket["task_id"] == task_id:
            return {"customer": ticket["customer"], "reply": ticket["reply"]}
    raise HTTPException(404)`,

  plannerGraph: `from typing import TypedDict

from langgraph.checkpoint.memory import InMemorySaver
from langgraph.graph import END, START, StateGraph
from langgraph.types import Command, interrupt


class State(TypedDict, total=False):
    ticket: str
    plan: list[str]
    approved: bool
    outcome: str


def plan(state: State) -> State:  # your model call goes here
    return {"plan": ["read the error logs", "redeploy invoicing 4.1.9"]}


def approve(state: State) -> State:
    answer = interrupt({"question": "Run this plan?", "plan": state["plan"]})
    return {"approved": answer == "yes"}


def act(state: State) -> State:
    return {"outcome": "Redeployed 4.1.9"}


def stop(state: State) -> State:
    return {"outcome": "Stopped by the reviewer"}


graph = StateGraph(State)
for name, step in {"plan": plan, "approve": approve, "act": act, "stop": stop}.items():
    graph.add_node(name, step)
graph.add_edge(START, "plan")
graph.add_edge("plan", "approve")
graph.add_conditional_edges("approve", lambda s: "act" if s["approved"] else "stop")
graph.add_edge("act", END)
graph.add_edge("stop", END)
app = graph.compile(checkpointer=InMemorySaver())

config = {"configurable": {"thread_id": "ticket-71"}}
paused = app.invoke({"ticket": "Hindi invoices fail"}, config)
print("Waiting for a person:", paused["__interrupt__"][0].value)

final = app.invoke(Command(resume="yes"), config)  # minutes or days later
print(final["outcome"])`,

  secureServer: `import os

import jwt  # pip install "pyjwt[crypto]"
from pydantic import AnyHttpUrl

from mcp.server import MCPServer
from mcp.server.auth.provider import AccessToken, TokenVerifier
from mcp.server.auth.settings import AuthSettings

ISSUER = "https://login.patang.example"
RESOURCE = "http://127.0.0.1:8000/mcp"
PUBLIC_KEY = os.environ["JWT_PUBLIC_KEY"]  # from your identity provider


class JwtVerifier(TokenVerifier):
    async def verify_token(self, token: str) -> AccessToken | None:
        try:
            claims = jwt.decode(
                token,
                PUBLIC_KEY,
                algorithms=["RS256"],  # never take the algorithm from the token
                audience=RESOURCE,
                issuer=ISSUER,
                options={"require": ["exp", "aud", "iss", "sub"]},
            )
        except jwt.InvalidTokenError:
            return None
        return AccessToken(
            token=token,
            client_id=claims["sub"],
            scopes=claims.get("scope", "").split(),
            expires_at=claims["exp"],
            resource=RESOURCE,
        )


mcp = MCPServer(
    "Patang Logs",
    token_verifier=JwtVerifier(),
    auth=AuthSettings(
        issuer_url=AnyHttpUrl(ISSUER),
        resource_server_url=AnyHttpUrl(RESOURCE),
        required_scopes=["logs:read"],
        validate_token_resource=True,
    ),
)


@mcp.tool()
def ping() -> str:
    """Check that the server is reachable."""
    return "ok"


if __name__ == "__main__":
    mcp.run(transport="streamable-http", port=8000)`,

  guardrails: `import json
from collections import Counter


class Stop(Exception):
    """Ends the run. Catch it once, at the top, and hand over to a person."""


class RunGuard:
    def __init__(self, max_steps=12, max_tokens=40_000, max_repeats=2):
        self.max_steps, self.max_tokens, self.max_repeats = max_steps, max_tokens, max_repeats
        self.steps = self.tokens = 0
        self.seen = Counter()

    def before_model_call(self):
        self.steps += 1
        if self.steps > self.max_steps:
            raise Stop(f"step limit of {self.max_steps} reached")

    def after_model_call(self, tokens_used: int):
        self.tokens += tokens_used
        if self.tokens > self.max_tokens:
            raise Stop(f"token budget of {self.max_tokens} spent")

    def before_tool_call(self, name: str, args: dict):
        key = name + json.dumps(args, sort_keys=True)
        self.seen[key] += 1
        if self.seen[key] > self.max_repeats:
            raise Stop(f"{name} called with the same arguments {self.seen[key]} times")`,

  retry: `import asyncio
import random

import httpx

RETRY = {429, 502, 503, 504}


async def post_with_retry(client: httpx.AsyncClient, url: str, attempts: int = 5, **kwargs):
    for attempt in range(attempts):
        response = await client.post(url, **kwargs)
        if response.status_code not in RETRY or attempt == attempts - 1:
            return response
        # Obey the server if it names a wait; otherwise 1, 2, 4, 8 s with random spread
        wait = response.headers.get("retry-after", "")
        delay = float(wait) if wait.isdigit() else random.uniform(0, 2**attempt)
        await asyncio.sleep(delay)`,

  tracing: `import os

from opentelemetry import trace
from opentelemetry.exporter.otlp.proto.http.trace_exporter import OTLPSpanExporter
from opentelemetry.sdk.resources import Resource
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor


def start_tracing(service: str) -> None:
    """Call once, at the top of each program, before you create servers or clients."""
    endpoint = os.environ.get("TRACES_URL", "http://127.0.0.1:6006/v1/traces")
    provider = TracerProvider(resource=Resource.create({"service.name": service}))
    provider.add_span_processor(BatchSpanProcessor(OTLPSpanExporter(endpoint=endpoint)))
    trace.set_tracer_provider(provider)`,
} as const;
