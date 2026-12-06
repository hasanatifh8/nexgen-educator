import type { Module } from "../../catalog";
import { shipLesson } from "./build";

export const M2: Module = {
  id: "sa-m2",
  title: "Module 2 · Production RAG Beyond Naive Vector Search",
  lessons: [
    shipLesson("sa-l4", "Ingestion: semantic chunking and metadata that matter", 28, {
      intro: `
        Retrieval-augmented generation (RAG) fails quietly. The model answers fluently — from the wrong paragraph — because a 500-token chunk sliced a table in half or because the chunk didn’t record which version of the policy it came from.

        Most RAG quality is decided **at ingestion time**. This lesson builds an ingestion pipeline that keeps meaning together and stamps every chunk with the metadata you will need for filtering, citations and deletion.
      `,
      myth: `
        “Split every PDF into 500-character chunks with 50 overlap, embed, dump into a vector DB.” Headings get separated from their content, tables are shredded, and nobody can answer “which document did this come from, and is it still valid?”
      `,
      reality: `
        Production pipelines **parse structure first** (headings, tables, lists), split where the **meaning shifts**, keep chunks within a token budget, and attach metadata: document id, title, section path, source URL, version/date, tenant and access level. They store **parent sections** so retrieval can return a small precise chunk but give the model its surrounding context. Re-ingestion is idempotent: same document, same ids.
      `,
      diagram: { file: "m2-l1", alt: "Ingestion pipeline from sources through parsing, semantic chunking and metadata enrichment into an embedder, vector index, keyword index and parent document store", caption: "Chunk by meaning, enrich with metadata, index for both meaning and keywords." },
      architecture: `
        Two indexes, one source of truth. The **vector index** finds passages with similar meaning; the **keyword index** (BM25 or Postgres full-text) finds exact terms like error codes, SKUs and section numbers that embeddings blur. Every chunk keeps a **parent_id**, so at query time you can swap a tiny matched chunk for its full section. Metadata such as tenant and access level is what makes multi-customer RAG safe: filters run *before* similarity.
      `,
      mermaid: `
        flowchart LR
          S[PDF / HTML / Wiki] --> P[Parse + clean<br/>headings, tables]
          P --> C[Semantic chunker<br/>split on meaning shifts]
          C --> M[Metadata<br/>doc_id · section · date · tenant]
          M --> E[Embedder<br/>batched]
          E --> V[(Vector index)]
          M --> K[(Keyword index)]
          C -. child → parent .-> PD[(Parent sections)]
      `,
      imagePrompt: `
        Clean technical infographic, white background, 16:9, flat isometric style. On the left a stack of document icons (PDF, web page, wiki). An arrow passes through a violet machine labelled "Parse + clean", then a violet slicer labelled "Semantic chunker" that cuts a long ribbon of text into coloured blocks at natural boundaries (shown by subtle colour changes, not fixed lengths). Each block gets a small tag label "doc_id · section · date · tenant". The blocks flow into an amber "Embedder" chip and two green database cylinders: "Vector index" and "Keyword index". A third cylinder "Parent sections" is linked by a dashed line. Teal and violet accents, crisp sans-serif labels, no logos.
      `,
      code: [
        {
          title: "rag/chunking.py",
          intro: "A practical **semantic chunker**: split into sentences, embed them, and start a new chunk where the similarity between neighbouring sentences drops — while respecting a maximum size. Headings always start a new chunk.",
          body: `
            import re
            from dataclasses import dataclass, field
            import numpy as np
            from sentence_transformers import SentenceTransformer

            _model = SentenceTransformer("all-MiniLM-L6-v2")   # small, fast, good enough for boundaries


            @dataclass
            class Chunk:
                text: str
                section: str
                metadata: dict = field(default_factory=dict)


            def _sentences(text: str) -> list[str]:
                parts = re.split(r"(?<=[.!?])\\s+(?=[A-Z0-9])", text.strip())
                return [p.strip() for p in parts if p.strip()]


            def semantic_chunks(sections: list[tuple[str, str]], max_chars: int = 1200, drop: float = 0.55) -> list[Chunk]:
                """sections: [(heading, body)]. 'drop' is the similarity below which we start a new chunk."""
                chunks: list[Chunk] = []
                for heading, body in sections:
                    sents = _sentences(body)
                    if not sents:
                        continue
                    emb = _model.encode(sents, normalize_embeddings=True)   # cosine = dot product
                    current = [sents[0]]
                    for i in range(1, len(sents)):
                        similarity = float(np.dot(emb[i - 1], emb[i]))
                        too_long = sum(len(s) for s in current) + len(sents[i]) > max_chars
                        if similarity < drop or too_long:
                            chunks.append(Chunk(" ".join(current), heading))
                            current = []
                        current.append(sents[i])
                    chunks.append(Chunk(" ".join(current), heading))
                return chunks
          `,
        },
        {
          title: "rag/ingest.py",
          intro: "Idempotent ingestion: deterministic ids mean re-running the job updates chunks instead of duplicating them, and deleting a document deletes exactly its chunks.",
          body: `
            import hashlib
            from datetime import date
            from rag.chunking import Chunk, semantic_chunks


            def chunk_id(doc_id: str, section: str, index: int) -> str:
                return hashlib.sha256(f"{doc_id}|{section}|{index}".encode()).hexdigest()[:24]


            def ingest_document(doc: dict, tenant: str) -> list[dict]:
                """doc = {id, title, url, version_date, access, sections: [(heading, body)]}"""
                records = []
                for i, c in enumerate(semantic_chunks(doc["sections"])):
                    records.append({
                        "id": chunk_id(doc["id"], c.section, i),
                        "text": c.text,
                        "parent_id": f"{doc['id']}::{c.section}",       # expand to the full section later
                        "metadata": {
                            "doc_id": doc["id"],
                            "title": doc["title"],
                            "section": c.section,
                            "url": doc["url"],
                            "version_date": str(doc.get("version_date", date.today())),
                            "tenant": tenant,                           # never retrieve across tenants
                            "access": doc.get("access", "internal"),
                        },
                    })
                return records   # upsert into vector + keyword indexes by id
          `,
        },
        {
          title: "sql/chunks.sql",
          language: "sql",
          intro: "If you already run Postgres, **pgvector** plus built-in full-text search gives you both indexes in one database — fewer moving parts for a small team.",
          body: `
            -- Requires: CREATE EXTENSION vector;
            CREATE TABLE IF NOT EXISTS chunks (
              id          text PRIMARY KEY,
              tenant      text NOT NULL,
              doc_id      text NOT NULL,
              parent_id   text NOT NULL,
              text        text NOT NULL,
              metadata    jsonb NOT NULL,
              embedding   vector(384) NOT NULL,                       -- all-MiniLM-L6-v2 dimension
              tsv         tsvector GENERATED ALWAYS AS (to_tsvector('english', text)) STORED
            );
            CREATE INDEX IF NOT EXISTS chunks_tenant ON chunks (tenant);
            CREATE INDEX IF NOT EXISTS chunks_tsv ON chunks USING gin (tsv);
            CREATE INDEX IF NOT EXISTS chunks_embedding ON chunks USING hnsw (embedding vector_cosine_ops);
          `,
        },
      ],
      takeaways: [
        "Parse structure first; split where meaning shifts, and cap chunk size for your model’s context budget.",
        "Attach metadata at ingestion: doc id, section, version date, source URL, tenant and access level.",
        "Keep parent sections so retrieval can be precise but generation still gets context.",
        "Deterministic chunk ids make re-ingestion idempotent and deletions exact.",
        "Index for meaning (vectors) and for exact terms (keywords) — you will need both.",
      ],
      prompts: [
        { title: "Coding assistant: build an ingestion pipeline", body: `
          Write a Python ingestion pipeline for {SOURCE_TYPE} documents. Steps: parse into (heading, body) sections preserving tables as Markdown; semantic chunking with sentence-transformers (start a new chunk when adjacent-sentence cosine similarity < {THRESHOLD} or size > {MAX_CHARS}); deterministic sha256 chunk ids; metadata {doc_id, title, section, url, version_date, tenant, access}; batch-embed 64 at a time; upsert into Postgres with pgvector and a generated tsvector column. Include a CLI, logging, and a test that re-ingesting the same file produces no duplicates.
        ` },
        { title: "LLM prompt: contextual chunk headers", body: `
          You will receive a document title, a section path and one chunk of text. Write a single sentence (max 30 words) that situates this chunk within the document, for example "From the 2026 Refund Policy, section 3.2 on international orders:". Do not summarise the chunk; only give context. Return the sentence only.
          Title: {TITLE}
          Section: {SECTION_PATH}
          Chunk: {CHUNK_TEXT}
        ` },
      ],
      useCase: { title: "Enterprise: HR policy assistant for 12,000 employees", body: `
        An IT services company has 400 HR policy PDFs across India, the UK and the US, with yearly versions. Employees must only see their own country’s current policies. Correct ingestion (country + version metadata, parent sections for long clauses) is the difference between a trusted assistant and a legal risk.
      ` },
      challenge: { title: "Mini-challenge: ingest and inspect", body: `
        Ingest 20 public documents of your choice (e.g. university regulations) with the pipeline above.

        **Acceptance criteria**
        - No chunk crosses a heading boundary; no chunk exceeds 1,200 characters.
        - Every chunk has all seven metadata fields; a SQL query can list chunks by doc_id and tenant.
        - Running ingestion twice leaves the row count **unchanged**.
        - Write a short note comparing 5 fixed-size chunks vs 5 semantic chunks for the same section — which reads as a complete thought?
      ` },
      quiz: { question: "Why store a tenant field on every chunk?", options: ["So retrieval can filter to one customer’s data before similarity search", "To make embeddings more accurate", "Because vector databases require it", "To speed up chunking"], explanation: "Metadata filters enforce data isolation — similarity search must never cross tenants." },
    }),

    shipLesson("sa-l5", "Hybrid search, metadata filters and reranking", 30, {
      intro: `
        Vector search is great at “meaning” and bad at **exact** things: error codes, product SKUs, section numbers, names. Keyword search is the opposite. Production RAG uses both, fuses the rankings, and then spends a little compute on a **reranker** that reads query and passage together.
      `,
      myth: `
        “Embed the question, take the top 3 vectors, done.” A user asks about “error E-4012” and gets three paragraphs about errors in general, none mentioning E-4012.
      `,
      reality: `
        Teams retrieve a **wide candidate set** from BM25 and vectors (say 50 each), apply **metadata filters** (tenant, date, access) first, merge with **Reciprocal Rank Fusion**, and **rerank** the top 20–30 with a cross-encoder. Only the best 3–5 reach the prompt. Recall comes from breadth, precision from the reranker.
      `,
      diagram: { file: "m2-l2", alt: "Hybrid retrieval: query, filters, BM25 and vector search in parallel, reciprocal rank fusion, cross-encoder reranker, top five chunks", caption: "Two retrievers for recall, fusion to merge, a reranker for precision." },
      architecture: `
        **Reciprocal Rank Fusion (RRF)** is beautifully simple: each document scores the sum of 1/(k + rank) across retrievers, with k around 60. It needs no score normalisation — which matters because BM25 scores and cosine similarities live on different scales. A **cross-encoder** reranker is far more accurate than a bi-encoder because it reads the query and passage *together*, but it is too slow for the whole corpus — so you run it only on the fused shortlist.
      `,
      mermaid: `
        flowchart LR
          Q[Query] --> F[Metadata filters<br/>tenant · date · access]
          F --> B[(BM25 top 50)]
          F --> V[(Vector top 50)]
          B --> R[RRF fusion]
          V --> R
          R --> X[Cross-encoder rerank<br/>top 30]
          X --> T[Top 5 → prompt]
      `,
      imagePrompt: `
        Modern technical diagram on white, 16:9, flat style. A query bubble "error E-4012 refund" passes through a red filter funnel labelled "tenant · date · access", then splits into two green database cylinders: "BM25 — exact terms" and "Vector search — meaning", each emitting a ranked list of small cards. Both lists converge into a violet merge block "RRF fusion: Σ 1/(60+rank)", then an amber magnifying-glass block "Cross-encoder reranker" that reorders cards, ending in a highlighted stack of 5 cards labelled "Top 5 → prompt". Teal/violet/amber palette, crisp labels.
      `,
      code: [
        {
          title: "rag/hybrid.py",
          intro: "In-memory version for clarity — the same logic works against Postgres (tsvector + pgvector) or a dedicated vector DB. Filters run **before** scoring.",
          body: `
            from dataclasses import dataclass
            import numpy as np
            from rank_bm25 import BM25Okapi
            from sentence_transformers import CrossEncoder, SentenceTransformer

            embedder = SentenceTransformer("all-MiniLM-L6-v2")
            reranker = CrossEncoder("cross-encoder/ms-marco-MiniLM-L-6-v2")


            @dataclass
            class Doc:
                id: str
                text: str
                metadata: dict


            def _tokens(s: str) -> list[str]:
                return s.lower().split()


            class HybridIndex:
                def __init__(self, docs: list[Doc]):
                    self.docs = docs
                    self.bm25 = BM25Okapi([_tokens(d.text) for d in docs])
                    self.emb = embedder.encode([d.text for d in docs], normalize_embeddings=True)

                def search(self, query: str, filters: dict, k: int = 5, pool: int = 50, rrf_k: int = 60) -> list[tuple[Doc, float]]:
                    allowed = [i for i, d in enumerate(self.docs) if all(d.metadata.get(f) == v for f, v in filters.items())]
                    if not allowed:
                        return []
                    # 1) Keyword ranking (exact terms, codes, names)
                    bm = self.bm25.get_scores(_tokens(query))
                    bm_rank = sorted(allowed, key=lambda i: bm[i], reverse=True)[:pool]
                    # 2) Vector ranking (meaning)
                    q = embedder.encode([query], normalize_embeddings=True)[0]
                    vec = self.emb @ q
                    vec_rank = sorted(allowed, key=lambda i: vec[i], reverse=True)[:pool]
                    # 3) Reciprocal Rank Fusion — no score normalisation needed
                    fused: dict[int, float] = {}
                    for ranking in (bm_rank, vec_rank):
                        for r, i in enumerate(ranking):
                            fused[i] = fused.get(i, 0.0) + 1.0 / (rrf_k + r + 1)
                    shortlist = sorted(fused, key=fused.get, reverse=True)[:30]
                    # 4) Cross-encoder rerank: slow but precise, so only on the shortlist
                    scores = reranker.predict([(query, self.docs[i].text) for i in shortlist])
                    best = sorted(zip(shortlist, scores), key=lambda x: x[1], reverse=True)[:k]
                    return [(self.docs[i], float(s)) for i, s in best]
          `,
        },
        {
          title: "sql/hybrid_search.sql",
          language: "sql",
          intro: "The same fusion in **one SQL query** with pgvector and Postgres full-text search. Parameters: $1 query embedding, $2 query text, $3 tenant.",
          body: `
            WITH vec AS (
              SELECT id, ROW_NUMBER() OVER (ORDER BY embedding <=> $1) AS r
              FROM chunks WHERE tenant = $3
              ORDER BY embedding <=> $1 LIMIT 50
            ),
            kw AS (
              SELECT id, ROW_NUMBER() OVER (ORDER BY ts_rank(tsv, plainto_tsquery('english', $2)) DESC) AS r
              FROM chunks
              WHERE tenant = $3 AND tsv @@ plainto_tsquery('english', $2)
              LIMIT 50
            )
            SELECT c.id, c.text, c.metadata,
                   COALESCE(1.0 / (60 + vec.r), 0) + COALESCE(1.0 / (60 + kw.r), 0) AS rrf
            FROM chunks c
            LEFT JOIN vec ON vec.id = c.id
            LEFT JOIN kw  ON kw.id  = c.id
            WHERE vec.id IS NOT NULL OR kw.id IS NOT NULL
            ORDER BY rrf DESC
            LIMIT 30;   -- then rerank these 30 in Python
          `,
        },
      ],
      takeaways: [
        "Filter by metadata before similarity — it is both a security control and a quality boost.",
        "Retrieve wide (dozens of candidates) from two retrievers; recall first, precision later.",
        "RRF merges rankings without normalising incompatible scores.",
        "Rerank only the shortlist; cross-encoders cost tens of milliseconds per pair.",
        "Measure recall@k on a labelled query set before and after every retrieval change.",
      ],
      prompts: [
        { title: "LLM prompt: query rewriting for retrieval", body: `
          Rewrite the user’s question into 3 search queries for a hybrid (keyword + semantic) search engine.
          - Query 1: keep exact identifiers, codes and names verbatim.
          - Query 2: a natural-language paraphrase.
          - Query 3: the underlying concept in general terms.
          Return JSON: {"queries": [string, string, string]}. Do not answer the question.
          Question: {USER_QUESTION}
        ` },
        { title: "Evaluation prompt: label retrieval relevance", body: `
          You are labelling search results. For the query and each passage, output a relevance grade: 2 = directly answers, 1 = related but incomplete, 0 = irrelevant. Be strict: a passage that mentions the topic but not the asked fact is 1, not 2.
          Return JSON: {"grades": [{"id": string, "grade": 0|1|2, "reason": string}]}
          Query: {QUERY}
          Passages: {PASSAGES_WITH_IDS}
        ` },
      ],
      useCase: { title: "SaaS: developer-docs assistant for an API company", body: `
        A payments API has 2,000 docs pages and users paste exact error codes, endpoint paths and SDK method names. Pure vector search misses them; pure keyword search misses paraphrases like “why was my payout held”. Hybrid search with reranking answers both.
      ` },
      challenge: { title: "Mini-challenge: beat vector-only retrieval", body: `
        Create 30 labelled queries over your Lesson 4 corpus (10 with exact codes or names, 20 natural-language).

        **Acceptance criteria**
        - Report **recall@5** and **MRR** for: vector only, BM25 only, hybrid RRF, and hybrid + rerank.
        - Hybrid + rerank must beat vector-only recall@5 on the exact-term queries.
        - Tenant filter test: a query from tenant A never returns a tenant B chunk.
        - Log p95 retrieval latency; keep it under **300 ms** on your laptop for 5,000 chunks.
      ` },
      quiz: { question: "Why use Reciprocal Rank Fusion instead of adding BM25 and cosine scores?", options: ["Their scores are on different scales; RRF combines ranks, so no normalisation is needed", "RRF is a neural network", "It makes embeddings smaller", "BM25 scores are always negative"], explanation: "RRF only uses positions in each ranked list, which makes it robust and parameter-light." },
    }),

    shipLesson("sa-l6", "Grounded answers with verifiable citations", 26, {
      intro: `
        Retrieval found the right passages. The model still blends them with its own memory and adds a confident sentence nobody wrote. In regulated domains — finance, health, legal — an answer without verifiable sources is a liability.

        This lesson makes the model **show its work** and makes your server **check** that work.
      `,
      myth: `
        “Add ‘cite your sources’ to the prompt.” The model writes [1] after every sentence — including sentences [1] never said — and nobody checks.
      `,
      reality: `
        Teams number the sources, require **structured output** (answer + citations with quotes), and **verify** on the server: every cited id exists, every quote actually appears in that source. If support is missing, the system says “I couldn’t find this in the documents” and logs the gap for the content team. Refusing correctly is a feature.
      `,
      diagram: { file: "m2-l3", alt: "Grounded answer pipeline: retrieved chunks, grounded prompt, LLM returning answer with citations, citation check, verified answer or safe refusal", caption: "The model cites; the server verifies; unsupported answers become honest refusals." },
      architecture: `
        Citations are only useful if they are **checkable**. Asking the model for short verbatim quotes turns verification into a string search — cheap and deterministic. Unsupported claims trigger a refusal rather than a guess. Logging refusals gives you a free backlog of missing documentation.
      `,
      mermaid: `
        flowchart LR
          C[(Top-5 chunks<br/>numbered 1..5)] --> P[Grounded prompt]
          P --> L[LLM<br/>JSON: answer + citations]
          L --> V{Citation check<br/>ids exist? quotes found?}
          V -- verified --> A[Answer + source links]
          V -- unsupported --> N[“Not in the docs”<br/>+ log the gap]
      `,
      imagePrompt: `
        Flat modern technical illustration, white background, 16:9. Five numbered document cards [1]–[5] feed into a violet block "Grounded prompt — answer only from sources". An amber AI chip outputs a card showing an answer with small superscript citation badges. A red magnifying-glass shield labelled "Citation check — quotes must match" inspects the badges. A green path leads to a chat bubble with clickable source links; a pink path leads to a polite bubble "I couldn’t find this in the documents" and a small notebook icon "log gap". Teal, violet, amber accents, crisp labels.
      `,
      code: [
        {
          title: "rag/grounded.py",
          intro: "Ask for JSON with **verbatim quotes**, then verify them. Normalising whitespace and case makes the check robust to line breaks without letting paraphrases through.",
          body: `
            import re
            from pydantic import BaseModel, Field
            from app.structured import extract   # Lesson 2 helper (validate + repair)


            class Citation(BaseModel):
                source: int = Field(ge=1)
                quote: str = Field(min_length=8, max_length=300)


            class GroundedAnswer(BaseModel):
                answer: str
                citations: list[Citation]
                supported: bool


            def _norm(s: str) -> str:
                return re.sub(r"\\s+", " ", s).strip().lower()


            def verify(ans: GroundedAnswer, sources: list[str]) -> list[str]:
                problems = []
                for c in ans.citations:
                    if c.source > len(sources):
                        problems.append(f"citation [{c.source}] does not exist")
                    elif _norm(c.quote) not in _norm(sources[c.source - 1]):
                        problems.append(f"quote not found in source [{c.source}]")
                if ans.supported and not ans.citations:
                    problems.append("answer marked supported without citations")
                return problems


            async def answer_question(llm, question: str, chunks: list[dict]) -> dict:
                numbered = "\\n\\n".join(f"[{i + 1}] {c['text']}" for i, c in enumerate(chunks))
                task = (
                    "Answer the question using ONLY the numbered sources. For every claim add a citation with a short "
                    "verbatim quote copied from that source. If the sources do not contain the answer, set supported=false "
                    "and answer: 'I couldn't find this in the documents.'"
                )
                ans = await extract(llm, GroundedAnswer, f"Sources:\\n{numbered}\\n\\nQuestion: {question}", task)
                problems = verify(ans, [c["text"] for c in chunks])
                if problems or not ans.supported:
                    # Log for the content team; never show an unverified claim.
                    return {"answer": "I couldn't find this in the documents.", "sources": [], "issues": problems}
                return {
                    "answer": ans.answer,
                    "sources": [{"n": c.source, "title": chunks[c.source - 1]["metadata"]["title"], "url": chunks[c.source - 1]["metadata"]["url"]} for c in ans.citations],
                }
          `,
        },
      ],
      takeaways: [
        "Number your sources and require structured citations with short verbatim quotes.",
        "Verify citations on the server with deterministic string checks before showing the answer.",
        "Treat “not in the documents” as a correct answer — and log it as a content gap.",
        "Keep sources in the prompt short and relevant; more context often means more drift.",
        "Return source links to users so they can check claims themselves.",
      ],
      prompts: [
        { title: "System prompt: grounded answering", body: `
          You answer questions for {COMPANY} using only the numbered sources provided.
          - Every sentence that states a fact must cite one or more sources with a short verbatim quote.
          - If the sources conflict, say so and cite both.
          - If the answer is not in the sources, reply exactly: "I couldn't find this in the documents." and set supported=false.
          - Never use outside knowledge, even if you are confident.
          Output JSON: {"answer": string, "citations": [{"source": int, "quote": string}], "supported": boolean}
        ` },
        { title: "Evaluation prompt: faithfulness judge", body: `
          You are grading whether an answer is faithful to its sources.
          For each sentence of the answer, decide: SUPPORTED (directly stated in a source), PARTIAL, or UNSUPPORTED.
          Return JSON: {"sentences": [{"text": string, "verdict": "SUPPORTED"|"PARTIAL"|"UNSUPPORTED", "source": int|null}], "faithfulness": number between 0 and 1}
          Sources: {SOURCES}
          Answer: {ANSWER}
        ` },
      ],
      useCase: { title: "Insurance: policy-wording Q&A for claims agents", body: `
        Claims agents ask “Is water damage from a burst pipe covered under the 2025 Home Shield policy?”. A wrong answer costs money and trust. A grounded assistant quotes the exact clause, links to the policy page, and refuses when the wording is ambiguous — escalating to an underwriter.
      ` },
      challenge: { title: "Mini-challenge: zero unsupported answers", body: `
        Add grounded answering on top of your Lesson 5 retriever.

        **Acceptance criteria**
        - 20 answerable questions: ≥ 85% return verified citations whose quotes appear in the cited sources.
        - 10 unanswerable questions (facts not in your corpus): **100%** return the refusal message.
        - Inject one source containing a fake quote attempt (the model cites [7] when only 5 exist): verify() must catch it.
        - Refusals are written to a gaps.log file with the question and timestamp.
      ` },
      quiz: { question: "How does the server verify a citation cheaply and deterministically?", options: ["Check that the cited source id exists and the verbatim quote appears in that source text", "Ask the model if it is sure", "Count how many citations there are", "Compare embeddings of the whole answer"], explanation: "Verbatim quotes turn verification into a fast string search — no extra model call needed." },
    }),
  ],
};
