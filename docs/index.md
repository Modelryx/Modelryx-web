---
hide:
  - navigation
  - toc
---

<div class="mx-hero" markdown>
<div class="mx-hero__text" markdown>

<span class="mx-badge">Open source · Apache 2.0 · In development ahead of first public release</span>

# Engineering data management for multi-CAD teams

Modelryx gives engineering teams one shared workspace for CAD models and the product information
around them: items, revisions, assemblies, attachments, reviews and approvals, with browser 3D
previews, engineering search and optional AI assistance.

[Get started](get-started/install.md){ .md-button .md-button--primary }
[User guide](user-guide/index.md){ .md-button }
[View on GitHub](https://github.com/Modelryx/Modelryx){ .md-button }

</div>
<div class="mx-hero__image" markdown>
![Modelryx revision workspace with a 3D preview of a motor mount assembly](user-guide/images/30-revision-overview.png)
</div>
</div>

## What is Modelryx?

Modelryx is a self-hosted product data management (PDM) platform. You keep native CAD files as
the source of truth; Modelryx stores them as immutable, versioned content, extracts metadata and
geometry through CAD workers, and publishes reviewable engineering records. The current focus is
PDM, and the extensible architecture is a foundation for broader product lifecycle management
(PLM).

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

-   :material-magnify:{ .lg .middle } **Engineering search and AI**

    ---

    Search structured engineering data. Optionally add natural-language search, semantic
    retrieval and evidence-backed answers.

-   :material-power-plug-outline:{ .lg .middle } **Integration and extension**

    ---

    Use the REST API and the open worker protocol to automate workflows and add new CAD systems.

</div>

## Supported CAD systems

STEP processing ships with the platform, and FreeCAD is the open reference worker in the
repository. Native workers for commercial CAD systems run as separate Windows services on a host
that has the CAD application installed and licensed.

| CAD system | Formats | Worker | Default port |
| --- | --- | --- | --- |
| STEP | `.step`, `.stp` | [Built in](https://github.com/Modelryx/Modelryx/tree/main/workers/step) | 8080 |
| FreeCAD | `.FCStd` | [Open reference worker](https://github.com/Modelryx/Modelryx/tree/main/workers/freecad) | 8090 |
| AutoCAD | `.dwg`, `.dxf` | [Windows worker](workers/downloads.md#autocad) | 5080 |
| Autodesk Inventor | `.ipt`, `.iam` | [Windows worker](workers/downloads.md#inventor) | 5091 |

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
