# Architecture

Modelryx is a browser application backed by a modular FastAPI server. PostgreSQL and object storage hold the authoritative product state, background workers run durable processing jobs, and native CAD runs in separate, independently deployed workers.

## System overview { #overview }
![Modelryx system overview: the web app and Local CAD Agent on the user's computer, the API, general workers and PostgreSQL in Docker Compose, and the STEP worker, external CAD workers and optional AI provider](assets/images/architecture.svg)

The web app talks to the API. For **Open CAD File**, it also asks the Local CAD Agent on the same
computer to resolve references and package the files, then uploads them to the API. The API
records jobs in PostgreSQL; the general workers pick them up and call the STEP worker and the
external CAD workers. The Windows CAD workers can convert previews through the STEP worker. The AI
provider is optional; see [AI support](#ai).

The server is a modular monolith: API modules share one application, domain model and database transaction boundary. CAD execution is distributed because native engines each have their own runtime, licensing, operating system and failure-isolation needs.

## Components { #components }
| Component                           | Directory             | Responsibility                                                                                                                                                                                               |
|-------------------------------------|-----------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Frontend                            | `front/`              | React/TypeScript single-page app: Items and revisions, staging and uploads, administration, search, PDF preview and the Three.js 3D viewer. It never talks to the database, storage or CAD workers directly. |
| API server                          | `server/`             | FastAPI application: authentication, authorization, engineering records, workflows, orchestration and the REST API.                                                                                          |
| General worker                      | `server/`             | Claims durable processing jobs from PostgreSQL, calls STEP and external CAD workers, validates and publishes results. Multiple slots and replicas are supported.                                             |
| STEP worker                         | `workers/step/`       | Authenticated geometry and metadata service for neutral STEP files.                                                                                                                                          |
| FreeCAD worker                      | `workers/freecad/`    | Reference external worker for `.FCStd`: previews, metadata, STEP files, drawings and confirmed CAD edits, plus its local preprocessor. |
| Worker SDK                          | `worker-sdk/`         | Native worker HTTP contract (OpenAPI), manifest validation and a conformance probe.                                                                                                                          |
| Local CAD Agent                     | `local_cad_agent/`    | .NET 10 loopback service on each user's computer: native file dialog and dispatch to installed preprocessors for **Open CAD File**.                                                                             |
| AutoCAD, Inventor and other workers | Separate repositories | Proprietary Windows services that wrap each vendor's runtime. See [downloads](workers/downloads.md).                                                                                                               |

## Product data model { #data-model }
```sh
Item
  └─ Revision
       └─ Revision content snapshot
            └─ Revision–Artifact relations
                 └─ Artifact
                      └─ verified file content

Item or Revision
  └─ attachment / Additional File
       └─ immutable versions

Revision
  ├─ metadata extractions
  ├─ BOM views and relationships
  ├─ processing jobs
  └─ approvals and comparison
```

An **Item** is the stable business identity. A **Revision** represents an engineering configuration. **Content snapshots** preserve immutable, committed file membership, and **Artifacts** are typed, verified files such as native sources, previews, GLB geometry and drawing PDFs.

## How CAD processing works { #processing-flow }
1.  **Select and package.** In the browser, **Open CAD File** asks the Local CAD Agent to show a native file dialog. The matching local preprocessor resolves references and packages the root document with its dependencies.
2.  **Stage and commit.** The browser uploads the package to Modelryx, which verifies hashes and sizes, checks for duplicates and commits an immutable content snapshot.
3.  **Dispatch.** A general worker claims the processing job and selects a worker by enabled registration, source extension and CAD system. Ambiguous matches are errors.
4.  **Extract.** The external worker reconstructs the package, runs the native CAD runtime in a disposable process and produces a native snapshot, PartMetadata, a model preview and optional GLB, PDF, 3D annotation (PMI) or bundle outputs.
5.  **Validate and publish.** Modelryx downloads job-scoped outputs, checks identities, hashes, sizes, media types and schemas, then publishes Artifacts, metadata and BOM evidence for review.

!!! note "The governing boundary"

    CAD services extract native evidence and generate representations. Modelryx validates and publishes engineering records. A worker can never allocate Item numbers, choose a Revision, approve content or write Modelryx tables or storage.

### Metadata format { #metadata }
Every worker describes parts, assemblies and drawings in one format, **PartMetadata 2.0**, with lengths in millimetres, angles in degrees and mass in kilograms. The server converts documents from older workers (1.0) when they arrive and stores only 2.0. See the [format description](https://github.com/Modelryx/Modelryx/blob/main/docs/architecture/partmetadata-v2.md).

### Confirmed CAD edits { #cad-edits }
A CAD edit uses the same worker jobs. The designer confirms a typed change, the worker applies it to a copy, rebuilds and checks it, and converts the result. After a review and a second confirmation, Modelryx saves it as a new version or revision. The original content never changes. See [CAD editing](workers/setup.md#editing).

### When a worker is away { #worker-away }
Jobs wait for a worker that is off, starting or busy, without using up their attempts. Short network failures do not end a running job, and jobs of a crashed general worker are tried again after a few minutes.

## AI support { #ai }
Ask Modelryx, the AI assistant, is part of the API server rather than a separate service. It
answers from the same authoritative records as the rest of Modelryx, with the asking user's
permissions, and every answer carries the evidence it was built from. An AI provider is optional:
without one, a deterministic path answers the supported questions; with one, a model can combine
steps and word answers freely, but it can only read Modelryx data through the same server-owned
tools.

![Ask Modelryx AI architecture: questions from the web app pass through the assistant API and question router to deterministic handlers or an optional model tool loop; both use the engineering tool registry, answers are checked against their sources, and changes go through controlled actions that the user confirms](assets/images/ai-architecture.svg)

### How a question is answered { #ai-flow }
1.  **Ask.** The web app sends the question with the page context (open item, revision,
    assembly and 3D selection) to the assistant API, which streams progress and the answer back
    and saves both in the user's private conversation.
2.  **Resolve follow-ups.** A short follow-up such as *"only the released ones"* is merged with
    the previous turn's validated request. Earlier answer text is never reused as evidence.
3.  **Route.** The question router recognizes supported questions (search, where-used, BOM,
    change impact, drawings, fix guidance and others). Recognized questions go to a
    **deterministic handler**. With a chat model configured, free-form questions, and recognized
    questions that lack the context their handler needs, go to the **model tool loop**. Without
    a model, the user gets suggested questions instead of an error.
4.  **Ground.** Before the model's first turn, published engineering knowledge (procedures,
    standards, known issues) is retrieved by keyword and vector search and passed to it as cited
    evidence.
5.  **Call tools.** The model can only call allowlisted, read-only tools in the **engineering
    tool registry**: search, item and revision lookups, where-used, BOM, history, processing
    status, similar parts and shapes, drawing annotations, insights, change impact and knowledge
    search. Each result gets an evidence ID such as `[T1]`. The loop is bounded (3 rounds,
    6 tool calls and 30 seconds by default).
6.  **Check.** Before the answer is shown, the server re-checks that every cited record still
    exists, is still readable by the user and has not changed. A rule check then compares part
    numbers, values, revision codes and states in the answer with the cited evidence, and an
    optional model check reviews the remaining claims. Mismatches become warnings.
7.  **Save and audit.** The answer, its references, every tool call and an audit event are
    stored. Users can rate or correct an answer; reviewed corrections feed the organization
    glossary used by engineering search.

### AI building blocks { #ai-components }
Server paths are under `server/src/server/modelryx/`.

| Part | Where | Responsibility |
| --- | --- | --- |
| Assistant pane and page | `front/src/assistant/` | One conversation on every page, page context, streamed answers with **Stop**, Guide, History and feedback. |
| Assistant service | `assistant/` | Follow-ups, intent routing, deterministic handlers, model tool loop, citation and claim checks. |
| Engineering tool registry | `assistant/tools.py` | The read-only tools and proposal tools, shared by the assistant and the MCP server. |
| Engineering search | `engineering_search/` | Turns plain-language queries into a validated search request; a model may interpret, but the parser keeps critical filters. |
| Knowledge and AI index | `knowledge/`, pgvector | Revision text and knowledge passages with optional embeddings, refreshed by the general worker after processing. |
| Provider adapters | `services/` | OpenAI, Anthropic Claude, Gemini and OpenAI-compatible chat (including on-premises models), and several embedding providers. |
| Controlled actions | `actions/` | Typed proposals that only the requesting user can confirm, with a fresh-state check, expiry and audit. |
| CAD editing | `cad/` and editing workers | Confirmed CAD edits run on a working copy in the CAD worker and come back for review before they are committed. |
| MCP server | `api/mcp.py` | Optional; exposes the same read-only tools to Claude Desktop and IDEs with personal tokens. |

### AI boundaries { #ai-boundaries }
- The model never writes SQL, storage paths, URLs, CAD commands or code. It can only call typed
  tools, and every tool applies the user's read access.
- Retrieved text, CAD metadata and model output are treated as untrusted data.
- An answer must cite tool evidence. Without valid evidence, the server answers with a summary
  of what the tools returned, or says it has no evidence.
- No AI path changes engineering records by itself. A change is a proposal that the requesting
  user confirms; the server re-reads the record, applies the change through the normal service
  and records it in the audit log.
- Provider credentials stay on the server. Requests to the provider carry the question, record
  identifiers and tool results, never raw CAD files. Review your provider's data policy before
  connecting it, or use an on-premises model.
- Each request has a hard budget of provider calls and time, and an unavailable provider never
  affects CAD processing or committed data.

See [Ask Modelryx (AI)](user-guide/09-ask-modelryx.md) for what users can ask, and the
[AI documentation](https://github.com/Modelryx/Modelryx/tree/main/docs/ai) for settings,
providers and evaluation.

## Persistence { #persistence }
**PostgreSQL** is the system of record for users, configuration, Items, Revisions, Artifacts, snapshots, jobs, metadata, BOMs, approvals, audit events, search documents and AI knowledge. Alembic migrations create and upgrade the schema (`python -m modelryx.migrate`); downgrades are not supported. **pgvector** backs semantic search when embeddings are configured.

**Object storage** holds file content behind a storage abstraction, either the local `object-data` volume or an S3-compatible bucket. Content becomes readable only after verification of SHA-256, size and snapshot membership. Worker-local job workspaces are bounded operational state, not product data.

## Security boundaries { #security }
- Users authenticate with JWT bearer tokens; the web app keeps a short-lived access token in memory and renews it through an HttpOnly refresh cookie.
- Workers authenticate with per-worker, per-direction keys in `X-Modelryx-Worker-Key`. Worker keys and user tokens are never interchangeable.
- External workers need no database credentials and no access to the object volume; they receive job-scoped sources over HTTP.
- The Local CAD Agent only accepts configured browser origins on loopback, and local preprocessors need no worker key.

Read more in the [platform architecture](https://github.com/Modelryx/Modelryx/blob/main/docs/architecture/platform-architecture.md) and [CAD processing framework](https://github.com/Modelryx/Modelryx/blob/main/docs/architecture/cad-processing-framework.md) documents.
