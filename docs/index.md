---
hide:
  - navigation
  - toc
---

<div class="mx-hero" markdown>
<div class="mx-hero__text" markdown>

<span class="mx-badge">Open source · Apache 2.0 · Self-hosted · In development ahead of first public release</span>

# The AI-powered engineering data platform for multi-CAD teams

Ask your engineering data anything. Modelryx lets teams find parts, trace where-used, check
change impact, explain validation failures and even edit CAD dimensions in plain language, with
answers cited from your own records and every change confirmed by a person.

[Get started](get-started/install.md){ .md-button .md-button--primary }
[Meet Ask Modelryx](user-guide/09-ask-modelryx.md){ .md-button }
[View on GitHub](https://github.com/Modelryx/Modelryx){ .md-button }

</div>
<div class="mx-hero__image" markdown>
![Ask Modelryx pane docked beside a revision, answering questions about the part](user-guide/images/71-ask-pane.png)
</div>
</div>

## Meet Ask Modelryx

Ask Modelryx is an engineering assistant built into every page. Press Ctrl+K, ask a question,
and it reads the parts, assemblies, revisions, BOMs, CAD features and processing results you are
allowed to see. It knows what is on your screen, including the open revision and the component
selected in the 3D viewer, and it handles follow-ups such as "now only the released ones".

| Ask | What you get |
| --- | --- |
| "Find aluminum parts heavier than 2 kg" | Matching parts, with the filters that were applied |
| "What is affected if I change this revision?" | Current and released assemblies that use it, open changes, pending approvals and checkouts |
| "Find parts with a similar shape" | Parts whose recorded geometry has a similar form, with a shape score |
| "Why did validation fail?" then "How do I fix this?" | The failed stage and errors, then fix steps written for the CAD application |
| "Anything unusual about this part?" | Likely duplicates, missing material, or features that differ from similar parts |
| "Change the pad length to 12 mm" | A CAD edit plan, rebuilt and checked by the CAD worker, applied only after you confirm |

## AI capabilities

<div class="grid cards" markdown>

-   :material-magnify:{ .lg .middle } **Natural-language engineering search**

    ---

    Turn everyday questions into validated, structured searches over materials, mass, features,
    lifecycle state and metadata, with semantic retrieval when embeddings are configured.

-   :material-format-quote-close-outline:{ .lg .middle } **Cited, evidence-checked answers**

    ---

    Answers come from read-only tools over your records. Every claim cites its evidence and is
    checked against it before it is shown.

-   :material-graph-outline:{ .lg .middle } **Impact and assembly intelligence**

    ---

    Trace where-used through assemblies, compare revisions and see what a change would affect
    before you make it.

-   :material-shape-outline:{ .lg .middle } **Shape similarity and insights**

    ---

    Find parts with a similar shape at any size, spot likely duplicates and flag parts that look
    unusual next to their peers.

-   :material-pencil-ruler:{ .lg .middle } **AI-assisted CAD editing**

    ---

    Change FreeCAD and Inventor dimensions and materials, or AutoCAD title blocks and parameters,
    by asking. The CAD worker rebuilds and checks the result first.

-   :material-check-decagram-outline:{ .lg .middle } **Controlled actions**

    ---

    Let the assistant prepare property fixes, draft engineering changes and review requests. Each
    is a preview you confirm, and every write is audited.

-   :material-robot-outline:{ .lg .middle } **MCP server for AI agents**

    ---

    Connect Claude, IDEs and other MCP clients to Modelryx with personal tokens. Every call runs
    with that person's own permissions.

-   :material-server-security:{ .lg .middle } **Your choice of model, even on-prem**

    ---

    Use OpenAI, Claude, Gemini or an OpenAI-compatible gateway, or run local models with Ollama,
    vLLM or llama.cpp so data never leaves your network.

</div>

## AI you can trust with engineering data

Engineering records have to be right, so the AI in Modelryx works inside firm boundaries.

<div class="grid cards" markdown>

-   :material-shield-account-outline:{ .lg .middle } **Your permissions, always**

    ---

    Access rules are enforced before retrieval and again before anything is returned. The
    assistant never sees what you cannot see.

-   :material-account-check-outline:{ .lg .middle } **People confirm every change**

    ---

    Models never write records, emit SQL or run CAD commands directly. Changes are typed
    proposals that go stale if the record changes meanwhile.

-   :material-cog-sync-outline:{ .lg .middle } **Works without a model**

    ---

    Search, comparison, validation, BOM analysis and the questions above all have deterministic
    foundations. A model adds language and explanation on top.

</div>

[Read the Ask Modelryx guide](user-guide/09-ask-modelryx.md) ·
[Configure an AI provider](get-started/configuration.md)

## Built on a complete PDM foundation

Underneath the AI, Modelryx is a self-hosted product data management (PDM) platform. Native CAD
files stay the source of truth; Modelryx stores them as immutable, versioned content, extracts
metadata and geometry through CAD workers, and publishes reviewable engineering records. The
extensible architecture is a foundation for broader product lifecycle management (PLM).

<div class="grid cards" markdown>

-   :material-folder-multiple-outline:{ .lg .middle } **Product data management**

    ---

    Organize items, revisions, CAD files, metadata, managed BOMs and product relationships.

-   :material-account-group-outline:{ .lg .middle } **Engineering collaboration**

    ---

    Coordinate checkout, reviews, approvals and engineering changes with role-based access.

-   :material-cog-outline:{ .lg .middle } **CAD processing**

    ---

    Extract metadata, analyze geometry, validate data and generate previews with STEP and
    independently deployed native CAD workers.

-   :material-cube-outline:{ .lg .middle } **Browser visualization**

    ---

    Inspect 3D models and assembly occurrences, and view drawing PDFs, directly in the browser.

-   :material-power-plug-outline:{ .lg .middle } **Integration and extension**

    ---

    Use the REST API and the open worker protocol to automate workflows and add new CAD systems.

-   :material-docker:{ .lg .middle } **Self-hosted deployment**

    ---

    Run it yourself with Docker Compose, PostgreSQL with pgvector and persistent file storage.

</div>

## Supported CAD systems

STEP processing ships with the platform, and FreeCAD is the open reference worker in the
repository. Native workers for commercial CAD systems run as separate Windows services on a host
that has the CAD application installed and licensed.

| CAD system | Formats | Worker | AI-assisted edits (optional) | Default port |
| --- | --- | --- | --- | --- |
| STEP | `.step`, `.stp` | [Built in](https://github.com/Modelryx/Modelryx/tree/main/workers/step) | None | 8080 |
| FreeCAD | `.FCStd` | [Open reference worker](https://github.com/Modelryx/Modelryx/tree/main/workers/freecad) | Dimensions and material | 8090 |
| AutoCAD | `.dwg`, `.dxf` | [Windows worker](workers/downloads.md#autocad) | Title blocks and parameters | 5080 |
| Autodesk Inventor | `.ipt`, `.iam` | [Windows worker](workers/downloads.md#inventor) | Parameters and material | 5091 |

## Where to go next

<div class="grid cards" markdown>

-   :material-rocket-launch-outline:{ .lg .middle } **[Install Modelryx](get-started/install.md)**

    ---

    Install prerequisites, configure secrets and run Modelryx with Docker Compose.

-   :material-book-open-page-variant-outline:{ .lg .middle } **[User guide](user-guide/index.md)**

    ---

    Step by step with screenshots: find items, check in CAD files, review, release and
    administer.

-   :material-creation-outline:{ .lg .middle } **[Ask Modelryx (AI)](user-guide/09-ask-modelryx.md)**

    ---

    Ask questions about parts, assemblies, where-used and change impact in plain language,
    with answers linked to their records.

-   :material-tune:{ .lg .middle } **[Configuration](get-started/configuration.md)**

    ---

    Environment settings, worker keys, networking, AI providers and production hardening.

-   :material-server-network:{ .lg .middle } **[CAD workers](workers/setup.md)**

    ---

    Install, register and verify AutoCAD, Inventor and FreeCAD workers, or build your own.

-   :material-sitemap-outline:{ .lg .middle } **[Architecture](architecture.md)**

    ---

    Components, ownership boundaries, the product data model, how processing flows and how
    the AI assistant works.

-   :material-help-circle-outline:{ .lg .middle } **[FAQ and troubleshooting](help/faq.md)**

    ---

    Answers to common questions and fixes for common setup problems.

</div>
